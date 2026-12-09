/**
 * Concepts Batch: Data Science & Statistics (5) + Data Analytics & BI (5)
 * Complete original technical lessons with code/query examples, common mistakes,
 * interview Q&As, and two-way links to PrepSpaces courses and modules.
 */

export const CONCEPTS_DATA_SCIENCE_ANALYTICS = [
  // ================= DATA SCIENCE & STATISTICS (5) =================
  {
    slug: "ab-testing-statistical-power",
    category: "data-science",
    subcategory: "Experimentation",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "A/B Testing, Sample Size & Statistical Power",
    metaTitle: "A/B Testing & Statistical Power | PrepSpaces",
    description:
      "Learn A/B testing hypothesis design, minimum detectable effect (MDE), statistical power, p-hacking defense, and peeking corrections.",
    directAnswer:
      "A/B testing is a controlled randomized experiment that compares a baseline experience (control) against a variant (treatment). Sizing the test beforehand using significance level alpha, statistical power (1 - beta), baseline conversion rate, and minimum detectable effect prevents false discoveries and underpowered inconclusive launches.",
    sections: [
      {
        heading: "1. Four Inputs That Govern A/B Sample Size",
        paragraphs: [
          "Before splitting traffic, fix four parameters: significance threshold alpha (commonly 0.05), statistical power 1 - beta (typically 0.80 to catch real lifts 80% of the time), baseline metric mean and variance, and Minimum Detectable Effect (MDE)—the smallest practical lift worth shipping.",
          "Halving MDE requires roughly 4x more observations per arm because standard error shrinks with the square root of sample size N.",
        ],
        bullets: [
          "Type I error (alpha): rejecting a true null hypothesis (false positive launch).",
          "Type II error (beta): failing to detect a true treatment effect (false negative miss).",
          "SRM (Sample Ratio Mismatch): chi-square check ensuring traffic actually split 50/50 before reading outcomes.",
        ],
      },
      {
        heading: "2. Why Peeking & Repeated Testing Break Nominal Alpha",
        paragraphs: [
          "Checking a standard fixed-horizon p-value daily and stopping the moment p < 0.05 inflates the effective false-positive rate well above 5%. When early stopping is required, teams pre-register group sequential boundaries (O'Brien-Fleming / alpha spending) or run always-valid sequential tests.",
        ],
      },
    ],
    codeExample: {
      title: "Two-Proportion Sample Size & Power Calculation in Python",
      language: "python",
      code: `from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

p_control = 0.10
p_treatment = 0.115  # +15% relative lift (+1.5 percentage points absolute)

effect_size = proportion_effectsize(p_treatment, p_control)
analysis = NormalIndPower()
n_per_arm = analysis.solve_power(effect_size=effect_size, power=0.80, alpha=0.05, ratio=1.0)
print(f"Required sample size per variant: {int(round(n_per_arm)):,}")`,
      explanation:
        "Computes the required observations per group before launching the experiment for 80% power at alpha = 0.05.",
    },
    commonMistakes: [
      {
        mistake: "Stopping an experiment early as soon as the dashboard shows p < 0.05.",
        correction:
          "Hold until the pre-calculated sample size completes (including full weekly user cycles) or use sequential alpha-spending boundaries.",
      },
      {
        mistake: "Randomizing by page view when the metric is user-level conversion.",
        correction:
          "Assign treatment at the randomization unit (usually user_id) matching the analysis unit to avoid correlated errors.",
      },
    ],
    interviewQuestions: [
      {
        question: "What is Sample Ratio Mismatch (SRM) and how do you respond to it?",
        answer:
          "SRM happens when observed control vs treatment counts deviate significantly from expected traffic weights (tested via chi-square). Always halt metric interpretation and debug logging drops, bot filtering, or redirect latency bugs before trusting lift numbers.",
      },
      {
        question: "How does increasing variance impact required experiment duration?",
        answer:
          "Required sample size grows linearly with metric variance. Revenue-per-user has high skew and variance, so teams use CUPED (pre-experiment covariate adjustment) or cap extreme outliers to reduce runtime cleanly.",
      },
      {
        question: "When should you watch guardrail metrics alongside the primary success metric?",
        answer:
          "Every launch needs counter-metrics (latency, error rate, unsubscribe rate, refund rate) so short-term click gains do not hide degraded user trust or system health.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-science/p-values-confidence-intervals",
      "/concepts/data-science/causal-inference-confounding",
      "/concepts/data-analytics/kpi-trees-cohort-retention",
    ],
    relatedCourse: {
      title: "Data Science & Statistics Track",
      route: "/learning/data-science",
      description: "Master probability, estimation, hypothesis testing, experimental design, causal inference, and Bayesian methods.",
    },
    relatedModules: [
      { title: "Experimental Design & A/B Testing", route: "/learning/data-science/experimental-design-ab-testing" },
      { title: "Hypothesis Testing & Statistical Decision Making", route: "/learning/data-science/hypothesis-testing-statistical-decision-making" },
    ],
    relatedGuides: ["/guides/ai-mock-interview-scoring-rubric", "/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice Experimentation Questions with AI",
      summary: "Explain A/B power, peeking bias, and guardrail trade-offs aloud to get scored on the 5-criteria rubric.",
      to: "/interview?topic=machine-learning&role=data-science",
    },
  },
  {
    slug: "bayesian-inference-priors",
    category: "data-science",
    subcategory: "Statistical Inference",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "Bayesian Inference: Priors, Likelihood & Posteriors",
    metaTitle: "Bayesian Inference, Priors & Posteriors | PrepSpaces",
    description:
      "Master Bayes' theorem, conjugate Beta-Binomial priors, likelihood functions, MAP vs MLE estimation, and credible intervals in data science.",
    directAnswer:
      "Bayesian inference updates a prior belief distribution P(theta) with observed data likelihood P(data | theta) via Bayes' rule to produce a posterior distribution P(theta | data). Unlike fixed-parameter frequentist estimates, it yields direct probability statements such as credible intervals and natural regularization for sparse data.",
    sections: [
      {
        heading: "1. Prior, Likelihood & Posterior Updating",
        paragraphs: [
          "Bayes' theorem states P(theta | D) = P(D | theta) * P(theta) / P(D). The prior encodes domain plausibility before seeing data; the likelihood scores how probable observed data is under candidate parameters.",
          "With small sample sizes—like a new ad slot with 4 clicks out of 10 impressions—an informative Beta prior prevents wild 40% overestimates while gracefully bowing to large sample evidence.",
        ],
      },
      {
        heading: "2. MLE vs MAP & Conjugate Families",
        paragraphs: [
          "Maximum Likelihood Estimation (MLE) maximizes P(D | theta) directly. Maximum A Posteriori (MAP) maximizes P(D | theta) * P(theta), which is algebraically equivalent to penalized regression (Gaussian prior -> L2 Ridge; Laplace prior -> L1 Lasso).",
          "Conjugate priors (such as Beta-Binomial for rates or Normal-Normal for means) produce closed-form analytical posteriors without Markov Chain Monte Carlo (MCMC) sampling.",
        ],
      },
    ],
    codeExample: {
      title: "Closed-Form Beta-Binomial Bayesian Updating in Python",
      language: "python",
      code: `from scipy.stats import beta

# Prior belief centered around 10% CTR (alpha=2, beta=18)
alpha_prior, beta_prior = 2, 18
clicks, impressions = 35, 250

alpha_post = alpha_prior + clicks
beta_post = beta_prior + (impressions - clicks)

posterior = beta(alpha_post, beta_post)
ci_low, ci_high = posterior.ppf([0.025, 0.975])
print(f"Posterior mean: {posterior.mean():.4f}, 95% credible interval: [{ci_low:.4f}, {ci_high:.4f}]")`,
      explanation:
        "Updates a conjugate Beta prior analytically after observing 35 clicks in 250 impressions and computes the exact 95% credible interval.",
    },
    commonMistakes: [
      {
        mistake: "Confusing a 95% frequentist confidence interval with a 95% credible interval.",
        correction:
          "Only a Bayesian credible interval directly states a 95% probability that theta lies inside the bounds given the prior and observed data.",
      },
      {
        mistake: "Choosing overly narrow informative priors that overpower real data shifts.",
        correction:
          "Run prior sensitivity checks with weakly informative priors when stakes or sample sizes are small.",
      },
    ],
    interviewQuestions: [
      {
        question: "How is Ridge regularization related to Bayesian MAP estimation?",
        answer:
          "Placing a zero-mean Gaussian prior on model weights adds a quadratic -||w||^2 / (2 * sigma^2) log-prior penalty during MAP optimization, which is mathematically identical to L2 Ridge regularization.",
      },
      {
        question: "When does MCMC become necessary over conjugate priors?",
        answer:
          "When hierarchical models or non-linear likelihoods lack closed-form posteriors, MCMC algorithms (such as HMC / NUTS) draw correlated samples to approximate the joint posterior.",
      },
      {
        question: "Why use Bayesian updating in cold-start ranking or multi-armed bandits?",
        answer:
          "Thompson Sampling draws directly from each arm's Beta posterior to balance exploration of uncertain items against exploitation of strong performers automatically.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-science/ab-testing-statistical-power",
      "/concepts/data-science/p-values-confidence-intervals",
      "/concepts/machine-learning/ridge-lasso-regularization",
    ],
    relatedCourse: {
      title: "Data Science & Statistics Track",
      route: "/learning/data-science",
      description: "Build fluency in probability models, Bayesian updating, MCMC simulation, and decision theory.",
    },
    relatedModules: [
      { title: "Bayesian Statistics & Computational Inference", route: "/learning/data-science/bayesian-statistics-computational-inference" },
      { title: "Probability Theory & Random Variables", route: "/learning/data-science/probability-theory-random-variables" },
    ],
    relatedGuides: ["/guides/ai-mock-interview-scoring-rubric"],
    practiceAction: {
      label: "Practice Bayesian Concepts with AI",
      summary: "Explain priors, MAP vs MLE, and credible intervals clearly in a spoken or text mock turn.",
      to: "/interview?topic=machine-learning&role=data-science",
    },
  },
  {
    slug: "causal-inference-confounding",
    category: "data-science",
    subcategory: "Causal Inference",
    difficulty: "Advanced",
    readTime: "9 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "Causal Inference, Confounders & Quasi-Experiments",
    metaTitle: "Causal Inference & Confounders | PrepSpaces",
    description:
      "Understand causality vs correlation, directed acyclic graphs (DAGs), Simpson's paradox, propensity score matching, and difference-in-differences.",
    directAnswer:
      "Causal inference estimates the true effect of an intervention Y(1) - Y(0) when randomized experiments are infeasible or unethical. Identifying confounders, collider variables, and selection bias with Directed Acyclic Graphs (DAGs) guides unbiased estimators such as stratification, propensity score weighting, and Difference-in-Differences.",
    sections: [
      {
        heading: "1. Confounders, Mediators & Colliders in DAGs",
        paragraphs: [
          "A confounder influences both treatment T and outcome Y; failing to adjust for it leaves a backdoor path open and creates spurious correlation or Simpson's paradox reversals.",
          "Conversely, conditioning on a collider (a variable caused by both T and Y) or a downstream mediator introduces bias rather than removing it.",
        ],
      },
      {
        heading: "2. Practical Observational Estimators",
        paragraphs: [
          "When all confounders are observed (unconfoundedness / ignorability) and overlap holds, Inverse Probability of Treatment Weighting (IPTW) or Double Machine Learning isolates causal lift.",
          "When unmeasured time-invariant differences exist across regions or cohorts, Difference-in-Differences (DiD) compares pre-post changes against a control group satisfying parallel trends.",
        ],
      },
    ],
    codeExample: {
      title: "Difference-in-Differences Interaction Model with Statsmodels",
      language: "python",
      code: `import pandas as pd
import statsmodels.formula.api as smf

# df has columns: outcome, treated (0/1), post (0/1)
model = smf.ols("outcome ~ treated + post + treated:post", data=df).fit(cov_type="HC3")
did_estimate = model.params["treated:post"]
print(f"Estimated ATT (DiD coefficient): {did_estimate:.3f}, p={model.pvalues['treated:post']:.4f}")`,
      explanation:
        "Estimates the causal treatment effect (treated:post interaction) under the parallel-trends assumption using heteroscedasticity-robust HC3 standard errors.",
    },
    commonMistakes: [
      {
        mistake: "Controlling for every column available in a warehouse table.",
        correction:
          "Adjusting for colliders or post-treatment mediators opens bias paths or strips away real causal effect.",
      },
      {
        mistake: "Running Difference-in-Differences without verifying pre-treatment parallel trends.",
        correction:
          "Plot and run placebo lead checks on multiple pre-intervention periods before trusting DiD.",
      },
    ],
    interviewQuestions: [
      {
        question: "What is Simpson's paradox and how does a DAG resolve it?",
        answer:
          "Simpson's paradox occurs when an aggregated trend reverses inside subgroups (for example, severity confounding hospital recovery rates). Drawing the causal DAG reveals whether to condition on the subgroup variable (confounder) or aggregate unconditionally (mediator).",
      },
      {
        question: "What are the three core identification assumptions for propensity score weighting?",
        answer:
          "SUTVA (no interference / single treatment version), unconfoundedness (no unmeasured confounders given X), and positivity/overlap (0 < P(T=1|X) < 1 for every subgroup).",
      },
      {
        question: "How do instrumental variables (IV) help with unmeasured confounding?",
        answer:
          "A valid instrument Z affects treatment assignment cleanly without directly impacting the outcome except through treatment (exclusion restriction), enabling 2SLS estimation of local average treatment effect (LATE).",
      },
    ],
    relatedConcepts: [
      "/concepts/data-science/ab-testing-statistical-power",
      "/concepts/data-science/p-values-confidence-intervals",
      "/concepts/machine-learning/precision-recall-roc-auc",
    ],
    relatedCourse: {
      title: "Data Science & Statistics Track",
      route: "/learning/data-science",
      description: "Study experimental design, DAG identification, propensity weighting, and quasi-experiments.",
    },
    relatedModules: [
      { title: "Causal Inference & Observational Studies", route: "/learning/data-science/causal-inference-observational-studies" },
      { title: "Regression Analysis & Generalized Linear Models", route: "/learning/data-science/regression-analysis-generalized-linear-models" },
    ],
    relatedGuides: ["/guides/ai-mock-interview-scoring-rubric"],
    practiceAction: {
      label: "Practice Causal Inference Interview Scenarios",
      summary: "Articulate confounders, colliders, and DiD assumptions cleanly to our rubric evaluator.",
      to: "/interview?topic=machine-learning&role=data-science",
    },
  },
  {
    slug: "p-values-confidence-intervals",
    category: "data-science",
    subcategory: "Hypothesis Testing",
    difficulty: "Beginner",
    readTime: "7 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "p-Values, Type I/II Errors & Confidence Intervals",
    metaTitle: "p-Values, Type I/II Errors & CIs | PrepSpaces",
    description:
      "Learn what p-values actually measure, Type I (alpha) vs Type II (beta) errors, multiple testing FDR corrections, and confidence interval semantics.",
    directAnswer:
      "A p-value is the probability of observing a test statistic at least as extreme as the measured sample under the assumption that the null hypothesis is true—not the probability that the null is true. Pairing p-values with confidence intervals distinguishes statistical significance from practical effect size.",
    sections: [
      {
        heading: "1. What a p-Value Does and Does Not Mean",
        paragraphs: [
          "Formally, p = P(|T| >= |t_obs| | H0). Because larger sample sizes shrink standard errors, even a tiny 0.01% business shift can yield p < 0.001 with millions of events despite zero practical value.",
          "Reporting the 95% confidence interval alongside the p-value communicates both precision and engineering magnitude.",
        ],
      },
      {
        heading: "2. Multiple Comparisons: FWER vs FDR",
        paragraphs: [
          "Testing 20 independent variants at alpha = 0.05 produces a 64% chance (1 - 0.95^20) of at least one false positive. Bonferroni controls Family-Wise Error Rate (FWER) strictly via alpha / k, whereas Benjamini-Hochberg controls False Discovery Rate (FDR) with higher statistical power for exploratory screening.",
        ],
      },
    ],
    codeExample: {
      title: "Welch Two-Sample t-Test & Benjamini-Hochberg FDR Adjustment",
      language: "python",
      code: `from scipy.stats import ttest_ind
from statsmodels.stats.multitest import multipletests

_, p1 = ttest_ind(variant_a, control, equal_var=False)
_, p2 = ttest_ind(variant_b, control, equal_var=False)
_, p3 = ttest_ind(variant_c, control, equal_var=False)

rejected, p_adjusted, _, _ = multipletests([p1, p2, p3], alpha=0.05, method="fdr_bh")
print("BH Rejected:", rejected, "Adjusted p-values:", [round(x, 4) for x in p_adjusted])`,
      explanation:
        "Applies Welch's unequal-variance t-test and adjusts p-values for multiple variant testing using Benjamini-Hochberg FDR control.",
    },
    commonMistakes: [
      {
        mistake: "Saying 'p = 0.03 means there is a 97% probability our variant works.'",
        correction:
          "State accurately: 'Assuming zero true effect, only 3% of repeated samples would show a difference this extreme or larger.'",
      },
      {
        mistake: "Treating 'p = 0.06' as 'proof of zero effect.'",
        correction:
          "Failure to reject H0 can reflect insufficient statistical power rather than true equivalence; inspect the confidence interval width.",
      },
    ],
    interviewQuestions: [
      {
        question: "Why prefer Welch's t-test over Student's equal-variance t-test by default?",
        answer:
          "Welch's t-test does not assume equal group variances, performs nearly identically when variances are equal, and remains valid when treatment changes spread as well as mean.",
      },
      {
        question: "What is the exact interpretation of a 95% confidence interval?",
        answer:
          "If the sampling and estimation procedure were repeated identically many times, 95% of constructed intervals would capture the true population parameter.",
      },
      {
        question: "When would you choose Benjamini-Hochberg over Bonferroni correction?",
        answer:
          "When testing dozens of candidate features or experiments where tolerating a controlled share of false discoveries (5% FDR) preserves discovery power compared to overly conservative FWER division.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-science/ab-testing-statistical-power",
      "/concepts/data-science/bayesian-inference-priors",
      "/concepts/data-analytics/statistical-inference-hypothesis-testing-experimentation",
    ].slice(0, 2).concat(["/concepts/data-science/causal-inference-confounding"]),
    relatedCourse: {
      title: "Data Science & Statistics Track",
      route: "/learning/data-science",
      description: "Master sampling theory, confidence intervals, hypothesis testing, and nonparametric alternatives.",
    },
    relatedModules: [
      { title: "Hypothesis Testing & Statistical Decision Making", route: "/learning/data-science/hypothesis-testing-statistical-decision-making" },
      { title: "Sampling Theory & Confidence Intervals", route: "/learning/data-science/sampling-theory-estimation-confidence-intervals" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Statistics Questions Out Loud",
      summary: "Explain p-values, confidence intervals, and Type I/II errors crisply in a 2-minute mock session.",
      to: "/interview?topic=machine-learning&role=data-science",
    },
  },
  {
    slug: "time-series-stationarity-arima",
    category: "data-science",
    subcategory: "Forecasting",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "Time Series Stationarity, ACF/PACF & ARIMA",
    metaTitle: "Time Series Stationarity & ARIMA | PrepSpaces",
    description:
      "Analyze time series decomposition, ADF stationarity tests, ACF/PACF lag selection, ARIMA differencing, and walk-forward validation.",
    directAnswer:
      "A stationary time series has constant mean, constant variance, and autocorrelation that depends only on lag rather than wall-clock time. Testing stationarity with Augmented Dickey-Fuller, differencing trends cleanly (d), selecting AR/MA orders via ACF and PACF, and evaluating with expanding-window splits prevents future data leakage.",
    sections: [
      {
        heading: "1. Components, Stationarity & Differencing",
        paragraphs: [
          "Series decompose into trend, seasonality, and residual noise. When mean drifts upward or variance expands with scale, take log transforms for variance stability and first/seasonal differencing (d, D) before fitting ARIMA/SARIMA models.",
        ],
      },
      {
        heading: "2. Preventing Leakage During Cross-Validation",
        paragraphs: [
          "Standard shuffled K-Fold cross-validation leaks future timestamps into training folds. Always evaluate forecasting models using walk-forward / expanding-window origins and inspect residual ACF plots for leftover white noise.",
        ],
      },
    ],
    codeExample: {
      title: "ADF Stationarity Check & TimeSeriesSplit Cross-Validation",
      language: "python",
      code: `from statsmodels.tsa.stattools import adfuller
from sklearn.model_selection import TimeSeriesSplit

stat, pvalue, _, _, crit, _ = adfuller(series.dropna())
print(f"ADF Statistic: {stat:.3f}, p-value: {pvalue:.4f}")

tscv = TimeSeriesSplit(n_splits=4)
for fold, (train_idx, test_idx) in enumerate(tscv.split(series), start=1):
    print(f"Fold {fold}: train={len(train_idx)} -> test={len(test_idx)}")`,
      explanation:
        "Checks unit-root non-stationarity via Augmented Dickey-Fuller (p < 0.05 suggests stationarity) and enforces causal chronological validation.",
    },
    commonMistakes: [
      {
        mistake: "Shuffling time series rows randomly in train_test_split.",
        correction:
          "Always split strictly chronologically and compute rolling lag features inside each window.",
      },
      {
        mistake: "Forecasting MAPE on series containing actual zero values.",
        correction:
          "Use sMAPE, MAE, or RMSE/MASE when denominator targets can reach zero.",
      },
    ],
    interviewQuestions: [
      {
        question: "How do ACF and PACF distinguish AR(p) from MA(q) processes?",
        answer:
          "For an AR(p) process, PACF cuts off sharply after lag p while ACF decays geometrically. For an MA(q) process, ACF cuts off after lag q while PACF tails off.",
      },
      {
        question: "Why does ADF stationarity differ from KPSS testing?",
        answer:
          "ADF tests a null hypothesis of unit-root non-stationarity, while KPSS tests a null of trend/level stationarity; running both catches borderline fractional integration.",
      },
      {
        question: "Why build a seasonal naive baseline before complex ARIMA or deep models?",
        answer:
          "Seasonal naive (`y[t] = y[t - season]`) establishes the minimum benchmark; MASE < 1 proves a model genuinely beats simple persistence.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-science/ab-testing-statistical-power",
      "/concepts/machine-learning/linear-regression",
      "/concepts/machine-learning/data-leakage-pipelines",
    ],
    relatedCourse: {
      title: "Data Science & Statistics Track",
      route: "/learning/data-science",
      description: "Covers time series forecasting, ARIMA/SARIMA, residual diagnostics, and Bayesian structural modeling.",
    },
    relatedModules: [
      { title: "Time Series Analysis & Statistical Forecasting", route: "/learning/data-science/time-series-analysis-statistical-forecasting" },
      { title: "Data Quality & Statistical Preprocessing", route: "/learning/data-science/data-quality-statistical-preprocessing" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice Time Series Concepts with AI",
      summary: "Walk through stationarity tests, leakage defense, and forecast error metrics aloud.",
      to: "/interview?topic=machine-learning&role=data-science",
    },
  },

  // ================= DATA ANALYTICS & BI (5) =================
  {
    slug: "sql-window-functions",
    category: "data-analytics",
    subcategory: "Analytical SQL",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "SQL Window Functions: RANK, LAG & Running Totals",
    metaTitle: "SQL Window Functions & Partitioning | PrepSpaces",
    description:
      "Master SQL ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, OVER (PARTITION BY ORDER BY), and running totals for analytical queries.",
    directAnswer:
      "SQL window functions compute rankings, moving averages, period-over-period comparisons, and cumulative sums across a window of rows defined by OVER (PARTITION BY ... ORDER BY ...) without collapsing rows into one output per group as GROUP BY does.",
    sections: [
      {
        heading: "1. ROW_NUMBER vs RANK vs DENSE_RANK",
        paragraphs: [
          "When two records tie for first place with score 98, ROW_NUMBER assigns 1, 2 arbitrarily (or by tiebreaker), RANK assigns 1, 1 and skips 2 to 3, and DENSE_RANK assigns 1, 1 followed immediately by 2.",
          "Pick DENSE_RANK for 'top N salary levels' and ROW_NUMBER for strict deduplication of latest events per user.",
        ],
      },
      {
        heading: "2. Window Frames: ROWS vs RANGE BETWEEN",
        paragraphs: [
          "By default, `ORDER BY` inside `OVER (...)` uses `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, which groups tied dates together in running sums. Explicitly writing `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` creates deterministic 7-row rolling metrics regardless of duplicate timestamps.",
        ],
      },
    ],
    codeExample: {
      title: "Deduplicating Latest Order & 7-Day Rolling Revenue in PostgreSQL",
      language: "sql",
      code: `WITH ranked_orders AS (
  SELECT
    customer_id,
    order_date,
    revenue,
    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn,
    SUM(revenue) OVER (
      PARTITION BY customer_id
      ORDER BY order_date
      ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS rolling_7_orders_rev
  FROM orders
)
SELECT customer_id, order_date, revenue, rolling_7_orders_rev
FROM ranked_orders
WHERE rn = 1;`,
      explanation:
        "Selects the most recent order per customer while simultaneously preserving a 7-order cumulative revenue window via ROWS framing.",
    },
    commonMistakes: [
      {
        mistake: "Filtering a window function alias directly in the WHERE clause.",
        correction:
          "Because WHERE runs before SELECT/WINDOW in SQL execution order, wrap window calculations inside a CTE or subquery (or use QUALIFY in warehouses like Snowflake/BigQuery).",
      },
      {
        mistake: "Forgetting tie-breakers inside ROW_NUMBER ORDER BY.",
        correction:
          "Add a unique primary key (`ORDER BY updated_at DESC, id DESC`) so results are deterministic across runs.",
      },
    ],
    interviewQuestions: [
      {
        question: "In what logical order does SQL evaluate GROUP BY, HAVING, WHERE, and Window Functions?",
        answer:
          "FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> Window Functions (OVER) -> SELECT -> DISTINCT -> ORDER BY -> LIMIT. Therefore window functions can read aggregates from GROUP BY, not vice versa.",
      },
      {
        question: "How do LEAD and LAG replace costly self-joins?",
        answer:
          "LAG(revenue, 1) OVER (PARTITION BY account_id ORDER BY month) accesses the prior row in a single sorted pass rather than an O(n^2) or self-join scan.",
      },
      {
        question: "What breaks when using RANGE BETWEEN without realizing timestamps repeat?",
        answer:
          "Peers with identical ORDER BY values share the entire peer group in RANGE mode, inflating running totals simultaneously instead of row by row.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-analytics/kpi-trees-cohort-retention",
      "/concepts/data-analytics/star-schema-bi-modeling",
      "/concepts/data-engineering/sql-indexing-window-functions",
    ],
    relatedCourse: {
      title: "Data Analytics Master Course",
      route: "/learning/data-analytics",
      description: "Master business KPIs, SQL joins and window queries, Python EDA, dimensional modeling, DAX, and BI storytelling.",
    },
    relatedModules: [
      { title: "Advanced SQL Analytical Querying", route: "/learning/data-analytics/advanced-sql-analytical-querying" },
      { title: "SQL Joins & Business Data Analysis", route: "/learning/data-analytics/sql-joins-subqueries-business-data-analysis" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Analytical SQL Questions with AI",
      summary: "Explain SQL window execution order, framing, and ranking differences in an AI mock round.",
      to: "/interview?topic=data-engineering&role=data-analytics",
    },
  },
  {
    slug: "kpi-trees-cohort-retention",
    category: "data-analytics",
    subcategory: "Product & Business Metrics",
    difficulty: "Beginner",
    readTime: "7 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "KPI Trees, North Star Metrics & Cohort Retention",
    metaTitle: "KPI Trees & Cohort Retention Metrics | PrepSpaces",
    description:
      "Design North Star metrics, driver KPI decomposition trees, retention cohorts, DAU/MAU stickiness, and vanity-metric guardrails.",
    directAnswer:
      "A KPI tree decomposes a top-level North Star outcome into mutually exclusive additive or multiplicative drivers—such as Revenue = Active Buyers x Purchase Frequency x Average Order Value—while cohort retention tracks each signup group over elapsed periods so growth from acquisition never hides silent user churn.",
    sections: [
      {
        heading: "1. Avoiding Vanity Totals With Normalized Cohort Analysis",
        paragraphs: [
          "Aggregate monthly active users can climb purely from paid acquisition spend even as week-4 retention collapses. Grouping users by acquisition cohort (signup month) against retention week reveals true product stickiness.",
        ],
      },
      {
        heading: "2. Leading Indicators vs Lagging Outcomes",
        paragraphs: [
          "Revenue and annual net dollar retention lag behind behavior changes by weeks. Effective KPI frameworks connect actionable leading indicators (activation rate within 24 hours, Day-7 repeat usage) to lagging revenue drivers cleanly.",
        ],
      },
    ],
    codeExample: {
      title: "SQL Cohort Retention Matrix Query",
      language: "sql",
      code: `WITH user_cohort AS (
  SELECT user_id, DATE_TRUNC('month', MIN(event_date)) AS cohort_month
  FROM user_events
  GROUP BY user_id
),
activity AS (
  SELECT
    uc.cohort_month,
    EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', ue.event_date), uc.cohort_month)) AS month_index,
    COUNT(DISTINCT ue.user_id) AS active_users
  FROM user_events ue
  JOIN user_cohort uc ON ue.user_id = uc.user_id
  GROUP BY 1, 2
)
SELECT
  cohort_month,
  month_index,
  active_users,
  ROUND(100.0 * active_users / MAX(active_users) OVER (PARTITION BY cohort_month), 1) AS retention_pct
FROM activity
ORDER BY cohort_month, month_index;`,
      explanation:
        "Builds a cohort retention table anchored at month 0 size per signup cohort so acquisition spikes do not skew retention trends.",
    },
    commonMistakes: [
      {
        mistake: "Using cumulative total signups on executive dashboards.",
        correction:
          "Replace monotonic cumulative counts with net active retention cohorts, churn rates, and conversion velocity.",
      },
      {
        mistake: "Optimizing a metric without a counter-metric guardrail.",
        correction:
          "Pair click-through targets with bounce rate, support ticket rate, or customer lifetime margin.",
      },
    ],
    interviewQuestions: [
      {
        question: "How would you diagnose a sudden 8% drop in weekly active users?",
        answer:
          "First verify logging/pipeline completeness, then slice along the KPI tree (new user activation vs existing user retention) and segment by platform, app version, geography, and acquisition channel.",
      },
      {
        question: "Why is DAU/MAU misleading for products bought only once a year (like tax or travel booking)?",
        answer:
          "Natural usage cadence differs by product; measure retention over the true natural repurchase cycle (e.g., annual or quarterly cohorts) instead of forcing daily frequency.",
      },
      {
        question: "What distinguishes a North Star metric from a vanity metric?",
        answer:
          "A strong North Star captures delivered user value and predicts sustainable business growth simultaneously, whereas vanity metrics (page views, cumulative signups) rise without reflecting retained value.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-analytics/sql-window-functions",
      "/concepts/data-science/ab-testing-statistical-power",
      "/concepts/data-analytics/exploratory-data-analysis-pandas",
    ],
    relatedCourse: {
      title: "Data Analytics Master Course",
      route: "/learning/data-analytics",
      description: "Covers business problem framing, KPI trees, stakeholder storytelling, and analytics engineering.",
    },
    relatedModules: [
      { title: "Business Problem Solving & KPI Frameworks", route: "/learning/data-analytics/business-problem-solving-kpi-frameworks" },
      { title: "Industry-Specific & Functional Analytics", route: "/learning/data-analytics/industry-specific-business-functional-analytics" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Product & KPI Case Questions",
      summary: "Walk through root-cause metric drops and cohort trade-offs with instant AI rubric feedback.",
      to: "/interview?topic=data-engineering&role=data-analytics",
    },
  },
  {
    slug: "dax-evaluation-context",
    category: "data-analytics",
    subcategory: "Power BI & DAX",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "DAX Evaluation Context: Row vs Filter Context & CALCULATE",
    metaTitle: "DAX Row vs Filter Context & CALCULATE | PrepSpaces",
    description:
      "Master Power BI DAX row context, filter context, context transition, CALCULATE, ALL/ALLEXCEPT, and measures vs calculated columns.",
    directAnswer:
      "Every DAX expression evaluates inside row context (knowing the current row inside iterators like SUMX or calculated columns) and filter context (active slicers, visual axes, and relationships). CALCULATE is the only function that creates a new filter context and triggers context transition from row context.",
    sections: [
      {
        heading: "1. Measures vs Calculated Columns",
        paragraphs: [
          "Calculated columns compute at refresh time row by row, consume RAM inside the VertiPaq columnar model, and stay static across slicers. Measures calculate dynamically at query time strictly over the filtered subset.",
          "Prefer measures for sums, margins, and ratios; reserve calculated columns strictly for slicing dimensions and grouping buckets.",
        ],
      },
      {
        heading: "2. Context Transition Inside CALCULATE & ALL",
        paragraphs: [
          "Calling `SUM(Sales[Amount])` inside a calculated column without `CALCULATE` aggregates the entire unfiltered table because row context alone does not filter! Wrapping it in `CALCULATE` converts active row values into equivalent column filters.",
        ],
      },
    ],
    codeExample: {
      title: "Share of Category Revenue Measure in DAX",
      language: "sql",
      code: `% Share of All Products =
VAR TotalSales = SUM(Sales[Revenue])
VAR AllProductsSales =
    CALCULATE(
        SUM(Sales[Revenue]),
        ALL(DimProduct)
    )
RETURN
DIVIDE(TotalSales, AllProductsSales, 0)`,
      explanation:
        "Uses ALL(DimProduct) inside CALCULATE to remove product-level filter context cleanly while keeping active date or region filters intact, safely dividing with DIVIDE().",
    },
    commonMistakes: [
      {
        mistake: "Nesting FILTER(Sales, ...) over entire multi-million-row fact tables inside CALCULATE.",
        correction:
          "Filter small dimension columns or use boolean predicates (`CALCULATE(..., DimDate[Year] = 2026)`) so VertiPaq scans columns instead of materializing huge tables.",
      },
      {
        mistake: "Using `/` directly instead of `DIVIDE(num, den, 0)`.",
        correction:
          "`DIVIDE` handles zero/blank denominators gracefully without breaking visuals with Infinity/NaN.",
      },
    ],
    interviewQuestions: [
      {
        question: "Why does SUMX work line-by-line where SUM fails on row arithmetic?",
        answer:
          "SUM only takes a single physical column. Iterator functions like SUMX(Sales, Sales[Qty] * Sales[Price]) establish a row context over each record before summing results without persisting an extra column in RAM.",
      },
      {
        question: "What is the difference between ALL and REMOVEFILTERS in modern DAX?",
        answer:
          "Inside CALCULATE, REMOVEFILTERS clearly signals intent solely to clear filters without returning a table, whereas ALL can also operate as a table function.",
      },
      {
        question: "Why do `CALCULATE(SUM(Sales[Revenue]))` and a direct measure reference behave similarly in iterators?",
        answer:
          "Every measure reference has an implicit `CALCULATE` wrapper around it, which automatically activates context transition whenever evaluated inside row context.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-analytics/star-schema-bi-modeling",
      "/concepts/data-analytics/sql-window-functions",
      "/concepts/data-analytics/kpi-trees-cohort-retention",
    ],
    relatedCourse: {
      title: "Data Analytics Master Course",
      route: "/learning/data-analytics",
      description: "Covers Power Query transforms, VertiPaq star modeling, core DAX context rules, and time intelligence.",
    },
    relatedModules: [
      { title: "DAX Fundamentals & Business Calculations", route: "/learning/data-analytics/dax-fundamentals-business-calculations" },
      { title: "Advanced DAX & Time Intelligence", route: "/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" },
    ],
    relatedGuides: ["/guides/ai-interview-preparation-guide"],
    practiceAction: {
      label: "Practice Power BI & DAX Interview Questions",
      summary: "Explain row context, filter context, and CALCULATE clearly to get rubric feedback.",
      to: "/interview?topic=data-engineering&role=data-analytics",
    },
  },
  {
    slug: "star-schema-bi-modeling",
    category: "data-analytics",
    subcategory: "Data Modeling",
    difficulty: "Intermediate",
    readTime: "7 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "Star Schema, Fact/Dimension Tables & BI Relationships",
    metaTitle: "Star Schema & BI Data Modeling | PrepSpaces",
    description:
      "Design clean BI star schemas with fact and dimension tables, surrogate keys, slowly changing dimensions, and bidirectional filter guards.",
    directAnswer:
      "A star schema separates high-volume numeric transaction tables (facts) at the center from descriptive lookup tables (dimensions) joined via one-to-many single-direction relationships. In columnar BI engines and cloud warehouses, star schemas simplify DAX, shrink memory cardinality, and eliminate ambiguous join paths.",
    sections: [
      {
        heading: "1. Fact Grain vs Dimension Attributes",
        paragraphs: [
          "Every fact table requires an explicit grain statement—for example, 'one row per scanned order line item'. Dimension tables hold textual attributes (Customer Region, Product Category, Fiscal Quarter) kept wide and denormalized compared to multi-hop normalized snowflakes.",
        ],
      },
      {
        heading: "2. Why Bidirectional Filters Need Caution",
        paragraphs: [
          "Enabling both-way cross-filtering across multiple fact tables can introduce ambiguous relationship paths or inflate scan times. Keep dimension-to-fact filters single-direction (`1 -> *`) and use `CROSSFILTER` inside specific DAX measures only when required.",
        ],
      },
    ],
    codeExample: {
      title: "Analytical Star Schema Query Joining FactSales to Two Dimensions",
      language: "sql",
      code: `SELECT
  d.fiscal_quarter,
  p.category_name,
  SUM(f.net_revenue) AS quarterly_revenue,
  SUM(f.units_sold) AS total_units
FROM fact_sales f
JOIN dim_date d ON f.date_key = d.date_key
JOIN dim_product p ON f.product_key = p.product_key
WHERE d.fiscal_year = 2026
GROUP BY d.fiscal_quarter, p.category_name
ORDER BY d.fiscal_quarter, quarterly_revenue DESC;`,
      explanation:
        "Aggregates numeric metrics from the narrow fact table grouped strictly by clean single-hop attributes from dimension tables.",
    },
    commonMistakes: [
      {
        mistake: "Loading one giant flattened CSV into Power BI or Tableau without splitting dimensions.",
        correction:
          "Splitting repeating descriptive strings into separate dimension tables compresses dictionary size and avoids duplicate multi-fact fan-out.",
      },
      {
        mistake: "Joining two large fact tables directly together.",
        correction:
          "Connect shared conformed dimensions (`DimDate`, `DimCustomer`) to each fact table cleanly instead of fact-to-fact joins.",
      },
    ],
    interviewQuestions: [
      {
        question: "Why do BI engines prefer star schemas over normalized 3NF OLTP schemas or flat wide tables?",
        answer:
          "Normalized 3NF chains hurt query latency via many joins, while wide single-table exports cause fan-out errors across multiple grains and bloat string cardinality. Star schemas balance storage compression with single-hop clarity.",
      },
      {
        question: "What is a conformed dimension?",
        answer:
          "A shared dimension table (such as DimDate or DimGeography) used consistently across multiple fact tables (e.g., FactSales and FactReturns) so dashboards slice both metrics together.",
      },
      {
        question: "How does a Type 2 Slowly Changing Dimension (SCD2) preserve historical truth?",
        answer:
          "SCD2 keeps historical attribute versions using valid_from, valid_to, and is_current rows plus surrogate keys, ensuring past sales stay linked to the territory valid when ordered.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-analytics/dax-evaluation-context",
      "/concepts/data-analytics/sql-window-functions",
      "/concepts/data-engineering/star-schema-dimensional-modeling",
    ],
    relatedCourse: {
      title: "Data Analytics Master Course",
      route: "/learning/data-analytics",
      description: "Teaches dimensional modeling, Power BI relationships, semantic layer governance, and warehouse BI architecture.",
    },
    relatedModules: [
      { title: "Dimensional Modeling & Analytical Data Design", route: "/learning/data-analytics/dimensional-modeling-analytical-data-design" },
      { title: "Power BI Data Modeling & Relationships", route: "/learning/data-analytics/power-bi-data-modeling-relationships" },
    ],
    relatedGuides: ["/guides/software-engineering-interview-guide"],
    practiceAction: {
      label: "Practice BI Data Modeling with AI",
      summary: "Explain fact grains, SCD2, and star vs snowflake trade-offs in a mock interview.",
      to: "/interview?topic=data-engineering&role=data-analytics",
    },
  },
  {
    slug: "exploratory-data-analysis-pandas",
    category: "data-analytics",
    subcategory: "Python EDA",
    difficulty: "Beginner",
    readTime: "7 min read",
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    title: "Exploratory Data Analysis (EDA): Profiling, Skew & Outliers",
    metaTitle: "Exploratory Data Analysis & Pandas | PrepSpaces",
    description:
      "Perform structured EDA in Python Pandas: outlier IQRs, missingness patterns, skew transforms, group-by profiling, and spurious trend checks.",
    directAnswer:
      "Exploratory Data Analysis systematically profiles distributions, missingness mechanisms, duplicate keys, skew, and subgroup relationships before fitting models or publishing charts. Using medians alongside means, interquartile ranges for outliers, and segmented checks guards against skewed executive averages and dirty upstream joins.",
    sections: [
      {
        heading: "1. Mean vs Median &Skewness Diagnostics",
        paragraphs: [
          "Order values, latency, and salaries are right-skewed: a handful of enterprise whales pull the arithmetic mean far above a typical customer experience. Comparing the 50th percentile (median), P90, and P99 alongside boxplots or IQR bounds gives honest central tendency.",
        ],
      },
      {
        heading: "2. Diagnosing Missingness: MCAR, MAR & MNAR",
        paragraphs: [
          "Imputing missing numbers blindly without asking why values are blank corrupts analysis. Always verify whether missingness correlates with region, mobile OS, or churn status (Missing At Random vs Missing Not At Random).",
        ],
      },
    ],
    codeExample: {
      title: "Robust Distribution & IQR Outlier Audit in Pandas",
      language: "python",
      code: `import pandas as pd

summary = df.groupby("segment")["order_value"].agg(
    count="count",
    nulls=lambda s: s.isna().sum(),
    median="median",
    mean="mean",
    p95=lambda s: s.quantile(0.95),
)

q1, q3 = df["order_value"].quantile([0.25, 0.75])
iqr = q3 - q1
outlier_mask = (df["order_value"] < q1 - 1.5 * iqr) | (df["order_value"] > q3 + 1.5 * iqr)
print(summary)
print("IQR outlier rows:", int(outlier_mask.sum()))`,
      explanation:
        "Audits count, nulls, median vs mean skew, and 95th percentile per segment alongside non-parametric Tukey IQR outlier bounds.",
    },
    commonMistakes: [
      {
        mistake: "Deleting outlier rows automatically without verifying if they are real high-value orders.",
        correction:
          "Verify whether extreme points represent sensor bugs, test accounts, or genuine whale accounts; winsorize or segment rather than silently deleting.",
      },
      {
        mistake: "Averaging already-aggregated percentages across unequal group sizes.",
        correction:
          "Recompute weighted ratios from raw numerators and denominators (`SUM(num) / SUM(den)`).",
      },
    ],
    interviewQuestions: [
      {
        question: "Why can Pearson correlation miss a strong relationship between two variables?",
        answer:
          "Pearson r only captures linear associations and is sensitive to single outliers. Visualizing scatter plots or computing Spearman rank correlation catches monotonic curves and non-linear relationships.",
      },
      {
        question: "When is median strictly safer than mean in analytics reporting?",
        answer:
          "Whenever distributions are heavily skewed or bounded at zero—such as page load times, household income, or support resolution durations.",
      },
      {
        question: "How do you spot an accidental many-to-many join duplication during EDA?",
        answer:
          "Compare total row count and primary-key `nunique()` before and after joins, and verify key sums match raw staging totals.",
      },
    ],
    relatedConcepts: [
      "/concepts/data-analytics/kpi-trees-cohort-retention",
      "/concepts/data-analytics/sql-window-functions",
      "/concepts/data-science/p-values-confidence-intervals",
    ],
    relatedCourse: {
      title: "Data Analytics Master Course",
      route: "/learning/data-analytics",
      description: "Covers Pandas data wrangling, visualization grammar, statistical diagnostics, and stakeholder dashboards.",
    },
    relatedModules: [
      { title: "Exploratory Data Analysis & Visualization in Python", route: "/learning/data-analytics/exploratory-data-analysis-data-visualization-python" },
      { title: "NumPy & Pandas Data Manipulation", route: "/learning/data-analytics/numpy-pandas-data-manipulation" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Python EDA Questions with AI",
      summary: "Explain missingness, outlier checks, and skewed metrics crisply with AI feedback.",
      to: "/interview?topic=data-engineering&role=data-analytics",
    },
  },
];
