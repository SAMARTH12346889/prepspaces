import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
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
    q: "To reduce the Monte Carlo standard error by a factor of 10 using ordinary independent sampling, by what factor must you increase the number of simulations n?",
    options: ["10×", "20×", "100×", "1,000×"],
    answer: 2,
  },
  {
    q: "Why should parallel Monte Carlo workers use np.random.SeedSequence(master_seed).spawn(k) instead of passing the same integer seed to every worker?",
    options: [
      "Passing the same integer seed to all workers causes them to generate identical random sequences",
      "SeedSequence makes floating-point arithmetic exact",
      "SeedSequence eliminates the need for Central Limit Theorem assumptions",
      "Same integer seeds cannot generate normal distributions",
    ],
    answer: 0,
  },
  {
    q: "How do Antithetic Variates reduce Monte Carlo estimator variance?",
    options: [
      "By doubling the sample size without extra function calls",
      "By pairing negatively correlated draws such as U and 1 − U so high and low deviations partially cancel",
      "By discarding outliers from the simulation",
      "By replacing random numbers with a fixed grid",
    ],
    answer: 1,
  },
  {
    q: "In Importance Sampling, what does an Effective Sample Size (ESS) much smaller than the nominal sample size n indicate?",
    options: [
      "The estimator has zero variance",
      "A few observations have disproportionately huge importance weights, making the estimate unstable",
      "The target integral equals 1",
      "The random seed was not set",
    ],
    answer: 1,
  },
  {
    q: "What is the key difference between Bootstrap sampling and Permutation testing?",
    options: [
      "Bootstrap samples WITH replacement to estimate uncertainty/CIs, whereas permutation testing rearranges labels WITHOUT replacement to test a null hypothesis",
      "Permutation testing only works on continuous outcomes",
      "Bootstrap requires knowing the true population parameter",
      "They are identical procedures",
    ],
    answer: 0,
  },
  {
    q: "Why is ordinary independent bootstrap inappropriate for time-series observations?",
    options: [
      "Time series cannot have confidence intervals",
      "Sampling individual points independently destroys temporal dependence; block bootstrap is needed",
      "Bootstrap requires at least 1,000,000 rows",
      "Time series must always be analyzed with Bayes factors",
    ],
    answer: 1,
  },
  {
    q: "In a statistical simulation study, what is the exact decomposition of Mean Squared Error (MSE)?",
    options: [
      "MSE = Bias + Variance",
      "MSE = Variance + Bias²",
      "MSE = √Variance × Bias",
      "MSE = Coverage / Power",
    ],
    answer: 1,
  },
  {
    q: "What is the difference between numerical conditioning and numerical stability?",
    options: [
      "Conditioning measures how sensitive the mathematical problem is to input changes; stability measures whether an algorithm controls or amplifies rounding errors",
      "Conditioning applies only to Python, whereas stability applies to R",
      "Stability means zero Monte Carlo error",
      "They are synonyms",
    ],
    answer: 0,
  },
  {
    q: "Which statement accurately distinguishes computational reproducibility from replicability?",
    options: [
      "Reproducibility uses the same code and data to obtain the reported results; replicability collects new independent data to test whether the findings hold",
      "Replicability means rerunning the same Jupyter notebook",
      "Reproducibility requires no documentation of dependencies",
      "Neither requires version control",
    ],
    answer: 0,
  },
  {
    q: "Can increasing the number of Monte Carlo simulations from 10,000 to 10,000,000 fix a misspecified probability model?",
    options: [
      "Yes, larger n eliminates all model bias",
      "No—larger n reduces Monte Carlo error, but simulating from a wrong model only produces a very precise estimate of the wrong quantity",
      "Yes, provided SeedSequence is used",
      "Only if antithetic variates are enabled",
    ],
    answer: 1,
  },
];

export default function DataScienceMonteCarlo() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [workbenchTab, setWorkbenchTab] = useState("explorer");
  const [selectedPillarId, setSelectedPillarId] = useState(MONTE_CARLO_PILLARS[0].id);
  const [labChecks, setLabChecks] = useState(() => {
    try {
      const saved = localStorage.getItem("ds16_lab_checks");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("ds16_lab_checks", JSON.stringify(labChecks));
    } catch {
      // ignore storage errors
    }
  }, [labChecks]);

  const toggleLabCheck = (id) => {
    setLabChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabsCount = LAB_CHECKLIST_ITEMS.filter((i) => labChecks[i.id]).length;
  const selectedPillar =
    MONTE_CARLO_PILLARS.find((p) => p.id === selectedPillarId) || MONTE_CARLO_PILLARS[0];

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
                  DS16 · Final Module
                </span>
                <span>Monte Carlo, Simulation &amp; Reproducible Research</span>
                <span>•</span>
                <span>Advanced</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                Monte Carlo Methods, Simulation &amp; Reproducible Research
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
          <DataScienceMonteCarloSections />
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
                <span>Simulation Explorer</span>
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
                  {MONTE_CARLO_PILLARS.map((pillar) => (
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
                      DS16 Integrated Lab &amp; Research Assignment Checklist
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                      Track your progress across Experiments A–G and the reproducible research package.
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
                  DS16 Monte Carlo &amp; Simulation Formulas Reference
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mb-4">
                  Monte Carlo estimation, importance sampling ESS, variance reduction, and uncertainty propagation.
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
                      DS16 Knowledge Assessment
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Test your understanding of Monte Carlo, variance reduction, bootstrap, simulation studies, and reproducibility.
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
              navigate("/learning/data-science/bayesian-statistics-computational-inference")
            }
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS15 — Bayesian Statistics &amp; Computational Inference</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-science")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Back to Data Science Overview</span>
          </button>
        </div>
      </main>
    </div>
  );
}
