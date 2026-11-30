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
import DataScienceDataQualitySections from "./DataScienceDataQualitySections";

const MISSINGNESS_MECHANISMS = [
  {
    id: "mcar",
    title: "MCAR — Missing Completely At Random",
    summary: "P(R | X, Y) = P(R): Missingness is independent of both observed and unobserved data.",
    details: [
      "Example: A server failure randomly drops 40 student examination records unrelated to scores, age, or study habits.",
      "Complete-case analysis is often unbiased under MCAR, though sample size and statistical precision decrease.",
      "Note: A non-significant Little's MCAR test does not prove MCAR or establish MAR.",
    ],
  },
  {
    id: "mar",
    title: "MAR — Missing At Random",
    summary: "P(R | X, Y) = P(R | X): Missingness depends on observed variables X, not on the missing value Y itself after conditioning on X.",
    details: [
      "Example: Older students are more likely to miss a follow-up exam, and student age is observed in the dataset.",
      "Supports multiple imputation and likelihood-based methods (MLE/FIML) when the imputation model is suitably specified.",
      "Simple mean or listwise deletion can introduce bias under MAR.",
    ],
  },
  {
    id: "mnar",
    title: "MNAR — Missing Not At Random",
    summary: "P(R | X, Y) depends on the unobserved value Y itself or on relevant unobserved factors.",
    details: [
      "Example: High-income participants are less likely to disclose their income, or severely ill patients skip follow-up surveys.",
      "Standard MAR-based imputation or mean/median imputation may produce biased conclusions.",
      "Requires selection models, pattern-mixture models, delta-adjustment, or sensitivity analysis.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds02_lab1", label: "Lab 01: Classify MCAR / MAR / MNAR scenarios, compute missing %, and build missingness indicators" },
  { id: "ds02_lab2a", label: "Lab 02A: Compute mean, median, SD, Q1, Q3, IQR, and fences for [25, 28, 30, 32, 35, 36, 38, 40, 42, 45, 250]" },
  { id: "ds02_lab2b", label: "Lab 02B: Compare Z-score vs modified Z-score (MAD) and justify retaining/treating the 250 observation" },
  { id: "ds02_lab3a", label: "Lab 03A: Audit data types, duplicates, inconsistent categories/dates/units, and cross-field rules" },
  { id: "ds02_lab3b", label: "Lab 03B: Apply log/sqrt transformation, Z-score standardization, and min-max scaling; compare distributions" },
  { id: "ds02_py", label: "Python Practical: Run Pandas/NumPy data quality audit (missingness, duplicates, range checks, IQR, log_amount)" },
];

const FORMULAS_SNIPPET = `Data Quality & Preprocessing Formulas:
  Completeness (%)   = (Non-missing values / Total expected values) × 100
  Missing (%)        = (Missing values / Total values) × 100
  Measurement Error  = Recorded Value − Actual Value

Outlier Detection:
  IQR                = Q3 − Q1
  Lower / Upper Fence= Q1 − 1.5(IQR)  |  Q3 + 1.5(IQR)
  Z-score            = (X − μ) / σ
  Modified Z-score   = 0.6745 × (X_i − median) / MAD

Transformations & Scaling:
  Logarithmic        = ln(X)            [requires X > 0]
  Square root        = √X               [requires X ≥ 0]
  Cube root          = ∛X               [works for negative, 0, positive]
  Reciprocal         = 1 / X            [requires X ≠ 0]
  Min-Max scaling    = (X − X_min) / (X_max − X_min)
  Z-standardization  = (X − μ) / σ      [does NOT guarantee normality]`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does data completeness measure?",
    options: [
      "Whether data is statistically normal",
      "Whether required information is present",
      "Whether the mean is correct",
      "Whether values are standardized",
    ],
    correctIndex: 1,
    explanation:
      "Completeness measures whether expected records and required field values are present, though complete data can still be inaccurate.",
  },
  {
    id: 2,
    question: "A server randomly loses records independently of all recorded characteristics. Which missingness mechanism is plausible?",
    options: ["MAR", "MNAR", "MCAR", "Structural missingness"],
    correctIndex: 2,
    explanation:
      "Missing Completely At Random (MCAR) means the probability of missingness is independent of both observed and unobserved data.",
  },
  {
    id: 3,
    question: "Missing examination scores depend on students' recorded ages, but not on the missing score after accounting for age. Which mechanism is plausible?",
    options: ["MCAR", "MAR", "MNAR", "Outlier"],
    correctIndex: 1,
    explanation:
      "Under Missing At Random (MAR), missingness depends on observed variables (such as recorded age) rather than the missing value itself once observed data is accounted for.",
  },
  {
    id: 4,
    question: "A high-income survey participant is less likely to disclose their actual income because of its magnitude. This is an example of:",
    options: ["MCAR", "MAR", "MNAR", "Duplicate data"],
    correctIndex: 2,
    explanation:
      "Missing Not At Random (MNAR) occurs when the probability of missingness depends on the unobserved value itself.",
  },
  {
    id: 5,
    question: "What is a major limitation of mean imputation?",
    options: [
      "It always increases variance",
      "It can underestimate variability and distort relationships",
      "It removes all observations",
      "It works only with categorical data",
    ],
    correctIndex: 1,
    explanation:
      "Replacing missing values with the mean artificially concentrates values at the center, reducing variance and distorting variable relationships.",
  },
  {
    id: 6,
    question: "Which method is generally less sensitive to extreme numerical observations?",
    options: ["Mean", "Median", "Maximum", "Range"],
    correctIndex: 1,
    explanation:
      "The median is a robust measure of central tendency that resists distortion from extreme outliers.",
  },
  {
    id: 7,
    question: "What is the IQR?",
    options: [
      "Mean minus median",
      "Q3 minus Q1",
      "Maximum minus minimum",
      "Variance divided by mean",
    ],
    correctIndex: 1,
    explanation:
      "The Interquartile Range (IQR = Q3 − Q1) measures the spread of the middle 50% of observations.",
  },
  {
    id: 8,
    question: "A scale consistently adds 2 kg to every measurement. What type of error is this?",
    options: [
      "Random error",
      "Systematic error",
      "Sampling error",
      "Missingness",
    ],
    correctIndex: 1,
    explanation:
      "Systematic measurement error consistently shifts measurements in a particular direction (e.g., due to miscalibration) and is not removed by increasing sample size.",
  },
  {
    id: 9,
    question: "What does a modified Z-score generally use?",
    options: [
      "Mean and range",
      "Median and MAD",
      "Maximum and minimum",
      "Mode and variance",
    ],
    correctIndex: 1,
    explanation:
      "The modified Z-score uses the median and Median Absolute Deviation (MAD), making it robust against extreme outliers.",
  },
  {
    id: 10,
    question: "Which transformation is conventionally restricted to strictly positive values?",
    options: ["Yeo-Johnson", "Cube root", "Box-Cox", "Z-score"],
    correctIndex: 2,
    explanation:
      "The conventional Box-Cox transformation requires strictly positive values (X > 0), whereas Yeo-Johnson and cube root also handle zero and negative values.",
  },
  {
    id: 11,
    question: "Does Z-score standardization guarantee a normally distributed variable?",
    options: [
      "Yes, always",
      "No",
      "Only for large datasets",
      "Only for categorical data",
    ],
    correctIndex: 1,
    explanation:
      "Z-score standardization shifts and rescales values to mean 0 and SD 1, preserving the underlying distribution's shape.",
  },
  {
    id: 12,
    question: "What should an analyst do when a genuine high-value transaction is identified as an outlier?",
    options: [
      "Always delete it",
      "Replace it with the mean",
      "Investigate and retain it when appropriate",
      "Convert it to zero",
    ],
    correctIndex: 2,
    explanation:
      "Genuine extreme events should be investigated and retained when relevant to the research question, using robust summaries or appropriate transformations if needed.",
  },
];

export default function DataScienceDataQuality() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("mechanisms");
  const [selectedMechanism, setSelectedMechanism] = useState("mcar");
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
  const activeMechanism =
    MISSINGNESS_MECHANISMS.find((m) => m.id === selectedMechanism) || MISSINGNESS_MECHANISMS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="data-quality-statistical-preprocessing" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS02 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DATA QUALITY &middot; MCAR/MAR/MNAR &middot; OUTLIERS &middot; TRANSFORMATIONS &middot; VALIDATION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS02 &mdash; Data Quality &amp; Statistical Preprocessing
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Intermediate &middot; Core Foundation Module (Theory + Mathematics + Practical Labs). Audit the six data quality dimensions, diagnose MCAR/MAR/MNAR missingness, distinguish measurement errors from genuine outliers, and apply justified mathematical transformations.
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
          <DataScienceDataQualitySections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("mechanisms")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "mechanisms"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. MCAR / MAR / MNAR Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS02 Practical Labs Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. Formulas &amp; Transformations Reference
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

            {activeWorkbenchTab === "mechanisms" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Missing Data Mechanisms Explorer (Rubin&apos;s Framework)
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {MISSINGNESS_MECHANISMS.map((mech) => (
                    <button
                      key={mech.id}
                      onClick={() => setSelectedMechanism(mech.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedMechanism === mech.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{mech.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{mech.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activeMechanism.title} &mdash; Statistical Implications
                  </div>
                  <ul className="space-y-2">
                    {activeMechanism.details.map((item, idx) => (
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
                      DS02 Practical Labs &mdash; Preprocessing &amp; Quality Audit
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
                    DS02 &mdash; Mathematical Formulas &amp; Transformations Reference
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
                      DS02 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-science")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS01 — Statistical Thinking &amp; Data Analysis</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/exploratory-data-analysis-descriptive-statistics")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS03 — Exploratory Data Analysis &amp; Descriptive Statistics</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
