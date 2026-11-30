import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Layers,
  LineChart,
  ListChecks,
  TrendingUp,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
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
    q: "In Bayesian parameter estimation, what is the role of the marginal likelihood p(y) = ∫ p(y | θ) p(θ) dθ?",
    options: [
      "It maximizes the prior density",
      "It acts as a normalizing constant ensuring the posterior integrates to 1, and serves as model evidence in Bayes factors",
      "It replaces the likelihood function when sample size is large",
      "It forces the posterior mean to equal the sample mean",
    ],
    answer: 1,
  },
  {
    q: "If our prior for a conversion rate is Beta(2, 2) and we observe 15 purchases out of 20 visitors, what is the exact posterior distribution?",
    options: [
      "Beta(15, 5)",
      "Beta(17, 7)",
      "Beta(17, 22)",
      "Gamma(17, 7)",
    ],
    answer: 1,
  },
  {
    q: "Why should a researcher perform prior predictive checking before fitting a Bayesian model?",
    options: [
      "To compute the exact p-value of the null hypothesis",
      "To verify that parameter draws from the prior generate scientifically plausible datasets before observing the data",
      "To eliminate the need for MCMC convergence diagnostics",
      "To guarantee R-hat equals 1.00",
    ],
    answer: 1,
  },
  {
    q: "Which Bayesian point estimate is optimal under Squared Error Loss?",
    options: [
      "Posterior mode (MAP)",
      "Posterior median",
      "Posterior mean E[θ | y]",
      "Prior mean",
    ],
    answer: 2,
  },
  {
    q: "How does a 95% Bayesian Credible Interval differ from a 95% Frequentist Confidence Interval?",
    options: [
      "A credible interval assigns a 95% posterior probability that θ lies in the interval given the model and data, whereas a confidence interval describes long-run coverage",
      "A credible interval is always wider than a confidence interval",
      "A confidence interval requires a prior distribution",
      "They have identical mathematical interpretations",
    ],
    answer: 0,
  },
  {
    q: "Why is a posterior predictive interval generally wider than a parameter credible interval?",
    options: [
      "Because MCMC chains are always autocorrelated",
      "Because posterior prediction includes both parameter uncertainty AND randomness in future observations",
      "Because Bayes factors double the variance",
      "Because conjugate priors inflate variance",
    ],
    answer: 1,
  },
  {
    q: "In a hierarchical Bayesian model with partial pooling across institutes, what happens to an institute with a very small sample size (e.g., n = 10)?",
    options: [
      "Its estimate is completely ignored",
      "Its estimate experiences stronger shrinkage toward the overall population distribution than a large institute",
      "It receives a negative variance",
      "It is forced to equal 50%",
    ],
    answer: 1,
  },
  {
    q: "Why do modern probabilistic programming tools like PyMC default to NUTS (No-U-Turn Sampler)?",
    options: [
      "It avoids needing any prior distributions",
      "It uses gradient-based Hamiltonian Monte Carlo and automatically adapts trajectory lengths for efficient exploration",
      "It only samples from conjugate Beta-Binomial models",
      "It produces independent samples with zero autocorrelation",
    ],
    answer: 1,
  },
  {
    q: "What does an R-hat value of 1.15 across 4 MCMC chains indicate?",
    options: [
      "Perfect convergence",
      "The chains have NOT converged / mixed properly across the same posterior region and require investigation",
      "The Bayes factor is 1.15",
      "The posterior predictive check passed",
    ],
    answer: 1,
  },
  {
    q: "What is the main purpose of PSIS-LOO (Pareto-Smoothed Importance Sampling Leave-One-Out Cross-Validation) in ArviZ?",
    options: [
      "To compute conjugate Gamma-Poisson updates",
      "To estimate out-of-sample pointwise predictive accuracy for comparing competing Bayesian models",
      "To replace trace plots",
      "To calculate frequentist p-values",
    ],
    answer: 1,
  },
];

export default function DataScienceBayesian() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [workbenchTab, setWorkbenchTab] = useState("explorer");
  const [selectedPillarId, setSelectedPillarId] = useState(BAYESIAN_PILLARS[0].id);
  const [labChecks, setLabChecks] = useState(() => {
    try {
      const saved = localStorage.getItem("ds15_lab_checks");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("ds15_lab_checks", JSON.stringify(labChecks));
    } catch {
      // ignore storage errors
    }
  }, [labChecks]);

  const toggleLabCheck = (id) => {
    setLabChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabsCount = LAB_CHECKLIST_ITEMS.filter((i) => labChecks[i.id]).length;
  const selectedPillar =
    BAYESIAN_PILLARS.find((p) => p.id === selectedPillarId) || BAYESIAN_PILLARS[0];

  const quizScore = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (quizAnswers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800">
      <ModuleNav />

      {/* Header */}
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/learning/data-science")}
              className="p-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 transition-colors cursor-pointer"
              title="Back to Data Science Course"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  DS15 · Bayesian &amp; MCMC
                </span>
                <span>Statistical Inference &amp; Probabilistic Modeling</span>
                <span>•</span>
                <span>Advanced</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                Bayesian Statistics &amp; Computational Inference
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl border border-stone-200 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <BookOpen size={15} />
              <span>Curriculum</span>
            </button>
            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <LineChart size={15} />
              <span>Workbench &amp; Quiz</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === "curriculum" ? (
          <DataScienceBayesianSections />
        ) : (
          <div className="space-y-6">
            {/* Workbench Sub-navigation */}
            <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
              <button
                onClick={() => setWorkbenchTab("explorer")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "explorer"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Layers size={15} />
                <span>Bayesian Explorer</span>
              </button>
              <button
                onClick={() => setWorkbenchTab("checklist")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "checklist"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <ListChecks size={15} />
                <span>
                  Practical Labs ({completedLabsCount}/{LAB_CHECKLIST_ITEMS.length})
                </span>
              </button>
              <button
                onClick={() => setWorkbenchTab("formulas")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "formulas"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <TrendingUp size={15} />
                <span>Formulas Reference</span>
              </button>
              <button
                onClick={() => setWorkbenchTab("quiz")}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  workbenchTab === "quiz"
                    ? "bg-stone-900 text-white"
                    : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <HelpCircle size={15} />
                <span>Knowledge Assessment</span>
              </button>
            </div>

            {workbenchTab === "explorer" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-2.5">
                  {BAYESIAN_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillarId(pillar.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                        selectedPillarId === pillar.id
                          ? "bg-white border-emerald-500 shadow-sm ring-1 ring-emerald-500/20"
                          : "bg-white/70 border-stone-200 hover:bg-white"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{pillar.title}</div>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                  <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Pillar Breakdown
                  </div>
                  <h2 className="text-xl font-bold text-stone-900 mt-1">
                    {selectedPillar.title}
                  </h2>
                  <p className="text-sm text-stone-600 mt-2">{selectedPillar.summary}</p>
                  <div className="mt-5 space-y-3">
                    {selectedPillar.details.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200/70"
                      >
                        <CheckCircle2
                          size={18}
                          className="text-emerald-600 shrink-0 mt-0.5"
                        />
                        <span className="text-sm text-stone-800 leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {workbenchTab === "checklist" && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      DS15 Integrated Lab &amp; Assignments Checklist
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                      Track your progress across the 6-part PyMC Bayesian lab and 5 university assignments.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    {completedLabsCount} / {LAB_CHECKLIST_ITEMS.length} Completed
                  </span>
                </div>
                <div className="space-y-2.5">
                  {LAB_CHECKLIST_ITEMS.map((item) => {
                    const checked = !!labChecks[item.id];
                    return (
                      <label
                        key={item.id}
                        onClick={() => toggleLabCheck(item.id)}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? "bg-emerald-50/60 border-emerald-200"
                            : "bg-stone-50/50 border-stone-200 hover:bg-stone-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="h-4 w-4 accent-emerald-600 rounded cursor-pointer"
                        />
                        <span
                          className={`text-sm ${
                            checked ? "text-stone-500 line-through" : "text-stone-800 font-medium"
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {workbenchTab === "formulas" && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-stone-900 mb-2">
                  DS15 Bayesian &amp; Computational Inference Formulas
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mb-4">
                  Bayes' theorem, conjugate updating rules, Bayes factors, MCMC acceptance, and ESS.
                </p>
                <pre className="bg-stone-900 text-stone-100 p-5 rounded-xl text-xs sm:text-sm overflow-x-auto leading-relaxed font-mono">
                  {FORMULAS_SNIPPET}
                </pre>
              </div>
            )}

            {workbenchTab === "quiz" && (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-stone-200 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      DS15 Knowledge Assessment
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Test your understanding of priors, conjugacy, hierarchical shrinkage, MCMC diagnostics, and LOO-CV.
                    </p>
                  </div>
                  {quizSubmitted && (
                    <div className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm">
                      Score: {quizScore} / {QUIZ_QUESTIONS.length}
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((item, qIdx) => {
                    const selected = quizAnswers[qIdx];
                    return (
                      <div key={qIdx} className="space-y-2.5">
                        <div className="font-semibold text-sm sm:text-base text-stone-900">
                          {qIdx + 1}. {item.q}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.options.map((opt, oIdx) => {
                            const isSelected = selected === oIdx;
                            const isCorrect = item.answer === oIdx;
                            let btnClass =
                              "border-stone-200 bg-stone-50/70 text-stone-800 hover:bg-stone-100";
                            if (quizSubmitted) {
                              if (isCorrect) {
                                btnClass =
                                  "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (isSelected && !isCorrect) {
                                btnClass =
                                  "border-rose-400 bg-rose-50 text-rose-900";
                              }
                            } else if (isSelected) {
                              btnClass =
                                "border-stone-900 bg-stone-900 text-white font-semibold";
                            }
                            return (
                              <button
                                key={oIdx}
                                disabled={quizSubmitted}
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                }
                                className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 cursor-pointer ${btnClass}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && isCorrect && (
                                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                )}
                                {quizSubmitted && isSelected && !isCorrect && (
                                  <XCircle size={16} className="text-rose-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center gap-3">
                  {!quizSubmitted ? (
                    <button
                      onClick={() => setQuizSubmitted(true)}
                      className="px-5 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 cursor-pointer"
                    >
                      Submit Answers
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="px-5 py-2.5 rounded-xl border border-stone-300 bg-white text-stone-800 text-sm font-semibold hover:bg-stone-50 cursor-pointer"
                    >
                      Retake Quiz
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-10 pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() =>
              navigate("/learning/data-science/time-series-analysis-statistical-forecasting")
            }
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS14 — Time Series Analysis &amp; Statistical Forecasting</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-science/monte-carlo-simulation-reproducible-research")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DS16 — Monte Carlo Methods, Simulation &amp; Reproducible Research</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
