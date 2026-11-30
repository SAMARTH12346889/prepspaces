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
import DataScienceMultivariateSections from "./DataScienceMultivariateSections";

const MULTIVARIATE_PILLARS = [
  {
    id: "categorical_inference",
    title: "1. Categorical & Contingency Analysis",
    summary: "Frequency tables, Chi-square tests, Fisher's exact test, Cramér's V, Relative Risk & Odds Ratios.",
    details: [
      "Chi-square test of independence/homogeneity checks E_ij = (R_i × C_j) / N with df = (R − 1)(C − 1); use Fisher's Exact when expected counts < 5.",
      "Cramér's V = √(χ² / (N · min(R−1, C−1))) measures association strength on [0, 1].",
      "Relative Risk (p1 / p2) compares probabilities; Odds Ratio (ad / bc) compares odds; watch for Simpson's Paradox in pooled tables.",
    ],
  },
  {
    id: "group_comparisons",
    title: "2. ANOVA, ANCOVA & MANOVA",
    summary: "One-Way, Two-Way & Repeated-Measures ANOVA, Tukey HSD, ANCOVA covariates, and MANOVA.",
    details: [
      "One-Way ANOVA partitions SS_Total = SS_Between + SS_Within with F = MS_Between / MS_Within; use Tukey HSD post-hoc and η² effect size.",
      "Two-Way ANOVA tests Main Effects and A × B Interaction; Repeated-Measures ANOVA requires Sphericity (Mauchly's test).",
      "ANCOVA adjusts group means for continuous covariates (requires homogeneity of regression slopes); MANOVA tests multiple outcomes via Wilks' Λ and Pillai's Trace.",
    ],
  },
  {
    id: "latent_dimension",
    title: "3. Covariance, PCA & Factor Analysis",
    summary: "Covariance & correlation matrices, partial correlation, standardized PCA, EFA/CFA & rotation.",
    details: [
      "Partial correlation r_{XY·Z} removes confounding linear effects of Z from both X and Y.",
      "PCA decomposes the standardized correlation matrix R into orthogonal eigenvectors (loadings) and eigenvalues λ_k (explained variance).",
      "Factor Analysis (EFA/CFA) models shared variance from latent constructs; verify KMO ≥ 0.60 and Bartlett's p < 0.05 before extracting and rotating factors.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds13_lab1", label: "Lab 1: Build contingency tables, run Chi-square & Fisher's Exact tests, and compute Cramér's V" },
  { id: "ds13_lab2", label: "Lab 2: Calculate Relative Risk, Odds Ratios, and 95% log-odds confidence intervals; check Simpson's Paradox" },
  { id: "ds13_lab3", label: "Lab 3: Run One-Way & Two-Way ANOVA with interaction plots, Levene's test, Tukey HSD, and η²" },
  { id: "ds13_lab4", label: "Lab 4: Fit ANCOVA controlling for baseline covariates and test homogeneity of regression slopes" },
  { id: "ds13_lab5", label: "Lab 5: Run MANOVA across multiple correlated outcomes and compare Pillai's Trace vs Wilks' Lambda" },
  { id: "ds13_lab6", label: "Lab 6 & Assignments: Compute Partial Correlations, standardized PCA scree plots, and KMO/Bartlett Factor Analysis" },
];

const FORMULAS_SNIPPET = `Categorical & Contingency Inference:
  Expected Count       : E_ij = (RowTotal_i × ColTotal_j) / N
  Chi-Square           : χ² = Σ (O_ij − E_ij)² / E_ij ,  df = (R − 1)(C − 1)
  Cramér's V           : V = √(χ² / (N · min(R − 1, C − 1)))
  Relative Risk (RR)   : RR = [a / (a + b)] / [c / (c + d)]
  Odds Ratio (OR)      : OR = (a · d) / (b · c)
  SE(ln OR)            : √(1/a + 1/b + 1/c + 1/d)

ANOVA, ANCOVA & MANOVA:
  Variance Partition   : SS_Total = SS_Between + SS_Within
  ANOVA F-Statistic    : F = MS_Between / MS_Within ,  df = (k − 1, N − k)
  Eta-Squared          : η² = SS_Between / SS_Total
  Wilks' Lambda (Λ)    : det(W) / det(B + W)
  Pillai's Trace (V)   : tr[B(B + W)⁻¹]

Multivariate Structure & Dimension Reduction:
  Partial Correlation  : r_{XY·Z} = (r_{XY} − r_{XZ}r_{YZ}) / √((1 − r_{XZ}²)(1 − r_{YZ}²))
  PCA Eigen-equation   : R v_k = λ_k v_k
  Explained Variance   : Share_k = λ_k / Σ λ_j  (Kaiser criterion: λ_k > 1)`;

const QUIZ_QUESTIONS = [
  {
    q: "When should Fisher's Exact Test be used instead of Pearson's Chi-Square test in a 2×2 contingency table?",
    options: [
      "Whenever sample size exceeds 1,000 observations",
      "When expected cell counts fall below 5 or sample sizes are small",
      "When both variables are continuous numerical measurements",
      "When testing equality of three or more group variances",
    ],
    answer: 1,
  },
  {
    q: "What is the degrees of freedom for a Chi-Square test of independence on a 3 × 4 contingency table?",
    options: ["12", "7", "6", "5"],
    answer: 2,
  },
  {
    q: "If Cramér's V equals 0.04 in a very large dataset (N = 50,000) with p < 0.001, what is the best interpretation?",
    options: [
      "The association is both statistically significant and practically huge",
      "The Chi-square calculation must have an error",
      "The association is statistically significant due to large N, but its practical strength is negligible",
      "The variables are guaranteed to be causally independent",
    ],
    answer: 2,
  },
  {
    q: "In a 2×2 table, how does the Odds Ratio (OR) relate to Relative Risk (RR)?",
    options: [
      "OR is always smaller than RR",
      "OR ≈ RR when the outcome is rare; when common, OR is farther from 1 than RR",
      "OR and RR are algebraically identical for every dataset",
      "RR can only be computed in case-control studies, whereas OR requires experiments",
    ],
    answer: 1,
  },
  {
    q: "Why do we use One-Way ANOVA instead of running multiple pairwise independent t-tests across 5 groups?",
    options: [
      "ANOVA does not require independent observations",
      "Multiple t-tests inflate the family-wise Type I error rate",
      "ANOVA works only on categorical outcomes",
      "t-tests cannot compute p-values for more than 20 observations",
    ],
    answer: 1,
  },
  {
    q: "In a Two-Way ANOVA, what does a statistically significant A × B interaction indicate?",
    options: [
      "Factor A and Factor B are collinear and one must be dropped",
      "The effect of Factor A on the outcome depends on the level of Factor B",
      "Both main effects must equal zero",
      "The residuals are not normally distributed",
    ],
    answer: 1,
  },
  {
    q: "Which critical assumption must be verified before interpreting a standard ANCOVA model?",
    options: [
      "All covariates must be strictly categorical",
      "Homogeneity of regression slopes (no Group × Covariate interaction)",
      "The dependent variable must have a mean of zero",
      "Every group must have an identical covariate mean",
    ],
    answer: 1,
  },
  {
    q: "Which MANOVA test statistic is generally the most robust to violations of multivariate normality and covariance homogeneity?",
    options: [
      "Roy's Largest Root",
      "Pillai's Trace",
      "Hotelling-Lawley Trace",
      "Bartlett's Sphericity",
    ],
    answer: 1,
  },
  {
    q: "Why should features usually be standardized (z-scored) before running Principal Component Analysis (PCA)?",
    options: [
      "To convert categorical variables into ordinal ranks",
      "So variables with larger numeric scales or units do not dominate the first principal components",
      "Because PCA requires all eigenvalues to equal 1",
      "To guarantee that principal components are correlated with each other",
    ],
    answer: 1,
  },
  {
    q: "What is the key conceptual difference between PCA and Factor Analysis (EFA)?",
    options: [
      "PCA models total variance into orthogonal components, while Factor Analysis models shared variance caused by latent factors",
      "PCA requires Varimax rotation, while Factor Analysis never uses rotation",
      "Factor Analysis can only analyze 2 variables, while PCA analyzes 3+",
      "PCA requires KMO ≥ 0.80, whereas Factor Analysis ignores correlations",
    ],
    answer: 0,
  },
];

export default function DataScienceMultivariate() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [workbenchTab, setWorkbenchTab] = useState("explorer");
  const [selectedPillarId, setSelectedPillarId] = useState(MULTIVARIATE_PILLARS[0].id);
  const [labChecks, setLabChecks] = useState(() => {
    try {
      const saved = localStorage.getItem("ds13_lab_checks");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("ds13_lab_checks", JSON.stringify(labChecks));
    } catch {
      // ignore storage errors
    }
  }, [labChecks]);

  const toggleLabCheck = (id) => {
    setLabChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabsCount = LAB_CHECKLIST_ITEMS.filter((i) => labChecks[i.id]).length;
  const selectedPillar =
    MULTIVARIATE_PILLARS.find((p) => p.id === selectedPillarId) || MULTIVARIATE_PILLARS[0];

  const quizScore = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (quizAnswers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800">
      <ModuleNav />

      {/* Header */}
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/learning/data-science")}
              className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors cursor-pointer"
              title="Back to Data Science Course"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  DS13 · Multivariate &amp; Categorical
                </span>
                <span>Phase 3 · Statistical Inference &amp; Multivariate</span>
                <span>•</span>
                <span>Intermediate to Advanced</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                Multivariate &amp; Categorical Data Analysis
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl border border-stone-200 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <BookOpen size={15} />
              <span>Curriculum</span>
            </button>
            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <LineChart size={15} />
              <span>Workbench &amp; Quiz</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === "curriculum" ? (
          <DataScienceMultivariateSections />
        ) : (
          <div className="space-y-6">
            {/* Workbench Sub-navigation */}
            <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
              <button
                onClick={() => setWorkbenchTab("explorer")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "explorer"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Layers size={15} />
                <span>Multivariate Explorer</span>
              </button>
              <button
                onClick={() => setWorkbenchTab("checklist")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "checklist"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <ListChecks size={15} />
                <span>
                  Practical Labs ({completedLabsCount}/{LAB_CHECKLIST_ITEMS.length})
                </span>
              </button>
              <button
                onClick={() => setWorkbenchTab("formulas")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "formulas"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <TrendingUp size={15} />
                <span>Formulas Reference</span>
              </button>
              <button
                onClick={() => setWorkbenchTab("quiz")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "quiz"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <HelpCircle size={15} />
                <span>Knowledge Assessment</span>
              </button>
            </div>

            {workbenchTab === "explorer" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-2.5">
                  {MULTIVARIATE_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillarId(pillar.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedPillarId === pillar.id
                          ? "bg-white border-emerald-500 shadow-sm ring-1 ring-emerald-500/20"
                          : "bg-white/70 border-stone-200 hover:bg-white"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{pillar.title}</div>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Pillar Breakdown
                  </div>
                  <h2 className="text-xl font-bold text-stone-900 mt-1">
                    {selectedPillar.title}
                  </h2>
                  <p className="text-sm text-stone-600 mt-2">{selectedPillar.summary}</p>
                  <div className="mt-5 space-y-3">
                    {selectedPillar.details.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200/70"
                      >
                        <CheckCircle2
                          size={18}
                          className="text-emerald-600 shrink-0 mt-0.5"
                        />
                        <span className="text-sm text-stone-800 leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {workbenchTab === "checklist" && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      DS13 Practical Labs &amp; Assignments Checklist
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                      Track your progress across the integrated multivariate lab and four core assignments.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    {completedLabsCount} / {LAB_CHECKLIST_ITEMS.length} Completed
                  </span>
                </div>
                <div className="space-y-2.5">
                  {LAB_CHECKLIST_ITEMS.map((item) => {
                    const checked = !!labChecks[item.id];
                    return (
                      <label
                        key={item.id}
                        onClick={() => toggleLabCheck(item.id)}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? "bg-emerald-50/60 border-emerald-200"
                            : "bg-stone-50/50 border-stone-200 hover:bg-stone-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="h-4 w-4 accent-emerald-600 rounded cursor-pointer"
                        />
                        <span
                          className={`text-sm ${
                            checked ? "text-stone-500 line-through" : "text-stone-800 font-medium"
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {workbenchTab === "formulas" && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-stone-900 mb-2">
                  DS13 Multivariate &amp; Categorical Formulas Reference
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mb-4">
                  Core test statistics, effect sizes, matrix decompositions, and variance equations.
                </p>
                <pre className="bg-stone-900 text-stone-100 p-5 rounded-xl text-xs sm:text-sm overflow-x-auto leading-relaxed font-mono">
                  {FORMULAS_SNIPPET}
                </pre>
              </div>
            )}

            {workbenchTab === "quiz" && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-stone-200 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      DS13 Knowledge Assessment
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Test your understanding of categorical inference, ANOVA/ANCOVA/MANOVA, PCA, and Factor Analysis.
                    </p>
                  </div>
                  {quizSubmitted && (
                    <div className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm">
                      Score: {quizScore} / {QUIZ_QUESTIONS.length}
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((item, qIdx) => {
                    const selected = quizAnswers[qIdx];
                    return (
                      <div key={qIdx} className="space-y-2.5">
                        <div className="font-semibold text-sm sm:text-base text-stone-900">
                          {qIdx + 1}. {item.q}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.options.map((opt, oIdx) => {
                            const isSelected = selected === oIdx;
                            const isCorrect = item.answer === oIdx;
                            let btnClass =
                              "border-stone-200 bg-stone-50/70 text-stone-800 hover:bg-stone-100";
                            if (quizSubmitted) {
                              if (isCorrect) {
                                btnClass =
                                  "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (isSelected && !isCorrect) {
                                btnClass =
                                  "border-rose-400 bg-rose-50 text-rose-900";
                              }
                            } else if (isSelected) {
                              btnClass =
                                "border-stone-900 bg-stone-900 text-white font-semibold";
                            }
                            return (
                              <button
                                key={oIdx}
                                disabled={quizSubmitted}
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                }
                                className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer ${btnClass}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && isCorrect && (
                                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                )}
                                {quizSubmitted && isSelected && !isCorrect && (
                                  <XCircle size={16} className="text-rose-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center gap-3">
                  {!quizSubmitted ? (
                    <button
                      onClick={() => setQuizSubmitted(true)}
                      className="px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 cursor-pointer"
                    >
                      Submit Answers
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="px-5 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 text-sm font-semibold hover:bg-stone-50 cursor-pointer"
                    >
                      Retake Quiz
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-10 pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() =>
              navigate("/learning/data-science/nonparametric-robust-statistical-methods")
            }
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS12 — Nonparametric &amp; Robust Statistical Methods</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-science/time-series-analysis-statistical-forecasting")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DS14 — Time Series Analysis &amp; Statistical Forecasting</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
