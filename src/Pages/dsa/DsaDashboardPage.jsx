import React, { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  BarChart3,
  Briefcase,
  Bookmark,
  RotateCw,
} from "lucide-react";
import SiteHeader from "../../Componets/SiteHeader";
import SiteFooter from "../../Componets/SiteFooter";
import { SectionHeader, Tag } from "../../Componets/ui/DesignSystem";
import { AnimatedNumber } from "../../Componets/ui/Motion";
import { useAuth } from "../../context/AuthContext";
import {
  fetchDsaTopics,
  fetchDsaProblems,
  fetchDsaProgress,
  toggleDsaBookmark,
} from "../../services/dsaService";
import {
  DifficultyBadge,
  ProblemTypeBadge,
  ProblemStatusIcon,
  LANGUAGE_OPTIONS,
} from "../../Componets/dsa/DsaBadges";

export default function DsaDashboardPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [topics, setTopics] = useState([]);
  const [problems, setProblems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 1 });
  const [progress, setProgress] = useState(null);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [error, setError] = useState("");
  const [showAllTopics, setShowAllTopics] = useState(false);

  const topicFilter = searchParams.get("topic") || "all";
  const difficultyFilter = searchParams.get("difficulty") || "all";
  const typeFilter = searchParams.get("type") || "all";
  const statusFilter = searchParams.get("status") || "all";
  const languageFilter = searchParams.get("language") || "all";
  const searchQuery = searchParams.get("search") || "";
  const page = Number(searchParams.get("page") || 1);

  const [searchInput, setSearchInput] = useState(searchQuery);

  const updateFilter = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams);
      if (!value || value === "all") next.delete(key);
      else next.set(key, value);
      if (key !== "page") next.delete("page");
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    let active = true;
    setLoadingTopics(true);
    Promise.all([
      fetchDsaTopics(),
      isAuthenticated ? fetchDsaProgress().catch(() => null) : Promise.resolve(null),
    ])
      .then(([topicsRes, progRes]) => {
        if (!active) return;
        setTopics(topicsRes?.topics || []);
        setProgress(progRes?.progress || null);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Failed to load DSA topics.");
      })
      .finally(() => {
        if (active) setLoadingTopics(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const loadProblems = useCallback(() => {
    setLoadingProblems(true);
    setError("");
    fetchDsaProblems({
      topic: topicFilter,
      difficulty: difficultyFilter,
      type: typeFilter,
      status: statusFilter,
      language: languageFilter,
      search: searchQuery,
      page,
      pageSize: 20,
    })
      .then((res) => {
        setProblems(res?.items || []);
        setPagination(res?.pagination || { page: 1, pageSize: 20, total: 0, totalPages: 1 });
      })
      .catch((err) => {
        setError(err?.message || "Failed to load problems.");
      })
      .finally(() => setLoadingProblems(false));
  }, [topicFilter, difficultyFilter, typeFilter, statusFilter, languageFilter, searchQuery, page]);

  useEffect(() => {
    loadProblems();
  }, [loadProblems]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== searchQuery) {
        updateFilter("search", searchInput.trim());
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput, searchQuery, updateFilter]);

  const handleBookmark = async (e, problem) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    const next = !problem.isBookmarked;
    setProblems((prev) => prev.map((p) => (p.id === problem.id ? { ...p, isBookmarked: next } : p)));
    try {
      await toggleDsaBookmark(problem.id, next);
    } catch {
      setProblems((prev) => prev.map((p) => (p.id === problem.id ? { ...p, isBookmarked: !next } : p)));
    }
  };

  const totalAvailable =
    progress?.summary?.totalAvailable ??
    pagination.total ??
    topics.reduce((a, t) => a + t.totalProblems, 0);
  const solvedCount = progress?.summary?.solvedCount ?? 0;
  const attemptedCount = progress?.summary?.attemptedCount ?? 0;
  const unsolvedCount = progress?.summary?.unsolvedCount ?? Math.max(0, totalAvailable - solvedCount - attemptedCount);
  const streakDays = progress?.summary?.streakDays ?? 0;
  const dailyChallenge = progress?.dailyChallenge || problems.find((p) => p.isDailyChallenge) || problems[0] || null;
  const displayedTopics = showAllTopics ? topics : topics.slice(0, 8);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111111]">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6 ps-page-enter">
        {/* 1. System A Editorial Hero (matches Landingpage.jsx) */}
        <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
          <div className="max-w-[720px] space-y-5">
            <p
              className="ps-hero-stagger inline-flex items-center gap-2 text-[13px] font-medium text-[#555555]"
              style={{ "--ps-stagger-delay": "0ms" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] ps-live-dot" aria-hidden="true" />
              <span>DSA Arena · Coding Practice &amp; Real-World Challenges</span>
            </p>

            <h1
              className="ps-display ps-hero-stagger"
              style={{ "--ps-stagger-delay": "50ms" }}
            >
              Practice DSA and real-world coding problems.
            </h1>

            <p
              className="ps-lead max-w-[58ch] ps-hero-stagger"
              style={{ "--ps-stagger-delay": "100ms" }}
            >
              Solve topic-wise interview questions and practical engineering scenarios in Java, Python, C++, and JavaScript with isolated online judging.
            </p>

            <div
              className="flex flex-wrap items-center gap-3 pt-2 ps-hero-stagger"
              style={{ "--ps-stagger-delay": "150ms" }}
            >
              {dailyChallenge && (
                <Link
                  to={`/practice/dsa/problems/${dailyChallenge.slug}`}
                  className="ps-btn ps-btn-primary"
                >
                  <span>Start Daily Challenge</span>
                  <ArrowRight size={16} />
                </Link>
              )}
              <Link to="/practice/dsa/progress" className="ps-btn ps-btn-secondary">
                <BarChart3 size={16} />
                <span>My Progress</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Flat System A Metric Strip (matches Landingpage PLATFORM_SCOPE) */}
        <section className="border-t border-b border-[#E5E5E5] py-7">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { label: "Total Problems", value: totalAvailable, detail: "Published catalog" },
              { label: "Solved", value: solvedCount, detail: "Verified Accepted" },
              { label: "Attempted", value: attemptedCount, detail: "In progress" },
              { label: "Unsolved", value: unsolvedCount, detail: "Ready to practice" },
              { label: "Practice Streak", value: `${streakDays}d`, detail: "Consecutive days", accent: true },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <p
                  className={`text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] leading-none tabular-nums ${
                    item.accent ? "text-[#C2410C]" : "text-[#111111]"
                  }`}
                >
                  {item.accent ? item.value : <AnimatedNumber value={item.value} />}
                </p>
                <p className="text-[13.5px] font-semibold text-[#111111]">{item.label}</p>
                <p className="text-[12px] text-[#6B6B6B]">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Daily Challenge + Continue Practicing */}
        {dailyChallenge && (
          <section className="py-10 sm:py-12 grid gap-5 lg:grid-cols-3">
            <Link
              to={`/practice/dsa/problems/${dailyChallenge.slug}`}
              className="group lg:col-span-2 rounded-[12px] border border-[#111111] bg-[#111111] p-6 sm:p-8 text-white flex flex-col justify-between transition-colors hover:border-[#FF6B2C]"
            >
              <div className="space-y-3">
                <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#A1A1AA]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]" aria-hidden="true" />
                  <span>Daily Coding Challenge</span>
                </p>
                <h2 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] leading-tight">
                  {dailyChallenge.title}
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#D4D4D8]">
                  <span>{dailyChallenge.topicName}</span>
                  <span>·</span>
                  <span className="capitalize">{dailyChallenge.difficulty}</span>
                  {dailyChallenge.scenarioCategory && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-[#FF8C5A]">
                        <Briefcase size={13} />
                        {dailyChallenge.scenarioCategory}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="mt-7 inline-flex items-center gap-2 text-[14px] font-semibold text-white group-hover:text-[#FF6B2C] transition-colors">
                <span>Open workspace</span>
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>

            <div className="ps-card flex flex-col justify-between p-5 sm:p-6">
              <div>
                <p className="ps-eyebrow mb-3">
                  {progress?.recentlyAttempted?.length > 0 ? "Continue Practicing" : "Recommended Next"}
                </p>
                <div className="divide-y divide-[#E5E5E5]">
                  {(progress?.recentlyAttempted?.slice(0, 3) || progress?.recommended?.slice(0, 3) || problems.slice(0, 3)).map((item) => (
                    <Link
                      key={item.id}
                      to={`/practice/dsa/problems/${item.slug}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 group"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-semibold text-[#111111] group-hover:text-[#C2410C] transition-colors">
                          {item.title}
                        </div>
                        <div className="text-[12px] text-[#6B6B6B]">{item.topicName}</div>
                      </div>
                      <ProblemStatusIcon status={item.userStatus} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4. Topic Hierarchy (Dynamic from D1) */}
        <section className="border-t border-[#E5E5E5] py-12 sm:py-14 space-y-6">
          <SectionHeader
            eyebrow="Curriculum"
            title={`Explore all ${topics.length} DSA topics`}
            description="Select a topic to filter problems below, or open a dedicated topic view with subtopics and progress."
            action={
              topics.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllTopics((v) => !v)}
                  className="ps-btn ps-btn-secondary ps-btn-sm"
                >
                  {showAllTopics ? "Show fewer" : `View all ${topics.length} topics`}
                </button>
              )
            }
          />

          {loadingTopics ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-32 rounded-[12px] border border-[#E5E5E5] bg-white animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {displayedTopics.map((topic) => {
                const isSelected = topicFilter === topic.slug;
                const pct = topic.totalProblems > 0 ? Math.round((topic.solvedCount / topic.totalProblems) * 100) : 0;
                return (
                  <div
                    key={topic.id}
                    onClick={() => updateFilter("topic", isSelected ? "all" : topic.slug)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        updateFilter("topic", isSelected ? "all" : topic.slug);
                      }
                    }}
                    className={`rounded-[12px] border p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border-[#111111] bg-[#FFF4EE]"
                        : "border-[#E5E5E5] bg-white hover:border-[#111111]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[14.5px] font-semibold text-[#111111] leading-snug">
                          {topic.name}
                        </h3>
                        <span className="shrink-0 text-[12px] font-medium text-[#6B6B6B] tabular-nums">
                          {topic.solvedCount}/{topic.totalProblems}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#555555]">
                        {topic.description}
                      </p>
                    </div>
                    <div className="mt-4 space-y-2.5">
                      <div className="h-1 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                        <div className="h-full bg-[#FF6B2C] transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-[#6B6B6B]">
                          {topic.realWorldCount > 0 ? `${topic.realWorldCount} real-world` : `${topic.standardCount} standard`}
                        </span>
                        <Link
                          to={`/practice/dsa/topics/${topic.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-semibold text-[#C2410C] hover:text-[#9A3412]"
                        >
                          Open topic →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. Problem Library & Filters */}
        <section className="border-t border-[#E5E5E5] py-12 sm:py-14 space-y-5">
          <SectionHeader
            eyebrow="Problem Library"
            title="Filter & solve"
            description="Server-side filtered and paginated across standard DSA, real-world scenarios, and interview challenges."
          />

          <div className="flex flex-col md:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B] pointer-events-none" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, code (PS-001), tag, or scenario..."
                className="ps-input w-full min-h-[42px] pl-10 text-[14px]"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <select
                aria-label="Filter by topic"
                value={topicFilter}
                onChange={(e) => updateFilter("topic", e.target.value)}
                className="ps-input min-h-[42px] text-[13px] py-0 px-2.5 cursor-pointer"
              >
                <option value="all">All Topics</option>
                {topics.map((t) => (
                  <option key={t.slug} value={t.slug}>{t.name}</option>
                ))}
              </select>
              <select
                aria-label="Filter by difficulty"
                value={difficultyFilter}
                onChange={(e) => updateFilter("difficulty", e.target.value)}
                className="ps-input min-h-[42px] text-[13px] py-0 px-2.5 cursor-pointer"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
              <select
                aria-label="Filter by problem type"
                value={typeFilter}
                onChange={(e) => updateFilter("type", e.target.value)}
                className="ps-input min-h-[42px] text-[13px] py-0 px-2.5 cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="standard">Standard DSA</option>
                <option value="real_world">Real-World</option>
                <option value="interview_challenge">Interview</option>
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => updateFilter("status", e.target.value)}
                className="ps-input min-h-[42px] text-[13px] py-0 px-2.5 cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="solved">Solved</option>
                <option value="attempted">Attempted</option>
                <option value="unsolved">Unsolved</option>
                <option value="bookmarked">Bookmarked</option>
              </select>
              <select
                aria-label="Filter by language"
                value={languageFilter}
                onChange={(e) => updateFilter("language", e.target.value)}
                className="ps-input min-h-[42px] text-[13px] py-0 px-2.5 cursor-pointer"
              >
                <option value="all">All Languages</option>
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.id} value={l.id}>{l.label}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 flex items-center justify-between text-[13px] text-[#B91C1C]">
              <span>{error}</span>
              <button
                type="button"
                onClick={loadProblems}
                className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
              >
                <RotateCw size={13} /> Retry
              </button>
            </div>
          )}

          <div className="overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B]">
                  <th className="py-3 px-4 w-12">Status</th>
                  <th className="py-3 px-4">Problem</th>
                  <th className="py-3 px-4">Topic</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4 w-14 text-right">Save</th>
                </tr>
              </thead>
              <tbody>
                {loadingProblems ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-[#E5E5E5]">
                      <td colSpan={6} className="py-4 px-4">
                        <div className="h-5 w-full rounded bg-[#F4F4F5] animate-pulse" />
                      </td>
                    </tr>
                  ))
                ) : problems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-[13.5px] text-[#6B6B6B]">
                      No published problems match your current filters.
                    </td>
                  </tr>
                ) : (
                  problems.map((p) => (
                    <tr key={p.id} className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#FAFAFA] transition-colors">
                      <td className="py-3.5 px-4">
                        <ProblemStatusIcon status={p.userStatus} />
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          to={`/practice/dsa/problems/${p.slug}`}
                          className="group inline-flex flex-col"
                        >
                          <span className="text-[14px] font-semibold text-[#111111] group-hover:text-[#C2410C] transition-colors">
                            {p.problemCode} · {p.title}
                          </span>
                          {p.scenarioCategory && (
                            <span className="text-[12px] text-[#6B6B6B]">{p.scenarioCategory}</span>
                          )}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-[#555555]">{p.topicName}</td>
                      <td className="py-3.5 px-4"><ProblemTypeBadge type={p.problemType} /></td>
                      <td className="py-3.5 px-4"><DifficultyBadge difficulty={p.difficulty} /></td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => handleBookmark(e, p)}
                          disabled={!isAuthenticated}
                          title={isAuthenticated ? (p.isBookmarked ? "Remove bookmark" : "Bookmark") : "Sign in to bookmark"}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#F4F4F5] disabled:opacity-40 cursor-pointer"
                        >
                          <Bookmark
                            size={15}
                            className={p.isBookmarked ? "fill-[#FF6B2C] text-[#FF6B2C]" : "text-[#6B6B6B]"}
                          />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-[13px] text-[#555555]">
              <span>
                Page <strong className="text-[#111111]">{pagination.page}</strong> of{" "}
                <strong className="text-[#111111]">{pagination.totalPages}</strong> ({pagination.total} problems)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateFilter("page", String(pagination.page - 1))}
                  className="ps-btn ps-btn-secondary ps-btn-sm disabled:opacity-40"
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateFilter("page", String(pagination.page + 1))}
                  className="ps-btn ps-btn-secondary ps-btn-sm disabled:opacity-40"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {topicFilter !== "all" && (
            <div className="pt-1">
              <Tag tone="accent">Filtered by topic: {topicFilter}</Tag>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
