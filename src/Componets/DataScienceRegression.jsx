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
import DataScienceRegressionSections from "./DataScienceRegressionSections";

const REGRESSION_PILLARS = [
  {
    id: "ols_multiple",
    title: "1. OLS & Multiple Linear Regression",
    summary: "Conditional expectation, k−1 dummy encoding, matrix OLS β̂ = (XᵀX)⁻¹XᵀY, and Gauss-Markov BLUE.",
    details: [
      "OLS minimizes SSE = Σ(yᵢ − ŷᵢ)²; multiple regression coefficients describe conditional changes holding other predictors constant.",
      "Use k − 1 indicator variables for a k-level categorical predictor when an intercept is present.",
      "Interaction terms (β₃ XT) allow the slope of X to vary across levels of T.",
    ],
  },
  {
    id: "diagnostics_vif",
    title: "2. Assumptions, Residuals & VIF",
    summary: "Linearity, exogeneity, homoscedasticity, independence, normality, VIF, and Cook's distance.",
    details: [
      "Check Residuals vs Fitted (nonlinearity & funnel heteroscedasticity) and Normal Q-Q plots.",
      "VIF_j = 1 / (1 − R_j²): > 5 potentially concerning, > 10 strong multicollinearity warning.",
      "Heteroscedasticity leaves OLS unbiased under exogeneity but invalidates conventional SEs — use robust SEs.",
    ],
  },
  {
    id: "glm_family",
    title: "3. Logistic, Poisson & GLM Framework",
    summary: "Random component, systematic linear predictor η = Xβ, link function g(μ) = η, and MLE/IRLS.",
    details: [
      "Logistic Regression (Binomial + Logit): log(p/(1−p)) = Xβ; e^β is an Odds Ratio, not a probability ratio.",
      "Poisson Regression (Poisson + Log): log(λ) = Xβ (+ log(Exposure) offset); use Negative Binomial for overdispersion.",
      "Evaluate GLMs with Deviance, Likelihood Ratio Tests LR = 2(ℓ_full − ℓ_restricted), AIC, BIC, and out-of-sample validation.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds11_lab12", label: "Labs 1–2: Simple & Multiple Linear Regression in Statsmodels with categorical encoding" },
  { id: "ds11_lab34", label: "Labs 3–4: Manual/NumPy OLS derivation, residual diagnostics, Q-Q plot & VIF multicollinearity check" },
  { id: "ds11_lab5", label: "Lab 5: Interaction effects (study hours × tutoring) and subgroup slope visualization" },
  { id: "ds11_lab6", label: "Lab 6: Logistic Regression (log-odds, odds ratios, ROC-AUC, threshold & calibration)" },
  { id: "ds11_lab78", label: "Labs 7–8: Poisson Regression with exposure offsets, overdispersion check & GLM family comparison" },
  { id: "ds11_lab910", label: "Labs 9–10: Model Fit (R², Adj R², MAE, RMSE, AIC/BIC) & Complete Regression Project" },
];

const FORMULAS_SNIPPET = `Ordinary Least Squares (OLS):
  Simple Slope / Int : b1 = Σ(x_i − x̄)(y_i − ȳ) / Σ(x_i − x̄)²   |   b0 = ȳ − b1 x̄
  Matrix Estimator   : β̂ = (Xᵀ X)⁻¹ Xᵀ Y
  VIF                : VIF_j = 1 / (1 − R_j²)

Generalized Linear Models (GLMs):
  Structure          : g(μ_i) = η_i = β0 + β1 X_1i + ... + βk X_ki
  Logistic (Logit)   : log(p / (1 − p)) = Xβ   |   p = 1 / (1 + e^(−Xβ))   |   OR = e^β
  Poisson (Log)      : log(λ) = Xβ (+ log(Exposure))   |   λ = e^(Xβ)

Model Fit & Comparison:
  R² / Adj R²        : 1 − SSE/SST   |   1 − (1 − R²)(n − 1)/(n − k − 1)
  MAE / RMSE         : (1/n)Σ|y_i − ŷ_i|   |   √((1/n)Σ(y_i − ŷ_i)²)
  LR Test / AIC / BIC: LR = 2(ℓ_full − ℓ_rest)  |  AIC = −2ℓ + 2k  |  BIC = −2ℓ + k·log(n)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does the slope represent in simple linear regression?",
    options: [
      "The outcome when all variables are missing",
      "The predicted outcome change for a one-unit increase in the predictor",
      "The proportion of explained variance",
      "The residual variance",
    ],
    correctIndex: 1,
    explanation:
      "The slope b1 represents the expected change in the predicted outcome associated with a one-unit increase in X.",
  },
  {
    id: 2,
    question: "What does OLS minimize?",
    options: [
      "The sum of absolute coefficients",
      "The sum of squared residuals",
      "The number of observations",
      "The R-squared value",
    ],
    correctIndex: 1,
    explanation:
      "Ordinary Least Squares chooses coefficients that minimize SSE = Σ(y_i − ŷ_i)².",
  },
  {
    id: 3,
    question: "What does a multiple regression coefficient represent?",
    options: [
      "The unconditional effect of a variable",
      "The conditional change in predicted outcome holding the other included predictors constant",
      "The outcome variance",
      "The number of predictors",
    ],
    correctIndex: 1,
    explanation:
      "Each partial coefficient estimates the expected change in Y per unit increase in X_j while holding the other included predictors constant.",
  },
  {
    id: 4,
    question: "What is a common indication of heteroscedasticity?",
    options: [
      "Constant residual variance",
      "Changing residual variance across fitted values",
      "Perfect predictor independence",
      "A zero intercept",
    ],
    correctIndex: 1,
    explanation:
      "Heteroscedasticity appears as a changing spread (e.g., funnel shape) in residuals across fitted values.",
  },
  {
    id: 5,
    question: "What does a high VIF indicate?",
    options: [
      "High predictive accuracy",
      "Potential multicollinearity",
      "A perfect regression fit",
      "A binary outcome",
    ],
    correctIndex: 1,
    explanation:
      "Variance Inflation Factor VIF_j = 1/(1 − R_j²) measures how strongly a predictor is linearly explained by the other predictors.",
  },
  {
    id: 6,
    question: "Which regression model is commonly used for a binary purchase outcome?",
    options: [
      "Poisson regression",
      "Simple linear regression",
      "Logistic regression",
      "Ordinary count regression",
    ],
    correctIndex: 2,
    explanation:
      "Logistic regression (a Binomial GLM with logit link) constrains predicted probabilities to (0, 1).",
  },
  {
    id: 7,
    question: "What does the exponentiated logistic regression coefficient represent?",
    options: [
      "An odds ratio",
      "An R-squared value",
      "A standard error",
      "A residual",
    ],
    correctIndex: 0,
    explanation:
      "Because logistic regression models log-odds, e^β represents the multiplicative change in odds (an odds ratio) per unit increase in X.",
  },
  {
    id: 8,
    question: "Which model is commonly used for event counts?",
    options: [
      "Gaussian linear regression",
      "Poisson regression",
      "Ordinary logistic regression",
      "Simple correlation",
    ],
    correctIndex: 1,
    explanation:
      "Poisson regression (using a log link) models non-negative integer count outcomes.",
  },
  {
    id: 9,
    question: "What are the three core GLM components?",
    options: [
      "Mean, median, and mode",
      "Random component, systematic component, and link function",
      "Training, testing, and validation",
      "Intercept, residual, and R-squared",
    ],
    correctIndex: 1,
    explanation:
      "Every GLM specifies a random component (response distribution), systematic component (linear predictor η = Xβ), and link function g(μ) = η.",
  },
  {
    id: 10,
    question: "When is the likelihood-ratio test commonly used?",
    options: [
      "To compare appropriate nested statistical models",
      "To calculate missing values",
      "To directly measure correlation",
      "To determine the sample mean",
    ],
    correctIndex: 0,
    explanation:
      "The likelihood-ratio test LR = 2(ℓ_full − ℓ_restricted) evaluates whether additional parameters in a nested model significantly improve fit.",
  },
];

export default function DataScienceRegression() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("ols_multiple");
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
    REGRESSION_PILLARS.find((p) => p.id === selectedPillar) || REGRESSION_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="regression-analysis-generalized-linear-models" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS11 &middot; Phase 3 — Statistical Inference &amp; Experimental Methods
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              OLS &middot; MULTIPLE REGRESSION &middot; LOGISTIC &middot; POISSON &middot; GLMS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS11 &mdash; Regression Analysis &amp; Generalized Linear Models
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Intermediate to Advanced &middot; Phase 3 — Statistical Inference &amp; Experimental Methods. Master simple and multiple linear regression, OLS estimation, residual and VIF diagnostics, interaction terms, logistic regression, Poisson regression, and the unified GLM framework.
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
          <DataScienceRegressionSections />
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
                1. Regression &amp; GLM Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS11 Practical Labs Checklist (10 Labs)
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. OLS &amp; GLM Formulas Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Module Knowledge Check (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Regression Analysis &amp; GLM Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {REGRESSION_PILLARS.map((pillar) => (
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
                      DS11 Practical Labs &amp; Regression Research Project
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
                    DS11 &mdash; OLS &amp; GLM Mathematical Reference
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
                      DS11 &mdash; Module Knowledge Check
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
                      Submit Answers ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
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
            onClick={() => navigate("/learning/data-science/causal-inference-observational-studies")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS10 — Causal Inference &amp; Observational Studies</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/nonparametric-robust-statistical-methods")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS12 — Nonparametric &amp; Robust Statistical Methods</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
