import React from "react";
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  Layers,
  RefreshCw,
  HelpCircle,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { SectionHeader } from "./ReportSharedUI";
import {
  formatDuration,
  formatReportDate,
  getScoreTone,
} from "./reportFormatters";

const CATEGORY_LABELS = {
  technical: "Technical Interview",
  coding: "Coding & Algorithms",
  system_design: "System Design",
  behavioral: "Behavioral Interview",
  hr: "HR & Culture Fit",
  general: "Mock Interview",
};

export default function SectionOverallPerformance({
  report,
  onRetrySynthesis,
  isRetryingSynthesis = false,
  retryError = null,
  onUpdateEventReview = null,
}) {
  if (!report) return null;

  const overallScore = report.overall_score ?? report.overallScore ?? 0;
  const hasScorable = report.score_status !== "unavailable_technical_failure";
  const tone = getScoreTone(hasScorable ? overallScore : null);
  const rating04 = report.overall_rating_0_4 ?? ((overallScore / 100) * 4).toFixed(2);
  const grade = report.grade || "C";
  const bandLabel =
    typeof report.performance_band === "object"
      ? report.performance_band?.label
      : report.performance_band || "Completed";

  const skillScores = Array.isArray(report.skill_scores) ? report.skill_scores : [];
  const strengths = Array.isArray(report.strengths) ? report.strengths : [];
  const weaknesses = Array.isArray(report.improvement_areas) ? report.improvement_areas : [];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const pct = hasScorable ? Math.max(0, Math.min(100, Number(overallScore) || 0)) : 0;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const isPartial =
    report.report_status === "ready_partial" ||
    report.report_status === "processing" ||
    report.report_status === "failed";

  return (
    <section
      id="section-01-overview"
      aria-labelledby="heading-section-01"
      className="bg-white rounded-xl border border-[#E5E5E5] shadow-[0_1px_2px_rgba(17,17,17,0.03)] p-5 sm:p-7 space-y-6"
    >
      <div id="heading-section-01">
        <SectionHeader
          sectionNumber="01"
          title="OVERALL PERFORMANCE"
          subtitle="Interview Overview"
          rightSlot={
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] text-[#555555] font-medium">
                {CATEGORY_LABELS[report.interview_category] || "Technical Interview"}
              </span>
              {report.rubric_version && (
                <span className="px-2.5 py-1 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] text-[#6B6B6B]">
                  Rubric v{report.rubric_version}
                </span>
              )}
            </div>
          }
        />
      </div>

      {/* Partial Report Notice (shown gracefully if AI synthesis hit 429 or outage) */}
      {isPartial && (
        <div
          role="status"
          className="rounded-xl bg-[#FFF4EE] border border-[#FFD4C0] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm text-[#111111]">
              <p className="font-semibold">
                {report.report_status === "processing"
                  ? "Executive summary is still finalizing"
                  : "Partial Report Active — All scores and answer evaluations are preserved"}
              </p>
              <p className="text-xs text-[#9A3412] mt-0.5">
                {report.status_detail?.message ||
                  "Every question score and evaluation was safely persisted. You can refresh AI narrative synthesis without losing any data."}
              </p>
              {retryError && <p className="text-xs font-medium text-red-700 mt-1">{retryError}</p>}
            </div>
          </div>
          {typeof onRetrySynthesis === "function" && (
            <button
              type="button"
              onClick={onRetrySynthesis}
              disabled={isRetryingSynthesis}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 min-h-[40px] rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRetryingSynthesis ? "animate-spin" : ""}`} aria-hidden="true" />
              {isRetryingSynthesis ? "Retrying Summary..." : "Retry AI Summary"}
            </button>
          )}
        </div>
      )}

      {/* Hero Score & Metadata + Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Radial Score Card */}
        <div className="lg:col-span-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 flex flex-col items-center justify-center text-center">
          <div className="relative w-36 h-36 flex items-center justify-center mb-3">
            <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#E5E5E5"
                strokeWidth="9"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={tone.ringStroke}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="ps-score-ring-arc"
                style={{ "--ps-ring-circumference": `${circumference}` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {hasScorable ? (
                <>
                  <span className="text-4xl font-extrabold text-[#111111] tabular-nums leading-none">
                    {overallScore}
                  </span>
                  <span className="text-xs font-medium text-[#6B6B6B] mt-1">out of 100</span>
                </>
              ) : (
                <>
                  <span className="text-xl font-bold text-[#C2410C]">Unscored</span>
                  <span className="text-[11px] text-[#6B6B6B] mt-1 px-2">Capture failure</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${tone.badge}`}>
              {bandLabel}
            </span>
            {hasScorable && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-[#E5E5E5] text-[#111111]">
                Grade {grade} · {rating04}/4.0
              </span>
            )}
          </div>
        </div>

        {/* Personalized Summary & Interview Details */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-4">
          <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B6B6B] mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
              <span>Personalized Assessment</span>
            </div>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#111111]">
              {report.performance_summary ||
                "Your interview evaluations are complete. Review the question-by-question breakdown below for specific feedback."}
            </p>
          </div>

          {/* Interview Metadata Strip (explicitly housed in Interview Overview) */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B6B6B]">
                <Calendar className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                Date
              </dt>
              <dd className="text-xs font-semibold text-[#111111] mt-1">
                {formatReportDate(report.interview_date)}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B6B6B]">
                <Clock className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                Duration
              </dt>
              <dd className="text-xs font-semibold text-[#111111] mt-1">
                {formatDuration(report.duration_seconds)}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B6B6B]">
                <HelpCircle className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                Evaluated
              </dt>
              <dd className="text-xs font-semibold text-[#111111] mt-1">
                {report.evaluated_questions_count ?? 0} of {report.total_questions_count ?? (report.answer_evaluations?.length || 0)} questions
                {(report.technical_failure_count || 0) > 0 && (
                  <span className="block text-[11px] font-normal text-[#C2410C] mt-0.5">
                    {report.technical_failure_count} technical failure excluded
                  </span>
                )}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B6B6B]">
                <Layers className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                Track
              </dt>
              <dd className="text-xs font-semibold text-[#111111] mt-1 line-clamp-2" title={report.course_title || report.module_name}>
                {report.course_title || report.module_name || "AI Engineering"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Individual Skill Scores Breakdown */}
      <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#FF6B2C]" aria-hidden="true" />
            <span>Individual Skill Breakdown</span>
          </h3>
          <span className="text-xs text-[#6B6B6B]">
            Weighted score normalized across applicable rubric dimensions
          </span>
        </div>

        {skillScores.length === 0 ? (
          <p className="text-sm text-[#6B6B6B]">No dimension scores were recorded for this session.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {skillScores.map((skill) => {
              const sTone = getScoreTone(skill.score100);
              const pctVal = Math.max(0, Math.min(100, Number(skill.score100) || 0));
              const weightPct = skill.weight ? `${Math.round(skill.weight * 100)}% wt` : "";
              return (
                <div key={skill.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-[#111111] truncate">
                        {skill.label}
                      </span>
                      {weightPct && (
                        <span className="text-[11px] text-[#6B6B6B] shrink-0">({weightPct})</span>
                      )}
                    </div>
                    <span className={`text-sm font-bold tabular-nums shrink-0 ${sTone.text}`}>
                      {pctVal}/100
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-full bg-[#E5E5E5] overflow-hidden"
                    role="progressbar"
                    aria-valuenow={pctVal}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${skill.label}: ${pctVal} out of 100`}
                  >
                    <div
                      className={`h-full rounded-full ps-progress-grow ${sTone.bar}`}
                      style={{ width: `${pctVal}%`, "--ps-bar-delay": "120ms" }}
                    />
                  </div>
                  {skill.description && (
                    <p className="text-xs text-[#6B6B6B] leading-snug">{skill.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Evidence-Backed Key Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl bg-emerald-50/50 border border-emerald-200/80 p-5">
          <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Key Strengths</span>
          </h3>
          {strengths.length > 0 ? (
            <ul className="space-y-2.5 text-sm text-[#111111]">
              {strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#6B6B6B]">
              Complete evaluated responses to highlight verified strengths.
            </p>
          )}
        </div>

        <div className="rounded-xl bg-[#FFF4EE] border border-[#FFD4C0] p-5">
          <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            <span>Key Areas to Improve</span>
          </h3>
          {weaknesses.length > 0 ? (
            <ul className="space-y-2.5 text-sm text-[#111111]">
              {weaknesses.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2C] shrink-0 mt-2" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#6B6B6B]">
              No major weaknesses identified across the evaluated answers.
            </p>
          )}
        </div>
      </div>

      {/* Initial Session Integrity Summary (Phase 1 — additive, neutral & non-accusatory) */}
      {report.integrity_summary && (
        <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#FF6B2C]" aria-hidden="true" />
              <span>Session Integrity Summary</span>
            </h3>
            <span
              className={`inline-flex items-center self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-semibold border ${
                report.integrity_summary.overall_status === "no_events"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : report.integrity_summary.overall_status === "technical_interruptions_only"
                  ? "bg-white border-[#E5E5E5] text-[#555555]"
                  : "bg-[#FFF4EE] border-[#FFD4C0] text-[#9A3412]"
              }`}
            >
              {report.integrity_summary.status_label || "Monitoring Complete"}
            </span>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
              <dt className="text-[11px] font-medium text-[#6B6B6B]">Total Events</dt>
              <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                {report.integrity_summary.total_events ?? 0}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
              <dt className="text-[11px] font-medium text-[#6B6B6B]">Tab Switches</dt>
              <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                {report.integrity_summary.tab_switches ?? 0}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
              <dt className="text-[11px] font-medium text-[#6B6B6B]">Fullscreen Exits</dt>
              <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                {report.integrity_summary.fullscreen_exits ?? 0}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
              <dt className="text-[11px] font-medium text-[#6B6B6B]">Session Conflicts</dt>
              <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                {report.integrity_summary.session_conflicts ?? 0}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
              <dt className="text-[11px] font-medium text-[#6B6B6B]">Camera Drops</dt>
              <dd className="text-sm font-bold text-[#555555] tabular-nums mt-0.5">
                {report.integrity_summary.camera_interruptions ?? 0}
              </dd>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
              <dt className="text-[11px] font-medium text-[#6B6B6B]">Mic Drops</dt>
              <dd className="text-sm font-bold text-[#555555] tabular-nums mt-0.5">
                {report.integrity_summary.microphone_interruptions ?? 0}
              </dd>
            </div>
          </dl>

          {/* Phase 3 Signals & Explainable Risk Assessment (additive — shown when present) */}
          {report.integrity_summary.phase3_active && report.integrity_summary.proctoring_summary && (
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
                <dt className="text-[11px] font-medium text-[#6B6B6B]">Screen Share Stops</dt>
                <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                  {report.integrity_summary.proctoring_summary.screen_share_stopped ?? 0}
                </dd>
              </div>
              <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
                <dt className="text-[11px] font-medium text-[#6B6B6B]">Multiple-Face Signals</dt>
                <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                  {report.integrity_summary.proctoring_summary.multiple_faces_detected ?? 0}
                </dd>
              </div>
              <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
                <dt className="text-[11px] font-medium text-[#6B6B6B]">Possible Phone Signals</dt>
                <dd className="text-sm font-bold text-[#111111] tabular-nums mt-0.5">
                  {report.integrity_summary.proctoring_summary.mobile_phone_detected ?? 0}
                </dd>
              </div>
              <div className="rounded-xl bg-white border border-[#E5E5E5] px-3 py-2.5">
                <dt className="text-[11px] font-medium text-[#6B6B6B]">Display Check</dt>
                <dd className="text-xs font-bold text-[#111111] mt-1">
                  {report.integrity_summary.risk_assessment?.monitor_check_status === "multiple_detected"
                    ? "Multiple Displays"
                    : report.integrity_summary.risk_assessment?.monitor_check_status === "single"
                    ? "Single Display"
                    : report.integrity_summary.risk_assessment?.monitor_check_status === "permission_denied"
                    ? "Permission Denied"
                    : report.integrity_summary.risk_assessment?.monitor_check_status === "unsupported"
                    ? "Unsupported Browser"
                    : "Not Checked"}
                </dd>
              </div>
            </dl>
          )}

          {report.integrity_summary.risk_assessment &&
            (report.integrity_summary.phase3_active || report.integrity_summary.risk_assessment.factors?.length > 0) && (
              <div className="rounded-xl bg-white border border-[#E5E5E5] p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111111]">
                    Explainable Integrity Review Summary
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                      report.integrity_summary.risk_assessment.level === "elevated"
                        ? "bg-red-50 border-red-200 text-red-800"
                        : report.integrity_summary.risk_assessment.level === "moderate"
                        ? "bg-[#FFF4EE] border-[#FFD4C0] text-[#C2410C]"
                        : report.integrity_summary.risk_assessment.level === "low"
                        ? "bg-[#FFF4EE] border-[#FFD4C0] text-[#9A3412]"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    {report.integrity_summary.risk_assessment.label} · {report.integrity_summary.risk_assessment.score}/100
                  </span>
                </div>
                <p className="text-xs text-[#555555] leading-relaxed">
                  {report.integrity_summary.risk_assessment.summary}
                </p>
                {Array.isArray(report.integrity_summary.risk_assessment.factors) &&
                  report.integrity_summary.risk_assessment.factors.length > 0 && (
                    <ul className="space-y-1 text-[11px] text-[#555555] pt-1">
                      {report.integrity_summary.risk_assessment.factors.map((f, i) => (
                        <li key={f.signal || i} className="flex items-start justify-between gap-2">
                          <span>• {f.explanation}</span>
                          <span className="font-mono font-semibold text-[#6B6B6B] shrink-0 tabular-nums">
                            +{f.weightContribution}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                {report.integrity_summary.risk_assessment.non_accusatory_note && (
                  <p className="text-[11px] text-[#6B6B6B] leading-relaxed pt-1 border-t border-[#E5E5E5]">
                    {report.integrity_summary.risk_assessment.non_accusatory_note}
                  </p>
                )}
              </div>
            )}

          {Array.isArray(report.integrity_summary.evidence_timeline || report.integrity_summary.events) &&
            (report.integrity_summary.evidence_timeline || report.integrity_summary.events).length > 0 && (
            <details className="rounded-xl bg-white border border-[#E5E5E5] px-3.5 py-2.5">
              <summary className="text-xs font-semibold text-[#555555] cursor-pointer select-none">
                View chronological evidence timeline ({(report.integrity_summary.evidence_timeline || report.integrity_summary.events).length})
              </summary>
              <ul className="mt-2.5 divide-y divide-[#E5E5E5] text-xs">
                {(report.integrity_summary.evidence_timeline || report.integrity_summary.events).map((evt, idx) => {
                  const categoryLabel =
                    evt.category === "technical"
                      ? "Technical"
                      : evt.category === "session_conflict"
                      ? "Conflict"
                      : evt.category === "screen_sharing"
                      ? "Screen"
                      : evt.category === "vision"
                      ? "Vision"
                      : evt.category === "display"
                      ? "Display"
                      : evt.category === "system"
                      ? "System"
                      : "Navigation";
                  const severityClass =
                    evt.severity === "high"
                      ? "bg-red-50 border-red-200 text-red-700"
                      : evt.severity === "medium"
                      ? "bg-[#FFF4EE] border-[#FFD4C0] text-[#C2410C]"
                      : evt.severity === "low"
                      ? "bg-[#FFF4EE] border-[#FFD4C0] text-[#9A3412]"
                      : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555]";
                  const hasDetailMeta =
                    evt.durationMs !== null && evt.durationMs !== undefined ||
                    evt.confidence !== null && evt.confidence !== undefined ||
                    evt.detectionSource ||
                    evt.relevantPolicy ||
                    evt.reviewStatus;
                  return (
                    <li key={evt.id || idx} className="py-2 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span
                            className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase border ${
                              evt.category === "technical" || evt.category === "system"
                                ? "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555]"
                                : "bg-[#FFF4EE] border-[#FFD4C0] text-[#C2410C]"
                            }`}
                          >
                            {categoryLabel}
                          </span>
                          {evt.severity && (
                            <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase border ${severityClass}`}>
                              {evt.severity}
                            </span>
                          )}
                          <span className="font-mono font-semibold text-[#111111] truncate">
                            {String(evt.type || "").replace(/_/g, " ")}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#6B6B6B] tabular-nums shrink-0">
                          {evt.isoTimestamp ? new Date(evt.isoTimestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : ""}
                        </span>
                      </div>
                      {hasDetailMeta && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B6B6B]">
                          {evt.durationMs !== null && evt.durationMs !== undefined && (
                            <span>Duration: {Math.round(evt.durationMs / 1000)}s</span>
                          )}
                          {evt.confidence !== null && evt.confidence !== undefined && (
                            <span>Confidence: {Math.round(evt.confidence * 100)}%</span>
                          )}
                          {evt.detectionSource && (
                            <span>Source: {evt.detectionSource}</span>
                          )}
                          {evt.relevantPolicy && (
                            <span>Policy: {evt.relevantPolicy}</span>
                          )}
                          <span className="font-medium text-[#555555]">
                            Status: {String(evt.reviewStatus || "unreviewed").replace(/_/g, " ")}
                          </span>
                          {typeof onUpdateEventReview === "function" && evt.id && (
                            <select
                              aria-label={`Review status for ${evt.type}`}
                              value={evt.reviewStatus || "unreviewed"}
                              onChange={(e) => onUpdateEventReview(evt.id, e.target.value)}
                              className="rounded border border-[#E5E5E5] bg-white px-1.5 py-0.5 text-[11px] text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#FF6B2C]"
                            >
                              <option value="unreviewed">unreviewed</option>
                              <option value="acknowledged">acknowledged</option>
                              <option value="dismissed">dismissed</option>
                              <option value="escalated">escalated</option>
                              <option value="technical_issue">technical issue</option>
                            </select>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </details>
          )}

          <p className="text-[11px] text-[#6B6B6B] leading-relaxed">
            {report.integrity_summary.disclaimer ||
              "Tab switches, fullscreen exits, and camera/microphone interruptions are recorded for transparency only. Technical interruptions are separated from navigation events and do not imply misconduct."}
          </p>
        </div>
      )}
    </section>
  );
}
