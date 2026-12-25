import React from "react";
import { ArrowRight, X } from "lucide-react";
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
      className={`relative rounded-xl border border-[#E5E5E5] bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_1px_2px_rgba(17,17,17,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
    >
      <div className="space-y-1 min-w-0 pr-8 sm:pr-0">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C2410C]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
          <span>PrepSpaces Voice</span>
        </div>
        <p className="text-[15px] font-bold tracking-[-0.015em] text-[#111111]">{title}</p>
        <p className="text-[13px] text-[#555555] leading-relaxed">{description}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => openFeedback({ category, entryPoint })}
          className="ps-btn ps-btn-primary ps-btn-sm whitespace-nowrap"
        >
          <span>{ctaLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss feedback invitation"
          title="Dismiss"
          className="absolute top-3 right-3 sm:static inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#555555] hover:border-[#111111] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] transition-colors cursor-pointer"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
