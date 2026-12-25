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
import DataAnalyticsForecastingSections from "./DataAnalyticsForecastingSections";

const FORECASTING_PILLARS = [
  {
    id: "analytics-smoothing",
    title: "1. Analytics Levels & Exponential Smoothing",
    summary: "Distinguish forecasts from goals/plans and match smoothing methods to trend & seasonality.",
    details: [
      "Forecast = evidence-based estimate; Goal = desired target; Plan = actions to close the gap.",
      "Simple Exponential Smoothing fits stable levels; Holt adds trend; Holt-Winters models level + trend + seasonality.",
      "Additive seasonality fits constant seasonal swings; multiplicative seasonality fits proportional swings.",
    ],
  },
  {
    id: "regression-diagnostics",
    title: "2. OLS Regression, LINE Assumptions & Logit",
    summary: "Estimate conditional associations with Statsmodels and validate residuals and odds ratios.",
    details: [
      "Multiple regression (`smf.ols`) holds other included predictors constant—never extrapolate far outside observed data.",
      "Check LINE assumptions (Linearity, Independence, Normality, Equal variance) using Residuals vs. Fitted and Q-Q plots.",
      "In logistic regression, `np.exp(coef)` gives Odds Ratios (e.g., 1.20 = 20% higher odds, not +20% probability).",
    ],
  },
  {
    id: "rfm-clv",
    title: "3. RFM Segmentation & Customer Lifetime Value",
    summary: "Quantify Recency, Frequency, Monetary value, and contribution-based CLV.",
    details: [
      "Lower Recency days = more recent purchase; align thresholds to the industry purchase cycle.",
      "Simplified CLV = (AOV × Frequency × Lifespan × Gross Margin) - CAC.",
      "Combine historical CLV with RFM segments to prioritize retention and re-engagement budgets.",
    ],
  },
  {
    id: "evaluation-scenarios",
    title: "4. Chronological Evaluation & Scenarios",
    summary: "Benchmark forecasts on future test splits with MAE/RMSE/MAPE/WAPE/Bias and scenarios.",
    details: [
      "Never shuffle time series randomly—reserve the final months as a chronological test set.",
      "MAPE is undefined when actual = 0; examine Bias alongside MAE/RMSE to spot systematic under/overforecasting.",
      "Build Pessimistic, Base, and Optimistic scenarios plus profit sensitivity tables for management.",
    ],
  },
];

const REPORT_CHECKLIST = [
  { id: "f1", label: "Define a real business forecasting problem" },
  { id: "f2", label: "Document the dataset source and historical coverage" },
  { id: "f3", label: "Inspect and resolve missing monthly observations" },
  { id: "f4", label: "Visualize historical sales and explain trends" },
  { id: "f5", label: "Investigate seasonality" },
  { id: "f6", label: "Calculate three-month and six-month moving averages" },
  { id: "f7", label: "Apply simple exponential smoothing" },
  { id: "f8", label: "Apply Holt's trend method" },
  { id: "f9", label: "Apply Holt-Winters when the data supports it" },
  { id: "f10", label: "Create naïve and seasonal naïve benchmarks" },
  { id: "f11", label: "Use a chronological training/testing split" },
  { id: "f12", label: "Calculate MAE, RMSE, MAPE or WAPE where appropriate, and bias" },
  { id: "f13", label: "Compare forecasts in a results table" },
  { id: "f14", label: "Visualize actual versus forecast values" },
  { id: "f15", label: "Explain the selected forecasting method" },
  { id: "f16", label: "Discuss overforecasting and underforecasting risks" },
  { id: "f17", label: "Develop business scenarios and recommendations" },
  { id: "f18", label: "Document limitations and assumptions" },
  { id: "f19", label: "Submit reproducible Python code and an analytical report" },
];

const FORECAST_REFERENCE_SNIPPET = `# Chronological Split, Exponential Smoothing & Forecast Evaluation (DA M15)
import numpy as np
import pandas as pd
from statsmodels.tsa.holtwinters import SimpleExpSmoothing, Holt, ExponentialSmoothing

def evaluate_forecast(actual, predicted):
    actual = np.asarray(actual, dtype=float)
    predicted = np.asarray(predicted, dtype=float)
    errors = actual - predicted
    mae = np.mean(np.abs(errors))
    rmse = np.sqrt(np.mean(errors ** 2))
    bias = np.mean(errors)
    nonzero = actual != 0
    mape = np.mean(np.abs(errors[nonzero] / actual[nonzero])) * 100 if nonzero.any() else np.nan
    denom = np.sum(np.abs(actual))
    wape = (np.sum(np.abs(errors)) / denom * 100) if denom != 0 else np.nan
    return {"MAE": mae, "RMSE": rmse, "MAPE (%)": mape, "WAPE (%)": wape, "Bias": bias}

horizon = 6
train, test = monthly_sales.iloc[:-horizon], monthly_sales.iloc[-horizon:]

predictions = {
    "Naive": pd.Series([train.iloc[-1]] * len(test), index=test.index),
    "SES": SimpleExpSmoothing(train, initialization_method="estimated").fit().forecast(len(test)),
    "Holt": Holt(train, initialization_method="estimated").fit().forecast(len(test)),
    "Holt-Winters": ExponentialSmoothing(
        train, trend="add", seasonal="add", seasonal_periods=12, initialization_method="estimated"
    ).fit().forecast(len(test)),
}
metrics = pd.DataFrame({k: evaluate_forecast(test.values, v.values) for k, v in predictions.items()}).T
print(metrics.sort_values("MAE"))`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which forecasting technique is generally suitable for data with a stable level and no substantial trend or seasonality?",
    options: ["Simple Exponential Smoothing", "Holt's Linear Method", "Holt-Winters", "Multiple Regression"],
    correctIndex: 0,
    explanation: "Simple Exponential Smoothing models a time-varying level without trend or seasonal components.",
  },
  {
    id: 2,
    question: "What does a higher exponential smoothing alpha generally indicate?",
    options: [
      "Older observations receive greater importance",
      "Recent observations have greater influence",
      "Seasonality is eliminated",
      "Forecast errors become zero",
    ],
    correctIndex: 1,
    explanation: "Higher alpha places more weight on the most recent observation Y_t and less on older smoothed history.",
  },
  {
    id: 3,
    question: "Which technique models level, trend, and seasonality?",
    options: ["Naïve forecasting", "Simple moving average", "Holt-Winters", "Simple linear regression"],
    correctIndex: 2,
    explanation: "Holt-Winters Exponential Smoothing explicitly models level, trend, and seasonal components.",
  },
  {
    id: 4,
    question: "In multiple regression, what does holding other predictors constant mean?",
    options: [
      "Removing every other variable",
      "Interpreting a predictor's association while keeping the other included predictors fixed",
      "Making all variables equal to zero",
      "Proving a causal relationship",
    ],
    correctIndex: 1,
    explanation: "Each partial coefficient estimates the change in mean response for a 1-unit change in that predictor when other included predictors are held fixed.",
  },
  {
    id: 5,
    question: "What is the purpose of residual analysis?",
    options: [
      "To calculate customer lifetime value",
      "To verify that no data exists",
      "To investigate patterns and assess regression assumptions",
      "To automatically improve every model",
    ],
    correctIndex: 2,
    explanation: "Residual plots and Q-Q plots check linearity, independence, normality, and equal variance (LINE).",
  },
  {
    id: 6,
    question: "In logistic regression, an odds ratio of 1.20 generally indicates:",
    options: [
      "A 20-percentage-point increase in probability",
      "20% higher odds for a one-unit predictor increase, holding other predictors constant",
      "A 120% probability",
      "A guaranteed positive outcome",
    ],
    correctIndex: 1,
    explanation: "An odds ratio multiplies the odds (p / (1 - p)), so 1.20 corresponds to 20% higher odds, not +20 percentage points of probability.",
  },
  {
    id: 7,
    question: "Which RFM component measures how recently a customer purchased?",
    options: ["Frequency", "Monetary", "Recency", "Retention"],
    correctIndex: 2,
    explanation: "Recency measures the time elapsed since the customer's most recent completed purchase.",
  },
  {
    id: 8,
    question: "Which metric is undefined when an actual observation is zero?",
    options: ["MAE", "RMSE", "MAPE", "MSE"],
    correctIndex: 2,
    explanation: "MAPE divides by Actual_t, so any zero actual value causes division by zero.",
  },
  {
    id: 9,
    question: "Why should time-series training and testing observations be split chronologically?",
    options: [
      "To randomly distribute values",
      "To prevent future observations influencing earlier forecasts",
      "To increase the R-squared automatically",
      "To remove seasonality",
    ],
    correctIndex: 1,
    explanation: "Randomly shuffling time series leaks future information into training; chronological splits mirror real forecasting.",
  },
  {
    id: 10,
    question: "What is the main purpose of sensitivity analysis?",
    options: [
      "To guarantee a forecast",
      "To examine how changing assumptions affects an outcome",
      "To eliminate business uncertainty",
      "To find duplicate records",
    ],
    correctIndex: 1,
    explanation: "Sensitivity analysis varies key inputs (such as price or unit cost) to measure how sensitive revenue and profit are to assumption changes.",
  },
];

export default function DataAnalyticsForecasting() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("analytics-smoothing");
  const [checkedChecklist, setCheckedChecklist] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleChecklist = (id) => {
    setCheckedChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedChecklist = REPORT_CHECKLIST.filter((e) => checkedChecklist[e.id]).length;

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
  const activePillar = FORECASTING_PILLARS.find((s) => s.id === selectedPillar) || FORECASTING_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="business-analytics-techniques-forecasting" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M15 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              FORECASTING &middot; OLS &middot; HOLT-WINTERS &middot; LOGIT &middot; CLV &middot; SCENARIOS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M15 &mdash; Business Analytics Techniques &amp; Forecasting
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Statistical modelling, business forecasting, customer analytics, and data-driven decision-making. Master moving averages, exponential smoothing (SES, Holt, Holt-Winters), simple &amp; multiple linear regression, LINE residual diagnostics, logistic odds ratios, RFM &amp; CLV, chronological forecast evaluation, and scenario/sensitivity analysis.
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
          <DataAnalyticsForecastingSections />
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
                1. Modeling &amp; Forecasting Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Forecasting Report Checklist ({completedChecklist}/{REPORT_CHECKLIST.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Statsmodels &amp; Evaluation Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {FORECASTING_PILLARS.map((pillar) => (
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
                      <span>Business Forecasting Report Submission Checklist</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Verify all 19 required modeling, evaluation, and reporting deliverables.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    {completedChecklist} / {REPORT_CHECKLIST.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {REPORT_CHECKLIST.map((task) => {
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
                  <h3 className="text-xl font-extrabold">Statsmodels Smoothing &amp; Forecast Evaluation Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Compares Naive, SES, Holt, and Holt-Winters forecasts on a chronological test split using MAE, RMSE, MAPE, WAPE, and Bias.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {FORECAST_REFERENCE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M15 Module Knowledge Test</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      10 questions covering SES, Holt-Winters, multiple regression, residuals, odds ratios, RFM, MAPE, chronological splits, and sensitivity analysis.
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
            onClick={() => navigate("/learning/data-analytics/exploratory-data-analysis-data-visualization-python")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M14 — EDA &amp; Data Visualization with Python</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/business-intelligence-architecture-analytics-systems")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M16 — BI Architecture &amp; Analytics Systems</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
