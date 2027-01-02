import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Image as ImageIcon,
  List,
  Play,
} from "lucide-react";
import { groupBlocks, renderBlock } from "./BackendCurriculumRenderer";
import { FrontendPhase5Supplement } from "./FrontendPhase5Widgets";

function shortLessonTitle(rawTitle = "", index = 0) {
  const cleaned = rawTitle
    .replace(/^LESSON\s+\d+\s*[—–:-]\s*/i, "")
    .replace(/^\d+\.\s*/, "")
    .trim();
  return cleaned || `Lesson ${String(index + 1).padStart(2, "0")}`;
}

/**
 * Interactive two-column lesson browser for Frontend Engineering modules.
 * Replaces the long vertical book scroll with a sticky left-side lesson list
 * (collapsible drawer on mobile) and a focused single-lesson reading pane.
 */
export default function FrontendLessonBrowser({ data, supplement }) {
  const browserRef = useRef(null);
  const rawSections = data?.sections || [];

  const sections = useMemo(() => {
    const merged = [];
    for (const sec of rawSections) {
      const blocks = sec.blocks || [];
      if (blocks.length === 0 && merged.length > 0) {
        merged[merged.length - 1] = {
          ...merged[merged.length - 1],
          blocks: [
            ...(merged[merged.length - 1].blocks || []),
            { type: "p", text: sec.title },
          ],
        };
      } else {
        merged.push({ ...sec, blocks: [...blocks] });
      }
    }
    return merged;
  }, [rawSections]);

  const groupedOverview = useMemo(
    () => groupBlocks(data?.overview || []),
    [data?.overview]
  );

  const groupedSections = useMemo(
    () =>
      sections.map((s) => ({
        ...s,
        groupedBlocks: groupBlocks(s.blocks || []),
      })),
    [sections]
  );

  const storageKey = `prepspaces_understood_fe_${data?.moduleNumber || "mod"}`;
  const [understoodMap, setUnderstoodMap] = useState({});
  const [activeId, setActiveId] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setActiveId("overview");
    setMobileMenuOpen(false);
    try {
      const saved = localStorage.getItem(storageKey);
      setUnderstoodMap(saved ? JSON.parse(saved) : {});
    } catch {
      setUnderstoodMap({});
    }
  }, [storageKey]);

  const toggleUnderstood = (sectionId, e) => {
    if (e) e.stopPropagation();
    setUnderstoodMap((prev) => {
      const next = { ...prev, [sectionId]: !prev[sectionId] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Ordered sequence for Prev / Next navigation: overview -> lesson 1..N -> visuals-lab
  const navItems = useMemo(() => {
    const items = [{ id: "overview", label: "Overview" }];
    groupedSections.forEach((s, i) => {
      items.push({ id: s.id, label: shortLessonTitle(s.title, i) });
    });
    if (supplement) {
      items.push({ id: "visuals-lab", label: "Visuals & Live Lab" });
    }
    return items;
  }, [groupedSections, supplement]);

  const currentIdx = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeId)
  );
  const prevItem = currentIdx > 0 ? navItems[currentIdx - 1] : null;
  const nextItem = currentIdx < navItems.length - 1 ? navItems[currentIdx + 1] : null;

  const activeSection = useMemo(
    () => groupedSections.find((s) => s.id === activeId) || null,
    [groupedSections, activeId]
  );

  const selectItem = (id, scroll = true) => {
    setActiveId(id);
    setMobileMenuOpen(false);
    if (scroll) {
      setTimeout(() => {
        browserRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    }
  };

  const understoodCount = sections.filter((s) => understoodMap[s.id]).length;
  const progressPct =
    sections.length > 0 ? Math.round((understoodCount / sections.length) * 100) : 0;

  const imgCount = supplement?.blocks?.filter((b) => b.type === "figure").length || 0;
  const zip = supplement?.downloads?.find((f) => f.href.endsWith(".zip"));

  if (!data) return null;

  const activeLabel =
    activeId === "overview"
      ? "Overview"
      : activeId === "visuals-lab"
      ? "Visuals & Live Lab"
      : activeSection?.badge || "Lesson";

  return (
    <div
      ref={browserRef}
      data-fe-lesson-browser={data.moduleNumber}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24 min-w-0"
    >
      {/* LEFT STICKY SIDE LIST (collapsible drawer on mobile) */}
      <aside
        aria-label="Module lessons"
        className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 min-w-0"
      >
        {/* Mobile toggle bar */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          className="flex lg:hidden w-full items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <List size={16} className="text-[#C2410C] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#6B6B6B]">
                Lessons · {understoodCount}/{sections.length} Done
              </div>
              <div className="truncate text-sm font-bold text-[#111111]">
                {activeLabel}
              </div>
            </div>
          </div>
          {mobileMenuOpen ? (
            <ChevronUp size={18} className="text-[#555555] shrink-0" />
          ) : (
            <ChevronDown size={18} className="text-[#555555] shrink-0" />
          )}
        </button>

        {/* Sidebar Card */}
        <div
          className={`${
            mobileMenuOpen ? "block mt-2" : "hidden"
          } lg:block rounded-xl border border-[#E5E5E5] bg-white overflow-hidden`}
        >
          {/* Sidebar Header + Progress */}
          <div className="p-4 border-b border-[#E5E5E5] space-y-2.5 bg-[#FAFAFA]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                Module {data.moduleNumber} Contents
              </span>
              <span className="font-mono text-[11px] font-bold text-[#C2410C]">
                {progressPct}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#E5E5E5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FF6B2C] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#555555]">
              <Award size={13} className="text-[#FF6B2C]" aria-hidden="true" />
              <span>
                {understoodCount} of {sections.length} lessons understood
              </span>
            </div>
          </div>

          {/* Scrollable Lesson List */}
          <nav
            aria-label="Lesson list"
            className="max-h-[60vh] overflow-y-auto p-2 space-y-1"
          >
            {/* Overview */}
            <button
              type="button"
              onClick={() => selectItem("overview")}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                activeId === "overview"
                  ? "bg-[#111111] text-white"
                  : "text-[#333333] hover:bg-[#F4F4F5]"
              }`}
            >
              <BookOpen
                size={14}
                aria-hidden="true"
                className={
                  activeId === "overview" ? "text-[#FF8A54] shrink-0" : "text-[#6B6B6B] shrink-0"
                }
              />
              <span className="truncate">Overview &amp; Outcomes</span>
            </button>

            {/* Pinned Phase 5 Visuals & Live Lab entry (impossible to miss!) */}
            {supplement && (
              <button
                type="button"
                data-fe-sidebar-visuals="true"
                onClick={() => selectItem("visuals-lab")}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer border ${
                  activeId === "visuals-lab"
                    ? "bg-[#C2410C] text-white border-[#C2410C]"
                    : "bg-[#FFF4EE] text-[#9A3412] border-[#FFD4C0] hover:bg-[#FFE9DC]"
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <ImageIcon size={14} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">Visuals, Notes &amp; Live Lab</span>
                </span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    activeId === "visuals-lab"
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#C2410C]"
                  }`}
                >
                  {imgCount}
                </span>
              </button>
            )}

            <div className="my-1.5 border-t border-[#E5E5E5]" />

            {/* Individual Lesson List */}
            {groupedSections.map((sec, idx) => {
              const isActive = activeId === sec.id;
              const isDone = Boolean(understoodMap[sec.id]);
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => selectItem(sec.id)}
                  className={`w-full flex items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#111111] text-white font-semibold"
                      : "text-[#444444] hover:bg-[#F4F4F5]"
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2
                        size={14}
                        aria-hidden="true"
                        className={isActive ? "text-emerald-400" : "text-emerald-600"}
                      />
                    ) : (
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded-full font-mono text-[9px] font-bold ${
                          isActive
                            ? "bg-white/15 text-white"
                            : "bg-[#F4F4F5] text-[#6B6B6B]"
                        }`}
                      >
                        {idx + 1}
                      </span>
                    )}
                  </span>
                  <span className="leading-snug line-clamp-2">
                    {shortLessonTitle(sec.title, idx)}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Pinned Sidebar Quick Actions */}
          {(supplement?.liveDemo || zip) && (
            <div className="p-3 border-t border-[#E5E5E5] bg-[#FAFAFA] flex flex-col gap-2">
              {supplement?.liveDemo && (
                <a
                  href={supplement.liveDemo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C2410C] transition-colors"
                >
                  <Play size={12} aria-hidden="true" />
                  <span>Open Live Playground</span>
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
              )}
              {zip && (
                <a
                  href={zip.href}
                  download
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 font-mono text-[11px] font-medium text-[#111111] hover:bg-[#F4F4F5] transition-colors"
                >
                  <Download size={12} className="text-[#C2410C]" aria-hidden="true" />
                  <span>Download Lab (.zip)</span>
                </a>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT SINGLE-LESSON READING PANE */}
      <div className="lg:col-span-8 xl:col-span-9 min-w-0">
        {activeId === "overview" && (
          <section className="bg-white rounded-xl border border-[#E5E5E5] p-5 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {(data.badges && data.badges.length > 0 ? data.badges : ["Core Module"]).map(
                (badge, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-[#F4F4F5] border border-[#E5E5E5] text-[#555555] text-[11px] font-extrabold uppercase tracking-wider"
                  >
                    {badge}
                  </span>
                )
              )}
              <span className="px-2.5 py-1 rounded-full bg-[#F4F4F5] text-xs font-mono font-bold text-[#555555]">
                {sections.length} Lessons
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight break-words">
              {data.title}
            </h2>

            {/* Primary action bar on Overview */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {groupedSections.length > 0 && (
                <button
                  type="button"
                  onClick={() => selectItem(groupedSections[0].id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  <span>Start Lesson 01</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              )}
              {supplement && (
                <button
                  type="button"
                  onClick={() => selectItem("visuals-lab")}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#FFD4C0] bg-[#FFF4EE] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#9A3412] hover:bg-[#FFE9DC] transition-colors cursor-pointer"
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  <span>Open Visuals &amp; Live Lab ({imgCount})</span>
                </button>
              )}
            </div>

            {groupedOverview.length > 0 && (
              <div className="space-y-3 text-[#555555] leading-relaxed text-sm sm:text-base pt-2 border-t border-[#E5E5E5]">
                {groupedOverview.map((block, idx) => renderBlock(block, idx))}
              </div>
            )}

            {/* Quick lesson cards grid inside Overview */}
            {groupedSections.length > 0 && (
              <div className="pt-4 border-t border-[#E5E5E5] space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#6B6B6B]">
                  Jump Directly to Any Lesson
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {groupedSections.map((sec, idx) => {
                    const isDone = Boolean(understoodMap[sec.id]);
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => selectItem(sec.id)}
                        className="flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5] p-3 text-left transition-colors cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                            isDone
                              ? "bg-emerald-600 text-white"
                              : "bg-white border border-[#E5E5E5] text-[#555555]"
                          }`}
                        >
                          {isDone ? "✓" : idx + 1}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#111111] leading-snug">
                          {shortLessonTitle(sec.title, idx)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {activeId === "visuals-lab" && supplement && (
          <div className="space-y-4">
            <FrontendPhase5Supplement data={supplement} />
            <div className="rounded-xl border border-[#E5E5E5] bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              {prevItem ? (
                <button
                  type="button"
                  onClick={() => selectItem(prevItem.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2 text-xs font-bold text-[#555555] hover:bg-[#F4F4F5] cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Previous: {prevItem.label}</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => selectItem("overview")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#27272A] cursor-pointer"
              >
                <span>Back to Overview</span>
              </button>
            </div>
          </div>
        )}

        {activeSection && (
          <section
            id={`curriculum-sec-${activeSection.id}`}
            className={`bg-white rounded-xl border overflow-hidden ${
              understoodMap[activeSection.id] ? "border-emerald-200/90" : "border-[#E5E5E5]"
            }`}
          >
            {/* Active Lesson Header */}
            <div className="p-5 sm:p-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] bg-[#FAFAFA]">
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                {activeSection.badge && (
                  <span className="px-2.5 py-1 rounded-full bg-white border border-[#E5E5E5] text-[#555555] text-[11px] font-mono font-extrabold uppercase tracking-wider shrink-0">
                    {activeSection.badge}
                  </span>
                )}
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#111111] break-words">
                  {activeSection.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={(e) => toggleUnderstood(activeSection.id, e)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  understoodMap[activeSection.id]
                    ? "bg-emerald-600 text-white"
                    : "bg-white text-[#555555] hover:text-[#111111] border border-[#E5E5E5]"
                }`}
              >
                <CheckCircle2 size={14} />
                <span>
                  {understoodMap[activeSection.id] ? "Understood" : "Mark as Understood"}
                </span>
              </button>
            </div>

            {/* Active Lesson Body */}
            <div className="px-5 sm:px-7 py-6 sm:py-8 space-y-4 text-[#555555] text-sm sm:text-base leading-relaxed">
              {activeSection.groupedBlocks.map((block, idx) => renderBlock(block, idx))}

              {/* Lesson Footer Navigation */}
              <div className="pt-5 mt-6 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3">
                <div>
                  {prevItem && (
                    <button
                      type="button"
                      onClick={() => selectItem(prevItem.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] text-xs font-bold cursor-pointer transition-colors"
                    >
                      <ArrowLeft size={14} />
                      <span>Previous</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!understoodMap[activeSection.id] && (
                    <button
                      type="button"
                      onClick={(e) => {
                        toggleUnderstood(activeSection.id, e);
                        if (nextItem) selectItem(nextItem.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <CheckCircle2 size={14} />
                      <span>{nextItem ? "Mark Understood & Next" : "Mark Understood"}</span>
                    </button>
                  )}
                  {nextItem && (
                    <button
                      type="button"
                      onClick={() => selectItem(nextItem.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E5E5] bg-white hover:bg-[#F4F4F5] text-[#111111] text-xs font-bold cursor-pointer transition-colors"
                    >
                      <span>Next: {nextItem.label}</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
