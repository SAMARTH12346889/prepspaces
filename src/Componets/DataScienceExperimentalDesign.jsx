import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import DataScienceExperimentalDesignSections from "./DataScienceExperimentalDesignSections";

const EXPERIMENT_PILLARS = [
  {
    id: "randomization_blocking",
    title: "1. Randomization, Blocking & Factorial",
    summary: "Simple, block, stratified, and persistent randomization; 2×2 factorial main & interaction effects.",
    details: [
      "Randomization balances known and unknown confounders on average; persistent hashing prevents users flipping versions.",
      "Blocking / stratification groups similar units (e.g., Mobile vs Desktop) before randomization to reduce variance.",
      "Factorial designs test multiple factors simultaneously to uncover both main effects and interaction effects.",
    ],
  },
  {
    id: "metrics_ab",
    title: "2. ATE, ITT & A/B Lifecycle",
    summary: "Potential outcomes, Intent-to-Treat, primary/secondary/guardrail metrics, A/A tests, and SRM.",
    details: [
      "ATE = E[Y(1) − Y(0)] estimated by Ȳ_T − Ȳ_C; Intent-to-Treat (ITT) preserves randomization.",
      "Define Primary metric, Secondary metrics, and Guardrail metrics (latency, refunds, errors) before launch.",
      "Use A/A tests to validate tracking and check Sample Ratio Mismatch (SRM) before trusting results.",
    ],
  },
  {
    id: "mde_sequential",
    title: "3. MDE, Power, Sequential & Validity",
    summary: "Two-proportion sample size, avoiding continuous peeking, alpha spending, CUPED, and 4 validities.",
    details: [
      "Smaller MDEs require dramatically larger samples (10%→12%: ~3,840/group; 10%→10.5%: ~58,800/group).",
      "Never stop early simply because p < 0.05 on a peek; use fixed-horizon or group sequential alpha-spending.",
      "Protect Internal, External, Construct, and Statistical Conclusion validity; CUPED reduces variance using pre-experiment data.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds09_lab1", label: "Lab 1: Design a Website Conversion A/B test (hypotheses, unit, primary metric, absolute & relative lift)" },
  { id: "ds09_lab2", label: "Lab 2: Simulate 10,000-user simple, persistent SHA-256, and device-stratified randomization; check SRM" },
  { id: "ds09_lab3", label: "Lab 3: Construct a 2×2 factorial experiment and compute main effects and interaction effects" },
  { id: "ds09_lab4", label: "Lab 4: Design a counterbalanced repeated-measures usability study (A→B vs B→A)" },
  { id: "ds09_lab5", label: "Lab 5: Calculate MDE & required sample sizes across 2 pp, 1 pp, and 0.5 pp improvements" },
  { id: "ds09_lab6", label: "Lab 6: Complete end-to-end Online Product A/B Testing Project with instrumentation & guardrail checks" },
];

const FORMULAS_SNIPPET = `Treatment Effects & Conversion:
  Absolute Effect   = p_T − p_C
  Relative Lift     = ((p_T − p_C) / p_C) × 100
  ATE               = E[Y(1) − Y(0)]   |   ATE_hat = Ȳ_T − Ȳ_C
  Conversion Rate   = (Conversions / Eligible Users) × 100
  Revenue Per User  = Total Revenue / Eligible Users

Factorial & Sample Size:
  Full Factorial    = ∏ L_i   (e.g., 2 × 2 = 4,  2^3 = 8)
  2-Prop Sample Size:
    n = [ z_(1−α/2) √(2 p̄(1−p̄)) + z_(1−β) √(p₁(1−p₁) + p₂(1−p₂)) ]² / (p₂ − p₁)²
    (p₁=0.10, p₂=0.12, α=0.05, 80% power -> n ≈ 3,840 per group)

Covariate Adjustment:
  Y_i = β₀ + β₁ T_i + β₂ X_i + ε_i   (CUPED uses pre-experiment X_i)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main purpose of randomization?",
    options: [
      "To guarantee identical outcomes",
      "To reduce systematic differences between experimental groups",
      "To increase the conversion rate",
      "To eliminate the need for measurement",
    ],
    correctIndex: 1,
    explanation:
      "Randomization distributes both known and unknown participant characteristics across groups on average, reducing systematic bias.",
  },
  {
    id: 2,
    question: "What is the control group?",
    options: [
      "The group receiving the new intervention",
      "The group removed from the analysis",
      "The comparison group receiving the existing or defined baseline condition",
      "The group with the highest conversion rate",
    ],
    correctIndex: 2,
    explanation:
      "The control group provides the baseline experience against which the treatment group is compared.",
  },
  {
    id: 3,
    question: "What does a 2×2 factorial design investigate?",
    options: [
      "Two factors, each with two levels",
      "Two participants and two outcomes",
      "Two repeated measurements",
      "Two different sample sizes",
    ],
    correctIndex: 0,
    explanation:
      "A 2×2 factorial design tests all 4 combinations of two factors, each having two levels.",
  },
  {
    id: 4,
    question: "What is an interaction effect?",
    options: [
      "A missing value",
      "When one factor's effect depends on another factor's level",
      "A difference caused only by sample size",
      "A random assignment error",
    ],
    correctIndex: 1,
    explanation:
      "An interaction occurs when the impact of one factor changes depending on the level of a second factor.",
  },
  {
    id: 5,
    question: "What is the primary purpose of an MDE?",
    options: [
      "To describe the maximum possible effect",
      "To define the smallest effect the experiment is designed to detect",
      "To calculate the number of website visitors per day",
      "To eliminate Type I errors",
    ],
    correctIndex: 1,
    explanation:
      "The Minimum Detectable Effect (MDE) is the smallest meaningful treatment effect the experiment is powered to detect.",
  },
  {
    id: 6,
    question: "Why is repeatedly checking ordinary p-values risky?",
    options: [
      "It always increases sample size",
      "It reduces the number of participants",
      "It can inflate the overall false-positive probability",
      "It eliminates randomization",
    ],
    correctIndex: 2,
    explanation:
      "Continuous peeking and stopping when p < 0.05 inflates the Type I error rate; use fixed-horizon or alpha-spending sequential methods.",
  },
  {
    id: 7,
    question: "What does intent-to-treat analysis preserve?",
    options: [
      "Only the data from successful participants",
      "The original randomized group assignments",
      "Only participants who completed the intervention",
      "Only statistically significant outcomes",
    ],
    correctIndex: 1,
    explanation:
      "Intent-to-treat (ITT) analyses participants according to their original randomized assignment, preserving group comparability.",
  },
  {
    id: 8,
    question: "Which metric category helps detect unintended negative effects?",
    options: [
      "Primary metrics",
      "Guardrail metrics",
      "Decorative metrics",
      "Randomization metrics",
    ],
    correctIndex: 1,
    explanation:
      "Guardrail metrics (such as page load time, refunds, or error rates) detect harmful side effects even when the primary metric improves.",
  },
];

export default function DataScienceExperimentalDesign() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("randomization_blocking");
  const [checkedLabItems, setCheckedLabItems] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabItem = (id) => {
    setCheckedLabItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabItems = LAB_CHECKLIST_ITEMS.filter((e) => checkedLabItems[e.id]).length;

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

  const scoreCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const activePillar =
    EXPERIMENT_PILLARS.find((p) => p.id === selectedPillar) || EXPERIMENT_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="experimental-design-ab-testing" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS09 &middot; Phase 3 — Statistical Inference &amp; Experimental Methods
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              EXPERIMENTAL DESIGN &middot; A/B TESTING &middot; FACTORIAL &middot; MDE &middot; SEQUENTIAL
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS09 &mdash; Experimental Design &amp; A/B Testing
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Intermediate to Advanced &middot; Phase 3 — Statistical Inference &amp; Experimental Methods. Design randomized controlled experiments, implement persistent A/B assignment, run factorial and repeated-measures studies, calculate MDE and sample sizes, and avoid peeking and validity traps.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-stone-200 pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#f97316] text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              <LineChart size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataScienceExperimentalDesignSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("pillars")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "pillars"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. Experimentation Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS09 Practical Labs Checklist (6 Labs)
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. A/B Testing &amp; Sample Size Formulas
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Module Knowledge Check (8 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Experimental Design &amp; A/B Testing Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {EXPERIMENT_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{pillar.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{pillar.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activePillar.title} &mdash; Key Principles
                  </div>
                  <ul className="space-y-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-stone-700">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "lab" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DS09 Practical Labs &amp; End-to-End A/B Testing Project
                    </h2>
                  </div>
                  <span className="rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs font-bold text-stone-700">
                    {completedLabItems} / {LAB_CHECKLIST_ITEMS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {LAB_CHECKLIST_ITEMS.map((item) => {
                    const checked = Boolean(checkedLabItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabItem(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-stone-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-stone-700"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "formulas" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    DS09 &mdash; A/B Testing &amp; Sample Size Formulas
                  </h2>
                </div>
                <div className="rounded-2xl bg-stone-900 text-stone-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DS09 &mdash; Module Knowledge Check
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Submit Answers ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="rounded-2xl border border-stone-200 p-5 space-y-3 bg-stone-50/50">
                        <div className="font-bold text-sm sm:text-base text-stone-900">
                          Q{idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle = "border-stone-200 bg-white text-stone-700 hover:bg-stone-50";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (selected && optIdx !== q.correctIndex) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle = "border-[#f97316] bg-orange-50 text-stone-900 font-semibold";
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectAnswer(q.id, optIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${btnStyle}`}
                              >
                                {showResults && optIdx === q.correctIndex && (
                                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                )}
                                {showResults && selected && optIdx !== q.correctIndex && (
                                  <XCircle size={16} className="text-rose-500 shrink-0" />
                                )}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                : "bg-stone-100 text-stone-800 border border-stone-200"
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
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-stone-200">
          <button
            onClick={() => navigate("/learning/data-science/hypothesis-testing-statistical-decision-making")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS08 — Hypothesis Testing &amp; Statistical Decision-Making</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/causal-inference-observational-studies")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS10 — Causal Inference &amp; Observational Studies</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
