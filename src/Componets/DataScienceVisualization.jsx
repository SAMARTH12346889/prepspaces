import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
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
  return (
    <DataScienceModuleLayout
      moduleId="statistical-visualization-analytical-interpretation"
      orangeBadge="DS04 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="HISTOGRAMS · KDE · ECDF · BOX/VIOLIN · Q-Q PLOTS · UNCERTAINTY"
      title="DS04 — Statistical Visualization & Analytical Interpretation"
      description="Beginner to Intermediate · Core Statistical Module (Theory + Visualization + Python + Research Labs). Represent distributions, relationships, Q-Q comparisons, correlation heatmaps, and confidence intervals while avoiding graphical distortions."
      sectionsComponent={<DataScienceVisualizationSections />}
      explorerTabLabel="1. Visualization Families Explorer"
      explorerHeading="Statistical Visualization Families & Best Practices"
      explorerDetailsSuffix="Key Guidelines"
      explorerItems={VISUAL_FAMILIES}
      labTabLabel="2. DS04 Python Labs Checklist (6 Labs)"
      labHeading="DS04 Practical Python Labs — Seaborn, Matplotlib & SciPy"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. Binning, KDE & Uncertainty Formulas"
      formulasHeading="DS04 — Binning, KDE & Uncertainty Formulas Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (15 Questions)"
      quizHeading="DS04 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS03 — Exploratory Data Analysis & Descriptive Statistics",
        route: "/learning/data-science/exploratory-data-analysis-descriptive-statistics",
      }}
      nextNav={{
        label: "Next: DS05 — Probability Theory & Random Variables",
        route: "/learning/data-science/probability-theory-random-variables",
      }}
    />
  );
}
