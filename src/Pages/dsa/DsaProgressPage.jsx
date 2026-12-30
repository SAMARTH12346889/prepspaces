import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Lock, Menu, LogOut, ArrowRight } from "lucide-react";
import WorkspaceSidebar from "../../Componets/WorkspaceSidebar";
import Logo from "../../Componets/Logo";
import { SectionHeader, Tag } from "../../Componets/ui/DesignSystem";
import { AnimatedNumber } from "../../Componets/ui/Motion";
import { useAuth } from "../../context/AuthContext";
import { fetchDsaProgress } from "../../services/dsaService";
import { DifficultyBadge, ProblemStatusIcon } from "../../Componets/dsa/DsaBadges";

export default function DsaProgressPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    fetchDsaProgress()
      .then((res) => {
        if (active) setProgress(res?.progress || null);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load DSA progress.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const summary = progress?.summary || {
    totalAvailable: 0,
    solvedCount: 0,
    attemptedCount: 0,
    totalSubmissions: 0,
    acceptedSubmissions: 0,
    streakDays: 0,
  };
  const acceptRate =
    summary.totalSubmissions > 0
      ? Math.round((summary.acceptedSubmissions / summary.totalSubmissions) * 100)
      : 0;

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] text-[#111111]">
      <WorkspaceSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isAuthenticated={isAuthenticated}
        activeItem="dashboard"
        user={user}
        onLogout={logout}
      />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Header matching Dashboard.jsx */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E5E5E5] bg-white px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#555555] hover:bg-[#F4F4F5] md:hidden cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <div className="md:hidden">
              <Logo size="xs" />
            </div>
            <div className="hidden md:block min-w-0">
              <p className="text-[12px] font-medium text-[#6B6B6B]">DSA Arena Analytics</p>
              <h1 className="text-[18px] font-bold tracking-[-0.02em] text-[#111111] truncate">
                Student Coding Progress
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link to="/practice/dsa" className="ps-btn ps-btn-secondary ps-btn-sm">
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">DSA Arena</span>
            </Link>
            {isAuthenticated && (
              <button
                type="button"
                onClick={logout}
                className="ps-btn ps-btn-ghost ps-btn-sm text-[#555555]"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:p-6 md:p-8 lg:px-10 max-w-[1160px] mx-auto w-full space-y-8 ps-page-enter">
          <div className="md:hidden space-y-1">
            <p className="ps-eyebrow">DSA Arena Analytics</p>
            <h1 className="ps-h2">Student Coding Progress</h1>
          </div>

          {!isAuthenticated ? (
            <section className="ps-card p-8 sm:p-12 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E5E5] bg-[#FAFAFA]">
                <Lock size={20} className="text-[#555555]" />
              </div>
              <div className="max-w-[460px] mx-auto space-y-2">
                <h2 className="ps-h3">Sign in to track your DSA progress</h2>
                <p className="text-[14.5px] leading-relaxed text-[#555555]">
                  Your solved counts, topic mastery, acceptance rate, practice streak, code drafts, and bookmarks sync automatically from verified online judge submissions.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link to="/login" className="ps-btn ps-btn-primary">
                  <span>Sign in</span>
                  <ArrowRight size={15} />
                </Link>
                <Link to="/practice/dsa" className="ps-btn ps-btn-secondary">
                  Browse problems
                </Link>
              </div>
            </section>
          ) : loading ? (
            <div className="flex items-center justify-center py-20 text-[14px] text-[#6B6B6B]">
              <Loader2 size={18} className="mr-2 animate-spin text-[#FF6B2C]" />
              Loading coding analytics...
            </div>
          ) : error ? (
            <div className="ps-card border-[#FECACA] bg-[#FEF2F2] text-[13.5px] text-[#B91C1C]">
              {error}
            </div>
          ) : (
            <>
              {/* Summary Strip (System A flat hairline metrics) */}
              <section className="ps-card p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="space-y-1">
                    <p className="ps-eyebrow">Solved</p>
                    <p className="text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111111]">
                      <AnimatedNumber value={summary.solvedCount} />
                      <span className="text-[16px] font-medium text-[#6B6B6B]"> / {summary.totalAvailable}</span>
                    </p>
                    <p className="text-[12px] text-[#6B6B6B]">Verified Accepted verdicts</p>
                  </div>
                  <div className="space-y-1">
                    <p className="ps-eyebrow">Acceptance Rate</p>
                    <p className="text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111111]">
                      {acceptRate}%
                    </p>
                    <p className="text-[12px] text-[#6B6B6B]">
                      {summary.acceptedSubmissions} / {summary.totalSubmissions} submissions
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="ps-eyebrow">Practice Streak</p>
                    <p className="text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#C2410C]">
                      {summary.streakDays}d
                    </p>
                    <p className="text-[12px] text-[#6B6B6B]">Consecutive active days</p>
                  </div>
                  <div className="space-y-1">
                    <p className="ps-eyebrow">Bookmarked</p>
                    <p className="text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums text-[#111111]">
                      {progress?.bookmarked?.length || 0}
                    </p>
                    <p className="text-[12px] text-[#6B6B6B]">Saved for review</p>
                  </div>
                </div>
              </section>

              {/* Difficulty Breakdown */}
              <section className="space-y-4">
                <SectionHeader
                  eyebrow="Difficulty"
                  title="Progress by level"
                  description="Only valid Accepted judge submissions count toward completion."
                />
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {["beginner", "intermediate", "advanced", "expert"].map((diff) => {
                    const stats = progress?.byDifficulty?.[diff] || { total: 0, solved: 0 };
                    const pct = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;
                    return (
                      <div key={diff} className="ps-card p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <DifficultyBadge difficulty={diff} />
                          <span className="text-[13px] font-semibold text-[#111111] tabular-nums">
                            {stats.solved} / {stats.total}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                          <div className="h-full bg-[#FF6B2C] transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-[12px] text-[#6B6B6B]">{pct}% completed</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Topic Mastery */}
              <section className="border-t border-[#E5E5E5] pt-8 space-y-4">
                <SectionHeader
                  eyebrow="Curriculum"
                  title="Topic-wise mastery"
                  description="Click any topic to jump straight into its filtered problem set."
                />
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(progress?.topics || []).map((t) => {
                    const pct = t.totalProblems > 0 ? Math.round((t.solvedCount / t.totalProblems) * 100) : 0;
                    return (
                      <Link
                        key={t.id}
                        to={`/practice/dsa/topics/${t.slug}`}
                        className="rounded-[12px] border border-[#E5E5E5] bg-white p-4 hover:border-[#111111] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[13.5px] font-semibold text-[#111111]">
                          <span className="truncate">{t.name}</span>
                          <span className="shrink-0 text-[12px] font-medium text-[#6B6B6B] tabular-nums">
                            {t.solvedCount}/{t.totalProblems}
                          </span>
                        </div>
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                          <div className="h-full bg-[#FF6B2C] transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>

              {/* Recent & Bookmarked */}
              <section className="border-t border-[#E5E5E5] pt-8 grid gap-5 lg:grid-cols-2">
                <div className="ps-card p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="ps-card-title">Recently Attempted</h2>
                    <Tag>{progress?.recentlyAttempted?.length || 0}</Tag>
                  </div>
                  {(progress?.recentlyAttempted || []).length === 0 ? (
                    <p className="text-[13.5px] text-[#6B6B6B] py-4">No attempts yet. Start your first problem!</p>
                  ) : (
                    <div className="divide-y divide-[#E5E5E5]">
                      {progress.recentlyAttempted.map((item) => (
                        <Link
                          key={item.id}
                          to={`/practice/dsa/problems/${item.slug}`}
                          className="flex items-center justify-between gap-3 py-3 group"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[13.5px] font-semibold text-[#111111] group-hover:text-[#C2410C]">
                              {item.title}
                            </div>
                            <div className="text-[12px] text-[#6B6B6B]">
                              {item.topicName} · {item.attemptsCount} attempt(s)
                              {item.bestLanguage ? ` · Best: ${item.bestLanguage}` : ""}
                            </div>
                          </div>
                          <ProblemStatusIcon status={item.userStatus} showLabel />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ps-card p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="ps-card-title">Bookmarked Problems</h2>
                    <Tag>{progress?.bookmarked?.length || 0}</Tag>
                  </div>
                  {(progress?.bookmarked || []).length === 0 ? (
                    <p className="text-[13.5px] text-[#6B6B6B] py-4">Bookmark problems you want to revisit later.</p>
                  ) : (
                    <div className="divide-y divide-[#E5E5E5]">
                      {progress.bookmarked.map((item) => (
                        <Link
                          key={item.id}
                          to={`/practice/dsa/problems/${item.slug}`}
                          className="flex items-center justify-between gap-3 py-3 group"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[13.5px] font-semibold text-[#111111] group-hover:text-[#C2410C]">
                              {item.title}
                            </div>
                            <div className="text-[12px] text-[#6B6B6B]">{item.topicName}</div>
                          </div>
                          <ProblemStatusIcon status={item.userStatus} showLabel />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
