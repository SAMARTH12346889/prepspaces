import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceExperimentalDesignSections from "./DataScienceExperimentalDesignSections";

const EXPERIMENT_PILLARS = [
  {
    id: "randomization_blocking",
    title: "1. Randomization, Blocking & Factorial",
    summary: "Simple, block, stratified, and persistent randomization; 2×2 factorial main & interaction effects.",
    details: [
      "Randomization balances known and unknown confounders on average; persistent hashing prevents users flipping versions.",
      "Blocking / stratification groups similar units (e.g., Mobile vs Desktop) before randomization to reduce variance.",
      "Factorial designs test multiple factors simultaneously to uncover both main effects and interaction effects.",
    ],
  },
  {
    id: "metrics_ab",
    title: "2. ATE, ITT & A/B Lifecycle",
    summary: "Potential outcomes, Intent-to-Treat, primary/secondary/guardrail metrics, A/A tests, and SRM.",
    details: [
      "ATE = E[Y(1) − Y(0)] estimated by Ȳ_T − Ȳ_C; Intent-to-Treat (ITT) preserves randomization.",
      "Define Primary metric, Secondary metrics, and Guardrail metrics (latency, refunds, errors) before launch.",
      "Use A/A tests to validate tracking and check Sample Ratio Mismatch (SRM) before trusting results.",
    ],
  },
  {
    id: "mde_sequential",
    title: "3. MDE, Power, Sequential & Validity",
    summary: "Two-proportion sample size, avoiding continuous peeking, alpha spending, CUPED, and 4 validities.",
    details: [
      "Smaller MDEs require dramatically larger samples (10%→12%: ~3,840/group; 10%→10.5%: ~58,800/group).",
      "Never stop early simply because p < 0.05 on a peek; use fixed-horizon or group sequential alpha-spending.",
      "Protect Internal, External, Construct, and Statistical Conclusion validity; CUPED reduces variance using pre-experiment data.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds09_lab1", label: "Lab 1: Design a Website Conversion A/B test (hypotheses, unit, primary metric, absolute & relative lift)" },
  { id: "ds09_lab2", label: "Lab 2: Simulate 10,000-user simple, persistent SHA-256, and device-stratified randomization; check SRM" },
  { id: "ds09_lab3", label: "Lab 3: Construct a 2×2 factorial experiment and compute main effects and interaction effects" },
  { id: "ds09_lab4", label: "Lab 4: Design a counterbalanced repeated-measures usability study (A→B vs B→A)" },
  { id: "ds09_lab5", label: "Lab 5: Calculate MDE & required sample sizes across 2 pp, 1 pp, and 0.5 pp improvements" },
  { id: "ds09_lab6", label: "Lab 6: Complete end-to-end Online Product A/B Testing Project with instrumentation & guardrail checks" },
];

const FORMULAS_SNIPPET = `Treatment Effects & Conversion:
  Absolute Effect   = p_T − p_C
  Relative Lift     = ((p_T − p_C) / p_C) × 100
  ATE               = E[Y(1) − Y(0)]   |   ATE_hat = Ȳ_T − Ȳ_C
  Conversion Rate   = (Conversions / Eligible Users) × 100
  Revenue Per User  = Total Revenue / Eligible Users

Factorial & Sample Size:
  Full Factorial    = ∏ L_i   (e.g., 2 × 2 = 4,  2^3 = 8)
  2-Prop Sample Size:
    n = [ z_(1−α/2) √(2 p̄(1−p̄)) + z_(1−β) √(p₁(1−p₁) + p₂(1−p₂)) ]² / (p₂ − p₁)²
    (p₁=0.10, p₂=0.12, α=0.05, 80% power -> n ≈ 3,840 per group)

Covariate Adjustment:
  Y_i = β₀ + β₁ T_i + β₂ X_i + ε_i   (CUPED uses pre-experiment X_i)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main purpose of randomization?",
    options: [
      "To guarantee identical outcomes",
      "To reduce systematic differences between experimental groups",
      "To increase the conversion rate",
      "To eliminate the need for measurement",
    ],
    correctIndex: 1,
    explanation:
      "Randomization distributes both known and unknown participant characteristics across groups on average, reducing systematic bias.",
  },
  {
    id: 2,
    question: "What is the control group?",
    options: [
      "The group receiving the new intervention",
      "The group removed from the analysis",
      "The comparison group receiving the existing or defined baseline condition",
      "The group with the highest conversion rate",
    ],
    correctIndex: 2,
    explanation:
      "The control group provides the baseline experience against which the treatment group is compared.",
  },
  {
    id: 3,
    question: "What does a 2×2 factorial design investigate?",
    options: [
      "Two factors, each with two levels",
      "Two participants and two outcomes",
      "Two repeated measurements",
      "Two different sample sizes",
    ],
    correctIndex: 0,
    explanation:
      "A 2×2 factorial design tests all 4 combinations of two factors, each having two levels.",
  },
  {
    id: 4,
    question: "What is an interaction effect?",
    options: [
      "A missing value",
      "When one factor's effect depends on another factor's level",
      "A difference caused only by sample size",
      "A random assignment error",
    ],
    correctIndex: 1,
    explanation:
      "An interaction occurs when the impact of one factor changes depending on the level of a second factor.",
  },
  {
    id: 5,
    question: "What is the primary purpose of an MDE?",
    options: [
      "To describe the maximum possible effect",
      "To define the smallest effect the experiment is designed to detect",
      "To calculate the number of website visitors per day",
      "To eliminate Type I errors",
    ],
    correctIndex: 1,
    explanation:
      "The Minimum Detectable Effect (MDE) is the smallest meaningful treatment effect the experiment is powered to detect.",
  },
  {
    id: 6,
    question: "Why is repeatedly checking ordinary p-values risky?",
    options: [
      "It always increases sample size",
      "It reduces the number of participants",
      "It can inflate the overall false-positive probability",
      "It eliminates randomization",
    ],
    correctIndex: 2,
    explanation:
      "Continuous peeking and stopping when p < 0.05 inflates the Type I error rate; use fixed-horizon or alpha-spending sequential methods.",
  },
  {
    id: 7,
    question: "What does intent-to-treat analysis preserve?",
    options: [
      "Only the data from successful participants",
      "The original randomized group assignments",
      "Only participants who completed the intervention",
      "Only statistically significant outcomes",
    ],
    correctIndex: 1,
    explanation:
      "Intent-to-treat (ITT) analyses participants according to their original randomized assignment, preserving group comparability.",
  },
  {
    id: 8,
    question: "Which metric category helps detect unintended negative effects?",
    options: [
      "Primary metrics",
      "Guardrail metrics",
      "Decorative metrics",
      "Randomization metrics",
    ],
    correctIndex: 1,
    explanation:
      "Guardrail metrics (such as page load time, refunds, or error rates) detect harmful side effects even when the primary metric improves.",
  },
];

export default function DataScienceExperimentalDesign() {
  return (
    <DataScienceModuleLayout
      moduleId="experimental-design-ab-testing"
      orangeBadge="DS09 · Phase 3 — Statistical Inference & Experimental Methods"
      emeraldBadge="EXPERIMENTAL DESIGN · A/B TESTING · FACTORIAL · MDE · SEQUENTIAL"
      title="DS09 — Experimental Design & A/B Testing"
      description="Intermediate to Advanced · Phase 3 — Statistical Inference & Experimental Methods. Design randomized controlled experiments, implement persistent A/B assignment, run factorial and repeated-measures studies, calculate MDE and sample sizes, and avoid peeking and validity traps."
      sectionsComponent={<DataScienceExperimentalDesignSections />}
      explorerTabLabel="1. Experimentation Explorer"
      explorerHeading="Experimental Design & A/B Testing Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={EXPERIMENT_PILLARS}
      labTabLabel="2. DS09 Practical Labs Checklist (6 Labs)"
      labHeading="DS09 Practical Labs & End-to-End A/B Testing Project"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. A/B Testing & Sample Size Formulas"
      formulasHeading="DS09 — A/B Testing & Sample Size Formulas"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Module Knowledge Check (8 Questions)"
      quizHeading="DS09 — Module Knowledge Check"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS08 — Hypothesis Testing & Statistical Decision-Making",
        route: "/learning/data-science/hypothesis-testing-statistical-decision-making",
      }}
      nextNav={{
        label: "Next: DS10 — Causal Inference & Observational Studies",
        route: "/learning/data-science/causal-inference-observational-studies",
      }}
    />
  );
}
