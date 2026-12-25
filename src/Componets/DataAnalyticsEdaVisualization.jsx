import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  HelpCircle,
  Layers,
  ListChecks,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsEdaVisualizationSections from "./DataAnalyticsEdaVisualizationSections";

const EDA_PILLARS = [
  {
    id: "eda-workflow",
    title: "1. EDA Workflow & Univariate Distributions",
    summary: "Follow an 8-step investigation and profile numerical & categorical distributions.",
    details: [
      "EDA discovers patterns and generates hypotheses; confirmatory analysis formally tests predefined hypotheses.",
      "Compare mean vs. median and inspect histograms, KDE plots, and box plots (IQR = Q3 - Q1; fences at Q1 - 1.5*IQR, Q3 + 1.5*IQR).",
      "Outliers beyond 1.5 * IQR are potential anomalies—never delete them blindly without checking business validity.",
    ],
  },
  {
    id: "bivariate-correlation",
    title: "2. Bivariate Relationships & Correlation",
    summary: "Analyze numerical, categorical, and mixed pairs while avoiding correlation traps.",
    details: [
      "Pearson measures linear association; Spearman and Kendall measure monotonic rank-based association.",
      "Correlation does not prove causation—watch for confounding variables, outliers, and nonlinear curves.",
      "Simpson's Paradox: Aggregate trends can reverse when data is segmented by meaningful subgroups.",
    ],
  },
  {
    id: "viz-stack",
    title: "3. Matplotlib, Seaborn & Plotly Express",
    summary: "Select the right Python plotting library and chart type for the analytical question.",
    details: [
      "Matplotlib (`fig, ax = plt.subplots()`) gives full control over static figures, subplots, and annotations.",
      "Seaborn (`histplot`, `boxplot`, `heatmap`, `regplot`, `pairplot`, `relplot`) excels at statistical EDA graphics.",
      "Plotly Express (`px.bar`, `px.scatter`, `px.line`) adds hover tooltips, zooming, and interactive legend filtering.",
    ],
  },
  {
    id: "time-series-ethics",
    title: "4. Time-Series, Chart Ethics & Evidence",
    summary: "Resample trends, avoid misleading axes, and document findings rigorously.",
    details: [
      "Resample dates (`resample('MS').sum()`) and overlay rolling moving averages (`rolling(3, min_periods=1).mean()`).",
      "Keep a zero baseline on bar charts, avoid crowded pie charts, and report sample sizes alongside averages.",
      "Document findings using the 5-element framework: Observation → Evidence → Interpretation → Limitation → Next Step.",
    ],
  },
];

const SUBMISSION_CHECKLIST = [
  { id: "eda1", label: "Dataset source, business objective, and analytical questions" },
  { id: "eda2", label: "Dataset dimensions, variables, and data-type inspection" },
  { id: "eda3", label: "Missing-value and duplicate-record investigation" },
  { id: "eda4", label: "Numerical and categorical univariate visualizations" },
  { id: "eda5", label: "Distribution analysis with histograms and box plots" },
  { id: "eda6", label: "Bivariate relationships and correlation analysis" },
  { id: "eda7", label: "Multivariate exploration using grouped analysis or pair plots" },
  { id: "eda8", label: "Monthly time-series visualization" },
  { id: "eda9", label: "At least one interactive Plotly visualization" },
  { id: "eda10", label: "At least eight meaningful charts with titles, axes, and units" },
  { id: "eda11", label: "Written interpretation for major findings" },
  { id: "eda12", label: "Business recommendations supported by evidence" },
  { id: "eda13", label: "Limitations, assumptions, and reproducible Python code" },
];

const EDA_REFERENCE_SNIPPET = `# Retail EDA Visualization Stack (Matplotlib + Seaborn + Plotly Express)
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import plotly.express as px

df["Order_Date"] = pd.to_datetime(df["Order_Date"], errors="coerce")

# 1. Seaborn Correlation Heatmap
plt.figure(figsize=(10, 7))
sns.heatmap(df.select_dtypes(include="number").corr(), annot=True, cmap="coolwarm", fmt=".2f")
plt.title("Numerical Variable Correlation Matrix")
plt.show()

# 2. Monthly Revenue + 3-Month Moving Average (Matplotlib)
monthly = df.set_index("Order_Date").resample("MS")["Revenue"].sum()
rolling = monthly.rolling(window=3, min_periods=1).mean()
fig, ax = plt.subplots(figsize=(12, 5))
ax.plot(monthly.index, monthly.values, marker="o", label="Actual Revenue")
ax.plot(rolling.index, rolling.values, label="3-Month Moving Average")
ax.set_title("Monthly Revenue Trend & Moving Average")
ax.set_ylabel("Revenue")
ax.legend()
ax.grid(True, alpha=0.3)
plt.tight_layout()
plt.show()

# 3. Interactive Scatter Exploration (Plotly Express)
fig = px.scatter(df, x="Discount", y="Revenue", color="Region",
                 hover_data=["Category", "Quantity", "Order_ID"],
                 title="Interactive Retail Revenue Exploration")
fig.show()`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of Exploratory Data Analysis?",
    options: [
      "To create machine learning models immediately",
      "To discover patterns, understand data, and identify potential issues",
      "To replace all statistical analysis",
      "To guarantee causal conclusions",
    ],
    correctIndex: 1,
    explanation: "EDA investigates dataset structure, data quality, distributions, relationships, and anomalies before modeling or formal testing.",
  },
  {
    id: 2,
    question: "Which visualization is most appropriate for examining the distribution of a numerical variable?",
    options: ["Pie chart", "Histogram", "Line chart", "Stacked bar chart"],
    correctIndex: 1,
    explanation: "A histogram groups numerical values into bins to show frequency distribution, skewness, and peaks.",
  },
  {
    id: 3,
    question: "What does the interquartile range measure?",
    options: [
      "Difference between mean and median",
      "Difference between the maximum and minimum",
      "Difference between the third and first quartiles",
      "The number of outliers",
    ],
    correctIndex: 2,
    explanation: "IQR = Q3 - Q1, measuring the spread of the middle 50% of observations.",
  },
  {
    id: 4,
    question: "Which correlation method is based on ranks?",
    options: ["Pearson", "Spearman", "Ordinary least squares", "Linear regression"],
    correctIndex: 1,
    explanation: "Spearman (and Kendall) correlation measures monotonic association based on variable ranks rather than linear raw values.",
  },
  {
    id: 5,
    question: "A high correlation between two variables proves that one causes the other.",
    options: ["True", "False"],
    correctIndex: 1,
    explanation: "Correlation measures association, not causation; confounding variables or coincidences can drive strong correlations.",
  },
  {
    id: 6,
    question: "Which Python library is especially useful for interactive visualizations?",
    options: ["NumPy", "Plotly", "Pandas", "SciPy"],
    correctIndex: 1,
    explanation: "Plotly provides interactive hover tooltips, zooming, panning, and legend filtering.",
  },
  {
    id: 7,
    question: "What is a moving average primarily used for in time-series exploration?",
    options: [
      "Deleting outliers",
      "Smoothing short-term fluctuations",
      "Converting categorical variables",
      "Proving seasonality",
    ],
    correctIndex: 1,
    explanation: "A moving average reduces short-term noise so underlying directional trends become easier to see.",
  },
  {
    id: 8,
    question: "Why should an analyst examine subgroup patterns?",
    options: [
      "To make every chart more colourful",
      "Because aggregate results can conceal differences between groups",
      "To eliminate the need for a dataset overview",
      "To guarantee a normal distribution",
    ],
    correctIndex: 1,
    explanation: "Aggregate summaries can mask subgroup differences or even reverse them (Simpson's paradox).",
  },
];

export default function DataAnalyticsEdaVisualization() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("eda-workflow");
  const [checkedChecklist, setCheckedChecklist] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleChecklist = (id) => {
    setCheckedChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedChecklist = SUBMISSION_CHECKLIST.filter((e) => checkedChecklist[e.id]).length;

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
  const activePillar = EDA_PILLARS.find((s) => s.id === selectedPillar) || EDA_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="exploratory-data-analysis-data-visualization-python" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M14 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              EDA &middot; MATPLOTLIB &middot; SEABORN &middot; PLOTLY &middot; CORRELATION &middot; TIME SERIES
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M14 &mdash; Exploratory Data Analysis &amp; Data Visualization with Python
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master the structured 8-step EDA workflow, univariate and multivariate distributions, Pearson/Spearman/Kendall correlation, Simpson&apos;s paradox, Matplotlib, Seaborn, Plotly Express, time-series exploration, chart ethics, and evidence-supported analytical reporting.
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
              <Database size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataAnalyticsEdaVisualizationSections />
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
                1. EDA &amp; Visualization Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. EDA Report Checklist ({completedChecklist}/{SUBMISSION_CHECKLIST.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Visualization Stack Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (8 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {EDA_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "bg-white border-[#FF6B2C] shadow-xs ring-2 ring-orange-100"
                          : "bg-white/60 border-[#E5E5E5] hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#111111]">{pillar.title}</span>
                        <Layers size={16} className="text-[#FF6B2C] shrink-0" />
                      </div>
                      <p className="mt-1 text-xs text-[#555555]">{pillar.summary}</p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                    <Database size={14} />
                    <span>Core Pillar Breakdown</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#111111]">{activePillar.title}</h3>
                  <p className="text-sm text-[#555555]">{activePillar.summary}</p>
                  <ul className="space-y-3 pt-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-[#555555] bg-[#FAFAFA] p-3 rounded-xl border border-[#E5E5E5]/60">
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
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
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <ListChecks size={20} className="text-[#FF6B2C]" />
                      <span>Retail Sales EDA Report Submission Checklist</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Verify all 13 required deliverables before submitting your final EDA notebook and report.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    {completedChecklist} / {SUBMISSION_CHECKLIST.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {SUBMISSION_CHECKLIST.map((task) => {
                    const checked = Boolean(checkedChecklist[task.id]);
                    return (
                      <button
                        key={task.id}
                        onClick={() => toggleChecklist(task.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                          checked
                            ? "bg-emerald-50/70 border-emerald-300 text-emerald-950"
                            : "bg-[#FAFAFA] border-[#E5E5E5] hover:bg-white text-[#111111]"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={`shrink-0 mt-0.5 ${checked ? "text-emerald-600" : "text-neutral-400"}`}
                        />
                        <span className="text-xs sm:text-sm font-medium">{task.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "reference" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-[#111111]">
                  <Code2 size={20} className="text-[#FF6B2C]" />
                  <h3 className="text-xl font-extrabold">Matplotlib, Seaborn &amp; Plotly Express Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Combines Seaborn correlation heatmaps, Matplotlib monthly resampling with 3-month rolling averages, and interactive Plotly Express scatter plots.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {EDA_REFERENCE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M14 Module Knowledge Test</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      8 questions covering EDA purpose, histograms, IQR, Spearman correlation, causality, Plotly, moving averages, and subgroup analysis.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {showResults && (
                      <span className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length}
                      </span>
                    )}
                    {!showResults ? (
                      <button
                        onClick={handleSubmitQuiz}
                        className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white text-xs sm:text-sm font-bold hover:bg-orange-600 transition-colors cursor-pointer"
                      >
                        Submit answers
                      </button>
                    ) : (
                      <button
                        onClick={handleResetQuiz}
                        className="px-5 py-2.5 rounded-xl bg-[#111111] text-white text-xs sm:text-sm font-bold hover:bg-[#262626] transition-colors cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((q, qIdx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;

                    return (
                      <div key={q.id} className="p-5 rounded-2xl bg-[#FAFAFA]/70 border border-[#E5E5E5] space-y-3">
                        <p className="font-bold text-sm sm:text-base text-[#111111]">
                          {qIdx + 1}. {q.question}
                        </p>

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
            onClick={() => navigate("/learning/data-analytics/numpy-pandas-data-manipulation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M13 — NumPy, Pandas &amp; Data Manipulation</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/business-analytics-techniques-forecasting")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M15 — Business Analytics Techniques &amp; Forecasting</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
