import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Send,
  Star,
  X,
  AlertCircle,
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
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 font-sans"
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
        className="w-full sm:max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#e7e3da] bg-[#ffffff] text-[#18181b] shadow-2xl outline-none custom-scrollbar"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e7e3da] bg-[#18181b] px-4 sm:px-5 py-3.5 sm:py-4 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f97316] text-white shadow-xs">
              <MessageSquarePlus size={18} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f97316]">
                {isRequired && !submittedRecord
                  ? "PrepSpaces Voice • Required Before Report"
                  : "PrepSpaces Voice"}
              </span>
              <h2
                id="prepspaces-voice-modal-title"
                className="text-base sm:text-lg font-extrabold tracking-tight text-white truncate"
              >
                {isRequired && !submittedRecord
                  ? "How Was Your Interview?"
                  : "Share Your Feedback"}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close feedback form"
            title="Close"
            className="inline-flex h-11 w-11 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/90 hover:border-[#f97316] hover:bg-[#f97316] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#18181b] active:scale-95 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {submittedRecord ? (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                <CheckCircle2 size={28} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-[#18181b]">
                  Thank you for your feedback!
                </h3>
                <p className="text-sm font-semibold text-[#ea580c]">
                  Your voice matters to us.
                </p>
                <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                  Your feedback has been received and will help us make PrepSpaces better.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition cursor-pointer"
                >
                  {isRequired ? "View Interview Report" : "Back to PrepSpaces"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {isRequired && (
                <div className="rounded-2xl border border-orange-200 bg-orange-50/70 px-4 py-3 text-xs sm:text-sm text-stone-700 leading-relaxed">
                  <span className="font-bold text-[#18181b]">Interview complete!</span> Please
                  share quick feedback on your interview experience to unlock your full AI
                  interview report.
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
                  className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800"
                >
                  <AlertCircle size={17} className="shrink-0 mt-0.5 text-rose-600" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* 1. Category (Required) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Feedback Category <span className="text-[#ea580c]">*</span>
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
                        className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                          selected
                            ? "border-[#f97316] bg-orange-50 text-[#ea580c] shadow-2xs"
                            : "border-[#e7e3da] bg-[#faf8f4] text-stone-700 hover:border-orange-300 hover:bg-white"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.category && (
                  <p className="text-xs font-medium text-rose-600">{fieldErrors.category}</p>
                )}
              </div>

              {/* 2. Optional 1-5 Rating */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Experience Rating <span className="font-normal text-stone-400">(Optional)</span>
                  </span>
                  {rating ? (
                    <span className="text-xs font-bold text-[#ea580c]">
                      {rating}/5 — {RATING_LABELS[rating]}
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
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border transition cursor-pointer ${
                          active
                            ? "border-[#f97316] bg-orange-50 text-[#f97316]"
                            : "border-[#e7e3da] bg-[#faf8f4] text-stone-400 hover:border-orange-300 hover:text-[#ea580c]"
                        }`}
                      >
                        <Star
                          size={18}
                          className={active ? "fill-[#f97316] text-[#f97316]" : ""}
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
                    className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                  >
                    Your Feedback <span className="text-[#ea580c]">*</span>
                  </label>
                  <span className="font-mono text-[11px] text-stone-400">
                    {message.length}/{FEEDBACK_MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="prepspaces-feedback-message"
                  rows={4}
                  maxLength={FEEDBACK_MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) {
                      setFieldErrors((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  placeholder="Tell us what's working, what feels confusing, or what made you hesitate..."
                  className="w-full rounded-2xl border border-[#e7e3da] bg-[#faf8f4] px-3.5 py-2.5 text-sm text-[#18181b] placeholder:text-stone-400 focus:border-[#f97316] focus:bg-white focus:outline-none transition resize-y"
                  required
                />
                {fieldErrors.message && (
                  <p className="text-xs font-medium text-rose-600">{fieldErrors.message}</p>
                )}
              </div>

              {/* 4. Optional Special Question */}
              <div className="space-y-1.5">
                <label
                  htmlFor="prepspaces-feedback-one-thing"
                  className="block text-xs font-bold text-stone-700"
                >
                  If you could change just ONE thing about PrepSpaces, what would it be?{" "}
                  <span className="font-normal text-stone-400">(Optional)</span>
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
                  className="w-full min-h-[44px] rounded-xl border border-[#e7e3da] bg-[#faf8f4] px-3.5 py-2 text-sm text-[#18181b] placeholder:text-stone-400 focus:border-[#f97316] focus:bg-white focus:outline-none transition"
                />
                {fieldErrors.oneThingToChange && (
                  <p className="text-xs font-medium text-rose-600">
                    {fieldErrors.oneThingToChange}
                  </p>
                )}
              </div>

              {/* 5. Optional Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="prepspaces-feedback-email"
                  className="block text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Email Address <span className="font-normal text-stone-400">(Optional)</span>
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
                  className="w-full min-h-[44px] rounded-xl border border-[#e7e3da] bg-[#faf8f4] px-3.5 py-2 text-sm text-[#18181b] placeholder:text-stone-400 focus:border-[#f97316] focus:bg-white focus:outline-none transition"
                />
                {fieldErrors.email && (
                  <p className="text-xs font-medium text-rose-600">{fieldErrors.email}</p>
                )}
              </div>

              {/* Submit Footer */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#e7e3da] pt-4">
                <p className="text-[11px] text-stone-500">
                  {isRequired
                    ? "Required to view your interview report. Sent directly to the PrepSpaces team."
                    : "No account required. Sent directly to the PrepSpaces team."}
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>Submit Feedback</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
