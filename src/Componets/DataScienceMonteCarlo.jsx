import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
import DataScienceMonteCarloSections from "./DataScienceMonteCarloSections";

const MONTE_CARLO_PILLARS = [
  {
    id: "prng_mc_integration",
    title: "1. PRNGs, Monte Carlo & Variance Reduction",
    summary: "PCG64, SeedSequence, O(n⁻¹/²) convergence, antithetic variates, control variates & importance sampling.",
    details: [
      "NumPy default_rng() uses PCG64; use SeedSequence.spawn(k) for independent parallel random streams.",
      "Monte Carlo standard error scales as SE ∝ 1/√n: cutting error by 10× requires 100× more independent draws.",
      "Reduce variance without brute-force n via antithetic variates (U, 1−U), control variates, stratified sampling, common random numbers, and importance sampling (check ESS).",
    ],
  },
  {
    id: "bootstrap_simulation",
    title: "2. Bootstrap, Simulation Studies & Uncertainty",
    summary: "Percentile & BCa bootstrap, DGP design, Bias/Variance/MSE/Coverage, Delta method & Sobol sensitivity.",
    details: [
      "Nonparametric bootstrap samples WITH replacement to estimate SEs and CIs (percentile, BCa); use block bootstrap for time series and permutation tests for H0.",
      "Simulation studies test estimators against a known Data-Generating Process (DGP) using Bias, Variance, MSE = Var + Bias², RMSE, and 95% coverage.",
      "Propagate correlated input uncertainties via multivariate Monte Carlo or Delta method Var(Y) ≈ ∇f(μ)ᵀ Σ ∇f(μ); rank drivers via Morris/Sobol sensitivity.",
    ],
  },
  {
    id: "stability_reproducibility",
    title: "3. Numerical Stability & Reproducible Research",
    summary: "Conditioning vs stability, catastrophic cancellation, Git/YAML/pinned envs, reproducibility vs replicability.",
    details: [
      "Conditioning is sensitivity of the mathematical problem; stability is whether the algorithm amplifies floating-point rounding errors (e.g., catastrophic cancellation).",
      "Computational reproducibility (same code + data → same results) differs from replicability (new independent data → consistent findings).",
      "Distinguish Monte Carlo error (reducible by larger n) from model misspecification (never fixed by larger n); report transparently with limitations.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds16_lab1", label: "Experiment A: Estimate ∫_0^1 x² dx via Monte Carlo at n=10k and n=100k; verify SE ∝ 1/√n" },
  { id: "ds16_lab2", label: "Experiment B: Compare ordinary Monte Carlo vs Antithetic Variates at equal evaluation budgets" },
  { id: "ds16_lab3", label: "Experiment C: Run 5,000+ Bootstrap resamples and compute SE & 95% percentile / BCa intervals" },
  { id: "ds16_lab4", label: "Experiment D: Design a DGP simulation study comparing Mean vs Median under Normal & t(df=3)" },
  { id: "ds16_lab5", label: "Experiment E–F: Propagate correlated inputs (100k draws), run sensitivity & numerical stability checks" },
  { id: "ds16_lab6", label: "Experiment G & Assignment: Package Git repo, YAML config, SeedSequence, tests & reproducible report" },
];

const FORMULAS_SNIPPET = `Monte Carlo Estimation & Integration:
  MC Estimator         : θ̂_n = (1/n) Σ f(X_i) ,  SE(θ̂_n) = s_f / √n
  MC Integration       : I = ∫_a^b f(x) dx ≈ [(b − a) / n] Σ f(X_i) ,  X_i ~ U(a, b)
  Importance Sampling  : I ≈ (1/n) Σ [f(X_i) / g(X_i)] ,  ESS = (Σ w_i)² / Σ w_i²

Variance Reduction & Simulation Metrics:
  Control Variates     : θ̂_CV = X̄ − c(Ȳ − E[Y]) ,  c* = Cov(X, Y) / Var(Y)
  Bias & MSE           : Bias(θ̂) = E[θ̂] − θ ,  MSE(θ̂) = Var(θ̂) + Bias(θ̂)²

Uncertainty Propagation & Sensitivity:
  Delta Method (1D)    : Var(f(X)) ≈ [f'(E[X])]² Var(X)
  Delta Method (Mult.) : Var(f(X)) ≈ ∇f(μ)ᵀ Σ ∇f(μ)
  Normalized Sens.     : S_i* = (X_i / f(X)) · (∂f / ∂X_i)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "To reduce the Monte Carlo standard error by a factor of 10 using ordinary independent sampling, by what factor must you increase the number of simulations n?",
    options: ["10×", "20×", "100×", "1,000×"],
    correctIndex: 2,
    explanation:
      "Because Monte Carlo standard error scales as SE ∝ 1/√n, reducing SE by a factor of 10 requires 10² = 100 times as many simulations.",
  },
  {
    id: 2,
    question: "Why should parallel Monte Carlo workers use np.random.SeedSequence(master_seed).spawn(k) instead of passing the same integer seed to every worker?",
    options: [
      "Passing the same integer seed to all workers causes them to generate identical random sequences",
      "SeedSequence makes floating-point arithmetic exact",
      "SeedSequence eliminates the need for Central Limit Theorem assumptions",
      "Same integer seeds cannot generate normal distributions",
    ],
    correctIndex: 0,
    explanation:
      "Reusing the same seed across workers produces correlated/duplicate streams; SeedSequence.spawn(k) creates independent child generator streams reproducibly.",
  },
  {
    id: 3,
    question: "How do Antithetic Variates reduce Monte Carlo estimator variance?",
    options: [
      "By doubling the sample size without extra function calls",
      "By pairing negatively correlated draws such as U and 1 − U so high and low deviations partially cancel",
      "By discarding outliers from the simulation",
      "By replacing random numbers with a fixed grid",
    ],
    correctIndex: 1,
    explanation:
      "For monotonic functions, Cov(f(U), f(1−U)) < 0, reducing the variance of the averaged pair [f(U) + f(1−U)]/2.",
  },
  {
    id: 4,
    question: "In Importance Sampling, what does an Effective Sample Size (ESS) much smaller than the nominal sample size n indicate?",
    options: [
      "The estimator has zero variance",
      "A few observations have disproportionately huge importance weights, making the estimate unstable",
      "The target integral equals 1",
      "The random seed was not set",
    ],
    correctIndex: 1,
    explanation:
      "ESS = (Σ w_i)² / Σ w_i² drops far below n when a tiny fraction of draws carry almost all weight, signaling poor proposal distribution choice.",
  },
  {
    id: 5,
    question: "What is the key difference between Bootstrap sampling and Permutation testing?",
    options: [
      "Bootstrap samples WITH replacement to estimate uncertainty/CIs, whereas permutation testing rearranges labels WITHOUT replacement to test a null hypothesis",
      "Permutation testing only works on continuous outcomes",
      "Bootstrap requires knowing the true population parameter",
      "They are identical procedures",
    ],
    correctIndex: 0,
    explanation:
      "Bootstrap resamples WITH replacement to estimate sampling distributions and intervals; permutation tests reassign labels WITHOUT replacement to build a null reference distribution.",
  },
  {
    id: 6,
    question: "Why is ordinary independent bootstrap inappropriate for time-series observations?",
    options: [
      "Time series cannot have confidence intervals",
      "Sampling individual points independently destroys temporal dependence; block bootstrap is needed",
      "Bootstrap requires at least 1,000,000 rows",
      "Time series must always be analyzed with Bayes factors",
    ],
    correctIndex: 1,
    explanation:
      "Resampling isolated time points breaks autocorrelation structure; resampling contiguous blocks (block bootstrap) preserves short-range temporal dependence.",
  },
  {
    id: 7,
    question: "In a statistical simulation study, what is the exact decomposition of Mean Squared Error (MSE)?",
    options: [
      "MSE = Bias + Variance",
      "MSE = Variance + Bias²",
      "MSE = √Variance × Bias",
      "MSE = Coverage / Power",
    ],
    correctIndex: 1,
    explanation:
      "Mean Squared Error combines estimator variance and squared bias: MSE(θ̂) = Var(θ̂) + [Bias(θ̂)]².",
  },
  {
    id: 8,
    question: "What is the difference between numerical conditioning and numerical stability?",
    options: [
      "Conditioning measures how sensitive the mathematical problem is to input changes; stability measures whether an algorithm controls or amplifies rounding errors",
      "Conditioning applies only to Python, whereas stability applies to R",
      "Stability means zero Monte Carlo error",
      "They are synonyms",
    ],
    correctIndex: 0,
    explanation:
      "Conditioning is an inherent property of the mathematical problem itself, whereas stability is a property of the numerical algorithm used to compute the answer.",
  },
  {
    id: 9,
    question: "Which statement accurately distinguishes computational reproducibility from replicability?",
    options: [
      "Reproducibility uses the same code and data to obtain the reported results; replicability collects new independent data to test whether the findings hold",
      "Replicability means rerunning the same Jupyter notebook",
      "Reproducibility requires no documentation of dependencies",
      "Neither requires version control",
    ],
    correctIndex: 0,
    explanation:
      "Computational reproducibility verifies the exact code, environment, and data; replicability checks whether the scientific finding generalizes to newly collected data.",
  },
  {
    id: 10,
    question: "Can increasing the number of Monte Carlo simulations from 10,000 to 10,000,000 fix a misspecified probability model?",
    options: [
      "Yes, larger n eliminates all model bias",
      "No—larger n reduces Monte Carlo error, but simulating from a wrong model only produces a very precise estimate of the wrong quantity",
      "Yes, provided SeedSequence is used",
      "Only if antithetic variates are enabled",
    ],
    correctIndex: 1,
    explanation:
      "Increasing simulation count n only shrinks Monte Carlo sampling error; structural model misspecification cannot be cured by running more simulations.",
  },
];

export default function DataScienceMonteCarlo() {
  return (
    <DataScienceModuleLayout
      moduleId="monte-carlo-simulation-reproducible-research"
      orangeBadge="DS16 · Data Science & Statistical Computing · Final Module (DS16 of 16)"
      emeraldBadge="PRNGS · MONTE CARLO · VARIANCE REDUCTION · BOOTSTRAP · REPRODUCIBILITY"
      title="DS16 — Monte Carlo Methods, Simulation & Reproducible Research"
      description="Advanced · Final Module. Build reproducible PRNG workflows (PCG64, SeedSequence), perform Monte Carlo estimation and integration, reduce variance (antithetic, control variates, importance sampling), apply bootstrap and simulation studies, propagate uncertainty, and document reproducible research."
      sectionsComponent={<DataScienceMonteCarloSections />}
      explorerTabLabel="1. Simulation & Monte Carlo Explorer"
      explorerHeading="Monte Carlo, Simulation & Reproducibility Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={MONTE_CARLO_PILLARS}
      labTabLabel="2. DS16 Practical Labs Checklist (6 Experiments)"
      labHeading="DS16 Integrated Lab (Experiments A–G) & Research Assignment"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS16 Key Formulas Reference"
      formulasHeading="DS16 — Monte Carlo & Simulation Formulas Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (10 Questions)"
      quizHeading="DS16 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS15 — Bayesian Statistics & Computational Inference",
        route: "/learning/data-science/bayesian-statistics-computational-inference",
      }}
      nextNav={{
        label: "Explore Learning Tracks",
        route: "/learning",
      }}
    />
  );
}
