import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Code2,
  HelpCircle,
  Layers,
  ListChecks,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsStatisticsSections from "./DataAnalyticsStatisticsSections";

const STATS_PILLARS = [
  {
    id: "centre-spread",
    title: "1. Centre & Dispersion",
    summary: "Compare Mean, Median, Mode, Weighted Average, Variance, Standard Deviation & IQR.",
    details: [
      "Use Median when extreme orders skew spending; use Weighted Average when subgroup unit counts differ.",
      "Use VAR.S / STDEV.S (n - 1) for samples and VAR.P / STDEV.P (N) for complete populations.",
      "Use 1.5 × IQR fences (Q1 - 1.5×IQR, Q3 + 1.5×IQR) to screen potential outliers in skewed data.",
    ],
  },
  {
    id: "shape-viz",
    title: "2. Shape, Histograms & Box Plots",
    summary: "Interpret frequency tables, skewness, histograms vs. bar charts, and box plots.",
    details: [
      "Right-skewed distributions (like customer spending) typically have Mean > Median.",
      "Histograms plot continuous intervals with touching bars; bar charts compare discrete categories.",
      "Side-by-side box plots reveal median, middle 50% (IQR), whiskers, and outliers across regions.",
    ],
  },
  {
    id: "prob-bayes",
    title: "3. Probability & Bayes' Theorem",
    summary: "Apply complement, addition, multiplication, conditional probability & Bayes' updating.",
    details: [
      "Independent events (P(A∩B)=P(A)P(B)) are distinct from mutually exclusive events (P(A∩B)=0).",
      "Conditional probability P(A|B) = P(A∩B)/P(B) narrows the denominator to the conditioned group.",
      "Bayes' theorem combines prior defect/fraud rates with true-positive and false-positive rates.",
    ],
  },
  {
    id: "dist-clt",
    title: "4. Distributions & CLT",
    summary: "Choose Normal, Binomial, or Poisson models and apply Standard Error & Central Limit Theorem.",
    details: [
      "Normal (continuous, symmetric), Binomial (fixed n independent trials), Poisson (counts over fixed interval).",
      "Standard Error (SE = σ/√n) measures variation of sample means—not individual observations.",
      "Larger samples reduce SE, but cannot fix selection bias or non-representative sampling frames.",
    ],
  },
];

const REGIONAL_LAB_TASKS = [
  { id: "st1", label: "Step 1: Enter 32 orders (N01–W08) into Table 'Sales' & compute overall mean (₹1,526.88), median (₹1,430), SD (₹454.33)" },
  { id: "st2", label: "Step 2: Build ₹500-wide frequency, relative-frequency & cumulative-frequency table (93.75% between ₹900–₹1,899)" },
  { id: "st3", label: "Step 3: Compute 1.5×IQR fences (Lower ₹918.75, Upper ₹2,028.75) & flag E01 (₹900) and N08 (₹3,700)" },
  { id: "st4", label: "Step 4 & 5: Compute regional Mean, Median, Sample SD, Range & CV (North, South, East, West)" },
  { id: "st5", label: "Step 6: Create ₹500-bin Histogram & 4-region Box & Whisker plot in Excel" },
  { id: "st6", label: "Step 7: Write management conclusion explaining why total revenue alone is misleading" },
];

const STATS_FORMULAS_SNIPPET = `Descriptive & Dispersion (Excel Table: Sales):
  Mean / Median / Mode:  =AVERAGE(Sales[OrderValue]) | =MEDIAN(...) | =MODE.SNGL(...)
  Weighted Avg:          =SUMPRODUCT(Sales[UnitPrice], Sales[Units]) / SUM(Sales[Units])
  Sample Var / SD:       =VAR.S(Sales[OrderValue]) | =STDEV.S(Sales[OrderValue])
  Quartiles & IQR:       =QUARTILE.INC(Sales[OrderValue], 1) | (..., 3) | Q3 - Q1
  90th Percentile / Z:   =PERCENTILE.INC(Sales[OrderValue], 0.90) | =STANDARDIZE(x, mean, sd)

Regional Filtered Metrics (Microsoft 365):
  Regional Median:       =MEDIAN(FILTER(Sales[OrderValue], Sales[Region]=A2))
  Regional Sample SD:    =STDEV.S(FILTER(Sales[OrderValue], Sales[Region]=A2))

Probability & Distributions:
  Normal CDF / Inv:      =NORM.DIST(45, 40, 5, TRUE) | =NORM.INV(0.95, 40, 5)
  Binomial (exact/cum):  =BINOM.DIST(2, 10, 0.10, FALSE) | (..., TRUE)
  Poisson (exact/cum):   =POISSON.DIST(5, 3, FALSE) | =1-POISSON.DIST(0, 3, TRUE)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which measure is usually less sensitive to a single extremely high order value?",
    options: ["Mean", "Median", "Range", "Variance"],
    correctIndex: 1,
    explanation: "The median is the middle ordered value and is far less influenced by extreme observations than the mean.",
  },
  {
    id: 2,
    question: "A dataset has the following values: 10, 12, 14, 16, 18. What is its mean?",
    options: ["12", "13", "14", "16"],
    correctIndex: 2,
    explanation: "The sum is 70; dividing by 5 observations gives 14.",
  },
  {
    id: 3,
    question: "A retailer sells 5 units at ₹100 and 5 units at ₹200. What is the weighted average selling price?",
    options: ["₹100", "₹125", "₹150", "₹200"],
    correctIndex: 2,
    explanation: "Both price levels have equal weights (5 units each), so (500 + 1000) / 10 = ₹150.",
  },
  {
    id: 4,
    question: "What does a higher standard deviation generally indicate?",
    options: [
      "Lower variability",
      "Higher variability",
      "A higher median",
      "A larger sample size",
    ],
    correctIndex: 1,
    explanation: "Standard deviation measures spread around the mean; higher values indicate greater dispersion.",
  },
  {
    id: 5,
    question: "Which Excel function calculates the sample standard deviation?",
    options: ["STDEV.P", "VAR.P", "STDEV.S", "AVERAGE"],
    correctIndex: 2,
    explanation: "STDEV.S calculates sample standard deviation using the n - 1 denominator.",
  },
  {
    id: 6,
    question: "If Q1 = 20 and Q3 = 50, what is the IQR?",
    options: ["20", "30", "50", "70"],
    correctIndex: 1,
    explanation: "IQR = Q3 − Q1 = 50 − 20 = 30.",
  },
  {
    id: 7,
    question: "Under the 1.5 IQR screening rule, a value above the upper fence is:",
    options: [
      "Automatically invalid",
      "Always deleted",
      "A potential outlier requiring investigation",
      "The median",
    ],
    correctIndex: 2,
    explanation: "The 1.5×IQR fence is a screening heuristic that flags potential outliers for investigation, not proof of an error.",
  },
  {
    id: 8,
    question: "What does the 90th percentile represent?",
    options: [
      "90% of observations are at or below the value",
      "The value is always 90% of the maximum",
      "The mean is 90% of the median",
      "90 observations must exist",
    ],
    correctIndex: 0,
    explanation: "Approximately 90% of ordered observations fall at or below the 90th percentile.",
  },
  {
    id: 9,
    question: "Which chart is generally appropriate for showing a numeric variable grouped into intervals?",
    options: ["Pie chart", "Histogram", "Organizational chart", "Map"],
    correctIndex: 1,
    explanation: "Histograms display continuous numerical intervals (bins) with adjacent touching bars.",
  },
  {
    id: 10,
    question: "What is conditional probability?",
    options: [
      "Probability of an event without any information",
      "Probability of an event given that another event has occurred",
      "Probability that two events are impossible",
      "Probability that all outcomes are equally likely",
    ],
    correctIndex: 1,
    explanation: "Conditional probability P(A|B) evaluates the probability of A within the conditioned reference group B.",
  },
  {
    id: 11,
    question: "If the probability of an event is 0.30, what is the probability of its complement?",
    options: ["0.10", "0.30", "0.60", "0.70"],
    correctIndex: 3,
    explanation: "P(Aᶜ) = 1 − P(A) = 1 − 0.30 = 0.70.",
  },
  {
    id: 12,
    question: "Which distribution models the number of successes in a fixed number of independent trials with constant success probability?",
    options: ["Normal", "Binomial", "Poisson", "Uniform"],
    correctIndex: 1,
    explanation: "The binomial distribution models the count of successes across n independent Bernoulli trials with probability p.",
  },
  {
    id: 13,
    question: "Which distribution is commonly used to model event counts in a fixed time interval under a stable-rate model?",
    options: ["Poisson", "Normal", "Binomial", "Standard normal"],
    correctIndex: 0,
    explanation: "The Poisson distribution models event counts over a fixed interval of time, area, or exposure at rate λ.",
  },
  {
    id: 14,
    question: "In a normal distribution, approximately what proportion of observations lies within two standard deviations of the mean?",
    options: ["50%", "68%", "95%", "99.7%"],
    correctIndex: 2,
    explanation: "By the 68–95–99.7 empirical rule, ~95% of observations fall within ±2σ of the mean.",
  },
  {
    id: 15,
    question: "What is the main focus of the Central Limit Theorem?",
    options: [
      "The distribution of individual values must always be normal",
      "The behaviour of sample statistics, particularly sample means, across repeated samples",
      "Every sample must have the same mean",
      "Larger samples remove every form of bias",
    ],
    correctIndex: 1,
    explanation: "The CLT describes how sample means approach a normal distribution across repeated samples as sample size grows.",
  },
  {
    id: 16,
    question: "If population standard deviation is ₹300 and sample size is 100, what is the standard error of the sample mean?",
    options: ["₹3", "₹30", "₹100", "₹300"],
    correctIndex: 1,
    explanation: "SE = σ / √n = 300 / √100 = 300 / 10 = ₹30.",
  },
  {
    id: 17,
    question: "A right-skewed distribution generally has:",
    options: [
      "A long lower-value tail",
      "A long higher-value tail",
      "No variation",
      "Only negative values",
    ],
    correctIndex: 1,
    explanation: "Positive (right) skewness has a longer tail extending toward higher values.",
  },
  {
    id: 18,
    question: "Why should an analyst avoid automatically deleting outliers?",
    options: [
      "Outliers are always correct",
      "Outliers never affect the mean",
      "Some outliers represent genuine and important business events",
      "Deleting outliers always increases the median",
    ],
    correctIndex: 2,
    explanation: "Valid extreme observations (e.g., bulk or B2B orders) reflect genuine business behaviour and should be investigated first.",
  },
  {
    id: 19,
    question: "Which statement best distinguishes standard deviation from standard error?",
    options: [
      "They always have the same value",
      "Standard deviation describes observation-level spread; standard error describes sampling variation of a statistic",
      "Standard error measures the range",
      "Standard deviation is only used for categorical data",
    ],
    correctIndex: 1,
    explanation: "Standard deviation measures spread among individual data points; standard error measures spread of a sample statistic across samples.",
  },
  {
    id: 20,
    question: "What is the most responsible conclusion when a region has the highest mean but also a very high standard deviation?",
    options: [
      "It is automatically the best-performing region",
      "Its high mean must be a calculation error",
      "The region may contain substantial variability, so the median and distribution should also be examined",
      "Its low-value orders should be deleted",
    ],
    correctIndex: 2,
    explanation: "High variability means extreme values may be pulling the mean; examine the median, IQR, and distribution shape too.",
  },
];

export default function DataAnalyticsStatistics() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("centre-spread");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = REGIONAL_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = STATS_PILLARS.find((s) => s.id === selectedPillar) || STATS_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="statistics-probability-for-data-analysts" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M7 &middot; Module 7 &middot; Intermediate
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DESCRIPTIVE STATS &middot; DISPERSION &middot; BAYES &middot; NORMAL / BINOMIAL / POISSON &middot; CLT
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M7 &mdash; Statistics &amp; Probability for Data Analysts
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Describe business data behaviour, measure variation, screen outliers with IQR &amp; Z-scores, apply conditional probability &amp; Bayes&apos; theorem, select Normal/Binomial/Poisson models, and understand Standard Error &amp; the Central Limit Theorem.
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
              <BarChart3 size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataAnalyticsStatisticsSections />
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
                1. Statistical Thinking Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. 32-Order Regional Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Excel Stats &amp; Probability Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (20 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Statistics &amp; Probability Architecture
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {STATS_PILLARS.map((pillar) => (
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
                      DA M7 Lab &mdash; Regional Sales Distribution Analysis
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabTasks} / {REGIONAL_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {REGIONAL_LAB_TASKS.map((item) => {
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

            {activeWorkbenchTab === "formulas" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Code2 className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Excel Statistical &amp; Probability Functions Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{STATS_FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M7 &mdash; Statistics &amp; Probability Assessment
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
            onClick={() => navigate("/learning/data-analytics/advanced-excel-pivot-tables-dashboards")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M6 — Advanced Excel &amp; Dashboards</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M8 — Statistical Inference &amp; Experimentation</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
