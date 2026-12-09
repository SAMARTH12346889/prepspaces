import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceBayesianSections from "./DataScienceBayesianSections";

const BAYESIAN_PILLARS = [
  {
    id: "priors_conjugacy",
    title: "1. Priors, Conjugate Updating & Hypothesis Testing",
    summary: "Bayes' theorem, Beta-Binomial/Gamma-Poisson/Dirichlet-Multinomial, credible intervals, ROPE & Bayes factors.",
    details: [
      "Posterior ∝ Likelihood × Prior; conjugate priors (Beta-Binomial, Gamma-Poisson, Dirichlet-Multinomial) yield closed-form sequential updates.",
      "95% Credible Intervals (equal-tailed or HPD) give direct posterior probability statements about θ, unlike frequentist long-run coverage.",
      "Posterior predictive p(ỹ | y) integrates over both parameter uncertainty and future observation randomness; use ROPE & Bayes factors for testing.",
    ],
  },
  {
    id: "hierarchical_models",
    title: "2. Hierarchical & Multilevel Modeling",
    summary: "Complete pooling vs no pooling vs partial pooling, hyperparameters, and statistical shrinkage.",
    details: [
      "Partial pooling shares information across groups via a common population distribution N(μ_0, τ²) rather than treating groups as identical or isolated.",
      "Shrinkage pulls noisy small-sample group estimates more strongly toward the population mean while preserving large-sample group estimates.",
      "Use non-centered parameterization (μ_j = μ_0 + τ z_j) in hierarchical models to avoid funnel-geometry MCMC divergences.",
    ],
  },
  {
    id: "mcmc_comparison",
    title: "3. MCMC, Diagnostics & Model Comparison",
    summary: "Metropolis-Hastings, Gibbs, HMC/NUTS, R-hat, Bulk/Tail ESS, MCSE, PPC, WAIC & PSIS-LOO.",
    details: [
      "HMC and NUTS use gradients to explore high-dimensional posteriors efficiently without random-walk inefficiency.",
      "Verify convergence via 4+ chains, R-hat < 1.01, high Bulk/Tail ESS, low MCSE, 0 divergences, and Posterior Predictive Checks (PPC).",
      "Compare competing models using PSIS-LOO and WAIC (out-of-sample ELPD) or combine predictions via Bayesian Model Averaging / stacking.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds15_lab1", label: "Lab Part 1: Beta-Binomial updating, prior sensitivity & posterior mean/median/MAP" },
  { id: "ds15_lab2", label: "Lab Part 2: Implement Beta-Binomial, Gamma-Poisson & Dirichlet-Multinomial sequential updates" },
  { id: "ds15_lab3", label: "Lab Part 3: Compute equal-tailed vs HPD intervals, posterior predictive & ROPE/Bayes factors" },
  { id: "ds15_lab4", label: "Lab Part 4: Build hierarchical partial-pooling model and analyze shrinkage across groups" },
  { id: "ds15_lab5", label: "Lab Part 5: Run PyMC NUTS sampling (4 chains) & audit R-hat, ESS, MCSE, divergences & PPC" },
  { id: "ds15_lab6", label: "Lab Part 6 & Assignments: Compare competing models with WAIC, PSIS-LOO & predictive stacking" },
];

const FORMULAS_SNIPPET = `Bayes' Theorem & Conjugate Updating:
  Bayes' Theorem       : p(θ | y) = p(y | θ) p(θ) / p(y)   [Posterior ∝ Likelihood × Prior]
  Beta-Binomial        : Beta(α, β) + (x successes, n trials) → Beta(α + x, β + n − x)
  Gamma-Poisson        : Gamma(α, β) + (Σ x_i over n periods) → Gamma(α + Σ x_i, β + n)
  Dirichlet-Multinomial: Dirichlet(α) + counts n → Dirichlet(α + n)

Estimation, Prediction & Testing:
  Posterior Predictive : p(ỹ | y) = ∫ p(ỹ | θ) p(θ | y) dθ
  Bayes Factor         : BF_10 = p(y | M_1) / p(y | M_0)
  Posterior Odds       : Posterior Odds = Bayes Factor × Prior Odds

MCMC & Model Comparison:
  Metropolis-Hastings  : α = min(1, [π(θ*) q(θ | θ*)] / [π(θ) q(θ* | θ)])
  Effective Sample Size: ESS ≈ N / (1 + 2 Σ ρ_k)
  Convergence Target   : R-hat < 1.01 ,  0 divergences ,  high Bulk & Tail ESS
  Model Averaging      : p(ỹ | y) = Σ_k p(ỹ | y, M_k) P(M_k | y)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "In Bayesian parameter estimation, what is the role of the marginal likelihood p(y) = ∫ p(y | θ) p(θ) dθ?",
    options: [
      "It maximizes the prior density",
      "It acts as a normalizing constant ensuring the posterior integrates to 1, and serves as model evidence in Bayes factors",
      "It replaces the likelihood function when sample size is large",
      "It forces the posterior mean to equal the sample mean",
    ],
    correctIndex: 1,
    explanation:
      "The marginal likelihood p(y) normalizes the posterior distribution so it integrates to 1 and equals the model evidence used in Bayes factors.",
  },
  {
    id: 2,
    question: "If our prior for a conversion rate is Beta(2, 2) and we observe 15 purchases out of 20 visitors, what is the exact posterior distribution?",
    options: [
      "Beta(15, 5)",
      "Beta(17, 7)",
      "Beta(17, 22)",
      "Gamma(17, 7)",
    ],
    correctIndex: 1,
    explanation:
      "By Beta-Binomial conjugacy, α_post = α + x = 2 + 15 = 17 and β_post = β + (n − x) = 2 + 5 = 7, giving Beta(17, 7).",
  },
  {
    id: 3,
    question: "Why should a researcher perform prior predictive checking before fitting a Bayesian model?",
    options: [
      "To compute the exact p-value of the null hypothesis",
      "To verify that parameter draws from the prior generate scientifically plausible datasets before observing the data",
      "To eliminate the need for MCMC convergence diagnostics",
      "To guarantee R-hat equals 1.00",
    ],
    correctIndex: 1,
    explanation:
      "Prior predictive checking simulates synthetic observations from priors + likelihood to catch unrealistic prior implications before conditioning on observed data.",
  },
  {
    id: 4,
    question: "Which Bayesian point estimate is optimal under Squared Error Loss?",
    options: [
      "Posterior mode (MAP)",
      "Posterior median",
      "Posterior mean E[θ | y]",
      "Prior mean",
    ],
    correctIndex: 2,
    explanation:
      "Under squared-error loss, expected posterior loss is minimized by the posterior mean E[θ | y]; absolute-error loss yields the posterior median.",
  },
  {
    id: 5,
    question: "How does a 95% Bayesian Credible Interval differ from a 95% Frequentist Confidence Interval?",
    options: [
      "A credible interval assigns a 95% posterior probability that θ lies in the interval given the model and data, whereas a confidence interval describes long-run coverage",
      "A credible interval is always wider than a confidence interval",
      "A confidence interval requires a prior distribution",
      "They have identical mathematical interpretations",
    ],
    correctIndex: 0,
    explanation:
      "Bayesian credible intervals quantify probability over θ conditional on the observed data and model, whereas frequentist confidence intervals refer to long-run procedure coverage.",
  },
  {
    id: 6,
    question: "Why is a posterior predictive interval generally wider than a parameter credible interval?",
    options: [
      "Because MCMC chains are always autocorrelated",
      "Because posterior prediction includes both parameter uncertainty AND randomness in future observations",
      "Because Bayes factors double the variance",
      "Because conjugate priors inflate variance",
    ],
    correctIndex: 1,
    explanation:
      "Predicting a future observation ỹ compounds posterior uncertainty in θ with sampling variability p(ỹ | θ) of the new draw.",
  },
  {
    id: 7,
    question: "In a hierarchical Bayesian model with partial pooling across institutes, what happens to an institute with a very small sample size (e.g., n = 10)?",
    options: [
      "Its estimate is completely ignored",
      "Its estimate experiences stronger shrinkage toward the overall population distribution than a large institute",
      "It receives a negative variance",
      "It is forced to equal 50%",
    ],
    correctIndex: 1,
    explanation:
      "Partial pooling weights group data against the population distribution, so noisy small-sample groups borrow more strength from the population mean (shrinkage).",
  },
  {
    id: 8,
    question: "Why do modern probabilistic programming tools like PyMC default to NUTS (No-U-Turn Sampler)?",
    options: [
      "It avoids needing any prior distributions",
      "It uses gradient-based Hamiltonian Monte Carlo and automatically adapts trajectory lengths for efficient exploration",
      "It only samples from conjugate Beta-Binomial models",
      "It produces independent samples with zero autocorrelation",
    ],
    correctIndex: 1,
    explanation:
      "NUTS uses log-posterior gradients (HMC) and automatically chooses trajectory lengths without hand-tuning the number of leapfrog steps.",
  },
  {
    id: 9,
    question: "What does an R-hat value of 1.15 across 4 MCMC chains indicate?",
    options: [
      "Perfect convergence",
      "The chains have NOT converged / mixed properly across the same posterior region and require investigation",
      "The Bayes factor is 1.15",
      "The posterior predictive check passed",
    ],
    correctIndex: 1,
    explanation:
      "R-hat compares between-chain to within-chain variance; modern workflows expect R-hat < 1.01, so 1.15 indicates poor mixing or non-convergence.",
  },
  {
    id: 10,
    question: "What is the main purpose of PSIS-LOO (Pareto-Smoothed Importance Sampling Leave-One-Out Cross-Validation) in ArviZ?",
    options: [
      "To compute conjugate Gamma-Poisson updates",
      "To estimate out-of-sample pointwise predictive accuracy for comparing competing Bayesian models",
      "To replace trace plots",
      "To calculate frequentist p-values",
    ],
    correctIndex: 1,
    explanation:
      "PSIS-LOO estimates expected log pointwise predictive density (ELPD) out-of-sample using importance weights and Pareto-k diagnostics for model comparison.",
  },
];

export default function DataScienceBayesian() {
  return (
    <DataScienceModuleLayout
      moduleId="bayesian-statistics-computational-inference"
      orangeBadge="DS15 · Statistical Inference & Probabilistic Modeling · DS15 of 16"
      emeraldBadge="BAYES' THEOREM · CONJUGATE PRIORS · HIERARCHICAL MODELS · MCMC · PYMC"
      title="DS15 — Bayesian Statistics & Computational Inference"
      description="Advanced · Statistical Inference & Probabilistic Modeling. Master Bayes' theorem, prior specification and predictive checks, conjugate updating, credible intervals, Bayes factors, hierarchical partial pooling, HMC/NUTS MCMC diagnostics, and WAIC/PSIS-LOO model comparison."
      sectionsComponent={<DataScienceBayesianSections />}
      explorerTabLabel="1. Bayesian & MCMC Explorer"
      explorerHeading="Bayesian Inference & Computational Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={BAYESIAN_PILLARS}
      labTabLabel="2. DS15 Integrated Lab & Assignments (6 Parts)"
      labHeading="DS15 Integrated Lab & University Assignments"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS15 Key Formulas Reference"
      formulasHeading="DS15 — Bayesian & Computational Inference Formulas"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (10 Questions)"
      quizHeading="DS15 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS14 — Time Series Analysis & Statistical Forecasting",
        route: "/learning/data-science/time-series-analysis-statistical-forecasting",
      }}
      nextNav={{
        label: "Next: DS16 — Monte Carlo Methods, Simulation & Reproducible Research",
        route: "/learning/data-science/monte-carlo-simulation-reproducible-research",
      }}
    />
  );
}
