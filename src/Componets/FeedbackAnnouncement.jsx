import React from "react";
import { ArrowRight, CheckCircle2, MessageSquarePlus, Sparkles, X } from "lucide-react";
import { useFeedback } from "../context/FeedbackContext";

export default function FeedbackAnnouncement() {
  const { announcementDismissed, dismissAnnouncement, openFeedback } = useFeedback();

  if (announcementDismissed) {
    return null;
  }

  return (
    <section
      aria-label="PrepSpaces Voice announcement"
      className="relative overflow-hidden rounded-3xl border border-neutral-200/90 bg-white p-5 sm:p-7 lg:p-8 shadow-[0_8px_30px_rgba(17,17,17,0.04)] transition-shadow duration-200 hover:shadow-[0_12px_36px_rgba(17,17,17,0.07)]"
    >
      {/* Subtle orange corner ambient detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#FF6B2C]/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF6B2C] via-[#FF6B2C]/70 to-transparent"
      />

      {/* Dismiss (X) button */}
      <button
        type="button"
        onClick={dismissAnnouncement}
        aria-label="Dismiss PrepSpaces Voice announcement"
        title="Dismiss"
        className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200/80 bg-white/90 text-neutral-500 hover:border-neutral-300 hover:bg-neutral-100 hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] transition cursor-pointer"
      >
        <X size={16} aria-hidden="true" />
      </button>

      <div className="relative grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 lg:gap-8 items-center pr-8 sm:pr-10 lg:pr-12">
        {/* Left: Editorial copy & primary CTA */}
        <div className="space-y-4 min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6B2C]/25 bg-[#FF6B2C]/[0.07] px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]" aria-hidden="true" />
            <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF6B2C]">
              PREPSPACES VOICE · YOUR OPINION MATTERS
            </span>
          </div>

          <div className="space-y-2.5 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111111] leading-snug">
              Help Shape the Future of PrepSpaces.
            </h2>

            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              We&apos;re continuously improving PrepSpaces to make learning and interview
              preparation better for everyone. Your ideas, suggestions and feedback help us
              understand what we&apos;re doing right and what we can improve.
            </p>

            <p className="text-xs sm:text-sm font-medium text-neutral-700 leading-relaxed">
              Every piece of feedback matters. Let&apos;s build a better learning experience
              together.
            </p>
          </div>

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() =>
                openFeedback({
                  category: "General feedback",
                  entryPoint: "homepage_announcement",
                })
              }
              className="group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#e85a1f] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(255,107,44,0.26)] hover:shadow-[0_8px_22px_rgba(255,107,44,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] focus-visible:ring-offset-2 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <MessageSquarePlus size={16} aria-hidden="true" />
              <span>Share Your Feedback</span>
              <ArrowRight
                size={15}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>

            <p className="text-[11px] sm:text-xs font-medium text-neutral-500 leading-snug">
              Your voice matters. Every suggestion brings PrepSpaces one step forward.
            </p>
          </div>
        </div>

        {/* Right: Minimal visual storytelling — "Your Feedback -> Better PrepSpaces" */}
        <div
          aria-hidden="true"
          className="rounded-2xl border border-neutral-800 bg-[#111111] p-4 sm:p-5 text-white shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-white/10">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#FF6B2C]">
              Your Feedback → Better PrepSpaces
            </span>
          </div>

          <div className="space-y-2.5">
            {/* Step 1: Student shares an idea */}
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF6B2C] text-white">
                <MessageSquarePlus size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white leading-tight">You Share an Idea</p>
                <p className="text-[11px] text-neutral-400 leading-tight mt-0.5">
                  Thoughts, friction, or wishes
                </p>
              </div>
            </div>

            {/* Connector */}
            <div className="flex items-center gap-2 pl-4">
              <div className="h-3.5 w-px bg-gradient-to-b from-[#FF6B2C] to-[#FF6B2C]/30" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                Reviewed by our team
              </span>
            </div>

            {/* Step 2: Platform improves */}
            <div className="flex items-center gap-3 rounded-xl border border-[#FF6B2C]/30 bg-[#FF6B2C]/[0.1] px-3 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#111111]">
                <Sparkles size={15} className="text-[#FF6B2C]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight">Better PrepSpaces</p>
                <p className="text-[11px] text-neutral-300 leading-tight mt-0.5">
                  Sharper courses &amp; mock interviews
                </p>
              </div>
              <CheckCircle2 size={15} className="shrink-0 text-[#FF6B2C]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
