import { Hono } from "hono";
import {
  getUserByEmail,
  getUserById,
  saveUser,
  saveSession,
  getSession,
  deleteSession,
  normalizeEmail,
  migrateGuestToUser,
  hashIdentifier,
  timingSafeEqual,
  checkAndIncrementRateLimit,
} from "../services/storageService.js";
import { scheduleConsentedReengagement } from "../services/reengagementService.js";
import {
  AUTH_COOKIE_NAME,
  buildCookieHeader,
  buildClearCookieHeader,
  extractAuthToken,
  extractGuestCredentials,
} from "../middlewares/security.js";

export const authRouter = new Hono();

async function runPostAuthGuestMigration(c, body, userId) {
  try {
    const guestIds = [
      body?.guestSessionId,
      ...(Array.isArray(body?.guestIds) ? body.guestIds : []),
      c.req.header("x-guest-session-id"),
    ].filter(Boolean);
    const cookieGuest = extractGuestCredentials(c);
    if (guestIds.length === 0 && !cookieGuest.guestToken) return null;
    const sessionIds = [
      body?.sessionId,
      ...(Array.isArray(body?.sessionIds) ? body.sessionIds : []),
      ...(cookieGuest.boundSessionId ? [cookieGuest.boundSessionId] : []),
    ].filter(Boolean);
    const rawTokens = [
      c.req.header("x-guest-session-token"),
      body?.guestToken,
      ...(Array.isArray(body?.guestTokens) ? body.guestTokens : []),
      cookieGuest.guestToken,
    ].filter((t) => typeof t === "string" && t.trim().startsWith("gst_"));
    const guestTokenHashes = await Promise.all(rawTokens.map((t) => hashIdentifier(t.trim())));
    if (guestIds.length === 0 && cookieGuest.boundSessionId) {
      guestIds.push(`guest_${cookieGuest.boundSessionId}`);
    }
    return await migrateGuestToUser(guestIds, userId, c.env, { sessionIds, guestTokenHashes });
  } catch (err) {
    console.warn("[Auth] Non-fatal guest migration notice:", err);
    return null;
  }
}

const GOOGLE_CLIENT_ID_FALLBACK =
  "929583128715-vha62ek3tmooka7n67dhff3r77na4e0l.apps.googleusercontent.com";
const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_VERIFY_TIMEOUT_MS = 4500;
const GOOGLE_JWKS_MAX_CACHE_MS = 6 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100000;
const MIN_PASSWORD_LEN = 8;
const MAX_PASSWORD_LEN = 128;

// Bounded in-isolate cache for Google's public RS256 JWK signing keys
let googleJwksCache = { keysByKid: new Map(), expiresAt: 0 };
let googleJwksInFlight = null;

function base64UrlToBytes(b64u) {
  const padded = String(b64u || "").replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const bin = atob(padded + "=".repeat(padLen));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function decodeJwtPart(b64u) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(b64u)));
}

async function fetchWithTimeout(url, options = {}, timeoutMs = GOOGLE_VERIFY_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function getGooglePublicKeys(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && googleJwksCache.expiresAt > now && googleJwksCache.keysByKid.size > 0) {
    return googleJwksCache.keysByKid;
  }
  if (googleJwksInFlight) return googleJwksInFlight;

  googleJwksInFlight = (async () => {
    try {
      const res = await fetchWithTimeout(GOOGLE_JWKS_URL, { method: "GET" }, GOOGLE_VERIFY_TIMEOUT_MS);
      if (!res.ok) return null;
      const data = await res.json();
      const keys = Array.isArray(data?.keys) ? data.keys : [];
      const map = new Map();
      for (const jwk of keys) {
        if (jwk?.kty === "RSA" && jwk?.kid && jwk?.n && jwk?.e) {
          const cryptoKey = await crypto.subtle.importKey(
            "jwk",
            jwk,
            { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
            false,
            ["verify"]
          );
          map.set(jwk.kid, cryptoKey);
        }
      }
      if (map.size === 0) return null;
      const cc = res.headers.get("cache-control") || "";
      const maxAgeMatch = cc.match(/max-age=(\d+)/i);
      const ttlMs = maxAgeMatch
        ? Math.min(GOOGLE_JWKS_MAX_CACHE_MS, Math.max(60_000, Number(maxAgeMatch[1]) * 1000))
        : 3_600_000;
      googleJwksCache = { keysByKid: map, expiresAt: Date.now() + ttlMs };
      return map;
    } catch {
      return null;
    } finally {
      googleJwksInFlight = null;
    }
  })();

  return googleJwksInFlight;
}

/**
 * Verifies a Google ID token locally via cached Google RS256 JWKS keys (Web Crypto, <2ms warm),
 * falling back cleanly to Google's tokeninfo endpoint with a strict timeout for compatibility.
 */
async function verifyGoogleIdToken(credential) {
  const parts = credential.split(".");
  if (parts.length === 3) {
    try {
      const header = decodeJwtPart(parts[0]);
      if (header?.alg === "RS256" && header?.kid) {
        let keys = await getGooglePublicKeys(false);
        let key = keys?.get(header.kid);
        if (!key) {
          keys = await getGooglePublicKeys(true);
          key = keys?.get(header.kid);
        }
        if (key) {
          const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
          const sigBytes = base64UrlToBytes(parts[2]);
          const validSig = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sigBytes, signedData);
          if (!validSig) {
            return { ok: false, status: 401, message: "Invalid Google ID token signature." };
          }
          const payload = decodeJwtPart(parts[1]);
          const nowSec = Math.floor(Date.now() / 1000);
          if (typeof payload.exp !== "number" || payload.exp <= nowSec - 30) {
            return { ok: false, status: 401, message: "Google ID token has expired." };
          }
          if (typeof payload.nbf === "number" && payload.nbf > nowSec + 60) {
            return { ok: false, status: 401, message: "Google ID token is not yet valid." };
          }
          return { ok: true, payload, method: "jwks" };
        }
      }
    } catch {
      // Fall through to tokeninfo fallback for malformed/non-standard JWTs
    }
  }

  let googleRes;
  try {
    googleRes = await fetchWithTimeout(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
      { method: "GET" },
      GOOGLE_VERIFY_TIMEOUT_MS
    );
  } catch (err) {
    if (err?.name === "AbortError") {
      return { ok: false, status: 504, message: "Google verification timed out. Please try again." };
    }
    return { ok: false, status: 502, message: "Unable to reach Google verification service." };
  }

  if (!googleRes.ok) {
    const errDetail = await googleRes.text().catch(() => "");
    console.error("[Google Auth] Token verification failed:", googleRes.status, errDetail);
    return { ok: false, status: 401, message: "Invalid or expired Google credential." };
  }

  return { ok: true, payload: await googleRes.json(), method: "tokeninfo" };
}

function getSafeWaitUntil(c) {
  try {
    const ctx = c.executionCtx;
    return typeof ctx?.waitUntil === "function" ? (p) => ctx.waitUntil(p) : null;
  } catch {
    return null;
  }
}

function dispatchPostAuthMigration(c, body, userId) {
  const waitUntil = getSafeWaitUntil(c);
  if (waitUntil) {
    const p = runPostAuthGuestMigration(c, body, userId).catch((err) => {
      console.warn("[Auth] Background guest migration notice:", err?.message || err);
      return null;
    });
    waitUntil(p);
    return { scheduled: true, promise: null };
  }
  return { scheduled: false, promise: runPostAuthGuestMigration(c, body, userId) };
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/**
 * Web Crypto PBKDF2-SHA256 password hashing with unique 16-byte CSPRNG salt.
 */
async function hashPassword(password, existingSaltHex = null) {
  const enc = new TextEncoder();
  const saltBytes = existingSaltHex
    ? hexToBytes(existingSaltHex)
    : crypto.getRandomValues(new Uint8Array(16));
  const saltHex = existingSaltHex || bytesToHex(saltBytes);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  const hashHex = bytesToHex(new Uint8Array(derivedBits));
  return {
    hash: `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${saltHex}$${hashHex}`,
    salt: saltHex,
  };
}

/**
 * Legacy SHA-256 verification helper solely for transparent upgrade of existing pre-PBKDF2 accounts.
 */
async function hashLegacySha256(password, salt) {
  const enc = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest("SHA-256", enc.encode(`${salt}:${password}`));
  return bytesToHex(new Uint8Array(hashBuffer));
}

async function verifyPassword(password, salt, expectedHash) {
  if (!password || typeof expectedHash !== "string") {
    return { valid: false, needsRehash: false };
  }
  if (expectedHash.startsWith("pbkdf2_sha256$")) {
    const parts = expectedHash.split("$");
    if (parts.length !== 4) return { valid: false, needsRehash: false };
    const [, iterStr, saltHex] = parts;
    const iterations = Math.max(10000, Math.min(300000, Number(iterStr) || PBKDF2_ITERATIONS));
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const derivedBits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: hexToBytes(saltHex), iterations, hash: "SHA-256" },
      keyMaterial,
      256
    );
    const computed = `pbkdf2_sha256$${iterations}$${saltHex}$${bytesToHex(new Uint8Array(derivedBits))}`;
    return { valid: timingSafeEqual(computed, expectedHash), needsRehash: iterations < PBKDF2_ITERATIONS };
  }

  // Legacy single SHA-256 hash: verify constant-time and flag for seamless PBKDF2 upgrade
  const legacyHash = await hashLegacySha256(password, salt);
  return { valid: timingSafeEqual(legacyHash, expectedHash), needsRehash: true };
}

/**
 * Generates an opaque, cryptographically secure bearer token
 */
function generateToken() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  const randomHex = Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
  return `pps_${randomHex}`;
}

/**
 * 1. Google Authentication Endpoint
 * POST /api/auth/google
 * Body: { credential } or { idToken }
 */
authRouter.post("/google", async (c) => {
  try {
    const ipHash = await hashIdentifier(c.req.header("cf-connecting-ip") || "unknown");
    const rl = await checkAndIncrementRateLimit(
      { namespace: "auth_google_ip", key: ipHash, maxRequests: 20, windowSeconds: 900 },
      c.env
    );
    if (!rl.allowed) {
      return c.json(
        { error: "Too Many Requests", message: "Too many sign-in attempts. Please wait and retry.", retryAfterSeconds: rl.retryAfterSeconds },
        429,
        { "Retry-After": String(rl.retryAfterSeconds) }
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const credential = body.credential || body.idToken;
    const emailConsent = Boolean(body.emailConsent);

    if (!credential || typeof credential !== "string" || credential.length > 8192) {
      return c.json(
        { error: "Bad Request", message: "Google ID token credential is required." },
        400
      );
    }

    const expectedClientId = c.env.GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID_FALLBACK;

    // Verify Google ID token via cached RS256 JWKS (Web Crypto) with timed tokeninfo fallback
    const verification = await verifyGoogleIdToken(credential);
    if (!verification.ok) {
      return c.json(
        { error: verification.status === 401 ? "Unauthorized" : "Bad Gateway", message: verification.message },
        verification.status
      );
    }

    const payload = verification.payload;

    // Verify audience, issuer, and verified email status (F-06)
    if (payload.aud !== expectedClientId) {
      console.error("[Google Auth] Audience mismatch:", payload.aud, "expected:", expectedClientId);
      return c.json(
        { error: "Unauthorized", message: "Google ID token audience mismatch." },
        401
      );
    }
    if (payload.iss && !["accounts.google.com", "https://accounts.google.com"].includes(payload.iss)) {
      return c.json(
        { error: "Unauthorized", message: "Invalid Google ID token issuer." },
        401
      );
    }
    if (payload.email_verified !== true && payload.email_verified !== "true") {
      return c.json(
        { error: "Unauthorized", message: "Google account email must be verified." },
        401
      );
    }

    const email = normalizeEmail(payload.email);
    if (!email) {
      return c.json(
        { error: "Bad Request", message: "Email not provided by Google account." },
        400
      );
    }

    const googleId = payload.sub;
    const name = payload.name || payload.given_name || email.split("@")[0] || "Student";
    const picture = payload.picture || "";

    // Check if user already exists
    let user = await getUserByEmail(email, c.env);
    let isNewUser = false;

    if (user) {
      // Prevent pre-account takeover and silent account merging: do not silently link Google onto a password account
      if (user.passwordHash && user.googleId !== googleId) {
        return c.json(
          {
            error: "Conflict",
            code: "EMAIL_ACCOUNT_REQUIRES_VERIFICATION",
            message: "An email/password account already exists for this address. Please sign in with your password.",
          },
          409
        );
      }
      if (user.googleId && googleId && user.googleId !== googleId) {
        return c.json(
          { error: "Forbidden", message: "Google account subject mismatch." },
          403
        );
      }
      user.googleId = googleId;
      user.emailVerified = true;
      if (picture && !user.picture) user.picture = picture;
      if (!user.name || user.name === "Student") user.name = name;
      if (emailConsent && !user.emailConsent) {
        user.emailConsent = true;
        user.emailConsentAt = new Date().toISOString();
      }
      user.lastLoginAt = new Date().toISOString();
    } else {
      isNewUser = true;
      // Create new user account
      user = {
        id: `usr_${crypto.randomUUID()}`,
        email,
        name,
        picture,
        authProvider: "google",
        googleId,
        emailVerified: true,
        emailConsent,
        emailConsentAt: emailConsent ? new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
    }

    // Create session token and persist user + session concurrently
    const token = generateToken();
    await Promise.all([
      saveUser(user, c.env),
      saveSession(
        token,
        {
          userId: user.id,
          email: user.email,
          name: user.name,
          createdAt: new Date().toISOString(),
        },
        c.env
      ),
    ]);

    if (user.emailConsent) {
      const reengPromise = scheduleConsentedReengagement({ user, env: c.env }).catch((e) =>
        console.warn("[Auth Google] Reengagement notice:", e?.message || e)
      );
      const waitUntil = getSafeWaitUntil(c);
      if (waitUntil) waitUntil(reengPromise);
    }

    const migDispatch = dispatchPostAuthMigration(c, body, user.id);
    const migration = migDispatch.promise ? await migDispatch.promise : null;

    // Sanitized user object (no internal secrets)
    const sanitizedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      authProvider: user.authProvider,
      emailConsent: Boolean(user.emailConsent),
      createdAt: user.createdAt,
    };

    c.header(
      "Set-Cookie",
      buildCookieHeader(AUTH_COOKIE_NAME, token, {
        reqUrl: c.req.url,
        maxAgeSeconds: 60 * 60 * 24 * 30,
        env: c.env,
      })
    );

    return c.json({
      success: true,
      isNewUser,
      token,
      user: sanitizedUser,
      ...(migration ? { migration } : {}),
      ...(migDispatch.scheduled ? { migrationScheduled: true } : {}),
    });
  } catch (error) {
    console.error("[Auth Google] Exception:", error);
    return c.json(
      { error: "Internal Server Error", message: "Failed to authenticate with Google." },
      500
    );
  }
});

/**
 * 2. Email / Password Registration Endpoint
 * POST /api/auth/register
 * Body: { name, email, password }
 */
authRouter.post("/register", async (c) => {
  try {
    const ipHash = await hashIdentifier(c.req.header("cf-connecting-ip") || "unknown");
    const rl = await checkAndIncrementRateLimit(
      { namespace: "auth_reg_ip", key: ipHash, maxRequests: 5, windowSeconds: 3600 },
      c.env
    );
    if (!rl.allowed) {
      return c.json(
        { error: "Too Many Requests", message: "Registration limit reached. Please try again later.", retryAfterSeconds: rl.retryAfterSeconds },
        429,
        { "Retry-After": String(rl.retryAfterSeconds) }
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const { name, email, password, emailConsent = false } = body;

    const normEmail = normalizeEmail(email);

    if (!normEmail || !normEmail.includes("@") || normEmail.length > 254) {
      return c.json(
        { error: "Bad Request", message: "A valid email address is required." },
        400
      );
    }

    if (!password || typeof password !== "string" || password.length < MIN_PASSWORD_LEN || password.length > MAX_PASSWORD_LEN) {
      return c.json(
        { error: "Bad Request", message: `Password must be between ${MIN_PASSWORD_LEN} and ${MAX_PASSWORD_LEN} characters.` },
        400
      );
    }

    // Check if account already exists (neutral message/status to reduce enumeration signal - F-17)
    const existing = await getUserByEmail(normEmail, c.env);
    if (existing) {
      return c.json(
        {
          error: "Bad Request",
          message: "Unable to complete registration with those details.",
        },
        400
      );
    }

    const { hash, salt } = await hashPassword(password);

    const user = {
      id: `usr_${crypto.randomUUID()}`,
      email: normEmail,
      name: (name && String(name).trim().slice(0, 120)) || normEmail.split("@")[0] || "Student",
      picture: "",
      authProvider: "email",
      emailVerified: false,
      passwordHash: hash,
      passwordSalt: salt,
      emailConsent: Boolean(emailConsent),
      emailConsentAt: emailConsent ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    const token = generateToken();
    await Promise.all([
      saveUser(user, c.env),
      saveSession(
        token,
        {
          userId: user.id,
          email: user.email,
          name: user.name,
          createdAt: new Date().toISOString(),
        },
        c.env
      ),
    ]);
    if (user.emailConsent) {
      const reengPromise = scheduleConsentedReengagement({ user, env: c.env }).catch((e) =>
        console.warn("[Auth Register] Reengagement notice:", e?.message || e)
      );
      const waitUntil = getSafeWaitUntil(c);
      if (waitUntil) waitUntil(reengPromise);
    }

    const migDispatch = dispatchPostAuthMigration(c, body, user.id);
    const migration = migDispatch.promise ? await migDispatch.promise : null;

    const sanitizedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      authProvider: user.authProvider,
      emailConsent: Boolean(user.emailConsent),
      createdAt: user.createdAt,
    };

    c.header(
      "Set-Cookie",
      buildCookieHeader(AUTH_COOKIE_NAME, token, {
        reqUrl: c.req.url,
        maxAgeSeconds: 60 * 60 * 24 * 30,
        env: c.env,
      })
    );

    return c.json({
      success: true,
      isNewUser: true,
      token,
      user: sanitizedUser,
      ...(migration ? { migration } : {}),
      ...(migDispatch.scheduled ? { migrationScheduled: true } : {}),
    });
  } catch (error) {
    console.error("[Auth Register] Exception:", error);
    return c.json(
      { error: "Internal Server Error", message: "Failed to register account." },
      500
    );
  }
});

/**
 * 3. Email / Password Login Endpoint
 * POST /api/auth/login
 * Body: { email, password }
 */
authRouter.post("/login", async (c) => {
  try {
    const ipHash = await hashIdentifier(c.req.header("cf-connecting-ip") || "unknown");
    const ipRl = await checkAndIncrementRateLimit(
      { namespace: "auth_login_ip", key: ipHash, maxRequests: 30, windowSeconds: 900 },
      c.env
    );
    if (!ipRl.allowed) {
      return c.json(
        { error: "Too Many Requests", message: "Too many login attempts. Please wait and try again.", retryAfterSeconds: ipRl.retryAfterSeconds },
        429,
        { "Retry-After": String(ipRl.retryAfterSeconds) }
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const { email, password } = body;

    const normEmail = normalizeEmail(email);

    if (!normEmail || !password || typeof password !== "string" || password.length > MAX_PASSWORD_LEN) {
      return c.json(
        { error: "Bad Request", message: "Email and password are required." },
        400
      );
    }

    const acctKey = `${ipHash}:${await hashIdentifier(normEmail)}`;
    const acctRl = await checkAndIncrementRateLimit(
      { namespace: "auth_login_acct", key: acctKey, maxRequests: 10, windowSeconds: 900 },
      c.env
    );
    if (!acctRl.allowed) {
      return c.json(
        { error: "Too Many Requests", message: "Too many login attempts for this account. Please wait before retrying.", retryAfterSeconds: acctRl.retryAfterSeconds },
        429,
        { "Retry-After": String(acctRl.retryAfterSeconds) }
      );
    }

    const user = await getUserByEmail(normEmail, c.env);
    if (!user || !user.passwordHash || !user.passwordSalt) {
      return c.json(
        { error: "Unauthorized", message: "Invalid email or password." },
        401
      );
    }

    const check = await verifyPassword(password, user.passwordSalt, user.passwordHash);
    if (!check.valid) {
      return c.json(
        { error: "Unauthorized", message: "Invalid email or password." },
        401
      );
    }

    // Transparently upgrade legacy SHA-256 hashes to PBKDF2-SHA256 upon successful login
    if (check.needsRehash) {
      const upgraded = await hashPassword(password);
      user.passwordHash = upgraded.hash;
      user.passwordSalt = upgraded.salt;
    }

    user.lastLoginAt = new Date().toISOString();
    const token = generateToken();
    await Promise.all([
      saveUser(user, c.env),
      saveSession(
        token,
        {
          userId: user.id,
          email: user.email,
          name: user.name,
          createdAt: new Date().toISOString(),
        },
        c.env
      ),
    ]);

    const migDispatch = dispatchPostAuthMigration(c, body, user.id);
    const migration = migDispatch.promise ? await migDispatch.promise : null;

    const sanitizedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      authProvider: user.authProvider,
      emailConsent: Boolean(user.emailConsent),
      createdAt: user.createdAt,
    };

    c.header(
      "Set-Cookie",
      buildCookieHeader(AUTH_COOKIE_NAME, token, {
        reqUrl: c.req.url,
        maxAgeSeconds: 60 * 60 * 24 * 30,
        env: c.env,
      })
    );

    return c.json({
      success: true,
      isNewUser: false,
      token,
      user: sanitizedUser,
      ...(migration ? { migration } : {}),
      ...(migDispatch.scheduled ? { migrationScheduled: true } : {}),
    });
  } catch (error) {
    console.error("[Auth Login] Exception:", error);
    return c.json(
      { error: "Internal Server Error", message: "Failed to authenticate." },
      500
    );
  }
});

/**
 * 4. Get Current User Profile
 * GET /api/auth/me
 */
authRouter.get("/me", async (c) => {
  const { token } = extractAuthToken(c);

  if (!token) {
    return c.json({ error: "Unauthorized", message: "Authentication token required." }, 401);
  }

  const session = await getSession(token, c.env);
  if (!session?.userId) {
    return c.json({ error: "Unauthorized", message: "Session expired or invalid." }, 401);
  }

  const user = await getUserById(session.userId, c.env);
  if (!user) {
    return c.json({ error: "Not Found", message: "User not found." }, 404);
  }

  return c.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      authProvider: user.authProvider,
      createdAt: user.createdAt,
    },
  });
});

/**
 * 5. Logout Endpoint
 * POST /api/auth/logout
 */
authRouter.post("/logout", async (c) => {
  const { token } = extractAuthToken(c);

  if (token) {
    await deleteSession(token, c.env);
  }

  c.header("Set-Cookie", buildClearCookieHeader(AUTH_COOKIE_NAME, { reqUrl: c.req.url, env: c.env }));
  return c.json({ success: true, message: "Logged out successfully." });
});

function timingSafeStringEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  let diff = a.length ^ b.length;
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/**
 * 6. Protected Admin Signup Metrics Endpoint
 * GET /api/auth/admin/signups
 * Requires Authorization: Bearer <ADMIN_API_KEY> matching Worker secret ADMIN_API_KEY
 */
authRouter.get("/admin/signups", async (c) => {
  const configuredKey = c.env?.ADMIN_API_KEY;
  if (!configuredKey) {
    return c.json(
      { error: "Not Configured", message: "ADMIN_API_KEY is not configured." },
      503
    );
  }

  const authHeader = c.req.header("Authorization") || "";
  const providedKey = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!timingSafeEqual(providedKey, configuredKey)) {
    return c.json({ error: "Unauthorized", message: "Invalid admin token." }, 401);
  }

  const kv = c.env?.PREPSPACES_DB;
  if (!kv) {
    return c.json(
      { error: "Service Unavailable", message: "PREPSPACES_DB KV binding unavailable." },
      503
    );
  }

  const userKeys = [];
  let cursor;
  while (true) {
    const page = await kv.list({ prefix: "user:id:", limit: 1000, cursor });
    for (const key of page.keys || []) {
      userKeys.push(key.name);
    }
    if (page.list_complete || !page.cursor) break;
    cursor = page.cursor;
  }

  const byProvider = {};
  const byDay = {};
  let inspected = 0;

  for (let i = 0; i < userKeys.length; i += 20) {
    const batch = userKeys.slice(i, i + 20);
    const records = await Promise.all(
      batch.map((keyName) => kv.get(keyName, "json").catch(() => null))
    );
    for (const user of records) {
      if (!user) continue;
      inspected += 1;
      const provider = String(user.authProvider || "unknown");
      byProvider[provider] = (byProvider[provider] || 0) + 1;

      const created = user.createdAt ? new Date(user.createdAt) : null;
      const dayKey =
        created && !Number.isNaN(created.getTime())
          ? created.toISOString().slice(0, 10)
          : "unknown";
      if (!byDay[dayKey]) {
        byDay[dayKey] = { total: 0 };
      }
      byDay[dayKey].total += 1;
      byDay[dayKey][provider] = (byDay[dayKey][provider] || 0) + 1;
    }
  }

  const signupsByDateUtc = Object.fromEntries(
    Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b))
  );

  return c.json({
    success: true,
    storage: "Cloudflare Workers KV (PREPSPACES_DB)",
    totalUsers: inspected,
    byProvider,
    signupsByDateUtc,
  });
});
