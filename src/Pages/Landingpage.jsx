import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

import { useNavigate, Link } from "react-router-dom";
import Logo from "../Componets/Logo";
import TrackedLink from "../Componets/TrackedLink";
import PracticeCTA from "../Componets/PracticeCTA";
import SampleInterviewReport from "../Componets/SampleInterviewReport";
import { getSynchronousInitialProgress, PROGRESS_UPDATED_EVENT } from "../services/progressService";
import { getPendingGuestInterview } from "../services/interviewGuestService";
import { openConsentPreferences } from "../services/consentService";
import { BRAND_INFO, HOME_PAGE } from "../data/seoContent";
import generatedManifest from "../data/generatedManifest.js";
import {
  Home,
  BookOpen,
  Mic,
  ChevronRight,
  ArrowRight,
  Menu,
  X,
  Terminal,
  Cloud,
  Compass,
  Network,
  Cpu,
  Globe,
  Brain,
  Play,
  CheckCircle2,
  Clock,
  Sliders,
  LogOut,
  User,
  Sparkles,
  Trophy,
} from "lucide-react";

function InstagramIcon({ size = 16, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Landingpage() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, token, isAuthenticated, logout } = useAuth();
  const [resumeBanner, setResumeBanner] = useState(null);

  useEffect(() => {
    const syncResume = () => {
      try {
        const pendingGuest = getPendingGuestInterview();
        if (pendingGuest?.sessionId) {
          setResumeBanner({
            kind: "interview",
            title: "Continue Where You Left Off — Mock Interview Q2",
            subtitle: "Your Question 1 answer is saved. Resume to unlock full rubric scoring.",
            to: "/interview?resumeGuest=1",
            ctaLabel: "Resume Interview",
          });
          return;
        }
        const localData = getSynchronousInitialProgress();
        const recent = localData?.summary?.recentlyStudied;
        if (recent) {
          setResumeBanner({
            kind: "course",
            title: `Continue: ${recent.currentModuleName || recent.title}`,
            subtitle: `${recent.title} • ${recent.completedModules}/${recent.totalModules} modules completed`,
            to: recent.currentModuleRoute || recent.route,
            ctaLabel: "Continue Module",
            practiceTo: `/interview?topic=${encodeURIComponent(recent.courseId || "system-design")}`,
          });
          return;
        }
        setResumeBanner(null);
      } catch {
        setResumeBanner(null);
      }
    };
    syncResume();
    window.addEventListener(PROGRESS_UPDATED_EVENT, syncResume);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, syncResume);
  }, []);
  
  // Real available learning tracks
  const availableTracks = [
    {
      id: "ai-engineering",
      title: "AI Engineering & Generative AI",
      subtitle: "Foundations, LLMs, RAG & Autonomous Agents",
      route: "/learning/ai",
      icon: Brain,
      color: "from-stone-900 via-orange-950 to-orange-600",
      tag: "Artificial Intelligence",
    },
    {
      id: "system-design",
      title: "System Design Masterclass",
      subtitle: "Scalability, Distributed Systems & Trade-offs",
      route: "/learning/system-design",
      icon: Network,
      color: "from-zinc-900 via-stone-800 to-orange-600",
      tag: "Architecture",
    },
    {
      id: "operating-systems",
      title: "Operating Systems Master Course",
      subtitle: "Kernel Internals, Memory & Low-Level Systems",
      route: "/learning/os",
      icon: Cpu,
      color: "from-stone-900 via-orange-950 to-orange-600",
      tag: "Core Systems",
    },
    {
      id: "networks",
      title: "Computer Networks & Internet",
      subtitle: "Protocols, Architecture, Sockets & Performance",
      route: "/learning/networks",
      icon: Globe,
      color: "from-stone-900 via-zinc-800 to-orange-600",
      tag: "Networking",
    },
    {
      id: "devops",
      title: "DevOps & SRE Track",
      subtitle: "Linux, Docker, Kubernetes & CI/CD",
      route: "/learning/devops/linux",
      icon: Terminal,
      color: "from-stone-900 to-orange-600",
      tag: "Infrastructure",
    },
  ];

  // Real available entry topics
  const featuredTopics = [
    {
      title: "Introduction to Architectural Thinking",
      track: "System Design",
      route: "/learning/system-design",
      tag: "Architecture",
    },
    {
      title: "OS Foundations & Hardware Mediation",
      track: "Operating Systems",
      route: "/learning/os",
      tag: "Core Systems",
    },
    {
      title: "Packet Switching & Internet Architecture",
      track: "Computer Networks",
      route: "/learning/networks",
      tag: "Networking",
    },
    {
      title: "Linux Administration & Permissions",
      track: "DevOps & SRE",
      route: "/learning/devops/linux",
      tag: "Foundations",
    },
    {
      title: "Cloud Foundations & Datacenters",
      track: "Cloud Computing",
      route: "/learning/cloud",
      tag: "Architecture",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-[#1c1917] flex antialiased font-sans selection:bg-[#f97316] selection:text-white overflow-x-clip">
      {/* Soft Ambient Warm Glow Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-orange-400/[0.04] rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-20 w-[450px] h-[450px] bg-amber-400/[0.03] rounded-full blur-[150px]" />
        <div className="absolute -bottom-20 left-1/3 w-[600px] h-80 bg-orange-500/[0.03] rounded-full blur-[160px]" />
      </div>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden touch-manipulation"
        />
      )}

      {/* ================= LEFT SIDEBAR ================= */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 flex flex-col border-r border-[#e7e3da] bg-white/95 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-transform duration-200 md:sticky md:top-0 md:h-screen md:max-h-screen md:translate-x-0 overflow-y-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center justify-between mb-8 px-3">
            <div
              className="flex items-center cursor-pointer py-1"
              onClick={() => navigate("/")}
              title="PrepSpaces"
            >
              <Logo size="md" />
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-stone-400 hover:text-stone-900 md:hidden cursor-pointer touch-manipulation select-none"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Label */}
          <div className="mb-3 px-3 text-[11px] font-bold tracking-[0.16em] text-stone-400 uppercase">
            Workspace
          </div>

          {/* Nav Items - Functional and Focused */}
          <nav className="space-y-1.5">
            {/* Active Overview item: Solid Orange Pill */}
            <button
              onClick={() => {
                setSidebarOpen(false);
                navigate("/");
              }}
              className="flex w-full items-center gap-3 rounded-2xl bg-[#f97316] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_16px_rgba(249,115,22,0.3)] transition-all hover:bg-[#ea580c] cursor-pointer touch-manipulation select-none"
            >
              <Home size={18} className="text-white" />
              <span>Overview</span>
            </button>

            {/* Dashboard: only visible when authenticated */}
            {isAuthenticated && (
              <Link
                to="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 transition-all cursor-pointer touch-manipulation select-none"
              >
                <Sliders size={18} className="text-stone-400" />
                <span>Dashboard</span>
              </Link>
            )}

            <Link
              to="/learning"
              onClick={() => setSidebarOpen(false)}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 transition-all cursor-pointer touch-manipulation select-none"
            >
              <BookOpen size={18} className="text-stone-400" />
              <span>Study</span>
            </Link>

            {/* Interviews */}
            <TrackedLink
              ctaId="home_sidebar_interview"
              to="/interview"
              onClick={() => setSidebarOpen(false)}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 transition-all cursor-pointer group touch-manipulation select-none"
            >
              <Mic size={18} className="text-stone-400 group-hover:text-stone-600 transition-colors" />
              <span>Interviews</span>
            </TrackedLink>
          </nav>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0 z-10 overflow-x-clip">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#e7e3da] bg-[#f6f4ee]/80 px-3 sm:px-6 py-2.5 sm:py-4 pt-[max(0.6rem,env(safe-area-inset-top))] md:px-10">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#e7e3da] bg-white/80 p-2 text-stone-600 hover:bg-stone-200/50 md:hidden shadow-2xs cursor-pointer touch-manipulation select-none shrink-0"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="md:hidden min-w-0 shrink-0">
              <div className="min-[380px]:hidden">
                <Logo size="xs" markOnly onClick={() => navigate("/")} />
              </div>
              <div className="hidden min-[380px]:block">
                <Logo size="xs" onClick={() => navigate("/")} />
              </div>
            </div>
            <div className="hidden md:block min-w-0">
              <p className="text-xs font-semibold text-stone-500">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <p className="text-base font-bold tracking-tight text-[#18181b] lg:text-lg truncate">
                PrepSpaces Engineering Workspace
              </p>
            </div>
          </div>

          {/* Header Right Action */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-stone-200 bg-white/90 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs cursor-pointer shrink-0"
                >
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user?.name ? `${user.name} avatar` : "User profile avatar"}
                      loading="lazy"
                      className="w-5 h-5 rounded-full object-cover border border-orange-400"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User size={14} className="text-orange-500" />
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
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white/90 px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:text-red-600 hover:border-red-200 transition shadow-2xs cursor-pointer active:scale-95 shrink-0"
                >
                  <LogOut size={14} />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white border border-[#e7e3da] hover:border-orange-300 hover:text-orange-600 px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs font-bold text-stone-700 shadow-xs transition active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <User size={14} className="text-[#f97316]" />
                <span>Sign In</span>
              </Link>
            )}
            <Link
              to="/learning"
              className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#e7e3da] bg-white/90 px-2.5 py-1.5 sm:px-4 sm:py-2.5 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-xs cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
            >
              <BookOpen size={15} className="text-[#f97316]" />
              <span><span className="hidden min-[430px]:inline">Browse </span>Tracks</span>
            </Link>
          </div>
        </header>

        {/* Dashboard Main Content */}
        <main className="flex-1 px-3.5 py-4 sm:p-6 md:p-10 space-y-3.5 sm:space-y-6 max-w-7xl mx-auto w-full">
          {/* ================= HERO CARD: BLACK FEATURE CARD ================= */}
          <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#18181b] border border-stone-800 p-5 sm:p-7 md:p-9 text-white shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
            {/* Ambient geometric subtle glow rings on right */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full border border-orange-500/10 bg-orange-500/[0.04] blur-2xl" />
            <div className="pointer-events-none absolute right-12 top-6 h-60 w-60 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute right-24 top-16 h-44 w-44 rounded-full border border-orange-400/20" />

            <div className="relative z-10 max-w-2xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white/10 border border-white/15 px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                <Mic size={12} className="text-[#f97316]" />
                <span>{BRAND_INFO.trackCount} TRACKS &bull; {BRAND_INFO.totalModuleCount} MODULES &bull; FREE AI INTERVIEWS</span>
              </div>

              <h1 className="mt-2.5 sm:mt-4 text-xl sm:text-2xl font-extrabold tracking-tight text-white md:text-4xl leading-tight">
                {HOME_PAGE.h1}
              </h1>

              <p className="mt-2 sm:mt-3 text-xs md:text-sm text-stone-300 leading-relaxed max-w-2xl">
                {HOME_PAGE.whatIsPrepSpaces}
              </p>

              <div className="mt-4 sm:mt-6">
                <PracticeCTA
                  variant="hero"
                  topic="system-design"
                  role="backend"
                  ctaId="home_hero_start_interview"
                  secondaryTo="/learning"
                  secondaryLabel="Browse free courses"
                  showTrustCopy
                />
              </div>
            </div>
          </section>

          {resumeBanner && (
            <section
              aria-label="Continue where you left off"
              className="rounded-2xl border border-orange-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
                  Continue Where You Left Off
                </span>
                <p className="text-sm font-extrabold text-[#18181b] truncate mt-0.5">
                  {resumeBanner.title}
                </p>
                <p className="text-xs text-stone-600 truncate">{resumeBanner.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={resumeBanner.to}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2 text-xs font-bold text-white shadow-2xs transition"
                >
                  <span>{resumeBanner.ctaLabel}</span>
                  <ArrowRight size={14} />
                </Link>
                {resumeBanner.practiceTo && (
                  <Link
                    to={resumeBanner.practiceTo}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-200 bg-[#faf8f4] hover:border-orange-300 px-3.5 py-2 text-xs font-bold text-stone-800 transition"
                  >
                    <Mic size={13} className="text-[#ea580c]" />
                    <span>Mock Q1</span>
                  </Link>
                )}
              </div>
            </section>
          )}

          {/* ================= 2-COLUMN GRID (WHITE GLASS SURFACES) ================= */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2 items-stretch">
            {/* 1. LEARNING PATHS CARD */}
            <section className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/80 p-4 sm:p-6 md:p-7 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between h-full min-w-0">
              <div>
                <div className="flex items-center justify-between mb-2.5 sm:mb-3">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
                    LEARNING PATHS
                  </span>
                  <span className="rounded-full bg-orange-50 text-[#ea580c] border border-orange-200/60 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold">
                    {availableTracks.length} of {BRAND_INFO.trackCount} Tracks
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#18181b]">Explore Flagship Tracks</h2>
                <p className="mt-1 text-xs md:text-sm text-stone-500 leading-relaxed">
                  Explore AI, system design, operating systems, networks, and DevOps through structured masterclass tracks.
                </p>

                {/* Featured Tracks */}
                <div className="my-3.5 sm:my-5 space-y-2 sm:space-y-3">
                  {availableTracks.map((track) => {
                    const Icon = track.icon;
                    return (
                      <Link
                        key={track.id}
                        to={track.route}
                        className="group flex items-center justify-between gap-3 rounded-xl sm:rounded-2xl border border-stone-200/60 bg-stone-50/70 p-2.5 sm:p-3.5 cursor-pointer transition-all hover:border-orange-300 hover:bg-white hover:shadow-xs min-w-0 touch-manipulation select-none"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${track.color} text-white shadow-xs`}>
                            <Icon size={17} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs sm:text-sm font-bold text-[#18181b] group-hover:text-[#ea580c] transition truncate">
                              {track.title}
                            </h4>
                            <p className="text-[11px] text-stone-500 truncate">
                              {track.subtitle}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden xl:inline-block rounded-md border border-stone-200 bg-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-stone-600 whitespace-nowrap">
                            {track.tag}
                          </span>
                          <ChevronRight
                            size={16}
                            className="text-stone-400 group-hover:translate-x-0.5 group-hover:text-[#ea580c] transition shrink-0"
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#e7e3da]/70">
                <Link
                  to="/learning"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ea580c] hover:text-[#c2410c] transition cursor-pointer"
                >
                  <span>Browse all learning tracks</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </section>

            {/* 2. EXPLORE TOPICS CARD */}
            <section className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/80 p-4 sm:p-6 md:p-7 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col justify-between h-full min-w-0">
              <div>
                <div className="flex items-center justify-between mb-2.5 sm:mb-3">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
                    EXPLORE
                  </span>
                  <span className="rounded-full bg-stone-100 text-stone-700 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold">
                    Self-Paced
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#18181b]">Discover Your Next Topic</h3>
                <p className="mt-1 text-xs md:text-sm text-stone-500 leading-relaxed">
                  Choose a learning track and continue exploring technical concepts at your own pace.
                </p>

                {/* Real Available Starter Topics - Exactly 5 Featured Topics */}
                <div className="my-3.5 sm:my-5 space-y-2 sm:space-y-3">
                  {featuredTopics.map((topic, idx) => (
                    <Link
                      key={idx}
                      to={topic.route}
                      className="group flex items-center justify-between gap-3 rounded-xl sm:rounded-2xl border border-stone-200/60 bg-stone-50/70 p-2.5 sm:p-3.5 cursor-pointer transition-all hover:border-orange-300 hover:bg-white hover:shadow-xs min-w-0 touch-manipulation select-none"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-[#ea580c]">
                          <Compass size={17} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs sm:text-sm font-bold text-[#18181b] group-hover:text-[#ea580c] transition truncate">
                            {topic.title}
                          </h4>
                          <p className="text-[11px] text-stone-500 truncate">
                            {topic.track}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden xl:inline-block rounded-md border border-stone-200 bg-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-stone-600 whitespace-nowrap">
                          {topic.tag}
                        </span>
                        <ChevronRight
                          size={16}
                          className="text-stone-400 group-hover:translate-x-0.5 group-hover:text-[#ea580c] transition shrink-0"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#e7e3da]/70">
                <Link
                  to="/learning"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ea580c] hover:text-[#c2410c] transition cursor-pointer"
                >
                  <span>Explore Study section</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </section>
          </div>

          {/* ================= CURRICULUM HIGHLIGHTS STRIP ================= */}
          <section className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/80 p-4 sm:p-6 md:p-8 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
            <div className="flex flex-col gap-3.5 sm:gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
                  CURRICULUM OVERVIEW
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#18181b] mt-0.5 sm:mt-1">
                  Ready to start learning?
                </h3>
                <p className="mt-1 text-xs md:text-sm text-stone-500 max-w-xl">
                  Dive into Linux administration, container orchestration, multi-cloud architectures, and scalable system design.
                </p>
              </div>

              <TrackedLink
                ctaId="home_bottom_study_cta"
                to="/learning"
                className="inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#f97316] to-[#ea580c] px-4 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-[0_4px_16px_rgba(249,115,22,0.3)] transition-all hover:scale-105 active:scale-95 cursor-pointer self-start md:self-auto"
              >
                <BookOpen size={15} />
                <span>Go to Study Curriculum</span>
                <ChevronRight size={15} />
              </TrackedLink>
            </div>
          </section>

          {/* ================= SAMPLE FEEDBACK REPORT PREVIEW ================= */}
          <SampleInterviewReport
            compact
            topic="system-design"
            role="backend"
            ctaId="home_sample_report_cta"
          />

          {/* ================= ALL ENGINEERING TRACKS + CONCEPTS + GUIDES DIRECTORY ================= */}
          <section className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/85 p-4 sm:p-6 md:p-8 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
              <div>
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
                  COMPLETE PLATFORM DIRECTORY
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#18181b] mt-1">
                  All {BRAND_INFO.trackCount} Engineering Tracks ({BRAND_INFO.totalModuleCount} Modules)
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <Link
                  to="/concepts"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-[#faf8f4] px-3 py-1.5 text-stone-800 hover:border-orange-300 hover:text-[#ea580c] transition"
                >
                  <span>{BRAND_INFO.conceptCount} Concept Guides ({BRAND_INFO.conceptCategoryCount} Hubs)</span>
                  <ArrowRight size={13} />
                </Link>
                <Link
                  to="/guides"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-[#faf8f4] px-3 py-1.5 text-stone-800 hover:border-orange-300 hover:text-[#ea580c] transition"
                >
                  <span>{BRAND_INFO.guideCount} Interview Prep Guides</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {generatedManifest.tracks.map((track) => (
                <Link
                  key={track.id}
                  to={track.route}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#e7e3da] bg-[#fbfaf7] p-4 hover:border-orange-300 hover:bg-white transition"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#18181b]">{track.title}</h3>
                    <p className="mt-1 text-xs text-stone-500 line-clamp-2">{track.tagline}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-orange-50 border border-orange-200/70 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#ea580c]">
                    {track.moduleCount} modules
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* ================= VISIBLE HOMEPAGE FAQ ================= */}
          <section className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/85 p-4 sm:p-6 md:p-8 shadow-2xs space-y-4">
            <div>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-stone-400">
                QUICK ANSWERS
              </span>
              <h2 className="text-lg sm:text-2xl font-extrabold text-[#18181b] mt-1">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {HOME_PAGE.faqs.map((faq) => (
                <article
                  key={faq.question}
                  className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4 sm:p-5"
                >
                  <h3 className="text-sm font-bold text-[#18181b]">{faq.question}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {faq.answer}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* ================= SEO INTERNAL LINKING FOOTER ================= */}
          <footer className="mt-12 pt-8 border-t border-[#e7e3da] text-stone-600">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 text-xs">
              <div>
                <h4 className="font-bold text-stone-900 uppercase tracking-wider mb-3 text-[11px]">
                  Masterclass Tracks
                </h4>
                <ul className="space-y-2">
                  <li>
                    <Link to="/learning" className="hover:text-[#ea580c] transition font-semibold text-stone-800">
                      Full Curriculum Hub
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/system-design" className="hover:text-[#ea580c] transition">
                      System Design (24 Modules)
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/cloud" className="hover:text-[#ea580c] transition">
                      Cloud Computing (13 Modules)
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/devops/linux" className="hover:text-[#ea580c] transition">
                      DevOps &amp; SRE (12 Modules)
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/os" className="hover:text-[#ea580c] transition">
                      Operating Systems (24 Modules)
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/networks" className="hover:text-[#ea580c] transition">
                      Computer Networks (24 Modules)
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/cybersecurity" className="hover:text-[#ea580c] transition">
                      Cybersecurity (24 Modules)
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-stone-900 uppercase tracking-wider mb-3 text-[11px]">
                  System Design Deep Dives
                </h4>
                <ul className="space-y-2">
                  <li>
                    <Link to="/learning/system-design/architecture" className="hover:text-[#ea580c] transition">
                      Microservices vs Monoliths
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/system-design/databases" className="hover:text-[#ea580c] transition">
                      SQL, NoSQL &amp; B-Trees
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/system-design/caching" className="hover:text-[#ea580c] transition">
                      Distributed Caching &amp; Redis
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/system-design/consensus" className="hover:text-[#ea580c] transition">
                      Consensus &amp; Raft Protocol
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/system-design/traffic" className="hover:text-[#ea580c] transition">
                      Load Balancing &amp; Rate Limiting
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-stone-900 uppercase tracking-wider mb-3 text-[11px]">
                  Systems &amp; Security
                </h4>
                <ul className="space-y-2">
                  <li>
                    <Link to="/learning/os/processes" className="hover:text-[#ea580c] transition">
                      Kernel &amp; Process Lifecycle
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/os/virtual-memory" className="hover:text-[#ea580c] transition">
                      Virtual Memory &amp; Page Tables
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/networks/tcp" className="hover:text-[#ea580c] transition">
                      TCP/UDP Sockets &amp; Flow Control
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/cybersecurity/owasp-top-10" className="hover:text-[#ea580c] transition">
                      OWASP Top 10 Vulnerabilities
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/cybersecurity/threat-modeling" className="hover:text-[#ea580c] transition">
                      STRIDE Threat Modeling
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-stone-900 uppercase tracking-wider mb-3 text-[11px]">
                  Cloud &amp; DevOps
                </h4>
                <ul className="space-y-2">
                  <li>
                    <Link to="/learning/devops/linux" className="hover:text-[#ea580c] transition">
                      Linux Administration &amp; Bash
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/devops/docker" className="hover:text-[#ea580c] transition">
                      Docker Containers &amp; Namespaces
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/devops/k8s" className="hover:text-[#ea580c] transition">
                      Kubernetes Pod Orchestration
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/cloud/aws" className="hover:text-[#ea580c] transition">
                      AWS Cloud Architecture
                    </Link>
                  </li>
                  <li>
                    <Link to="/learning/devops/cicd" className="hover:text-[#ea580c] transition">
                      CI/CD Pipelines &amp; GitOps
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-stone-900 uppercase tracking-wider mb-3 text-[11px]">
                  Community &amp; Social
                </h4>
                <p className="text-xs text-stone-600 mb-3 leading-relaxed">
                  Daily visual architecture breakdowns, interview scenarios &amp; engineering roadmaps.
                </p>
                <a
                  href="https://www.instagram.com/prepspaces/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95 transition active:scale-95 cursor-pointer"
                  title="Follow PrepSpaces on Instagram @prepspaces"
                >
                  <InstagramIcon size={14} className="text-white" />
                  <span>@prepspaces on Instagram</span>
                </a>
              </div>
            </div>

            {/* Social & Legal Bottom Bar */}
            <div className="mt-8 pt-4 border-t border-stone-200/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-3">
              <div className="flex items-center gap-2">
                <Logo size="xs" />
                <span>— Technical Interview Preparation & Architecture Mastery</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 font-medium">
                <Link to="/ai-interview" className="hover:text-[#ea580c] transition">
                  AI Interview
                </Link>
                <span className="text-stone-300">•</span>
                <Link to="/concepts" className="hover:text-[#ea580c] transition">
                  Concept Library
                </Link>
                <span className="text-stone-300">•</span>
                <Link to="/guides" className="hover:text-[#ea580c] transition">
                  Prep Guides
                </Link>
                <span className="text-stone-300">•</span>
                <Link to="/about" className="hover:text-[#ea580c] transition">
                  About
                </Link>
                <span className="text-stone-300">•</span>
                <Link to="/privacy-policy" className="hover:text-[#ea580c] transition">
                  Privacy Policy
                </Link>
                <span className="text-stone-300">•</span>
                <Link to="/terms-of-service" className="hover:text-[#ea580c] transition">
                  Terms of Service
                </Link>
                <span className="text-stone-300">•</span>
                <button
                  type="button"
                  onClick={openConsentPreferences}
                  className="hover:text-[#ea580c] transition cursor-pointer"
                >
                  Cookie Preferences
                </button>
                <span className="text-stone-300">•</span>
                <a href="mailto:support@prepspaces.com" className="hover:text-[#ea580c] transition">
                  Contact Us
                </a>
                <span className="text-stone-300">•</span>
                <a
                  href="https://www.instagram.com/prepspaces/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-stone-600 hover:text-[#ea580c] transition font-semibold"
                  title="Official PrepSpaces Instagram"
                >
                  <InstagramIcon size={13} className="text-[#ea580c]" />
                  <span>Instagram</span>
                </a>
                <span className="text-stone-300">•</span>
                <span className="font-mono">
                  © {new Date().getFullYear()} PrepSpaces. All rights reserved.
                </span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
