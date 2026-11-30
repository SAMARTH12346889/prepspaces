import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceDistributionsSections from "./DataScienceDistributionsSections";

const DISTRIBUTION_FAMILIES = [
  {
    id: "discrete",
    title: "1. Discrete Distributions",
    summary: "Bernoulli(p), Binomial(n,p), Geometric(p), and Poisson(λ) for countable outcomes.",
    details: [
      "Bernoulli(p): Single binary trial; Binomial(n,p): sum of n independent Bernoulli trials.",
      "Geometric(p): Trial number of first success; memoryless property.",
      "Poisson(λ): Event counts in fixed intervals (E[X] = Var(X) = λ); approximates Binomial when n is large and p is small.",
    ],
  },
  {
    id: "continuous",
    title: "2. Continuous & Related Distributions",
    summary: "Uniform, Normal, Exponential, Gamma, Beta, Chi-square, Student's t, F, and Weibull.",
    details: [
      "Normal(μ, σ²): Symmetric bell-shaped; 68–95–99.7 empirical rule; Z = (X − μ)/σ.",
      "Exponential(λ): Memoryless waiting time between Poisson events; Gamma(α, θ): waiting time until α events.",
      "Beta(α, β) models probabilities on [0,1]; χ², t, and F underpin hypothesis testing and ANOVA.",
    ],
  },
  {
    id: "theorems_mc",
    title: "3. LLN, CLT & Monte Carlo Simulation",
    summary: "Long-run stability of averages, normal convergence of sample means, and computational estimation.",
    details: [
      "Law of Large Numbers: Sample average x̄ converges in probability toward μ as n grows (does not fix bias).",
      "Central Limit Theorem: Standardized sample means (x̄ − μ)/(σ/√n) approach N(0,1) under i.i.d. finite-variance conditions.",
      "Monte Carlo: Approximate P(A) ≈ K / N over N simulated experiments and validate against theory.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds06_lab1", label: "Lab 1: Simulate Binomial(10, 0.30) over 200,000 trials and verify P(X=3), mean, and variance" },
  { id: "ds06_lab2", label: "Lab 2: Simulate and plot Normal(70, 10²) and Exponential(scale=2) histograms" },
  { id: "ds06_lab3", label: "Lab 3: Plot running proportion of 100,000 coin tosses to demonstrate Law of Large Numbers" },
  { id: "ds06_lab4", label: "Lab 4: Simulate 20,000 sample means (n=40) from Exponential(2) to demonstrate the CLT" },
  { id: "ds06_lab5", label: "Lab 5: Estimate P(Die1 + Die2 ≥ 10) via 1,000,000 Monte Carlo rolls vs exact 1/6" },
  { id: "ds06_proj", label: "Project: Build 100,000-day E-Commerce Demand & Uncertainty Simulation with revenue percentiles & risk" },
];

const FORMULAS_SNIPPET = `Discrete Distributions:
  Bernoulli(p)    : E[X] = p,         Var(X) = p(1 − p)
  Binomial(n, p)  : E[X] = np,        Var(X) = np(1 − p)
  Geometric(p)    : E[X] = 1 / p,     Var(X) = (1 − p) / p²   [1st success trial]
  Poisson(λ)      : E[X] = λ,         Var(X) = λ

Continuous Distributions:
  Uniform(a, b)   : E[X] = (a + b)/2, Var(X) = (b − a)² / 12
  Normal(μ, σ²)   : Z = (X − μ) / σ   [68% / 95% / 99.7% rule]
  Exponential(λ)  : E[X] = 1 / λ,     Var(X) = 1 / λ²,   P(X > x) = e^(−λx)
  Gamma(α, θ)     : E[X] = αθ,        Var(X) = αθ²

Moments, Limit Theorems & Monte Carlo:
  Skewness / Kurt : γ1 = μ3 / σ³   |   β2 = μ4 / σ⁴
  Standard Error  : SE = σ / √n
  Monte Carlo     : P̂(A) = K / N`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "For a Poisson(λ) random variable, what is the relationship between its mean and variance?",
    options: [
      "Variance is always smaller than mean",
      "Both E[X] and Var(X) equal λ",
      "Variance equals λ²",
      "Mean is 1/λ",
    ],
    correctIndex: 1,
    explanation:
      "A defining property of the Poisson(λ) distribution is that both its expected value and variance equal λ.",
  },
  {
    id: 2,
    question: "If X ~ Binomial(n=10, p=0.30), what are E[X] and Var(X)?",
    options: [
      "E[X] = 3, Var(X) = 2.1",
      "E[X] = 3, Var(X) = 3",
      "E[X] = 0.3, Var(X) = 0.21",
      "E[X] = 7, Var(X) = 2.1",
    ],
    correctIndex: 0,
    explanation: "E[X] = np = 10(0.30) = 3, and Var(X) = np(1 − p) = 3(0.70) = 2.1.",
  },
  {
    id: 3,
    question: "Which discrete distribution models the number of independent trials until the first success and has the memoryless property?",
    options: ["Binomial", "Poisson", "Geometric", "Uniform"],
    correctIndex: 2,
    explanation:
      "The Geometric distribution models the trial count until the first success and satisfies the memoryless property.",
  },
  {
    id: 4,
    question: "If customer requests arrive at rate λ = 0.5 per hour in a Poisson process, what is the expected waiting time between requests?",
    options: ["0.5 hours", "1 hour", "2 hours", "4 hours"],
    correctIndex: 2,
    explanation:
      "Waiting time follows Exponential(λ = 0.5), which has expected value E[X] = 1 / λ = 1 / 0.5 = 2 hours.",
  },
  {
    id: 5,
    question: "What does Gamma(α, θ) model when α = 3 and θ = 2 hours?",
    options: [
      "Waiting time until 3 events, with E[X] = 6 hours and Var(X) = 12",
      "Number of events in 3 hours",
      "Uniform duration between 2 and 3 hours",
      "Normal score with mean 3 and SD 2",
    ],
    correctIndex: 0,
    explanation:
      "Gamma(α, θ) models waiting time until α events, with E[X] = αθ = 6 and Var(X) = αθ² = 12.",
  },
  {
    id: 6,
    question: "Which continuous distribution has support [0, 1] and is widely used for conversion rates and Bayesian priors?",
    options: ["Chi-square", "Student's t", "Beta", "F-distribution"],
    correctIndex: 2,
    explanation:
      "The Beta(α, β) distribution is defined on [0, 1] and is standard for modelling proportions and Bayesian priors.",
  },
  {
    id: 7,
    question: "How does Student's t-distribution compare to the standard normal distribution at low degrees of freedom?",
    options: [
      "It has lighter tails",
      "It has heavier tails",
      "It is skewed right",
      "It is strictly positive",
    ],
    correctIndex: 1,
    explanation:
      "Student's t-distribution is symmetric around 0 with heavier tails than N(0,1) at low degrees of freedom, approaching N(0,1) as df → ∞.",
  },
  {
    id: 8,
    question: "For any two random variables X and Y (even if dependent), is E[X + Y] = E[X] + E[Y] true when expectations exist?",
    options: [
      "Yes, always",
      "Only if X and Y are independent",
      "Only for normal distributions",
      "Never",
    ],
    correctIndex: 0,
    explanation:
      "Linearity of expectation E[X + Y] = E[X] + E[Y] holds regardless of whether X and Y are independent.",
  },
  {
    id: 9,
    question: "What does the Law of Large Numbers (LLN) state?",
    options: [
      "Every dataset becomes normally distributed as n grows",
      "The sample average converges in probability toward the expected value μ as n grows under i.i.d. assumptions",
      "Sampling bias disappears automatically when n is large",
      "Variance increases as n grows",
    ],
    correctIndex: 1,
    explanation:
      "The LLN explains why sample averages stabilize around μ as sample size grows, though it does not fix systematic sampling bias.",
  },
  {
    id: 10,
    question: "What does the Central Limit Theorem (CLT) tell us about sample means from a skewed distribution with finite variance?",
    options: [
      "Individual observations become normal",
      "The distribution of standardized sample means approaches a standard normal distribution as n becomes large",
      "The sample mean equals the median",
      "Standard error equals σ × √n",
    ],
    correctIndex: 1,
    explanation:
      "Under classical i.i.d. finite-variance conditions, (x̄ − μ)/(σ/√n) converges in distribution to N(0, 1) even when the underlying population is skewed.",
  },
  {
    id: 11,
    question: "If sample size increases from n = 100 to n = 400, what happens to the standard error σ / √n?",
    options: [
      "It doubles",
      "It halves (from σ/10 to σ/20)",
      "It stays the same",
      "It becomes zero",
    ],
    correctIndex: 1,
    explanation:
      "Multiplying n by 4 multiplies √n by 2, so the standard error σ/√n is cut in half.",
  },
  {
    id: 12,
    question: "In Monte Carlo simulation, how is P(A) estimated from N independent simulated runs where event A occurs K times?",
    options: ["N / K", "K / N", "√(K / N)", "K × N"],
    correctIndex: 1,
    explanation:
      "Monte Carlo simulation estimates P(A) via the observed relative frequency K / N.",
  },
];

export default function DataScienceDistributions() {
  return (
    <DataScienceModuleLayout
      moduleId="probability-distributions-statistical-simulation"
      orangeBadge="DS06 · Phase 1 — Statistical Data Analysis"
      emeraldBadge="DISTRIBUTIONS · LLN & CLT · MONTE CARLO · PYTHON SIMULATION"
      title="DS06 — Probability Distributions & Statistical Simulation"
      description="Beginner to Advanced · Phase 1 — Statistical Data Analysis. Master discrete and continuous probability distributions, higher-order moments, the Law of Large Numbers, the Central Limit Theorem, and Monte Carlo simulation in Python."
      sectionsComponent={<DataScienceDistributionsSections />}
      explorerTabLabel="1. Distributions & Limit Theorems"
      explorerHeading="Probability Distributions & Limit Theorems Explorer"
      explorerDetailsSuffix="Key Properties"
      explorerItems={DISTRIBUTION_FAMILIES}
      labTabLabel="2. Python Labs & Project Checklist"
      labHeading="DS06 Simulation Labs & Demand Project"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS06 Formula Summary"
      formulasHeading="DS06 — Distribution Formula Summary"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (12 Questions)"
      quizHeading="DS06 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS05 — Probability Theory & Random Variables",
        route: "/learning/data-science/probability-theory-random-variables",
      }}
      nextNav={{
        label: "Next: DS07 — Sampling Theory, Estimation & Confidence Intervals",
        route: "/learning/data-science/sampling-theory-estimation-confidence-intervals",
      }}
    />
  );
}
