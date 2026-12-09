import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceDataQualitySections from "./DataScienceDataQualitySections";

const MISSINGNESS_MECHANISMS = [
  {
    id: "mcar",
    title: "MCAR — Missing Completely At Random",
    summary: "P(R | X, Y) = P(R): Missingness is independent of both observed and unobserved data.",
    details: [
      "Example: A server failure randomly drops 40 student examination records unrelated to scores, age, or study habits.",
      "Complete-case analysis is often unbiased under MCAR, though sample size and statistical precision decrease.",
      "Note: A non-significant Little's MCAR test does not prove MCAR or establish MAR.",
    ],
  },
  {
    id: "mar",
    title: "MAR — Missing At Random",
    summary: "P(R | X, Y) = P(R | X): Missingness depends on observed variables X, not on the missing value Y itself after conditioning on X.",
    details: [
      "Example: Older students are more likely to miss a follow-up exam, and student age is observed in the dataset.",
      "Supports multiple imputation and likelihood-based methods (MLE/FIML) when the imputation model is suitably specified.",
      "Simple mean or listwise deletion can introduce bias under MAR.",
    ],
  },
  {
    id: "mnar",
    title: "MNAR — Missing Not At Random",
    summary: "P(R | X, Y) depends on the unobserved value Y itself or on relevant unobserved factors.",
    details: [
      "Example: High-income participants are less likely to disclose their income, or severely ill patients skip follow-up surveys.",
      "Standard MAR-based imputation or mean/median imputation may produce biased conclusions.",
      "Requires selection models, pattern-mixture models, delta-adjustment, or sensitivity analysis.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds02_lab1", label: "Lab 01: Classify MCAR / MAR / MNAR scenarios, compute missing %, and build missingness indicators" },
  { id: "ds02_lab2a", label: "Lab 02A: Compute mean, median, SD, Q1, Q3, IQR, and fences for [25, 28, 30, 32, 35, 36, 38, 40, 42, 45, 250]" },
  { id: "ds02_lab2b", label: "Lab 02B: Compare Z-score vs modified Z-score (MAD) and justify retaining/treating the 250 observation" },
  { id: "ds02_lab3a", label: "Lab 03A: Audit data types, duplicates, inconsistent categories/dates/units, and cross-field rules" },
  { id: "ds02_lab3b", label: "Lab 03B: Apply log/sqrt transformation, Z-score standardization, and min-max scaling; compare distributions" },
  { id: "ds02_py", label: "Python Practical: Run Pandas/NumPy data quality audit (missingness, duplicates, range checks, IQR, log_amount)" },
];

const FORMULAS_SNIPPET = `Data Quality & Preprocessing Formulas:
  Completeness (%)   = (Non-missing values / Total expected values) × 100
  Missing (%)        = (Missing values / Total values) × 100
  Measurement Error  = Recorded Value − Actual Value

Outlier Detection:
  IQR                = Q3 − Q1
  Lower / Upper Fence= Q1 − 1.5(IQR)  |  Q3 + 1.5(IQR)
  Z-score            = (X − μ) / σ
  Modified Z-score   = 0.6745 × (X_i − median) / MAD

Transformations & Scaling:
  Logarithmic        = ln(X)            [requires X > 0]
  Square root        = √X               [requires X ≥ 0]
  Cube root          = ∛X               [works for negative, 0, positive]
  Reciprocal         = 1 / X            [requires X ≠ 0]
  Min-Max scaling    = (X − X_min) / (X_max − X_min)
  Z-standardization  = (X − μ) / σ      [does NOT guarantee normality]`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does data completeness measure?",
    options: [
      "Whether data is statistically normal",
      "Whether required information is present",
      "Whether the mean is correct",
      "Whether values are standardized",
    ],
    correctIndex: 1,
    explanation:
      "Completeness measures whether expected records and required field values are present, though complete data can still be inaccurate.",
  },
  {
    id: 2,
    question: "A server randomly loses records independently of all recorded characteristics. Which missingness mechanism is plausible?",
    options: ["MAR", "MNAR", "MCAR", "Structural missingness"],
    correctIndex: 2,
    explanation:
      "Missing Completely At Random (MCAR) means the probability of missingness is independent of both observed and unobserved data.",
  },
  {
    id: 3,
    question: "Missing examination scores depend on students' recorded ages, but not on the missing score after accounting for age. Which mechanism is plausible?",
    options: ["MCAR", "MAR", "MNAR", "Outlier"],
    correctIndex: 1,
    explanation:
      "Under Missing At Random (MAR), missingness depends on observed variables (such as recorded age) rather than the missing value itself once observed data is accounted for.",
  },
  {
    id: 4,
    question: "A high-income survey participant is less likely to disclose their actual income because of its magnitude. This is an example of:",
    options: ["MCAR", "MAR", "MNAR", "Duplicate data"],
    correctIndex: 2,
    explanation:
      "Missing Not At Random (MNAR) occurs when the probability of missingness depends on the unobserved value itself.",
  },
  {
    id: 5,
    question: "What is a major limitation of mean imputation?",
    options: [
      "It always increases variance",
      "It can underestimate variability and distort relationships",
      "It removes all observations",
      "It works only with categorical data",
    ],
    correctIndex: 1,
    explanation:
      "Replacing missing values with the mean artificially concentrates values at the center, reducing variance and distorting variable relationships.",
  },
  {
    id: 6,
    question: "Which method is generally less sensitive to extreme numerical observations?",
    options: ["Mean", "Median", "Maximum", "Range"],
    correctIndex: 1,
    explanation:
      "The median is a robust measure of central tendency that resists distortion from extreme outliers.",
  },
  {
    id: 7,
    question: "What is the IQR?",
    options: [
      "Mean minus median",
      "Q3 minus Q1",
      "Maximum minus minimum",
      "Variance divided by mean",
    ],
    correctIndex: 1,
    explanation:
      "The Interquartile Range (IQR = Q3 − Q1) measures the spread of the middle 50% of observations.",
  },
  {
    id: 8,
    question: "A scale consistently adds 2 kg to every measurement. What type of error is this?",
    options: [
      "Random error",
      "Systematic error",
      "Sampling error",
      "Missingness",
    ],
    correctIndex: 1,
    explanation:
      "Systematic measurement error consistently shifts measurements in a particular direction (e.g., due to miscalibration) and is not removed by increasing sample size.",
  },
  {
    id: 9,
    question: "What does a modified Z-score generally use?",
    options: [
      "Mean and range",
      "Median and MAD",
      "Maximum and minimum",
      "Mode and variance",
    ],
    correctIndex: 1,
    explanation:
      "The modified Z-score uses the median and Median Absolute Deviation (MAD), making it robust against extreme outliers.",
  },
  {
    id: 10,
    question: "Which transformation is conventionally restricted to strictly positive values?",
    options: ["Yeo-Johnson", "Cube root", "Box-Cox", "Z-score"],
    correctIndex: 2,
    explanation:
      "The conventional Box-Cox transformation requires strictly positive values (X > 0), whereas Yeo-Johnson and cube root also handle zero and negative values.",
  },
  {
    id: 11,
    question: "Does Z-score standardization guarantee a normally distributed variable?",
    options: [
      "Yes, always",
      "No",
      "Only for large datasets",
      "Only for categorical data",
    ],
    correctIndex: 1,
    explanation:
      "Z-score standardization shifts and rescales values to mean 0 and SD 1, preserving the underlying distribution's shape.",
  },
  {
    id: 12,
    question: "What should an analyst do when a genuine high-value transaction is identified as an outlier?",
    options: [
      "Always delete it",
      "Replace it with the mean",
      "Investigate and retain it when appropriate",
      "Convert it to zero",
    ],
    correctIndex: 2,
    explanation:
      "Genuine extreme events should be investigated and retained when relevant to the research question, using robust summaries or appropriate transformations if needed.",
  },
];

export default function DataScienceDataQuality() {
  return (
    <DataScienceModuleLayout
      moduleId="data-quality-statistical-preprocessing"
      orangeBadge="DS02 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="DATA QUALITY · MCAR/MAR/MNAR · OUTLIERS · TRANSFORMATIONS · VALIDATION"
      title="DS02 — Data Quality & Statistical Preprocessing"
      description="Beginner to Intermediate · Core Foundation Module (Theory + Mathematics + Practical Labs). Audit the six data quality dimensions, diagnose MCAR/MAR/MNAR missingness, distinguish measurement errors from genuine outliers, and apply justified mathematical transformations."
      sectionsComponent={<DataScienceDataQualitySections />}
      explorerTabLabel="1. MCAR / MAR / MNAR Explorer"
      explorerHeading="Missing Data Mechanisms Explorer (Rubin's Framework)"
      explorerDetailsSuffix="Statistical Implications"
      explorerItems={MISSINGNESS_MECHANISMS}
      labTabLabel="2. DS02 Practical Labs Checklist"
      labHeading="DS02 Practical Labs — Preprocessing & Quality Audit"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. Formulas & Transformations Reference"
      formulasHeading="DS02 — Mathematical Formulas & Transformations Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (12 Questions)"
      quizHeading="DS02 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS01 — Statistical Thinking & Data Analysis",
        route: "/learning/data-science",
      }}
      nextNav={{
        label: "Next: DS03 — Exploratory Data Analysis & Descriptive Statistics",
        route: "/learning/data-science/exploratory-data-analysis-descriptive-statistics",
      }}
    />
  );
}
