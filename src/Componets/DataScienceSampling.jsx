import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceSamplingSections from "./DataScienceSamplingSections";

const SAMPLING_PILLARS = [
  {
    id: "sampling_designs",
    title: "1. Probability Sampling & Bias",
    summary: "SRS, systematic, stratified (proportional/Neyman), and cluster sampling vs sampling bias.",
    details: [
      "Stratified sampling selects from EVERY stratum to guarantee subgroup representation; Cluster sampling selects SOME clusters for fieldwork efficiency.",
      "Sampling error decreases with larger n; Sampling bias (selection, undercoverage, nonresponse, survivorship) does NOT disappear with larger n.",
      "Survey weights w_i = 1 / π_i adjust for unequal selection probabilities.",
    ],
  },
  {
    id: "estimation_theory",
    title: "2. Estimator Properties, MLE & MoM",
    summary: "Unbiasedness, consistency, efficiency, MSE = Var + Bias², MLE, and Method of Moments.",
    details: [
      "Sample variance S² divides by (n − 1) for unbiasedness; Normal MLE σ̂² divides by n (biased downward in finite samples, yet consistent).",
      "MSE(θ̂) = Var(θ̂) + Bias(θ̂)² captures the bias-variance trade-off.",
      "MLE maximizes log-likelihood ℓ(θ) = Σ log f(xᵢ; θ); MoM matches theoretical moments to sample moments.",
    ],
  },
  {
    id: "ci_sample_size",
    title: "3. Confidence Intervals & Sample Size",
    summary: "Frequentist CI coverage, z vs t intervals, Wilson proportion intervals, FPC, nonresponse, and DEFF.",
    details: [
      "Unknown σ uses Student's t-interval: x̄ ± t_(α/2, n−1)(s / √n); Wilson score is preferred over Wald for proportions.",
      "Sample size: n_mean = (zσ/E)² and n_prop = z²p(1−p)/E² (use p=0.5 when unknown), rounded up.",
      "Adjust for finite populations n₀/(1 + (n₀−1)/N), nonresponse n/r, and cluster design effect DEFF ≈ 1 + (m−1)ρ.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds07_lab1", label: "Lab 1: Simple Random Sampling of 500 from 100,000 N(5000, 1200²) and compare sample vs pop stats" },
  { id: "ds07_lab2", label: "Lab 2: Compare SRS, systematic, and proportional stratified sampling across 4 departments" },
  { id: "ds07_lab3", label: "Lab 3: Simulate 10,000 sample means (n=40) from Exponential(100) to inspect sampling distribution" },
  { id: "ds07_lab4", label: "Lab 4: Construct 95% Student's t confidence interval for sample mean using scipy.stats.t" },
  { id: "ds07_lab5", label: "Lab 5: Compute Bernoulli MLE and evaluate log-likelihood function" },
  { id: "ds07_lab6", label: "Lab 6 & Project: Compute sample sizes (385) and build Customer Survey Intelligence framework" },
];

const FORMULAS_SNIPPET = `Sampling & Standard Errors:
  Systematic Interval : k = N / n
  Proportional Strat. : n_h = n · (N_h / N)
  Survey Weight       : w_i = 1 / π_i
  SE of Mean          : SE(X̄) = σ / √n   (with FPC: · √((N − n)/(N − 1)))
  SE of Proportion    : SE(p̂) = √(p(1 − p) / n)

Estimator Properties & MLE:
  Bias & MSE          : Bias = E[θ̂] − θ   |   MSE = Var(θ̂) + Bias²
  Bernoulli / Poisson : p̂_MLE = X̄          |   λ̂_MLE = X̄
  Normal Variance MLE : σ̂²_MLE = Σ(X_i − X̄)² / n   (vs S² using n − 1)

Confidence Intervals & Sample Size:
  Mean CI (known σ)   : x̄ ± z_(α/2) · (σ / √n)
  Mean CI (unknown σ) : x̄ ± t_(α/2, n−1) · (s / √n)
  Sample Size (Mean)  : n = (z · σ / E)²       [round up]
  Sample Size (Prop.) : n = z² · p(1 − p) / E² [use p=0.5 if unknown]
  Adjustments         : n_invite = n / r   |   n_adj = n_SRS · DEFF`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the difference between a target population and an accessible population?",
    options: [
      "They are always identical",
      "Target is the complete group of interest; accessible is the portion researchers can practically reach",
      "Accessible is always larger than target",
      "Target population only includes survey respondents",
    ],
    correctIndex: 1,
    explanation:
      "Target population is the full group to which findings should apply; accessible population is the reachable subset.",
  },
  {
    id: 2,
    question: "Which sampling method divides the population into homogeneous subgroups and selects participants from EVERY subgroup?",
    options: [
      "Cluster sampling",
      "Stratified sampling",
      "Systematic sampling",
      "Voluntary response sampling",
    ],
    correctIndex: 1,
    explanation:
      "Stratified sampling samples within every stratum, whereas cluster sampling selects only a subset of clusters.",
  },
  {
    id: 3,
    question: "When can systematic sampling produce biased results?",
    options: [
      "When the population list has periodic patterns matching the sampling interval k",
      "Whenever N is larger than 1,000",
      "When a random starting point is chosen",
      "Never",
    ],
    correctIndex: 0,
    explanation:
      "If the ordered list has a cycle aligning with interval k, systematic sampling can repeatedly hit the same machine/group.",
  },
  {
    id: 4,
    question: "Does increasing sample size automatically eliminate sampling bias?",
    options: [
      "Yes, always",
      "No — a large biased sample produces a precise estimate of the wrong population quantity",
      "Yes, when n > 1,000",
      "Only for proportions",
    ],
    correctIndex: 1,
    explanation:
      "Larger n reduces random sampling error, not systematic sampling bias from flawed frames, selection, or nonresponse.",
  },
  {
    id: 5,
    question: "What is the standard error of the sample mean under independent sampling?",
    options: ["σ × √n", "σ / n", "σ / √n", "σ² / √n"],
    correctIndex: 2,
    explanation:
      "SE(X̄) = σ / √n, the standard deviation of the sampling distribution of the sample mean.",
  },
  {
    id: 6,
    question: "How is Mean Squared Error (MSE) of an estimator θ̂ decomposed?",
    options: [
      "Var(θ̂) − Bias(θ̂)",
      "Var(θ̂) + Bias(θ̂)²",
      "Bias(θ̂) / Var(θ̂)",
      "√Var(θ̂) + Bias(θ̂)",
    ],
    correctIndex: 1,
    explanation:
      "MSE(θ̂) = E[(θ̂ − θ)²] = Var(θ̂) + Bias(θ̂)², capturing the bias-variance trade-off.",
  },
  {
    id: 7,
    question: "In 10 independent Bernoulli trials with 7 successes and 3 failures, what is the Maximum Likelihood Estimate p̂_MLE?",
    options: ["0.30", "0.50", "0.70", "0.75"],
    correctIndex: 2,
    explanation:
      "Maximizing ℓ(p) = 7 log p + 3 log(1 − p) gives p̂_MLE = 7 / 10 = 0.70 (the sample proportion).",
  },
  {
    id: 8,
    question: "Why is Student's t-distribution used instead of Z when constructing a confidence interval for a mean with unknown σ?",
    options: [
      "Because the sample mean is always biased",
      "To account for the extra uncertainty from estimating σ with sample standard deviation s",
      "Because proportions require t-values",
      "To make the interval narrower",
    ],
    correctIndex: 1,
    explanation:
      "Estimating σ with s adds variability, which Student's t-distribution accounts for via heavier tails (especially at small df = n − 1).",
  },
  {
    id: 9,
    question: "What is the correct frequentist interpretation of a 95% confidence interval [₹2,300, ₹2,700]?",
    options: [
      "There is a 95% probability that the fixed population mean is inside this specific interval",
      "95% of customers spend between ₹2,300 and ₹2,700",
      "The interval was generated by a procedure that covers the fixed population mean in ~95% of repeated samples under its assumptions",
      "The sample mean has a 95% chance of changing",
    ],
    correctIndex: 2,
    explanation:
      "The 95% confidence level refers to the long-run coverage frequency of the interval-generating procedure across repeated samples.",
  },
  {
    id: 10,
    question: "When planning sample size for a population proportion with unknown p at 95% confidence and ±5% margin of error, what conservative value of p maximizes n?",
    options: ["p = 0.10", "p = 0.25", "p = 0.50", "p = 0.90"],
    correctIndex: 2,
    explanation:
      "p(1 − p) reaches its maximum of 0.25 at p = 0.50, giving n = 385 for z = 1.96 and E = 0.05.",
  },
  {
    id: 11,
    question: "If 500 completed responses are required and the expected response rate is 80%, how many invitations should be sent?",
    options: ["400", "500", "625", "750"],
    correctIndex: 2,
    explanation:
      "n_invite = n_required / r = 500 / 0.80 = 625 invitations.",
  },
  {
    id: 12,
    question: "How does a design effect (DEFF) of 1.5 affect a required simple-random-sample size of 400?",
    options: [
      "Reduces it to 267",
      "Leaves it at 400",
      "Increases it to 600 (400 × 1.5)",
      "Increases it to 800",
    ],
    correctIndex: 2,
    explanation:
      "Preliminary complex-design planning multiplies the SRS sample size by the design effect: n_adjusted = 400 × 1.5 = 600.",
  },
];

export default function DataScienceSampling() {
  return (
    <DataScienceModuleLayout
      moduleId="sampling-theory-estimation-confidence-intervals"
      orangeBadge="DS07 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="SAMPLING · ESTIMATION · MLE & MOM · CONFIDENCE INTERVALS · SAMPLE SIZE"
      title="DS07 — Sampling Theory, Estimation & Confidence Intervals"
      description="Beginner to Advanced · Phase 1 — Statistical Data Analysis. Design probability samples, diagnose sampling bias, evaluate estimator properties, apply MLE and Method of Moments, construct confidence intervals, and calculate sample sizes."
      sectionsComponent={<DataScienceSamplingSections />}
      explorerTabLabel="1. Sampling & Estimation Explorer"
      explorerHeading="Sampling, Estimation & Confidence Intervals Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={SAMPLING_PILLARS}
      labTabLabel="2. Python Labs & Project Checklist"
      labHeading="DS07 Python Labs & Survey Intelligence Project"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS07 Formula Summary"
      formulasHeading="DS07 — Sampling, Estimation & CI Formula Summary"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (12 Questions)"
      quizHeading="DS07 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS06 — Probability Distributions & Statistical Simulation",
        route: "/learning/data-science/probability-distributions-statistical-simulation",
      }}
      nextNav={{
        label: "Next: DS08 — Hypothesis Testing & Statistical Decision-Making",
        route: "/learning/data-science/hypothesis-testing-statistical-decision-making",
      }}
    />
  );
}
