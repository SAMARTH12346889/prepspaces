import React from "react";
import { ArrowRight, CheckCircle2, Mic, Sparkles, AlertTriangle, BarChart3, Clock, Layers } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { getHeroCtaVariant } from "../services/ctaVariantService";
import { buildInterviewUrl } from "../utils/interviewParams";

const SAMPLE_DIMENSIONS = [
  { label: "Technical Accuracy", weight: "30%", score: 88 },
  { label: "Problem-Solving", weight: "25%", score: 80 },
  { label: "Completeness & Depth", weight: "20%", score: 75 },
  { label: "Practical Application", weight: "15%", score: 84 },
  { label: "Communication Clarity", weight: "10%", score: 90 },
];

const REPORT_SECTIONS_PREVIEW = [
  { num: "01", title: "Overall Performance" },
  { num: "02", title: "Question Analysis" },
  { num: "03", title: "Skill Gap Analysis" },
  { num: "04", title: "Improvement Studio" },
  { num: "05", title: "Personal Plan" },
];

/**
 * SampleInterviewReport
 * Displays a clearly labeled example of PrepSpaces standardized 0-100 (0-4) rubric
 * Q1 feedback preview and 5-section final report architecture.
 * Contains only an illustrative sample question report (never synthetic user testimonials).
 */
export default function SampleInterviewReport({
  compact = false,
  topic = "system-design",
  role = "backend",
  ctaId = "sample_report_start_interview",
}) {
  const heroCta = getHeroCtaVariant();
  const targetUrl = buildInterviewUrl({ target: "/interview", topic, role });

  return (
    <section
      aria-labelledby="sample-report-heading"
      data-testid="sample-interview-report"
      className="rounded-3xl border border-[#e7e3da] bg-white p-5 sm:p-8 shadow-[0_8px_28px_rgba(0,0,0,0.03)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
              <Sparkles size={12} />
              <span>Sample report</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-[#faf8f4] px-2.5 py-1 font-mono text-[10px] font-semibold text-stone-600">
              <Clock size={11} className="text-[#ea580c]" />
              <span>60s/Q • 30s min lock</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-[#faf8f4] px-2.5 py-1 font-mono text-[10px] font-semibold text-stone-600">
              <Layers size={11} className="text-[#ea580c]" />
              <span>3Q Sprint + Keep Going (5–8 Qs)</span>
            </span>
          </div>
          <h2 id="sample-report-heading" className="mt-2.5 text-lg sm:text-2xl font-extrabold text-[#18181b] tracking-tight">
            Preview the Feedback You Get After Answering
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-stone-600">
            Sample output from the updated PrepSpaces 0–100 rubric — try Question 1 free before signing in, then unlock your full 5-section report.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-orange-200 bg-orange-50/70 px-5 py-3 shrink-0 self-start sm:self-auto">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Sample score
          </span>
          <div className="mt-0.5 flex items-baseline gap-1">
            <span className="font-mono text-2xl sm:text-3xl font-black text-[#ea580c]">82</span>
            <span className="font-mono text-xs font-bold text-stone-400">/ 100</span>
          </div>
          <span className="mt-0.5 font-mono text-[10px] font-bold text-stone-600">
            3.3 / 4 · Strong
          </span>
        </div>
      </div>

      {/* Prompt & Transcribed Answer */}
      <div className="mt-5 rounded-2xl border border-stone-200/80 bg-[#faf8f4] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Sample Prompt — Caching &amp; Invalidation
          </p>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-700">
            Q1 • Easy
          </span>
        </div>
        <p className="text-sm font-bold text-[#18181b]">
          &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;
        </p>
        {!compact && (
          <p className="text-xs text-stone-600 leading-relaxed border-t border-stone-200/70 pt-2.5">
            <strong className="text-stone-800">Sample spoken/typed answer:</strong> &ldquo;Use cache-aside for read-heavy workloads so only requested keys enter Redis and cache misses don&rsquo;t block writes. Prevent thundering herds with per-key request coalescing or jittered TTLs.&rdquo;
          </p>
        )}
        <p className="text-xs text-stone-600 leading-relaxed border-t border-stone-200/70 pt-2">
          <strong className="text-stone-800">Rubric evaluation:</strong> Strong caching trade-off between lazy read-heavy population and write-path overhead; explaining invalidation failure recovery moves this to 4/4.
        </p>
      </div>

      {/* Strengths & Missing Concepts / Improvements */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/50 p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span>Strengths identified</span>
          </div>
          <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
            <li>• Correctly tied cache-aside to lazy population on read-heavy paths.</li>
            <li>• Mentioned TTL jitter and single-flight request coalescing for stampede control.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-200/90 bg-amber-50/50 p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <AlertTriangle size={15} className="text-amber-600 shrink-0" />
            <span>Missing concepts &amp; what to improve</span>
          </div>
          <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
            <li>• State stale-read recovery behavior when write-path invalidation fails.</li>
            <li>• Quantify write-through&rsquo;s synchronous write latency vs strong consistency needs.</li>
          </ul>
        </div>
      </div>

      {/* Weighted 5-Dimension Rubric Breakdown + 5-Section Final Report Structure */}
      <div className="mt-4 rounded-2xl border border-[#e7e3da] bg-[#faf8f4]/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800">
            <BarChart3 size={14} className="text-[#ea580c]" />
            <span>5-Dimension Weighted Rubric</span>
          </span>
          <span className="font-mono text-[10px] font-semibold text-stone-500">
            Beginner 5Q • Intermediate 6Q • Advanced 7Q • Expert 8Q
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {SAMPLE_DIMENSIONS.map((dim) => (
            <div key={dim.label} className="rounded-xl border border-[#e7e3da] bg-white px-3 py-2 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span className="font-semibold text-stone-700 truncate">{dim.label}</span>
                <span className="font-mono font-bold text-[#ea580c] shrink-0">{dim.score}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#f97316]"
                  style={{ width: `${dim.score}%` }}
                />
              </div>
              <p className="font-mono text-[9px] text-stone-400">Weight {dim.weight}</p>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-stone-200/70 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-stone-600 mr-1">Full 5-section report unlocks:</span>
          {REPORT_SECTIONS_PREVIEW.map((sec) => (
            <span
              key={sec.num}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-stone-700"
            >
              <span className="text-[#ea580c] font-bold">{sec.num}</span>
              <span>{sec.title}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-stone-100">
        <p className="text-xs text-stone-500">
          {heroCta.trustCopy}
        </p>
        <TrackedLink
          ctaId={ctaId}
          ctaTopic={topic}
          ctaRole={role}
          to={targetUrl}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition active:scale-95 shrink-0"
        >
          <Mic size={15} />
          <span>{heroCta.label}</span>
          <ArrowRight size={14} />
        </TrackedLink>
      </div>
    </section>
  );
}
