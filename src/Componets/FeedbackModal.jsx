import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Loader2,
  Send,
  Star,
  X,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { useFeedback } from "../context/FeedbackContext";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_MAX_MESSAGE_LENGTH,
  FEEDBACK_MAX_ONE_THING_LENGTH,
  submitFeedbackToApi,
  validateFeedbackForm,
} from "../services/feedbackService";

const RATING_LABELS = {
  1: "Poor",
  2: "Needs work",
  3: "Okay",
  4: "Good",
  5: "Great",
};

export default function FeedbackModal() {
  const location = useLocation();
  const {
    isOpen,
    defaultCategory,
    entryPoint,
    isRequired,
    closeFeedback,
    markFeedbackSubmitted,
  } = useFeedback();

  const [category, setCategory] = useState(defaultCategory || "General feedback");
  const [rating, setRating] = useState(null);
  const [message, setMessage] = useState("");
  const [oneThingToChange, setOneThingToChange] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const submittingRef = useRef(false);
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const prevDefaultCategoryRef = useRef(null);
  const handleCloseRef = useRef(null);

  // Sync default category on fresh open and clear previous confirmation when re-opening
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      if (prevDefaultCategoryRef.current !== defaultCategory) {
        setCategory(defaultCategory || "General feedback");
        prevDefaultCategoryRef.current = defaultCategory;
      }
      setSubmitError("");
      setFieldErrors({});
      setSubmittedRecord(null);
    } else if (previousFocusRef.current && typeof previousFocusRef.current.focus === "function") {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen, defaultCategory]);

  // Body scroll lock & Escape handler while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submittingRef.current) {
        handleCloseRef.current?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 10);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const canClose = !isSubmitting;

  const handleClose = () => {
    if (!canClose) return;
    if (submittedRecord) {
      setMessage("");
      setOneThingToChange("");
      setRating(null);
      setEmail("");
      setSubmittedRecord(null);
    }
    closeFeedback();
  };
  handleCloseRef.current = handleClose;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setSubmitError("");
    const validation = validateFeedbackForm({
      category,
      rating,
      message,
      oneThingToChange,
      email,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const sourcePage = `${location.pathname || "/"}${location.search || ""}`.slice(0, 200);
      const res = await submitFeedbackToApi({
        category,
        rating,
        message: message.trim(),
        oneThingToChange: oneThingToChange.trim(),
        email: email.trim(),
        sourcePage,
        entryPoint,
        website,
      });

      if (!res.ok) {
        setSubmitError(res.message || "Could not submit your feedback. Please try again.");
        return;
      }

      setSubmittedRecord(res.data);
      markFeedbackSubmitted();
      prevDefaultCategoryRef.current = null;
      setMessage("");
      setOneThingToChange("");
      setRating(null);
      setEmail("");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#111111]/45 p-0 sm:p-4 font-sans ps-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && canClose) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="prepspaces-voice-modal-title"
        tabIndex={-1}
        className="w-full sm:max-w-[540px] max-h-[92dvh] overflow-y-auto rounded-t-xl sm:rounded-xl border border-[#E5E5E5] bg-white text-[#111111] shadow-[0_1px_2px_rgba(17,17,17,0.04),0_24px_64px_-12px_rgba(17,17,17,0.18)] outline-none custom-scrollbar ps-modal-panel"
      >
        {/* Clean System A Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E5E5E5] bg-white px-5 sm:px-6 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555555]">
                {isRequired && !submittedRecord
                  ? "PrepSpaces Voice · Required Before Report"
                  : "PrepSpaces Voice"}
              </span>
            </div>
            <h2
              id="prepspaces-voice-modal-title"
              className="text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-[#111111] leading-tight"
            >
              {isRequired && !submittedRecord
                ? "How was your interview?"
                : "Share your feedback"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close feedback form"
            title="Close"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#555555] hover:border-[#111111] hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {submittedRecord ? (
            <div className="py-5 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF4EE] border border-[#FFD4C0] text-[#FF6B2C]">
                <CheckCircle2 size={24} aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#111111]">
                  Thank you for your feedback
                </h3>
                <p className="text-[14px] text-[#555555] max-w-sm mx-auto leading-relaxed">
                  Your feedback has been received and helps us improve PrepSpaces for every learner.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="ps-btn ps-btn-primary px-6"
                >
                  <span>{isRequired ? "View Interview Report" : "Back to PrepSpaces"}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {isRequired && (
                <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2.5 text-[13px] text-[#555555] leading-relaxed">
                  <strong className="font-semibold text-[#111111]">Interview complete.</strong>{" "}
                  Please share quick feedback on your interview experience to unlock your full AI interview report.
                </div>
              )}

              {/* Honeypot field for basic spam protection */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="prepspaces-feedback-website">Website</label>
                <input
                  id="prepspaces-feedback-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-800"
                >
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* 1. Category (Required) */}
              <div className="space-y-2">
                <label className="block text-[13px] font-semibold text-[#111111]">
                  Feedback category <span className="text-[#C2410C]">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FEEDBACK_CATEGORIES.map((cat) => {
                    const selected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setCategory(cat);
                          if (fieldErrors.category) {
                            setFieldErrors((prev) => ({ ...prev, category: undefined }));
                          }
                        }}
                        className={`min-h-[40px] rounded-lg border px-3 py-2 text-left text-[13px] font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
                          selected
                            ? "border-[#111111] bg-[#FFF4EE] text-[#111111] font-semibold ring-1 ring-[#FF6B2C]/50"
                            : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:border-[#D4D4D8] hover:bg-white hover:text-[#111111]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.category && (
                  <p className="text-[12px] font-medium text-red-600">{fieldErrors.category}</p>
                )}
              </div>

              {/* 2. Optional 1-5 Rating */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#111111]">
                    Experience rating{" "}
                    <span className="font-normal text-[#6B6B6B]">(optional)</span>
                  </span>
                  {rating ? (
                    <span className="text-[12px] font-semibold text-[#C2410C] tabular-nums">
                      {rating}/5 · {RATING_LABELS[rating]}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = rating !== null && starVal <= rating;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setRating((prev) => (prev === starVal ? null : starVal))}
                        aria-label={`Rate ${starVal} out of 5`}
                        aria-pressed={rating === starVal}
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
                          active
                            ? "border-[#111111] bg-[#FFF4EE] text-[#FF6B2C]"
                            : "border-[#E5E5E5] bg-[#FAFAFA] text-[#6B6B6B] hover:border-[#D4D4D8] hover:bg-white hover:text-[#111111]"
                        }`}
                      >
                        <Star
                          size={17}
                          className={active ? "fill-[#FF6B2C] text-[#FF6B2C]" : ""}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Required Feedback Message */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="prepspaces-feedback-message"
                    className="block text-[13px] font-semibold text-[#111111]"
                  >
                    Your feedback <span className="text-[#C2410C]">*</span>
                  </label>
                  <span className="text-[12px] text-[#6B6B6B] tabular-nums">
                    {message.length}/{FEEDBACK_MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="prepspaces-feedback-message"
                  rows={3}
                  maxLength={FEEDBACK_MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) {
                      setFieldErrors((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  placeholder="Tell us what worked well, what felt confusing, or what slowed you down..."
                  className="w-full rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#6B6B6B] focus:border-[#111111] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]/25 transition-colors resize-y"
                  required
                />
                {fieldErrors.message && (
                  <p className="text-[12px] font-medium text-red-600">{fieldErrors.message}</p>
                )}
              </div>

              {/* 4. Optional Special Question */}
              <div className="space-y-1.5">
                <label
                  htmlFor="prepspaces-feedback-one-thing"
                  className="block text-[13px] font-semibold text-[#111111]"
                >
                  If you could change one thing, what would it be?{" "}
                  <span className="font-normal text-[#6B6B6B]">(optional)</span>
                </label>
                <input
                  id="prepspaces-feedback-one-thing"
                  type="text"
                  maxLength={FEEDBACK_MAX_ONE_THING_LENGTH}
                  value={oneThingToChange}
                  onChange={(e) => {
                    setOneThingToChange(e.target.value);
                    if (fieldErrors.oneThingToChange) {
                      setFieldErrors((prev) => ({ ...prev, oneThingToChange: undefined }));
                    }
                  }}
                  placeholder="One specific improvement you wish existed..."
                  className="ps-input w-full bg-[#FAFAFA] focus:bg-white placeholder:text-[#6B6B6B] text-[14px]"
                />
                {fieldErrors.oneThingToChange && (
                  <p className="text-[12px] font-medium text-red-600">
                    {fieldErrors.oneThingToChange}
                  </p>
                )}
              </div>

              {/* 5. Optional Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="prepspaces-feedback-email"
                  className="block text-[13px] font-semibold text-[#111111]"
                >
                  Email address{" "}
                  <span className="font-normal text-[#6B6B6B]">(optional)</span>
                </label>
                <input
                  id="prepspaces-feedback-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@example.com (only if you're okay with a reply)"
                  className="ps-input w-full bg-[#FAFAFA] focus:bg-white placeholder:text-[#6B6B6B] text-[14px]"
                />
                {fieldErrors.email && (
                  <p className="text-[12px] font-medium text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              {/* Footer Actions */}
              <div className="space-y-3 border-t border-[#E5E5E5] pt-4">
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="ps-btn ps-btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} aria-hidden="true" />
                        <span>Submit feedback</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[12px] text-[#6B6B6B]">
                  {isRequired
                    ? "Required to view your interview report. Sent directly to the PrepSpaces team."
                    : "No account required. Sent directly to the PrepSpaces team."}
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
