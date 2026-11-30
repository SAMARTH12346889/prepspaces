import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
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
    id: 1,
    question: "When should Fisher's Exact Test be used instead of Pearson's Chi-Square test in a 2×2 contingency table?",
    options: [
      "Whenever sample size exceeds 1,000 observations",
      "When expected cell counts fall below 5 or sample sizes are small",
      "When both variables are continuous numerical measurements",
      "When testing equality of three or more group variances",
    ],
    correctIndex: 1,
    explanation:
      "When expected cell counts fall below 5 (or sample size is small), the Chi-Square asymptotic approximation breaks down; Fisher's Exact Test evaluates exact hypergeometric probabilities.",
  },
  {
    id: 2,
    question: "What is the degrees of freedom for a Chi-Square test of independence on a 3 × 4 contingency table?",
    options: ["12", "7", "6", "5"],
    correctIndex: 2,
    explanation:
      "Degrees of freedom are df = (R − 1)(C − 1) = (3 − 1)(4 − 1) = 2 × 3 = 6.",
  },
  {
    id: 3,
    question: "If Cramér's V equals 0.04 in a very large dataset (N = 50,000) with p < 0.001, what is the best interpretation?",
    options: [
      "The association is both statistically significant and practically huge",
      "The Chi-square calculation must have an error",
      "The association is statistically significant due to large N, but its practical strength is negligible",
      "The variables are guaranteed to be causally independent",
    ],
    correctIndex: 2,
    explanation:
      "Large samples make even tiny deviations from independence yield p < 0.001, while Cramér's V = 0.04 measures effect size and shows the association is practically very weak.",
  },
  {
    id: 4,
    question: "In a 2×2 table, how does the Odds Ratio (OR) relate to Relative Risk (RR)?",
    options: [
      "OR is always smaller than RR",
      "OR ≈ RR when the outcome is rare; when common, OR is farther from 1 than RR",
      "OR and RR are algebraically identical for every dataset",
      "RR can only be computed in case-control studies, whereas OR requires experiments",
    ],
    correctIndex: 1,
    explanation:
      "Under the rare-disease assumption (< 10% incidence), OR closely approximates RR; for common outcomes, OR exaggerates the association relative to RR.",
  },
  {
    id: 5,
    question: "Why do we use One-Way ANOVA instead of running multiple pairwise independent t-tests across 5 groups?",
    options: [
      "ANOVA does not require independent observations",
      "Multiple t-tests inflate the family-wise Type I error rate",
      "ANOVA works only on categorical outcomes",
      "t-tests cannot compute p-values for more than 20 observations",
    ],
    correctIndex: 1,
    explanation:
      "Testing 10 pairwise comparisons across 5 groups at α = 0.05 raises the overall probability of at least one false positive well above 5%; ANOVA performs a single omnibus F-test first.",
  },
  {
    id: 6,
    question: "In a Two-Way ANOVA, what does a statistically significant A × B interaction indicate?",
    options: [
      "Factor A and Factor B are collinear and one must be dropped",
      "The effect of Factor A on the outcome depends on the level of Factor B",
      "Both main effects must equal zero",
      "The residuals are not normally distributed",
    ],
    correctIndex: 1,
    explanation:
      "An interaction means lines in an interaction plot are non-parallel — the magnitude or direction of Factor A's effect varies across levels of Factor B.",
  },
  {
    id: 7,
    question: "Which critical assumption must be verified before interpreting a standard ANCOVA model?",
    options: [
      "All covariates must be strictly categorical",
      "Homogeneity of regression slopes (no Group × Covariate interaction)",
      "The dependent variable must have a mean of zero",
      "Every group must have an identical covariate mean",
    ],
    correctIndex: 1,
    explanation:
      "Standard ANCOVA assumes the relationship (slope) between the continuous covariate and outcome is parallel across all comparison groups.",
  },
  {
    id: 8,
    question: "Which MANOVA test statistic is generally the most robust to violations of multivariate normality and covariance homogeneity?",
    options: [
      "Roy's Largest Root",
      "Pillai's Trace",
      "Hotelling-Lawley Trace",
      "Bartlett's Sphericity",
    ],
    correctIndex: 1,
    explanation:
      "Pillai's Trace sums explained variance proportions across discriminant dimensions and is the most robust multivariate test statistic against moderate assumption violations.",
  },
  {
    id: 9,
    question: "Why should features usually be standardized (z-scored) before running Principal Component Analysis (PCA)?",
    options: [
      "To convert categorical variables into ordinal ranks",
      "So variables with larger numeric scales or units do not dominate the first principal components",
      "Because PCA requires all eigenvalues to equal 1",
      "To guarantee that principal components are correlated with each other",
    ],
    correctIndex: 1,
    explanation:
      "PCA maximizes variance; without standardization (using the correlation matrix R), features measured in large units (like income in dollars vs age in years) dominate PC1.",
  },
  {
    id: 10,
    question: "What is the key conceptual difference between PCA and Factor Analysis (EFA)?",
    options: [
      "PCA models total variance into orthogonal components, while Factor Analysis models shared variance caused by latent factors",
      "PCA requires Varimax rotation, while Factor Analysis never uses rotation",
      "Factor Analysis can only analyze 2 variables, while PCA analyzes 3+",
      "PCA requires KMO ≥ 0.80, whereas Factor Analysis ignores correlations",
    ],
    correctIndex: 0,
    explanation:
      "PCA creates orthogonal linear combinations capturing total variance (common + unique), whereas Factor Analysis models observed correlations as driven by underlying latent factors plus unique error.",
  },
];

export default function DataScienceMultivariate() {
  return (
    <DataScienceModuleLayout
      moduleId="multivariate-categorical-data-analysis"
      orangeBadge="DS13 · Phase 3 — Statistical Inference & Multivariate"
      emeraldBadge="CATEGORICAL · CHI-SQUARE · ANOVA/ANCOVA/MANOVA · PCA · FACTOR ANALYSIS"
      title="DS13 — Multivariate & Categorical Data Analysis"
      description="Intermediate to Advanced · Statistical Inference & Multivariate Statistics. Analyze contingency tables with Chi-square, Fisher's exact, Cramér's V, RR & OR, compare groups with ANOVA, ANCOVA & MANOVA, compute partial correlations, and perform standardized PCA and EFA/CFA."
      sectionsComponent={<DataScienceMultivariateSections />}
      explorerTabLabel="1. Multivariate & Categorical Explorer"
      explorerHeading="Multivariate & Categorical Methods Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={MULTIVARIATE_PILLARS}
      labTabLabel="2. DS13 Practical Labs Checklist (6 Labs)"
      labHeading="DS13 Practical Labs & University Assignments"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS13 Key Formulas Reference"
      formulasHeading="DS13 — Multivariate & Categorical Formulas Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (10 Questions)"
      quizHeading="DS13 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS12 — Nonparametric & Robust Statistical Methods",
        route: "/learning/data-science/nonparametric-robust-statistical-methods",
      }}
      nextNav={{
        label: "Next: DS14 — Time Series Analysis & Statistical Forecasting",
        route: "/learning/data-science/time-series-analysis-statistical-forecasting",
      }}
    />
  );
}
