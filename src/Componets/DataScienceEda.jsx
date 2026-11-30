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
import DataScienceEdaSections from "./DataScienceEdaSections";

const EDA_LEVELS = [
  {
    id: "univariate",
    title: "1. Univariate Analysis (1 Variable)",
    summary: "Understand the distribution, frequency, central tendency, spread, and shape of a single variable.",
    details: [
      "Numerical: Mean, weighted/geometric mean, median, mode, variance, SD, IQR, skewness, kurtosis, histogram, boxplot.",
      "Categorical: Category counts, relative frequency (f/n), percentage frequency, bar chart, Pareto chart.",
      "Example: Monthly spending mean ₹5,500 vs median ₹3,800 reveals right skew.",
    ],
  },
  {
    id: "bivariate",
    title: "2. Bivariate Analysis (2 Variables)",
    summary: "Investigate relationships, covariation, and group differences between two variables.",
    details: [
      "Numerical vs Numerical: Scatterplot, covariance, Pearson r (linear), Spearman rho (monotonic).",
      "Categorical vs Numerical: Grouped summary statistics, side-by-side boxplots, violin plots.",
      "Categorical vs Categorical: Contingency tables, cross-tabulation, row/column percentages, stacked bar charts.",
    ],
  },
  {
    id: "multivariate",
    title: "3. Multivariate Analysis (3+ Variables)",
    summary: "Examine joint structure, interactions, clusters, and potential confounding across many variables.",
    details: [
      "Correlation matrices & heatmaps reveal pairwise linear associations and potential multicollinearity.",
      "Pair plots, grouped summaries, PCA, and cluster exploration uncover multi-dimensional patterns.",
      "Watch for Simpson's paradox: aggregated trends can reverse within subgroups.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds03_lab1a", label: "Lab 01A: Compute mean, median, mode, range, variance, SD, Q1/Q2/Q3, IQR, P90/P95, skew & kurtosis" },
  { id: "ds03_lab1b", label: "Lab 01B: Plot customer spending histogram & boxplot; explain why mean and median differ" },
  { id: "ds03_lab2a", label: "Lab 02A: Compute covariance, Pearson r, and Spearman rho for Study_Hours vs Exam_Score" },
  { id: "ds03_lab2b", label: "Lab 02B: Plot scatterplot, describe direction/strength, and explain why correlation ≠ causation" },
  { id: "ds03_lab3a", label: "Lab 03A: Compute df.describe(), Pearson correlation matrix, and scatterplot matrix on 5-variable dataset" },
  { id: "ds03_lab3b", label: "Lab 03B: Identify redundant features, nonlinearities, potential confounding & customer segments" },
];

const FORMULAS_SNIPPET = `Central Tendency:
  Arithmetic Mean  = Σ X_i / n
  Weighted Mean    = Σ (w_i X_i) / Σ w_i
  Geometric Mean   = (∏ X_i)^(1/n) = exp((1/n) Σ ln X_i)

Dispersion & Quantiles:
  Range            = X_max − X_min
  Sample Variance  = s² = Σ (X_i − x̄)² / (n − 1)
  Sample SD        = s = √s²
  Coeff. Variation = CV = (s / x̄) × 100
  IQR              = Q3 − Q1

Shape & Association:
  Skewness         = γ1 = E[(X − μ)³] / σ³
  Excess Kurtosis  = γ2 = E[(X − μ)⁴] / σ⁴ − 3   (Normal: γ2 = 0)
  Sample Cov(X,Y)  = s_XY = Σ (X_i − x̄)(Y_i − ȳ) / (n − 1)
  Pearson r        = s_XY / (s_X · s_Y)          (−1 ≤ r ≤ +1)

Robust Statistics:
  MAD              = Median(|X_i − median|)
  Scaled MAD       = 1.4826 × MAD`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main objective of Exploratory Data Analysis?",
    options: [
      "Build neural networks",
      "Understand data structure, patterns and relationships",
      "Delete all extreme values",
      "Generate predictions only",
    ],
    correctIndex: 1,
    explanation:
      "EDA systematically investigates a dataset using numerical summaries and visualizations to understand structure, distributions, patterns, and relationships.",
  },
  {
    id: 2,
    question: "Which analysis investigates one variable at a time?",
    options: ["Bivariate", "Multivariate", "Univariate", "Causal"],
    correctIndex: 2,
    explanation:
      "Univariate analysis focuses on summarizing and visualizing a single variable's distribution, central tendency, and spread.",
  },
  {
    id: 3,
    question: "What is the arithmetic mean of 10, 20 and 30?",
    options: ["10", "15", "20", "30"],
    correctIndex: 2,
    explanation: "(10 + 20 + 30) / 3 = 60 / 3 = 20.",
  },
  {
    id: 4,
    question: "Which measure is generally more resistant to extreme values?",
    options: ["Mean", "Median", "Variance", "Range"],
    correctIndex: 1,
    explanation:
      "The median depends on ordered middle position rather than extreme magnitudes, making it resistant to outliers.",
  },
  {
    id: 5,
    question: "Which average is suitable when observations have different weights?",
    options: ["Simple mean", "Weighted mean", "Mode", "Range"],
    correctIndex: 1,
    explanation:
      "The weighted mean multiplies each observation by its assigned weight before dividing by the sum of weights.",
  },
  {
    id: 6,
    question: "What does the sample variance divide by?",
    options: ["n", "n-1", "n+1", "2n"],
    correctIndex: 1,
    explanation:
      "Sample variance divides by n − 1 (Bessel's correction) to provide an unbiased estimator of population variance under standard i.i.d. sampling.",
  },
  {
    id: 7,
    question: "What does the IQR measure?",
    options: [
      "Total range",
      "Spread of the middle 50%",
      "Average of all values",
      "Number of observations",
    ],
    correctIndex: 1,
    explanation:
      "The Interquartile Range (Q3 − Q1) measures the spread of the middle 50% of ordered observations.",
  },
  {
    id: 8,
    question: "The 90th percentile means approximately:",
    options: [
      "90% of observations are exactly equal to it",
      "90% of observations fall at or below it",
      "10% of observations fall at or below it",
      "It is always the maximum",
    ],
    correctIndex: 1,
    explanation:
      "The 90th percentile is the threshold at or below which approximately 90% of ordered observations fall.",
  },
  {
    id: 9,
    question: "What does positive skewness generally indicate?",
    options: [
      "A longer left tail",
      "A longer right tail",
      "No variation",
      "Perfect symmetry",
    ],
    correctIndex: 1,
    explanation:
      "Positively (right) skewed distributions have an extended tail toward higher values, often pulling the mean above the median.",
  },
  {
    id: 10,
    question: "What is excess kurtosis for a theoretical normal distribution?",
    options: ["-3", "0", "1", "3"],
    correctIndex: 1,
    explanation:
      "A theoretical normal distribution has ordinary kurtosis β2 = 3 and excess kurtosis γ2 = β2 − 3 = 0.",
  },
  {
    id: 11,
    question: "What does positive covariance indicate?",
    options: [
      "Variables tend to move in opposite directions",
      "Variables tend to move in the same direction",
      "One variable causes another",
      "The variables are identical",
    ],
    correctIndex: 1,
    explanation:
      "Positive covariance indicates that higher values of one variable tend to occur with higher values of the other relative to their means.",
  },
  {
    id: 12,
    question: "What is the range of Pearson correlation?",
    options: ["0 to 1", "-100 to 100", "-1 to +1", "0 to infinity"],
    correctIndex: 2,
    explanation:
      "Pearson's correlation coefficient r is dimensionless and always lies in the interval [−1, +1].",
  },
  {
    id: 13,
    question: "Which correlation is based on ranks?",
    options: ["Pearson", "Spearman", "Covariance", "Variance"],
    correctIndex: 1,
    explanation:
      "Spearman rank correlation computes correlation on ranked values, capturing monotonic (even nonlinear) associations.",
  },
  {
    id: 14,
    question: "What does zero Pearson correlation necessarily establish?",
    options: [
      "Complete independence",
      "No linear association in the population or sample being described",
      "No possible relationship of any kind",
      "Causality is absent",
    ],
    correctIndex: 1,
    explanation:
      "Zero Pearson correlation only means no linear association; strong nonlinear relationships (such as Y = X²) can still exist.",
  },
  {
    id: 15,
    question: "Why are robust descriptive statistics useful?",
    options: [
      "They always produce larger means",
      "They are less affected by extreme observations",
      "They remove every unusual value",
      "They guarantee normal distributions",
    ],
    correctIndex: 1,
    explanation:
      "Robust measures like median, IQR, MAD, and trimmed mean remain stable in the presence of outliers and strong skewness.",
  },
];

export default function DataScienceEda() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("levels");
  const [selectedLevel, setSelectedLevel] = useState("univariate");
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
  const activeLevel = EDA_LEVELS.find((l) => l.id === selectedLevel) || EDA_LEVELS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="exploratory-data-analysis-descriptive-statistics" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS03 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              EDA &middot; CENTRAL TENDENCY &middot; DISPERSION &middot; SKEWNESS &middot; CORRELATION &middot; ROBUST STATS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS03 &mdash; Exploratory Data Analysis &amp; Descriptive Statistics
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Intermediate &middot; Core Statistical Module (Theory + Mathematics + Python + Research Labs). Master univariate, bivariate, and multivariate EDA, central tendency, dispersion, quantiles, skewness/kurtosis, covariance/correlation, and robust statistics.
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
          <DataScienceEdaSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("levels")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "levels"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. EDA Levels Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS03 Python Labs Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. Descriptive Formula Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (15 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "levels" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Exploratory Data Analysis Levels
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {EDA_LEVELS.map((lvl) => (
                    <button
                      key={lvl.id}
                      onClick={() => setSelectedLevel(lvl.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedLevel === lvl.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{lvl.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{lvl.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activeLevel.title} &mdash; Techniques &amp; Examples
                  </div>
                  <ul className="space-y-2">
                    {activeLevel.details.map((item, idx) => (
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
                      DS03 Practical Python Labs &mdash; Univariate, Bivariate &amp; Multivariate EDA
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
                    DS03 &mdash; Important Mathematical Formula Reference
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
                      DS03 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-science/data-quality-statistical-preprocessing")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS02 — Data Quality &amp; Statistical Preprocessing</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/statistical-visualization-analytical-interpretation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS04 — Statistical Visualization &amp; Analytical Interpretation</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
