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
import DataScienceCausalInferenceSections from "./DataScienceCausalInferenceSections";

const CAUSAL_PILLARS = [
  {
    id: "po_dags",
    title: "1. Potential Outcomes & DAGs",
    summary: "Counterfactuals Y(1)/Y(0), exchangeability/positivity/consistency/SUTVA, and backdoor criterion.",
    details: [
      "Fundamental problem of causal inference: we observe Y_i(1) or Y_i(0), never both simultaneously.",
      "Adjust for Confounders (A ← X → Y); do NOT adjust for Mediators (A → M → Y) for total effect or Colliders (A → C ← Y).",
      "Estimands: ATE = E[Y(1)−Y(0)], ATT = E[Y(1)−Y(0)|A=1], ATC = E[Y(1)−Y(0)|A=0], CATE(x).",
    ],
  },
  {
    id: "reg_propensity",
    title: "2. Regression & Propensity Scores",
    summary: "Standardization (g-formula), Propensity Score Matching, SMD balance, and IPTW.",
    details: [
      "Propensity score e(X) = P(A=1 | X) summarizes observed pre-treatment covariates for matching or IPTW.",
      "Check common support/overlap and covariate balance (target |SMD| < 0.10).",
      "Both regression adjustment and propensity scores rely on no unmeasured confounding.",
    ],
  },
  {
    id: "quasi_exp",
    title: "3. Quasi-Experiments (IV, DiD, RDD)",
    summary: "Instrumental Variables (2SLS/LATE), Difference-in-Differences, Regression Discontinuity, and sensitivity.",
    details: [
      "IV (Z → A → Y) requires relevance, independence, exclusion restriction, and monotonicity (estimates LATE for compliers).",
      "DiD compares over-time changes under parallel trends and no anticipation.",
      "RDD compares units just above vs below cutoff c (sharp vs fuzzy) under continuity; always run sensitivity & placebo checks.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds10_lab12", label: "Labs 1–2: Association vs Causation & Potential Outcomes simulation (true ATE vs confounded)" },
  { id: "ds10_lab34", label: "Labs 3–4: DAG construction (DAGitty) & Regression Adjustment / g-computation" },
  { id: "ds10_lab5", label: "Lab 5: Propensity Score Matching, common support check & SMD covariate balance" },
  { id: "ds10_lab6", label: "Lab 6: Instrumental Variables (2SLS), weak-instrument check & LATE interpretation" },
  { id: "ds10_lab78", label: "Labs 7–8: Difference-in-Differences (parallel trends) & Regression Discontinuity (bandwidth)" },
  { id: "ds10_lab910", label: "Labs 9–10: Sensitivity/placebo analysis & Complete Observational Causal Research Project" },
];

const FORMULAS_SNIPPET = `Potential Outcomes & Estimands:
  Observed Outcome : Y_i = A_i Y_i(1) + (1 − A_i) Y_i(0)
  ATE              : E[Y(1) − Y(0)]
  ATT / ATC        : E[Y(1) − Y(0) | A = 1]   |   E[Y(1) − Y(0) | A = 0]
  CATE(x)          : E[Y(1) − Y(0) | X = x]

Standardization & Propensity:
  g-formula ATE    : Σ_x [Ê(Y|A=1,X=x) − Ê(Y|A=0,X=x)] · P(X=x)
  Propensity Score : e(X) = P(A = 1 | X)
  IPTW Weights     : w_i = 1/e(X_i) if A_i=1 else 1/(1−e(X_i))
  Balance (SMD)    : (X̄_T − X̄_C) / √((s_T² + s_C²)/2)   [target |SMD| < 0.10]

Quasi-Experimental Estimators:
  Wald / IV (LATE) : (E[Y|Z=1] − E[Y|Z=0]) / (P(A=1|Z=1) − P(A=1|Z=0))
  DiD (2×2)        : (Ȳ_T,post − Ȳ_T,pre) − (Ȳ_C,post − Ȳ_C,pre)
  Sharp RDD        : lim_{x→c+} E[Y|X=x] − lim_{x→c−} E[Y|X=x]`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main difference between association and causation?",
    options: [
      "Association describes a relationship; causation concerns the effect of an intervention",
      "Association always proves causation",
      "Causation is only correlation between two variables",
      "There is no difference",
    ],
    correctIndex: 0,
    explanation:
      "Association P(Y|A) summarizes observed co-variation, whereas causation P(Y|do(A)) concerns what happens under an intervention.",
  },
  {
    id: 2,
    question: "What is a counterfactual?",
    options: [
      "An observed average",
      "The outcome that would have occurred under an alternative treatment condition",
      "A missing dataset column",
      "A regression coefficient",
    ],
    correctIndex: 1,
    explanation:
      "A counterfactual is the unobserved potential outcome a unit would have experienced had it received the alternative treatment.",
  },
  {
    id: 3,
    question: "What does a confounder do?",
    options: [
      "Only influences the outcome",
      "Only influences treatment",
      "Influences both treatment and outcome",
      "Always lies after treatment",
    ],
    correctIndex: 2,
    explanation:
      "A confounder is a common cause of both treatment and outcome (A ← X → Y), creating a non-causal backdoor path.",
  },
  {
    id: 4,
    question: "Which variable is typically not adjusted for when estimating the total treatment effect?",
    options: [
      "A pre-treatment confounder",
      "A mediator on the causal pathway",
      "A baseline outcome predictor",
      "A valid pre-treatment covariate",
    ],
    correctIndex: 1,
    explanation:
      "Adjusting for a mediator (A → M → Y) blocks part of the causal pathway and removes part of the total treatment effect.",
  },
  {
    id: 5,
    question: "What does a propensity score represent?",
    options: [
      "Probability of receiving treatment given observed covariates",
      "Probability of a significant p-value",
      "Expected outcome score",
      "Probability of being selected after treatment",
    ],
    correctIndex: 0,
    explanation:
      "The propensity score e(X) = P(A = 1 | X) is the conditional probability of treatment assignment given observed pre-treatment covariates.",
  },
  {
    id: 6,
    question: "What is the exclusion restriction in an instrumental-variable design?",
    options: [
      "The instrument must be unrelated to treatment",
      "The instrument must affect the outcome only through treatment",
      "The outcome must be binary",
      "Every participant must accept treatment",
    ],
    correctIndex: 1,
    explanation:
      "Exclusion restriction requires that instrument Z has no direct effect on outcome Y except through its effect on treatment A.",
  },
  {
    id: 7,
    question: "What is the key identifying assumption in a basic Difference-in-Differences design?",
    options: [
      "Perfect compliance",
      "Parallel trends in the absence of treatment",
      "Identical baseline outcomes",
      "No sampling variability",
    ],
    correctIndex: 1,
    explanation:
      "DiD assumes that without treatment, the treatment group's average outcome would have followed a parallel trend to the control group.",
  },
  {
    id: 8,
    question: "What defines a Regression Discontinuity Design?",
    options: [
      "Treatment allocation based on a cutoff in a running variable",
      "Random sampling of every participant",
      "Matching people by income",
      "A repeated-measures experiment",
    ],
    correctIndex: 0,
    explanation:
      "RDD exploits a threshold cutoff in a continuous running variable where units just above and below the cutoff are locally comparable.",
  },
  {
    id: 9,
    question: "What does LATE represent in the standard IV framework?",
    options: [
      "Effect for the entire population",
      "Effect among the compliers influenced by the instrument",
      "Effect among control participants only",
      "Effect of the instrument on itself",
    ],
    correctIndex: 1,
    explanation:
      "Local Average Treatment Effect (LATE) is the average causal effect among compliers whose treatment status changes due to the instrument.",
  },
  {
    id: 10,
    question: "What is the main purpose of sensitivity analysis?",
    options: [
      "Guarantee causal validity",
      "Increase the number of treatment groups",
      "Evaluate how conclusions change under alternative assumptions",
      "Remove every missing value",
    ],
    correctIndex: 2,
    explanation:
      "Sensitivity analysis tests how robust causal estimates are to unmeasured confounding, model choices, or assumption violations.",
  },
];

export default function DataScienceCausalInference() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("po_dags");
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
    CAUSAL_PILLARS.find((p) => p.id === selectedPillar) || CAUSAL_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="causal-inference-observational-studies" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS10 &middot; Phase 3 — Statistical Inference &amp; Experimental Methods
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              CAUSAL INFERENCE &middot; DAGS &middot; PROPENSITY &middot; IV &middot; DID &middot; RDD
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS10 &mdash; Causal Inference &amp; Observational Studies
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Intermediate to Advanced &middot; Phase 3 — Statistical Inference &amp; Experimental Methods. Master potential outcomes, Directed Acyclic Graphs, regression standardization, propensity score matching and IPTW, instrumental variables, Difference-in-Differences, Regression Discontinuity, and sensitivity analysis.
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
          <DataScienceCausalInferenceSections />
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
                1. Causal Identification Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS10 Practical Labs Checklist (10 Labs)
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. Causal Estimands &amp; Estimators
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Module Knowledge Check (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Causal Inference &amp; Quasi-Experimental Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {CAUSAL_PILLARS.map((pillar) => (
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
                      DS10 Practical Labs &amp; Observational Causal Study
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
                    DS10 &mdash; Causal Estimands &amp; Identification Formulas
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
                      DS10 &mdash; Module Knowledge Check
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
            onClick={() => navigate("/learning/data-science/experimental-design-ab-testing")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS09 — Experimental Design &amp; A/B Testing</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/regression-analysis-generalized-linear-models")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS11 — Regression Analysis &amp; Generalized Linear Models</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
