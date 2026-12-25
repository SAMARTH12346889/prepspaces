import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Mic,
  Clock,
  Sparkles,
  ArrowLeft,
  BookOpen,
  ShieldCheck,
  BarChart3,
  ChevronRight,
  MonitorCheck,
  LogOut,
  User,
} from "lucide-react";
import { useSafeBack } from "../utils/navigation";
import Logo from "../Componets/Logo";

export default function InterviewComingSoon() {
  const navigate = useNavigate();
  const { goBack } = useSafeBack("/");
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#FAFAFA] text-[#111111] px-4 py-6 sm:px-6 sm:py-8 md:px-12 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col justify-between antialiased selection:bg-[#FF6B2C]/20 selection:text-[#111111]">

      <div className="relative z-10 mx-auto max-w-4xl w-full flex-1 flex flex-col justify-center my-auto">
        {/* Top Header / Navigation - Perfectly aligned with card margins */}
        <div className="mb-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goBack("/")}
            className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-4 py-2 text-xs font-semibold text-[#555555] hover:border-orange-300 hover:text-[#FF6B2C] transition shadow-xs  active:scale-95 cursor-pointer shrink-0"
            aria-label="Back to Home"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-white px-3 py-1.5 sm:py-2 text-xs font-bold text-[#555555] hover:border-orange-300 hover:text-[#FF6B2C] transition shadow-2xs  cursor-pointer"
                  title="Go to Dashboard"
                >
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt=""
                      className="w-5 h-5 rounded-full object-cover border border-orange-400"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User size={14} className="text-[#FF6B2C]" />
                  )}
                  <span className="hidden sm:inline font-bold">{user?.name?.split(" ")[0] || "Dashboard"}</span>
                </Link>
                <button
                  type="button"
                  onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  logout();
                }}
                  title="Log Out"
                  aria-label="Log Out"
                  className="flex items-center gap-1 rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-[#555555] hover:text-red-600 hover:border-red-200 transition shadow-2xs  cursor-pointer active:scale-95"
                >
                  <LogOut size={14} />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-white px-3 py-1.5 sm:py-2 text-xs font-bold text-[#555555] hover:border-orange-300 hover:text-[#FF6B2C] transition shadow-2xs  cursor-pointer active:scale-95"
              >
                <User size={14} className="text-[#FF6B2C]" />
                <span>Sign In</span>
              </Link>
            )}
            <Logo size="sm" suffix="Interview" />
          </div>
        </div>

        {/* Coming Soon Hero Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E5E5E5] bg-white p-8 sm:p-12 md:p-14 shadow-sm  text-center w-full">
          {/* Decorative ambient badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/90 px-4 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-6 ">
            <Clock size={14} className="text-[#FF6B2C] animate-pulse" />
            <span>Module Under Active Refinement • Coming Soon</span>
          </div>

          {/* Central Hero Icon */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FF6B2C] to-[#C2410C] text-white shadow-[0_12px_32px_rgba(249,115,22,0.28)] ring-8 ring-orange-50/80">
            <Mic size={36} />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#111111]">
            AI Technical Mock Interviews
          </h1>

          <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base leading-relaxed text-[#555555]">
            We are currently upgrading the real-time spoken interview engine, anti-cheat proctoring defense, and instant rubric scoring system. This feature will launch in an upcoming release!
          </p>

          {/* Features in development preview */}
          <div className="mt-9 grid gap-4 sm:grid-cols-3 text-left">
            <div className="flex flex-col justify-start rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA]/90 p-5  transition hover:border-orange-300 hover:bg-white shadow-2xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-[#C2410C] mb-3">
                <Mic size={18} />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Spoken Practice</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B6B6B]">
                Natural back-and-forth verbal dialogue with low-latency Whisper speech capture.
              </p>
            </div>

            <div className="flex flex-col justify-start rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA]/90 p-5  transition hover:border-orange-300 hover:bg-white shadow-2xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-[#C2410C] mb-3">
                <ShieldCheck size={18} />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Screen Defense</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B6B6B]">
                Realistic proctoring with camera and entire-screen verification.
              </p>
            </div>

            <div className="flex flex-col justify-start rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA]/90 p-5  transition hover:border-orange-300 hover:bg-white shadow-2xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-[#C2410C] mb-3">
                <BarChart3 size={18} />
              </div>
              <h3 className="text-sm font-bold text-[#111111]">Hiring Rubric</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B6B6B]">
                Comprehensive evaluation covering technical depth, design, and communication.
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate("/learning")}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF6B2C] to-[#C2410C] px-6 py-3.5 text-xs sm:text-sm font-bold text-white shadow-[0_4px_16px_rgba(249,115,22,0.3)] transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <BookOpen size={16} />
              <span>Explore Study Modules</span>
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-2xl border border-[#E5E5E5] bg-white px-6 py-3.5 text-xs sm:text-sm font-semibold text-[#555555] hover:border-orange-300 hover:text-[#FF6B2C] hover:bg-[#FAFAFA] transition shadow-xs active:scale-95 cursor-pointer"
            >
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center font-mono text-[11px] text-[#6B6B6B] mt-6">
          Prepspaces Technical Mock System • Stay tuned for announcements
        </p>
      </div>
    </div>
  );
}
