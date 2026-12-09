import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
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
  return (
    <DataScienceModuleLayout
      moduleId="exploratory-data-analysis-descriptive-statistics"
      orangeBadge="DS03 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="EDA · CENTRAL TENDENCY · DISPERSION · SKEWNESS · CORRELATION · ROBUST STATS"
      title="DS03 — Exploratory Data Analysis & Descriptive Statistics"
      description="Beginner to Intermediate · Core Statistical Module (Theory + Mathematics + Python + Research Labs). Master univariate, bivariate, and multivariate EDA, central tendency, dispersion, quantiles, skewness/kurtosis, covariance/correlation, and robust statistics."
      sectionsComponent={<DataScienceEdaSections />}
      explorerTabLabel="1. EDA Levels Explorer"
      explorerHeading="Exploratory Data Analysis Levels"
      explorerDetailsSuffix="Techniques & Examples"
      explorerItems={EDA_LEVELS}
      labTabLabel="2. DS03 Python Labs Checklist"
      labHeading="DS03 Practical Python Labs — Univariate, Bivariate & Multivariate EDA"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. Descriptive Formula Reference"
      formulasHeading="DS03 — Important Mathematical Formula Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (15 Questions)"
      quizHeading="DS03 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS02 — Data Quality & Statistical Preprocessing",
        route: "/learning/data-science/data-quality-statistical-preprocessing",
      }}
      nextNav={{
        label: "Next: DS04 — Statistical Visualization & Analytical Interpretation",
        route: "/learning/data-science/statistical-visualization-analytical-interpretation",
      }}
    />
  );
}
