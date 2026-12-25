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
    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
      {questionNumbers.map((qNum) => (
        <button
          key={qNum}
          type="button"
          onClick={() => onJumpToQuestion?.(qNum)}
          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white border border-[#E5E5E5] hover:border-[#111111] text-[11px] font-semibold text-[#555555] hover:text-[#111111] transition-colors cursor-pointer tabular-nums"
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
      className="bg-white rounded-xl border border-[#E5E5E5] shadow-[0_1px_2px_rgba(17,17,17,0.03)] p-5 sm:p-7 space-y-6"
    >
      <div id="heading-section-03">
        <SectionHeader
          sectionNumber="03"
          title="SKILL GAP ANALYSIS"
          subtitle="Discover what you need to improve"
          rightSlot={
            <div className="flex flex-wrap items-center gap-2 text-[12px] tabular-nums">
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 font-semibold text-emerald-700">
                {strong.length} Strong
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#FFF4EE] border border-[#FFD4C0] font-semibold text-[#C2410C]">
                {partial.length} Partial
              </span>
              <span className="px-2.5 py-1 rounded-md bg-red-50 border border-red-200 font-semibold text-red-700">
                {gaps.length} {gaps.length === 1 ? "Gap" : "Gaps"}
              </span>
            </div>
          }
        />
      </div>

      {evidenceNotice && (
        <div
          role="note"
          className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 flex items-start gap-3 text-[13px] text-[#555555]"
        >
          <Info className="w-4 h-4 text-[#FF6B2C] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{evidenceNotice}</p>
        </div>
      )}

      {/* Three Approved Concept Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* 1. Strong Concepts */}
        <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 flex flex-col gap-4">
          <div className="space-y-1">
            <h3 className="text-[15px] font-bold text-[#111111] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>Strong Concepts</span>
            </h3>
            <p className="text-[12px] text-[#555555] leading-snug">
              Topics demonstrated accurately with solid response evidence.
            </p>
          </div>

          {strong.length === 0 ? (
            <p className="text-[13px] text-[#6B6B6B] bg-white border border-[#E5E5E5] rounded-lg p-3.5 leading-relaxed">
              No evaluated responses reached high-mastery threshold yet. Review partial areas and practice key depth points next.
            </p>
          ) : (
            <div className="space-y-3">
              {strong.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white border border-[#E5E5E5] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14px] font-semibold text-[#111111] leading-snug">{item.concept}</h4>
                    <QuestionJumpBadges
                      questionNumbers={item.question_numbers}
                      onJumpToQuestion={jumpByNumber}
                    />
                  </div>
                  {item.evidence && (
                    <p className="text-[13px] text-[#555555] leading-relaxed">{item.evidence}</p>
                  )}
                  {Array.isArray(item.competencies) && item.competencies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {item.competencies.slice(0, 3).map((comp, cIdx) => (
                        <span
                          key={cIdx}
                          className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium"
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
        <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 flex flex-col gap-4">
          <div className="space-y-1">
            <h3 className="text-[15px] font-bold text-[#111111] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
              <span>Partially Understood</span>
            </h3>
            <p className="text-[12px] text-[#555555] leading-snug">
              Core familiarity shown, with incomplete depth or trade-offs.
            </p>
          </div>

          {partial.length === 0 ? (
            <p className="text-[13px] text-[#6B6B6B] bg-white border border-[#E5E5E5] rounded-lg p-3.5 leading-relaxed">
              No partially understood concepts recorded in this session.
            </p>
          ) : (
            <div className="space-y-3">
              {partial.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white border border-[#E5E5E5] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14px] font-semibold text-[#111111] leading-snug">{item.concept}</h4>
                    <QuestionJumpBadges
                      questionNumbers={item.question_numbers}
                      onJumpToQuestion={jumpByNumber}
                    />
                  </div>
                  {item.evidence && (
                    <p className="text-[13px] text-[#555555] leading-relaxed">{item.evidence}</p>
                  )}
                  {item.missing_detail && (
                    <p className="text-[12px] text-[#111111] bg-[#FFF4EE] border border-[#FFD4C0] rounded-md px-2.5 py-1.5 leading-snug">
                      <strong className="font-semibold">Missing depth:</strong> {item.missing_detail}
                    </p>
                  )}
                  {item.question_numbers?.[0] && typeof onSelectQuestionNumberForStudio === "function" && (
                    <button
                      type="button"
                      onClick={() => practiceByNumber(item.question_numbers[0])}
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C2410C] hover:text-[#111111] transition-colors cursor-pointer pt-0.5"
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      <span>Strengthen Q{item.question_numbers[0]} in Studio</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Knowledge Gaps */}
        <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 flex flex-col gap-4">
          <div className="space-y-1">
            <h3 className="text-[15px] font-bold text-[#111111] flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
              <span>Knowledge Gaps</span>
            </h3>
            <p className="text-[12px] text-[#555555] leading-snug">
              Missed fundamentals or unanswered topics to study next.
            </p>
          </div>

          {gaps.length === 0 ? (
            <p className="text-[13px] text-[#6B6B6B] bg-white border border-[#E5E5E5] rounded-lg p-3.5 leading-relaxed">
              No major knowledge gaps detected across your evaluated responses.
            </p>
          ) : (
            <div className="space-y-3">
              {gaps.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white border border-[#E5E5E5] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14px] font-semibold text-[#111111] leading-snug">{item.concept}</h4>
                    <QuestionJumpBadges
                      questionNumbers={item.question_numbers}
                      onJumpToQuestion={jumpByNumber}
                    />
                  </div>
                  {item.missing_detail && (
                    <p className="text-[13px] text-[#555555] leading-relaxed">{item.missing_detail}</p>
                  )}
                  {item.recommended_topic && (
                    <p className="text-[12px] font-medium text-red-800 bg-red-50 border border-red-200 rounded-md px-2.5 py-1.5 leading-snug">
                      Study focus: {item.recommended_topic}
                    </p>
                  )}
                  {item.question_numbers?.[0] && typeof onSelectQuestionNumberForStudio === "function" && (
                    <button
                      type="button"
                      onClick={() => practiceByNumber(item.question_numbers[0])}
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C2410C] hover:text-[#111111] transition-colors cursor-pointer pt-0.5"
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      <span>Re-attempt Q{item.question_numbers[0]} in Studio</span>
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
        <div className="rounded-xl bg-[#FAFAFA] border border-[#FFD4C0] p-4 space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C2410C]">
            Unverified Topics (Excluded Technical Interruptions)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unverified.map((u, idx) => (
              <div key={idx} className="rounded-lg bg-white border border-[#E5E5E5] p-3 text-[13px] text-[#555555]">
                <span className="font-semibold text-[#111111]">{u.concept}</span>
                {u.question_numbers?.length ? ` (Q${u.question_numbers.join(", Q")})` : ""}: {u.reason}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
