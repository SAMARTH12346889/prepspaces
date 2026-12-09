import React from "react";
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  Info,
  Wrench,
  ArrowUpRight,
} from "lucide-react";
import { SectionHeader } from "./ReportSharedUI";

function QuestionJumpBadges({ questionNumbers = [], onJumpToQuestion }) {
  if (!Array.isArray(questionNumbers) || questionNumbers.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {questionNumbers.map((qNum) => (
        <button
          key={qNum}
          type="button"
          onClick={() => onJumpToQuestion?.(qNum)}
          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white border border-[#e7e3da] hover:border-[#f97316] text-[11px] font-semibold text-zinc-700 hover:text-[#ea580c] transition-colors cursor-pointer"
          title={`View Question Q${qNum} analysis`}
        >
          <span>Q{qNum}</span>
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

export default function SectionSkillGapAnalysis({
  conceptAnalysis = {},
  questions = [],
  onJumpToQuestion,
  onSelectQuestionNumberForStudio,
}) {
  const strong = Array.isArray(conceptAnalysis.strong_concepts)
    ? conceptAnalysis.strong_concepts
    : [];
  const partial = Array.isArray(conceptAnalysis.partially_understood_concepts)
    ? conceptAnalysis.partially_understood_concepts
    : [];
  const gaps = Array.isArray(conceptAnalysis.knowledge_gaps)
    ? conceptAnalysis.knowledge_gaps
    : [];
  const unverified = Array.isArray(conceptAnalysis.unverified_concepts)
    ? conceptAnalysis.unverified_concepts
    : [];
  const evidenceNotice =
    conceptAnalysis.insufficient_evidence_notice || conceptAnalysis.synthesis_notes || null;

  const jumpByNumber = (qNum) => {
    const matched = questions.find((q) => Number(q.questionNumber) === Number(qNum));
    onJumpToQuestion?.(matched?.questionId || null, qNum);
  };

  const practiceByNumber = (qNum) => {
    const matched = questions.find((q) => Number(q.questionNumber) === Number(qNum));
    if (matched?.questionId) {
      onSelectQuestionNumberForStudio?.(matched.questionId);
    }
  };

  return (
    <section
      id="section-03-skill-gaps"
      aria-labelledby="heading-section-03"
      className="bg-white rounded-2xl border border-[#e7e3da] shadow-sm p-5 sm:p-7 space-y-6"
    >
      <div id="heading-section-03">
        <SectionHeader
          sectionNumber="03"
          title="SKILL GAP ANALYSIS"
          subtitle="Discover what you need to improve"
          rightSlot={
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-semibold text-emerald-700">
                {strong.length} Strong
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 font-semibold text-amber-800">
                {partial.length} Partial
              </span>
              <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 font-semibold text-rose-700">
                {gaps.length} Gaps
              </span>
            </div>
          }
        />
      </div>

      {evidenceNotice && (
        <div
          role="note"
          className="rounded-xl bg-[#faf8f4] border border-[#e7e3da] p-4 flex items-start gap-3 text-xs sm:text-sm text-zinc-700"
        >
          <Info className="w-4 h-4 text-[#ea580c] shrink-0 mt-0.5" aria-hidden="true" />
          <p>{evidenceNotice}</p>
        </div>
      )}

      {/* Three Approved Concept Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. Strong Concepts */}
        <div className="rounded-2xl bg-emerald-50/40 border border-emerald-200/80 p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>Strong Concepts</span>
            </h3>
            <p className="text-xs text-zinc-600 mt-0.5">
              Topics demonstrated accurately with solid response evidence.
            </p>
          </div>

          {strong.length === 0 ? (
            <p className="text-xs sm:text-sm text-zinc-500 bg-white/80 border border-emerald-200/60 rounded-xl p-3.5">
              No evaluated responses reached high-mastery threshold yet. Review partial areas and practice key depth points below.
            </p>
          ) : (
            <div className="space-y-3">
              {strong.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white border border-emerald-200/70 p-3.5 space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-zinc-900 leading-snug">{item.concept}</h4>
                    <QuestionJumpBadges
                      questionNumbers={item.question_numbers}
                      onJumpToQuestion={jumpByNumber}
                    />
                  </div>
                  {item.evidence && (
                    <p className="text-xs text-zinc-700 leading-relaxed">{item.evidence}</p>
                  )}
                  {Array.isArray(item.competencies) && item.competencies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.competencies.slice(0, 3).map((comp, cIdx) => (
                        <span
                          key={cIdx}
                          className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[11px] font-medium"
                        >
                          {comp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Partially Understood Concepts */}
        <div className="rounded-2xl bg-amber-50/40 border border-amber-200/80 p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
              <span>Partially Understood Concepts</span>
            </h3>
            <p className="text-xs text-zinc-600 mt-0.5">
              Core familiarity shown, but depth, precision, or practical trade-offs are incomplete.
            </p>
          </div>

          {partial.length === 0 ? (
            <p className="text-xs sm:text-sm text-zinc-500 bg-white/80 border border-amber-200/60 rounded-xl p-3.5">
              No partially understood concepts recorded in this session.
            </p>
          ) : (
            <div className="space-y-3">
              {partial.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white border border-amber-200/80 p-3.5 space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-zinc-900 leading-snug">{item.concept}</h4>
                    <QuestionJumpBadges
                      questionNumbers={item.question_numbers}
                      onJumpToQuestion={jumpByNumber}
                    />
                  </div>
                  {item.evidence && (
                    <p className="text-xs text-zinc-700 leading-relaxed">{item.evidence}</p>
                  )}
                  {item.missing_detail && (
                    <p className="text-xs text-amber-900 bg-amber-50/80 border border-amber-200/70 rounded-lg px-2.5 py-1.5">
                      <strong>Missing depth:</strong> {item.missing_detail}
                    </p>
                  )}
                  {item.question_numbers?.[0] && typeof onSelectQuestionNumberForStudio === "function" && (
                    <button
                      type="button"
                      onClick={() => practiceByNumber(item.question_numbers[0])}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#ea580c] hover:text-zinc-900 cursor-pointer pt-0.5"
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      Strengthen Q{item.question_numbers[0]} in Studio
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Knowledge Gaps */}
        <div className="rounded-2xl bg-rose-50/40 border border-rose-200/80 p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
              <span>Knowledge Gaps</span>
            </h3>
            <p className="text-xs text-zinc-600 mt-0.5">
              Missed fundamentals, incorrect assumptions, or unanswered topics to study next.
            </p>
          </div>

          {gaps.length === 0 ? (
            <p className="text-xs sm:text-sm text-zinc-500 bg-white/80 border border-rose-200/60 rounded-xl p-3.5">
              No major knowledge gaps detected across your evaluated responses.
            </p>
          ) : (
            <div className="space-y-3">
              {gaps.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white border border-rose-200/80 p-3.5 space-y-2 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-zinc-900 leading-snug">{item.concept}</h4>
                    <QuestionJumpBadges
                      questionNumbers={item.question_numbers}
                      onJumpToQuestion={jumpByNumber}
                    />
                  </div>
                  {item.missing_detail && (
                    <p className="text-xs text-zinc-700 leading-relaxed">{item.missing_detail}</p>
                  )}
                  {item.recommended_topic && (
                    <p className="text-[11px] font-medium text-rose-800 bg-rose-50 border border-rose-200/70 rounded-lg px-2.5 py-1.5">
                      Study focus: {item.recommended_topic}
                    </p>
                  )}
                  {item.question_numbers?.[0] && typeof onSelectQuestionNumberForStudio === "function" && (
                    <button
                      type="button"
                      onClick={() => practiceByNumber(item.question_numbers[0])}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#ea580c] hover:text-zinc-900 cursor-pointer pt-0.5"
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      Re-attempt Q{item.question_numbers[0]} in Studio
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Unverified due to technical capture failures */}
      {unverified.length > 0 && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
            Unverified Topics (Excluded Technical Interruptions)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unverified.map((u, idx) => (
              <div key={idx} className="rounded-lg bg-white border border-amber-200 p-3 text-xs text-zinc-700">
                <span className="font-bold text-zinc-900">{u.concept}</span>
                {u.question_numbers?.length ? ` (Q${u.question_numbers.join(", Q")})` : ""}: {u.reason}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
