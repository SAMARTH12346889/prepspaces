import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Code2,
  HelpCircle,
  Layers,
  ListChecks,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsAdvancedExcelSections from "./DataAnalyticsAdvancedExcelSections";

const ADV_EXCEL_PILLARS = [
  {
    id: "arrays-let",
    title: "1. Dynamic Arrays & LET",
    summary: "Spill results with UNIQUE, SORT, SORTBY, FILTER, SEQUENCE and name expressions with LET.",
    details: [
      "Dynamic arrays spill from a single anchor cell—keep the spill range empty to avoid #SPILL!.",
      "Do not place spilling dynamic-array formulas inside Excel Tables.",
      "Use LET to name intermediate calculations (Revenue, Cost, Profit) for readability and speed.",
    ],
  },
  {
    id: "pivots-pq",
    title: "2. PivotTables & Power Query",
    summary: "Summarize with PivotTables, group dates, link Slicers/Timelines, and automate ETL via Power Query.",
    details: [
      "Power Query phases: Connect → Transform (Applied Steps) → Combine (Append rows / Merge columns) → Load.",
      "Connect Slicers to multiple PivotTables via Report Connections using a shared PivotCache or Data Model.",
      "Use Timelines for chronological filtering (Years, Quarters, Months, Days) on true date fields.",
    ],
  },
  {
    id: "whatif-solver",
    title: "3. What-If, Solver & Forecasting",
    summary: "Model scenarios with Goal Seek, Scenario Manager, Data Tables, Solver, and FORECAST.ETS.",
    details: [
      "Goal Seek adjusts 1 input cell to reach a target; Scenario Manager compares multi-input cases.",
      "One- and two-variable Data Tables test sensitivity across grids of inputs.",
      "Solver optimizes an objective cell with multiple variables and constraints; FORECAST.ETS uses exponential smoothing.",
    ],
  },
  {
    id: "dashboards-audit",
    title: "4. Dashboards & Auditing",
    summary: "Build dynamic GETPIVOTDATA KPI cards, optimize calculation speed, and reconcile totals.",
    details: [
      "Separate Raw_Sales, Sales_Data, Pivot_Reports, and Dashboard into dedicated sheets.",
      "Use =IFERROR(GETPIVOTDATA(\"RecognizedSales\", Pivot_Reports!$A$3), 0) so KPI cards update with Slicers.",
      "Audit formulas with Trace Precedents/Dependents and reconcile subtotals against source totals.",
    ],
  },
];

const CAPSTONE_TASKS = [
  { id: "c1", label: "Task 1: Import SalesRaw & Products into Power Query, Left Outer Merge on ProductID, load to Sales" },
  { id: "c2", label: "Task 2: Add 11 calculated columns (GrossSales, DiscountAmount, NetSales, RecognizedSales, COGS, GrossProfit, GrossMargin)" },
  { id: "c3", label: "Task 3 & 4: Build 5+ PivotTables (Monthly, Regional, Category, Salesperson, Status) & 5 PivotCharts" },
  { id: "c4", label: "Task 5 & 6: Connect 5 Slicers + OrderDate Timeline via Report Connections & build 4 GETPIVOTDATA KPI cards" },
  { id: "c5", label: "Task 7 & 8: Build WhatIf_Analysis (Goal Seek, Scenarios, Data Tables, Solver) & 3-month Forecast sheet" },
  { id: "c6", label: "Task 9: Assemble interactive Dashboard with Documentation & reconciliation checks" },
];

const ADV_FORMULAS_SNIPPET = `Dynamic Arrays & LET:
  =SORT(UNIQUE(Sales[Region]))
  =SORT(FILTER(Sales, (Sales[Region]="South")*(Sales[Status]="Delivered"), "No Records"), 2, 1)
  =LET(Revenue, SUM(Sales[NetSales]), Cost, SUM(Sales[COGS]), (Revenue-Cost)/Revenue)

Capstone Calculated Columns (Sales):
  RecognizedSales: =IF([@Status]="Delivered", [@NetSales], 0)
  COGS:            =IF([@Status]="Delivered", [@Units]*[@UnitCost], 0)
  GrossProfit:     =[@RecognizedSales]-[@COGS]
  GrossMargin:     =IFERROR([@GrossProfit]/[@RecognizedSales], 0)

Dynamic KPI Card & Forecasting:
  KPI Card:        =IFERROR(GETPIVOTDATA("RecognizedSales", Pivot_Reports!$A$3), 0)
  Forecast (ETS):  =FORECAST.ETS(A10, $B$2:$B$9, $A$2:$A$9)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of a PivotTable?",
    options: [
      "Create database passwords",
      "Summarize and reorganize large datasets",
      "Replace the original database",
      "Write application code",
    ],
    correctIndex: 1,
    explanation: "PivotTables summarize, group, and reorganize large datasets dynamically without writing separate formulas for every cell.",
  },
  {
    id: 2,
    question: "Which PivotTable area contains numerical calculations?",
    options: ["Rows", "Columns", "Values", "Filters"],
    correctIndex: 2,
    explanation: "The Values area performs numerical aggregations such as Sum, Count, Average, Min, and Max.",
  },
  {
    id: 3,
    question: "Which function returns unique values from a range?",
    options: ["SORT", "UNIQUE", "FILTER", "SEQUENCE"],
    correctIndex: 1,
    explanation: "UNIQUE extracts distinct values (or values occurring exactly once) from an array or range.",
  },
  {
    id: 4,
    question: "What does a dynamic array formula do?",
    options: [
      "Creates a database",
      "Automatically returns multiple results into a spill range",
      "Deletes duplicate workbooks",
      "Changes every formula into text",
    ],
    correctIndex: 1,
    explanation: "A dynamic array formula returns an array of values that automatically spills into adjacent empty cells.",
  },
  {
    id: 5,
    question: "Which function can return all records satisfying a condition?",
    options: ["FILTER", "MIN", "COUNT", "LEFT"],
    correctIndex: 0,
    explanation: "FILTER returns all rows or columns from an array that meet the specified Boolean include criteria.",
  },
  {
    id: 6,
    question: "Which Power Query operation combines rows from multiple compatible tables?",
    options: ["Merge", "Append", "Lookup", "Transpose"],
    correctIndex: 1,
    explanation: "Append stacks rows vertically from multiple tables with compatible column structures.",
  },
  {
    id: 7,
    question: "What does Power Query Merge do?",
    options: [
      "Combines related tables using matching columns",
      "Deletes all rows",
      "Creates forecast charts",
      "Groups worksheet tabs",
    ],
    correctIndex: 0,
    explanation: "Merge joins two tables horizontally based on matching key columns (like ProductID).",
  },
  {
    id: 8,
    question: "Which option is used to update a PivotTable after its source data changes?",
    options: ["Refresh", "Format Painter", "Goal Seek", "Find and Replace"],
    correctIndex: 0,
    explanation: "Refreshing a PivotTable (or Refresh All) updates its PivotCache and calculations from the updated source.",
  },
  {
    id: 9,
    question: "Which control filters PivotTables using visual category buttons?",
    options: ["Timeline", "Slicer", "Solver", "Scenario Manager"],
    correctIndex: 1,
    explanation: "Slicers provide clickable visual buttons for filtering categorical fields across connected PivotTables.",
  },
  {
    id: 10,
    question: "Which Excel feature is designed for date-based PivotTable filtering?",
    options: ["Data Validation", "Slicer", "Timeline", "COUNTIFS"],
    correctIndex: 2,
    explanation: "A Timeline is specifically built for interactive date filtering by Years, Quarters, Months, or Days.",
  },
  {
    id: 11,
    question: "What is the main limitation of Goal Seek?",
    options: [
      "Cannot change an input",
      "Only one changing input cell at a time",
      "Cannot calculate profits",
      "Cannot work with formulas",
    ],
    correctIndex: 1,
    explanation: "Goal Seek can only adjust a single input cell to reach a target value in one formula cell.",
  },
  {
    id: 12,
    question: "Which What-If tool compares multiple sets of assumptions?",
    options: ["Scenario Manager", "TRIM", "VLOOKUP", "Conditional Formatting"],
    correctIndex: 0,
    explanation: "Scenario Manager saves and compares multiple named combinations of input assumptions (e.g., Pessimistic, Base, Optimistic).",
  },
  {
    id: 13,
    question: "What do two-variable Data Tables investigate?",
    options: [
      "Two worksheets",
      "Effects of two input variables on a formula result",
      "Two different users",
      "Two chart colours",
    ],
    correctIndex: 1,
    explanation: "A two-variable Data Table evaluates a formula across a grid of combinations of two input variables.",
  },
  {
    id: 14,
    question: "What is the primary purpose of Solver?",
    options: [
      "Clean text",
      "Optimize an objective with variables and constraints",
      "Create a PivotChart",
      "Format currency",
    ],
    correctIndex: 1,
    explanation: "Solver finds optimal values for multiple changing cells to maximize, minimize, or hit a target subject to constraints.",
  },
  {
    id: 15,
    question: "Which function uses exponential smoothing for time-series forecasts?",
    options: ["FORECAST.LINEAR", "FORECAST.ETS", "SUMIFS", "COUNTIFS"],
    correctIndex: 1,
    explanation: "FORECAST.ETS applies AAA Exponential Smoothing to predict future values along a regular timeline.",
  },
  {
    id: 16,
    question: "Which PivotTable capability can calculate a cumulative total?",
    options: [
      "Show Values As — Running Total",
      "Data Validation",
      "Merge Queries",
      "Conditional Formatting",
    ],
    correctIndex: 0,
    explanation: "Show Values As → Running Total In accumulates values sequentially across a field such as Months.",
  },
  {
    id: 17,
    question: "Why should Excel dashboards use consistent KPI definitions?",
    options: [
      "To increase file size",
      "To prevent different reports from calculating the same KPI differently",
      "To remove all PivotTables",
      "To make the charts more colourful",
    ],
    correctIndex: 1,
    explanation: "Consistent KPI definitions ensure every chart, KPI card, and table reports the exact same business meaning.",
  },
  {
    id: 18,
    question: "What is the purpose of LET?",
    options: [
      "Create worksheet tabs",
      "Name intermediate calculations inside formulas",
      "Delete duplicate cells",
      "Refresh Power Query",
    ],
    correctIndex: 1,
    explanation: "LET assigns names to intermediate values or calculations inside a formula, improving readability and avoiding duplicate work.",
  },
  {
    id: 19,
    question: "Which is an important spreadsheet performance practice?",
    options: [
      "Use unnecessary volatile functions everywhere",
      "Apply formatting to entire unused worksheets",
      "Reduce unnecessary formulas and repeated calculations",
      "Create thousands of duplicated PivotTables",
    ],
    correctIndex: 2,
    explanation: "Minimizing redundant calculations, volatile functions, and full-column references keeps large workbooks fast.",
  },
  {
    id: 20,
    question: "What should happen when new records are added to a refreshable dashboard source?",
    options: [
      "All formulas should be manually rewritten",
      "The queries and PivotTables should be refreshed and reconciled",
      "The workbook should be deleted",
      "The original records should be overwritten",
    ],
    correctIndex: 1,
    explanation: "Refresh Power Query and PivotTables, then reconcile totals against the source data.",
  },
];

export default function DataAnalyticsAdvancedExcel() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("arrays-let");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = CAPSTONE_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = ADV_EXCEL_PILLARS.find((s) => s.id === selectedPillar) || ADV_EXCEL_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="advanced-excel-pivot-tables-dashboards" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M6 &middot; Phase 1 — Business, Data &amp; Analytics Foundations
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DYNAMIC ARRAYS &middot; PIVOTTABLES &middot; POWER QUERY &middot; WHAT-IF &amp; SOLVER &middot; DASHBOARDS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M6 &mdash; Advanced Excel, Pivot Tables &amp; Spreadsheet Dashboards
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Intermediate to Advanced &middot; University-level practical curriculum. Master dynamic arrays, LET, PivotTables, PivotCharts, Slicers, Timelines, Power Query (Append &amp; Merge), What-If Analysis, Solver, forecasting, and interactive KPI dashboards.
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
          <DataAnalyticsAdvancedExcelSections />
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
                1. Advanced Excel Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Capstone Dashboard Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Advanced Formulas &amp; KPI Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (20 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Advanced Excel &amp; Dashboard Architecture
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {ADV_EXCEL_PILLARS.map((pillar) => (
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
                      DA M6 Capstone &mdash; ShopSphere Interactive Dashboard
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabTasks} / {CAPSTONE_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {CAPSTONE_TASKS.map((item) => {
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
                  <Code2 className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Advanced Excel, Dynamic Arrays &amp; KPI Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{ADV_FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M6 &mdash; Advanced Excel Assessment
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
            onClick={() => navigate("/learning/data-analytics/excel-for-data-analysis")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M5 — Excel for Data Analysis</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/statistics-probability-for-data-analysts")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M7 — Statistics &amp; Probability for Data Analysts</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
