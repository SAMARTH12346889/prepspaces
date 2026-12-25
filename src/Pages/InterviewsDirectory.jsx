import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { SlidingIndicator } from "../Componets/ui/Motion";
import {
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
  INTERVIEW_GROUP_LABELS,
} from "../../backend/src/seo/urlRegistry.js";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";

const PAGE_SIZE = 24;

const GROUP_OPTIONS = [
  { id: "all", label: "All categories" },
  ...Object.entries(INTERVIEW_GROUP_LABELS).map(([id, label]) => ({
    id,
    label: label
      .replace(/\s+Interviews$/i, "")
      .replace(/\s+Interview Tracks$/i, "")
      .replace(/\s+Interview Simulations$/i, ""),
  })),
];

export default function InterviewsDirectory() {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showDeepGuides, setShowDeepGuides] = useState(false);
  const groupTabsRef = useRef(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTERVIEW_CATEGORY_ROUTES.filter((item) => {
      const groupMatch = selectedGroup === "all" || item.group === selectedGroup;
      if (!groupMatch) return false;
      if (!q) return true;
      return (
        item.shortTitle.toLowerCase().includes(q) ||
        item.h1.toLowerCase().includes(q) ||
        (item.metaDescription || "").toLowerCase().includes(q) ||
        (INTERVIEW_GROUP_LABELS[item.group] || "").toLowerCase().includes(q)
      );
    });
  }, [query, selectedGroup]);

  const filteredDeepGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INTERVIEW_CURATED_MODULE_ROUTES;
    return INTERVIEW_CURATED_MODULE_ROUTES.filter(
      (mod) =>
        mod.h1.toLowerCase().includes(q) ||
        (mod.shortTitle || "").toLowerCase().includes(q) ||
        (mod.metaDescription || "").toLowerCase().includes(q)
    );
  }, [query]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredItems.length - visibleItems.length);
  const hasActiveFilters = query.trim().length > 0 || selectedGroup !== "all";

  const clearFilters = () => {
    setQuery("");
    setSelectedGroup("all");
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6 py-10 sm:py-14 space-y-8 ps-page-enter">
        <header className="space-y-3 max-w-[65ch]">
          <p className="ps-eyebrow">Practice directory</p>
          <h1 className="ps-h1">Interview categories</h1>
          <p className="text-[16px] text-[#555555] leading-[1.6]">
            Browse technical tracks, programming languages, role-based rounds, and independent company practice simulations. Company pages are not affiliated with or endorsed by any listed employer.
          </p>
        </header>

        {/* Open-canvas Search & Underline Group Filter */}
        <section
          aria-label="Search and filter interview topics"
          className="space-y-4 border-b border-[#E5E5E5] pb-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-lg">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B6B] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search Java, SQL, behavioral, system design, Google..."
                aria-label="Search interview topics"
                className="ps-input w-full pl-10 pr-4 bg-white"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ps-btn ps-btn-ghost ps-btn-sm shrink-0 self-start sm:self-auto"
              >
                <X size={14} aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          <div
            ref={groupTabsRef}
            role="group"
            aria-label="Filter by interview category"
            className="relative flex items-center gap-1 overflow-x-auto no-scrollbar -mb-[17px]"
          >
            {GROUP_OPTIONS.map((group) => {
              const active = selectedGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedGroup(group.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`relative shrink-0 px-3 py-3 text-[13px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? "text-[#111111] font-semibold"
                      : "text-[#555555] hover:text-[#111111]"
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
            <SlidingIndicator containerRef={groupTabsRef} activeKey={selectedGroup} variant="underline" />
          </div>
        </section>

        {/* Results Count */}
        <p className="text-[13px] text-[#6B6B6B]" aria-live="polite">
          Showing <strong className="font-semibold text-[#111111]">{visibleItems.length}</strong> of{" "}
          <strong className="font-semibold text-[#111111]">{filteredItems.length}</strong> categories
        </p>

        {/* Clean Hairline List */}
        {visibleItems.length === 0 ? (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center space-y-3">
            <h2 className="text-[18px] font-semibold text-[#111111]">
              No matching interview categories
            </h2>
            <p className="text-[14px] text-[#555555] max-w-md mx-auto">
              Try a broader search term or clear your category filter to see all available topics.
            </p>
            <button type="button" onClick={clearFilters} className="ps-btn ps-btn-secondary ps-btn-sm">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-[#E5E5E5] bg-white divide-y divide-[#E5E5E5] overflow-hidden">
            {visibleItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="group px-5 py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-center hover:bg-[#FAFAFA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF6B2C]"
              >
                <div className="md:col-span-4 space-y-0.5 min-w-0">
                  <h2 className="text-[15px] font-semibold text-[#111111] group-hover:text-[#C2410C] leading-snug">
                    {item.shortTitle}
                  </h2>
                  <p className="text-[12px] text-[#6B6B6B]">
                    {INTERVIEW_GROUP_LABELS[item.group] || item.group}
                  </p>
                </div>
                <p className="md:col-span-7 text-[13px] text-[#555555] leading-[1.5] line-clamp-2">
                  {item.metaDescription}
                </p>
                <div className="md:col-span-1 flex md:justify-end">
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className="text-[#6B6B6B] group-hover:text-[#FF6B2C] shrink-0 transition-colors"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}

        {remainingCount > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="ps-btn ps-btn-secondary"
            >
              Show more ({remainingCount} remaining)
            </button>
          </div>
        )}

        {/* Collapsible Focused Subtopic Guides (preserved in DOM for SEO) */}
        <section className="border-t border-[#E5E5E5] pt-6">
          <details
            open={showDeepGuides || undefined}
            onToggle={(e) => setShowDeepGuides(e.currentTarget.open)}
            className="group"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 min-h-[44px] text-[15px] font-semibold text-[#111111] hover:text-[#C2410C] [&::-webkit-details-marker]:hidden">
              <span>Focused subtopic interview guides ({filteredDeepGuides.length})</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="shrink-0 text-[#6B6B6B] transition-transform duration-150 group-open:rotate-180 group-open:text-[#FF6B2C]"
              />
            </summary>
            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 border-t border-[#E5E5E5]">
              {filteredDeepGuides.map((mod) => (
                <Link
                  key={mod.path}
                  to={mod.path}
                  className="py-2 text-[14px] text-[#555555] hover:text-[#C2410C] transition-colors leading-snug"
                >
                  {mod.h1}
                </Link>
              ))}
            </div>
          </details>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
