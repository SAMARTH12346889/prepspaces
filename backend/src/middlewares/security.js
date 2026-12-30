/**
 * PrepSpaces Backend Security Middleware & Cookie Helpers
 *
 * Covers:
 * - Worker security headers (X-Content-Type-Options, X-Frame-Options, HSTS, Referrer-Policy)
 * - Sensitive API Cache-Control: no-store enforcement (F-24)
 * - HttpOnly cookie parsing, issuance, and clearing (F-18 / Guest Token security)
 * - Origin + Fetch-Metadata CSRF protection for cookie-authenticated mutations
 */

import { isTrustedOrigin } from "./cors.js";

export const AUTH_COOKIE_NAME = "prepspaces_auth";
export const GUEST_COOKIE_NAME = "prepspaces_guest";

const SENSITIVE_NO_STORE_PREFIXES = [
  "/api/auth",
  "/api/interviews",
  "/api/progress",
  "/api/feedback",
  "/api/voice",
  "/api/transcribe",
  "/api/admin/dsa",
];

/**
 * Safely parses HTTP Cookie header into key/value map.
 */
export function parseCookies(cookieHeader = "") {
  const out = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return out;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = pair.slice(0, eqIdx).trim();
    const rawVal = pair.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(rawVal);
    } catch {
      out[key] = rawVal;
    }
  }
  return out;
}

/**
 * Resolves cookie scope attributes (Secure, Domain) for production prepspaces.com vs local dev.
 */
function resolveCookieScope(reqUrl = "", env = null) {
  let host = "";
  let isHttps = false;
  try {
    const u = new URL(reqUrl || "http://localhost");
    host = (u.hostname || "").toLowerCase();
    isHttps = u.protocol === "https:";
  } catch {
    host = "";
  }
  const envName = String(env?.ENVIRONMENT || "").toLowerCase();
  const isLocalHost = host === "localhost" || host === "127.0.0.1" || host === "::1";
  const useSecure = isHttps || (!isLocalHost && (envName === "production" || envName === "staging"));
  const useProdDomain = host === "prepspaces.com" || host.endsWith(".prepspaces.com");
  const useSameSiteNone = envName === "staging" && useSecure && !useProdDomain && !isLocalHost;
  return {
    useSecure,
    sameSiteAttr: useSameSiteNone ? "SameSite=None" : "SameSite=Lax",
    domainAttr: useProdDomain ? "; Domain=.prepspaces.com" : "",
  };
}

/**
 * Formats an HttpOnly Set-Cookie header value (SameSite=Lax in production/local, SameSite=None; Secure on cross-site remote staging).
 */
export function buildCookieHeader(name, value, { reqUrl = "", maxAgeSeconds = 3600, path = "/", env = null } = {}) {
  const { useSecure, sameSiteAttr, domainAttr } = resolveCookieScope(reqUrl, env);
  const secureAttr = useSecure ? "; Secure" : "";
  return `${name}=${encodeURIComponent(String(value || ""))}; Path=${path}${domainAttr}; HttpOnly; ${sameSiteAttr}; Max-Age=${Math.max(0, Number(maxAgeSeconds) || 0)}${secureAttr}`;
}

export function buildClearCookieHeader(name, { reqUrl = "", path = "/", env = null } = {}) {
  const { useSecure, sameSiteAttr, domainAttr } = resolveCookieScope(reqUrl, env);
  const secureAttr = useSecure ? "; Secure" : "";
  return `${name}=; Path=${path}${domainAttr}; HttpOnly; ${sameSiteAttr}; Max-Age=0${secureAttr}`;
}

/**
 * Extracts auth bearer token from Authorization header OR prepspaces_auth HttpOnly cookie.
 */
export function extractAuthToken(c) {
  const authHeader = c.req.header("Authorization") || "";
  const bearer = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (bearer && !bearer.startsWith("gst_") && !/^Admin\s+/i.test(authHeader)) {
    return { token: bearer, source: "header" };
  }
  const cookies = parseCookies(c.req.header("Cookie") || "");
  const cookieTok = cookies[AUTH_COOKIE_NAME];
  if (cookieTok && typeof cookieTok === "string" && cookieTok.startsWith("pps_")) {
    return { token: cookieTok.trim(), source: "cookie" };
  }
  return { token: "", source: null };
}

/**
 * Extracts guest credentials from headers OR prepspaces_guest HttpOnly cookie (`<sessionId>:<gst_token>` or bare `gst_token`).
 */
export function extractGuestCredentials(c, targetSessionId = null) {
  const rawGuestHeader = c.req.header("x-guest-session-id") || null;
  const explicitGuestHeader =
    rawGuestHeader && /^[a-z0-9_-]{8,80}$/i.test(rawGuestHeader.trim()) ? rawGuestHeader.trim() : null;

  const authHeader = c.req.header("Authorization") || "";
  const rawBearer = authHeader.replace(/^Bearer\s+/i, "").trim();
  const headerGuestToken =
    (c.req.header("x-guest-session-token") || "").trim() ||
    (rawBearer.startsWith("gst_") ? rawBearer : "") ||
    authHeader.replace(/^Guest\s+/i, "").trim();

  if (headerGuestToken && headerGuestToken.startsWith("gst_")) {
    return {
      explicitGuestHeader,
      guestToken: headerGuestToken,
      source: "header",
    };
  }

  const cookies = parseCookies(c.req.header("Cookie") || "");
  const rawCookie = cookies[GUEST_COOKIE_NAME] || "";
  if (rawCookie) {
    const sepIdx = rawCookie.indexOf(":");
    if (sepIdx > 0) {
      const boundSid = rawCookie.slice(0, sepIdx);
      const tok = rawCookie.slice(sepIdx + 1);
      if (tok.startsWith("gst_") && (!targetSessionId || boundSid === targetSessionId)) {
        return {
          explicitGuestHeader,
          guestToken: tok,
          boundSessionId: boundSid,
          source: "cookie",
        };
      }
    } else if (rawCookie.startsWith("gst_")) {
      return {
        explicitGuestHeader,
        guestToken: rawCookie,
        boundSessionId: null,
        source: "cookie",
      };
    }
  }

  return {
    explicitGuestHeader,
    guestToken: null,
    boundSessionId: null,
    source: null,
  };
}

/**
 * Global Security Headers & Cache-Control Enforcement Middleware (F-15, F-24)
 */
export async function securityHeadersMiddleware(c, next) {
  await next();

  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

  const reqPath = c.req.path || "";
  if (SENSITIVE_NO_STORE_PREFIXES.some((prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`))) {
    if (!c.res.headers.get("Cache-Control")) {
      c.header("Cache-Control", "no-store, no-cache, must-revalidate, private");
      c.header("Pragma", "no-cache");
    }
  }
}

/**
 * CSRF Protection Middleware for Cookie-Authenticated Mutations (F-18)
 */
export async function csrfProtectionMiddleware(c, next) {
  const method = (c.req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return await next();
  }

  const cookies = parseCookies(c.req.header("Cookie") || "");
  const hasSessionCookie = Boolean(
    cookies[AUTH_COOKIE_NAME] || cookies[GUEST_COOKIE_NAME] || cookies["prepspaces_pers_tok"]
  );
  if (!hasSessionCookie) {
    return await next();
  }

  // If request explicitly carries non-browser Bearer / Admin / Guest header auth without using cookie as ambient auth,
  // check Origin ONLY when present (allowing CLI/API tokens without Origin); if cookies ARE present without header auth, enforce Origin strictly.
  const hasExplicitAuthHeader = Boolean(
    (c.req.header("Authorization") || "").trim() ||
      (c.req.header("x-admin-key") || "").trim() ||
      (c.req.header("x-guest-session-token") || "").trim() ||
      (c.req.header("x-personalization-token") || "").trim()
  );

  const fetchSite = (c.req.header("Sec-Fetch-Site") || "").toLowerCase();
  const originHeader = (c.req.header("Origin") || "").trim();
  const refererHeader = (c.req.header("Referer") || "").trim();
  let effectiveOrigin = originHeader;
  if (!effectiveOrigin && refererHeader) {
    try {
      effectiveOrigin = new URL(refererHeader).origin;
    } catch {
      effectiveOrigin = "";
    }
  }

  const allowCrossSiteStaging =
    c.env?.ENVIRONMENT === "staging" && Boolean(effectiveOrigin) && isTrustedOrigin(effectiveOrigin, c.env);

  if (fetchSite === "cross-site" && !allowCrossSiteStaging) {
    return c.json(
      { error: "Forbidden", code: "CSRF_BLOCKED", message: "Cross-site state-changing request rejected." },
      403
    );
  }

  if (!hasExplicitAuthHeader) {
    if (!effectiveOrigin || !isTrustedOrigin(effectiveOrigin, c.env)) {
      return c.json(
        { error: "Forbidden", code: "CSRF_ORIGIN_INVALID", message: "CSRF origin validation failed." },
        403
      );
    }
  } else if (originHeader && !isTrustedOrigin(originHeader, c.env)) {
    return c.json(
      { error: "Forbidden", code: "CSRF_ORIGIN_INVALID", message: "Untrusted request origin." },
      403
    );
  }

  return await next();
}
