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
import DataScienceProbabilitySections from "./DataScienceProbabilitySections";

const PROBABILITY_PILLARS = [
  {
    id: "axioms_counting",
    title: "1. Axioms, Events & Counting",
    summary: "Kolmogorov axioms, set operations, permutations (order matters), and combinations (order does not matter).",
    details: [
      "Axioms: P(A) ≥ 0, P(Ω) = 1, P(A ∪ B) = P(A) + P(B) for mutually exclusive events.",
      "General addition rule: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); Complement: P(Aᶜ) = 1 − P(A).",
      "Permutations ⁿP_r = n!/(n−r)! vs Combinations C(n,r) = n!/(r!(n−r)!).",
    ],
  },
  {
    id: "bayes_cond",
    title: "2. Conditional Probability & Bayes",
    summary: "Update prior beliefs with likelihood and evidence; guard against the base-rate fallacy.",
    details: [
      "P(A | B) = P(A ∩ B) / P(B); in general P(A | B) ≠ P(B | A).",
      "Independent events satisfy P(A ∩ B) = P(A)P(B); mutually exclusive events with P > 0 are dependent.",
      "Bayes' Theorem: P(A | B) = [P(B | A)P(A)] / P(B) — prevalence (base rate) strongly affects posterior.",
    ],
  },
  {
    id: "rv_joint",
    title: "3. Random Variables & Joint Models",
    summary: "PMF, PDF, CDF, expectation, variance, marginalization, and core distributions.",
    details: [
      "Discrete PMF sums to 1; Continuous PDF integrates to 1 with P(X = a) = 0 at single points.",
      "E[X] = Σ x p(x) or ∫ x f(x) dx; Var(X) = E[X²] − (E[X])²; SD σ = √Var(X).",
      "Marginalize joint tables by summing across the other variable; test independence via P(X,Y) = P(X)P(Y).",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds05_lab1", label: "Python Lab 1: Simulate 100,000 die rolls and compare estimated P(4) with theoretical 1/6" },
  { id: "ds05_lab2", label: "Python Lab 2: Simulate 200,000 diagnostic tests to verify Bayes' posterior (~69.23%)" },
  { id: "ds05_lab3", label: "Python Lab 3: Build NumPy joint table, compute marginals, conditionals, and test independence" },
  { id: "ds05_a12", label: "Assignments 1–2: Solve 500-student Python/SQL event analysis & 10-candidate counting problems" },
  { id: "ds05_a3", label: "Assignment 3: Bayesian diagnostic analysis (5% prevalence, 95% sensitivity, 90% specificity) + 100k sim" },
  { id: "ds05_a45", label: "Assignments 4–5: Discrete purchase-count RV (E[X], Var, SD) & joint ad-click covariance analysis" },
];

const FORMULAS_SNIPPET = `Probability Axioms & Rules:
  Bounds / Norm    : 0 ≤ P(A) ≤ 1  |  P(Ω) = 1  |  P(Aᶜ) = 1 − P(A)
  Addition         : P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
  Conditional      : P(A | B) = P(A ∩ B) / P(B)
  Independence     : P(A ∩ B) = P(A) · P(B)
  Bayes' Theorem   : P(A | B) = [P(B | A) · P(A)] / P(B)

Counting:
  Permutations     : nPr = n! / (n − r)!   (with repetition: n^r)
  Combinations     : nCr = n! / [r!(n − r)!]

Random Variables & Distributions:
  Expectation      : E[X] = Σ x·p(x)  or  ∫ x·f(x) dx
  Variance         : Var(X) = E[X²] − (E[X])²   |   σ = √Var(X)
  Bernoulli(p)     : E[X] = p,    Var(X) = p(1 − p)
  Binomial(n, p)   : E[X] = np,   Var(X) = np(1 − p)
  Poisson(λ)       : E[X] = λ,    Var(X) = λ
  Uniform(a, b)    : E[X] = (a + b)/2,   Var(X) = (b − a)² / 12`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which of the following is NOT one of the three Kolmogorov axioms?",
    options: [
      "P(A) ≥ 0 (Non-negativity)",
      "P(Ω) = 1 (Normalization)",
      "P(A ∪ B) = P(A) + P(B) for mutually exclusive events",
      "P(A ∩ B) = P(A)P(B) for all events",
    ],
    correctIndex: 3,
    explanation:
      "P(A ∩ B) = P(A)P(B) holds only for independent events, not for all events in general.",
  },
  {
    id: 2,
    question: "If 60% of students study Python, 40% study SQL, and 20% study both, what is P(Python or SQL)?",
    options: ["100%", "80%", "60%", "20%"],
    correctIndex: 1,
    explanation:
      "By the general addition rule: 0.60 + 0.40 − 0.20 = 0.80 (80%).",
  },
  {
    id: 3,
    question: "When selecting 3 employees from 5 candidates to form an unordered project team, how many combinations exist?",
    options: ["60", "15", "10", "125"],
    correctIndex: 2,
    explanation:
      "Order does not matter for a team, so C(5, 3) = 5! / (3! 2!) = 10.",
  },
  {
    id: 4,
    question: "Can two mutually exclusive events with positive probabilities be independent?",
    options: [
      "Yes, always",
      "No, because P(A ∩ B) = 0 while P(A)P(B) > 0",
      "Only if they are exhaustive",
      "Only in continuous distributions",
    ],
    correctIndex: 1,
    explanation:
      "Mutually exclusive means P(A ∩ B) = 0, which cannot equal P(A)P(B) when both P(A) > 0 and P(B) > 0.",
  },
  {
    id: 5,
    question: "In Bayes' theorem P(A | B) = P(B | A)P(A) / P(B), what is P(A) called?",
    options: ["Posterior probability", "Likelihood", "Prior probability", "Marginal evidence"],
    correctIndex: 2,
    explanation:
      "P(A) is the prior probability of event A before observing the new evidence B.",
  },
  {
    id: 6,
    question: "Why can a diagnostic test with 90% sensitivity still yield a ~69.23% posterior probability after a positive result?",
    options: [
      "Because sensitivity is always wrong",
      "Because disease prevalence (base rate) and false positives also affect the posterior",
      "Because P(A | B) always equals P(B | A)",
      "Because the sample space is infinite",
    ],
    correctIndex: 1,
    explanation:
      "By Bayes' theorem, the posterior depends on both the base rate (prevalence) and the false positive rate among healthy individuals.",
  },
  {
    id: 7,
    question: "For an ordinary continuous random variable X, what is P(X = a) at a single exact point a?",
    options: ["1", "0.5", "0", "Equal to f_X(a)"],
    correctIndex: 2,
    explanation:
      "For continuous distributions, probabilities are areas under the PDF over intervals; a single point has zero width and thus P(X = a) = 0.",
  },
  {
    id: 8,
    question: "Which function applies to BOTH discrete and continuous random variables and gives P(X ≤ x)?",
    options: ["PMF", "PDF", "CDF", "Variance"],
    correctIndex: 2,
    explanation:
      "The Cumulative Distribution Function F_X(x) = P(X ≤ x) is defined for both discrete and continuous random variables.",
  },
  {
    id: 9,
    question: "What is the expected value of a single roll of a fair six-sided die?",
    options: ["3", "3.5", "4", "6"],
    correctIndex: 1,
    explanation:
      "E[X] = (1+2+3+4+5+6)/6 = 21/6 = 3.5.",
  },
  {
    id: 10,
    question: "In a joint probability table, how are marginal probabilities obtained?",
    options: [
      "By multiplying row and column values",
      "By summing joint probabilities across the other variable",
      "By dividing by the variance",
      "By taking the square root of the diagonal",
    ],
    correctIndex: 1,
    explanation:
      "Marginalization sums (or integrates) joint probabilities over all values of the other variable.",
  },
  {
    id: 11,
    question: "Which discrete distribution models the number of event occurrences in a fixed interval at rate λ?",
    options: ["Bernoulli", "Binomial", "Poisson", "Uniform"],
    correctIndex: 2,
    explanation:
      "The Poisson(λ) distribution models count of events over a fixed interval with E[X] = Var(X) = λ.",
  },
  {
    id: 12,
    question: "If Cov(X, Y) = 0, what can we conclude?",
    options: [
      "X and Y are definitely independent",
      "There is no linear co-variation, though nonlinear dependence may still exist",
      "X causes Y",
      "Var(X) must be zero",
    ],
    correctIndex: 1,
    explanation:
      "Zero covariance means no linear relationship; variables can still be strongly dependent nonlinearly.",
  },
];

export default function DataScienceProbability() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("axioms_counting");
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
    PROBABILITY_PILLARS.find((p) => p.id === selectedPillar) || PROBABILITY_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="probability-theory-random-variables" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS05 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              PROBABILITY &middot; BAYES&apos; THEOREM &middot; RANDOM VARIABLES &middot; PMF/PDF/CDF &middot; PYTHON SIMS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS05 &mdash; Probability Theory &amp; Random Variables
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Advanced &middot; Phase 1 — Statistical Data Analysis. Master the Kolmogorov axioms, counting, conditional probability, Bayes&apos; theorem, discrete and continuous random variables, expectation/variance, joint distributions, and Monte Carlo simulation.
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
          <DataScienceProbabilitySections />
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
                1. Probability &amp; Bayes Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. Python Labs &amp; Assignments Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. DS05 Formula Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (12 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Probability Theory &amp; Random Variables Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {PROBABILITY_PILLARS.map((pillar) => (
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
                    {activePillar.title} &mdash; Core Rules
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
                      DS05 Python Simulations &amp; Assignments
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
                    DS05 &mdash; Mathematical Summary Reference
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
                      DS05 &mdash; Knowledge Assessment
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
                      Submit Assessment ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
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
            onClick={() => navigate("/learning/data-science/statistical-visualization-analytical-interpretation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS04 — Statistical Visualization &amp; Analytical Interpretation</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/probability-distributions-statistical-simulation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS06 — Probability Distributions &amp; Statistical Simulation</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
