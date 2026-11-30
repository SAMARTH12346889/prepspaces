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
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("families");
  const [selectedFamily, setSelectedFamily] = useState("discrete");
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
  const activeFamily =
    DISTRIBUTION_FAMILIES.find((f) => f.id === selectedFamily) || DISTRIBUTION_FAMILIES[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="probability-distributions-statistical-simulation" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS06 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DISTRIBUTIONS &middot; LLN &amp; CLT &middot; MONTE CARLO &middot; PYTHON SIMULATION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS06 &mdash; Probability Distributions &amp; Statistical Simulation
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Advanced &middot; Phase 1 — Statistical Data Analysis. Master discrete and continuous probability distributions, higher-order moments, the Law of Large Numbers, the Central Limit Theorem, and Monte Carlo simulation in Python.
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
          <DataScienceDistributionsSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("families")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "families"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. Distributions &amp; Limit Theorems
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
                3. DS06 Formula Summary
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

            {activeWorkbenchTab === "families" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Probability Distributions &amp; Limit Theorems Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {DISTRIBUTION_FAMILIES.map((fam) => (
                    <button
                      key={fam.id}
                      onClick={() => setSelectedFamily(fam.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedFamily === fam.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{fam.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{fam.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activeFamily.title} &mdash; Key Properties
                  </div>
                  <ul className="space-y-2">
                    {activeFamily.details.map((item, idx) => (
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
                      DS06 Simulation Labs &amp; Demand Project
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
                    DS06 &mdash; Distribution Formula Summary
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
                      DS06 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-science/probability-theory-random-variables")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS05 — Probability Theory &amp; Random Variables</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/sampling-theory-estimation-confidence-intervals")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS07 — Sampling Theory, Estimation &amp; Confidence Intervals</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
