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
import DataScienceTimeSeriesSections from "./DataScienceTimeSeriesSections";

const TIMESERIES_PILLARS = [
  {
    id: "components_stationarity",
    title: "1. Components, Decomposition & Stationarity",
    summary: "Trend, seasonality, cycles, additive vs multiplicative decomposition, STL, ADF & KPSS.",
    details: [
      "Additive (Y = T + S + R) fits constant-amplitude seasonality; Multiplicative (Y = T × S × R) fits proportional seasonality (linearized via log).",
      "Weak stationarity requires constant mean, constant variance, and lag-only autocovariance Cov(Y_t, Y_{t-h}) = γ(h).",
      "Combine ADF (H0: unit root) and KPSS (H0: stationary) with log transforms, first differences ΔY_t, and seasonal differences Δ_m Y_t.",
    ],
  },
  {
    id: "acf_arima",
    title: "2. ACF/PACF, Smoothing & ARIMA/SARIMA",
    summary: "ACF/PACF identification, White Noise, SES/Holt-Winters, AR(p), MA(q), ARIMA & SARIMA.",
    details: [
      "AR(p) tails off in ACF and cuts off after lag p in PACF; MA(q) cuts off after lag q in ACF and tails off in PACF.",
      "Exponential smoothing (SES, Holt's linear trend, Holt-Winters seasonal) models level, trend, and seasonality directly.",
      "SARIMA(p,d,q)(P,D,Q)_m unifies non-seasonal and seasonal AR, differencing, and MA terms; verify white-noise residuals via Ljung–Box.",
    ],
  },
  {
    id: "intervals_backtesting",
    title: "3. Prediction Intervals & Backtesting",
    summary: "Forecast uncertainty, MAE/RMSE/MAPE/MASE, expanding vs sliding windows & leakage prevention.",
    details: [
      "Prediction intervals (Ŷ_{t+h} ± z × SE_h) widen with horizon h and should balance calibration (coverage) and sharpness (width).",
      "Never use random train-test splits on time series; preserve chronological order with expanding-window or sliding-window rolling-origin backtesting.",
      "Evaluate across horizons using MAE, RMSE, and MASE (< 1 beats the naive/seasonal-naive benchmark).",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds14_lab1", label: "Lab 1–2: Perform Time Series EDA, rolling stats, Classical & STL decomposition" },
  { id: "ds14_lab3", label: "Lab 3: Run ADF & KPSS stationarity tests and apply log, first-order & seasonal differencing" },
  { id: "ds14_lab4", label: "Lab 4: Plot ACF & PACF to distinguish White Noise, AR(1), and MA(1) processes" },
  { id: "ds14_lab5", label: "Lab 5: Benchmark Simple Exponential Smoothing, Holt's Trend & Holt-Winters models" },
  { id: "ds14_lab6", label: "Lab 6: Fit candidate ARIMA/SARIMA models, inspect AIC/BIC & Ljung–Box residuals" },
  { id: "ds14_lab7", label: "Lab 7 & Assignments: Run expanding-window backtesting with MAE, RMSE, MASE & 95% PI coverage" },
];

const FORMULAS_SNIPPET = `Decomposition & Differencing:
  Additive             : Y_t = T_t + S_t + R_t
  Multiplicative       : Y_t = T_t × S_t × R_t   [log(Y_t) = log(T_t) + log(S_t) + log(R_t)]
  First Difference     : ΔY_t = Y_t − Y_{t-1}
  Seasonal Difference  : Δ_m Y_t = Y_t − Y_{t-m}

Smoothing & Stochastic Models:
  Autocorrelation      : ρ_h = γ_h / γ_0
  SES                  : Ŷ_{t+1} = α Y_t + (1 − α) Ŷ_t
  AR(p)                : Y_t = c + Σ φ_i Y_{t-i} + ε_t
  MA(q)                : Y_t = μ + ε_t + Σ θ_i ε_{t-i}
  ARIMA(p,d,q)         : φ(B)(1 − B)^d Y_t = c + θ(B)ε_t
  SARIMA               : SARIMA(p,d,q)(P,D,Q)_m

Evaluation & Uncertainty:
  Forecast Error       : e_t = Y_t − Ŷ_t
  MAE / RMSE           : (1/n) Σ |e_t|   |   √[(1/n) Σ e_t²]
  MASE                 : MAE / MAE_naive_train
  95% Prediction Int.  : Ŷ_{t+h} ± 1.96 × SE_h`;

const QUIZ_QUESTIONS = [
  {
    q: "What is the key difference between seasonality and cyclical variation in a time series?",
    options: [
      "Seasonality repeats at a fixed, known calendar period, whereas cycles have variable, non-fixed durations",
      "Seasonality only occurs in financial data, whereas cycles only occur in weather data",
      "Cyclical variation is always additive, whereas seasonality is always multiplicative",
      "Seasonality cannot be modeled with SARIMA",
    ],
    answer: 0,
  },
  {
    q: "When should you prefer multiplicative decomposition over additive decomposition?",
    options: [
      "When the seasonal swing stays constant in absolute units regardless of the trend",
      "When the seasonal amplitude grows proportionally with the overall level of the series",
      "When the series contains negative values and zeros",
      "When there is no seasonality in the data",
    ],
    answer: 1,
  },
  {
    q: "Which three conditions define weak (covariance) stationarity?",
    options: [
      "Zero mean, normal distribution, and zero variance",
      "Constant mean, constant variance, and autocovariance depending only on lag h",
      "Strictly increasing trend, fixed seasonality, and white-noise mean",
      "Equal sample size before and after differencing",
    ],
    answer: 1,
  },
  {
    q: "How do the null hypotheses of the ADF test and KPSS test differ?",
    options: [
      "Both test H0: the series is stationary",
      "ADF tests H0: unit root (non-stationary), whereas KPSS tests H0: stationarity",
      "ADF tests H0: white noise, whereas KPSS tests H0: seasonality",
      "KPSS can only be used on quarterly data",
    ],
    answer: 1,
  },
  {
    q: "In theoretical ACF and PACF plots, what pattern characterizes a stationary AR(2) process?",
    options: [
      "ACF cuts off sharply after lag 2, while PACF tails off gradually",
      "ACF tails off gradually, while PACF cuts off sharply after lag 2",
      "Both ACF and PACF are zero at all lags",
      "Only lag 12 is significant",
    ],
    answer: 1,
  },
  {
    q: "Why is White Noise an important diagnostic target for ARIMA model residuals?",
    options: [
      "White-noise residuals mean all predictable linear temporal structure has been captured",
      "White-noise residuals guarantee the model has zero forecast error",
      "White noise implies the series has a unit root",
      "White noise proves the data has multiplicative seasonality",
    ],
    answer: 0,
  },
  {
    q: "What is the difference between moving-average smoothing and an MA(q) time series model?",
    options: [
      "They are identical mathematical operations",
      "Moving-average smoothing averages past observations Y_{t-i} to smooth noise, whereas MA(q) models Y_t using past random innovations ε_{t-i}",
      "MA(q) only works on non-stationary trends",
      "Moving-average smoothing requires seasonal differencing",
    ],
    answer: 1,
  },
  {
    q: "In SARIMA(1,1,1)(0,1,1)_12 for monthly data, what does the D = 1 parameter do?",
    options: [
      "Applies one first-order difference Y_t − Y_{t-1}",
      "Applies one seasonal difference Y_t − Y_{t-12}",
      "Includes 12 autoregressive lags",
      "Sets the forecast horizon to 12 months",
    ],
    answer: 1,
  },
  {
    q: "Why is ordinary random train-test splitting inappropriate for standard time series forecasting?",
    options: [
      "It makes MAE impossible to compute",
      "It causes temporal leakage by allowing future observations to inform past predictions",
      "It forces all forecasts to be negative",
      "It automatically converts additive series to multiplicative",
    ],
    answer: 1,
  },
  {
    q: "What does a Mean Absolute Scaled Error (MASE) value of 0.75 indicate?",
    options: [
      "The model explains 75% of the variance",
      "The model's average absolute error is 25% lower (better) than the naive benchmark on the training scale",
      "The 95% prediction interval covers 75% of observations",
      "The model is worse than a naive forecast",
    ],
    answer: 1,
  },
];

export default function DataScienceTimeSeries() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [workbenchTab, setWorkbenchTab] = useState("explorer");
  const [selectedPillarId, setSelectedPillarId] = useState(TIMESERIES_PILLARS[0].id);
  const [labChecks, setLabChecks] = useState(() => {
    try {
      const saved = localStorage.getItem("ds14_lab_checks");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("ds14_lab_checks", JSON.stringify(labChecks));
    } catch {
      // ignore storage errors
    }
  }, [labChecks]);

  const toggleLabCheck = (id) => {
    setLabChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabsCount = LAB_CHECKLIST_ITEMS.filter((i) => labChecks[i.id]).length;
  const selectedPillar =
    TIMESERIES_PILLARS.find((p) => p.id === selectedPillarId) || TIMESERIES_PILLARS[0];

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
                  DS14 · Time Series &amp; Forecasting
                </span>
                <span>Statistical Modelling · Predictive Analytics</span>
                <span>•</span>
                <span>Intermediate to Advanced</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                Time Series Analysis &amp; Statistical Forecasting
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
          <DataScienceTimeSeriesSections />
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
                <span>Forecasting Explorer</span>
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
                  {TIMESERIES_PILLARS.map((pillar) => (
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
                      DS14 Practical Labs &amp; Assignments Checklist
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                      Track your progress across the 7 Python forecasting labs and 4 university assignments.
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
                  DS14 Time Series &amp; Forecasting Formulas Reference
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mb-4">
                  Decomposition equations, differencing operators, AR/MA/ARIMA/SARIMA, and evaluation metrics.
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
                      DS14 Knowledge Assessment
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Test your understanding of decomposition, stationarity, ACF/PACF, ARIMA/SARIMA, and backtesting.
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
              navigate("/learning/data-science/multivariate-categorical-data-analysis")
            }
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS13 — Multivariate &amp; Categorical Data Analysis</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-science/bayesian-statistics-computational-inference")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DS15 — Bayesian Statistics &amp; Computational Inference</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
