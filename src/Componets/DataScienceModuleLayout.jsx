import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Layers,
  LineChart,
  ListChecks,
  TrendingUp,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";

export default function DataScienceModuleLayout({
  moduleId,
  orangeBadge,
  emeraldBadge,
  title,
  description,
  sectionsComponent,
  explorerTabLabel,
  explorerHeading,
  explorerDetailsSuffix = "Key Principles",
  explorerItems = [],
  explorerGridClass,
  labTabLabel,
  labHeading,
  labItems = [],
  formulasTabLabel,
  formulasHeading,
  formulasSnippet = "",
  quizTabLabel,
  quizHeading,
  quizQuestions = [],
  prevNav,
  nextNav,
}) {
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("explorer");
  const [selectedExplorerId, setSelectedExplorerId] = useState(
    explorerItems[0]?.id || ""
  );
  const [checkedLabItems, setCheckedLabItems] = useState(() => {
    try {
      const saved = localStorage.getItem(`prepspaces_ds_labs_${moduleId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const firstExplorerId = explorerItems[0]?.id || "";

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveTab("curriculum");
    setActiveWorkbenchTab("explorer");
    setSelectedExplorerId(firstExplorerId);
    setAnswers({});
    setShowResults(false);
    try {
      const saved = localStorage.getItem(`prepspaces_ds_labs_${moduleId}`);
      setCheckedLabItems(saved ? JSON.parse(saved) : {});
    } catch {
      setCheckedLabItems({});
    }
  }, [moduleId, firstExplorerId]);

  const toggleLabItem = (id) => {
    setCheckedLabItems((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(
          `prepspaces_ds_labs_${moduleId}`,
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const completedLabItems = labItems.filter((e) => checkedLabItems[e.id]).length;

  const handleSelectAnswer = (qId, optionIdx) => {
    if (showResults) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setShowResults(false);
  };

  const scoreCount = quizQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const activeExplorerItem =
    explorerItems.find((item) => item.id === selectedExplorerId) ||
    explorerItems[0] || { title: "", summary: "", details: [] };

  const gridClass =
    explorerGridClass ||
    (explorerItems.length >= 5
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      : "grid-cols-1 md:grid-cols-3 gap-3");

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-sans overflow-x-clip">
      <ModuleNav track="data-science" currentModuleId={moduleId} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 min-w-0">
        {/* Header — Homepage-matched clean editorial shell */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[#555555] break-words max-w-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
              <span>{orangeBadge}</span>
            </span>
            <span className="rounded-md bg-[#F4F4F5] border border-[#E5E5E5] px-2.5 py-0.5 text-[11px] font-mono text-[#555555] font-medium break-words max-w-full">
              {emeraldBadge}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#111111] tracking-tight break-words">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#555555] max-w-3xl">
            {description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-[#E5E5E5] pt-0 -mb-6 sm:-mb-8">
            <button
              type="button"
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 py-3.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === "curriculum"
                  ? "border-[#111111] text-[#111111]"
                  : "border-transparent text-[#555555] hover:text-[#111111]"
              }`}
            >
              <BookOpen size={15} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 py-3.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === "workbench"
                  ? "border-[#111111] text-[#111111]"
                  : "border-transparent text-[#555555] hover:text-[#111111]"
              }`}
            >
              <LineChart size={15} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          sectionsComponent
        ) : (
          <div className="space-y-8 min-w-0">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                type="button"
                onClick={() => setActiveWorkbenchTab("explorer")}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeWorkbenchTab === "explorer"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5] hover:text-[#111111]"
                }`}
              >
                {explorerTabLabel}
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5] hover:text-[#111111]"
                }`}
              >
                {labTabLabel}
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5] hover:text-[#111111]"
                }`}
              >
                {formulasTabLabel}
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5] hover:text-[#111111]"
                }`}
              >
                {quizTabLabel}
              </button>
            </div>

            {activeWorkbenchTab === "explorer" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C] shrink-0" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    {explorerHeading}
                  </h2>
                </div>

                <div className={gridClass}>
                  {explorerItems.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setSelectedExplorerId(item.id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        (activeExplorerItem?.id || "") === item.id
                          ? "border-[#111111] bg-[#F4F4F5]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#555555] mt-1">
                        {item.summary}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activeExplorerItem.title} &mdash; {explorerDetailsSuffix}
                  </div>
                  <ul className="space-y-2">
                    {(activeExplorerItem.details || []).map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#555555]"
                      >
                        <CheckCircle2
                          size={16}
                          className="text-emerald-600 shrink-0 mt-0.5"
                        />
                        <span className="break-words min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "lab" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#FF6B2C] shrink-0" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      {labHeading}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabItems} / {labItems.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {labItems.map((item) => {
                    const checked = Boolean(checkedLabItems[item.id]);
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => toggleLabItem(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={
                            checked
                              ? "text-emerald-600 shrink-0"
                              : "text-neutral-300 shrink-0"
                          }
                        />
                        <span
                          className={`text-xs sm:text-sm font-medium break-words min-w-0 ${
                            checked ? "text-emerald-950" : "text-[#555555]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "formulas" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="text-[#FF6B2C] shrink-0" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    {formulasHeading}
                  </h2>
                </div>
                <div className="rounded-xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto max-w-full">
                  <pre className="whitespace-pre leading-relaxed">
                    {formulasSnippet}
                  </pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C] shrink-0" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      {quizHeading}
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {quizQuestions.length} (
                        {Math.round((scoreCount / quizQuestions.length) * 100)}%)
                      </span>
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={
                        Object.keys(answers).length < quizQuestions.length
                      }
                      className="px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Submit Assessment ({Object.keys(answers).length}/
                      {quizQuestions.length})
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[#E5E5E5] p-5 space-y-3 bg-[#FAFAFA]"
                      >
                        <div className="font-bold text-sm sm:text-base text-[#111111] break-words">
                          Q{idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle =
                              "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle =
                                  "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (
                                selected &&
                                optIdx !== q.correctIndex
                              ) {
                                btnStyle =
                                  "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle =
                                "border-[#FF6B2C] bg-orange-50 text-[#111111] font-semibold";
                            }

                            return (
                              <button
                                type="button"
                                key={optIdx}
                                onClick={() => handleSelectAnswer(q.id, optIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${btnStyle}`}
                              >
                                {showResults && optIdx === q.correctIndex && (
                                  <CheckCircle2
                                    size={16}
                                    className="text-emerald-600 shrink-0"
                                  />
                                )}
                                {showResults &&
                                  selected &&
                                  optIdx !== q.correctIndex && (
                                    <XCircle
                                      size={16}
                                      className="text-rose-500 shrink-0"
                                    />
                                  )}
                                <span className="break-words min-w-0">
                                  {opt}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {showResults && q.explanation && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                : "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"
                            }`}
                          >
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E5E5E5]">
          {prevNav ? (
            <Link
              to={prevNav.route}
              replace
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer text-left max-w-full"
            >
              <ArrowLeft size={16} className="shrink-0" />
              <span className="break-words">{prevNav.label}</span>
            </Link>
          ) : (
            <div />
          )}

          {nextNav && (
            <Link
              to={nextNav.route}
              replace
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer text-left max-w-full"
            >
              <span className="break-words">{nextNav.label}</span>
              <ArrowRight size={16} className="shrink-0" />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
