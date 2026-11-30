import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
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
    id: 1,
    question: "What is the key difference between seasonality and cyclical variation in a time series?",
    options: [
      "Seasonality repeats at a fixed, known calendar period, whereas cycles have variable, non-fixed durations",
      "Seasonality only occurs in financial data, whereas cycles only occur in weather data",
      "Cyclical variation is always additive, whereas seasonality is always multiplicative",
      "Seasonality cannot be modeled with SARIMA",
    ],
    correctIndex: 0,
    explanation:
      "Seasonality repeats on a known calendar schedule (e.g., m = 12 months or m = 7 days), while cycles (such as business expansions/recessions) vary in length and timing.",
  },
  {
    id: 2,
    question: "When should you prefer multiplicative decomposition over additive decomposition?",
    options: [
      "When the seasonal swing stays constant in absolute units regardless of the trend",
      "When the seasonal amplitude grows proportionally with the overall level of the series",
      "When the series contains negative values and zeros",
      "When there is no seasonality in the data",
    ],
    correctIndex: 1,
    explanation:
      "Multiplicative decomposition Y_t = T_t × S_t × R_t captures proportional seasonal fluctuations whose magnitude expands as the trend rises.",
  },
  {
    id: 3,
    question: "Which three conditions define weak (covariance) stationarity?",
    options: [
      "Zero mean, normal distribution, and zero variance",
      "Constant mean, constant variance, and autocovariance depending only on lag h",
      "Strictly increasing trend, fixed seasonality, and white-noise mean",
      "Equal sample size before and after differencing",
    ],
    correctIndex: 1,
    explanation:
      "Weak stationarity requires E(Y_t) = μ, Var(Y_t) = σ², and Cov(Y_t, Y_{t-h}) = γ(h) independent of time t.",
  },
  {
    id: 4,
    question: "How do the null hypotheses of the ADF test and KPSS test differ?",
    options: [
      "Both test H0: the series is stationary",
      "ADF tests H0: unit root (non-stationary), whereas KPSS tests H0: stationarity",
      "ADF tests H0: white noise, whereas KPSS tests H0: seasonality",
      "KPSS can only be used on quarterly data",
    ],
    correctIndex: 1,
    explanation:
      "ADF has H0: unit root present (non-stationary), while KPSS reverses it with H0: trend/level stationarity — running both provides complementary evidence.",
  },
  {
    id: 5,
    question: "In theoretical ACF and PACF plots, what pattern characterizes a stationary AR(2) process?",
    options: [
      "ACF cuts off sharply after lag 2, while PACF tails off gradually",
      "ACF tails off gradually, while PACF cuts off sharply after lag 2",
      "Both ACF and PACF are zero at all lags",
      "Only lag 12 is significant",
    ],
    correctIndex: 1,
    explanation:
      "An AR(p) model shows a gradually decaying ACF (exponential or damped sinusoidal) and a sharp cutoff in the PACF after lag p.",
  },
  {
    id: 6,
    question: "Why is White Noise an important diagnostic target for ARIMA model residuals?",
    options: [
      "White-noise residuals mean all predictable linear temporal structure has been captured",
      "White-noise residuals guarantee the model has zero forecast error",
      "White noise implies the series has a unit root",
      "White noise proves the data has multiplicative seasonality",
    ],
    correctIndex: 0,
    explanation:
      "If residuals behave like zero-mean, uncorrelated white noise (verified via Ljung–Box test), no linear autocorrelation signal remains unmodeled.",
  },
  {
    id: 7,
    question: "What is the difference between moving-average smoothing and an MA(q) time series model?",
    options: [
      "They are identical mathematical operations",
      "Moving-average smoothing averages past observations Y_{t-i} to smooth noise, whereas MA(q) models Y_t using past random innovations ε_{t-i}",
      "MA(q) only works on non-stationary trends",
      "Moving-average smoothing requires seasonal differencing",
    ],
    correctIndex: 1,
    explanation:
      "Moving-average smoothing averages observed series values over a window, whereas MA(q) expresses Y_t as a linear combination of current and past white-noise shocks ε_{t-i}.",
  },
  {
    id: 8,
    question: "In SARIMA(1,1,1)(0,1,1)_12 for monthly data, what does the D = 1 parameter do?",
    options: [
      "Applies one first-order difference Y_t − Y_{t-1}",
      "Applies one seasonal difference Y_t − Y_{t-12}",
      "Includes 12 autoregressive lags",
      "Sets the forecast horizon to 12 months",
    ],
    correctIndex: 1,
    explanation:
      "Seasonal differencing of order D = 1 with period m = 12 computes Δ_12 Y_t = Y_t − Y_{t-12} to remove non-stationary seasonal level shifts.",
  },
  {
    id: 9,
    question: "Why is ordinary random train-test splitting inappropriate for standard time series forecasting?",
    options: [
      "It makes MAE impossible to compute",
      "It causes temporal leakage by allowing future observations to inform past predictions",
      "It forces all forecasts to be negative",
      "It automatically converts additive series to multiplicative",
    ],
    correctIndex: 1,
    explanation:
      "Shuffling chronological observations lets future outcomes leak into training sets for past forecast dates; always use chronological or rolling-origin splits.",
  },
  {
    id: 10,
    question: "What does a Mean Absolute Scaled Error (MASE) value of 0.75 indicate?",
    options: [
      "The model explains 75% of the variance",
      "The model's average absolute error is 25% lower (better) than the naive benchmark on the training scale",
      "The 95% prediction interval covers 75% of observations",
      "The model is worse than a naive forecast",
    ],
    correctIndex: 1,
    explanation:
      "MASE scales forecast MAE by the in-sample naive benchmark's MAE; values below 1.0 indicate better average absolute accuracy than the naive baseline.",
  },
];

export default function DataScienceTimeSeries() {
  return (
    <DataScienceModuleLayout
      moduleId="time-series-analysis-statistical-forecasting"
      orangeBadge="DS14 · Statistical Modelling · Forecasting & Predictive Analytics"
      emeraldBadge="DECOMPOSITION · STATIONARITY · ACF/PACF · ARIMA/SARIMA · BACKTESTING"
      title="DS14 — Time Series Analysis & Statistical Forecasting"
      description="Intermediate to Advanced · Forecasting & Predictive Analytics. Analyze trend/seasonality components, apply classical and STL decomposition, verify stationarity with ADF/KPSS, interpret ACF/PACF, build Exponential Smoothing, ARIMA & SARIMA models, and run leakage-free backtesting."
      sectionsComponent={<DataScienceTimeSeriesSections />}
      explorerTabLabel="1. Time Series & Forecasting Explorer"
      explorerHeading="Time Series & Statistical Forecasting Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={TIMESERIES_PILLARS}
      labTabLabel="2. DS14 Practical Labs Checklist (6 Labs)"
      labHeading="DS14 Practical Labs & University Assignments"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. DS14 Key Formulas Reference"
      formulasHeading="DS14 — Time Series & Forecasting Formulas Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Knowledge Assessment (10 Questions)"
      quizHeading="DS14 — Knowledge Assessment"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS13 — Multivariate & Categorical Data Analysis",
        route: "/learning/data-science/multivariate-categorical-data-analysis",
      }}
      nextNav={{
        label: "Next: DS15 — Bayesian Statistics & Computational Inference",
        route: "/learning/data-science/bayesian-statistics-computational-inference",
      }}
    />
  );
}
