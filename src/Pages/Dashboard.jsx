import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getStudentDashboardProgress,
  getSynchronousInitialProgress,
  PROGRESS_UPDATED_EVENT,
} from "../services/progressService";
import {
  fetchUserInterviewReports,
  getCachedUserInterviewReports,
  getPendingGuestInterview,
} from "../services/interviewGuestService";
import { buildInterviewUrl } from "../utils/interviewParams";
import { getLucideIcon } from "../utils/iconMap";
import Logo from "../Componets/Logo";
import {
  BookOpen,
  Mic,
  ArrowRight,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
  Flame,
  Award,
  Layers,
  LogOut,
  User,
  Sliders,
  Menu,
  X,
  Compass,
  AlertCircle,
  TrendingUp,
  Settings,
  ShieldCheck,
  FileText,
  BarChart2,
  Calendar,
  ExternalLink,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, logout } = useAuth();

  const [dashboardData, setDashboardData] = useState(() => getSynchronousInitialProgress());
  const [interviewReports, setInterviewReports] = useState(() => getCachedUserInterviewReports());
  const [syncStatus, setSyncStatus] = useState("syncing"); // 'synced' | 'syncing' | 'failed' | 'local'
  const [activeTab, setActiveTab] = useState("overview"); // 'overview' | 'interviews' | 'settings'
  const [filter, setFilter] = useState("all"); // 'all' | 'in-progress' | 'completed'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadProgress = async () => {
    setSyncStatus("syncing");
    try {
      const [data, reports] = await Promise.all([
        getStudentDashboardProgress(token),
        fetchUserInterviewReports(token),
      ]);
      if (Array.isArray(reports)) {
        setInterviewReports(reports);
      }
      if (data && data.success) {
        setDashboardData(data);
        setSyncStatus(token ? "synced" : "local");
      } else {
        setSyncStatus("failed");
      }
    } catch (err) {
      console.error("[Dashboard] Failed to load progress:", err);
      setSyncStatus("failed");
    }
  };

  useEffect(() => {
    loadProgress();

    // Debounced listener for progress updates to prevent multiple rapid network calls
    let debounceTimer = null;
    const handleUpdate = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        loadProgress();
      }, 250);
    };

    window.addEventListener(PROGRESS_UPDATED_EVENT, handleUpdate);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, handleUpdate);
    };
  }, [token]);

  const summary = dashboardData?.summary || {
    totalCourses: 6,
    enrolledCourses: 0,
    completedCourses: 0,
    overallPercentage: 0,
    recentlyStudied: null,
  };

  const allCourses = dashboardData?.courses || [];

  const filteredCourses = allCourses.filter((course) => {
    if (filter === "in-progress") return course.status === "in-progress";
    if (filter === "completed") return course.status === "completed";
    return true;
  });

  const recentlyStudied = summary.recentlyStudied || (allCourses.length > 0 ? allCourses[0] : null);

  const studentDisplayName = user?.name || "Student Scholar";
  const studentEmail = user?.email || "";
  const avatarUrl = user?.picture;
  const pendingGuestSession = getPendingGuestInterview();

  const isWelcomeOnboarding =
    new URLSearchParams(location.search || "").get("welcome") === "1" ||
    (interviewReports.length === 0 && (summary.totalCompletedModules || 0) === 0);

  const nextBestAction = useMemo(() => {
    if (pendingGuestSession?.sessionId) {
      return {
        badge: "Resume Interview",
        title: "Continue Your In-Progress Mock Interview",
        description:
          "Your Question 1 response is saved to your account. Pick up right where you paused.",
        ctaLabel: "Resume Interview",
        to: "/interview?resumeGuest=1",
        mode: "interview",
      };
    }

    const latestReport = interviewReports[0];
    const weakestNum = Number(latestReport?.weakestScore);
    const normalizedWeakest4 = Number.isFinite(weakestNum) ? (weakestNum <= 4 ? weakestNum : (weakestNum / 10) * 4) : 0;
    if (latestReport && weakestNum > 0 && normalizedWeakest4 < 2.8) {
      return {
        badge: "Retry Weak Topic",
        title: `Strengthen ${latestReport.topic} (${latestReport.weakestTopic})`,
        description: `Your recent attempt scored ${weakestNum <= 4 ? `${weakestNum}/4` : `${weakestNum}/10`} on this concept. Run a focused retry.`,
        ctaLabel: "Retry Weak Topic",
        to: buildInterviewUrl({
          target: "/interview",
          topic: latestReport.courseId || "ai-engineering",
          moduleId: latestReport.moduleId && latestReport.moduleId !== "all" ? latestReport.moduleId : "",
        }),
        mode: "interview",
      };
    }

    if (interviewReports.length === 0 || isWelcomeOnboarding) {
      return {
        badge: "Start Here",
        title: "Start your first interview.",
        description:
          "Take a 3-question AI mock interview in voice or text mode and see your personalized rubric feedback.",
        ctaLabel: "Start a free mock interview (2 min)",
        to: "/interview",
        mode: "interview",
      };
    }

    if (summary.recentlyStudied) {
      return {
        badge: "Continue Course",
        title: `Continue ${summary.recentlyStudied.title}`,
        description: summary.recentlyStudied.currentModuleName
          ? `Pick up right at ${summary.recentlyStudied.currentModuleName}.`
          : summary.recentlyStudied.tagline,
        ctaLabel: "Continue Course",
        to: summary.recentlyStudied.currentModuleRoute || summary.recentlyStudied.route,
        mode: "course",
      };
    }

    return {
      badge: "Next Practice",
      title: "Start your first interview.",
      description:
        "Choose your engineering track and experience level for a 3-question AI mock interview.",
      ctaLabel: "Start Mock Interview",
      to: "/interview",
      mode: "interview",
    };
  }, [pendingGuestSession, interviewReports, isWelcomeOnboarding, summary.recentlyStudied]);

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-[#1c1917] flex antialiased font-sans selection:bg-[#f97316] selection:text-white">
      {/* Ambient background glow */}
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
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 flex flex-col justify-between border-r border-[#e7e3da] bg-white/95 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-transform duration-200 md:sticky md:top-0 md:h-screen md:max-h-screen md:translate-x-0 overflow-y-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center justify-between mb-8 px-3">
            <div
              className="flex items-center cursor-pointer py-1"
              onClick={() => setActiveTab("overview")}
              title="PrepSpaces"
            >
              <Logo size="md" />
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-stone-400 hover:text-stone-900 md:hidden cursor-pointer"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mb-3 px-3 text-[11px] font-bold tracking-[0.16em] text-stone-400 uppercase">
            Workspace
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => {
                setActiveTab("overview");
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-[#f97316] text-white shadow-[0_4px_16px_rgba(249,115,22,0.3)]"
                  : "text-stone-600 hover:bg-stone-200/50 hover:text-stone-900"
              }`}
            >
              <Sliders size={18} className={activeTab === "overview" ? "text-white" : "text-stone-400"} />
              <span>Learning Progress</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("interviews");
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "interviews"
                  ? "bg-[#f97316] text-white shadow-[0_4px_16px_rgba(249,115,22,0.3)] font-bold"
                  : "text-stone-600 hover:bg-stone-200/50 hover:text-stone-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Mic size={18} className={activeTab === "interviews" ? "text-white" : "text-stone-400"} />
                <span>AI Interviews</span>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                activeTab === "interviews" ? "bg-white/20 text-white" : "bg-orange-100 text-[#ea580c]"
              }`}>
                Active
              </span>
            </button>

            <Link
              to="/learning"
              onClick={() => setSidebarOpen(false)}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 transition-all cursor-pointer"
            >
              <BookOpen size={18} className="text-stone-400" />
              <span>All Courses</span>
            </Link>


            <button
              onClick={() => {
                setActiveTab("settings");
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "settings"
                  ? "bg-[#f97316] text-white shadow-[0_4px_16px_rgba(249,115,22,0.3)] font-bold"
                  : "text-stone-600 hover:bg-stone-200/50 hover:text-stone-900"
              }`}
            >
              <Settings size={18} className={activeTab === "settings" ? "text-white" : "text-stone-400"} />
              <span>Account Settings</span>
            </button>
          </nav>
        </div>

        {/* User Card at bottom of sidebar */}
        <div className="pt-4 border-t border-stone-200/80 shrink-0">
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-stone-50 border border-stone-200/80 shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={studentDisplayName}
                  className="w-9 h-9 rounded-full object-cover border border-orange-400 shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#f97316] text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
                  {studentDisplayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-900 truncate">
                  {studentDisplayName}
                </p>
                <p className="text-[10px] text-stone-500 truncate">{studentEmail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                logout();
              }}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer shrink-0 active:scale-95"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e7e3da] bg-[#f6f4ee]/80 px-4 sm:px-6 py-3.5 backdrop-blur-xl md:px-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#e7e3da] bg-white/80 p-2 text-stone-600 hover:bg-stone-200/50 md:hidden shadow-2xs cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-[#18181b]">
                Welcome back, {studentDisplayName}
              </h1>
              <p className="text-xs text-stone-500 mt-0.5">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveTab("settings")}
              className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition shadow-2xs cursor-pointer"
            >
              <Settings size={14} className="text-stone-500" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                logout();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-red-600 hover:border-red-200 transition shadow-2xs cursor-pointer active:scale-95"
            >
              <LogOut size={13} />
              <span>Log Out</span>
            </button>
          </div>
        </header>

        {/* Dashboard Main Scrollable Area */}
        <main className="flex-1 px-4 py-5 sm:p-6 md:p-10 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
          {/* TAB 1: OVERVIEW & LEARNING PROGRESS */}
          {activeTab === "overview" && (
            <>
              {/* ================= NEXT BEST ACTION (SINGLE FOCUS HERO CARD) ================= */}
              <section className="relative overflow-hidden rounded-3xl bg-[#18181b] border border-stone-800 p-6 sm:p-8 text-white shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
                <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full border border-orange-500/10 bg-orange-500/[0.04] blur-2xl" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-400 mb-3">
                      <Sparkles size={12} />
                      <span>Next Best Action • {nextBestAction.badge}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
                      {nextBestAction.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-300 mt-2 leading-relaxed">
                      {nextBestAction.description}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <button
                      onClick={() => navigate(nextBestAction.to)}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] text-white px-6 py-3.5 text-sm font-bold shadow-[0_4px_20px_rgba(249,115,22,0.4)] transition active:scale-95 cursor-pointer"
                    >
                      {nextBestAction.mode === "interview" ? (
                        <Mic size={16} />
                      ) : (
                        <Play size={16} fill="currentColor" />
                      )}
                      <span>{nextBestAction.ctaLabel}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </section>

              {/* ================= 4 KPI METRICS CARDS ================= */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {/* 1. Active Tracks */}
                <div className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/90 p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      Started Tracks
                    </span>
                    <div className="p-2 rounded-xl bg-orange-100 text-[#ea580c]">
                      <BookOpen size={16} />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-stone-900">
                    {summary.enrolledCourses || 0}
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">Out of {summary.totalCourses || 14} tracks</p>
                </div>

                {/* 2. Modules Completed */}
                <div className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/90 p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      Completed Lessons
                    </span>
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                      <Flame size={16} />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-stone-900">
                    {summary.totalCompletedModules}
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">Across all courses</p>
                </div>

                {/* 3. Completed Courses */}
                <div className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/90 p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      Mastered Tracks
                    </span>
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                      <Trophy size={16} />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-stone-900">
                    {summary.completedCourses}
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">100% completed courses</p>
                </div>

                {/* 4. Overall Progress */}
                <div className="rounded-2xl sm:rounded-3xl border border-[#e7e3da] bg-white/90 p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.02)] backdrop-blur-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      Overall Mastery
                    </span>
                    <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                      <TrendingUp size={16} />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-stone-900">
                    {summary.overallPercentage}%
                  </div>
                  {/* Mini progress bar */}
                  <div className="w-full bg-stone-100 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="bg-[#f97316] h-full rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${Math.max(summary.overallPercentage, 2)}%` }}
                    />
                  </div>
                </div>
              </section>

              {/* ================= CONTINUE LEARNING (HERO RESUME CARD) ================= */}
              {recentlyStudied && (
                <section className="relative overflow-hidden rounded-3xl bg-[#18181b] border border-stone-800 p-6 sm:p-8 text-white shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
                  {/* Background ambient accents */}
                  <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full border border-orange-500/10 bg-orange-500/[0.04] blur-2xl" />
                  <div className="pointer-events-none absolute right-12 top-6 h-60 w-60 rounded-full border border-white/10" />

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-2xl">
                      <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-400 mb-3">
                        <Clock size={12} />
                        <span>CONTINUE LEARNING</span>
                      </div>

                      <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
                        {recentlyStudied.title}
                      </h2>

                      <p className="text-xs sm:text-sm text-stone-300 mt-2 leading-relaxed">
                        {recentlyStudied.currentModuleName ? (
                          <>
                            Last studied:{" "}
                            <span className="text-orange-400 font-semibold">
                              {recentlyStudied.currentModuleName}
                            </span>
                          </>
                        ) : (
                          recentlyStudied.tagline
                        )}
                      </p>

                      {/* Progress Indicator */}
                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div className="w-48 sm:w-64 bg-stone-800 h-2.5 rounded-full overflow-hidden border border-stone-700">
                          <div
                            className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${Math.max(recentlyStudied.progressPercentage, 4)}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-stone-300">
                          {recentlyStudied.progressPercentage}% Complete • {recentlyStudied.completedModules} /{" "}
                          {recentlyStudied.totalModules} Modules
                        </span>
                      </div>
                    </div>

                    {/* Direct Action Button */}
                    <div className="shrink-0">
                      <button
                        onClick={() => navigate(recentlyStudied.currentModuleRoute || recentlyStudied.route)}
                        className="w-full md:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] text-white px-6 py-3.5 text-sm font-bold shadow-[0_4px_20px_rgba(249,115,22,0.4)] transition active:scale-95 cursor-pointer"
                      >
                        <Play size={16} fill="currentColor" />
                        <span>Resume Learning</span>
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* ================= AI INTERVIEW PRACTICE BANNER ================= */}
              <section className="rounded-3xl border border-orange-200/90 bg-gradient-to-r from-orange-50/90 via-amber-50/60 to-white p-6 sm:p-7 shadow-[0_4px_24px_rgba(249,115,22,0.06)] flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-bold text-[#ea580c] mb-2.5">
                    <Mic size={13} className="text-[#f97316]" />
                    <span>AI INTERVIEW ENGINE</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-stone-900 tracking-tight">
                    Practice Technical Interviews with AI
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                    Test your verbal communication, systems architectural reasoning, and technical depth in realistic simulated technical interviews with immediate scorecards.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => setActiveTab("interviews")}
                    className="rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 px-4 py-3 text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    View Reports
                  </button>
                  <button
                    onClick={() => navigate("/interview")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-3 text-xs font-bold shadow-md shadow-orange-500/20 transition active:scale-95 cursor-pointer"
                  >
                    <Mic size={15} />
                    <span>Start Mock Interview</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </section>

              {/* ================= YOUR LEARNING PROGRESS SECTION ================= */}
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                      Your Learning Progress
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Track your module completion across all enrolled tracks.
                    </p>
                  </div>

                  {/* Filter Tabs */}
                  <div className="inline-flex items-center p-1 rounded-xl bg-stone-200/70 text-xs font-bold text-stone-600 self-start sm:self-auto">
                    <button
                      onClick={() => setFilter("all")}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        filter === "all" ? "bg-white text-stone-900 shadow-xs" : "hover:text-stone-900"
                      }`}
                    >
                      All Courses ({allCourses.length})
                    </button>
                    <button
                      onClick={() => setFilter("in-progress")}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        filter === "in-progress" ? "bg-white text-stone-900 shadow-xs" : "hover:text-stone-900"
                      }`}
                    >
                      In Progress ({allCourses.filter((c) => c.status === "in-progress").length})
                    </button>
                    <button
                      onClick={() => setFilter("completed")}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        filter === "completed" ? "bg-white text-stone-900 shadow-xs" : "hover:text-stone-900"
                      }`}
                    >
                      Completed ({allCourses.filter((c) => c.status === "completed").length})
                    </button>
                  </div>
                </div>

                {/* Courses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCourses.map((course) => {
                    const IconComponent = getLucideIcon(course.icon, BookOpen);

                    return (
                      <div
                        key={course.courseId}
                        className="flex flex-col justify-between rounded-3xl border border-[#e7e3da] bg-white/95 p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.06)] hover:border-orange-300 transition-all duration-200 group"
                      >
                        <div>
                          {/* Card Header: Icon & Status Badge */}
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#18181b] text-orange-400 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                              <IconComponent size={22} />
                            </div>
                            {course.status === "completed" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 size={12} className="text-emerald-500" />
                                <span>Completed</span>
                              </span>
                            ) : course.status === "in-progress" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-1 text-[11px] font-bold text-[#ea580c]">
                                <span className="w-2 h-2 rounded-full bg-[#f97316] animate-pulse" />
                                <span>In Progress</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-stone-100 border border-stone-200 px-2.5 py-1 text-[11px] font-bold text-stone-500">
                                <span>Not Started</span>
                              </span>
                            )}
                          </div>

                          {/* Track Title & Tagline */}
                          <h3 className="text-base font-extrabold text-[#18181b] tracking-tight">
                            {course.title}
                          </h3>
                          <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 leading-relaxed">
                            {course.tagline || course.description}
                          </p>

                          {/* Progress Bar & Metrics */}
                          <div className="mt-4 space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-stone-700 text-[11px]">
                                {course.completedModules} / {course.totalModules} Modules Complete
                              </span>
                              <span className="font-black text-[#ea580c] text-xs">
                                {course.progressPercentage}%
                              </span>
                            </div>
                            <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-700 ease-out ${
                                  course.status === "completed"
                                    ? "bg-emerald-500"
                                    : "bg-gradient-to-r from-orange-500 to-amber-500"
                                }`}
                                style={{ width: `${Math.max(course.progressPercentage, course.completedModules > 0 ? 5 : 0)}%` }}
                              />
                            </div>
                          </div>

                          {/* Last Studied Module */}
                          <div className="mt-3.5 text-[11px] text-stone-500 flex items-center gap-1.5">
                            <Clock size={12} className="text-stone-400 shrink-0" />
                            <span className="truncate">
                              {course.currentModuleName ? (
                                <>
                                  Last studied:{" "}
                                  <span className="font-semibold text-stone-800">
                                    {course.currentModuleName}
                                  </span>
                                </>
                              ) : (
                                "Not started yet"
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Resume / Start Button */}
                        <div className="mt-5 pt-3 border-t border-stone-100">
                          <button
                            onClick={() => navigate(course.currentModuleRoute || course.route)}
                            className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition shadow-2xs active:scale-95 cursor-pointer ${
                              course.status === "completed"
                                ? "bg-stone-900 hover:bg-stone-800 text-white"
                                : course.status === "in-progress"
                                ? "bg-[#f97316] hover:bg-[#ea580c] text-white"
                                : "bg-stone-100 hover:bg-stone-200 text-stone-800"
                            }`}
                          >
                            {course.status === "completed" ? (
                              <>
                                <Trophy size={14} className="text-amber-400" />
                                <span>Review Track</span>
                              </>
                            ) : course.status === "in-progress" ? (
                              <>
                                <Play size={13} fill="currentColor" />
                                <span>Resume Learning</span>
                              </>
                            ) : (
                              <>
                                <span>Start Course</span>
                                <ArrowRight size={14} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* TAB 2: AI INTERVIEWS & RECENT REPORTS */}
          {activeTab === "interviews" && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-stone-200">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                    AI Technical Interview Practice
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-1">
                    Simulate real engineering interviews with speech recognition and instant evaluation reports.
                  </p>
                </div>
                <button
                  onClick={() => navigate("/interview")}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-3 text-xs font-bold shadow-md shadow-orange-500/20 transition active:scale-95 cursor-pointer self-start sm:self-auto"
                >
                  <Mic size={16} />
                  <span>Launch Interview Room</span>
                </button>
              </div>

              {/* Practice Tracks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-stone-200 bg-white shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#ea580c] flex items-center justify-center mb-3">
                    <Mic size={18} />
                  </div>
                  <h4 className="font-bold text-stone-900 text-sm">System Design Mock</h4>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    Practice designing scalable microservices, load balancing, databases, and trade-offs.
                  </p>
                  <button
                    onClick={() => navigate("/interview")}
                    className="mt-4 text-xs font-bold text-[#f97316] hover:text-[#ea580c] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start System Design</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                <div className="p-5 rounded-2xl border border-stone-200 bg-white shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                    <BarChart2 size={18} />
                  </div>
                  <h4 className="font-bold text-stone-900 text-sm">OS & Concurrency</h4>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    Verbal technical drills on kernels, scheduling, virtual memory, threads, and race conditions.
                  </p>
                  <button
                    onClick={() => navigate("/interview")}
                    className="mt-4 text-xs font-bold text-[#f97316] hover:text-[#ea580c] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start OS Drill</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                <div className="p-5 rounded-2xl border border-stone-200 bg-white shadow-xs">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                    <ShieldCheck size={18} />
                  </div>
                  <h4 className="font-bold text-stone-900 text-sm">Networks & Protocols</h4>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                    TCP/IP, HTTP/3, TLS handshakes, socket lifecycle, and distributed network latency.
                  </p>
                  <button
                    onClick={() => navigate("/interview")}
                    className="mt-4 text-xs font-bold text-[#f97316] hover:text-[#ea580c] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start Networking</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              {/* Recent Interview Results & Reports */}
              <div className="space-y-4 pt-4">
                <h3 className="text-lg font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
                  <FileText size={18} className="text-[#f97316]" />
                  <span>Saved Interview Reports &amp; Scorecards</span>
                </h3>

                {interviewReports.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white/80 p-6 text-center space-y-3">
                    <p className="text-sm font-bold text-stone-800">
                      No saved interview reports yet
                    </p>
                    <p className="text-xs text-stone-500 max-w-md mx-auto">
                      Complete a quick 3-question mock interview in voice or text mode to save your first 0–100 scorecard here.
                    </p>
                    <button
                      onClick={() => navigate("/interview")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white px-4 py-2.5 text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Mic size={14} />
                      <span>Start Your First Interview</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {interviewReports.map((rpt) => (
                      <div
                        key={rpt.id}
                        className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-stone-900 text-sm">{rpt.topic}</span>
                            <span className="rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-[#ea580c]">
                              Grade {rpt.grade || "B"}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500">
                            {rpt.date} • {rpt.answeredCount || 1} answered
                          </p>
                          {rpt.weakestTopic && (
                            <p className="text-xs text-stone-600 mt-1">
                              Focus area to revisit: <strong>{rpt.weakestTopic}</strong> ({Number(rpt.weakestScore ?? 0).toFixed(1)}/4)
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-stone-100">
                          <div className="text-center">
                            <div className="text-xl font-black text-stone-900">{rpt.overallScore ?? 0}/100</div>
                            <div className="text-[10px] font-semibold text-stone-400 uppercase">Overall</div>
                          </div>
                          <button
                            onClick={() =>
                              navigate(
                                buildInterviewUrl({
                                  target: "/interview",
                                  topic: rpt.courseId || "ai-engineering",
                                  moduleId: rpt.moduleId && rpt.moduleId !== "all" ? rpt.moduleId : "",
                                })
                              )
                            }
                            className="rounded-xl border border-orange-200 bg-orange-50 hover:bg-[#f97316] hover:text-white text-[#ea580c] px-3.5 py-2 text-xs font-bold transition cursor-pointer"
                          >
                            Practice Again
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ACCOUNT PROFILE & SETTINGS */}
          {activeTab === "settings" && (
            <div className="space-y-6 max-w-3xl">
              <div className="pb-3 border-b border-stone-200">
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
                  Student Account & Profile
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Manage your authenticated session and account settings.
                </p>
              </div>

              {/* Profile Card */}
              <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-5">
                <div className="flex items-center gap-4 pb-4 border-b border-stone-100">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={studentDisplayName}
                      className="w-16 h-16 rounded-full object-cover border-2 border-orange-400 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-[#f97316] text-white font-bold flex items-center justify-center text-xl shrink-0">
                      {studentDisplayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-stone-900">{studentDisplayName}</h3>
                    <p className="text-xs text-stone-500">{studentEmail}</p>
                    <span className="inline-flex items-center gap-1 mt-1 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[10px] font-bold text-[#ea580c]">
                      Verified Student Scholar
                    </span>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-between border-t border-stone-100">
                  <span className="text-xs text-stone-500">Need to switch accounts?</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      logout();
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2 text-xs font-bold transition cursor-pointer active:scale-95"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
