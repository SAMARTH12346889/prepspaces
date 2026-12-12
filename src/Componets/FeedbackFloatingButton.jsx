import React from "react";
import { useLocation } from "react-router-dom";
import { MessageSquarePlus } from "lucide-react";
import { useFeedback } from "../context/FeedbackContext";

function inferCategoryForPath(pathname = "/") {
  const path = String(pathname || "/").toLowerCase();
  if (path.startsWith("/interview") || path.startsWith("/ai-interview")) {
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

export default function FeedbackFloatingButton() {
  const { pathname } = useLocation();
  const { isOpen, floatingSuppressed, pendingInterviewFeedbackId, openFeedback } = useFeedback();

  if (isOpen || floatingSuppressed) {
    return null;
  }

  const cleanPath = String(pathname || "/").toLowerCase();
  const hasMobileStickyBar =
    cleanPath.startsWith("/learning") ||
    cleanPath.startsWith("/courses") ||
    cleanPath.startsWith("/concepts") ||
    cleanPath.startsWith("/guides");

  return (
    <button
      type="button"
      onClick={() => {
        if (cleanPath.startsWith("/interview") && pendingInterviewFeedbackId) {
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
      className={`fixed right-4 sm:right-6 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-stone-800 bg-[#18181b]/95 px-3.5 py-2 text-xs font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)] transition-all hover:border-[#f97316] hover:bg-[#18181b] active:scale-95 cursor-pointer touch-manipulation select-none ${
        hasMobileStickyBar
          ? "bottom-[4.75rem] md:bottom-6"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-5"
      }`}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f97316] text-white">
        <MessageSquarePlus size={13} />
      </span>
      <span>Feedback</span>
    </button>
  );
}
