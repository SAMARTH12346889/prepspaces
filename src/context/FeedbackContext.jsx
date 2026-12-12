import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const FeedbackContext = createContext(null);

const ANNOUNCEMENT_DISMISSED_KEY = "prepspaces_voice_announcement_dismissed_v1";
const PROMPT_DISMISSED_KEY = "prepspaces_voice_prompt_dismissed_v1";
const FEEDBACK_SUBMITTED_KEY = "prepspaces_voice_submitted_at_v1";
export const PENDING_INTERVIEW_FEEDBACK_KEY = "prepspaces_pending_interview_feedback_id";
const COMPLETED_INTERVIEW_FEEDBACK_KEY = "prepspaces_completed_interview_feedback_ids";

const CAMPAIGN_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const PROMPT_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const POST_SUBMIT_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

function readJsonStorage(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJsonStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function isAnnouncementInitiallyDismissed() {
  const data = readJsonStorage(ANNOUNCEMENT_DISMISSED_KEY);
  if (!data?.dismissedAt) return false;
  return Date.now() - Number(data.dismissedAt) < CAMPAIGN_DURATION_MS;
}

function readPendingInterviewFeedbackId() {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(PENDING_INTERVIEW_FEEDBACK_KEY) || null;
  } catch {
    return null;
  }
}

export function FeedbackProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState("General feedback");
  const [entryPoint, setEntryPoint] = useState("floating_button");
  const [isRequired, setIsRequired] = useState(false);
  const [requiredInterviewId, setRequiredInterviewId] = useState(null);
  const [hasSubmittedCurrent, setHasSubmittedCurrent] = useState(false);
  const [pendingInterviewFeedbackId, setPendingInterviewFeedbackId] = useState(() =>
    readPendingInterviewFeedbackId()
  );
  const [floatingSuppressed, setFloatingSuppressed] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(() =>
    isAnnouncementInitiallyDismissed()
  );
  const [promptStateVersion, setPromptStateVersion] = useState(0);

  const syncPendingInterviewFeedback = useCallback(() => {
    setPendingInterviewFeedbackId(readPendingInterviewFeedbackId());
  }, []);

  const openFeedback = useCallback((options = {}) => {
    setDefaultCategory(options.category || "General feedback");
    setEntryPoint(options.entryPoint || "floating_button");
    setIsRequired(Boolean(options.required));
    setRequiredInterviewId(options.interviewId || null);
    setHasSubmittedCurrent(false);
    setPendingInterviewFeedbackId(readPendingInterviewFeedbackId() || (options.required ? options.interviewId || null : null));
    setIsOpen(true);
  }, []);

  const closeFeedback = useCallback(() => {
    setIsOpen(false);
    if (hasSubmittedCurrent) {
      setIsRequired(false);
      setRequiredInterviewId(null);
      setHasSubmittedCurrent(false);
    }
  }, [hasSubmittedCurrent]);

  const dismissAnnouncement = useCallback(() => {
    setAnnouncementDismissed(true);
    writeJsonStorage(ANNOUNCEMENT_DISMISSED_KEY, { dismissedAt: Date.now() });
  }, []);

  const markFeedbackSubmitted = useCallback(() => {
    writeJsonStorage(FEEDBACK_SUBMITTED_KEY, { submittedAt: Date.now() });
    setHasSubmittedCurrent(true);
    setPendingInterviewFeedbackId(null);
    if (typeof window !== "undefined") {
      try {
        const pendingId =
          requiredInterviewId || window.sessionStorage.getItem(PENDING_INTERVIEW_FEEDBACK_KEY);
        if (pendingId) {
          const rawCompleted = window.sessionStorage.getItem(COMPLETED_INTERVIEW_FEEDBACK_KEY);
          const completed = rawCompleted ? JSON.parse(rawCompleted) : [];
          if (Array.isArray(completed) && !completed.includes(pendingId)) {
            completed.push(pendingId);
            window.sessionStorage.setItem(
              COMPLETED_INTERVIEW_FEEDBACK_KEY,
              JSON.stringify(completed.slice(-25))
            );
          }
          window.sessionStorage.removeItem(PENDING_INTERVIEW_FEEDBACK_KEY);
        }
      } catch {
        // Ignore sessionStorage errors
      }
    }
    setPromptStateVersion((v) => v + 1);
  }, [requiredInterviewId]);

  const dismissInvitation = useCallback((contextKey) => {
    if (!contextKey) return;
    const map = readJsonStorage(PROMPT_DISMISSED_KEY) || {};
    map[contextKey] = Date.now();
    writeJsonStorage(PROMPT_DISMISSED_KEY, map);
    setPromptStateVersion((v) => v + 1);
  }, []);

  const isInvitationEligible = useCallback(
    (contextKey) => {
      void promptStateVersion;
      const submitted = readJsonStorage(FEEDBACK_SUBMITTED_KEY);
      if (submitted?.submittedAt && Date.now() - Number(submitted.submittedAt) < POST_SUBMIT_COOLDOWN_MS) {
        return false;
      }
      if (contextKey) {
        const map = readJsonStorage(PROMPT_DISMISSED_KEY) || {};
        const dismissedAt = Number(map[contextKey] || 0);
        if (dismissedAt && Date.now() - dismissedAt < PROMPT_COOLDOWN_MS) {
          return false;
        }
      }
      return true;
    },
    [promptStateVersion]
  );

  const value = useMemo(
    () => ({
      isOpen,
      defaultCategory,
      entryPoint,
      isRequired,
      hasSubmittedCurrent,
      pendingInterviewFeedbackId,
      floatingSuppressed,
      setFloatingSuppressed,
      announcementDismissed,
      openFeedback,
      closeFeedback,
      syncPendingInterviewFeedback,
      dismissAnnouncement,
      markFeedbackSubmitted,
      dismissInvitation,
      isInvitationEligible,
    }),
    [
      isOpen,
      defaultCategory,
      entryPoint,
      isRequired,
      hasSubmittedCurrent,
      pendingInterviewFeedbackId,
      floatingSuppressed,
      announcementDismissed,
      openFeedback,
      closeFeedback,
      syncPendingInterviewFeedback,
      dismissAnnouncement,
      markFeedbackSubmitted,
      dismissInvitation,
      isInvitationEligible,
    ]
  );

  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used within a FeedbackProvider");
  }
  return ctx;
}
