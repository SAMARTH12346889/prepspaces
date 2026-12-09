import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceHypothesisSections from "./DataScienceHypothesisSections";

const HYPOTHESIS_PILLARS = [
  {
    id: "hyp_pvalues",
    title: "1. Hypotheses, P-Values & Errors",
    summary: "H₀ vs H₁, one/two-tailed tests, Type I (α), Type II (β), and statistical power (1 − β).",
    details: [
      "Choose test direction (one-tailed vs two-tailed) BEFORE inspecting the data; switching post-hoc inflates Type I error.",
      "P-value = P(statistic at least as extreme as observed | H₀ true). It is NOT P(H₀ true) and does NOT measure effect size.",
      "Fail to reject H₀ ≠ accepting H₀ as true (could be low power, small n, or noisy data).",
    ],
  },
  {
    id: "parametric_tests",
    title: "2. Z-Tests, T-Tests, ANOVA & Chi-Square",
    summary: "Select the right test for means, proportions, paired designs, 3+ groups, and frequencies.",
    details: [
      "Unknown σ: one-sample t-test; 2 independent groups: Welch's t-test (equal_var=False) as default; before-after: paired t-test.",
      "One-way ANOVA tests H₀: μ₁ = μ₂ = ... = μ_k via F = MS_between / MS_within; follow significant ANOVA with post hoc tests.",
      "Chi-square goodness-of-fit χ² = Σ(O − E)² / E tests 1 categorical variable against expected proportions.",
    ],
  },
  {
    id: "multiple_practical",
    title: "3. Multiple Testing & Practical Impact",
    summary: "Bonferroni/Holm (FWER), Benjamini–Hochberg (FDR), Cohen's d, and practical significance.",
    details: [
      "20 independent true nulls at α = 0.05 yield ~64.2% chance of ≥1 false positive: 1 − (1 − 0.05)²⁰.",
      "Bonferroni (α/m) and Holm control FWER; Benjamini–Hochberg (p_(i) ≤ iq/m) controls False Discovery Rate (FDR).",
      "Large samples make tiny effects statistically significant; evaluate Cohen's d, CIs, and minimum practically important effect.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds08_lab1", label: "Lab 1: One-sample t-test (stats.ttest_1samp) against reference mean 500" },
  { id: "ds08_lab2", label: "Lab 2: Welch's independent two-sample t-test (equal_var=False)" },
  { id: "ds08_lab3", label: "Lab 3: Paired-sample t-test (stats.ttest_rel) on before/after training scores" },
  { id: "ds08_lab4", label: "Lab 4: Two-proportion z-test on 100/1000 vs 130/1000 conversions (p ≈ 0.061)" },
  { id: "ds08_lab56", label: "Labs 5 & 6: One-way ANOVA (f_oneway) & Chi-square Goodness-of-Fit (chisquare)" },
  { id: "ds08_lab7p", label: "Lab 7 & Project: Compare Bonferroni vs Benjamini–Hochberg & build Enterprise Experimentation system" },
];

const FORMULAS_SNIPPET = `Errors, Power & Effect Size:
  Type I = α   |   Type II = β   |   Power = 1 − β
  Cohen's d    = (X̄1 − X̄2) / s_p   [0.2 small, 0.5 medium, 0.8 large]

Parametric Test Statistics:
  One-sample z : z = (x̄ − μ0) / (σ / √n)
  One-sample t : t = (x̄ − μ0) / (s / √n)             [df = n − 1]
  Welch t-test : t = (x̄1 − x̄2) / √(s1²/n1 + s2²/n2)
  Paired t     : t = d̄ / (s_d / √n)                  [df = n − 1]
  Two-prop z   : z = (p̂1 − p̂2) / √(p̂(1−p̂)(1/n1 + 1/n2))
  ANOVA F      : F = MS_between / MS_within
  Chi2 GoF     : χ² = Σ (O_i − E_i)² / E_i           [df = k − 1 − m]

Multiple Testing & Sample Size:
  FWER (m indep): 1 − (1 − α)^m
  Bonferroni   : α_adj = α / m
  Benjamini-H  : p_(i) ≤ (i / m) · q
  2-group n    : n = 2σ²(z_(α/2) + z_(1−β))² / δ²`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Why must the direction of a one-tailed hypothesis test be chosen BEFORE looking at the data?",
    options: [
      "To make the sample size larger",
      "Because switching from two-tailed to one-tailed after seeing the data inflates the Type I error rate",
      "Because SciPy only supports one-tailed tests",
      "To guarantee statistical significance",
    ],
    correctIndex: 1,
    explanation:
      "Choosing a one-tailed direction after inspecting the observed difference effectively doubles the false-positive risk.",
  },
  {
    id: 2,
    question: "If a hypothesis test produces p = 0.03 at α = 0.05, what does p = 0.03 mean?",
    options: [
      "There is a 3% probability that the null hypothesis is true",
      "There is a 97% probability that the alternative hypothesis is true",
      "Assuming H₀ and test assumptions hold, there is a 3% probability of observing a statistic at least this extreme",
      "The effect size is 3%",
    ],
    correctIndex: 2,
    explanation:
      "A p-value is computed assuming H₀ is true; it is P(data at least this extreme | H₀), not P(H₀ is true).",
  },
  {
    id: 3,
    question: "What is a Type I error?",
    options: [
      "Failing to reject a false null hypothesis (false negative)",
      "Rejecting a true null hypothesis (false positive)",
      "Using a paired t-test on paired data",
      "Having a sample size larger than 1,000",
    ],
    correctIndex: 1,
    explanation:
      "A Type I error (probability α) occurs when we reject H₀ even though H₀ is actually true.",
  },
  {
    id: 4,
    question: "If a study has Type II error probability β = 0.20 for a specified effect size, what is its statistical power?",
    options: ["0.20 (20%)", "0.50 (50%)", "0.80 (80%)", "0.95 (95%)"],
    correctIndex: 2,
    explanation: "Statistical power = 1 − β = 1 − 0.20 = 0.80 (80%).",
  },
  {
    id: 5,
    question: "When comparing two independent group means without assuming equal population variances, which test is a sensible default?",
    options: [
      "Paired t-test",
      "Welch's independent t-test",
      "Chi-square goodness-of-fit test",
      "One-sample z-test",
    ],
    correctIndex: 1,
    explanation:
      "Welch's t-test compares two independent means without requiring equal population variances.",
  },
  {
    id: 6,
    question: "In a classical paired t-test, what does the normality assumption apply to?",
    options: [
      "Only the before-measurements",
      "Only the after-measurements",
      "The distribution of paired differences D_i = X_after − X_before",
      "It requires equal sample sizes from unrelated groups",
    ],
    correctIndex: 2,
    explanation:
      "The paired t-test analyses within-pair differences D_i, so normality applies to those differences.",
  },
  {
    id: 7,
    question: "If a one-way ANOVA across 3 campaigns yields p < 0.05, what can we conclude immediately?",
    options: [
      "All three campaigns have different population means from each other",
      "At least one campaign's population mean differs; post hoc tests are needed to find which pairs differ",
      "Campaign C is definitely best",
      "The variances are unequal",
    ],
    correctIndex: 1,
    explanation:
      "ANOVA is an omnibus test: significance means at least one group mean differs, requiring post hoc comparisons (e.g., Tukey HSD) to locate specific pairs.",
  },
  {
    id: 8,
    question: "If 20 independent true null hypotheses are each tested at α = 0.05 without correction, approximately what is the probability of at least one false positive?",
    options: ["5%", "20%", "64.2%", "95%"],
    correctIndex: 2,
    explanation: "1 − (1 − 0.05)^20 = 1 − 0.95^20 ≈ 0.642 (64.2%).",
  },
  {
    id: 9,
    question: "Under Bonferroni correction for m = 10 tests at overall α = 0.05, what is the adjusted significance threshold per test?",
    options: ["0.05", "0.01", "0.005", "0.0005"],
    correctIndex: 2,
    explanation: "α_adjusted = α / m = 0.05 / 10 = 0.005.",
  },
  {
    id: 10,
    question: "Which multiple-testing procedure controls the False Discovery Rate (FDR) rather than Family-Wise Error Rate (FWER)?",
    options: [
      "Bonferroni correction",
      "Holm step-down procedure",
      "Benjamini–Hochberg procedure",
      "Welch's approximation",
    ],
    correctIndex: 2,
    explanation:
      "Benjamini–Hochberg controls the expected proportion of false discoveries among rejected hypotheses (FDR).",
  },
  {
    id: 11,
    question: "An experiment with n = 1,000,000 per group finds a 0.10 percentage-point conversion lift with p = 0.001. What should the business do?",
    options: [
      "Implement immediately because p < 0.05",
      "Evaluate practical significance (effect size, revenue vs engineering/operational cost) before deciding",
      "Re-run with n = 10 to check",
      "Conclude Cohen's d is large",
    ],
    correctIndex: 1,
    explanation:
      "Huge samples can make tiny, commercially negligible effects statistically significant; practical significance and ROI must be evaluated.",
  },
  {
    id: 12,
    question: "In a chi-square goodness-of-fit test across 4 categories with no estimated parameters, what are the degrees of freedom?",
    options: ["4", "3", "2", "1"],
    correctIndex: 1,
    explanation: "df = k − 1 = 4 − 1 = 3.",
  },
];

export default function DataScienceHypothesis() {
  return (
    <DataScienceModuleLayout
      moduleId="hypothesis-testing-statistical-decision-making"
      orangeBadge="DS08 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="HYPOTHESIS TESTING · P-VALUES · POWER · ANOVA · MULTIPLE TESTING"
      title="DS08 — Hypothesis Testing & Statistical Decision-Making"
      description="Beginner to Advanced · Phase 1 — Statistical Data Analysis. Formulate hypotheses, evaluate p-values and statistical power, run z-tests, t-tests, ANOVA, and chi-square tests, apply multiple-testing corrections, and distinguish statistical from practical significance."
      sectionsComponent={<DataScienceHypothesisSections />}
      explorerTabLabel="1. Hypothesis & Decision Explorer"
      explorerHeading="Hypothesis Testing & Statistical Decision-Making Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={HYPOTHESIS_PILLARS}
      labTabLabel="2. SciPy Labs & Project Checklist"
      labHeading="DS08 SciPy Labs & Enterprise Experimentation Project"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS08 Formula Summary"
      formulasHeading="DS08 — Hypothesis Testing Formula Summary"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (12 Questions)"
      quizHeading="DS08 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS07 — Sampling Theory, Estimation & Confidence Intervals",
        route: "/learning/data-science/sampling-theory-estimation-confidence-intervals",
      }}
      nextNav={{
        label: "Next: DS09 — Experimental Design & A/B Testing",
        route: "/learning/data-science/experimental-design-ab-testing",
      }}
    />
  );
}
