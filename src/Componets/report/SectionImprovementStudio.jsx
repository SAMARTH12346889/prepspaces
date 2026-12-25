import React, { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Columns2,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
  Mic,
  MicOff,
  Copy,
  Check,
  TrendingUp,
  History,
  AlertTriangle,
} from "lucide-react";
import { FormattedAnswer, SectionHeader } from "./ReportSharedUI";
import {
  getScoreTone,
  isTechnicalFailure,
} from "./reportFormatters";

const STUDIO_TABS = [
  { id: "rewrite", label: "A. Rewrite an Answer", icon: Sparkles },
  { id: "compare", label: "B. Compare Side-by-Side", icon: Columns2 },
  { id: "retry", label: "C. Attempt Question Again", icon: RotateCcw },
];

export default function SectionImprovementStudio({
  questions = [],
  studio = { rewrites: {}, retries: {} },
  selectedQuestionId = null,
  initialTab = "rewrite",
  onSelectQuestionId,
  onRequestRewrite,
  onSubmitPractice,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [draftsByQId, setDraftsByQId] = useState({});
  const [voiceByQId, setVoiceByQId] = useState({});
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [retryLoading, setRetryLoading] = useState(false);
  const [studioError, setStudioError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);

  const tabRefs = useRef([]);
  const recognitionRef = useRef(null);

  const activeQuestion =
    questions.find((q) => q.questionId === selectedQuestionId) || questions[0] || null;
  const activeQId = activeQuestion?.questionId || null;

  const practiceText = (activeQId && draftsByQId[activeQId]) || "";
  const usedVoiceInput = Boolean(activeQId && voiceByQId[activeQId]);

  const setPracticeText = (valOrUpdater) => {
    if (!activeQId) return;
    setDraftsByQId((prev) => {
      const current = prev[activeQId] || "";
      const next = typeof valOrUpdater === "function" ? valOrUpdater(current) : valOrUpdater;
      return { ...prev, [activeQId]: next };
    });
  };

  const setUsedVoiceInput = (val) => {
    if (!activeQId) return;
    setVoiceByQId((prev) => ({ ...prev, [activeQId]: Boolean(val) }));
  };

  const savedRewrite = activeQId ? studio?.rewrites?.[activeQId] || null : null;
  const savedRetries =
    activeQId && Array.isArray(studio?.retries?.[activeQId]) ? studio.retries[activeQId] : [];
  const latestRetry = savedRetries[0] || null;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  if (!activeQuestion) {
    return (
      <section
        id="section-04-studio"
        aria-labelledby="heading-section-04"
        className="bg-white rounded-xl border border-[#E5E5E5] shadow-[0_1px_2px_rgba(17,17,17,0.03)] p-5 sm:p-7 space-y-4"
      >
        <div id="heading-section-04">
          <SectionHeader
            sectionNumber="04"
            title="ANSWER IMPROVEMENT STUDIO"
            subtitle="Improve your answers"
          />
        </div>
        <p className="text-[14px] text-[#555555]">
          Complete at least one interview question to unlock interactive answer rewriting and practice attempts.
        </p>
      </section>
    );
  }

  const origScore = activeQuestion.score_100;
  const origTechFail = isTechnicalFailure(activeQuestion.answer_status);
  const origTone = getScoreTone(origScore, activeQuestion.answer_status);
  const origMissing = Array.isArray(activeQuestion.missing_concepts)
    ? activeQuestion.missing_concepts
    : [];
  const origAnswerText =
    activeQuestion.student_answer || activeQuestion.candidate_answer || activeQuestion.candidateTranscript || "";

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % STUDIO_TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + STUDIO_TABS.length) % STUDIO_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = STUDIO_TABS.length - 1;
    else return;
    e.preventDefault();
    setActiveTab(STUDIO_TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleGenerateRewrite = async () => {
    if (!activeQId || rewriteLoading) return;
    setStudioError(null);
    setRewriteLoading(true);
    try {
      await onRequestRewrite?.(activeQId);
    } catch (err) {
      setStudioError(err?.message || "Failed to generate AI answer rewrite.");
    } finally {
      setRewriteLoading(false);
    }
  };

  const handlePracticeSubmit = async (e) => {
    e.preventDefault();
    if (!activeQId || retryLoading) return;
    if (!practiceText.trim()) {
      setStudioError("Please write or dictate your practice response before evaluating.");
      return;
    }
    setStudioError(null);
    setRetryLoading(true);
    try {
      await onSubmitPractice?.(activeQId, practiceText.trim(), usedVoiceInput ? "voice" : "typed");
    } catch (err) {
      setStudioError(err?.message || "Failed to evaluate practice attempt.");
    } finally {
      setRetryLoading(false);
    }
  };

  const toggleVoiceDictation = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setStudioError("Browser speech dictation is unavailable here. You can type your revised answer directly.");
      return;
    }
    if (isRecordingVoice && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecordingVoice(false);
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = "en-US";
      rec.onresult = (event) => {
        const added = Array.from(event.results)
          .slice(event.resultIndex)
          .map((r) => r[0]?.transcript || "")
          .join(" ")
          .trim();
        if (added) {
          setPracticeText((prev) => (prev ? `${prev} ${added}` : added));
          setUsedVoiceInput(true);
        }
      };
      rec.onerror = () => setIsRecordingVoice(false);
      rec.onend = () => setIsRecordingVoice(false);
      recognitionRef.current = rec;
      rec.start();
      setIsRecordingVoice(true);
      setStudioError(null);
    } catch {
      setIsRecordingVoice(false);
    }
  };

  const copyText = async (text, tag) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(tag);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  const compareTargetText =
    savedRewrite?.improved_answer || activeQuestion.reference_answer || activeQuestion.expected_answer || "";
  const compareImprovements =
    savedRewrite?.key_improvements || activeQuestion.improvements || activeQuestion.improvement_suggestions || [];
  const compareAddressed =
    savedRewrite?.addressed_concepts || origMissing;
  const compareWhyStronger =
    savedRewrite?.why_stronger ||
    activeQuestion.why_reference_is_stronger ||
    "Addresses the missing concepts directly with structured engineering clarity.";

  return (
    <section
      id="section-04-studio"
      aria-labelledby="heading-section-04"
      className="bg-white rounded-xl border border-[#E5E5E5] shadow-[0_1px_2px_rgba(17,17,17,0.03)] p-5 sm:p-7 space-y-6"
    >
      <div id="heading-section-04">
        <SectionHeader
          sectionNumber="04"
          title="ANSWER IMPROVEMENT STUDIO"
          subtitle="Improve your answers"
          rightSlot={
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FAFAFA] border border-[#E5E5E5] text-[12px] font-medium text-[#555555]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              <span>Original interview record is immutable</span>
            </span>
          }
        />
      </div>

      {/* Question Selector Bar */}
      <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <label
            htmlFor="studio-question-select"
            className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555555]"
          >
            Select Question to Improve
          </label>
          <span className={`self-start sm:self-auto px-2.5 py-0.5 rounded-md text-[12px] font-semibold border tabular-nums ${origTone.badge}`}>
            {origTechFail || origScore === null || origScore === undefined
              ? "Original: Capture issue (excluded)"
              : `Original: ${origScore}/100 (${activeQuestion.rating_0_4}/4)`}
          </span>
        </div>

        <select
          id="studio-question-select"
          value={activeQId}
          onChange={(e) => {
            setStudioError(null);
            onSelectQuestionId?.(e.target.value);
          }}
          className="ps-input w-full bg-white text-[14px] font-medium text-[#111111]"
        >
          {questions.map((q, idx) => (
            <option key={q.questionId} value={q.questionId}>
              Q{q.questionNumber || idx + 1} · {q.topic || "Topic"} —{" "}
              {q.score_100 !== null && q.score_100 !== undefined ? `${q.score_100}/100` : "Excluded"} —{" "}
              {String(q.question || q.questionText || q.question_text || "").slice(0, 75)}
            </option>
          ))}
        </select>

        <p className="text-[14px] font-semibold text-[#111111] leading-snug pt-0.5">
          {activeQuestion.question || activeQuestion.questionText || activeQuestion.question_text}
        </p>
      </div>

      {/* Clean Underline Studio Tabs (matching approved homepage) */}
      <div
        role="tablist"
        aria-label="Answer Improvement Studio tools"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#E5E5E5]"
      >
        {STUDIO_TABS.map((tab, idx) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => (tabRefs.current[idx] = el)}
              role="tab"
              type="button"
              id={`studio-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`studio-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] rounded-t-md ${
                selected
                  ? "border-[#FF6B2C] text-[#111111] font-semibold"
                  : "border-transparent text-[#555555] font-medium hover:text-[#111111]"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${selected ? "text-[#FF6B2C]" : "text-[#6B6B6B]"}`} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {studioError && (
        <div
          role="alert"
          className="rounded-lg bg-[#FAFAFA] border border-[#FFD4C0] px-4 py-3 flex items-center gap-2.5 text-[13px] text-[#111111]"
        >
          <AlertTriangle className="w-4 h-4 text-[#C2410C] shrink-0" aria-hidden="true" />
          <span>{studioError}</span>
        </div>
      )}

      {/* TAB A: REWRITE AN ANSWER */}
      <div
        role="tabpanel"
        id="studio-panel-rewrite"
        aria-labelledby="studio-tab-rewrite"
        hidden={activeTab !== "rewrite"}
        className="space-y-4"
      >
        {activeTab === "rewrite" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4">
              <div className="space-y-0.5 min-w-0">
                <p className="text-[14px] font-semibold text-[#111111]">
                  On-Demand AI Answer Upgrade &amp; Response Structure Guide
                </p>
                <p className="text-[13px] text-[#555555]">
                  Preserves your valid points while weaving in missing concepts cleanly. Cached once generated.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateRewrite}
                disabled={rewriteLoading}
                className="ps-btn ps-btn-primary ps-btn-sm shrink-0 disabled:opacity-60"
              >
                <Sparkles className={`w-3.5 h-3.5 text-[#FF6B2C] ${rewriteLoading ? "animate-spin" : ""}`} aria-hidden="true" />
                <span>
                  {rewriteLoading
                    ? "Generating upgrade..."
                    : savedRewrite
                    ? "Load saved rewrite"
                    : "Generate AI Rewrite"}
                </span>
              </button>
            </div>

            {/* Preserved Original Answer */}
            <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B]">
                Preserved Original Answer (Read-Only Historical Record)
              </h3>
              <FormattedAnswer text={origAnswerText} emptyFallback="No original response recorded." />
            </div>

            {savedRewrite ? (
              <div className="space-y-4">
                {Array.isArray(savedRewrite.structure_guide) && savedRewrite.structure_guide.length > 0 && (
                  <div className="rounded-xl bg-white border border-[#E5E5E5] p-4 space-y-2.5">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C2410C]">
                      How to Structure a Stronger Response
                    </h3>
                    <ol className="space-y-2 text-[14px] text-[#111111]">
                      {savedRewrite.structure_guide.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-md bg-[#FFF4EE] border border-[#FFD4C0] text-[#C2410C] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {idx + 1}
                          </span>
                          <span>{step.replace(/^Step\s+\d+:\s*/i, "")}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="rounded-xl bg-emerald-50/40 border border-emerald-200 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[14px] font-bold text-[#111111]">AI-Assisted Upgraded Answer</h3>
                      {savedRewrite.cached && (
                        <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                          Cached
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(savedRewrite.improved_answer, "rewrite")}
                      className="ps-btn ps-btn-secondary ps-btn-sm min-h-[32px] text-[12px]"
                    >
                      {copiedId === "rewrite" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <FormattedAnswer text={savedRewrite.improved_answer} />

                  {savedRewrite.why_stronger && (
                    <p className="text-[13px] text-[#555555] pt-2.5 border-t border-emerald-200/70 leading-relaxed">
                      <strong className="font-semibold text-[#111111]">Why this works better:</strong>{" "}
                      {savedRewrite.why_stronger}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-5 py-6 text-center text-[13px] text-[#555555]">
                Click <strong className="font-semibold text-[#111111]">Generate AI Rewrite</strong> above when ready — AI rewrites run only on demand so you control token usage.
              </div>
            )}
          </>
        )}
      </div>

      {/* TAB B: COMPARE ANSWERS SIDE-BY-SIDE */}
      <div
        role="tabpanel"
        id="studio-panel-compare"
        aria-labelledby="studio-tab-compare"
        hidden={activeTab !== "compare"}
        className="space-y-4"
      >
        {activeTab === "compare" && (
          <>
            {!savedRewrite && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-[#FFF4EE] border border-[#FFD4C0] p-4 text-[13px] text-[#111111]">
                <span className="leading-relaxed">
                  Comparing against the rubric benchmark answer. Generate a tailored AI rewrite to compare an upgrade of your exact phrasing.
                </span>
                <button
                  type="button"
                  onClick={handleGenerateRewrite}
                  disabled={rewriteLoading}
                  className="ps-btn ps-btn-primary ps-btn-sm shrink-0"
                >
                  {rewriteLoading ? "Generating..." : "Generate rewrite"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E5E5]">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555555]">
                    Your Original Answer
                  </h3>
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border tabular-nums ${origTone.badge}`}>
                    {origTechFail ? "Capture failure" : `${origScore ?? 0}/100`}
                  </span>
                </div>
                <FormattedAnswer text={origAnswerText} emptyFallback="No original response recorded." />
              </div>

              <div className="rounded-xl bg-emerald-50/40 border border-emerald-200 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-200/70">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-900">
                    {savedRewrite ? "Improved AI Rewrite" : "Ideal Reference Benchmark"}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                    Target 4/4
                  </span>
                </div>
                <FormattedAnswer text={compareTargetText} emptyFallback="Reference unavailable." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-2.5">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555555]">
                  Key Improvements Highlighted
                </h4>
                <ul className="space-y-2 text-[13px] text-[#111111]">
                  {(compareImprovements.length > 0
                    ? compareImprovements
                    : ["Tightens structure, accuracy, and edge-case reasoning."]
                  ).map((imp, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-4 space-y-2.5">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555555]">
                  Missing Concepts Addressed &amp; Why Stronger
                </h4>
                {compareAddressed.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {compareAddressed.map((c, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-[12px] font-medium text-emerald-800"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-[13px] text-[#555555] leading-relaxed pt-0.5">{compareWhyStronger}</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* TAB C: ATTEMPT THE QUESTION AGAIN */}
      <div
        role="tabpanel"
        id="studio-panel-retry"
        aria-labelledby="studio-tab-retry"
        hidden={activeTab !== "retry"}
        className="space-y-4"
      >
        {activeTab === "retry" && (
          <>
            <form onSubmit={handlePracticeSubmit} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="studio-practice-textarea"
                  className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555555]"
                >
                  Write or Dictate a New Practice Attempt
                </label>
                <button
                  type="button"
                  onClick={toggleVoiceDictation}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                    isRecordingVoice
                      ? "bg-red-600 text-white border-red-600"
                      : "bg-[#FAFAFA] text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
                  }`}
                >
                  {isRecordingVoice ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Stop dictation</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#FF6B2C]" aria-hidden="true" />
                      <span>Voice dictation</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                id="studio-practice-textarea"
                rows={5}
                value={practiceText}
                onChange={(e) => setPracticeText(e.target.value)}
                placeholder="Type your revised answer (you can include ```code``` blocks if needed). Evaluated against the exact original rubric without modifying your historical score..."
                className="w-full rounded-lg bg-[#FAFAFA] border border-[#D4D4D8] p-3.5 text-[14px] text-[#111111] placeholder:text-[#6B6B6B] focus:bg-white focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]/25 leading-[1.6] transition-colors"
              />

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-[12px] text-[#6B6B6B]">
                  Evaluated separately under Rubric v{activeQuestion.rubric_version || "2026.1"}. Your original report remains untouched.
                </span>
                <button
                  type="submit"
                  disabled={retryLoading || !practiceText.trim()}
                  className="ps-btn ps-btn-primary ps-btn-sm disabled:opacity-50 shrink-0"
                >
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{retryLoading ? "Evaluating..." : "Evaluate practice attempt"}</span>
                </button>
              </div>
            </form>

            {latestRetry && (
              <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E5E5E5]">
                  <div>
                    <h3 className="text-[14px] font-bold text-[#111111]">
                      Original vs Practice Comparison
                    </h3>
                    <p className="text-[12px] text-[#6B6B6B]">
                      Original score and answer remain preserved in Sections 01 and 02.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#E5E5E5] text-[12px] font-medium text-[#555555] tabular-nums">
                      Original: {origTechFail ? "Excluded" : `${origScore ?? 0}/100`}
                    </span>
                    <span className="text-[#6B6B6B]" aria-hidden="true">→</span>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#111111] text-[12px] font-semibold text-[#111111] tabular-nums">
                      Practice: {latestRetry.score_100}/100 ({latestRetry.rating_0_4}/4)
                    </span>
                    {!origTechFail && typeof latestRetry.score_delta_100 === "number" && (
                      <span
                        className={`px-2.5 py-1 rounded-md text-[12px] font-semibold border tabular-nums ${
                          latestRetry.score_delta_100 > 0
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : latestRetry.score_delta_100 < 0
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-white text-[#555555] border-[#E5E5E5]"
                        }`}
                      >
                        {latestRetry.score_delta_100 > 0 ? `+${latestRetry.score_delta_100}` : latestRetry.score_delta_100} pts
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-[14px] text-[#111111] leading-relaxed">{latestRetry.reasoning}</p>

                {Array.isArray(latestRetry.newly_addressed_concepts) &&
                  latestRetry.newly_addressed_concepts.length > 0 && (
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                      <p className="text-[12px] font-semibold text-emerald-900 mb-1.5">
                        Newly covered concepts in practice:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {latestRetry.newly_addressed_concepts.map((c, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-[12px] font-medium text-emerald-800"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {Array.isArray(latestRetry.dimension_deltas) && latestRetry.dimension_deltas.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {latestRetry.dimension_deltas.map((dd) => (
                      <div
                        key={dd.key}
                        className="rounded-lg bg-white border border-[#E5E5E5] px-3 py-2 flex items-center justify-between text-[12px]"
                      >
                        <span className="font-medium text-[#111111] truncate pr-2">{dd.label}</span>
                        <span className="font-semibold tabular-nums shrink-0 text-[#111111]">
                          {dd.practiceScore100}/100{" "}
                          <span className={dd.delta100 >= 0 ? "text-emerald-700" : "text-red-700"}>
                            ({dd.delta100 >= 0 ? `+${dd.delta100}` : dd.delta100})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {Array.isArray(latestRetry.improvements) && latestRetry.improvements.length > 0 && (
                  <div className="text-[13px] text-[#555555]">
                    <span className="font-semibold text-[#111111]">Next polish tip: </span>
                    {latestRetry.improvements.join(" ")}
                  </div>
                )}
              </div>
            )}

            {savedRetries.length > 1 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B] flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous Practice Attempts ({savedRetries.length})</span>
                </h4>
                <div className="space-y-2">
                  {savedRetries.slice(1).map((att) => (
                    <div
                      key={att.attempt_id}
                      className="rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]"
                    >
                      <span className="text-[#555555] truncate max-w-xl">
                        {att.transcript}
                      </span>
                      <span className="font-semibold text-[#111111] tabular-nums shrink-0">
                        {att.score_100}/100 ({att.score_delta_100 >= 0 ? `+${att.score_delta_100}` : att.score_delta_100})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
