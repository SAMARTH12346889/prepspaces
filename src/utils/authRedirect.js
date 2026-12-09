const AUTH_RETURN_STORAGE_KEY = "prepspaces_post_auth_redirect";
const AUTH_ROUTES = new Set(["/login", "/register"]);

export function sanitizeRedirectPath(candidate) {
  if (!candidate || typeof candidate !== "string") return null;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  const cleanPathname = trimmed.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (AUTH_ROUTES.has(cleanPathname)) return null;
  return trimmed;
}

export function buildReturnTarget(locationLike) {
  if (!locationLike) return null;
  if (typeof locationLike === "string") {
    return sanitizeRedirectPath(locationLike);
  }
  const combined = `${locationLike.pathname || "/"}${locationLike.search || ""}${locationLike.hash || ""}`;
  return sanitizeRedirectPath(combined);
}

export function saveAuthReturnTarget(target) {
  if (typeof window === "undefined") return null;
  const safe = buildReturnTarget(target);
  if (!safe) return null;
  try {
    window.sessionStorage.setItem(AUTH_RETURN_STORAGE_KEY, safe);
  } catch {
    // Ignore storage errors in private browsing
  }
  return safe;
}

export function getAuthReturnTarget(location, fallback = "/dashboard") {
  const fromState = buildReturnTarget(location?.state?.from);
  if (fromState) return fromState;

  if (location?.search) {
    try {
      const params = new URLSearchParams(location.search);
      const fromQuery =
        sanitizeRedirectPath(params.get("next")) ||
        sanitizeRedirectPath(params.get("returnTo")) ||
        sanitizeRedirectPath(params.get("redirect"));
      if (fromQuery) return fromQuery;
    } catch {
      // Ignore malformed search params
    }
  }

  if (typeof window !== "undefined") {
    try {
      const stored = sanitizeRedirectPath(window.sessionStorage.getItem(AUTH_RETURN_STORAGE_KEY));
      if (stored) return stored;
    } catch {
      // Ignore storage access errors
    }
  }

  return fallback;
}

export function clearAuthReturnTarget() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(AUTH_RETURN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function resolvePostAuthDestination(location, { isNewUser = false } = {}) {
  const explicitTarget = getAuthReturnTarget(location, "");
  clearAuthReturnTarget();
  if (explicitTarget) {
    return explicitTarget;
  }
  return isNewUser ? "/dashboard?welcome=1" : "/dashboard";
}
