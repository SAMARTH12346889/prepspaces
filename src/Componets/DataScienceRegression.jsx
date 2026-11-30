import React from "react";
import DataScienceModuleLayout from "./DataScienceModuleLayout";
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
  return (
    <DataScienceModuleLayout
      moduleId="regression-analysis-generalized-linear-models"
      orangeBadge="DS11 · Phase 3 — Statistical Inference & Experimental Methods"
      emeraldBadge="OLS · MULTIPLE REGRESSION · LOGISTIC · POISSON · GLMS"
      title="DS11 — Regression Analysis & Generalized Linear Models"
      description="Intermediate to Advanced · Phase 3 — Statistical Inference & Experimental Methods. Master simple and multiple linear regression, OLS estimation, residual and VIF diagnostics, interaction terms, logistic regression, Poisson regression, and the unified GLM framework."
      sectionsComponent={<DataScienceRegressionSections />}
      explorerTabLabel="1. Regression & GLM Explorer"
      explorerHeading="Regression Analysis & GLM Explorer"
      explorerDetailsSuffix="Key Principles"
      explorerItems={REGRESSION_PILLARS}
      labTabLabel="2. DS11 Practical Labs Checklist (10 Labs)"
      labHeading="DS11 Practical Labs & Regression Research Project"
      labItems={LAB_CHECKLIST_ITEMS}
      formulasTabLabel="3. OLS & GLM Formulas Reference"
      formulasHeading="DS11 — OLS & GLM Mathematical Reference"
      formulasSnippet={FORMULAS_SNIPPET}
      quizTabLabel="4. Module Knowledge Check (10 Questions)"
      quizHeading="DS11 — Module Knowledge Check"
      quizQuestions={QUIZ_QUESTIONS}
      prevNav={{
        label: "Previous: DS10 — Causal Inference & Observational Studies",
        route: "/learning/data-science/causal-inference-observational-studies",
      }}
      nextNav={{
        label: "Next: DS12 — Nonparametric & Robust Statistical Methods",
        route: "/learning/data-science/nonparametric-robust-statistical-methods",
      }}
    />
  );
}
