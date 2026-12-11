import React from "react";
import { ArrowRight, MessageSquarePlus, X } from "lucide-react";
import { useFeedback } from "../context/FeedbackContext";

export default function FeedbackInvitationBanner({
  contextKey,
  category = "General feedback",
  entryPoint = "contextual_invitation",
  title = "How was your experience?",
  description = "Share a quick thought with PrepSpaces Voice to help us improve.",
  ctaLabel = "Share Feedback",
  className = "",
  onDismissExtra,
}) {
  const { isInvitationEligible, dismissInvitation, openFeedback } = useFeedback();

  if (!isInvitationEligible(contextKey)) {
    return null;
  }

  const handleDismiss = () => {
    dismissInvitation(contextKey);
    if (typeof onDismissExtra === "function") {
      onDismissExtra();
    }
  };

  return (
    <aside
      aria-label="Contextual feedback invitation"
      className={`relative rounded-2xl border border-[#e7e3da] bg-white/95 px-4 py-3.5 sm:px-5 sm:py-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
    >
      <div className="space-y-1 min-w-0 pr-7 sm:pr-0">
        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
          <MessageSquarePlus size={11} />
          <span>PrepSpaces Voice</span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-[#18181b]">{title}</p>
        <p className="text-xs text-stone-600 leading-relaxed">{description}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => openFeedback({ category, entryPoint })}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2 text-xs font-bold text-white shadow-2xs transition cursor-pointer whitespace-nowrap"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={13} />
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss feedback invitation"
          className="absolute top-2.5 right-2.5 sm:static inline-flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>
    </aside>
  );
}
