import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { resolvePostAuthDestination, saveAuthReturnTarget } from "../utils/authRedirect";
import { InlineSpinner } from "../Componets/ui/LoadingStates";
import { Lock, Mail, AlertCircle } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loginWithEmail,
    renderGoogleButton,
    ensureGsiLoaded,
    isAuthenticated,
    gsiLoaded,
    gsiError,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [gsiTimedOut, setGsiTimedOut] = useState(false);
  const googleBtnContainerRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  const redirectOnce = React.useCallback(
    (authData = null) => {
      if (hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;
      navigate(
        resolvePostAuthDestination(location, { isNewUser: Boolean(authData?.isNewUser) }),
        { replace: true }
      );
    },
    [navigate, location]
  );

  useEffect(() => {
    if (location.state?.from) {
      saveAuthReturnTarget(location.state.from);
    }
  }, [location.state]);

  useEffect(() => {
    if (isAuthenticated) {
      redirectOnce();
    }
  }, [isAuthenticated, redirectOnce]);

  // Lazy-load Google Identity Services only on auth pages, with 5s timeout fallback
  useEffect(() => {
    ensureGsiLoaded?.();
    if (gsiLoaded || gsiError) return;
    const t = setTimeout(() => setGsiTimedOut(true), 5000);
    return () => clearTimeout(t);
  }, [ensureGsiLoaded, gsiLoaded, gsiError]);

  useEffect(() => {
    if (gsiLoaded && googleBtnContainerRef.current) {
      const containerWidth = googleBtnContainerRef.current.clientWidth || 340;
      renderGoogleButton(googleBtnContainerRef.current, {
        width: Math.min(340, Math.max(220, containerWidth)),
        onSuccess: (authData) => redirectOnce(authData),
        onError: (err) => {
          setError(err.message || "Google sign in failed. Please try again.");
        },
      });
    }
  }, [gsiLoaded, renderGoogleButton, redirectOnce]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const authData = await loginWithEmail(email, password);
      redirectOnce(authData);
    } catch (err) {
      setError(err.message || "Failed to sign in. Please verify your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col justify-between antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111]">
      <SiteHeader ctaId="login_header_try_q1" />

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-8">
        <div className="w-full max-w-[420px] space-y-3.5 ps-page-enter">
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-7 shadow-[0_1px_2px_rgba(17,17,17,0.03),0_12px_32px_-16px_rgba(17,17,17,0.08)]">
            <div className="text-center mb-6">
              <h1 className="text-[26px] sm:text-[28px] font-bold text-[#111111] tracking-[-0.025em]">
                Welcome back
              </h1>
              <p className="text-[14px] text-[#555555] mt-1.5 leading-[1.55]">
                Sign in to save your course progress across devices and track your learning.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 p-3 text-[13px] text-red-800">
                <AlertCircle size={15} className="text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {/* Google Login Section */}
            <div className="space-y-3">
              <div className="flex justify-center min-h-[44px]">
                <div id="google-login-button" ref={googleBtnContainerRef} className="w-full flex justify-center" />
              </div>

              {!gsiLoaded && (gsiError || gsiTimedOut ? (
                <div className="w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] py-2.5 px-4 text-center text-[13px] text-[#555555]">
                  Google Sign-In is unavailable right now. Continue with email below.
                </div>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] py-2.5 px-4 text-[14px] font-medium text-[#555555]"
                >
                  <InlineSpinner className="w-4 h-4" />
                  <span>Loading Google Sign-In...</span>
                </button>
              ))}

              <p className="text-[12px] text-center text-[#6B6B6B] leading-relaxed">
                By signing in, you agree to our{" "}
                <Link to="/terms-of-service" className="underline hover:text-[#111111] transition-colors">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy-policy" className="underline hover:text-[#111111] transition-colors">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>

            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E5E5E5]" />
              </div>
              <span className="relative bg-white px-3 text-[12px] font-medium text-[#6B6B6B] uppercase tracking-[0.06em]">
                or with email
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-[13px] font-semibold text-[#111111] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B6B6B]">
                    <Mail size={16} aria-hidden="true" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="student@university.edu"
                    className="ps-input w-full pl-10 pr-4 bg-[#FAFAFA] focus:bg-white placeholder:text-[#6B6B6B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-[13px] font-semibold text-[#111111] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B6B6B]">
                    <Lock size={16} aria-hidden="true" />
                  </div>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter your password"
                    className="ps-input w-full pl-10 pr-4 bg-[#FAFAFA] focus:bg-white placeholder:text-[#6B6B6B] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="ps-btn ps-btn-primary w-full mt-2 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {submitting && <InlineSpinner tone="light" className="h-4 w-4" />}
                <span>{submitting ? "Signing in..." : "Sign in with email"}</span>
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E5E5E5] text-center">
              <p className="text-[14px] text-[#555555]">
                Don&apos;t have an account yet?{" "}
                <Link
                  to="/register"
                  replace
                  state={location.state}
                  className="font-semibold text-[#C2410C] hover:text-[#9A3412] hover:underline transition-colors"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
