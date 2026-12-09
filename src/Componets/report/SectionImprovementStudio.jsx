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
        className="bg-white rounded-2xl border border-[#e7e3da] shadow-sm p-5 sm:p-7 space-y-4"
      >
        <div id="heading-section-04">
          <SectionHeader
            sectionNumber="04"
            title="ANSWER IMPROVEMENT STUDIO"
            subtitle="Improve your answers"
          />
        </div>
        <p className="text-sm text-zinc-600">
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
    savedRewrite?.key_improvements || activeQuestion.improvements || [];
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
      className="bg-white rounded-2xl border border-[#e7e3da] shadow-sm p-5 sm:p-7 space-y-6"
    >
      <div id="heading-section-04">
        <SectionHeader
          sectionNumber="04"
          title="ANSWER IMPROVEMENT STUDIO"
          subtitle="Improve your answers"
          rightSlot={
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#faf8f4] border border-[#e7e3da] text-xs font-medium text-zinc-700">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              Original interview record is immutable
            </span>
          }
        />
      </div>

      {/* Question Selector Bar */}
      <div className="rounded-2xl bg-[#faf8f4] border border-[#e7e3da] p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <label htmlFor="studio-question-select" className="text-xs font-bold uppercase tracking-wider text-zinc-600">
            Select Question to Improve
          </label>
          <span className={`self-start sm:self-auto px-2.5 py-0.5 rounded-full text-xs font-bold border ${origTone.badge}`}>
            {origTechFail || origScore === null || origScore === undefined
              ? "Original: Capture Issue (Excluded)"
              : `Original Score: ${origScore}/100 (${activeQuestion.rating_0_4}/4)`}
          </span>
        </div>

        <select
          id="studio-question-select"
          value={activeQId}
          onChange={(e) => {
            setStudioError(null);
            onSelectQuestionId?.(e.target.value);
          }}
          className="w-full min-h-[44px] rounded-xl bg-white border border-[#e7e3da] px-3.5 py-2 text-sm font-medium text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#f97316]"
        >
          {questions.map((q, idx) => (
            <option key={q.questionId} value={q.questionId}>
              Q{q.questionNumber || idx + 1} · {q.topic || "Topic"} —{" "}
              {q.score_100 !== null && q.score_100 !== undefined ? `${q.score_100}/100` : "Excluded"} —{" "}
              {String(q.question || q.questionText || "").slice(0, 75)}
            </option>
          ))}
        </select>

        <p className="text-sm font-bold text-zinc-900 leading-snug pt-1">
          {activeQuestion.question || activeQuestion.questionText}
        </p>
      </div>

      {/* Studio Mode Tabs */}
      <div
        role="tablist"
        aria-label="Answer Improvement Studio tools"
        className="flex flex-wrap gap-2 border-b border-[#e7e3da] pb-1"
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
              className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316] ${
                selected
                  ? "border-[#f97316] text-zinc-900 bg-orange-50/60 border-x border-t border-x-[#e7e3da] border-t-[#e7e3da]"
                  : "border-transparent text-zinc-600 hover:text-zinc-900 hover:bg-[#faf8f4]"
              }`}
            >
              <Icon className={`w-4 h-4 ${selected ? "text-[#f97316]" : "text-zinc-500"}`} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {studioError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2.5 text-xs sm:text-sm text-rose-800"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{studioError}</span>
        </div>
      )}

      {/* TAB A: REWRITE AN ANSWER */}
      <div
        role="tabpanel"
        id="studio-panel-rewrite"
        aria-labelledby="studio-tab-rewrite"
        hidden={activeTab !== "rewrite"}
        className="space-y-5"
      >
        {activeTab === "rewrite" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-[#faf8f4] border border-[#e7e3da] p-4">
              <div className="text-xs sm:text-sm text-zinc-700">
                <p className="font-semibold text-zinc-900">
                  On-Demand AI Answer Upgrade & Response Structure Guide
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Preserves your valid points while weaving in missing concepts cleanly. Cached once generated.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateRewrite}
                disabled={rewriteLoading}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 min-h-[42px] rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className={`w-4 h-4 ${rewriteLoading ? "animate-spin" : ""}`} aria-hidden="true" />
                {rewriteLoading
                  ? "Generating Upgrade..."
                  : savedRewrite
                  ? "Load Saved AI Rewrite"
                  : "Generate AI Rewrite"}
              </button>
            </div>

            {/* Preserved Original Answer */}
            <div className="rounded-xl bg-[#faf8f4] border border-[#e7e3da] p-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Preserved Original Answer (Read-Only Historical Record)
              </h3>
              <FormattedAnswer text={activeQuestion.student_answer} emptyFallback="No original response recorded." />
            </div>

            {savedRewrite ? (
              <div className="space-y-4">
                {/* Structure Guide */}
                {Array.isArray(savedRewrite.structure_guide) && savedRewrite.structure_guide.length > 0 && (
                  <div className="rounded-xl bg-white border border-[#e7e3da] p-4 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#ea580c]">
                      How to Structure a Stronger Response
                    </h3>
                    <ol className="space-y-2 text-xs sm:text-sm text-zinc-800">
                      {savedRewrite.structure_guide.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-orange-100 text-[#ea580c] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{step.replace(/^Step\s+\d+:\s*/i, "")}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Rewritten Answer Card */}
                <div className="rounded-2xl bg-emerald-50/40 border border-emerald-200 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-zinc-900">AI-Assisted Upgraded Answer</h3>
                      {savedRewrite.cached && (
                        <span className="px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-[11px] font-medium text-emerald-700">
                          Cached
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(savedRewrite.improved_answer, "rewrite")}
                      className="inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg bg-white border border-[#e7e3da] hover:border-zinc-400 text-xs font-medium text-zinc-700 cursor-pointer"
                    >
                      {copiedId === "rewrite" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <FormattedAnswer text={savedRewrite.improved_answer} />

                  {savedRewrite.why_stronger && (
                    <p className="text-xs sm:text-sm text-zinc-700 pt-2 border-t border-emerald-200/70">
                      <strong>Why this works better:</strong> {savedRewrite.why_stronger}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#d6d0c4] bg-[#faf8f4]/60 p-6 text-center text-sm text-zinc-600">
                Click <strong>Generate AI Rewrite</strong> above when ready — AI rewrites run only on demand so you control token usage.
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
        className="space-y-5"
      >
        {activeTab === "compare" && (
          <>
            {!savedRewrite && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl bg-orange-50/70 border border-orange-200 p-3.5 text-xs text-zinc-800">
                <span>
                  Currently comparing against the rubric benchmark answer. Generate a tailored AI rewrite to compare a personalized upgrade of your exact phrasing.
                </span>
                <button
                  type="button"
                  onClick={handleGenerateRewrite}
                  disabled={rewriteLoading}
                  className="shrink-0 px-3.5 min-h-[36px] rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold cursor-pointer"
                >
                  {rewriteLoading ? "Generating..." : "Generate Personalized Rewrite"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#faf8f4] border border-[#e7e3da] p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e7e3da]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Your Original Answer
                  </h3>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${origTone.badge}`}>
                    {origTechFail ? "Capture Failure" : `${origScore ?? 0}/100`}
                  </span>
                </div>
                <FormattedAnswer text={activeQuestion.student_answer} emptyFallback="No original response recorded." />
              </div>

              <div className="rounded-2xl bg-emerald-50/40 border border-emerald-200 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-200/70">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                    {savedRewrite ? "Improved AI Rewrite" : "Ideal Reference Benchmark"}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-[11px] font-bold text-emerald-700">
                    Target 4/4
                  </span>
                </div>
                <FormattedAnswer text={compareTargetText} emptyFallback="Reference unavailable." />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white border border-[#e7e3da] p-4 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Key Improvements Highlighted
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-zinc-800">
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

              <div className="rounded-xl bg-white border border-[#e7e3da] p-4 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Missing Concepts Addressed & Why Stronger
                </h4>
                {compareAddressed.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {compareAddressed.map((c, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed pt-1">{compareWhyStronger}</p>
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
        className="space-y-5"
      >
        {activeTab === "retry" && (
          <>
            <form onSubmit={handlePracticeSubmit} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="studio-practice-textarea" className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Write or Dictate a New Practice Attempt
                </label>
                <button
                  type="button"
                  onClick={toggleVoiceDictation}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isRecordingVoice
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-[#faf8f4] text-zinc-800 border-[#e7e3da] hover:border-zinc-400"
                  }`}
                >
                  {isRecordingVoice ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                      Stop Dictation
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 text-[#f97316]" aria-hidden="true" />
                      Voice Dictation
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
                className="w-full rounded-xl bg-white border border-[#e7e3da] p-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] leading-relaxed"
              />

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-xs text-zinc-500">
                  Evaluated separately under Rubric v{activeQuestion.rubric_version || "2026.1"}. Your original interview report remains untouched.
                </span>
                <button
                  type="submit"
                  disabled={retryLoading || !practiceText.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 min-h-[42px] rounded-xl bg-zinc-900 hover:bg-[#f97316] text-white text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  {retryLoading ? "Evaluating Practice..." : "Evaluate Practice Attempt"}
                </button>
              </div>
            </form>

            {/* Latest Practice Delta vs Immutable Original */}
            {latestRetry && (
              <div className="rounded-2xl bg-[#faf8f4] border border-[#e7e3da] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#e7e3da]">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900">
                      Original vs Practice Comparison
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Original interview score and answer remain preserved in Section 01 and Section 02.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-[#e7e3da] text-xs font-semibold text-zinc-700">
                      Original: {origTechFail ? "Excluded" : `${origScore ?? 0}/100`}
                    </span>
                    <span className="text-zinc-400" aria-hidden="true">→</span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-zinc-900 text-xs font-bold text-zinc-900">
                      Practice: {latestRetry.score_100}/100 ({latestRetry.rating_0_4}/4)
                    </span>
                    {!origTechFail && typeof latestRetry.score_delta_100 === "number" && (
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                          latestRetry.score_delta_100 > 0
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : latestRetry.score_delta_100 < 0
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-zinc-100 text-zinc-700 border-zinc-200"
                        }`}
                      >
                        {latestRetry.score_delta_100 > 0 ? `+${latestRetry.score_delta_100}` : latestRetry.score_delta_100} pts
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-zinc-800 leading-relaxed">{latestRetry.reasoning}</p>

                {Array.isArray(latestRetry.newly_addressed_concepts) &&
                  latestRetry.newly_addressed_concepts.length > 0 && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                      <p className="text-xs font-bold text-emerald-900 mb-1.5">
                        Newly Covered Concepts in Practice:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {latestRetry.newly_addressed_concepts.map((c, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-xs font-medium text-emerald-800"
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
                        className="rounded-xl bg-white border border-[#e7e3da] px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <span className="font-medium text-zinc-800 truncate pr-2">{dd.label}</span>
                        <span className="font-bold tabular-nums shrink-0 text-zinc-900">
                          {dd.practiceScore100}/100{" "}
                          <span className={dd.delta100 >= 0 ? "text-emerald-700" : "text-rose-700"}>
                            ({dd.delta100 >= 0 ? `+${dd.delta100}` : dd.delta100})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {Array.isArray(latestRetry.improvements) && latestRetry.improvements.length > 0 && (
                  <div className="text-xs text-zinc-700">
                    <span className="font-bold text-zinc-900">Next polish tip: </span>
                    {latestRetry.improvements.join(" ")}
                  </div>
                )}
              </div>
            )}

            {/* Saved Practice Attempts History */}
            {savedRetries.length > 1 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" aria-hidden="true" />
                  Previous Practice Attempts ({savedRetries.length})
                </h4>
                <div className="space-y-2">
                  {savedRetries.slice(1).map((att) => (
                    <div
                      key={att.attempt_id}
                      className="rounded-xl bg-[#faf8f4] border border-[#e7e3da] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-zinc-700 truncate max-w-xl">
                        {att.transcript}
                      </span>
                      <span className="font-bold text-zinc-900 shrink-0">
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
