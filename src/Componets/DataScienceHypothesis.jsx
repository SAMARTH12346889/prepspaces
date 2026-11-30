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
import DataScienceHypothesisSections from "./DataScienceHypothesisSections";

const HYPOTHESIS_PILLARS = [
  {
    id: "hyp_pvalues",
    title: "1. Hypotheses, P-Values & Errors",
    summary: "H₀ vs H₁, one/two-tailed tests, Type I (α), Type II (β), and statistical power (1 − β).",
    details: [
      "Choose test direction (one-tailed vs two-tailed) BEFORE inspecting the data; switching post-hoc inflates Type I error.",
      "P-value = P(statistic at least as extreme as observed | H₀ true). It is NOT P(H₀ true) and does NOT measure effect size.",
      "Fail to reject H₀ ≠ accepting H₀ as true (could be low power, small n, or noisy data).",
    ],
  },
  {
    id: "parametric_tests",
    title: "2. Z-Tests, T-Tests, ANOVA & Chi-Square",
    summary: "Select the right test for means, proportions, paired designs, 3+ groups, and frequencies.",
    details: [
      "Unknown σ: one-sample t-test; 2 independent groups: Welch's t-test (equal_var=False) as default; before-after: paired t-test.",
      "One-way ANOVA tests H₀: μ₁ = μ₂ = ... = μ_k via F = MS_between / MS_within; follow significant ANOVA with post hoc tests.",
      "Chi-square goodness-of-fit χ² = Σ(O − E)² / E tests 1 categorical variable against expected proportions.",
    ],
  },
  {
    id: "multiple_practical",
    title: "3. Multiple Testing & Practical Impact",
    summary: "Bonferroni/Holm (FWER), Benjamini–Hochberg (FDR), Cohen's d, and practical significance.",
    details: [
      "20 independent true nulls at α = 0.05 yield ~64.2% chance of ≥1 false positive: 1 − (1 − 0.05)²⁰.",
      "Bonferroni (α/m) and Holm control FWER; Benjamini–Hochberg (p_(i) ≤ iq/m) controls False Discovery Rate (FDR).",
      "Large samples make tiny effects statistically significant; evaluate Cohen's d, CIs, and minimum practically important effect.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "ds08_lab1", label: "Lab 1: One-sample t-test (stats.ttest_1samp) against reference mean 500" },
  { id: "ds08_lab2", label: "Lab 2: Welch's independent two-sample t-test (equal_var=False)" },
  { id: "ds08_lab3", label: "Lab 3: Paired-sample t-test (stats.ttest_rel) on before/after training scores" },
  { id: "ds08_lab4", label: "Lab 4: Two-proportion z-test on 100/1000 vs 130/1000 conversions (p ≈ 0.061)" },
  { id: "ds08_lab56", label: "Labs 5 & 6: One-way ANOVA (f_oneway) & Chi-square Goodness-of-Fit (chisquare)" },
  { id: "ds08_lab7p", label: "Lab 7 & Project: Compare Bonferroni vs Benjamini–Hochberg & build Enterprise Experimentation system" },
];

const FORMULAS_SNIPPET = `Errors, Power & Effect Size:
  Type I = α   |   Type II = β   |   Power = 1 − β
  Cohen's d    = (X̄1 − X̄2) / s_p   [0.2 small, 0.5 medium, 0.8 large]

Parametric Test Statistics:
  One-sample z : z = (x̄ − μ0) / (σ / √n)
  One-sample t : t = (x̄ − μ0) / (s / √n)             [df = n − 1]
  Welch t-test : t = (x̄1 − x̄2) / √(s1²/n1 + s2²/n2)
  Paired t     : t = d̄ / (s_d / √n)                  [df = n − 1]
  Two-prop z   : z = (p̂1 − p̂2) / √(p̂(1−p̂)(1/n1 + 1/n2))
  ANOVA F      : F = MS_between / MS_within
  Chi2 GoF     : χ² = Σ (O_i − E_i)² / E_i           [df = k − 1 − m]

Multiple Testing & Sample Size:
  FWER (m indep): 1 − (1 − α)^m
  Bonferroni   : α_adj = α / m
  Benjamini-H  : p_(i) ≤ (i / m) · q
  2-group n    : n = 2σ²(z_(α/2) + z_(1−β))² / δ²`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Why must the direction of a one-tailed hypothesis test be chosen BEFORE looking at the data?",
    options: [
      "To make the sample size larger",
      "Because switching from two-tailed to one-tailed after seeing the data inflates the Type I error rate",
      "Because SciPy only supports one-tailed tests",
      "To guarantee statistical significance",
    ],
    correctIndex: 1,
    explanation:
      "Choosing a one-tailed direction after inspecting the observed difference effectively doubles the false-positive risk.",
  },
  {
    id: 2,
    question: "If a hypothesis test produces p = 0.03 at α = 0.05, what does p = 0.03 mean?",
    options: [
      "There is a 3% probability that the null hypothesis is true",
      "There is a 97% probability that the alternative hypothesis is true",
      "Assuming H₀ and test assumptions hold, there is a 3% probability of observing a statistic at least this extreme",
      "The effect size is 3%",
    ],
    correctIndex: 2,
    explanation:
      "A p-value is computed assuming H₀ is true; it is P(data at least this extreme | H₀), not P(H₀ is true).",
  },
  {
    id: 3,
    question: "What is a Type I error?",
    options: [
      "Failing to reject a false null hypothesis (false negative)",
      "Rejecting a true null hypothesis (false positive)",
      "Using a paired t-test on paired data",
      "Having a sample size larger than 1,000",
    ],
    correctIndex: 1,
    explanation:
      "A Type I error (probability α) occurs when we reject H₀ even though H₀ is actually true.",
  },
  {
    id: 4,
    question: "If a study has Type II error probability β = 0.20 for a specified effect size, what is its statistical power?",
    options: ["0.20 (20%)", "0.50 (50%)", "0.80 (80%)", "0.95 (95%)"],
    correctIndex: 2,
    explanation: "Statistical power = 1 − β = 1 − 0.20 = 0.80 (80%).",
  },
  {
    id: 5,
    question: "When comparing two independent group means without assuming equal population variances, which test is a sensible default?",
    options: [
      "Paired t-test",
      "Welch's independent t-test",
      "Chi-square goodness-of-fit test",
      "One-sample z-test",
    ],
    correctIndex: 1,
    explanation:
      "Welch's t-test compares two independent means without requiring equal population variances.",
  },
  {
    id: 6,
    question: "In a classical paired t-test, what does the normality assumption apply to?",
    options: [
      "Only the before-measurements",
      "Only the after-measurements",
      "The distribution of paired differences D_i = X_after − X_before",
      "It requires equal sample sizes from unrelated groups",
    ],
    correctIndex: 2,
    explanation:
      "The paired t-test analyses within-pair differences D_i, so normality applies to those differences.",
  },
  {
    id: 7,
    question: "If a one-way ANOVA across 3 campaigns yields p < 0.05, what can we conclude immediately?",
    options: [
      "All three campaigns have different population means from each other",
      "At least one campaign's population mean differs; post hoc tests are needed to find which pairs differ",
      "Campaign C is definitely best",
      "The variances are unequal",
    ],
    correctIndex: 1,
    explanation:
      "ANOVA is an omnibus test: significance means at least one group mean differs, requiring post hoc comparisons (e.g., Tukey HSD) to locate specific pairs.",
  },
  {
    id: 8,
    question: "If 20 independent true null hypotheses are each tested at α = 0.05 without correction, approximately what is the probability of at least one false positive?",
    options: ["5%", "20%", "64.2%", "95%"],
    correctIndex: 2,
    explanation: "1 − (1 − 0.05)^20 = 1 − 0.95^20 ≈ 0.642 (64.2%).",
  },
  {
    id: 9,
    question: "Under Bonferroni correction for m = 10 tests at overall α = 0.05, what is the adjusted significance threshold per test?",
    options: ["0.05", "0.01", "0.005", "0.0005"],
    correctIndex: 2,
    explanation: "α_adjusted = α / m = 0.05 / 10 = 0.005.",
  },
  {
    id: 10,
    question: "Which multiple-testing procedure controls the False Discovery Rate (FDR) rather than Family-Wise Error Rate (FWER)?",
    options: [
      "Bonferroni correction",
      "Holm step-down procedure",
      "Benjamini–Hochberg procedure",
      "Welch's approximation",
    ],
    correctIndex: 2,
    explanation:
      "Benjamini–Hochberg controls the expected proportion of false discoveries among rejected hypotheses (FDR).",
  },
  {
    id: 11,
    question: "An experiment with n = 1,000,000 per group finds a 0.10 percentage-point conversion lift with p = 0.001. What should the business do?",
    options: [
      "Implement immediately because p < 0.05",
      "Evaluate practical significance (effect size, revenue vs engineering/operational cost) before deciding",
      "Re-run with n = 10 to check",
      "Conclude Cohen's d is large",
    ],
    correctIndex: 1,
    explanation:
      "Huge samples can make tiny, commercially negligible effects statistically significant; practical significance and ROI must be evaluated.",
  },
  {
    id: 12,
    question: "In a chi-square goodness-of-fit test across 4 categories with no estimated parameters, what are the degrees of freedom?",
    options: ["4", "3", "2", "1"],
    correctIndex: 1,
    explanation: "df = k − 1 = 4 − 1 = 3.",
  },
];

export default function DataScienceHypothesis() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("hyp_pvalues");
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
    HYPOTHESIS_PILLARS.find((p) => p.id === selectedPillar) || HYPOTHESIS_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="hypothesis-testing-statistical-decision-making" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS08 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              HYPOTHESIS TESTING &middot; P-VALUES &middot; POWER &middot; ANOVA &middot; MULTIPLE TESTING
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS08 &mdash; Hypothesis Testing &amp; Statistical Decision-Making
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Advanced &middot; Phase 1 — Statistical Data Analysis. Formulate hypotheses, evaluate p-values and statistical power, run z-tests, t-tests, ANOVA, and chi-square tests, apply multiple-testing corrections, and distinguish statistical from practical significance.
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
          <DataScienceHypothesisSections />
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
                1. Hypothesis &amp; Decision Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. SciPy Labs &amp; Project Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. DS08 Formula Summary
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

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Hypothesis Testing &amp; Statistical Decision-Making Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {HYPOTHESIS_PILLARS.map((pillar) => (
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
                      DS08 SciPy Labs &amp; Enterprise Experimentation Project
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
                    DS08 &mdash; Hypothesis Testing Formula Summary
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
                      DS08 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-science/sampling-theory-estimation-confidence-intervals")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DS07 — Sampling Theory, Estimation &amp; Confidence Intervals</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/experimental-design-ab-testing")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS09 — Experimental Design &amp; A/B Testing</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
