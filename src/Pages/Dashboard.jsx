import React, { useState, useEffect, useMemo, useRef } from "react";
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
import {
  fetchMyEntitlements,
  SUBSCRIPTION_UPDATED_EVENT,
} from "../services/subscriptionService";
import { buildInterviewUrl } from "../utils/interviewUrl";
import { getLucideIcon } from "../utils/iconMap";
import Logo from "../Componets/Logo";
import WorkspaceSidebar from "../Componets/WorkspaceSidebar";
import { AnimatedNumber, SlidingIndicator } from "../Componets/ui/Motion";
import {
  Home,
  BookOpen,
  Mic,
  ArrowRight,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
  Flame,
  LogOut,
  Menu,
  TrendingUp,
  Settings,
  ShieldCheck,
  FileText,
  BarChart2,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, logout } = useAuth();

  const [dashboardData, setDashboardData] = useState(() => getSynchronousInitialProgress());
  const [interviewReports, setInterviewReports] = useState(() => getCachedUserInterviewReports());
  const [entitlements, setEntitlements] = useState(null);
  const [syncStatus, setSyncStatus] = useState("syncing"); // 'synced' | 'syncing' | 'failed' | 'local'
  const [filter, setFilter] = useState("all"); // 'all' | 'in-progress' | 'completed'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dashTabsRef = useRef(null);

  const activeTab = useMemo(() => {
    const param = new URLSearchParams(location.search || "").get("tab");
    if (param === "settings") return "settings";
    if (param === "reports" || param === "interviews") return "interviews";
    return "overview";
  }, [location.search]);

  const selectDashboardTab = (tabKey) => {
    if (tabKey === "settings") {
      navigate("/dashboard?tab=settings", { replace: true });
    } else if (tabKey === "reports" || tabKey === "interviews") {
      navigate("/dashboard?tab=reports", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  const loadProgress = async () => {
    setSyncStatus("syncing");
    try {
      const [data, reports, ent] = await Promise.all([
        getStudentDashboardProgress(token),
        fetchUserInterviewReports(token),
        token ? fetchMyEntitlements(token) : Promise.resolve(null),
      ]);
      if (Array.isArray(reports)) {
        setInterviewReports(reports);
      }
      if (ent) {
        setEntitlements(ent);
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
    window.addEventListener(SUBSCRIPTION_UPDATED_EVENT, handleUpdate);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, handleUpdate);
      window.removeEventListener(SUBSCRIPTION_UPDATED_EVENT, handleUpdate);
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

  const studentDisplayName = user?.name || "Student";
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
        ctaLabel: "Start Mock Interview",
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
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111]">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden touch-manipulation ps-modal-backdrop"
        />
      )}

      {/* ================= LEFT SIDEBAR ================= */}
      <WorkspaceSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isAuthenticated={true}
        activeItem={activeTab === "settings" ? "settings" : "dashboard"}
        user={user}
        onLogout={logout}
      />

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-clip">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#E5E5E5] bg-white px-3 sm:px-6 py-2.5 sm:py-3.5 pt-[max(0.6rem,env(safe-area-inset-top))] md:px-10 ps-header-surface">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#E5E5E5] bg-white p-2 text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111] md:hidden cursor-pointer touch-manipulation select-none shrink-0 transition-colors"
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
              <p className="text-[12px] font-medium text-[#6B6B6B]">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
              <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#111111] truncate">
                Welcome back, {studentDisplayName}
              </h1>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 text-[13px] font-medium text-[#111111] hover:border-[#D4D4D8] hover:bg-[#F4F4F5] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Home size={14} className="text-[#555555]" />
              <span>Overview</span>
            </Link>

            <Link
              to="/learning"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 sm:px-3 text-[12px] sm:text-[13px] font-medium text-[#111111] hover:border-[#D4D4D8] hover:bg-[#F4F4F5] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <BookOpen size={14} className="text-[#FF6B2C]" />
              <span><span className="hidden min-[430px]:inline">Browse </span>Courses</span>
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
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 text-[13px] font-medium text-[#555555] hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Dashboard Main Scrollable Area */}
        <main className="flex-1 px-4 py-6 sm:p-6 md:p-8 lg:px-10 space-y-6 max-w-[1160px] mx-auto w-full ps-page-enter">
          {/* Consistent Workspace Section Switcher with sliding pill indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              ref={dashTabsRef}
              role="tablist"
              aria-label="Dashboard sections"
              className="relative inline-flex max-w-full overflow-x-auto no-scrollbar items-center p-1 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] text-[12px] sm:text-[13px] font-medium text-[#555555]"
            >
              <SlidingIndicator containerRef={dashTabsRef} activeKey={activeTab} variant="pill" />
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "overview"}
                onClick={() => selectDashboardTab("overview")}
                className={`relative z-10 shrink-0 px-3 sm:px-3.5 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === "overview" ? "text-[#111111] font-semibold" : "hover:text-[#111111]"
                }`}
              >
                Learning Progress
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "interviews"}
                onClick={() => selectDashboardTab("reports")}
                className={`relative z-10 shrink-0 px-3 sm:px-3.5 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === "interviews" ? "text-[#111111] font-semibold" : "hover:text-[#111111]"
                }`}
              >
                Interview Reports ({interviewReports.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "settings"}
                onClick={() => selectDashboardTab("settings")}
                className={`relative z-10 shrink-0 px-3 sm:px-3.5 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === "settings" ? "text-[#111111] font-semibold" : "hover:text-[#111111]"
                }`}
              >
                Account Settings
              </button>
            </div>
          </div>
          {/* TAB 1: OVERVIEW & LEARNING PROGRESS */}
          {activeTab === "overview" && (
            <div key="tab-overview" className="space-y-6 ps-tab-panel-enter">
              {/* ================= NEXT BEST ACTION (SINGLE FOCUS HERO CARD) ================= */}
              <section className="relative overflow-hidden rounded-xl bg-[#111111] border border-[#262626] p-6 sm:p-7 text-white">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-md bg-white/[0.08] border border-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FF6B2C] mb-3">
                      <Sparkles size={12} aria-hidden="true" />
                      <span>Next Best Action · {nextBestAction.badge}</span>
                    </div>
                    <h2 className="text-[22px] sm:text-[26px] font-bold text-white tracking-[-0.02em] leading-snug">
                      {nextBestAction.title}
                    </h2>
                    <p className="text-[14px] text-neutral-300 mt-1.5 leading-[1.55]">
                      {nextBestAction.description}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <button
                      onClick={() => navigate(nextBestAction.to)}
                      className="group ps-btn ps-btn-accent w-full md:w-auto px-5 py-2.5 bg-[#FF6B2C] hover:bg-[#C2410C] border-[#FF6B2C] hover:border-[#C2410C] text-[#111111] hover:text-white font-semibold"
                    >
                      {nextBestAction.mode === "interview" ? (
                        <Mic size={16} aria-hidden="true" />
                      ) : (
                        <Play size={16} fill="currentColor" aria-hidden="true" />
                      )}
                      <span>{nextBestAction.ctaLabel}</span>
                      <ArrowRight size={15} className="ps-arrow-nudge" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </section>

              {/* ================= 4 KPI METRICS CARDS ================= */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Active Tracks */}
                <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 ps-card-interactive">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6B6B6B]">
                      Started Tracks
                    </span>
                    <div className="p-2 rounded-lg bg-[#FFF4EE] text-[#C2410C]">
                      <BookOpen size={15} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="text-[28px] font-bold tracking-[-0.03em] text-[#111111] leading-none">
                    <AnimatedNumber value={summary.enrolledCourses || 0} />
                  </div>
                  <p className="text-[12px] text-[#6B6B6B] mt-2">Out of {summary.totalCourses || 14} tracks</p>
                </div>

                {/* 2. Modules Completed */}
                <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 ps-card-interactive">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6B6B6B]">
                      Completed Lessons
                    </span>
                    <div className="p-2 rounded-lg bg-[#F4F4F5] text-[#111111]">
                      <Flame size={15} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="text-[28px] font-bold tracking-[-0.03em] text-[#111111] leading-none">
                    <AnimatedNumber value={summary.totalCompletedModules || 0} />
                  </div>
                  <p className="text-[12px] text-[#6B6B6B] mt-2">Across all courses</p>
                </div>

                {/* 3. Completed Courses */}
                <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 ps-card-interactive">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6B6B6B]">
                      Mastered Tracks
                    </span>
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      <Trophy size={15} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="text-[28px] font-bold tracking-[-0.03em] text-[#111111] leading-none">
                    <AnimatedNumber value={summary.completedCourses || 0} />
                  </div>
                  <p className="text-[12px] text-[#6B6B6B] mt-2">100% completed courses</p>
                </div>

                {/* 4. Overall Progress */}
                <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 ps-card-interactive">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#6B6B6B]">
                      Overall Mastery
                    </span>
                    <div className="p-2 rounded-lg bg-[#F4F4F5] text-[#111111]">
                      <TrendingUp size={15} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="text-[28px] font-bold tracking-[-0.03em] text-[#111111] leading-none">
                    <AnimatedNumber value={`${summary.overallPercentage || 0}%`} />
                  </div>
                  <div className="w-full bg-[#F4F4F5] h-1.5 rounded-full mt-3 overflow-hidden">
                    <div
                      className="bg-[#FF6B2C] h-full rounded-full ps-progress-fill"
                      style={{ width: `${Math.max(summary.overallPercentage || 0, 2)}%` }}
                    />
                  </div>
                </div>
              </section>

              {/* ================= CONTINUE LEARNING (REFINED WHITE CARD FOR CLEAR HIERARCHY) ================= */}
              {recentlyStudied && (
                <section className="rounded-xl bg-white border border-[#E5E5E5] p-5 sm:p-6 ps-card-interactive">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="max-w-2xl min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.05em] text-[#C2410C] mb-1.5">
                        <Clock size={13} aria-hidden="true" />
                        <span>Continue Learning</span>
                      </div>

                      <h2 className="text-[20px] sm:text-[22px] font-bold text-[#111111] tracking-[-0.015em]">
                        {recentlyStudied.title}
                      </h2>

                      <p className="text-[14px] text-[#555555] mt-1 leading-relaxed">
                        {recentlyStudied.currentModuleName ? (
                          <>
                            Last studied:{" "}
                            <span className="text-[#111111] font-medium">
                              {recentlyStudied.currentModuleName}
                            </span>
                          </>
                        ) : (
                          recentlyStudied.tagline
                        )}
                      </p>

                      {/* Progress Indicator */}
                      <div className="mt-4 flex flex-wrap items-center gap-3.5">
                        <div className="w-48 sm:w-64 bg-[#F4F4F5] h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-[#FF6B2C] h-full rounded-full ps-progress-fill"
                            style={{ width: `${Math.max(recentlyStudied.progressPercentage || 0, 4)}%` }}
                          />
                        </div>
                        <span className="text-[13px] font-medium text-[#555555] tabular-nums">
                          <strong className="text-[#111111] font-semibold">{recentlyStudied.progressPercentage}%</strong> complete · {recentlyStudied.completedModules} / {recentlyStudied.totalModules} modules
                        </span>
                      </div>
                    </div>

                    {/* Direct Action Button */}
                    <div className="shrink-0">
                      <button
                        onClick={() => navigate(recentlyStudied.currentModuleRoute || recentlyStudied.route)}
                        className="ps-btn ps-btn-primary w-full md:w-auto"
                      >
                        <Play size={14} fill="currentColor" aria-hidden="true" />
                        <span>Resume Learning</span>
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* ================= CURRENT PLAN & INTERVIEW USAGE ================= */}
              {entitlements && (
                <section className="rounded-xl border border-[#E5E5E5] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.05em] ${
                          entitlements.plan === "premium"
                            ? "bg-[#111111] text-white"
                            : "bg-[#F4F4F5] border border-[#E5E5E5] text-[#111111]"
                        }`}
                      >
                        {entitlements.planName || (entitlements.plan === "premium" ? "Premium" : "Basic")} Plan
                      </span>
                      <span className="text-[12px] font-medium text-[#6B6B6B]">
                        {entitlements.usedInterviewCount ?? 0} of {entitlements.effectiveInterviewAllowance ?? entitlements.monthlyInterviewAllowance ?? 5} interviews used
                        {entitlements.quotaPeriodType === "billing_period" ? " this billing period" : " this month"}
                      </span>
                      {entitlements.dailyInterviewLimit !== null && entitlements.dailyInterviewLimit !== undefined && (
                        <span className="text-[12px] text-[#6B6B6B]">
                          · Daily: {entitlements.dailyUsedCount ?? 0}/{entitlements.dailyInterviewLimit}
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[#555555]">
                      {entitlements.plan === "premium"
                        ? `All 4 experience levels unlocked · ${entitlements.remainingInterviewCount ?? 0} interviews remaining${
                            entitlements.subscriptionExpiresAt
                              ? ` · Renews/expires ${new Date(entitlements.subscriptionExpiresAt).toLocaleDateString()}`
                              : ""
                          }`
                        : `Beginner level included · ${entitlements.remainingInterviewCount ?? 0} remaining this month · Upgrade to unlock Intermediate, Advanced, Expert & detailed reports.`}
                    </p>
                  </div>
                  <Link
                    to="/pricing"
                    className={`shrink-0 ${
                      entitlements.plan === "premium" ? "ps-btn ps-btn-secondary ps-btn-sm" : "ps-btn ps-btn-primary ps-btn-sm"
                    }`}
                  >
                    <span>{entitlements.plan === "premium" ? "View Plan Details" : "Upgrade to Premium"}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </section>
              )}

              {/* ================= AI INTERVIEW PRACTICE BANNER ================= */}
              <section className="rounded-xl border border-[#FFD4C0] bg-[#FFF4EE] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="max-w-2xl">
                  <h3 className="text-[17px] font-bold text-[#111111] tracking-[-0.01em]">
                    Practice Technical Interviews with AI
                  </h3>
                  <p className="text-[14px] text-[#555555] mt-1 leading-relaxed">
                    Test your verbal communication, systems architectural reasoning, and technical depth in realistic simulated technical interviews with immediate scorecards.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => selectDashboardTab("reports")}
                    className="ps-btn ps-btn-secondary ps-btn-sm"
                  >
                    View Reports
                  </button>
                  <button
                    onClick={() => navigate("/interview")}
                    className="group ps-btn ps-btn-accent ps-btn-sm"
                  >
                    <Mic size={14} aria-hidden="true" />
                    <span>Start Mock Interview</span>
                    <ArrowRight size={14} className="ps-arrow-nudge" aria-hidden="true" />
                  </button>
                </div>
              </section>

              {/* ================= YOUR LEARNING PROGRESS SECTION ================= */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E5E5]">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#111111] tracking-[-0.015em]">
                      Your Learning Progress
                    </h2>
                    <p className="text-[13px] text-[#6B6B6B] mt-0.5">
                      Track your module completion across all enrolled tracks.
                    </p>
                  </div>

                  {/* Filter Tabs */}
                  <div className="inline-flex items-center p-1 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] text-[12px] font-medium text-[#555555] self-start sm:self-auto">
                    <button
                      onClick={() => setFilter("all")}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                        filter === "all" ? "bg-white text-[#111111] font-semibold shadow-[0_1px_2px_rgba(17,17,17,0.06)]" : "hover:text-[#111111]"
                      }`}
                    >
                      All ({allCourses.length})
                    </button>
                    <button
                      onClick={() => setFilter("in-progress")}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                        filter === "in-progress" ? "bg-white text-[#111111] font-semibold shadow-[0_1px_2px_rgba(17,17,17,0.06)]" : "hover:text-[#111111]"
                      }`}
                    >
                      In Progress ({allCourses.filter((c) => c.status === "in-progress").length})
                    </button>
                    <button
                      onClick={() => setFilter("completed")}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                        filter === "completed" ? "bg-white text-[#111111] font-semibold shadow-[0_1px_2px_rgba(17,17,17,0.06)]" : "hover:text-[#111111]"
                      }`}
                    >
                      Completed ({allCourses.filter((c) => c.status === "completed").length})
                    </button>
                  </div>
                </div>

                {/* Courses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCourses.map((course) => {
                    const IconComponent = getLucideIcon(course.icon, BookOpen);

                    return (
                      <div
                        key={course.courseId}
                        className="flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-white p-5 ps-card-interactive group"
                      >
                        <div className="min-w-0">
                          {/* Card Header: Icon & Status Badge */}
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-[#111111] text-[#FF6B2C] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                              <IconComponent size={19} />
                            </div>
                            {course.status === "completed" ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <CheckCircle2 size={12} className="text-emerald-600" />
                                <span>Completed</span>
                              </span>
                            ) : course.status === "in-progress" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FFF4EE] border border-[#FFD4C0] px-2 py-0.5 text-[11px] font-semibold text-[#C2410C]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2C] ps-live-dot" />
                                <span>In Progress</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-md bg-[#F4F4F5] border border-[#E5E5E5] px-2 py-0.5 text-[11px] font-medium text-[#6B6B6B]">
                                <span>Not Started</span>
                              </span>
                            )}
                          </div>

                          {/* Track Title & Tagline */}
                          <h3 className="text-[15px] font-bold text-[#111111] tracking-[-0.01em] leading-snug">
                            {course.title}
                          </h3>
                          <p className="text-[13px] text-[#555555] mt-1 line-clamp-2 leading-relaxed">
                            {course.tagline || course.description}
                          </p>

                          {/* Progress Bar & Metrics */}
                          <div className="mt-4 space-y-1.5">
                            <div className="flex items-center justify-between text-[12px]">
                              <span className="font-medium text-[#555555]">
                                {course.completedModules} / {course.totalModules} modules
                              </span>
                              <span className="font-semibold text-[#C2410C] tabular-nums">
                                {course.progressPercentage}%
                              </span>
                            </div>
                            <div className="w-full bg-[#F4F4F5] h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ps-progress-fill ${
                                  course.status === "completed" ? "bg-emerald-500" : "bg-[#FF6B2C]"
                                }`}
                                style={{ width: `${Math.max(course.progressPercentage, course.completedModules > 0 ? 5 : 0)}%` }}
                              />
                            </div>
                          </div>

                          {/* Last Studied Module */}
                          <div className="mt-3 text-[12px] text-[#6B6B6B] flex min-w-0 items-center gap-1.5">
                            <Clock size={12} className="text-[#6B6B6B] shrink-0" />
                            <span className="min-w-0 truncate">
                              {course.currentModuleName ? (
                                <>
                                  Last:{" "}
                                  <span className="font-medium text-[#111111]">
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
                        <div className="mt-4 pt-3.5 border-t border-[#E5E5E5]">
                          <button
                            onClick={() => navigate(course.currentModuleRoute || course.route)}
                            className={`ps-btn ps-btn-sm w-full ${
                              course.status === "completed"
                                ? "ps-btn-primary"
                                : course.status === "in-progress"
                                ? "ps-btn-accent"
                                : "ps-btn-secondary"
                            }`}
                          >
                            {course.status === "completed" ? (
                              <>
                                <Trophy size={13} aria-hidden="true" />
                                <span>Review Track</span>
                              </>
                            ) : course.status === "in-progress" ? (
                              <>
                                <Play size={12} fill="currentColor" aria-hidden="true" />
                                <span>Resume Learning</span>
                              </>
                            ) : (
                              <>
                                <span>Start Course</span>
                                <ArrowRight size={13} className="ps-arrow-nudge" aria-hidden="true" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: AI INTERVIEWS & RECENT REPORTS */}
          {activeTab === "interviews" && (
            <div key="tab-interviews" className="space-y-6 ps-tab-panel-enter">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E5E5E5]">
                <div>
                  <h2 className="text-[20px] font-bold text-[#111111] tracking-[-0.015em]">
                    AI Technical Interview Practice
                  </h2>
                  <p className="text-[13px] text-[#555555] mt-1">
                    Simulate real engineering interviews with speech recognition and instant evaluation reports.
                  </p>
                </div>
                <button
                  onClick={() => navigate("/interview")}
                  className="ps-btn ps-btn-accent ps-btn-sm self-start sm:self-auto"
                >
                  <Mic size={15} aria-hidden="true" />
                  <span>Launch Interview Room</span>
                </button>
              </div>

              {/* Practice Tracks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-white ps-card-interactive">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF4EE] text-[#C2410C] flex items-center justify-center mb-3">
                    <Mic size={17} />
                  </div>
                  <h4 className="font-semibold text-[#111111] text-[15px]">System Design Mock</h4>
                  <p className="text-[13px] text-[#555555] mt-1 leading-relaxed">
                    Practice designing scalable microservices, load balancing, databases, and trade-offs.
                  </p>
                  <button
                    onClick={() => navigate("/interview")}
                    className="group mt-4 text-[13px] font-semibold text-[#C2410C] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start System Design</span>
                    <ArrowRight size={13} className="ps-arrow-nudge" />
                  </button>
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-white ps-card-interactive">
                  <div className="w-9 h-9 rounded-lg bg-[#F4F4F5] text-[#111111] flex items-center justify-center mb-3">
                    <BarChart2 size={17} />
                  </div>
                  <h4 className="font-semibold text-[#111111] text-[15px]">OS & Concurrency</h4>
                  <p className="text-[13px] text-[#555555] mt-1 leading-relaxed">
                    Verbal technical drills on kernels, scheduling, virtual memory, threads, and race conditions.
                  </p>
                  <button
                    onClick={() => navigate("/interview")}
                    className="group mt-4 text-[13px] font-semibold text-[#C2410C] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start OS Drill</span>
                    <ArrowRight size={13} className="ps-arrow-nudge" />
                  </button>
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-white ps-card-interactive">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 flex items-center justify-center mb-3">
                    <ShieldCheck size={17} />
                  </div>
                  <h4 className="font-semibold text-[#111111] text-[15px]">Networks & Protocols</h4>
                  <p className="text-[13px] text-[#555555] mt-1 leading-relaxed">
                    TCP/IP, HTTP/3, TLS handshakes, socket lifecycle, and distributed network latency.
                  </p>
                  <button
                    onClick={() => navigate("/interview")}
                    className="group mt-4 text-[13px] font-semibold text-[#C2410C] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start Networking</span>
                    <ArrowRight size={13} className="ps-arrow-nudge" />
                  </button>
                </div>
              </div>

              {/* Recent Interview Results & Reports */}
              <div className="space-y-4 pt-2">
                <h3 className="text-[16px] font-bold text-[#111111] tracking-[-0.01em] flex items-center gap-2">
                  <FileText size={17} className="text-[#FF6B2C]" />
                  <span>Saved Interview Reports &amp; Scorecards</span>
                </h3>

                {interviewReports.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#D4D4D8] bg-white p-8 text-center space-y-3">
                    <p className="text-[15px] font-semibold text-[#111111]">
                      No saved interview reports yet
                    </p>
                    <p className="text-[13px] text-[#555555] max-w-md mx-auto">
                      Complete a quick 3-question mock interview in voice or text mode to save your first 0–100 scorecard here.
                    </p>
                    <button
                      onClick={() => navigate("/interview")}
                      className="ps-btn ps-btn-accent ps-btn-sm"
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
                        className="rounded-xl border border-[#E5E5E5] bg-white p-5 ps-card-interactive flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#111111] text-[15px]">{rpt.topic}</span>
                            <span className="rounded-md bg-[#FFF4EE] border border-[#FFD4C0] px-2 py-0.5 text-[11px] font-semibold text-[#C2410C]">
                              Grade {rpt.grade || "B"}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#6B6B6B]">
                            {rpt.date} · {rpt.answeredCount || 1} answered
                          </p>
                          {rpt.weakestTopic && (
                            <p className="text-[13px] text-[#555555] mt-1">
                              Focus area to revisit: <strong className="text-[#111111] font-semibold">{rpt.weakestTopic}</strong> ({Number(rpt.weakestScore ?? 0).toFixed(1)}/4)
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-[#E5E5E5]">
                          <div className="text-center mr-1">
                            <div className="text-[20px] font-bold text-[#111111] tabular-nums">{rpt.overallScore ?? 0}<span className="text-[12px] font-normal text-[#6B6B6B]">/100</span></div>
                            <div className="text-[11px] font-medium text-[#6B6B6B] uppercase tracking-wider">Overall</div>
                          </div>
                          <button
                            onClick={() => navigate(`/interview/results?id=${encodeURIComponent(rpt.id || rpt.interview_id)}`)}
                            className="ps-btn ps-btn-primary ps-btn-sm"
                          >
                            View Report
                          </button>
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
                            className="ps-btn ps-btn-secondary ps-btn-sm"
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
            <div key="tab-settings" className="space-y-5 max-w-3xl ps-tab-panel-enter">
              <div className="pb-3 border-b border-[#E5E5E5]">
                <h2 className="text-[20px] font-bold text-[#111111] tracking-[-0.015em]">
                  Student Account &amp; Profile
                </h2>
                <p className="text-[13px] text-[#555555] mt-1">
                  Manage your authenticated session and account settings.
                </p>
              </div>

              {/* Profile Card */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
                <div className="flex items-center gap-4 pb-4 border-b border-[#E5E5E5]">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={studentDisplayName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#FF6B2C]/60 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#111111] text-white font-bold flex items-center justify-center text-lg shrink-0">
                      {studentDisplayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="text-[16px] font-bold text-[#111111]">{studentDisplayName}</h3>
                    <p className="text-[13px] text-[#6B6B6B]">{studentEmail}</p>
                  </div>
                </div>

                {entitlements && (
                  <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-[13px] font-semibold text-[#111111]">
                        Subscription: {entitlements.planName || (entitlements.plan === "premium" ? "Premium" : "Basic")}
                        {entitlements.isTestGrant ? " (Test Grant)" : ""}
                      </p>
                      <p className="text-[12px] text-[#555555]">
                        Interviews used: {entitlements.usedInterviewCount ?? 0} / {entitlements.effectiveInterviewAllowance ?? entitlements.monthlyInterviewAllowance ?? 5}
                        {entitlements.remainingInterviewCount !== undefined ? ` (${entitlements.remainingInterviewCount} remaining)` : ""}
                        {entitlements.subscriptionExpiresAt ? ` · Expires ${new Date(entitlements.subscriptionExpiresAt).toLocaleDateString()}` : ""}
                      </p>
                    </div>
                    <Link to="/pricing" className="ps-btn ps-btn-secondary ps-btn-sm shrink-0">
                      {entitlements.plan === "premium" ? "View Plans" : "Upgrade"}
                    </Link>
                  </div>
                )}

                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[13px] text-[#555555]">Need to switch accounts?</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      logout();
                    }}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 px-4 text-[13px] font-semibold transition-colors cursor-pointer"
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
