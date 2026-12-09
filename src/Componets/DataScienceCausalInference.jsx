import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceCausalInferenceSections from "./DataScienceCausalInferenceSections";

const CAUSAL_PILLARS = [
  {
    id: "po_dags",
    title: "1. Potential Outcomes & DAGs",
    summary: "Counterfactuals Y(1)/Y(0), exchangeability/positivity/consistency/SUTVA, and backdoor criterion.",
    details: [
      "Fundamental problem of causal inference: we observe Y_i(1) or Y_i(0), never both simultaneously.",
      "Adjust for Confounders (A ← X → Y); do NOT adjust for Mediators (A → M → Y) for total effect or Colliders (A → C ← Y).",
      "Estimands: ATE = E[Y(1)−Y(0)], ATT = E[Y(1)−Y(0)|A=1], ATC = E[Y(1)−Y(0)|A=0], CATE(x).",
    ],
  },
  {
    id: "reg_propensity",
    title: "2. Regression & Propensity Scores",
    summary: "Standardization (g-formula), Propensity Score Matching, SMD balance, and IPTW.",
    details: [
      "Propensity score e(X) = P(A=1 | X) summarizes observed pre-treatment covariates for matching or IPTW.",
      "Check common support/overlap and covariate balance (target |SMD| < 0.10).",
      "Both regression adjustment and propensity scores rely on no unmeasured confounding.",
    ],
  },
  {
    id: "quasi_exp",
    title: "3. Quasi-Experiments (IV, DiD, RDD)",
    summary: "Instrumental Variables (2SLS/LATE), Difference-in-Differences, Regression Discontinuity, and sensitivity.",
    details: [
      "IV (Z → A → Y) requires relevance, independence, exclusion restriction, and monotonicity (estimates LATE for compliers).",
      "DiD compares over-time changes under parallel trends and no anticipation.",
      "RDD compares units just above vs below cutoff c (sharp vs fuzzy) under continuity; always run sensitivity & placebo checks.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds10_lab12", label: "Labs 1–2: Association vs Causation & Potential Outcomes simulation (true ATE vs confounded)" },
  { id: "ds10_lab34", label: "Labs 3–4: DAG construction (DAGitty) & Regression Adjustment / g-computation" },
  { id: "ds10_lab5", label: "Lab 5: Propensity Score Matching, common support check & SMD covariate balance" },
  { id: "ds10_lab6", label: "Lab 6: Instrumental Variables (2SLS), weak-instrument check & LATE interpretation" },
  { id: "ds10_lab78", label: "Labs 7–8: Difference-in-Differences (parallel trends) & Regression Discontinuity (bandwidth)" },
  { id: "ds10_lab910", label: "Labs 9–10: Sensitivity/placebo analysis & Complete Observational Causal Research Project" },
];

const FORMULAS_SNIPPET = `Potential Outcomes & Estimands:
  Observed Outcome : Y_i = A_i Y_i(1) + (1 − A_i) Y_i(0)
  ATE              : E[Y(1) − Y(0)]
  ATT / ATC        : E[Y(1) − Y(0) | A = 1]   |   E[Y(1) − Y(0) | A = 0]
  CATE(x)          : E[Y(1) − Y(0) | X = x]

Standardization & Propensity:
  g-formula ATE    : Σ_x [Ê(Y|A=1,X=x) − Ê(Y|A=0,X=x)] · P(X=x)
  Propensity Score : e(X) = P(A = 1 | X)
  IPTW Weights     : w_i = 1/e(X_i) if A_i=1 else 1/(1−e(X_i))
  Balance (SMD)    : (X̄_T − X̄_C) / √((s_T² + s_C²)/2)   [target |SMD| < 0.10]

Quasi-Experimental Estimators:
  Wald / IV (LATE) : (E[Y|Z=1] − E[Y|Z=0]) / (P(A=1|Z=1) − P(A=1|Z=0))
  DiD (2×2)        : (Ȳ_T,post − Ȳ_T,pre) − (Ȳ_C,post − Ȳ_C,pre)
  Sharp RDD        : lim_{x→c+} E[Y|X=x] − lim_{x→c−} E[Y|X=x]`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main difference between association and causation?",
    options: [
      "Association describes a relationship; causation concerns the effect of an intervention",
      "Association always proves causation",
      "Causation is only correlation between two variables",
      "There is no difference",
    ],
    correctIndex: 0,
    explanation:
      "Association P(Y|A) summarizes observed co-variation, whereas causation P(Y|do(A)) concerns what happens under an intervention.",
  },
  {
    id: 2,
    question: "What is a counterfactual?",
    options: [
      "An observed average",
      "The outcome that would have occurred under an alternative treatment condition",
      "A missing dataset column",
      "A regression coefficient",
    ],
    correctIndex: 1,
    explanation:
      "A counterfactual is the unobserved potential outcome a unit would have experienced had it received the alternative treatment.",
  },
  {
    id: 3,
    question: "What does a confounder do?",
    options: [
      "Only influences the outcome",
      "Only influences treatment",
      "Influences both treatment and outcome",
      "Always lies after treatment",
    ],
    correctIndex: 2,
    explanation:
      "A confounder is a common cause of both treatment and outcome (A ← X → Y), creating a non-causal backdoor path.",
  },
  {
    id: 4,
    question: "Which variable is typically not adjusted for when estimating the total treatment effect?",
    options: [
      "A pre-treatment confounder",
      "A mediator on the causal pathway",
      "A baseline outcome predictor",
      "A valid pre-treatment covariate",
    ],
    correctIndex: 1,
    explanation:
      "Adjusting for a mediator (A → M → Y) blocks part of the causal pathway and removes part of the total treatment effect.",
  },
  {
    id: 5,
    question: "What does a propensity score represent?",
    options: [
      "Probability of receiving treatment given observed covariates",
      "Probability of a significant p-value",
      "Expected outcome score",
      "Probability of being selected after treatment",
    ],
    correctIndex: 0,
    explanation:
      "The propensity score e(X) = P(A = 1 | X) is the conditional probability of treatment assignment given observed pre-treatment covariates.",
  },
  {
    id: 6,
    question: "What is the exclusion restriction in an instrumental-variable design?",
    options: [
      "The instrument must be unrelated to treatment",
      "The instrument must affect the outcome only through treatment",
      "The outcome must be binary",
      "Every participant must accept treatment",
    ],
    correctIndex: 1,
    explanation:
      "Exclusion restriction requires that instrument Z has no direct effect on outcome Y except through its effect on treatment A.",
  },
  {
    id: 7,
    question: "What is the key identifying assumption in a basic Difference-in-Differences design?",
    options: [
      "Perfect compliance",
      "Parallel trends in the absence of treatment",
      "Identical baseline outcomes",
      "No sampling variability",
    ],
    correctIndex: 1,
    explanation:
      "DiD assumes that without treatment, the treatment group's average outcome would have followed a parallel trend to the control group.",
  },
  {
    id: 8,
    question: "What defines a Regression Discontinuity Design?",
    options: [
      "Treatment allocation based on a cutoff in a running variable",
      "Random sampling of every participant",
      "Matching people by income",
      "A repeated-measures experiment",
    ],
    correctIndex: 0,
    explanation:
      "RDD exploits a threshold cutoff in a continuous running variable where units just above and below the cutoff are locally comparable.",
  },
  {
    id: 9,
    question: "What does LATE represent in the standard IV framework?",
    options: [
      "Effect for the entire population",
      "Effect among the compliers influenced by the instrument",
      "Effect among control participants only",
      "Effect of the instrument on itself",
    ],
    correctIndex: 1,
    explanation:
      "Local Average Treatment Effect (LATE) is the average causal effect among compliers whose treatment status changes due to the instrument.",
  },
  {
    id: 10,
    question: "What is the main purpose of sensitivity analysis?",
    options: [
      "Guarantee causal validity",
      "Increase the number of treatment groups",
      "Evaluate how conclusions change under alternative assumptions",
      "Remove every missing value",
    ],
    correctIndex: 2,
    explanation:
      "Sensitivity analysis tests how robust causal estimates are to unmeasured confounding, model choices, or assumption violations.",
  },
];

export default function DataScienceCausalInference() {
  return (
    <DataScienceModuleLayout
      moduleId="causal-inference-observational-studies"
      orangeBadge="DS10 · Phase 3 — Statistical Inference & Experimental Methods"
      emeraldBadge="CAUSAL INFERENCE · DAGS · PROPENSITY · IV · DID · RDD"
      title="DS10 — Causal Inference & Observational Studies"
      description="Intermediate to Advanced · Phase 3 — Statistical Inference & Experimental Methods. Master potential outcomes, Directed Acyclic Graphs, regression standardization, propensity score matching and IPTW, instrumental variables, Difference-in-Differences, Regression Discontinuity, and sensitivity analysis."
      sectionsComponent={<DataScienceCausalInferenceSections />}
      explorerTabLabel="1. Causal Identification Explorer"
      explorerHeading="Causal Inference & Quasi-Experimental Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={CAUSAL_PILLARS}
      labTabLabel="2. DS10 Practical Labs Checklist (10 Labs)"
      labHeading="DS10 Practical Labs & Observational Causal Study"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. Causal Estimands & Estimators"
      formulasHeading="DS10 — Causal Estimands & Identification Formulas"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Module Knowledge Check (10 Questions)"
      quizHeading="DS10 — Module Knowledge Check"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS09 — Experimental Design & A/B Testing",
        route: "/learning/data-science/experimental-design-ab-testing",
      }}
      nextNav={{
        label: "Next: DS11 — Regression Analysis & Generalized Linear Models",
        route: "/learning/data-science/regression-analysis-generalized-linear-models",
      }}
    />
  );
}
