import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  RotateCcw,
  LogOut,
  Loader2,
  FileWarning,
  Printer,
} from "lucide-react";
import SectionOverallPerformance from "./SectionOverallPerformance";
import SectionQuestionAnalysis from "./SectionQuestionAnalysis";
import SectionSkillGapAnalysis from "./SectionSkillGapAnalysis";
import SectionImprovementStudio from "./SectionImprovementStudio";
import SectionPersonalPlan from "./SectionPersonalPlan";
import { formatReportDate } from "./reportFormatters";

const SECTION_LINKS = [
  { id: "section-01-overview", label: "01 Overview" },
  { id: "section-02-questions", label: "02 Questions" },
  { id: "section-03-skill-gaps", label: "03 Skill Gaps" },
  { id: "section-04-studio", label: "04 Studio" },
  { id: "section-05-plan", label: "05 Action Plan" },
];

export default function InterviewReportShell({
  report,
  studio = { rewrites: {}, retries: {} },
  pastReports = [],
  loading = false,
  error = null,
  isAuthenticated = false,
  onSelectPastReport,
  onRetrySynthesis,
  isRetryingSynthesis = false,
  retryError = null,
  onRequestRewrite,
  onSubmitPractice,
  onStartNewInterview,
  onBack,
  onLogout,
}) {
  const [focusedQuestion, setFocusedQuestion] = useState(null);
  const [studioQuestionId, setStudioQuestionId] = useState(null);

  const questions = Array.isArray(report?.answer_evaluations)
    ? report.answer_evaluations
    : Array.isArray(report?.questions)
    ? report.questions
    : [];

  const scrollToElement = (elId) => {
    const el = document.getElementById(elId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleJumpToQuestion = (qId) => {
    if (qId) {
      setFocusedQuestion({ id: qId, seq: Date.now() });
      setTimeout(() => scrollToElement(`question-card-${qId}`), 60);
    } else {
      scrollToElement("section-02-questions");
    }
  };

  const handleSelectForStudio = (qId) => {
    if (qId) {
      setStudioQuestionId(qId);
      setTimeout(() => scrollToElement("section-04-studio"), 60);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-sans ps-page-enter">
      {/* Top PrepSpaces Report Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5E5E5] ps-header-surface">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 min-h-[36px] rounded-lg bg-white border border-[#E5E5E5] hover:border-[#111111] text-[13px] font-medium text-[#111111] cursor-pointer transition-colors shrink-0 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-md bg-[#111111] flex items-center justify-center text-[#FF6B2C] text-xs font-extrabold shrink-0">
                P
              </div>
              <div className="min-w-0">
                <span className="font-semibold text-sm sm:text-base text-[#111111] block truncate">
                  <span className="sm:hidden">Report</span>
                  <span className="hidden sm:inline">PrepSpaces Interview Report</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {pastReports.length > 1 && report?.interview_id && (
              <label className="hidden md:flex items-center gap-2">
                <span className="sr-only">Switch past interview report</span>
                <select
                  aria-label="Switch past interview report"
                  value={report.interview_id}
                  onChange={(e) => onSelectPastReport?.(e.target.value)}
                  className="min-h-[36px] max-w-[210px] rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] px-2.5 text-xs font-medium text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                >
                  {pastReports.map((pr) => (
                    <option key={pr.interview_id} value={pr.interview_id}>
                      {pr.overall_score}/100 · {pr.course_title} ({formatReportDate(pr.interview_date)})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button
              type="button"
              onClick={() => window.print?.()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg bg-white border border-[#E5E5E5] hover:border-[#111111] text-[13px] font-medium text-[#111111] cursor-pointer transition-colors shrink-0 whitespace-nowrap"
              title="Print or Save PDF"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onStartNewInterview}
              className="ps-btn ps-btn-primary ps-btn-sm shrink-0 whitespace-nowrap px-3 sm:px-3.5"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">New Interview</span>
              <span className="sm:hidden">New</span>
            </button>

            {isAuthenticated && typeof onLogout === "function" && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 min-h-[36px] rounded-lg bg-white border border-[#E5E5E5] hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-[13px] font-medium text-[#555555] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>

        {/* Sticky 5-Section Navigation Bar */}
        {report && !loading && !error && (
          <nav
            aria-label="Interview report sections"
            className="border-t border-[#E5E5E5] bg-[#FAFAFA]"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5">
              {SECTION_LINKS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToElement(sec.id);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-md text-[12px] font-medium text-[#555555] hover:text-[#111111] hover:bg-white border border-transparent hover:border-[#E5E5E5] transition-colors"
                >
                  {sec.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {loading ? (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-12 flex flex-col items-center justify-center text-center gap-3">
            <Loader2 className="w-7 h-7 text-[#FF6B2C] animate-spin" aria-hidden="true" />
            <h1 className="text-[18px] font-bold text-[#111111]">Loading your saved interview report</h1>
            <p className="text-[14px] text-[#555555] max-w-md leading-relaxed">
              Retrieving persisted scores, question-by-question evaluations, skill gaps, and your personalized study plan...
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-8 sm:p-10 text-center space-y-4 max-w-2xl mx-auto">
            <div className="w-11 h-11 rounded-lg bg-[#FFF4EE] border border-[#FFD4C0] flex items-center justify-center mx-auto">
              <FileWarning className="w-5 h-5 text-[#FF6B2C]" aria-hidden="true" />
            </div>
            <h1 className="text-[20px] font-bold text-[#111111]">Unable to open interview report</h1>
            <p className="text-[14px] text-[#555555] leading-relaxed">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onStartNewInterview}
                className="ps-btn ps-btn-primary"
              >
                Start a Mock Interview
              </button>
              <Link to="/learning" className="ps-btn ps-btn-secondary">
                Explore Courses
              </Link>
            </div>
          </div>
        ) : !report ? (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-8 sm:p-10 text-center space-y-4 max-w-2xl mx-auto">
            <h1 className="text-[20px] font-bold text-[#111111]">No completed interview report found</h1>
            <p className="text-[14px] text-[#555555] leading-relaxed">
              Complete an AI mock interview session to generate your personalized rubric report, question breakdown, and study plan.
            </p>
            {pastReports.length > 0 && (
              <div className="pt-2 space-y-2 text-left max-w-md mx-auto">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B]">
                  Your Previous Saved Reports
                </p>
                {pastReports.slice(0, 5).map((pr) => (
                  <button
                    key={pr.interview_id}
                    type="button"
                    onClick={() => onSelectPastReport?.(pr.interview_id)}
                    className="w-full text-left rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] hover:border-[#111111] p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#111111]">{pr.course_title}</p>
                      <p className="text-[12px] text-[#6B6B6B]">{formatReportDate(pr.interview_date)}</p>
                    </div>
                    <span className="text-[14px] font-bold text-[#C2410C] tabular-nums">{pr.overall_score}/100</span>
                  </button>
                ))}
              </div>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={onStartNewInterview}
                className="ps-btn ps-btn-primary"
              >
                Start Mock Interview
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Compact Report Title Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h1 className="text-[24px] sm:text-[28px] font-bold text-[#111111] tracking-[-0.025em] leading-tight">
                  {report.module_name || report.course_title || "AI Mock Interview"} — Results
                </h1>
                <p className="text-[13px] text-[#555555] mt-1">
                  Candidate: <strong className="font-semibold text-[#111111]">{report.candidate_name || "Candidate"}</strong> ·
                  Evaluated with PrepSpaces Weighted Rubric (v{report.rubric_version || "2026.1"})
                </p>
              </div>
              {pastReports.length > 1 && (
                <div className="md:hidden">
                  <select
                    aria-label="Switch past interview report"
                    value={report.interview_id}
                    onChange={(e) => onSelectPastReport?.(e.target.value)}
                    className="ps-input w-full bg-white text-[13px]"
                  >
                    {pastReports.map((pr) => (
                      <option key={pr.interview_id} value={pr.interview_id}>
                        {pr.overall_score}/100 · {pr.course_title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* EXACTLY 5 APPROVED SECTIONS IN EXACT FINAL ORDER */}
            <SectionOverallPerformance
              report={report}
              onRetrySynthesis={onRetrySynthesis}
              isRetryingSynthesis={isRetryingSynthesis}
              retryError={retryError}
            />

            {report.access_tier === "basic" || report.report_permissions?.detailedReport === false ? (
              <section
                aria-label="Premium report features"
                className="rounded-xl border border-[#FFD4C0] bg-[#FFF4EE]/60 p-6 sm:p-8 text-center space-y-3"
              >
                <p className="inline-flex items-center gap-1.5 rounded-md bg-[#FFF4EE] border border-[#FFD4C0] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#C2410C]">
                  Premium Report Features
                </p>
                <h2 className="text-[20px] font-bold text-[#111111]">
                  Unlock detailed evaluation &amp; Answer Improvement Studio
                </h2>
                <p className="text-[14px] text-[#555555] max-w-xl mx-auto leading-relaxed">
                  Your Basic plan includes your overall score and basic interview history. Upgrade to Premium for question-by-question evaluation, skill-gap analysis, the Answer Improvement Studio, and a personalized improvement plan.
                </p>
                <div className="pt-1">
                  <Link to="/pricing" className="ps-btn ps-btn-primary">
                    View Plans &amp; Upgrade
                  </Link>
                </div>
              </section>
            ) : (
              <>
                <SectionQuestionAnalysis
                  questions={questions}
                  focusedQuestion={focusedQuestion}
                  onSelectForStudio={handleSelectForStudio}
                />

                <SectionSkillGapAnalysis
                  conceptAnalysis={report.concept_analysis || {}}
                  questions={questions}
                  onJumpToQuestion={handleJumpToQuestion}
                  onSelectQuestionNumberForStudio={handleSelectForStudio}
                />

                <SectionImprovementStudio
                  questions={questions}
                  studio={studio}
                  selectedQuestionId={studioQuestionId || questions[0]?.questionId || null}
                  onSelectQuestionId={setStudioQuestionId}
                  onRequestRewrite={onRequestRewrite}
                  onSubmitPractice={onSubmitPractice}
                />

                <SectionPersonalPlan improvementPlan={report.improvement_plan || {}} />
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
