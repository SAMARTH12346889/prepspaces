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
import DataAnalyticsMetricsKpisSections from "./DataAnalyticsMetricsKpisSections";

const KPI_FRAMEWORK_PILLARS = [
  {
    id: "problem",
    title: "1. Problem & Brief",
    summary: "Convert vague business requests into 5-level analytical questions and a formal analytical brief.",
    details: [
      "Move from symptom → business problem → decision → analytical questions → measurements.",
      "Decompose high-level metrics (Revenue ≈ Sessions × Conversion Rate × AOV) before collecting data.",
      "Reconcile conflicting stakeholder goals (CEO, CFO, Marketing, Product, Operations) into agreed guardrails.",
    ],
  },
  {
    id: "smart-okr",
    title: "2. SMART & OKRs",
    summary: "Align teams around measurable Key Results and initiatives rather than unmeasured activities.",
    details: [
      "SMART: Specific, Measurable, Achievable, Relevant, Time-bound (e.g. 90-day repeat rate 22% → 28% by Q2).",
      "OKRs: Separate Objectives (outcomes), Key Results (measurable targets), and Initiatives (projects).",
      "Pair growth targets with profitability guardrails like contribution margin.",
    ],
  },
  {
    id: "dictionary",
    title: "3. KPI Dictionary & Grain",
    summary: "Standardize numerator, denominator, time window, grain, owner, targets, and thresholds.",
    details: [
      "Eliminate conflicting numbers across teams by documenting exact formulas and exclusions.",
      "Verify data grain (order-level vs. line-item vs. session-level) before aggregating.",
      "Distinguish Targets (desired goals) from Warning/Critical Thresholds and Benchmarks.",
    ],
  },
  {
    id: "nsm-bsc",
    title: "4. North Star & Scorecard",
    summary: "Balance one central customer-value metric with Financial, Customer, Internal & Learning perspectives.",
    details: [
      "North Star Metric (e.g., Monthly Active Purchasing Customers) aligns teams around delivered customer value.",
      "Guardrail metrics (contribution margin, return rate, complaints) prevent local optimization.",
      "Balanced Scorecard links Learning & Growth → Internal Processes → Customer → Financial outcomes.",
    ],
  },
];

const SHOPSHERE_LAB_TASKS = [
  { id: "t1", label: "Task 1 & 2: Business Problem Statement & Stakeholder Requirement Matrix" },
  { id: "t2", label: "Task 3: Three SMART Objectives, OKRs & Supporting Initiatives" },
  { id: "t3", label: "Task 4: Calculate all 10 ShopSphere KPIs (Month 1 vs Month 2 & percentage points)" },
  { id: "t4", label: "Task 5: Complete 15-Metric KPI Dictionary (Formula, Grain, Owner, Target, Thresholds)" },
  { id: "t5", label: "Task 6 & 7: Revenue, Retention & Operations KPI Trees + Targets/Benchmarks" },
  { id: "t6", label: "Task 8–10: North Star Metric, Balanced Scorecard & CEO Executive Report" },
];

const SHOPSHERE_FORMULAS_SNIPPET = `ShopSphere Month 1 → Month 2 Key Calculations:
Net Revenue Growth     = ((63,00,000 - 50,00,000) / 50,00,000) × 100 = +26.00%
Average Order Value    = 50,00,000 / 2,600 = ₹1,923.08  →  63,00,000 / 3,150 = ₹2,000.00 (+4%)
Purchase Conversion    = (2,500 / 100,000) × 100 = 2.50%  →  (3,000 / 120,000) × 100 = 2.50% (0 pp)
Gross Profit Margin    = (18,00,000 / 50,00,000) × 100 = 36%  →  (23,31,000 / 63,00,000) × 100 = 37% (+1 pp)
Contribution Margin    = (6,00,000 / 50,00,000) × 100 = 12%   →  (8,19,000 / 63,00,000) × 100 = 13% (+1 pp)
Blended CAC            = 8,00,000 / 1,000 = ₹800  →  9,00,000 / 1,250 = ₹720 (-10%)
90-Day Repeat Purchase = (480 / 2,000) × 100 = 24%  →  (520 / 2,000) × 100 = 26% (+2 pp)
Customer Churn Rate    = (300 / 5,000) × 100 = 6.0% →  (286 / 5,200) × 100 = 5.5% (-0.5 pp)
Return Rate            = (200 / 2,500) × 100 = 8.0% →  (225 / 3,000) × 100 = 7.5% (-0.5 pp)
On-Time Delivery       = (2,300 / 2,500) × 100 = 92% →  (2,820 / 3,000) × 100 = 94% (+2 pp)
Margin-Adjusted CLV    = ₹2,000 × 3.6 × 2.5 × 0.37 = ₹6,660  (CLV:CAC = 9.25:1)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What should a Data Analyst do before creating a business performance dashboard?",
    options: [
      "Choose dashboard colours",
      "Understand the business problem and stakeholder requirements",
      "Collect every available data field",
      "Create charts immediately",
    ],
    correctIndex: 1,
    explanation:
      "Business problem-solving, stakeholder alignment, and KPI definitions must come before dashboard design so the dashboard supports real decisions.",
  },
  {
    id: 2,
    question: "Which of the following is an analytical question?",
    options: [
      "Our business is performing poorly",
      "Make our customers happy",
      "Why did mobile checkout conversion decline over the last 30 days?",
      "Build more dashboards",
    ],
    correctIndex: 2,
    explanation:
      "A good analytical question is specific, measurable, tied to a segment (mobile checkout) and a defined time window (last 30 days).",
  },
  {
    id: 3,
    question: "What does SMART stand for?",
    options: [
      "Strategic, Measured, Active, Relevant, Tested",
      "Specific, Measurable, Achievable, Relevant, Time-bound",
      "Simple, Managed, Analytical, Reliable, Timely",
      "Specific, Managed, Accurate, Recorded, Technical",
    ],
    correctIndex: 1,
    explanation:
      "SMART stands for Specific, Measurable, Achievable, Relevant, and Time-bound.",
  },
  {
    id: 4,
    question: "In an OKR, what is a Key Result?",
    options: [
      "A list of activities",
      "A software tool",
      "A measurable outcome supporting an objective",
      "A customer segment",
    ],
    correctIndex: 2,
    explanation:
      "Key Results are quantifiable outcomes that measure progress toward an Objective; activities belong in supporting Initiatives.",
  },
  {
    id: 5,
    question: "Which statement correctly describes a KPI?",
    options: [
      "Every numerical value is a KPI",
      "A KPI is a strategically important measurement linked to an objective",
      "A KPI is always a dimension",
      "A KPI is a database column",
    ],
    correctIndex: 1,
    explanation:
      "A KPI is a metric specifically selected to evaluate progress toward an important organizational objective.",
  },
  {
    id: 6,
    question: "Which of these is a dimension?",
    options: [
      "Net revenue",
      "Contribution margin",
      "Product category",
      "Purchase count",
    ],
    correctIndex: 2,
    explanation:
      "Product category is a descriptive attribute used to group or segment metrics like revenue or purchase count.",
  },
  {
    id: 7,
    question: "Which is typically a leading indicator of future delivery performance?",
    options: [
      "Last month's revenue",
      "Warehouse dispatch time",
      "Last quarter's profit",
      "Previous year's total returns",
    ],
    correctIndex: 1,
    explanation:
      "Warehouse dispatch time is an operational activity that provides an early signal of on-time delivery performance.",
  },
  {
    id: 8,
    question: "What does a KPI tree accomplish?",
    options: [
      "Stores all raw data",
      "Connects business objectives with measurable performance drivers",
      "Replaces the financial statements",
      "Creates a list of employees",
    ],
    correctIndex: 1,
    explanation:
      "A KPI tree hierarchically decomposes a high-level objective into its measurable operational and financial drivers.",
  },
  {
    id: 9,
    question: "What is the main difference between a target and a threshold?",
    options: [
      "They always mean the same thing",
      "A target is desired performance; a threshold marks an alert or performance boundary",
      "A threshold is a customer metric",
      "A target is a data source",
    ],
    correctIndex: 1,
    explanation:
      "A target defines the desired level of performance, whereas a threshold defines warning or critical boundaries that trigger attention.",
  },
  {
    id: 10,
    question: "Why must numerator and denominator be clearly defined?",
    options: [
      "To make reports longer",
      "To ensure consistent calculations and meaningful comparisons",
      "To increase website traffic",
      "To eliminate all missing data",
    ],
    correctIndex: 1,
    explanation:
      "Without agreed numerators and denominators, different teams compute conflicting numbers for the same metric name.",
  },
  {
    id: 11,
    question: "What does a North Star Metric primarily represent?",
    options: [
      "The number of employees",
      "The central measure of customer value aligned with business growth",
      "The number of KPIs on a dashboard",
      "The total advertising expenditure",
    ],
    correctIndex: 1,
    explanation:
      "A North Star Metric captures the core value delivered to customers that drives sustainable long-term business growth.",
  },
  {
    id: 12,
    question: "Which perspective is not one of the four classical Balanced Scorecard perspectives?",
    options: [
      "Financial",
      "Customer",
      "Internal Business Processes",
      "Advertising",
    ],
    correctIndex: 3,
    explanation:
      "The four classical Balanced Scorecard perspectives are Financial, Customer, Internal Business Processes, and Learning & Growth.",
  },
  {
    id: 13,
    question: "A retailer has ₹20 lakh in net sales and ₹5 lakh gross profit. What is its gross margin?",
    options: ["10%", "20%", "25%", "40%"],
    correctIndex: 2,
    explanation: "Gross Margin = (₹5,00,000 / ₹20,00,000) × 100 = 25%.",
  },
  {
    id: 14,
    question: "What is the main issue with using a simple churn formula for non-subscription e-commerce?",
    options: [
      "Revenue is always missing",
      "Customer inactivity must be defined using a business-specific rule",
      "It cannot count customers",
      "It always produces zero",
    ],
    correctIndex: 1,
    explanation:
      "Non-subscription customers do not cancel contracts, so e-commerce analysts must define a lapsed-customer inactivity rule (e.g., 180 days without a purchase).",
  },
  {
    id: 15,
    question: "Which metric is best suited for measuring average spending per order?",
    options: ["CAC", "AOV", "Churn", "Retention"],
    correctIndex: 1,
    explanation: "Average Order Value (AOV = Net Revenue / Total Orders) measures average spending per order.",
  },
];

export default function DataAnalyticsMetricsKpis() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("framework");
  const [selectedPillar, setSelectedPillar] = useState("problem");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = SHOPSHERE_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = KPI_FRAMEWORK_PILLARS.find((s) => s.id === selectedPillar) || KPI_FRAMEWORK_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="business-problem-solving-kpi-frameworks" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M2 &middot; Phase 1 — Business, Data &amp; Analytics Foundations
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              PROBLEM SOLVING &middot; SMART &amp; OKRS &middot; KPI TREES &middot; NORTH STAR &middot; BALANCED SCORECARD
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M2 &mdash; Business Problem Solving, Metrics &amp; KPI Frameworks
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Beginner to Intermediate &middot; University-level curriculum. Learn how to convert vague business requests into analytical briefs, SMART goals, OKRs, standardized KPI dictionaries, North Star Metrics, and Balanced Scorecards.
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
          <DataAnalyticsMetricsKpisSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("framework")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "framework"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. KPI Framework Architecture
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. ShopSphere Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. ShopSphere KPI Calculations
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (15 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "framework" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Performance Measurement Framework Pillars
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {KPI_FRAMEWORK_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "border-[#FF6B2C] bg-orange-50/70 shadow-xs"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">{pillar.title}</div>
                      <div className="text-xs text-[#555555] mt-1">{pillar.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activePillar.title} &mdash; Key Mechanics
                  </div>
                  <ul className="space-y-2">
                    {activePillar.details.map((item, idx) => (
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
                      DA M2 Lab &mdash; ShopSphere KPI Framework Tasks
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabTasks} / {SHOPSHERE_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {SHOPSHERE_LAB_TASKS.map((item) => {
                    const checked = Boolean(checkedLabTasks[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabTask(item.id)}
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
                    ShopSphere Lab &mdash; Metric Calculations &amp; Results
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{SHOPSHERE_FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M2 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-analytics")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M1 — Intro to Data Analytics &amp; BI</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/data-fundamentals-sources-collection")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M3 — Data Fundamentals, Sources &amp; Collection</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
