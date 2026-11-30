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
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("sampling_designs");
  const [checkedLabItems, setCheckedLabItems] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabItem = (id) => {
    setCheckedLabItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabItems = LAB_CHECKLIST_ITEMS.filter((e) => checkedLabItems[e.id]).length;

  const handleSelectAnswer = (qId, optionIdx) => {
    if (showResults) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setShowResults(false);
  };

  const scoreCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const activePillar =
    SAMPLING_PILLARS.find((p) => p.id === selectedPillar) || SAMPLING_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="sampling-theory-estimation-confidence-intervals" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS07 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              SAMPLING &middot; ESTIMATION &middot; MLE &amp; MOM &middot; CONFIDENCE INTERVALS &middot; SAMPLE SIZE
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS07 &mdash; Sampling Theory, Estimation &amp; Confidence Intervals
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Advanced &middot; Phase 1 — Statistical Data Analysis. Design probability samples, diagnose sampling bias, evaluate estimator properties, apply MLE and Method of Moments, construct confidence intervals, and calculate sample sizes.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-stone-200 pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#f97316] text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              <LineChart size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataScienceSamplingSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("pillars")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "pillars"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. Sampling &amp; Estimation Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. Python Labs &amp; Project Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. DS07 Formula Summary
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (12 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Sampling, Estimation &amp; Confidence Intervals Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {SAMPLING_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{pillar.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{pillar.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activePillar.title} &mdash; Key Principles
                  </div>
                  <ul className="space-y-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-stone-700">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "lab" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DS07 Python Labs &amp; Survey Intelligence Project
                    </h2>
                  </div>
                  <span className="rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs font-bold text-stone-700">
                    {completedLabItems} / {LAB_CHECKLIST_ITEMS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {LAB_CHECKLIST_ITEMS.map((item) => {
                    const checked = Boolean(checkedLabItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabItem(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-stone-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-stone-700"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "formulas" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    DS07 &mdash; Sampling, Estimation &amp; CI Formula Summary
                  </h2>
                </div>
                <div className="rounded-2xl bg-stone-900 text-stone-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DS07 &mdash; Knowledge Assessment
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Submit Assessment ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="rounded-2xl border border-stone-200 p-5 space-y-3 bg-stone-50/50">
                        <div className="font-bold text-sm sm:text-base text-stone-900">
                          Q{idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle = "border-stone-200 bg-white text-stone-700 hover:bg-stone-50";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (selected && optIdx !== q.correctIndex) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle = "border-[#f97316] bg-orange-50 text-stone-900 font-semibold";
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectAnswer(q.id, optIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${btnStyle}`}
                              >
                                {showResults && optIdx === q.correctIndex && (
                                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                )}
                                {showResults && selected && optIdx !== q.correctIndex && (
                                  <XCircle size={16} className="text-rose-500 shrink-0" />
                                )}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                : "bg-stone-100 text-stone-800 border border-stone-200"
                            }`}
                          >
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-stone-200">
          <button
            onClick={() => navigate("/learning/data-science/probability-distributions-statistical-simulation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS06 — Probability Distributions &amp; Statistical Simulation</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/hypothesis-testing-statistical-decision-making")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS08 — Hypothesis Testing &amp; Statistical Decision-Making</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
