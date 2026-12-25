import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Layers,
  ListChecks,
  TrendingUp,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsIntroSections from "./DataAnalyticsIntroSections";

const LIFECYCLE_STAGES = [
  {
    id: "define",
    title: "1. Business Problem Definition",
    summary: "Convert a broad concern into a specific, measurable business question with clear scope and users.",
    details: [
      "Define the business objective, affected area, time period, primary users, and desired outcome.",
      "Example: 'Why did monthly revenue decrease by 15% compared with last month, and which factors contributed most?'",
      "Identify the decision the analysis is expected to support before collecting data.",
    ],
  },
  {
    id: "collect",
    title: "2. Data Collection & Preparation",
    summary: "Gather relevant internal/external data and clean duplicates, missing values, and inconsistencies.",
    details: [
      "Combine internal sources (sales, CRM, website analytics, inventory, support) with external benchmarks.",
      "Resolve duplicate records, standardize formats, validate values, and document all transformations.",
      "Never replace missing values with zero or delete records without understanding business context.",
    ],
  },
  {
    id: "analyze",
    title: "3. Exploration, Analysis & Insight",
    summary: "Compare segments, examine trends, and connect analytical findings to business meaning.",
    details: [
      "Summarize values, compare groups/periods, investigate anomalies, and evaluate relationships.",
      "Turn raw findings ('Sales increased 20%') into insights explaining drivers and profitability impact.",
      "Remember: correlation between two metrics does not automatically prove causation.",
    ],
  },
  {
    id: "decide",
    title: "4. Communication, Decision & Monitoring",
    summary: "Present evidence-based recommendations to stakeholders and track post-decision outcomes.",
    details: [
      "Structure reports with objective, period, KPIs, comparisons, findings, recommendations, and limitations.",
      "Analysts provide evidence; business decision-makers weigh cost, feasibility, and priorities.",
      "Monitor outcomes after implementation to verify whether the action achieved its objective.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "lab1", label: "Task 1: Define the primary business problem and identify participating departments" },
  { id: "lab2", label: "Task 2A: Calculate Overall Conversion Rate (Month 1: 3.00%, Month 2: 2.20%)" },
  { id: "lab3", label: "Task 2B & 2C: Calculate Revenue (₹60,00,000 → ₹55,46,100) and Growth (-7.57%)" },
  { id: "lab4", label: "Task 2D: Calculate Paid Advertising ROAS (4.0x → 2.52x)" },
  { id: "lab5", label: "Task 3 & 4: Compute channel conversion rates (Paid 2.50%→1.50%, Organic 4.00%→3.80%, Email 2.40%→1.35%)" },
  { id: "lab6", label: "Task 5 & 6: Draft prioritized recommendations and executive summary with limitations" },
];

const LAB_FORMULAS_SNIPPET = `Overall Conversion Rate = (Orders / Sessions) × 100
  Month 1: (3,000 / 100,000) × 100 = 3.00%
  Month 2: (2,641 / 120,000) × 100 ≈ 2.20%

Revenue = Orders × Average Order Value (AOV)
  Month 1: 3,000 × ₹2,000 = ₹60,00,000
  Month 2: 2,641 × ₹2,100 = ₹55,46,100

Revenue Growth = ((55,46,100 - 60,00,000) / 60,00,000) × 100 ≈ -7.57%

Paid Advertising ROAS = (Paid Orders × AOV) / Paid Ad Spend
  Month 1: (1,000 × 2,000) / 5,00,000 = 4.00x
  Month 2: (900 × 2,100) / 7,50,000   = 2.52x`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary objective of Data Analytics?",
    options: [
      "Store large amounts of data",
      "Discover insights and support decisions",
      "Design computer hardware",
      "Replace all business managers",
    ],
    correctIndex: 1,
    explanation:
      "Data Analytics is the systematic process of examining data to discover useful insights, answer business questions, and support evidence-based decision-making.",
  },
  {
    id: 2,
    question: "Which discipline primarily builds and maintains data pipelines?",
    options: [
      "Business Intelligence",
      "Data Analytics",
      "Data Engineering",
      "Business Analysis",
    ],
    correctIndex: 2,
    explanation:
      "Data Engineering designs and maintains the infrastructure, pipelines, and data platforms that collect, move, store, and prepare reliable data.",
  },
  {
    id: 3,
    question: "Which type of analytics answers 'What happened?'",
    options: ["Predictive", "Prescriptive", "Diagnostic", "Descriptive"],
    correctIndex: 3,
    explanation:
      "Descriptive Analytics examines historical data to summarize and communicate past and current performance ('What happened?').",
  },
  {
    id: 4,
    question: "Which type of analytics investigates why revenue declined?",
    options: [
      "Diagnostic",
      "Descriptive",
      "Prescriptive",
      "Data Engineering",
    ],
    correctIndex: 0,
    explanation:
      "Diagnostic Analytics investigates the reasons, segments, relationships, and root causes behind observed results ('Why did it happen?').",
  },
  {
    id: 5,
    question: "Which analytics category estimates future demand?",
    options: ["Descriptive", "Predictive", "Diagnostic", "Reporting"],
    correctIndex: 1,
    explanation:
      "Predictive Analytics uses historical information, statistical techniques, and models to estimate future outcomes ('What might happen next?').",
  },
  {
    id: 6,
    question: "Which stage generally comes first in an analytics lifecycle?",
    options: [
      "Build a dashboard",
      "Make a recommendation",
      "Define the business problem",
      "Train a predictive model",
    ],
    correctIndex: 2,
    explanation:
      "Every structured analytics project begins with Business Problem Definition so the team knows what question and decision the analysis must support.",
  },
  {
    id: 7,
    question: "What is a KPI?",
    options: [
      "Any number collected by a company",
      "An important measurement used to track progress toward an objective",
      "A database table",
      "A programming language",
    ],
    correctIndex: 1,
    explanation:
      "A Key Performance Indicator (KPI) is a measurement specifically selected to evaluate progress toward an important organizational objective.",
  },
  {
    id: 8,
    question: "What does a BI Analyst commonly produce?",
    options: [
      "Operating systems",
      "Business dashboards and performance reports",
      "Computer processors",
      "Network cables",
    ],
    correctIndex: 1,
    explanation:
      "BI Analysts design and maintain interactive dashboards, scheduled reports, and consistent KPI monitoring solutions for decision-makers.",
  },
  {
    id: 9,
    question: "Website traffic increased by 20%, but orders decreased. What should an analyst investigate?",
    options: [
      "Only the website colour",
      "Only employee salaries",
      "Conversion rates and traffic sources",
      "Nothing, because traffic increased",
    ],
    correctIndex: 2,
    explanation:
      "When traffic rises while orders fall, the analyst should segment conversion rates by traffic source/channel, check targeting quality, and inspect checkout or stock issues.",
  },
  {
    id: 10,
    question: "Does a correlation between two metrics prove causation?",
    options: [
      "Always",
      "Only in dashboards",
      "No",
      "Only when revenue is involved",
    ],
    correctIndex: 2,
    explanation:
      "Correlation means two metrics move together, which does not by itself prove that one caused the other.",
  },
];

export default function DataAnalyticsIntro() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("lifecycle");
  const [selectedStage, setSelectedStage] = useState("define");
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
  const activeStage = LIFECYCLE_STAGES.find((s) => s.id === selectedStage) || LIFECYCLE_STAGES[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="intro-data-analytics-bi" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M1 &middot; Phase 1 — Foundation
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DATA ANALYTICS &middot; BUSINESS INTELLIGENCE &middot; KPIS &middot; LIFECYCLE &middot; LAB
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M1 &mdash; Introduction to Data Analytics &amp; Business Intelligence
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Beginner to Intermediate &middot; University-level curriculum. Learn how organizations transform raw business data into meaningful insights, KPIs, and evidence-based decisions across the 8-stage Business Analytics Lifecycle.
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
          <DataAnalyticsIntroSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("lifecycle")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lifecycle"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Business Analytics Lifecycle
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. DA M1 Practical Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. KPI &amp; Lab Calculations
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "lifecycle" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Business Analytics Lifecycle Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {LIFECYCLE_STAGES.map((stage) => (
                    <button
                      key={stage.id}
                      onClick={() => setSelectedStage(stage.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedStage === stage.id
                          ? "border-[#FF6B2C] bg-orange-50/70 shadow-xs"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">{stage.title}</div>
                      <div className="text-xs text-[#555555] mt-1">{stage.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activeStage.title} &mdash; Key Mechanics
                  </div>
                  <ul className="space-y-2">
                    {activeStage.details.map((item, idx) => (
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
                      DA M1 Lab &mdash; Business Performance Investigation
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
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
                  <TrendingUp className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    DA M1 Lab &mdash; Business Metrics &amp; Calculations Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{LAB_FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M1 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to Learning Tracks</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/business-problem-solving-kpi-frameworks")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M2 — Business Problem Solving &amp; KPIs</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
