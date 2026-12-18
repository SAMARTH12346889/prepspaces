import { API_BASE_URL } from "../config/auth";

const LEGACY_TOKEN_KEY = "prepspaces_auth_token";
const LEGACY_TOKEN_ALT_KEY = "prepspaces_token";
const AUTH_COOKIE_FLAG_KEY = "prepspaces_auth_active";
const USER_STORAGE_KEY = "prepspaces_auth_user";

export const COOKIE_SESSION_MARKER = "cookie_session";

/**
 * Retrieve active authentication indicator (or legacy non-browser override if present in memory).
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
 * Builds Authorization headers only when a real explicit bearer token exists (not for HttpOnly cookie markers).
 */
export function buildAuthHeaders(token = getStoredToken(), extra = {}) {
  const headers = { ...extra };
  if (token && token !== COOKIE_SESSION_MARKER) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Retrieve stored cached user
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
 * Clear stored auth session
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
  const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      credential,
      emailConsent: Boolean(options?.emailConsent),
      ...collectLocalGuestContext(),
    }),
  });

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
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, ...collectLocalGuestContext() }),
  });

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
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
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

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Registration failed. Please try again.");
  }

  setStoredSession(COOKIE_SESSION_MARKER, data.user);
  return data;
}

/**
 * Validate session token/cookie with backend and fetch current profile
 */
export async function getCurrentUser(token) {
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: "GET",
      credentials: "include",
      headers: buildAuthHeaders(token),
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 404) {
        clearStoredSession();
      }
      return null;
    }

    const data = await res.json();
    if (data.user) {
      setStoredSession(COOKIE_SESSION_MARKER, data.user);
      return data.user;
    }
    return null;
  } catch (err) {
    console.error("[authService] Error fetching current user:", err);
    // Return cached user if network is temporarily unavailable
    return getStoredUser();
  }
}

/**
 * Logout session
 */
export async function logoutUser(token) {
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders(token),
    });
  } catch (err) {
    console.warn("[authService] Logout network error:", err);
  }
  clearStoredSession();
}
