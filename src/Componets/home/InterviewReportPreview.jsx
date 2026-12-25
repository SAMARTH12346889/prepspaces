import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import TrackedLink from "../TrackedLink";
import { SlidingIndicator, useInView } from "../ui/Motion";

const REPORT_TABS = [
  { id: "overview", num: "01", label: "Overall Performance" },
  { id: "questions", num: "02", label: "Question Feedback" },
  { id: "gaps", num: "03", label: "Skill Gap Analysis" },
  { id: "studio", num: "04", label: "Answer Improvements" },
  { id: "plan", num: "05", label: "Personal Plan" },
];

const RUBRIC_DIMENSIONS = [
  { label: "Technical Accuracy", score: 88, weight: "30%" },
  { label: "Problem-Solving & Reasoning", score: 80, weight: "25%" },
  { label: "Completeness & Depth", score: 75, weight: "20%" },
  { label: "Practical Application", score: 84, weight: "15%" },
  { label: "Communication Clarity", score: 90, weight: "10%" },
];

const SKILL_GROUPS = [
  {
    status: "Strong",
    items: [
      {
        title: "Lazy cache population",
        note: "Clearly tied cache-aside to read-heavy workloads.",
      },
      {
        title: "Stampede mitigation",
        note: "Covered TTL jitter and request coalescing under hot-key expiry.",
      },
    ],
  },
  {
    status: "Needs work",
    items: [
      {
        title: "Write-through consistency",
        note: "Compare write-path latency against strict consistency needs.",
      },
    ],
  },
  {
    status: "Priority gap",
    accent: true,
    items: [
      {
        title: "Stale-read recovery",
        note: "Explain what happens when a database write succeeds but cache invalidation fails.",
      },
    ],
  },
];

const ACTION_PLAN_STEPS = [
  {
    step: "01",
    title: "Review cache invalidation failure modes",
    detail: "Study write-through vs. cache-aside recovery patterns and retry queues.",
    linkLabel: "Open Caching module",
    to: "/learning/system-design/caching",
  },
  {
    step: "02",
    title: "Read the quick comparison guide",
    detail: "Keep a crisp 30-second trade-off summary ready for follow-up questions.",
    linkLabel: "Open concept guide",
    to: "/concepts/system-design/cache-aside-vs-write-through",
  },
  {
    step: "03",
    title: "Retake a focused System Design sprint",
    detail: "Practice explaining consistency trade-offs out loud and verify the score lift.",
    linkLabel: "Practice System Design",
    to: "/interview?topic=system-design&role=backend",
  },
];

/**
 * Clean 5-section interactive preview of the real PrepSpaces interview report.
 * Uses flat hairline divisions, restrained #FF6B2C accents, and zero nested box soup.
 */
export default function InterviewReportPreview() {
  const [activeTab, setActiveTab] = useState("overview");
  const tabBaseId = useId();
  const tabListRef = useRef(null);
  const tabRefs = useRef({});
  const panelRefs = useRef({});
  const [reportRef, reportInView] = useInView({ threshold: 0.15 });

  useEffect(() => {
    const cleanups = REPORT_TABS.map((tab) => {
      const el = panelRefs.current[tab.id];
      if (!el) return () => {};
      const onBeforeMatch = () => setActiveTab(tab.id);
      el.addEventListener("beforematch", onBeforeMatch);
      return () => el.removeEventListener("beforematch", onBeforeMatch);
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  const selectTab = (id, { focusTab = false } = {}) => {
    setActiveTab(id);
    const btn = tabRefs.current[id];
    if (btn) {
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      if (focusTab) btn.focus();
    }
  };

  const handleKeyDown = (event, idx) => {
    let nextIdx = -1;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % REPORT_TABS.length;
    if (event.key === "ArrowLeft")
      nextIdx = (idx - 1 + REPORT_TABS.length) % REPORT_TABS.length;
    if (event.key === "Home") nextIdx = 0;
    if (event.key === "End") nextIdx = REPORT_TABS.length - 1;
    if (nextIdx >= 0) {
      event.preventDefault();
      selectTab(REPORT_TABS[nextIdx].id, { focusTab: true });
    }
  };

  return (
    <div
      ref={reportRef}
      id="sample-report"
      data-testid="sample-interview-report"
      className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04),0_8px_24px_-16px_rgba(17,17,17,0.08)]"
    >
      {/* Report Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] bg-[#FAFAFA] px-5 sm:px-6 py-4">
        <div className="space-y-0.5 min-w-0">
          <p className="text-[15px] font-semibold text-[#111111]">
            System Design Mock Interview Report
          </p>
          <p className="text-[13px] text-[#555555]">
            Backend Engineer · Intermediate · Illustrative sample
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-[12px] text-[#6B6B6B]">Overall score</p>
            <p className="text-[22px] font-bold tabular-nums text-[#111111] leading-tight">
              82<span className="text-[13px] font-normal text-[#6B6B6B]"> / 100</span>
            </p>
          </div>
          <span className="h-8 w-px bg-[#E5E5E5]" aria-hidden="true" />
          <div className="text-left">
            <p className="text-[12px] text-[#6B6B6B]">Rating</p>
            <p className="text-[14px] font-semibold text-[#C2410C]">Grade B · Strong</p>
          </div>
        </div>
      </div>

      {/* 5-Section Underline Tabs with animated sliding indicator */}
      <div
        ref={tabListRef}
        role="tablist"
        aria-label="Sample interview report sections"
        className="relative flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#E5E5E5] bg-white px-4 sm:px-6"
      >
        {REPORT_TABS.map((tab, idx) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[tab.id] = node;
              }}
              id={`${tabBaseId}-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="relative shrink-0 inline-flex items-center gap-1.5 px-3 py-3 text-[13px] font-medium transition-colors cursor-pointer text-[#555555] hover:text-[#111111] aria-selected:text-[#111111] aria-selected:font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] whitespace-nowrap"
            >
              <span className="tabular-nums text-[12px] text-[#6B6B6B]">{tab.num}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
        <SlidingIndicator containerRef={tabListRef} activeKey={activeTab} variant="underline" />
      </div>

      {/* Panels */}
      <div>
        {/* 01 Overall Performance */}
        <div
          ref={(node) => {
            panelRefs.current.overview = node;
          }}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-overview`}
          hidden={activeTab === "overview" ? undefined : "until-found"}
        >
          <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 80 80" className="h-16 w-16 -rotate-90" aria-hidden="true">
                    <circle
                      cx="40"
                      cy="40"
                      r="33"
                      fill="none"
                      stroke="#E5E5E5"
                      strokeWidth="6"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="33"
                      fill="none"
                      stroke="#FF6B2C"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 33}
                      strokeDashoffset={reportInView ? 2 * Math.PI * 33 * (1 - 0.82) : 2 * Math.PI * 33}
                      className="ps-score-ring-arc"
                      style={{ "--ps-ring-circumference": `${2 * Math.PI * 33}` }}
                    />
                  </svg>
                  <span className="absolute text-[18px] font-bold tabular-nums text-[#111111]">
                    82
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-[15px] font-semibold text-[#111111]">
                    Solid architectural reasoning
                  </p>
                  <p className="text-[13px] text-[#555555] leading-[1.5]">
                    Clear read-path trade-offs. Adding failure-recovery details lifts this answer to the top band.
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E5E5E5] pt-4 space-y-2.5 text-[14px]">
                <div className="flex items-start gap-2.5 text-[#111111]">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#111111]" aria-hidden="true" />
                  <span>Clearly explained lazy population and stampede control.</span>
                </div>
                <div className="flex items-start gap-2.5 text-[#111111]">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-[#FF6B2C]" aria-hidden="true" />
                  <span>Missed stale-read recovery when invalidation fails.</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3.5 lg:border-l lg:border-[#E5E5E5] lg:pl-8">
              <p className="text-[13px] font-semibold text-[#111111]">Score breakdown</p>
              <div className="space-y-3.5">
                {RUBRIC_DIMENSIONS.map((dim, idx) => (
                  <div key={dim.label} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="text-[#111111] font-medium">
                        {dim.label}{" "}
                        <span className="font-normal text-[#6B6B6B]">({dim.weight})</span>
                      </span>
                      <span className="font-semibold tabular-nums text-[#111111]">
                        {dim.score}
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-[#FF6B2C] ps-progress-fill"
                        style={{
                          width: reportInView ? `${dim.score}%` : "0%",
                          transitionDelay: `${idx * 65}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 02 Question Feedback */}
        <div
          ref={(node) => {
            panelRefs.current.questions = node;
          }}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-questions`}
          hidden={activeTab === "questions" ? undefined : "until-found"}
        >
          <div className="p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-5">
              <div className="space-y-1 max-w-2xl">
                <p className="text-[12px] text-[#6B6B6B]">
                  Question 1 of 3 · Caching &amp; invalidation
                </p>
                <p className="text-[17px] font-semibold text-[#111111] leading-[1.4]">
                  &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;
                </p>
              </div>
              <span className="rounded-md border border-[#FFD4C0] bg-[#FFF4EE] px-2.5 py-1 text-[13px] font-semibold text-[#C2410C] shrink-0 tabular-nums">
                3 / 4 · Good
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x md:divide-[#E5E5E5]">
              <div className="space-y-1.5">
                <p className="text-[13px] font-semibold text-[#111111]">Your response</p>
                <p className="text-[14px] text-[#555555] leading-[1.6]">
                  &ldquo;I’d choose cache-aside for read-heavy services so only requested keys enter Redis. To avoid thundering herds, I’d use jittered TTLs and per-key request coalescing.&rdquo;
                </p>
              </div>
              <div className="space-y-1.5 md:pl-6">
                <p className="text-[13px] font-semibold text-[#111111]">Evaluation note</p>
                <p className="text-[14px] text-[#555555] leading-[1.6]">
                  You accurately connected lazy loading with read-heavy workloads and named two strong stampede mitigations. Explain how you recover from stale data if cache invalidation fails to earn 4/4.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 03 Skill Gap Analysis */}
        <div
          ref={(node) => {
            panelRefs.current.gaps = node;
          }}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-gaps`}
          hidden={activeTab === "gaps" ? undefined : "until-found"}
        >
          <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:divide-[#E5E5E5]">
            {SKILL_GROUPS.map((group, idx) => (
              <div key={group.status} className={`space-y-4 ${idx > 0 ? "md:pl-6" : ""}`}>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E5E5]">
                  <span
                    className={`text-[13px] font-semibold ${
                      group.accent ? "text-[#C2410C]" : "text-[#111111]"
                    }`}
                  >
                    {group.status}
                  </span>
                  <span className="text-[12px] tabular-nums text-[#6B6B6B]">
                    {group.items.length}
                  </span>
                </div>
                <ul className="space-y-4">
                  {group.items.map((item) => (
                    <li key={item.title} className="space-y-1">
                      <p className="text-[14px] font-semibold text-[#111111]">{item.title}</p>
                      <p className="text-[13px] text-[#555555] leading-[1.55]">{item.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* 04 Answer Improvements */}
        <div
          ref={(node) => {
            panelRefs.current.studio = node;
          }}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-studio`}
          hidden={activeTab === "studio" ? undefined : "until-found"}
        >
          <div className="p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border-l-2 border-[#E5E5E5] pl-4 space-y-1.5">
                <p className="text-[12px] font-semibold text-[#6B6B6B]">Your original answer</p>
                <p className="text-[14px] text-[#111111] leading-[1.6]">
                  &ldquo;Use cache-aside for read-heavy services so only requested keys enter Redis, and add jittered TTLs or request coalescing when keys expire.&rdquo;
                </p>
              </div>
              <div className="border-l-2 border-[#FF6B2C] pl-4 space-y-1.5">
                <p className="text-[12px] font-semibold text-[#C2410C]">Stronger answer</p>
                <p className="text-[14px] text-[#111111] leading-[1.6]">
                  &ldquo;Use cache-aside for read-heavy traffic so misses load lazily and writes stay fast. Mitigate stampedes with jittered TTLs and single-flight coalescing. Pair invalidation with short TTLs and an async retry queue so stale reads self-heal if a delete fails — or choose write-through when strict consistency matters more than write latency.&rdquo;
                </p>
              </div>
            </div>
            <p className="text-[13px] text-[#555555] border-t border-[#E5E5E5] pt-4">
              <strong className="font-semibold text-[#111111]">Why this scores higher:</strong>{" "}
              It covers failure recovery, consistency trade-offs, and concrete mechanisms without filler.
            </p>
          </div>
        </div>

        {/* 05 Personal Plan */}
        <div
          ref={(node) => {
            panelRefs.current.plan = node;
          }}
          role="tabpanel"
          aria-labelledby={`${tabBaseId}-plan`}
          hidden={activeTab === "plan" ? undefined : "until-found"}
        >
          <ol className="divide-y divide-[#E5E5E5] px-5 sm:px-7">
            {ACTION_PLAN_STEPS.map((item) => (
              <li
                key={item.step}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span className="text-[13px] font-semibold tabular-nums text-[#C2410C] pt-0.5 shrink-0">
                    {item.step}
                  </span>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[15px] font-semibold text-[#111111]">{item.title}</p>
                    <p className="text-[13px] text-[#555555] leading-[1.5]">{item.detail}</p>
                  </div>
                </div>
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C2410C] hover:text-[#9A3412] whitespace-nowrap shrink-0"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Bottom Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E5E5E5] bg-[#FAFAFA] px-5 sm:px-6 py-4">
        <p className="text-[13px] text-[#555555]">
          Answer Question 1 free to generate live rubric feedback on your own response.
        </p>
        <TrackedLink
          ctaId="home_sample_report_cta"
          ctaTopic="system-design"
          ctaRole="Backend Engineer"
          to="/interview?topic=system-design&role=backend"
          className="ps-btn ps-btn-secondary ps-btn-sm shrink-0"
        >
          <span>Get your own report</span>
          <ArrowRight size={14} aria-hidden="true" />
        </TrackedLink>
      </div>
    </div>
  );
}
