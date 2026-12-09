import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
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
  return (
    <DataScienceModuleLayout
      moduleId="nonparametric-robust-statistical-methods"
      orangeBadge="DS12 · Statistical Inference · University-Level Study"
      emeraldBadge="NONPARAMETRIC · RANK TESTS · PERMUTATION · ROBUST REGRESSION"
      title="DS12 — Nonparametric & Robust Statistical Methods"
      description="Intermediate to Advanced · Statistical Inference. Perform rank-based and permutation inference (Sign, Mann–Whitney U, Wilcoxon, Kruskal–Wallis, Friedman), compute Spearman and Kendall rank correlations, and apply robust estimators and regression (MAD, Huber, Theil–Sen, Quantile)."
      sectionsComponent={<DataScienceNonparametricSections />}
      explorerTabLabel="1. Nonparametric & Robust Explorer"
      explorerHeading="Nonparametric & Robust Methods Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={NONPARAMETRIC_PILLARS}
      labTabLabel="2. DS12 Practical Labs Checklist (6 Labs)"
      labHeading="DS12 Practical Labs & University Assignments"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS12 Key Formulas Reference"
      formulasHeading="DS12 — Nonparametric & Robust Formulas Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (10 Questions)"
      quizHeading="DS12 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS11 — Regression Analysis & Generalized Linear Models",
        route: "/learning/data-science/regression-analysis-generalized-linear-models",
      }}
      nextNav={{
        label: "Next: DS13 — Multivariate & Categorical Data Analysis",
        route: "/learning/data-science/multivariate-categorical-data-analysis",
      }}
    />
  );
}
