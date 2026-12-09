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
    <div className="min-h-screen bg-[#f6f4ee] text-zinc-900 font-sans">
      {/* Top PrepSpaces Report Header */}
      <header className="sticky top-0 z-30 bg-[#faf8f4]/95 backdrop-blur-md border-b border-[#e7e3da]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#e7e3da] hover:border-zinc-400 text-xs sm:text-sm font-medium text-zinc-700 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#f97316] flex items-center justify-center text-white text-xs font-extrabold shrink-0">
                P
              </div>
              <div className="min-w-0">
                <span className="font-bold text-sm sm:text-base text-zinc-900 block truncate">
                  PrepSpaces Interview Report
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pastReports.length > 1 && report?.interview_id && (
              <label className="hidden md:flex items-center gap-2">
                <span className="sr-only">Switch past interview report</span>
                <select
                  aria-label="Switch past interview report"
                  value={report.interview_id}
                  onChange={(e) => onSelectPastReport?.(e.target.value)}
                  className="min-h-[38px] max-w-[210px] rounded-xl bg-white border border-[#e7e3da] px-2.5 text-xs font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#f97316]"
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
              className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#e7e3da] hover:border-zinc-400 text-xs font-semibold text-zinc-700 cursor-pointer"
              title="Print or Save PDF"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onStartNewInterview}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl bg-zinc-900 hover:bg-[#f97316] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">New Interview</span>
              <span className="sm:hidden">New</span>
            </button>

            {isAuthenticated && typeof onLogout === "function" && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#e7e3da] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>

        {/* Sticky 5-Section Navigation Bar */}
        {report && !loading && !error && (
          <nav
            aria-label="Interview report sections"
            className="border-t border-[#e7e3da] bg-white/90"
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
                  className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-700 hover:text-[#ea580c] hover:bg-orange-50/70 border border-transparent hover:border-orange-200 transition-colors"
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
          <div className="bg-white rounded-2xl border border-[#e7e3da] p-12 flex flex-col items-center justify-center text-center gap-3">
            <Loader2 className="w-8 h-8 text-[#f97316] animate-spin" aria-hidden="true" />
            <h1 className="text-lg font-bold text-zinc-900">Loading Your Saved Interview Report</h1>
            <p className="text-sm text-zinc-600 max-w-md">
              Retrieving persisted scores, question-by-question evaluations, skill gaps, and your personalized study plan...
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-[#e7e3da] p-8 sm:p-10 text-center space-y-4 max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center mx-auto">
              <FileWarning className="w-6 h-6 text-[#ea580c]" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-zinc-900">Unable to Open Interview Report</h1>
            <p className="text-sm text-zinc-600 leading-relaxed">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onStartNewInterview}
                className="px-5 min-h-[42px] rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-bold cursor-pointer"
              >
                Start a Mock Interview
              </button>
              <Link
                to="/learning"
                className="inline-flex items-center px-5 min-h-[42px] rounded-xl bg-[#faf8f4] border border-[#e7e3da] text-sm font-semibold text-zinc-800 hover:border-zinc-400"
              >
                Explore Courses
              </Link>
            </div>
          </div>
        ) : !report ? (
          <div className="bg-white rounded-2xl border border-[#e7e3da] p-8 sm:p-10 text-center space-y-4 max-w-2xl mx-auto">
            <h1 className="text-xl font-bold text-zinc-900">No Completed Interview Report Found</h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Complete an AI mock interview session to generate your personalized rubric report, question breakdown, and study plan.
            </p>
            {pastReports.length > 0 && (
              <div className="pt-2 space-y-2 text-left max-w-md mx-auto">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Your Previous Saved Reports
                </p>
                {pastReports.slice(0, 5).map((pr) => (
                  <button
                    key={pr.interview_id}
                    type="button"
                    onClick={() => onSelectPastReport?.(pr.interview_id)}
                    className="w-full text-left rounded-xl bg-[#faf8f4] border border-[#e7e3da] hover:border-[#f97316] p-3 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-zinc-900">{pr.course_title}</p>
                      <p className="text-xs text-zinc-500">{formatReportDate(pr.interview_date)}</p>
                    </div>
                    <span className="text-sm font-extrabold text-[#ea580c]">{pr.overall_score}/100</span>
                  </button>
                ))}
              </div>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={onStartNewInterview}
                className="px-5 min-h-[42px] rounded-xl bg-zinc-900 hover:bg-[#f97316] text-white text-sm font-bold cursor-pointer transition-colors"
              >
                Start Mock Interview
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-7">
            {/* Compact Report Title Banner (not a separate numbered section) */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                  {report.module_name || report.course_title || "AI Mock Interview"} — Results
                </h1>
                <p className="text-xs sm:text-sm text-zinc-600 mt-0.5">
                  Candidate: <strong className="text-zinc-900">{report.candidate_name || "Candidate"}</strong> ·
                  Evaluated with PrepSpaces Weighted Rubric (v{report.rubric_version || "2026.1"})
                </p>
              </div>
              {pastReports.length > 1 && (
                <div className="md:hidden">
                  <select
                    aria-label="Switch past interview report"
                    value={report.interview_id}
                    onChange={(e) => onSelectPastReport?.(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl bg-white border border-[#e7e3da] px-3 text-xs font-medium text-zinc-700"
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
          </div>
        )}
      </main>
    </div>
  );
}
