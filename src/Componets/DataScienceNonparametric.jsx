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
import DataScienceNonparametricSections from "./DataScienceNonparametricSections";

const NONPARAMETRIC_PILLARS = [
  {
    id: "rank_tests",
    title: "1. Rank-Based Hypothesis Tests",
    summary: "Sign test, Mann–Whitney U, Wilcoxon signed-rank, Kruskal–Wallis, and Friedman tests.",
    details: [
      "Sign test (Binomial(n, 0.5)) uses only direction; Wilcoxon signed-rank also ranks |D_i| (higher power, assumes symmetric differences).",
      "Mann–Whitney U compares 2 independent groups (r_rb effect size); Kruskal–Wallis compares 3+ independent groups (+ Dunn's post hoc).",
      "Friedman test ranks WITHIN each subject/block for 3+ repeated conditions (+ Kendall's W effect size).",
    ],
  },
  {
    id: "permutation_corr",
    title: "2. Permutation Tests & Rank Correlation",
    summary: "Exchangeability, Monte Carlo p-values (b+1)/(B+1), Spearman ρ_s, and Kendall τ_b.",
    details: [
      "Permutation tests require exchangeability under H₀ (preserve pairing in paired designs).",
      "Spearman ρ_s measures monotonic association via ranks (uses midranks for ties).",
      "Kendall τ_b measures concordant vs discordant pairs with explicit tie adjustments.",
    ],
  },
  {
    id: "robust_stats",
    title: "3. Robust Estimators & Robust Regression",
    summary: "Median, trimmed/winsorized mean, MAD, IQR, Huber M-estimator, Theil–Sen, and Quantile regression.",
    details: [
      "MAD = Median(|x_i − Median(X)|); scaled MAD_normal = 1.4826 × MAD matches normal SD.",
      "Huber loss is quadratic for |r| ≤ δ and linear for |r| > δ, limiting outlier influence.",
      "Theil–Sen slope = median of all pairwise slopes (y_j − y_i)/(x_j − x_i); Quantile regression models conditional percentiles.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds12_lab1", label: "Lab 1: Compare Mean vs Median and SD vs IQR/MAD on normal vs right-skewed + outlier data" },
  { id: "ds12_lab2", label: "Lab 2: Run Mann–Whitney U (2 groups) and Kruskal–Wallis (3+ groups) + Dunn's post hoc" },
  { id: "ds12_lab3", label: "Lab 3: Compare Sign test vs Wilcoxon signed-rank on paired before/after observations" },
  { id: "ds12_lab4", label: "Lab 4: Implement Permutation test (n_resamples=9999) and compare with parametric t-test" },
  { id: "ds12_lab5", label: "Lab 5: Compare OLS slope vs Theil–Sen robust slope on dataset with extreme y-outliers" },
  { id: "ds12_lab6", label: "Lab 6 & Assignments: Compute Spearman ρ_s & Kendall τ_b and complete Friedman repeated-measures study" },
];

const FORMULAS_SNIPPET = `Nonparametric Hypothesis Tests:
  Sign Test            : X ~ Binomial(n, 0.5)
  Mann–Whitney U       : U_A = R_A − n_A(n_A + 1)/2   |   r_rb = 2U_A/(n_A n_B) − 1
  Wilcoxon Signed-Rank : T = min(W⁺, W⁻)
  Kruskal–Wallis       : H = [12 / (N(N + 1))] Σ (R_j² / n_j) − 3(N + 1)
  Friedman & Kendall W : Q = [12 / (nk(k + 1))] Σ R_j² − 3n(k + 1)  |  W = Q / (n(k − 1))
  Permutation p-value  : p = (b + 1) / (B + 1)

Robust Statistics & Rank Correlation:
  IQR & MAD            : IQR = Q3 − Q1   |   MAD = Median(|x_i − Median(X)|)
  Scaled MAD (normal)  : MAD_normal = 1.4826 × MAD
  Spearman (no ties)   : ρ_s = 1 − 6 Σ d_i² / (n(n² − 1))
  Kendall tau-b        : τ_b = (C − D) / √((C + D + T_x)(C + D + T_y))
  Theil–Sen Slope      : Median of pairwise slopes (y_j − y_i) / (x_j − x_i)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary difference between parametric and nonparametric statistical methods?",
    options: [
      "Nonparametric methods never use numbers",
      "Parametric methods rely on specific distributional models/parameters; nonparametric methods make fewer distributional assumptions",
      "Nonparametric methods have zero assumptions",
      "Parametric methods only work on categorical data",
    ],
    correctIndex: 1,
    explanation:
      "Nonparametric methods reduce reliance on specific population distributions (often using ranks, signs, or permutations), though they still require assumptions like independence or exchangeability.",
  },
  {
    id: 2,
    question: "In rank-based methods, how are two tied observations at positions 2 and 3 ranked?",
    options: [
      "Both receive rank 2",
      "Both receive rank 3",
      "Both receive the average rank (midrank) 2.5",
      "They are deleted from the dataset",
    ],
    correctIndex: 2,
    explanation:
      "Tied observations receive midranks — the average of the positions they occupy ((2 + 3)/2 = 2.5).",
  },
  {
    id: 3,
    question: "When should the Mann–Whitney U test be used instead of the Wilcoxon signed-rank test?",
    options: [
      "When comparing two independent groups rather than paired observations",
      "When comparing three or more repeated conditions",
      "When data is strictly normal",
      "When testing a single proportion",
    ],
    correctIndex: 0,
    explanation:
      "Mann–Whitney U compares two independent groups; Wilcoxon signed-rank compares paired observations (or one sample against a median).",
  },
  {
    id: 4,
    question: "Why does the Wilcoxon signed-rank test generally have higher power than the Sign test?",
    options: [
      "It assumes normality",
      "It incorporates the magnitude ordering of differences in addition to their signs",
      "It ignores zero differences while Sign test keeps them",
      "It divides by n − 1",
    ],
    correctIndex: 1,
    explanation:
      "The Sign test uses only +/- direction, whereas Wilcoxon signed-rank ranks the absolute magnitudes |D_i| as well.",
  },
  {
    id: 5,
    question: "What is the key difference between the Kruskal–Wallis test and the Friedman test?",
    options: [
      "Kruskal–Wallis is for 3+ independent groups; Friedman is for 3+ related/repeated conditions",
      "Friedman is for 2 groups; Kruskal–Wallis is for 1 group",
      "Kruskal–Wallis assumes normality",
      "Friedman only works on nominal categories",
    ],
    correctIndex: 0,
    explanation:
      "Kruskal–Wallis ranks across all independent groups; Friedman ranks within each subject/block for repeated measurements.",
  },
  {
    id: 6,
    question: "In a Monte Carlo permutation test with B permutations and b statistics at least as extreme as observed, why is p often computed as (b + 1)/(B + 1)?",
    options: [
      "To force p < 0.05",
      "To avoid reporting an impossible exact zero p-value from a finite number of permutations",
      "To convert ranks to Z-scores",
      "To adjust for multicollinearity",
    ],
    correctIndex: 1,
    explanation:
      "Adding 1 to numerator and denominator includes the observed configuration itself and prevents p = 0 from finite sampling.",
  },
  {
    id: 7,
    question: "Why is the median considered a robust measure of central tendency?",
    options: [
      "It uses every observation's exact magnitude",
      "It is resistant to extreme outliers in the tails",
      "It always equals the mean",
      "It maximizes variance",
    ],
    correctIndex: 1,
    explanation:
      "Because the median depends only on middle ordered position, extreme values like $1,000k do not pull it away from the centre.",
  },
  {
    id: 8,
    question: "How does the Huber loss function behave for large residuals |r| > δ?",
    options: [
      "It cubes the residuals",
      "It grows linearly rather than quadratically, limiting outlier influence",
      "It sets all large residuals to zero",
      "It is identical to OLS",
    ],
    correctIndex: 1,
    explanation:
      "Huber loss is quadratic (½r²) for small residuals and linear (δ(|r| − ½δ)) for large residuals, reducing outlier leverage.",
  },
  {
    id: 9,
    question: "How does Theil–Sen regression estimate the slope?",
    options: [
      "By minimizing squared residuals",
      "By taking the median of all pairwise slopes (y_j − y_i)/(x_j − x_i)",
      "By maximizing log-likelihood",
      "By averaging the x and y ranks",
    ],
    correctIndex: 1,
    explanation:
      "Theil–Sen takes the median of pairwise slopes, making it highly resistant to y-outliers.",
  },
  {
    id: 10,
    question: "How does Kendall's tau-b differ from Spearman's rank correlation?",
    options: [
      "Kendall evaluates concordant vs discordant pairs with tie adjustments; Spearman computes Pearson correlation on ranks",
      "Kendall only works on continuous normal data",
      "Spearman proves causation while Kendall does not",
      "Kendall ranges from 0 to 100",
    ],
    correctIndex: 0,
    explanation:
      "Spearman correlates assigned ranks (monotonic association), while Kendall's tau-b compares concordant vs discordant observation pairs.",
  },
];

export default function DataScienceNonparametric() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("rank_tests");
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
    NONPARAMETRIC_PILLARS.find((p) => p.id === selectedPillar) || NONPARAMETRIC_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="nonparametric-robust-statistical-methods" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS12 &middot; Statistical Inference &middot; University-Level Study
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              NONPARAMETRIC &middot; RANK TESTS &middot; PERMUTATION &middot; ROBUST REGRESSION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS12 &mdash; Nonparametric &amp; Robust Statistical Methods
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Intermediate to Advanced &middot; Statistical Inference. Perform rank-based and permutation inference (Sign, Mann–Whitney U, Wilcoxon, Kruskal–Wallis, Friedman), compute Spearman and Kendall rank correlations, and apply robust estimators and regression (MAD, Huber, Theil–Sen, Quantile).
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
          <DataScienceNonparametricSections />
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
                1. Nonparametric &amp; Robust Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS12 Practical Labs Checklist (6 Labs)
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. DS12 Key Formulas Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Nonparametric &amp; Robust Methods Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {NONPARAMETRIC_PILLARS.map((pillar) => (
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
                      DS12 Practical Labs &amp; University Assignments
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
                    DS12 &mdash; Nonparametric &amp; Robust Formulas Reference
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
                      DS12 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-science/regression-analysis-generalized-linear-models")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS11 — Regression Analysis &amp; Generalized Linear Models</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-science/multivariate-categorical-data-analysis")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DS13 — Multivariate &amp; Categorical Data Analysis</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
