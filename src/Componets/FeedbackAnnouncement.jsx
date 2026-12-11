import React from "react";
import { ArrowRight, MessageSquarePlus, X } from "lucide-react";
import { useFeedback } from "../context/FeedbackContext";

export default function FeedbackAnnouncement() {
  const { announcementDismissed, dismissAnnouncement, openFeedback } = useFeedback();

  if (announcementDismissed) {
    return null;
  }

  return (
    <section
      aria-label="PrepSpaces Voice announcement"
      className="relative rounded-2xl border border-orange-200/90 bg-white/95 px-4 py-4 sm:px-6 sm:py-5 shadow-2xs"
    >
      <button
        type="button"
        onClick={dismissAnnouncement}
        aria-label="Dismiss PrepSpaces Voice announcement"
        className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition cursor-pointer"
      >
        <X size={16} />
      </button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pr-8 md:pr-10">
        <div className="space-y-1.5 min-w-0 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
            <MessageSquarePlus size={11} />
            <span>PrepSpaces Voice</span>
          </div>

          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#18181b]">
            Help us make PrepSpaces better.
          </h2>

          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            We&apos;re continuously improving PrepSpaces to make learning and interview preparation better for every student.
            Have an idea, suggestion, or something we should fix? We&apos;d genuinely love to hear from you.
          </p>

          <p className="text-[11px] font-medium text-stone-500">
            Your voice matters. Every suggestion helps us improve.
          </p>
        </div>

        <div className="shrink-0 flex items-center">
          <button
            type="button"
            onClick={() =>
              openFeedback({
                category: "General feedback",
                entryPoint: "homepage_announcement",
              })
            }
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus size={15} />
            <span>Share Your Feedback</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
