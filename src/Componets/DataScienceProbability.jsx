import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceProbabilitySections from "./DataScienceProbabilitySections";

const PROBABILITY_PILLARS = [
  {
    id: "axioms_counting",
    title: "1. Axioms, Events & Counting",
    summary: "Kolmogorov axioms, set operations, permutations (order matters), and combinations (order does not matter).",
    details: [
      "Axioms: P(A) ≥ 0, P(Ω) = 1, P(A ∪ B) = P(A) + P(B) for mutually exclusive events.",
      "General addition rule: P(A ∪ B) = P(A) + P(B) − P(A ∩ B); Complement: P(Aᶜ) = 1 − P(A).",
      "Permutations ⁿP_r = n!/(n−r)! vs Combinations C(n,r) = n!/(r!(n−r)!).",
    ],
  },
  {
    id: "bayes_cond",
    title: "2. Conditional Probability & Bayes",
    summary: "Update prior beliefs with likelihood and evidence; guard against the base-rate fallacy.",
    details: [
      "P(A | B) = P(A ∩ B) / P(B); in general P(A | B) ≠ P(B | A).",
      "Independent events satisfy P(A ∩ B) = P(A)P(B); mutually exclusive events with P > 0 are dependent.",
      "Bayes' Theorem: P(A | B) = [P(B | A)P(A)] / P(B) — prevalence (base rate) strongly affects posterior.",
    ],
  },
  {
    id: "rv_joint",
    title: "3. Random Variables & Joint Models",
    summary: "PMF, PDF, CDF, expectation, variance, marginalization, and core distributions.",
    details: [
      "Discrete PMF sums to 1; Continuous PDF integrates to 1 with P(X = a) = 0 at single points.",
      "E[X] = Σ x p(x) or ∫ x f(x) dx; Var(X) = E[X²] − (E[X])²; SD σ = √Var(X).",
      "Marginalize joint tables by summing across the other variable; test independence via P(X,Y) = P(X)P(Y).",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds05_lab1", label: "Python Lab 1: Simulate 100,000 die rolls and compare estimated P(4) with theoretical 1/6" },
  { id: "ds05_lab2", label: "Python Lab 2: Simulate 200,000 diagnostic tests to verify Bayes' posterior (~69.23%)" },
  { id: "ds05_lab3", label: "Python Lab 3: Build NumPy joint table, compute marginals, conditionals, and test independence" },
  { id: "ds05_a12", label: "Assignments 1–2: Solve 500-student Python/SQL event analysis & 10-candidate counting problems" },
  { id: "ds05_a3", label: "Assignment 3: Bayesian diagnostic analysis (5% prevalence, 95% sensitivity, 90% specificity) + 100k sim" },
  { id: "ds05_a45", label: "Assignments 4–5: Discrete purchase-count RV (E[X], Var, SD) & joint ad-click covariance analysis" },
];

const FORMULAS_SNIPPET = `Probability Axioms & Rules:
  Bounds / Norm    : 0 ≤ P(A) ≤ 1  |  P(Ω) = 1  |  P(Aᶜ) = 1 − P(A)
  Addition         : P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
  Conditional      : P(A | B) = P(A ∩ B) / P(B)
  Independence     : P(A ∩ B) = P(A) · P(B)
  Bayes' Theorem   : P(A | B) = [P(B | A) · P(A)] / P(B)

Counting:
  Permutations     : nPr = n! / (n − r)!   (with repetition: n^r)
  Combinations     : nCr = n! / [r!(n − r)!]

Random Variables & Distributions:
  Expectation      : E[X] = Σ x·p(x)  or  ∫ x·f(x) dx
  Variance         : Var(X) = E[X²] − (E[X])²   |   σ = √Var(X)
  Bernoulli(p)     : E[X] = p,    Var(X) = p(1 − p)
  Binomial(n, p)   : E[X] = np,   Var(X) = np(1 − p)
  Poisson(λ)       : E[X] = λ,    Var(X) = λ
  Uniform(a, b)    : E[X] = (a + b)/2,   Var(X) = (b − a)² / 12`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which of the following is NOT one of the three Kolmogorov axioms?",
    options: [
      "P(A) ≥ 0 (Non-negativity)",
      "P(Ω) = 1 (Normalization)",
      "P(A ∪ B) = P(A) + P(B) for mutually exclusive events",
      "P(A ∩ B) = P(A)P(B) for all events",
    ],
    correctIndex: 3,
    explanation:
      "P(A ∩ B) = P(A)P(B) holds only for independent events, not for all events in general.",
  },
  {
    id: 2,
    question: "If 60% of students study Python, 40% study SQL, and 20% study both, what is P(Python or SQL)?",
    options: ["100%", "80%", "60%", "20%"],
    correctIndex: 1,
    explanation:
      "By the general addition rule: 0.60 + 0.40 − 0.20 = 0.80 (80%).",
  },
  {
    id: 3,
    question: "When selecting 3 employees from 5 candidates to form an unordered project team, how many combinations exist?",
    options: ["60", "15", "10", "125"],
    correctIndex: 2,
    explanation:
      "Order does not matter for a team, so C(5, 3) = 5! / (3! 2!) = 10.",
  },
  {
    id: 4,
    question: "Can two mutually exclusive events with positive probabilities be independent?",
    options: [
      "Yes, always",
      "No, because P(A ∩ B) = 0 while P(A)P(B) > 0",
      "Only if they are exhaustive",
      "Only in continuous distributions",
    ],
    correctIndex: 1,
    explanation:
      "Mutually exclusive means P(A ∩ B) = 0, which cannot equal P(A)P(B) when both P(A) > 0 and P(B) > 0.",
  },
  {
    id: 5,
    question: "In Bayes' theorem P(A | B) = P(B | A)P(A) / P(B), what is P(A) called?",
    options: ["Posterior probability", "Likelihood", "Prior probability", "Marginal evidence"],
    correctIndex: 2,
    explanation:
      "P(A) is the prior probability of event A before observing the new evidence B.",
  },
  {
    id: 6,
    question: "Why can a diagnostic test with 90% sensitivity still yield a ~69.23% posterior probability after a positive result?",
    options: [
      "Because sensitivity is always wrong",
      "Because disease prevalence (base rate) and false positives also affect the posterior",
      "Because P(A | B) always equals P(B | A)",
      "Because the sample space is infinite",
    ],
    correctIndex: 1,
    explanation:
      "By Bayes' theorem, the posterior depends on both the base rate (prevalence) and the false positive rate among healthy individuals.",
  },
  {
    id: 7,
    question: "For an ordinary continuous random variable X, what is P(X = a) at a single exact point a?",
    options: ["1", "0.5", "0", "Equal to f_X(a)"],
    correctIndex: 2,
    explanation:
      "For continuous distributions, probabilities are areas under the PDF over intervals; a single point has zero width and thus P(X = a) = 0.",
  },
  {
    id: 8,
    question: "Which function applies to BOTH discrete and continuous random variables and gives P(X ≤ x)?",
    options: ["PMF", "PDF", "CDF", "Variance"],
    correctIndex: 2,
    explanation:
      "The Cumulative Distribution Function F_X(x) = P(X ≤ x) is defined for both discrete and continuous random variables.",
  },
  {
    id: 9,
    question: "What is the expected value of a single roll of a fair six-sided die?",
    options: ["3", "3.5", "4", "6"],
    correctIndex: 1,
    explanation:
      "E[X] = (1+2+3+4+5+6)/6 = 21/6 = 3.5.",
  },
  {
    id: 10,
    question: "In a joint probability table, how are marginal probabilities obtained?",
    options: [
      "By multiplying row and column values",
      "By summing joint probabilities across the other variable",
      "By dividing by the variance",
      "By taking the square root of the diagonal",
    ],
    correctIndex: 1,
    explanation:
      "Marginalization sums (or integrates) joint probabilities over all values of the other variable.",
  },
  {
    id: 11,
    question: "Which discrete distribution models the number of event occurrences in a fixed interval at rate λ?",
    options: ["Bernoulli", "Binomial", "Poisson", "Uniform"],
    correctIndex: 2,
    explanation:
      "The Poisson(λ) distribution models count of events over a fixed interval with E[X] = Var(X) = λ.",
  },
  {
    id: 12,
    question: "If Cov(X, Y) = 0, what can we conclude?",
    options: [
      "X and Y are definitely independent",
      "There is no linear co-variation, though nonlinear dependence may still exist",
      "X causes Y",
      "Var(X) must be zero",
    ],
    correctIndex: 1,
    explanation:
      "Zero covariance means no linear relationship; variables can still be strongly dependent nonlinearly.",
  },
];

export default function DataScienceProbability() {
  return (
    <DataScienceModuleLayout
      moduleId="probability-theory-random-variables"
      orangeBadge="DS05 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="PROBABILITY · BAYES' THEOREM · RANDOM VARIABLES · PMF/PDF/CDF · PYTHON SIMS"
      title="DS05 — Probability Theory & Random Variables"
      description="Beginner to Advanced · Phase 1 — Statistical Data Analysis. Master the Kolmogorov axioms, counting, conditional probability, Bayes' theorem, discrete and continuous random variables, expectation/variance, joint distributions, and Monte Carlo simulation."
      sectionsComponent={<DataScienceProbabilitySections />}
      explorerTabLabel="1. Probability & Bayes Explorer"
      explorerHeading="Probability Theory & Random Variables Explorer"
      explorerDetailsSuffix="Core Rules"
      explorerItems={PROBABILITY_PILLARS}
      labTabLabel="2. Python Labs & Assignments Checklist"
      labHeading="DS05 Python Simulations & Assignments"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS05 Formula Reference"
      formulasHeading="DS05 — Mathematical Summary Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (12 Questions)"
      quizHeading="DS05 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS04 — Statistical Visualization & Analytical Interpretation",
        route: "/learning/data-science/statistical-visualization-analytical-interpretation",
      }}
      nextNav={{
        label: "Next: DS06 — Probability Distributions & Statistical Simulation",
        route: "/learning/data-science/probability-distributions-statistical-simulation",
      }}
    />
  );
}
