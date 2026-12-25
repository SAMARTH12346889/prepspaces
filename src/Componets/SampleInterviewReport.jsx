import React from "react";
import { ArrowRight, CheckCircle2, Mic, AlertTriangle, Clock, Layers } from "lucide-react";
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
 * Aligned to PrepSpaces System A flat homepage design language.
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
      className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 border-b border-[#E5E5E5] pb-6">
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#555555]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#555555]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]" aria-hidden="true" />
              <span>Sample report</span>
            </span>
            <span className="text-[#D4D4D8]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} className="text-[#6B6B6B]" aria-hidden="true" />
              <span>60s/Q • 30s min lock</span>
            </span>
            <span className="text-[#D4D4D8]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Layers size={12} className="text-[#6B6B6B]" aria-hidden="true" />
              <span>3Q Sprint + Keep Going (5–8 Qs)</span>
            </span>
          </div>

          <h2
            id="sample-report-heading"
            className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight"
          >
            Preview the Feedback You Get After Answering
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed max-w-2xl">
            Sample output from the updated PrepSpaces 0–100 rubric — try Question 1 free before signing in, then unlock your full 5-section report.
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end justify-center rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-5 py-3.5 shrink-0">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#6B6B6B]">
            Sample score
          </span>
          <div className="mt-0.5 flex items-baseline gap-1">
            <span className="font-mono text-3xl font-bold text-[#111111] tracking-tight">82</span>
            <span className="font-mono text-xs font-medium text-[#6B6B6B]">/ 100</span>
          </div>
          <span className="mt-0.5 text-[11px] font-medium text-[#555555]">
            3.3 / 4 · Strong
          </span>
        </div>
      </div>

      {/* Prompt & Transcribed Answer */}
      <div className="mt-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B6B6B]">
            Sample Prompt — Caching &amp; Invalidation
          </p>
          <span className="rounded-md border border-[#E5E5E5] bg-white px-2 py-0.5 text-[11px] font-medium text-[#555555]">
            Q1 · Easy
          </span>
        </div>
        <p className="text-[15px] font-semibold text-[#111111] leading-snug">
          &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;
        </p>
        {!compact && (
          <p className="text-[13px] text-[#555555] leading-relaxed border-t border-[#E5E5E5] pt-3">
            <strong className="font-semibold text-[#111111]">Sample spoken/typed answer:</strong>{" "}
            &ldquo;Use cache-aside for read-heavy workloads so only requested keys enter Redis and cache misses don&rsquo;t block writes. Prevent thundering herds with per-key request coalescing or jittered TTLs.&rdquo;
          </p>
        )}
        <p className="text-[13px] text-[#555555] leading-relaxed border-t border-[#E5E5E5] pt-3">
          <strong className="font-semibold text-[#111111]">Rubric evaluation:</strong>{" "}
          Strong caching trade-off between lazy read-heavy population and write-path overhead; explaining invalidation failure recovery moves this to 4/4.
        </p>
      </div>

      {/* Strengths & Missing Concepts */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Strengths identified</span>
          </div>
          <ul className="space-y-1.5 text-[13px] text-[#555555] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
              <span>Correctly tied cache-aside to lazy population on read-heavy paths.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
              <span>Mentioned TTL jitter and single-flight request coalescing for stampede control.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
            <AlertTriangle size={15} className="text-[#C2410C] shrink-0" aria-hidden="true" />
            <span>Missing concepts &amp; what to improve</span>
          </div>
          <ul className="space-y-1.5 text-[13px] text-[#555555] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
              <span>State stale-read recovery behavior when write-path invalidation fails.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-2 h-1 w-1 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
              <span>Quantify write-through&rsquo;s synchronous write latency vs strong consistency needs.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Weighted 5-Dimension Rubric Breakdown + 5-Section Final Report Structure */}
      <div className="mt-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-[#111111]">
            5-Dimension Weighted Rubric
          </span>
          <span className="text-[11px] font-medium text-[#6B6B6B]">
            Beginner 5Q • Intermediate 6Q • Advanced 7Q • Expert 8Q
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SAMPLE_DIMENSIONS.map((dim) => (
            <div key={dim.label} className="rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-3 space-y-2">
              <div className="flex items-center justify-between gap-1 text-[12px]">
                <span className="font-medium text-[#555555] truncate">{dim.label}</span>
                <span className="font-mono font-bold text-[#111111] shrink-0">{dim.score}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#FF6B2C]"
                  style={{ width: `${dim.score}%` }}
                />
              </div>
              <p className="text-[11px] text-[#6B6B6B]">Weight {dim.weight}</p>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E5E5E5] flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[#555555] mr-1">
            Full 5-section report unlocks:
          </span>
          {REPORT_SECTIONS_PREVIEW.map((sec) => (
            <span
              key={sec.num}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#555555]"
            >
              <span className="font-mono font-semibold text-[#C2410C]">{sec.num}</span>
              <span>{sec.title}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 border-t border-[#E5E5E5]">
        <p className="text-[13px] text-[#6B6B6B]">
          {heroCta.trustCopy}
        </p>
        <TrackedLink
          ctaId={ctaId}
          ctaTopic={topic}
          ctaRole={role}
          to={targetUrl}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#111111] hover:bg-[#27272A] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors shrink-0"
        >
          <Mic size={15} aria-hidden="true" />
          <span>{heroCta.label}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </TrackedLink>
      </div>
    </section>
  );
}
