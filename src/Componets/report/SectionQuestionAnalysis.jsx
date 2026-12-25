import React, { useState } from "react";
import {
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Sparkles,
  Wrench,
  MessageSquare,
  Lightbulb,
} from "lucide-react";
import AccordionPanel from "../AccordionPanel";
import { FormattedAnswer, SectionHeader } from "./ReportSharedUI";
import {
  ANSWER_STATUS_META,
  formatDuration,
  getScoreTone,
  isTechnicalFailure,
} from "./reportFormatters";

const FILTER_OPTIONS = [
  { id: "all", label: "All Questions" },
  { id: "strong", label: "Strong (75+)" },
  { id: "needs_work", label: "Needs Work (<75)" },
  { id: "issues", label: "Unanswered / Capture Issues" },
];

export default function SectionQuestionAnalysis({
  questions = [],
  focusedQuestion = null,
  onSelectForStudio,
}) {
  const [filter, setFilter] = useState("all");
  const [expandedIds, setExpandedIds] = useState(() => {
    if (!questions.length) return new Set();
    const initial = new Set([questions[0].questionId]);
    const sortedWeakest = [...questions]
      .filter((q) => q.score_100 !== null && q.score_100 !== undefined)
      .sort((a, b) => (a.score_100 ?? 0) - (b.score_100 ?? 0));
    if (sortedWeakest[0]) initial.add(sortedWeakest[0].questionId);
    return initial;
  });
  const [seenFocusSeq, setSeenFocusSeq] = useState(null);

  // Sync external question-badge navigation cleanly without triggering cascading effect renders
  if (focusedQuestion?.seq && focusedQuestion.seq !== seenFocusSeq) {
    setSeenFocusSeq(focusedQuestion.seq);
    setFilter("all");
    if (focusedQuestion.id && !expandedIds.has(focusedQuestion.id)) {
      const next = new Set(expandedIds);
      next.add(focusedQuestion.id);
      setExpandedIds(next);
    }
  }

  const filteredQuestions = questions.filter((q) => {
    const status = q.answer_status || "evaluated";
    if (filter === "strong") return status === "evaluated" && (q.score_100 ?? 0) >= 75;
    if (filter === "needs_work") return status === "evaluated" && (q.score_100 ?? 0) < 75;
    if (filter === "issues") return status === "unanswered" || status === "timed_out" || status === "evaluation_pending" || isTechnicalFailure(status);
    return true;
  });

  const toggleCard = (qId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(filteredQuestions.map((q) => q.questionId)));
  const collapseAll = () => setExpandedIds(new Set());

  return (
    <section
      id="section-02-questions"
      aria-labelledby="heading-section-02"
      className="bg-white rounded-xl border border-[#E5E5E5] shadow-[0_1px_2px_rgba(17,17,17,0.03)] p-5 sm:p-7 space-y-6"
    >
      <div id="heading-section-02">
        <SectionHeader
          sectionNumber="02"
          title="QUESTION ANALYSIS"
          subtitle="Understand every answer"
          rightSlot={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="px-3 min-h-[36px] rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-xs font-medium text-[#555555] cursor-pointer transition-colors"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="px-3 min-h-[36px] rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-xs font-medium text-[#555555] cursor-pointer transition-colors"
              >
                Collapse All
              </button>
            </div>
          }
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter analyzed questions">
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(opt.id)}
              className={`px-3.5 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-[#FAFAFA] text-[#555555] border-[#E5E5E5] hover:border-[#111111]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-6 text-center text-sm text-[#555555]">
          {questions.length === 0
            ? "No question evaluations were captured for this interview."
            : "No questions match the selected filter."}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => {
            const qId = q.questionId || `q_${idx + 1}`;
            const qNum = q.questionNumber || idx + 1;
            const isOpen = expandedIds.has(qId);
            const panelId = `question-panel-${qId}`;
            const answerStatus = q.answer_status || "evaluated";
            const techFailure = isTechnicalFailure(answerStatus);
            const score100 = q.score_100;
            const rating04 = q.rating_0_4;
            const tone = getScoreTone(score100, answerStatus);
            const statusMeta = ANSWER_STATUS_META[answerStatus] || ANSWER_STATUS_META.evaluated;
            const referenceAnswer = q.reference_answer || q.expected_answer || "";
            const candidateAnswer = q.student_answer || q.candidateTranscript || "";

            return (
              <article
                key={qId}
                id={`question-card-${qId}`}
                className={`rounded-xl border transition-colors ${
                  isOpen ? "border-[#D4D4D8] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.03)]" : "border-[#E5E5E5] bg-[#FAFAFA]/70 hover:bg-[#FAFAFA]"
                }`}
              >
                {/* Accordion Trigger wrapped properly inside heading */}
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleCard(qId)}
                    className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] rounded-xl"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <span className="w-9 h-9 rounded-xl bg-[#111111] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        Q{qNum}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#C2410C]">
                            {q.topic || q.moduleTitle || "Core Topic"}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${statusMeta.badgeClass}`}>
                            {statusMeta.label}
                          </span>
                          {q.follow_ups?.length > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5]">
                              +{q.follow_ups.length} follow-up{q.follow_ups.length > 1 ? "s" : ""}
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-base font-bold text-[#111111] leading-snug">
                          {q.question || q.questionText}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        {techFailure || score100 === null || score100 === undefined ? (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-[#FFF4EE] border border-[#FFD4C0] text-xs font-semibold text-[#9A3412]">
                            Excluded
                          </span>
                        ) : (
                          <div>
                            <span className={`text-base sm:text-lg font-extrabold tabular-nums ${tone.text}`}>
                              {score100}
                            </span>
                            <span className="text-xs text-[#6B6B6B]">/100</span>
                            <div className="text-[11px] font-medium text-[#6B6B6B]">
                              {rating04}/4 · {q.rating_label?.split(" ")[0] || "Rated"}
                            </div>
                          </div>
                        )}
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#6B6B6B] transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#111111]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </h3>

                {/* Expanded Detailed 9-Point Breakdown (kept in DOM via AccordionPanel for full accessibility & search) */}
                <AccordionPanel
                  id={panelId}
                  isOpen={isOpen}
                  onMatch={() => toggleCard(qId)}
                  className="px-4 sm:px-6 pb-6 pt-2 border-t border-[#E5E5E5] space-y-5"
                >
                    {/* 1 & 2. Candidate's Actual Answer */}
                    <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#555555] flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                          Your Submitted Answer ({q.input_mode || q.inputMode || "voice"})
                        </span>
                        <span className="text-xs text-[#6B6B6B]">
                          Duration: {formatDuration((q.duration_ms || q.durationMs || 0) / 1000)}
                        </span>
                      </div>

                      {techFailure ? (
                        <div className="rounded-lg bg-[#FFF4EE] border border-[#FFD4C0] p-3 text-xs sm:text-sm text-[#111111]">
                          <strong>Capture / System Issue:</strong>{" "}
                          {q.technical_failure_reason ||
                            "Audio recording, transcription, or provider evaluation encountered a technical issue. This question is excluded from penalizing your score."}
                        </div>
                      ) : null}

                      <FormattedAnswer
                        text={candidateAnswer}
                        emptyFallback={
                          answerStatus === "unanswered"
                            ? "Question left unanswered."
                            : "No verbal or written response recorded."
                        }
                      />
                    </div>

                    {/* 3 & 4. Score Breakdown + Evaluation Reasoning & Evidence */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-7 rounded-xl bg-white border border-[#E5E5E5] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                            Evaluation Reasoning
                          </h4>
                          {!techFailure && score100 !== null && score100 !== undefined && (
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tone.badge}`}>
                              {rating04}/4 · {q.rating_label || ""}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#111111] leading-relaxed">
                          {q.reasoning || q.feedback || "Evaluation completed against the active question rubric."}
                        </p>

                        {Array.isArray(q.evidence) && q.evidence.length > 0 && (
                          <div className="pt-2 border-t border-[#E5E5E5]">
                            <p className="text-xs font-semibold text-[#6B6B6B] mb-1.5">
                              Evidence from your response:
                            </p>
                            <ul className="space-y-1 text-xs text-[#555555]">
                              {q.evidence.map((ev, eIdx) => (
                                <li key={eIdx} className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-lg px-2.5 py-1.5 italic">
                                  &ldquo;{ev}&rdquo;
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Criterion Dimension Bars */}
                      <div className="lg:col-span-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-2.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                          Rubric Criteria Breakdown
                        </h4>
                        {Array.isArray(q.dimension_breakdown) && q.dimension_breakdown.length > 0 ? (
                          <div className="space-y-2.5">
                            {q.dimension_breakdown.map((dim) => {
                              const dPct = Math.max(0, Math.min(100, Number(dim.score100) || 0));
                              const dTone = getScoreTone(dPct, answerStatus);
                              return (
                                <div key={dim.key} className="space-y-1">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-[#111111]">{dim.label}</span>
                                    <span className={`font-bold tabular-nums ${dTone.text}`}>
                                      {techFailure ? "—" : `${dim.score100}/100`}
                                    </span>
                                  </div>
                                  <div className="h-1.5 rounded-full bg-[#E5E5E5] overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${dTone.bar}`}
                                      style={{ width: techFailure ? "0%" : `${dPct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-[#6B6B6B]">Per-criterion breakdown unavailable.</p>
                        )}
                      </div>
                    </div>

                    {/* 5, 6, 7. Did Well / Missing Concepts / Improvements */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="rounded-xl bg-emerald-50/50 border border-emerald-200/80 p-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          What You Did Well
                        </h4>
                        {q.strengths?.length > 0 ? (
                          <ul className="space-y-1.5 text-xs sm:text-sm text-[#111111]">
                            {q.strengths.map((s, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" aria-hidden="true" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[#6B6B6B]">No substantial strengths captured in this answer.</p>
                        )}
                      </div>

                      <div className="rounded-xl bg-red-50/50 border border-red-200 p-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5 mb-2">
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Missing Concepts
                        </h4>
                        {q.missing_concepts?.length > 0 ? (
                          <ul className="space-y-1.5 text-xs sm:text-sm text-[#111111]">
                            {q.missing_concepts.map((m, mIdx) => (
                              <li key={mIdx} className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-1.5" aria-hidden="true" />
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[#6B6B6B]">Core expected concepts were addressed.</p>
                        )}
                      </div>

                      <div className="rounded-xl bg-[#FFF4EE] border border-[#FFD4C0] p-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#C2410C] flex items-center gap-1.5 mb-2">
                          <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                          What Could Be Improved
                        </h4>
                        {q.improvements?.length > 0 ? (
                          <ul className="space-y-1.5 text-xs sm:text-sm text-[#111111]">
                            {q.improvements.map((imp, iIdx) => (
                              <li key={iIdx} className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2C] shrink-0 mt-1.5" aria-hidden="true" />
                                <span>{imp}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[#6B6B6B]">Maintain concrete examples and concise trade-offs.</p>
                        )}
                      </div>
                    </div>

                    {/* Follow-ups linked to parent question (if any) */}
                    {Array.isArray(q.follow_ups) && q.follow_ups.length > 0 && (
                      <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#555555]">
                          Linked Follow-Up Questions (Aggregated into Q{qNum})
                        </h4>
                        <div className="space-y-3">
                          {q.follow_ups.map((fu, fIdx) => (
                            <div key={fIdx} className="rounded-lg bg-white border border-[#E5E5E5] p-3.5 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold text-[#111111]">
                                  Follow-up #{fIdx + 1}: {fu.questionText}
                                </p>
                                <span className="text-xs font-bold text-[#C2410C]">
                                  {fu.score_100 ?? 0}/100
                                </span>
                              </div>
                              <p className="text-xs text-[#555555] whitespace-pre-wrap">
                                <strong>Answer:</strong> {fu.transcript || "No follow-up answer recorded."}
                              </p>
                              {fu.reasoning && (
                                <p className="text-xs text-[#555555]">{fu.reasoning}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 8 & 9. Ideal / Reference Answer + Why Stronger */}
                    <div className="rounded-xl bg-[#FFF4EE] border border-[#FFD4C0] p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#C2410C] flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                          Reference Benchmark Answer (Ideal Example — Not Candidate Transcript)
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#FFD4C0] text-[11px] font-semibold text-[#555555]">
                          4/4 Standard
                        </span>
                      </div>

                      <FormattedAnswer text={referenceAnswer} emptyFallback="Reference benchmark unavailable." />

                      <div className="pt-3 border-t border-[#FFD4C0]">
                        <h5 className="text-xs font-bold text-[#111111] flex items-center gap-1.5 mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                          Why the Reference Answer is Stronger
                        </h5>
                        <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                          {q.why_reference_is_stronger ||
                            "Connects exact foundational terminology with edge cases, constraints, and real-world trade-offs."}
                        </p>
                      </div>
                    </div>

                    {/* Studio CTA */}
                    {typeof onSelectForStudio === "function" && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectForStudio(qId)}
                          className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl bg-[#111111] hover:bg-[#FF6B2C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <Wrench className="w-4 h-4" aria-hidden="true" />
                          Practice & Rewrite Q{qNum} in Studio
                        </button>
                      </div>
                    )}
                </AccordionPanel>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
