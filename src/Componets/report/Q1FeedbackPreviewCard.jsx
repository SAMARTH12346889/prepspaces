import React, { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Lock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Target,
  Lightbulb,
  BookOpen,
  UserCheck,
  Award,
} from "lucide-react";

const FIVE_SECTION_VALUE = [
  {
    num: "01",
    title: "Overall Performance",
    desc: "Weighted rubric score out of 100, skill breakdown, and personalized executive summary.",
  },
  {
    num: "02",
    title: "Question Analysis",
    desc: "Answer-by-answer reasoning, missing concepts, reference answers, and why they score higher.",
  },
  {
    num: "03",
    title: "Skill Gap Analysis",
    desc: "Strong concepts, partially understood ideas, and priority knowledge gaps tied to your answers.",
  },
  {
    num: "04",
    title: "Answer Improvement Studio",
    desc: "Interactive AI answer rewrites, side-by-side comparison, and scored practice retries.",
  },
  {
    num: "05",
    title: "Personal Improvement Plan",
    desc: "Prioritized PrepSpaces courses, lessons, and exercises mapped directly to your gaps.",
  },
];

function getRatingBadgeStyle(rating04, isEcho) {
  if (isEcho || rating04 === 0) {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (rating04 >= 3) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (rating04 === 2) {
    return "bg-[#FFF4EE] text-[#9A3412] border-[#FFD4C0]";
  }
  return "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]";
}

export default function Q1FeedbackPreviewCard({
  previewData,
  courseTitle = "Mock Interview",
  isAuthenticated = false,
  totalQuestions = 7,
  onContinueToNext,
  onSignIn,
  onRegister,
}) {
  const [showReferencePreview, setShowReferencePreview] = useState(false);

  if (!previewData) return null;

  const evalObj = previewData.evaluation || {};
  const rawRating =
    typeof evalObj.rating_0_4 === "number"
      ? evalObj.rating_0_4
      : typeof evalObj.rating04 === "number"
        ? evalObj.rating04
        : 0;
  const rating04 = Math.max(0, Math.min(4, Math.round(rawRating)));
  const score100 =
    typeof evalObj.score_100 === "number"
      ? Math.max(0, Math.min(100, Math.round(evalObj.score_100)))
      : Math.round((rating04 / 4) * 100);
  const ratingLabel = evalObj.rating_label || evalObj.ratingLabel || (rating04 === 0 ? "No Valid Answer" : "Evaluated");
  const isEcho = Boolean(evalObj.is_question_echo || evalObj.isQuestionEcho);
  const answerStatus = evalObj.answer_status || (isEcho ? "question_echo" : "evaluated");

  const reasoning =
    evalObj.evaluation_reasoning ||
    evalObj.feedback ||
    evalObj.summary ||
    "Your Question 1 response has been saved and evaluated against the PrepSpaces interview rubric.";
  const strengths = Array.isArray(evalObj.strengths) ? evalObj.strengths.filter(Boolean) : [];
  const missingConcepts = Array.isArray(evalObj.missing_concepts)
    ? evalObj.missing_concepts.filter(Boolean)
    : [];
  const tips = Array.isArray(evalObj.improvement_suggestions)
    ? evalObj.improvement_suggestions.filter(Boolean)
    : Array.isArray(evalObj.improvements)
      ? evalObj.improvements.filter(Boolean)
      : [];
  const referenceAnswer = evalObj.reference_answer || evalObj.ideal_answer || "";
  const candidateAnswer = (previewData.candidateAnswer || "").trim();

  return (
    <div
      data-testid="q1-feedback-preview"
      className="min-h-screen bg-[#FAFAFA] text-[#111111] px-4 sm:px-6 py-8 sm:py-12"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Distinction Banner: Progressive Feedback Preview vs Final Complete Report */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-white px-5 py-4 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF4EE] border border-[#FFD4C0] text-[#C2410C]">
              <Sparkles size={18} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C] bg-[#FFF4EE] border border-[#FFD4C0] px-2 py-0.5 rounded-full">
                  Progressive Q1 Feedback Preview
                </span>
                <span className="text-xs text-[#6B6B6B] font-medium">
                  Question 1 of {totalQuestions} • {courseTitle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#555555] mt-1">
                This is an early preview for Question 1 only — your complete 5-section AI Interview Report unlocks after finishing all {totalQuestions} questions.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              data-testid="q1-preview-rating"
              className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold ${getRatingBadgeStyle(rating04, isEcho)}`}
            >
              {rating04}/4 ({score100}/100)
            </span>
          </div>
        </div>

        {/* Question-Echo Warning Banner (when candidate repeated the question) */}
        {isEcho && (
          <div
            data-testid="q1-echo-warning"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 flex items-start gap-3"
          >
            <AlertTriangle size={20} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-red-900">
                Question Repetition Detected (Scored 0/4)
              </h3>
              <p className="text-xs sm:text-sm text-red-800 mt-1 leading-relaxed">
                Your submission repeated or paraphrased the interview question instead of explaining the answer. The PrepSpaces rubric requires original reasoning and technical explanation to award points.
              </p>
            </div>
          </div>
        )}

        {/* Main Question 1 Preview Card */}
        <div className="rounded-xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.03)] overflow-hidden">
          <div className="border-b border-[#E5E5E5] bg-[#FAFAFA] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B6B]">
                Question 1 Evaluated • {ratingLabel}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-[#111111] mt-1 leading-snug">
                {previewData.questionText}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <div className="text-2xl font-extrabold text-[#111111]">
                {rating04}
                <span className="text-sm font-semibold text-[#6B6B6B]">/4</span>
              </div>
              <div className="text-xs font-semibold text-[#C2410C]">
                {score100}/100 rubric score
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Candidate's Submitted Answer */}
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                  Your Recorded Q1 Answer
                </span>
                <span className="text-[11px] font-semibold text-[#6B6B6B] capitalize">
                  Status: {String(answerStatus).replace(/_/g, " ")}
                </span>
              </div>
              <p
                data-testid="q1-preview-answer"
                className="text-sm text-[#111111] whitespace-pre-wrap leading-relaxed"
              >
                {candidateAnswer || "No response captured for Question 1."}
              </p>
            </div>

            {/* Evaluation Reasoning */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#555555] mb-1.5 flex items-center gap-1.5">
                <Target size={14} className="text-[#C2410C]" />
                Evaluation Reasoning
              </h3>
              <p className="text-sm text-[#111111] leading-relaxed">{reasoning}</p>
            </div>

            {/* Strengths & Missing Concepts / Improvements Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  What You Did Well
                </h4>
                {strengths.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-[#111111]">
                    {strengths.slice(0, 3).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#555555]">
                    No substantive strengths were detected yet — expand your explanation directly around the core concept.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[#FFD4C0] bg-[#FFF4EE] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#C2410C] mb-2 flex items-center gap-1.5">
                  <Lightbulb size={14} />
                  Key Areas To Strengthen
                </h4>
                {missingConcepts.length > 0 || tips.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-[#111111]">
                    {missingConcepts.slice(0, 2).map((concept, idx) => (
                      <li key={`m-${idx}`} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shrink-0" />
                        <span>
                          <strong className="font-semibold text-[#111111]">Missing concept:</strong> {concept}
                        </span>
                      </li>
                    ))}
                    {tips.slice(0, 2).map((tip, idx) => (
                      <li key={`t-${idx}`} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C2410C] shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#555555]">
                    Continue adding concrete architecture details, edge cases, and measurable trade-offs.
                  </p>
                )}
              </div>
            </div>

            {/* Expandable Reference Answer Teaser */}
            {referenceAnswer && (
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowReferencePreview((prev) => !prev)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#555555] hover:bg-[#F4F4F5]/70 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen size={14} className="text-[#C2410C]" />
                    Reference Answer Preview (Stronger Benchmark)
                  </span>
                  {showReferencePreview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {showReferencePreview && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#E5E5E5] text-sm text-[#111111] whitespace-pre-wrap leading-relaxed">
                    {referenceAnswer}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Auth Gate & Complete 5-Section Value Proposition */}
        <div className="rounded-xl border border-[#111111] bg-[#111111] text-white p-5 sm:p-7 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/40 text-[#FF6B2C] text-xs font-bold uppercase tracking-wider">
                {isAuthenticated ? <UserCheck size={14} /> : <Lock size={14} />}
                {isAuthenticated
                  ? "Question 1 Saved to Your Account"
                  : "Sign In to Continue & Unlock Full 5-Section Report"}
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {isAuthenticated
                  ? `Ready to continue with Question 2 of ${totalQuestions}`
                  : "Preserve your Question 1 progress and continue the interview"}
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {isAuthenticated
                  ? "Your Question 1 answer and rubric evaluation are persisted. Finish Questions 2 through " +
                    totalQuestions +
                    " (including live follow-ups) to generate your complete 5-section report."
                  : "Sign in or create an account now. Your Question 1 response and evaluation will migrate automatically into your private interview record so you resume right at Question 2 without starting over."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 min-w-[230px]">
              {isAuthenticated ? (
                <button
                  type="button"
                  data-testid="q1-preview-continue-btn"
                  onClick={onContinueToNext}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-bold px-5 py-3 text-sm transition shadow-[0_1px_2px_rgba(17,17,17,0.03)] cursor-pointer active:scale-[0.99]"
                >
                  <span>Continue to Question 2</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-testid="q1-preview-signin-btn"
                    onClick={onSignIn}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-bold px-5 py-3 text-sm transition shadow-[0_1px_2px_rgba(17,17,17,0.03)] cursor-pointer active:scale-[0.99]"
                  >
                    <span>Sign In to Continue</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    data-testid="q1-preview-register-btn"
                    onClick={onRegister}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#262626]/80 hover:bg-white/15 text-white font-semibold px-5 py-2.5 text-sm transition cursor-pointer"
                  >
                    <span>Create Account</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 5 Approved Report Sections Overview */}
          <div className="mt-6 pt-5 border-t border-white/15">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF6B2C] mb-3">
              <Award size={14} />
              What unlocks in your complete AI Interview Report after finishing the interview:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {FIVE_SECTION_VALUE.map((sec) => (
                <div
                  key={sec.num}
                  className="rounded-xl bg-[#262626]/70 border border-white/10 p-3"
                >
                  <div className="text-[11px] font-extrabold text-[#FF6B2C]">{sec.num}</div>
                  <div className="text-xs font-bold text-white mt-0.5">{sec.title}</div>
                  <p className="text-[11px] text-neutral-300 mt-1 leading-snug">{sec.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
