import React from "react";
import { ArrowRight, CheckCircle2, Mic, Sparkles, AlertTriangle } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { getHeroCtaVariant } from "../services/ctaVariantService";
import { buildInterviewUrl } from "../utils/interviewParams";

/**
 * SampleInterviewReport
 * Displays a clearly labeled example of PrepSpaces 1-10 rubric output
 * (Score, Strengths, What to improve, Expected answer comparison).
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
      className="rounded-3xl border border-[#e7e3da] bg-white p-5 sm:p-8 shadow-[0_8px_28px_rgba(0,0,0,0.03)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200/80 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
            <Sparkles size={12} />
            <span>Sample report</span>
          </span>
          <h2 id="sample-report-heading" className="mt-2 text-lg sm:text-2xl font-extrabold text-[#18181b] tracking-tight">
            Preview the Feedback You Get After Answering
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-stone-600">
            Sample output for a caching system design prompt — try Question 1 free without logging in to see your own score.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-orange-200 bg-orange-50/70 px-5 py-3 shrink-0 self-start sm:self-auto">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Sample score
          </span>
          <div className="mt-0.5 flex items-baseline gap-1">
            <span className="font-mono text-2xl sm:text-3xl font-black text-[#ea580c]">8.0</span>
            <span className="font-mono text-xs font-bold text-stone-400">/ 10</span>
          </div>
        </div>
      </div>

      {/* Prompt & Transcribed Answer */}
      <div className="mt-5 rounded-2xl border border-stone-200/80 bg-[#faf8f4] p-4 space-y-2.5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
          Sample Prompt — Caching &amp; Invalidation
        </p>
        <p className="text-sm font-bold text-[#18181b]">
          &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;
        </p>
        {!compact && (
          <p className="text-xs text-stone-600 leading-relaxed border-t border-stone-200/70 pt-2.5">
            <strong className="text-stone-800">Sample spoken/typed answer:</strong> &ldquo;Use cache-aside for read-heavy workloads so only requested keys enter Redis and cache misses don&rsquo;t block writes. Prevent thundering herds with per-key request coalescing or jittered TTLs.&rdquo;
          </p>
        )}
      </div>

      {/* Strengths & What to Improve */}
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
            <span>What to improve</span>
          </div>
          <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
            <li>• State stale-read behavior after writes when cache invalidation fails.</li>
            <li>• Mention write-through&rsquo;s extra write latency vs consistency guarantee.</li>
          </ul>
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
