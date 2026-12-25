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
import DataAnalyticsAdvancedDaxSections from "./DataAnalyticsAdvancedDaxSections";

const ADVANCED_DAX_PILLARS = [
  {
    id: "filter-modifiers",
    title: "1. ALL, ALLEXCEPT, ALLSELECTED & REMOVEFILTERS",
    summary: "Control filter removal for company-wide denominators, visual totals, and annual comparisons.",
    details: [
      "`REMOVEFILTERS()` explicitly clears filters without returning a table; `ALL()` can also return an unfiltered table.",
      "`ALLSELECTED()` clears visual row/column filters while preserving external slicer selections—ideal for % contribution.",
      "`ALLEXCEPT(DimDate, DimDate[Year])` clears Month/Quarter filters while preserving Year.",
    ],
  },
  {
    id: "time-intelligence",
    title: "2. Time Intelligence, Indian FY & Rolling/Cumulative",
    summary: "Compare MoM/YoY periods, build April–March FY totals, and compute rolling windows.",
    details: [
      "`DATESYTD(DimDate[Date], \"3/31\")` resets YTD on April 1 for Indian corporate financial years.",
      "`DATEADD(..., -1, MONTH)` shifts the exact selected days; `PREVIOUSMONTH()` returns the entire prior calendar month.",
      "`DATESINPERIOD(..., MAX(DimDate[Date]), -90, DAY)` powers rolling 90-day windows without discarding earlier history.",
    ],
  },
  {
    id: "ranking-budget",
    title: "3. RANKX, Dynamic Segments & Budget vs. Actual",
    summary: "Rank Top 10 products dynamically and compare multi-fact budgets safely.",
    details: [
      "`RANKX(ALLSELECTED(DimProduct[ProductName]), [Total Sales], , DESC, DENSE)` ranks within active slicer selections.",
      "Never join `FactSales` directly to `FactBudget`—connect both to conformed `DimDate` and `DimRegion`.",
      "Revenue Variance = `[Actual Sales] - [Budget Amount]`; Expense Favorable Variance = `[Budget] - [Actual]`.",
    ],
  },
  {
    id: "semi-additive-opt",
    title: "4. Semi-Additive Balances & DAX Optimization",
    summary: "Evaluate closing inventory with LASTNONBLANK and profile queries in DAX Studio.",
    details: [
      "Closing inventory is semi-additive: never sum stock across dates—use `LASTNONBLANK` or `AVERAGEX` over dates.",
      "Use `VAR`/`RETURN`, direct Boolean filters in `CALCULATE`, and `DIVIDE()` for clean, fast DAX.",
      "Diagnose slow visuals using Power BI Performance Analyzer, DAX Studio, and VertiPaq Analyzer.",
    ],
  },
];

const LAB_TASKS = [
  { id: "adx1", label: "Step 1: Connect FactSales and FactBudget to conformed DimDate, DimRegion, DimProduct, DimCustomer (1:* single)" },
  { id: "adx2", label: "Steps 2–3: Build 7 base measures + 8 time-intelligence measures (MTD, QTD, YTD, FY 3/31, MoM, YoY)" },
  { id: "adx3", label: "Step 4: Build Product Contribution % (ALLSELECTED), Product Rank (RANKX), Rolling 90-Day, and FY Running Total" },
  { id: "adx4", label: "Step 5: Build Budget Amount, Variance, Variance %, Attainment %, Budget YTD, and YTD Variance" },
  { id: "adx5", label: "Step 6: Create 3 report pages (Executive Sales, Time Intelligence, Financial Performance)" },
  { id: "adx6", label: "Steps 7–8: Test Region/Category/FY/Top-10/KPI slicers and verify grain & semi-additive rules" },
];

const ADVANCED_DAX_SNIPPET = `// Advanced DAX Patterns: Contribution %, Time Intelligence, Ranking & Budget (DA M22)
Product Contribution % =
DIVIDE(
    [Total Sales],
    CALCULATE([Total Sales], ALLSELECTED(DimProduct[ProductName])),
    0
)

Financial Year Sales YTD =
CALCULATE([Total Sales], DATESYTD(DimDate[Date], "3/31"))

YoY Growth % =
VAR CurrentSales = [Total Sales]
VAR PriorYearSales = CALCULATE([Total Sales], SAMEPERIODLASTYEAR(DimDate[Date]))
RETURN DIVIDE(CurrentSales - PriorYearSales, PriorYearSales, 0)

Product Rank =
RANKX(ALLSELECTED(DimProduct[ProductName]), [Total Sales], , DESC, DENSE)

Budget Variance = [Actual Sales] - [Budget Amount]
Budget Attainment % = DIVIDE([Actual Sales], [Budget Amount], 0)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does filter context determine?",
    options: [
      "Which row is being edited",
      "Which records are included in a calculation",
      "The physical file format",
      "The column's data type",
    ],
    correctIndex: 1,
    explanation: "Filter context is the set of active filters from slicers, visuals, relationships, and DAX that determines which records participate in a measure.",
  },
  {
    id: 2,
    question: "Which function removes filters from a table except those on specified columns?",
    options: ["ALLSELECTED", "REMOVEFILTERS", "ALLEXCEPT", "RANKX"],
    correctIndex: 2,
    explanation: "`ALLEXCEPT(Table, Col1, ...)` clears all filters on the table while preserving filters on the specified columns.",
  },
  {
    id: 3,
    question: "Which function is especially useful for visual totals that respect external selections?",
    options: ["ALLSELECTED", "SUMX", "TOTALYTD", "RELATED"],
    correctIndex: 0,
    explanation: "`ALLSELECTED()` removes visual-level row/column filters while retaining external slicer and page/report filters.",
  },
  {
    id: 4,
    question: "What does TOTALYTD return?",
    options: [
      "A date table",
      "A YTD scalar calculation",
      "A product ranking",
      "A previous-month value",
    ],
    correctIndex: 1,
    explanation: "`TOTALYTD()` evaluates an expression over the year-to-date range and returns a scalar value (whereas `DATESYTD()` returns a table).",
  },
  {
    id: 5,
    question: "Which function shifts the current date selection back one month?",
    options: ["SAMEPERIODLASTYEAR", "DATESYTD", "DATEADD", "RANKX"],
    correctIndex: 2,
    explanation: "`DATEADD(DimDate[Date], -1, MONTH)` shifts the currently selected dates backward by one month.",
  },
  {
    id: 6,
    question: "What does a rolling average help achieve?",
    options: [
      "Remove all sales records",
      "Smooth fluctuations over a moving period",
      "Rank products alphabetically",
      "Create a primary key",
    ],
    correctIndex: 1,
    explanation: "A rolling average averages values across a moving time window (e.g., 3 months) to smooth short-term spikes and dips.",
  },
  {
    id: 7,
    question: "Which function is commonly used for dynamic ranking?",
    options: ["SUM", "CALENDAR", "RANKX", "REMOVEFILTERS"],
    correctIndex: 2,
    explanation: "`RANKX()` evaluates an expression across a table of items and returns their dynamic rank.",
  },
  {
    id: 8,
    question: "How should revenue budget variance normally be calculated?",
    options: [
      "Budget minus actual",
      "Actual minus budget",
      "Actual divided by budget",
      "Budget plus actual",
    ],
    correctIndex: 1,
    explanation: "For revenue, `Actual - Budget` is positive when actual sales exceed budget (favorable) and negative when below budget.",
  },
  {
    id: 9,
    question: "Which is a semi-additive measure?",
    options: [
      "Total transaction revenue",
      "Quantity sold",
      "Closing inventory balance",
      "Total transaction cost",
    ],
    correctIndex: 2,
    explanation: "Closing inventory can be summed across products/stores on one date, but must NOT be summed across multiple dates.",
  },
  {
    id: 10,
    question: "Which tool helps investigate DAX server timings and query plans?",
    options: ["PowerPoint", "DAX Studio", "Notepad", "Excel formatting pane"],
    correctIndex: 1,
    explanation: "DAX Studio inspects DAX queries, Formula Engine vs. Storage Engine server timings, and physical query plans.",
  },
];

export default function DataAnalyticsAdvancedDax() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("filter-modifiers");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = ADVANCED_DAX_PILLARS.find((s) => s.id === selectedPillar) || ADVANCED_DAX_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="advanced-dax-time-intelligence-analytical-calculations" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M22 &middot; Power BI &middot; Advanced Level
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              ALLSELECTED &middot; TIME INTELLIGENCE &middot; RANKX &middot; BUDGET VS ACTUAL &middot; DAX STUDIO
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M22 &mdash; Advanced DAX, Time Intelligence &amp; Analytical Calculations
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master advanced Power BI DAX: filter modifiers (`ALL`, `ALLEXCEPT`, `ALLSELECTED`, `REMOVEFILTERS`), Time Intelligence (`MTD`, `QTD`, `YTD`, Indian FY `"3/31"`, `DATEADD`, `SAMEPERIODLASTYEAR`), rolling averages and running totals, dynamic `RANKX` and segmentation, threshold KPIs, multi-fact Budget vs. Actual variance, semi-additive closing inventory, and DAX Studio / VertiPaq optimization.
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
          <DataAnalyticsAdvancedDaxSections />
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
                1. Filter &amp; Time Intelligence Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Financial Analytics Lab ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Advanced DAX Patterns Reference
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
                  {ADVANCED_DAX_PILLARS.map((pillar) => (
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
                      <span>Advanced Financial &amp; Sales Analytics Lab</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your 3-page multi-fact Power BI solution with Time Intelligence and Budget vs. Actual variance.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    {completedLabTasks} / {LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {LAB_TASKS.map((task) => {
                    const checked = Boolean(checkedLabTasks[task.id]);
                    return (
                      <button
                        key={task.id}
                        onClick={() => toggleLabTask(task.id)}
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
                  <h3 className="text-xl font-extrabold">Time Intelligence, Ranking &amp; Budget Variance Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Core advanced DAX patterns using `ALLSELECTED`, `DATESYTD("3/31")`, `SAMEPERIODLASTYEAR`, `RANKX`, and `FactBudget` variance.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {ADVANCED_DAX_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M22 Final Assessment</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      10 questions covering filter context, ALLEXCEPT, ALLSELECTED, TOTALYTD, DATEADD, rolling averages, RANKX, budget variance, semi-additive inventory, and DAX Studio.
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
            onClick={() => navigate("/learning/data-analytics/dax-fundamentals-business-calculations")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M21 — DAX Fundamentals &amp; Business Calculations</span>
          </button>
          <button
            onClick={() => navigate("/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M23 — Power BI Data Visualization, Reports &amp; Dashboard Design</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
