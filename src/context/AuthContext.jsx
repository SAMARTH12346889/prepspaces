import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  getStoredToken,
  verifyCurrentSession,
  loginWithGoogle as apiLoginWithGoogle,
  loginWithEmail as apiLoginWithEmail,
  registerWithEmail as apiRegisterWithEmail,
  clearStoredSession,
  buildAuthHeaders,
  COOKIE_SESSION_MARKER,
} from "../services/authService";
import { syncLocalProgressToServer } from "../services/progressService";
import { migrateGuestProgress } from "../services/unlockingService";
import { getPendingGuestInterview, mergePendingGuestInterview } from "../services/interviewGuestService";
import { clearCourseContentCache } from "../services/courseContentService";
import { GOOGLE_CLIENT_ID, API_BASE_URL } from "../config/auth";
import { trackEvent } from "../services/analyticsService";

const AuthContext = createContext(null);

// Single-flight guard so overlapping post-auth background syncs never duplicate requests
let postAuthSyncInFlight = null;

function hasLocalGuestIds() {
  if (typeof window === "undefined") return false;
  try {
    const gId = localStorage.getItem("prepspaces_guest_session_id");
    const cUid = localStorage.getItem("prepspaces_candidate_uid");
    const activeSid = localStorage.getItem("prepwise_interview_session_id");
    return Boolean(
      (gId && !String(gId).startsWith("usr_")) ||
      (cUid && !String(cUid).startsWith("usr_")) ||
      (activeSid && !String(activeSid).startsWith("local_"))
    );
  } catch {
    return false;
  }
}

/**
 * Runs non-blocking post-auth background sync AFTER navigation is already triggered.
 * Idempotent & retryable: clears in-flight lock on completion/failure so future syncs can retry.
 * InterviewRoom also merges any unmerged pending guest interview on /interview?resumeGuest=1.
 */
function schedulePostAuthSync(sessionToken, { skipGuestMigration = false } = {}) {
  if (postAuthSyncInFlight) return postAuthSyncInFlight;

  const tasks = [syncLocalProgressToServer(sessionToken)];
  if (!skipGuestMigration && hasLocalGuestIds()) {
    tasks.push(migrateGuestProgress(sessionToken));
  }
  const pending = getPendingGuestInterview();
  if (pending?.sessionId && !pending.merged) {
    tasks.push(mergePendingGuestInterview(sessionToken));
  }

  postAuthSyncInFlight = Promise.allSettled(tasks)
    .catch(() => {})
    .finally(() => {
      postAuthSyncInFlight = null;
    });
  return postAuthSyncInFlight;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  // NEVER mark an unverified localStorage user as confirmed authenticated before /api/auth/me resolves
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [sessionError, setSessionError] = useState(null);
  const [gsiLoaded, setGsiLoaded] = useState(() =>
    typeof window !== "undefined" && Boolean(window.google?.accounts?.id)
  );
  const [gsiError, setGsiError] = useState(false);

  const authInFlightRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const verifySession = useCallback(async () => {
    const initialToken = getStoredToken();
    if (!initialToken) {
      if (mountedRef.current) {
        setToken(null);
        setUser(null);
        setSessionError(null);
        setLoading(false);
      }
      return { status: "unauthorized", user: null };
    }

    if (mountedRef.current) {
      setLoading(true);
      setSessionError(null);
    }

    const result = await verifyCurrentSession(initialToken);

    if (!mountedRef.current) return result;

    if (result.status === "authenticated" && result.user) {
      setUser(result.user);
      setToken(initialToken);
      setSessionError(null);
      setLoading(false);
      // Non-blocking background progress sync after confirmed session (only migrate if guest data exists)
      schedulePostAuthSync(initialToken, { skipGuestMigration: !hasLocalGuestIds() });
    } else if (result.status === "unauthorized") {
      setUser(null);
      setToken(null);
      setSessionError(null);
      setLoading(false);
    } else {
      // Transient network error or timeout: keep user null (never show unverified dashboard!)
      setUser(null);
      setSessionError(result.error || "Unable to verify your session right now.");
      setLoading(false);
    }
    return result;
  }, []);

  // Validate active session on initial load
  useEffect(() => {
    verifySession();
  }, [verifySession]);

  // Lazy-load Google Identity Services script ONLY on auth surfaces (never on course/doc pages)
  const ensureGsiLoaded = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.google?.accounts?.id) {
      setGsiLoaded(true);
      setGsiError(false);
      return;
    }

    const scriptId = "google-identity-services-script";
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (mountedRef.current) {
          setGsiLoaded(true);
          setGsiError(false);
        }
      };
      script.onerror = () => {
        console.warn("[Auth] Failed to load Google Identity Services.");
        if (mountedRef.current) setGsiError(true);
      };
      document.head.appendChild(script);
    } else {
      const onLoad = () => {
        if (mountedRef.current) {
          setGsiLoaded(true);
          setGsiError(false);
        }
      };
      const onErr = () => {
        if (mountedRef.current) setGsiError(true);
      };
      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onErr, { once: true });
    }
  }, []);

  // Complete auth cleanly with single-flight protection against duplicate requests
  const handleGoogleCredentialResponse = useCallback(async (response, options = {}) => {
    if (!response?.credential) {
      throw new Error("No credential received from Google.");
    }
    if (authInFlightRef.current) {
      throw new Error("Authentication already in progress. Please wait.");
    }
    authInFlightRef.current = true;
    try {
      const data = await apiLoginWithGoogle(response.credential, options);
      setToken(COOKIE_SESSION_MARKER);
      setUser(data.user);
      setSessionError(null);
      setLoading(false);
      trackEvent(data.isNewUser ? "sign_up" : "login", {
        method: "google",
        is_guest: false,
      });
      // Navigate immediately after auth succeeds; run non-critical sync/migration in background
      schedulePostAuthSync(COOKIE_SESSION_MARKER, {
        skipGuestMigration: Boolean(data.migration || data.migrationScheduled),
      });
      return data;
    } finally {
      authInFlightRef.current = false;
    }
  }, []);

  const loginWithGoogle = useCallback(async (credential, options = {}) => {
    return handleGoogleCredentialResponse({ credential }, options);
  }, [handleGoogleCredentialResponse]);

  const loginWithEmail = useCallback(async (email, password) => {
    if (authInFlightRef.current) {
      throw new Error("Sign-in already in progress. Please wait.");
    }
    authInFlightRef.current = true;
    try {
      const data = await apiLoginWithEmail(email, password);
      setToken(COOKIE_SESSION_MARKER);
      setUser(data.user);
      setSessionError(null);
      setLoading(false);
      trackEvent("login", {
        method: "email",
        is_guest: false,
      });
      schedulePostAuthSync(COOKIE_SESSION_MARKER, {
        skipGuestMigration: Boolean(data.migration || data.migrationScheduled),
      });
      return data;
    } finally {
      authInFlightRef.current = false;
    }
  }, []);

  const registerWithEmail = useCallback(async (name, email, password, options = {}) => {
    if (authInFlightRef.current) {
      throw new Error("Registration already in progress. Please wait.");
    }
    authInFlightRef.current = true;
    try {
      const data = await apiRegisterWithEmail(name, email, password, options);
      setToken(COOKIE_SESSION_MARKER);
      setUser(data.user);
      setSessionError(null);
      setLoading(false);
      trackEvent("sign_up", {
        method: "email",
        is_guest: false,
      });
      schedulePostAuthSync(COOKIE_SESSION_MARKER, {
        skipGuestMigration: Boolean(data.migration || data.migrationScheduled),
      });
      return data;
    } finally {
      authInFlightRef.current = false;
    }
  }, []);

  // Logout - wipes auth/user-scoped keys (without nuking unrelated origin sessionStorage)
  const logout = useCallback(() => {
    const activeToken = token || getStoredToken();

    clearStoredSession();
    clearCourseContentCache();
    try {
      localStorage.removeItem("prepspaces_auth_token");
      localStorage.removeItem("prepspaces_auth_user");
      localStorage.removeItem("prepspaces_user_reports");
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("prepspaces_auth") || key.startsWith("pps_"))) {
          localStorage.removeItem(key);
        }
      }
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const key = sessionStorage.key(i);
        if (key && (key.startsWith("prepspaces_auth") || key.startsWith("pps_"))) {
          sessionStorage.removeItem(key);
        }
      }
    } catch (e) {
      console.warn("[Auth] Storage clear error:", e);
    }

    try {
      if (typeof window !== "undefined" && window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect?.();
        window.google.accounts.id.cancel?.();
      }
    } catch (e) {
      console.warn("[Auth] Failed to disable Google auto-select:", e);
    }

    setToken(null);
    setUser(null);
    setSessionError(null);
    setLoading(false);

    if (activeToken) {
      try {
        fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: "POST",
          credentials: "include",
          headers: buildAuthHeaders(activeToken, {
            "Content-Type": "application/json",
          }),
          keepalive: true,
        }).catch(() => {});
      } catch (err) {
        console.warn("[Auth] Backend logout request error:", err);
      }
    }

    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("prepspaces_auth_changed"));
    } catch {
      // Ignore event errors
    }

    if (typeof window !== "undefined") {
      window.location.replace("/");
    }
  }, [token]);

  // Render Google Identity Services button inside a container (lazy-loads script on demand)
  const renderGoogleButton = useCallback(
    (containerElement, options = {}) => {
      ensureGsiLoaded();
      if (!gsiLoaded || !window.google?.accounts?.id || !containerElement) {
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (res) => {
            try {
              const authData = await handleGoogleCredentialResponse(res, {
                emailConsent: Boolean(options.emailConsent),
              });
              if (options.onSuccess) options.onSuccess(authData);
            } catch (err) {
              if (options.onError) options.onError(err);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        window.google.accounts.id.renderButton(containerElement, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "left",
          width: options.width || "100%",
          locale: "en",
        });
      } catch (err) {
        console.warn("[Auth] Error rendering Google button:", err);
      }
    },
    [gsiLoaded, ensureGsiLoaded, handleGoogleCredentialResponse]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      loading,
      sessionError,
      retrySessionVerification: verifySession,
      gsiLoaded,
      gsiError,
      ensureGsiLoaded,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      logout,
      renderGoogleButton,
      handleGoogleCredentialResponse,
    }),
    [
      user,
      token,
      loading,
      sessionError,
      verifySession,
      gsiLoaded,
      gsiError,
      ensureGsiLoaded,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      logout,
      renderGoogleButton,
      handleGoogleCredentialResponse,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
