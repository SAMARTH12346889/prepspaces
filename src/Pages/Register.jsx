import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { resolvePostAuthDestination, saveAuthReturnTarget } from "../utils/authRedirect";
import { InlineSpinner } from "../Componets/ui/LoadingStates";
import { ArrowLeft, Lock, Mail, User, AlertCircle, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    registerWithEmail,
    renderGoogleButton,
    ensureGsiLoaded,
    isAuthenticated,
    gsiLoaded,
    gsiError,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailConsent, setEmailConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [gsiTimedOut, setGsiTimedOut] = useState(false);
  const googleBtnContainerRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  const redirectOnce = React.useCallback(
    (authData = null, defaultIsNew = false) => {
      if (hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;
      navigate(
        resolvePostAuthDestination(location, {
          isNewUser: Boolean(authData?.isNewUser ?? defaultIsNew),
        }),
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
      renderGoogleButton(googleBtnContainerRef.current, {
        width: 340,
        emailConsent,
        onSuccess: (authData) => redirectOnce(authData),
        onError: (err) => {
          setError(err.message || "Google sign in failed. Please try again.");
        },
      });
    }
  }, [gsiLoaded, renderGoogleButton, redirectOnce, emailConsent]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError("Password must be between 8 and 128 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const authData = await registerWithEmail(name, email, password, { emailConsent });
      redirectOnce(authData, true);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col justify-between antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111]">
      <SiteHeader ctaId="register_header_try_q1" />

      {/* Main Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-8">
        <div className="w-full max-w-[420px] space-y-3.5 ps-page-enter">
          {/* Card Surface */}
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-7 shadow-[0_1px_2px_rgba(17,17,17,0.03),0_12px_32px_-16px_rgba(17,17,17,0.08)]">
            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="text-[26px] sm:text-[28px] font-bold text-[#111111] tracking-[-0.025em]">
                Create your account
              </h1>
              <p className="text-[14px] text-[#555555] mt-1.5 leading-[1.55]">
                Save your progress across courses, practice mock interviews, and track your readiness.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 p-3 text-[13px] text-red-800">
                <AlertCircle size={15} className="text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {/* Google Signup Section */}
            <div className="space-y-3">
              <div className="flex justify-center min-h-[44px]">
                <div id="google-register-button" ref={googleBtnContainerRef} className="w-full flex justify-center" />
              </div>

              {!gsiLoaded && (gsiError || gsiTimedOut ? (
                <div className="w-full rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] py-2.5 px-4 text-center text-[13px] text-[#555555]">
                  Google Sign-Up is unavailable right now. Continue with email below.
                </div>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] py-2.5 px-4 text-[14px] font-medium text-[#555555]"
                >
                  <InlineSpinner className="w-4 h-4" />
                  <span>Loading Google Sign-Up...</span>
                </button>
              ))}

              <p className="text-[12px] text-center text-[#6B6B6B] leading-relaxed">
                By registering, you agree to our{" "}
                <Link to="/terms-of-service" className="underline hover:text-[#111111] transition-colors">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy-policy" className="underline hover:text-[#111111] transition-colors">
                  Privacy Policy
                </Link>.
              </p>
            </div>

            {/* Divider */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E5E5E5]" />
              </div>
              <span className="relative bg-white px-3 text-[12px] font-medium text-[#6B6B6B] uppercase tracking-[0.06em]">
                or with email
              </span>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="register-name" className="block text-[13px] font-semibold text-[#111111] mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B6B6B]">
                    <User size={16} aria-hidden="true" />
                  </div>
                  <input
                    id="register-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="ps-input w-full pl-10 pr-4 bg-[#FAFAFA] focus:bg-white placeholder:text-[#6B6B6B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="block text-[13px] font-semibold text-[#111111] mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B6B6B]">
                    <Mail size={16} aria-hidden="true" />
                  </div>
                  <input
                    id="register-email"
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
                <label htmlFor="register-password" className="block text-[13px] font-semibold text-[#111111] mb-1.5">
                  Password (min 8 characters)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B6B6B]">
                    <Lock size={16} aria-hidden="true" />
                  </div>
                  <input
                    id="register-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Create a password"
                    className="ps-input w-full pl-10 pr-4 bg-[#FAFAFA] focus:bg-white placeholder:text-[#6B6B6B] transition-colors"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-[12px] text-[#555555] leading-relaxed cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={emailConsent}
                  onChange={(e) => setEmailConsent(e.target.checked)}
                  className="mt-0.5 rounded border-[#D4D4D8] accent-[#111111]"
                />
                <span>
                  Send me a welcome email with a direct link to Question 1 and a single 2-day practice reminder (optional).
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="ps-btn ps-btn-primary w-full mt-2 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {submitting && <InlineSpinner tone="light" className="h-4 w-4" />}
                <span>{submitting ? "Creating account..." : "Create account"}</span>
              </button>
            </form>

            {/* Bottom Links */}
            <div className="mt-6 pt-5 border-t border-[#E5E5E5] text-center">
              <p className="text-[14px] text-[#555555]">
                Already have an account?{" "}
                <Link
                  to="/login"
                  replace
                  state={location.state}
                  className="font-semibold text-[#C2410C] hover:text-[#9A3412] hover:underline transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Landing Page Link */}
          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#555555] hover:text-[#111111] transition-colors"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
