import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  FlaskConical,
  HelpCircle,
  Layers,
  ListChecks,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsInferenceSections from "./DataAnalyticsInferenceSections";

const INFERENCE_PILLARS = [
  {
    id: "sampling-ci",
    title: "1. Sampling & Confidence Intervals",
    summary: "Quantify sampling uncertainty with Standard Errors and frequentist Confidence Intervals.",
    details: [
      "A 95% CI describes the long-run coverage (~95%) of the interval-producing method across repeated samples.",
      "Standard Error (SE = s / √n) decreases with the square root of sample size (4× sample size halves SE).",
      "Larger samples do NOT fix selection, non-response, voluntary response, survivorship, or coverage bias.",
    ],
  },
  {
    id: "hypothesis-errors",
    title: "2. Hypothesis Testing & Errors",
    summary: "Formulate H₀/H₁, interpret p-values per ASA guidance, and balance α, β, and Power.",
    details: [
      "Type I error (α): False positive — rejecting a true H₀ (launching an ineffective change).",
      "Type II error (β): False negative — failing to reject a false H₀ (missing a profitable change); Power = 1 − β.",
      "Statistical significance (p < 0.05) does not equal practical significance—always evaluate business ROI.",
    ],
  },
  {
    id: "tests",
    title: "3. T-Tests, Chi-Square & ANOVA",
    summary: "Match the right statistical test to continuous vs. categorical and 1, 2, or 3+ groups.",
    details: [
      "One-sample t-test (vs. benchmark), Welch's independent t-test (2 unrelated groups), Paired t-test (before/after).",
      "Chi-square goodness-of-fit (1 categorical variable) and independence (2 categorical variables, expected ≥ 5).",
      "One-way ANOVA compares 3+ group means in one F-test; follow significant results with post-hoc tests (Tukey/Bonferroni).",
    ],
  },
  {
    id: "ab-testing",
    title: "4. Controlled Experiments & A/B Tests",
    summary: "Design randomized user-level A/B tests with MDE, power, SRM checks, and guardrails.",
    details: [
      "Random assignment balances confounding factors between Control (A) and Treatment (B).",
      "Check Sample Ratio Mismatch (SRM) before trusting results; never stop fixed-sample tests early (optional stopping).",
      "Include Primary, Secondary, Guardrail (payment failures), Diagnostic, and Data-Quality metrics.",
    ],
  },
];

const AB_LAB_TASKS = [
  { id: "ab1", label: "Step 1–3: Compute CR_A (5.00%), CR_B (5.45%), Absolute Lift (+0.45 pp), and Relative Lift (+9.00%)" },
  { id: "ab2", label: "Step 4–6: Select two-proportion z-test (α=0.05), compute pooled p̂ (0.05225), SE₀ (0.001573), and z (2.86)" },
  { id: "ab3", label: "Step 7–8: Verify p ≈ 0.0042 (< 0.05) and compute 95% CI for difference (+0.14 pp to +0.76 pp)" },
  { id: "ab4", label: "Step 9: Translate to practical impact (~4,500 additional purchases per 1M users; CI: 1,416–7,584)" },
  { id: "ab5", label: "Step 10: Verify zero Sample Ratio Mismatch, check payment/refund guardrails, and recommend gradual rollout" },
];

const INFERENCE_CODE_SNIPPET = `Checkout Redesign A/B Test (80,000 Users, α = 0.05):
  Control (A):    2,000 / 40,000 = 5.00%   |   Treatment (B): 2,180 / 40,000 = 5.45%
  Absolute Lift:  +0.45 pp                 |   Relative Lift: +9.00%
  z-statistic:    2.86                     |   two-sided p:   0.0042 (< 0.05)
  95% CI (Lift):  (+0.14 pp, +0.76 pp)

Python Verification (statsmodels):
  from statsmodels.stats.proportion import proportions_ztest
  z_stat, p_value = proportions_ztest(count=[2000, 2180], nobs=[40000, 40000], alternative="two-sided")`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "A company has 100,000 customers and selects 2,000 for analysis. What are the 2,000 selected customers?",
    options: ["Population", "Sample", "Parameter", "Census"],
    correctIndex: 1,
    explanation: "The 2,000 selected customers are a subset (sample) drawn from the 100,000-customer population.",
  },
  {
    id: 2,
    question: "Which sampling method selects random participants from different population subgroups?",
    options: [
      "Convenience sampling",
      "Cluster sampling",
      "Stratified sampling",
      "Voluntary response",
    ],
    correctIndex: 2,
    explanation: "Stratified sampling divides the population into subgroups (strata) and draws random samples within each subgroup.",
  },
  {
    id: 3,
    question: "What does a 95% confidence level describe?",
    options: [
      "95% of sample observations are correct",
      "The parameter changes with 95% probability",
      "About 95% of intervals from repeated samples cover the true parameter",
      "The sample mean is always 95% accurate",
    ],
    correctIndex: 2,
    explanation: "A 95% confidence level refers to the long-run coverage of the interval-producing procedure across repeated samples.",
  },
  {
    id: 4,
    question: "What does standard error measure?",
    options: [
      "Variability between individual observations",
      "Sampling variability of an estimated statistic",
      "Total population size",
      "Percentage of missing data",
    ],
    correctIndex: 1,
    explanation: "Standard error measures how much a sample statistic (like the sample mean) varies across repeated samples.",
  },
  {
    id: 5,
    question: "A p-value is 0.02 and alpha is 0.05. What is the decision?",
    options: [
      "Accept H₀ as true",
      "Reject H₀",
      "Increase alpha",
      "No statistical conclusion is possible",
    ],
    correctIndex: 1,
    explanation: "Because p (0.02) ≤ α (0.05), we reject the null hypothesis H₀.",
  },
  {
    id: 6,
    question: "Rejecting a true null hypothesis is which error?",
    options: [
      "Type I",
      "Type II",
      "Sampling error only",
      "Measurement error",
    ],
    correctIndex: 0,
    explanation: "Rejecting a true H₀ is a Type I error (false positive), controlled by α.",
  },
  {
    id: 7,
    question: "Which test compares the same employees' salaries before and after a training intervention?",
    options: [
      "Independent t-test",
      "Chi-square test",
      "Paired t-test",
      "One-way ANOVA",
    ],
    correctIndex: 2,
    explanation: "Measuring the same individuals before and after an intervention produces paired observations analyzed with a paired t-test.",
  },
  {
    id: 8,
    question: "Which test is designed to compare three or more independent group means?",
    options: [
      "One-sample t-test",
      "One-way ANOVA",
      "Chi-square goodness-of-fit",
      "Two-proportion test",
    ],
    correctIndex: 1,
    explanation: "One-way ANOVA tests whether at least one mean differs across three or more independent groups in a single overall test.",
  },
  {
    id: 9,
    question: "What is the main purpose of random assignment in an experiment?",
    options: [
      "Guarantee a larger sample",
      "Reduce systematic differences between treatment groups",
      "Increase the conversion rate",
      "Remove all measurement errors",
    ],
    correctIndex: 1,
    explanation: "Random assignment makes Control and Treatment groups comparable on average, reducing confounding.",
  },
  {
    id: 10,
    question: "A new design has a significant but tiny conversion improvement. What must the analyst evaluate?",
    options: [
      "Only the p-value",
      "Only the sample size",
      "Practical business impact and implementation costs",
      "Whether the result is exactly 5%",
    ],
    correctIndex: 2,
    explanation: "Statistical significance does not imply practical value; analysts must evaluate revenue, profit, and implementation costs.",
  },
];

export default function DataAnalyticsInference() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("sampling-ci");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = AB_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = INFERENCE_PILLARS.find((s) => s.id === selectedPillar) || INFERENCE_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="statistical-inference-hypothesis-testing-experimentation" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M8 &middot; University-level curriculum
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              CONFIDENCE INTERVALS &middot; HYPOTHESIS TESTING &middot; T-TEST / CHI-SQUARE / ANOVA &middot; A/B TESTING
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M8 &mdash; Statistical Inference, Hypothesis Testing &amp; Experimentation
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Theory + Mathematics + Practical Application. Learn how data analysts draw reliable population conclusions from samples, calculate confidence intervals, run t-tests, chi-square tests, and ANOVA, and design trustworthy A/B experiments.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E5E5E5] pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white shadow-xs"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#FF6B2C] text-white shadow-xs"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <FlaskConical size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataAnalyticsInferenceSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("pillars")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "pillars"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Inference &amp; Experimentation Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Checkout A/B Test Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("code")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "code"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. A/B Test &amp; Python Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Statistical Inference &amp; Experimentation Architecture
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {INFERENCE_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "border-[#FF6B2C] bg-orange-50/70 shadow-xs"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">{pillar.title}</div>
                      <div className="text-xs text-[#555555] mt-1">{pillar.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activePillar.title} &mdash; Key Mechanics
                  </div>
                  <ul className="space-y-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#555555]">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "lab" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M8 Lab &mdash; E-Commerce Checkout Redesign A/B Test
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabTasks} / {AB_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {AB_LAB_TASKS.map((item) => {
                    const checked = Boolean(checkedLabTasks[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabTask(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-neutral-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-[#555555]"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "code" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Code2 className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    A/B Test Calculations &amp; Python Verification
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{INFERENCE_CODE_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M8 &mdash; Knowledge Assessment
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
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
                      <div key={q.id} className="rounded-2xl border border-[#E5E5E5] p-5 space-y-3 bg-[#FAFAFA]/50">
                        <div className="font-bold text-sm sm:text-base text-[#111111]">
                          Q{idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle = "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (selected && optIdx !== q.correctIndex) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle = "border-[#FF6B2C] bg-orange-50 text-[#111111] font-semibold";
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
                                : "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"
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
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#E5E5E5]">
          <button
            onClick={() => navigate("/learning/data-analytics/statistics-probability-for-data-analysts")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M7 — Statistics &amp; Probability for Data Analysts</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/sql-fundamentals-for-data-analysts")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M9 — SQL Fundamentals for Data Analysts</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
