import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getStoredToken,
  getStoredUser,
  getCurrentUser,
  loginWithGoogle as apiLoginWithGoogle,
  loginWithEmail as apiLoginWithEmail,
  registerWithEmail as apiRegisterWithEmail,
  logoutUser,
  clearStoredSession,
  buildAuthHeaders,
  COOKIE_SESSION_MARKER,
} from "../services/authService";
import { syncLocalProgressToServer } from "../services/progressService";
import { migrateGuestProgress } from "../services/unlockingService";
import { mergePendingGuestInterview } from "../services/interviewGuestService";
import { GOOGLE_CLIENT_ID, API_BASE_URL } from "../config/auth";
import { trackEvent } from "../services/analyticsService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => !getStoredUser() && !!getStoredToken());
  const [gsiLoaded, setGsiLoaded] = useState(false);

  // Validate active session on initial load
  useEffect(() => {
    let isMounted = true;
    const initialToken = getStoredToken();

    if (initialToken) {
      getCurrentUser(initialToken)
        .then((fetchedUser) => {
          if (isMounted) {
            if (fetchedUser) {
              setUser(fetchedUser);
              setToken(initialToken);
              // Background sync local progress and migrate any un-merged guest interview/course data
              syncLocalProgressToServer(initialToken);
              migrateGuestProgress(initialToken);
            } else {
              setUser(null);
              setToken(null);
            }
            setLoading(false);
          }
        })
        .catch(() => {
          if (isMounted) setLoading(false);
        });
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamically load Google Identity Services script
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.google?.accounts?.id) {
      setGsiLoaded(true);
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
      script.onload = () => setGsiLoaded(true);
      script.onerror = () => console.warn("[Auth] Failed to load Google Identity Services.");
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", () => setGsiLoaded(true));
    }
  }, []);

  // Handle Google Login Callback
  const handleGoogleCredentialResponse = useCallback(
    async (response, options = {}) => {
      if (!response?.credential) {
        throw new Error("No credential received from Google.");
      }
      const data = await apiLoginWithGoogle(response.credential, options);
      setToken(COOKIE_SESSION_MARKER);
      setUser(data.user);
      trackEvent(data.isNewUser ? "sign_up" : "login", {
        method: "google",
        is_guest: false,
      });
      await Promise.all([
        syncLocalProgressToServer(COOKIE_SESSION_MARKER),
        migrateGuestProgress(COOKIE_SESSION_MARKER),
        mergePendingGuestInterview(COOKIE_SESSION_MARKER),
      ]);
      return data;
    },
    []
  );

  // Login with Google credential
  const loginWithGoogle = useCallback(
    async (credential, options = {}) => {
      const data = await apiLoginWithGoogle(credential, options);
      setToken(COOKIE_SESSION_MARKER);
      setUser(data.user);
      trackEvent(data.isNewUser ? "sign_up" : "login", {
        method: "google",
        is_guest: false,
      });
      await Promise.all([
        syncLocalProgressToServer(COOKIE_SESSION_MARKER),
        migrateGuestProgress(COOKIE_SESSION_MARKER),
        mergePendingGuestInterview(COOKIE_SESSION_MARKER),
      ]);
      return data;
    },
    []
  );

  // Login with Email
  const loginWithEmail = useCallback(async (email, password) => {
    const data = await apiLoginWithEmail(email, password);
    setToken(COOKIE_SESSION_MARKER);
    setUser(data.user);
    trackEvent("login", {
      method: "email",
      is_guest: false,
    });
    await Promise.all([
      syncLocalProgressToServer(COOKIE_SESSION_MARKER),
      migrateGuestProgress(COOKIE_SESSION_MARKER),
      mergePendingGuestInterview(COOKIE_SESSION_MARKER),
    ]);
    return data;
  }, []);

  // Register with Email
  const registerWithEmail = useCallback(async (name, email, password, options = {}) => {
    const data = await apiRegisterWithEmail(name, email, password, options);
    setToken(COOKIE_SESSION_MARKER);
    setUser(data.user);
    trackEvent("sign_up", {
      method: "email",
      is_guest: false,
    });
    await Promise.all([
      syncLocalProgressToServer(COOKIE_SESSION_MARKER),
      migrateGuestProgress(COOKIE_SESSION_MARKER),
      mergePendingGuestInterview(COOKIE_SESSION_MARKER),
    ]);
    return data;
  }, []);

  // Logout - completely resets auth session, storage, and redirects cleanly
  const logout = useCallback(() => {
    const activeToken = token || getStoredToken();

    // 1. Immediately wipe all localStorage and sessionStorage keys
    clearStoredSession();
    try {
      localStorage.removeItem("prepspaces_auth_token");
      localStorage.removeItem("prepspaces_auth_user");
      // Clean up any other auth keys
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (key.startsWith("prepspaces_auth") || key.startsWith("pps_"))) {
          localStorage.removeItem(key);
        }
      }
      sessionStorage.clear();
    } catch (e) {
      console.warn("[Auth] Storage clear error:", e);
    }

    // 2. Prevent Google Identity Services auto-login
    try {
      if (typeof window !== "undefined" && window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect?.();
        window.google.accounts.id.cancel?.();
      }
    } catch (e) {
      console.warn("[Auth] Failed to disable Google auto-select:", e);
    }

    // 3. Clear in-memory React auth state
    setToken(null);
    setUser(null);

    // 4. Invalidate backend session asynchronously with keepalive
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

    // 5. Notify cross-component and cross-tab listeners
    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("prepspaces_auth_changed"));
    } catch {}

    // 6. Hard replace location to root landing page (guarantees clean slate and avoids back-button loop)
    if (typeof window !== "undefined") {
      window.location.replace("/");
    }
  }, [token]);

  // Render Google Identity Services button inside a container
  const renderGoogleButton = useCallback(
    (containerElement, options = {}) => {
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
    [gsiLoaded, handleGoogleCredentialResponse]
  );

  const value = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    loading,
    gsiLoaded,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logout,
    renderGoogleButton,
    handleGoogleCredentialResponse,
  };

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
