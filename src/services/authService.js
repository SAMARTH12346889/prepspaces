import { API_BASE_URL } from "../config/auth";

const LEGACY_TOKEN_KEY = "prepspaces_auth_token";
const LEGACY_TOKEN_ALT_KEY = "prepspaces_token";
const AUTH_COOKIE_FLAG_KEY = "prepspaces_auth_active";
const USER_STORAGE_KEY = "prepspaces_auth_user";
const AUTH_REQUEST_TIMEOUT_MS = 10000;
const SESSION_VERIFY_TIMEOUT_MS = 8000;

export const COOKIE_SESSION_MARKER = "cookie_session";

// Single-flight deduplication for concurrent /api/auth/me verification checks
let inFlightVerifyPromise = null;

function fetchWithTimeout(url, options = {}, timeoutMs = AUTH_REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => {
    clearTimeout(timerId);
  });
}

/**
 * Retrieve active authentication indicator.
 * Raw session tokens are stored in HttpOnly cookies rather than localStorage (F-18).
 */
export function getStoredToken() {
  try {
    if (localStorage.getItem(AUTH_COOKIE_FLAG_KEY) === COOKIE_SESSION_MARKER) {
      return COOKIE_SESSION_MARKER;
    }
    const legacy = localStorage.getItem(LEGACY_TOKEN_KEY);
    if (legacy) {
      localStorage.removeItem(LEGACY_TOKEN_KEY);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Builds Authorization headers only when a real explicit bearer token exists.
 */
export function buildAuthHeaders(token = getStoredToken(), extra = {}) {
  const headers = { ...extra };
  if (token && token !== COOKIE_SESSION_MARKER) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Retrieve stored cached user metadata (NOT treated as verified auth until /api/auth/me confirms).
 */
export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Save user metadata cleanly without storing sensitive session bearer tokens in localStorage.
 */
export function setStoredSession(token, user) {
  try {
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    localStorage.removeItem(LEGACY_TOKEN_ALT_KEY);
    if (token || user) localStorage.setItem(AUTH_COOKIE_FLAG_KEY, COOKIE_SESSION_MARKER);
    else localStorage.removeItem(AUTH_COOKIE_FLAG_KEY);

    if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_STORAGE_KEY);
  } catch (err) {
    console.error("[authService] Failed to set stored session:", err);
  }
}

/**
 * Clear stored auth session metadata.
 */
export function clearStoredSession() {
  try {
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    localStorage.removeItem(LEGACY_TOKEN_ALT_KEY);
    localStorage.removeItem(AUTH_COOKIE_FLAG_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (err) {
    console.error("[authService] Failed to clear session:", err);
  }
}

function collectLocalGuestContext() {
  if (typeof window === "undefined") return {};
  try {
    const gId = localStorage.getItem("prepspaces_guest_session_id");
    const cUid = localStorage.getItem("prepspaces_candidate_uid");
    const activeSessId = localStorage.getItem("prepwise_interview_session_id");
    const guestIds = Array.from(new Set([gId, cUid].filter((v) => v && !String(v).startsWith("usr_"))));
    const sessionIds = activeSessId && !String(activeSessId).startsWith("local_") ? [activeSessId] : [];
    return {
      ...(guestIds[0] ? { guestSessionId: guestIds[0], guestIds } : {}),
      ...(sessionIds.length > 0 ? { sessionIds } : {}),
    };
  } catch {
    return {};
  }
}

/**
 * Authenticate with Google ID token
 */
export async function loginWithGoogle(credential, options = {}) {
  let res;
  try {
    res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/google`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        credential,
        emailConsent: Boolean(options?.emailConsent),
        ...collectLocalGuestContext(),
      }),
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("Sign-in request timed out. Please check your connection and try again.");
    }
    throw new Error("Unable to reach the sign-in service. Please try again.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Google authentication failed. Please try again.");
  }

  setStoredSession(COOKIE_SESSION_MARKER, data.user);
  return data;
}

/**
 * Authenticate with Email & Password
 */
export async function loginWithEmail(email, password) {
  let res;
  try {
    res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, ...collectLocalGuestContext() }),
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("Sign-in request timed out. Please check your connection and try again.");
    }
    throw new Error("Unable to reach the sign-in service. Please try again.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Invalid email or password.");
  }

  setStoredSession(COOKIE_SESSION_MARKER, data.user);
  return data;
}

/**
 * Register a new student with Email & Password
 */
export async function registerWithEmail(name, email, password, options = {}) {
  let res;
  try {
    res = await fetchWithTimeout(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        password,
        emailConsent: Boolean(options?.emailConsent),
        ...collectLocalGuestContext(),
      }),
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("Registration timed out. Please check your connection and try again.");
    }
    throw new Error("Unable to reach the registration service. Please try again.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Registration failed. Please try again.");
  }

  setStoredSession(COOKIE_SESSION_MARKER, data.user);
  return data;
}

/**
 * Single-flight session verification against /api/auth/me with timeout protection.
 * Returns explicit discriminated status so AuthContext never mistakes a network error
 * or unverified localStorage entry for a confirmed authenticated session.
 */
export async function verifyCurrentSession(token) {
  if (!token) return { status: "unauthorized", user: null };

  if (inFlightVerifyPromise) {
    return inFlightVerifyPromise;
  }

  inFlightVerifyPromise = (async () => {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/api/auth/me`,
        {
          method: "GET",
          credentials: "include",
          headers: buildAuthHeaders(token),
        },
        SESSION_VERIFY_TIMEOUT_MS
      );

      if (res.status === 401 || res.status === 403 || res.status === 404) {
        clearStoredSession();
        return { status: "unauthorized", user: null };
      }

      if (!res.ok) {
        return {
          status: "error",
          user: null,
          error: "The authentication service is temporarily unavailable. Please retry in a moment.",
        };
      }

      const data = await res.json().catch(() => ({}));
      if (data.user) {
        setStoredSession(COOKIE_SESSION_MARKER, data.user);
        return { status: "authenticated", user: data.user };
      }

      clearStoredSession();
      return { status: "unauthorized", user: null };
    } catch (err) {
      const timedOut = err?.name === "AbortError";
      console.error("[authService] Session verification failed:", timedOut ? "timeout" : err);
      return {
        status: "error",
        user: null,
        error: timedOut
          ? "Session verification timed out. Please check your connection and retry."
          : "Unable to reach the authentication service. Please try again.",
      };
    } finally {
      inFlightVerifyPromise = null;
    }
  })();

  return inFlightVerifyPromise;
}

/**
 * Backwards-compatible wrapper returning confirmed user or null.
 */
export async function getCurrentUser(token) {
  const result = await verifyCurrentSession(token);
  return result.status === "authenticated" ? result.user : null;
}

/**
 * Logout session
 */
export async function logoutUser(token) {
  try {
    await fetchWithTimeout(
      `${API_BASE_URL}/api/auth/logout`,
      {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders(token),
      },
      5000
    );
  } catch (err) {
    console.warn("[authService] Logout network error:", err);
  }
  clearStoredSession();
}
