import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useFeedback } from "../context/FeedbackContext";

function inferCategoryForPath(pathname = "/") {
  const path = String(pathname || "/").toLowerCase();
  if (path.startsWith("/interview") || path.startsWith("/ai-interview") || path.startsWith("/interviews")) {
    return "AI Interview experience";
  }
  if (
    path.startsWith("/learning") ||
    path.startsWith("/courses") ||
    path.startsWith("/concepts") ||
    path.startsWith("/guides")
  ) {
    return "Courses and learning";
  }
  return "General feedback";
}

/**
 * Single quiet Feedback button. Automatically hides while the compact cookie bar
 * is open or on the public homepage/footer where the Feedback link is already present.
 */
export default function FeedbackFloatingButton() {
  const { pathname } = useLocation();
  const { isOpen, floatingSuppressed, pendingInterviewFeedbackId, openFeedback } = useFeedback();
  const [cookieBannerOpen, setCookieBannerOpen] = useState(
    () => typeof document !== "undefined" && document.body.dataset.cookieBannerOpen === "true"
  );

  useEffect(() => {
    const onBannerVisibility = (e) => {
      setCookieBannerOpen(Boolean(e?.detail?.open));
    };
    window.addEventListener("prepspaces:cookie-banner-visibility", onBannerVisibility);
    return () =>
      window.removeEventListener("prepspaces:cookie-banner-visibility", onBannerVisibility);
  }, []);

  if (isOpen || floatingSuppressed) {
    return null;
  }

  const cleanPath = String(pathname || "/").toLowerCase();
  const isInterviewPath = cleanPath.startsWith("/interview");

  // Keep bottom edge completely uncluttered while cookie bar is open
  if (cookieBannerOpen && !isInterviewPath) {
    return null;
  }

  const hasMobileStickyBar =
    cleanPath.startsWith("/learning") ||
    cleanPath.startsWith("/courses") ||
    cleanPath.startsWith("/concepts") ||
    cleanPath.startsWith("/guides");

  return (
    <button
      type="button"
      onClick={() => {
        if (isInterviewPath && pendingInterviewFeedbackId) {
          openFeedback({
            category: "AI Interview experience",
            entryPoint: "interview_completion_compulsory",
            required: true,
            interviewId: pendingInterviewFeedbackId,
          });
          return;
        }
        openFeedback({
          category: inferCategoryForPath(cleanPath),
          entryPoint: "floating_button",
        });
      }}
      aria-label="Open PrepSpaces feedback form"
      className={`fixed right-4 sm:right-5 z-30 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111111] shadow-[0_2px_10px_rgba(17,17,17,0.06)] hover:border-[#111111] hover:shadow-[0_6px_18px_rgba(17,17,17,0.1)] transition-all cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
        hasMobileStickyBar
          ? "bottom-[4.75rem] md:bottom-4"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-4"
      }`}
    >
      <MessageSquare size={14} className="text-[#555555]" aria-hidden="true" />
      <span>Feedback</span>
    </button>
  );
}
