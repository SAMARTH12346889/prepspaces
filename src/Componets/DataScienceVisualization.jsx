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
import DataScienceVisualizationSections from "./DataScienceVisualizationSections";

const VISUAL_FAMILIES = [
  {
    id: "distributions",
    title: "1. Distributions (Histograms, KDE, ECDF)",
    summary: "Examine centre, spread, shape, modality, gaps, and cumulative proportions of numerical variables.",
    details: [
      "Histograms: Touching bins; use Freedman–Diaconis h = 2(IQR)n^(-1/3) when outliers exist, and Density = Frequency/(n×w) for unequal bins.",
      "KDE: Smooth density f̂_h(x); check bandwidth h carefully so you neither oversmooth peaks nor amplify noise.",
      "ECDF: Step function F_n(x) = (1/n) Σ I(X_i ≤ x) — bin-free and bandwidth-free cumulative summary.",
    ],
  },
  {
    id: "groups_pairs",
    title: "2. Groups & Relationships (Box/Violin, Scatter, Q-Q)",
    summary: "Compare groups, uncover nonlinear patterns, and assess distributional compatibility.",
    details: [
      "Boxplots show Q1, Median, Q3, 1.5×IQR whiskers, and potential outliers; Violin plots add mirrored KDE shape to reveal bimodality.",
      "Scatterplots & Pair plots: Use alpha, jitter, or hexbin to solve overplotting; p variables give p(p−1)/2 pairs.",
      "Q-Q plots compare quantiles (sensitive to tails) whereas P-P plots compare cumulative probabilities (sensitive to centre).",
    ],
  },
  {
    id: "uncertainty",
    title: "3. Uncertainty & Integrity (CIs, Error Bars, Audit)",
    summary: "Communicate sampling variability honestly and avoid graphical distortion.",
    details: [
      "Distinguish SD (data spread), SE = s/√n (estimator variability), 95% CI (parameter range), and Prediction Interval (wider, future individual).",
      "Overlapping individual 95% CIs do NOT automatically mean no significant difference — test Δ = μ_A − μ_B directly.",
      "Avoid truncated bar axes, inconsistent scales, area-vs-radius circle scaling, dual-axis manipulation, and hiding sample sizes.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds04_lab1", label: "Lab 01: Compare histograms (10 vs 50 bins), KDE bandwidths, and ECDF (90th percentile) on lognormal spending" },
  { id: "ds04_lab2", label: "Lab 02: Compare CS, Engineering & Mathematics score distributions with grouped boxplots and violin plots" },
  { id: "ds04_lab3", label: "Lab 03: Construct Income vs Spending scatterplot (alpha=0.6) and 3-variable pair plot" },
  { id: "ds04_lab4", label: "Lab 04: Compare Normal vs Lognormal Q-Q plots and inspect tail deviations" },
  { id: "ds04_lab5", label: "Lab 05: Generate Pearson & Spearman correlation heatmaps (center=0, vmin=-1, vmax=1)" },
  { id: "ds04_lab6", label: "Lab 06: Compute sample means, SEs, and 95% t-intervals; plot error-bar comparison across 3 programmes" },
];

const FORMULAS_SNIPPET = `Bin Width & Density Histogram:
  Square-root rule     : k ≈ √n
  Sturges' rule        : k = 1 + 3.322 log10(n)
  Scott's rule         : h = 3.5 · s · n^(-1/3)
  Freedman–Diaconis    : h = 2 · IQR · n^(-1/3)
  Density              = Frequency / (n × bin_width)

KDE & ECDF:
  KDE                  : f̂_h(x) = (1 / nh) Σ K((x − X_i) / h)
  ECDF                 : F_n(x) = (1 / n) Σ I(X_i ≤ x)

Pair Plots & Uncertainty:
  Distinct pairs       = p(p − 1) / 2
  Standard Error       = SE = s / √n
  One-sample t-CI      = x̄ ± t_(α/2, n−1) · (s / √n)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of statistical visualization?",
    options: [
      "Replace all statistical calculations",
      "Represent and interpret statistical patterns and evidence",
      "Remove missing values",
      "Guarantee causal conclusions",
    ],
    correctIndex: 1,
    explanation:
      "Statistical visualization represents numerical information, distributions, relationships, and uncertainty graphically to uncover patterns and communicate evidence.",
  },
  {
    id: 2,
    question: "Which chart is most appropriate for a continuous numerical distribution?",
    options: ["Pie chart", "Histogram", "Categorical bar chart", "Network diagram"],
    correctIndex: 1,
    explanation:
      "A histogram groups continuous numerical values into adjacent intervals (bins) to display the distribution's shape, centre, and spread.",
  },
  {
    id: 3,
    question: "What is the main purpose of Kernel Density Estimation?",
    options: [
      "Calculate exact frequencies",
      "Estimate a smooth probability density",
      "Remove outliers",
      "Calculate a sample mean",
    ],
    correctIndex: 1,
    explanation:
      "KDE is a non-parametric method that estimates a smooth continuous probability density curve from observed data.",
  },
  {
    id: 4,
    question: "What does an ECDF represent?",
    options: [
      "Sample variance",
      "Cumulative proportion of observations at or below each value",
      "Correlation",
      "Probability density at exactly one value",
    ],
    correctIndex: 1,
    explanation:
      "An Empirical Cumulative Distribution Function F_n(x) gives the proportion of observed values ≤ x.",
  },
  {
    id: 5,
    question: "Which visualization combines density information with distribution shape and often quartile summaries?",
    options: ["Violin plot", "Pie chart", "Q-Q plot", "Line chart"],
    correctIndex: 0,
    explanation:
      "A violin plot displays a mirrored kernel density estimate alongside summary markers such as median and quartiles.",
  },
  {
    id: 6,
    question: "What does a scatterplot primarily investigate?",
    options: [
      "One categorical variable",
      "Relationship between two numerical variables",
      "Only cumulative frequency",
      "Only sample size",
    ],
    correctIndex: 1,
    explanation:
      "A scatterplot plots two numerical variables on Cartesian axes to reveal linear/nonlinear relationships, clusters, and bivariate outliers.",
  },
  {
    id: 7,
    question: "What does a Q-Q plot compare?",
    options: [
      "Two means only",
      "Observed and reference quantiles",
      "Two categorical frequencies",
      "Only standard deviations",
    ],
    correctIndex: 1,
    explanation:
      "A Quantile-Quantile plot pairs sorted sample quantiles against theoretical (or second-sample) quantiles to assess distributional compatibility.",
  },
  {
    id: 8,
    question: "What is the main purpose of a correlation heatmap?",
    options: [
      "Show exact transaction histories",
      "Display pairwise correlation values across variables",
      "Prove causation",
      "Show only probability density",
    ],
    correctIndex: 1,
    explanation:
      "A correlation heatmap encodes a pairwise correlation matrix with colour intensity to quickly highlight strong positive/negative linear (or rank) associations.",
  },
  {
    id: 9,
    question: "What does a 95% frequentist confidence interval mean?",
    options: [
      "There is a 95% probability that the fixed parameter is in this already calculated interval",
      "About 95% of intervals from repeated applications of the procedure would contain the fixed parameter under the assumptions",
      "95% of observations are inside the interval",
      "The estimate is 95% accurate",
    ],
    correctIndex: 1,
    explanation:
      "Under repeated sampling with the same procedure and valid assumptions, approximately 95% of the resulting intervals capture the fixed population parameter.",
  },
  {
    id: 10,
    question: "Which quantity describes the variability of sample means across repeated samples?",
    options: [
      "Standard deviation of individual observations",
      "Standard error",
      "Range",
      "Mode",
    ],
    correctIndex: 1,
    explanation:
      "Standard error (SE = s / √n for a sample mean) measures the sampling variability of an estimator across repeated samples.",
  },
  {
    id: 11,
    question: "What is a common problem with an excessively large KDE bandwidth?",
    options: [
      "It always creates more peaks",
      "It may smooth away meaningful distribution structure",
      "It creates missing values",
      "It changes category labels",
    ],
    correctIndex: 1,
    explanation:
      "Too large a bandwidth oversmooths the density estimate, hiding multiple peaks or distinct subgroups.",
  },
  {
    id: 12,
    question: "Why can a truncated y-axis mislead in a bar chart?",
    options: [
      "It changes the dataset",
      "It can exaggerate apparent differences in bar lengths",
      "It increases sample size",
      "It removes uncertainty",
    ],
    correctIndex: 1,
    explanation:
      "Because bar lengths encode magnitudes, starting the y-axis above zero visually exaggerates small differences.",
  },
  {
    id: 13,
    question: "Does overlap between two 95% confidence intervals determine whether the difference between two groups is significant?",
    options: [
      "Always",
      "No, a direct comparison of the difference and its uncertainty is needed",
      "Only for correlation",
      "Yes, if sample sizes are equal",
    ],
    correctIndex: 1,
    explanation:
      "Individual CI overlap is not a valid significance test; researchers should directly estimate the difference Δ = μ_A − μ_B and its confidence interval.",
  },
  {
    id: 14,
    question: "What is overplotting?",
    options: [
      "A graph with no title",
      "Many points overlapping so individual observations are hard to distinguish",
      "An incorrect confidence interval",
      "Too many histogram bins only",
    ],
    correctIndex: 1,
    explanation:
      "Overplotting occurs in dense scatterplots when points overlap, and can be mitigated with transparency, jittering, hexbin plots, or 2D density plots.",
  },
  {
    id: 15,
    question: "What is the central lesson of Anscombe's Quartet?",
    options: [
      "All datasets are normally distributed",
      "Similar summary statistics can hide very different graphical structures",
      "Correlation proves causality",
      "Scatterplots are unnecessary",
    ],
    correctIndex: 1,
    explanation:
      "Anscombe's Quartet shows four datasets with nearly identical summary statistics but completely different scatterplots, proving visual inspection is essential.",
  },
];

export default function DataScienceVisualization() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("families");
  const [selectedFamily, setSelectedFamily] = useState("distributions");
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
  const activeFamily = VISUAL_FAMILIES.find((f) => f.id === selectedFamily) || VISUAL_FAMILIES[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="statistical-visualization-analytical-interpretation" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS04 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              HISTOGRAMS &middot; KDE &middot; ECDF &middot; BOX/VIOLIN &middot; Q-Q PLOTS &middot; UNCERTAINTY
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS04 &mdash; Statistical Visualization &amp; Analytical Interpretation
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Intermediate &middot; Core Statistical Module (Theory + Visualization + Python + Research Labs). Represent distributions, relationships, Q-Q comparisons, correlation heatmaps, and confidence intervals while avoiding graphical distortions.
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
          <DataScienceVisualizationSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("families")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "families"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. Visualization Families Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS04 Python Labs Checklist (6 Labs)
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. Binning, KDE &amp; Uncertainty Formulas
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

            {activeWorkbenchTab === "families" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Statistical Visualization Families &amp; Best Practices
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {VISUAL_FAMILIES.map((fam) => (
                    <button
                      key={fam.id}
                      onClick={() => setSelectedFamily(fam.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedFamily === fam.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{fam.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{fam.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activeFamily.title} &mdash; Key Guidelines
                  </div>
                  <ul className="space-y-2">
                    {activeFamily.details.map((item, idx) => (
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
                      DS04 Practical Python Labs &mdash; Seaborn, Matplotlib &amp; SciPy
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
                    DS04 &mdash; Binning, KDE &amp; Uncertainty Formulas Reference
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
                      DS04 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-science/exploratory-data-analysis-descriptive-statistics")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS03 — Exploratory Data Analysis &amp; Descriptive Statistics</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/probability-theory-random-variables")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS05 — Probability Theory &amp; Random Variables</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
