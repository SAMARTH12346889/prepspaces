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
import DataAnalyticsDaxFundamentalsSections from "./DataAnalyticsDaxFundamentalsSections";

const DAX_PILLARS = [
  {
    id: "contexts",
    title: "1. Row Context, Filter Context & Context Transition",
    summary: "Master how DAX evaluates expressions row-by-row vs. under active report filters.",
    details: [
      "Row context exists in Calculated Columns and X-iterators (`SUMX`, `AVERAGEX`); it does not filter the model by itself.",
      "Filter context comes from slicers, visual axes, page/report filters, relationships, and `CALCULATE()`.",
      "Context transition happens when `CALCULATE()` (or a `[Measure]` inside row context) converts the current row into a filter.",
    ],
  },
  {
    id: "calculate-iterators",
    title: "2. CALCULATE, FILTER, KEEPFILTERS & Iterators",
    summary: "Modify filter context safely and evaluate row-level expressions with SUMX/RELATED.",
    details: [
      "`CALCULATE` filters replace existing filters on the same column unless wrapped in `KEEPFILTERS()`.",
      "Use `SUM()` for existing columns and `SUMX()` when multiplying or transforming columns row-by-row.",
      "`RELATED()` pulls 1-side dimension values into row context; `RELATEDTABLE()` returns matching many-side rows.",
    ],
  },
  {
    id: "var-switch-dynamic",
    title: "3. VAR/RETURN, SWITCH(TRUE()) & Dynamic KPIs",
    summary: "Write clean, maintainable DAX and build user-selectable KPI cards.",
    details: [
      "`VAR` computes intermediate values once in its defining context, avoiding repeated `SUM`/`CALCULATE` calls.",
      "Arrange `SWITCH(TRUE(), ...)` threshold conditions from highest to lowest so ranges evaluate accurately.",
      "Pair a disconnected `DATATABLE` slicer with `SELECTEDVALUE()` and `SWITCH()` for dynamic KPI selection.",
    ],
  },
  {
    id: "debugging-best-practices",
    title: "4. Counting, Debugging & Performance Analyzer",
    summary: "Count unique orders accurately and diagnose context or relationship bugs.",
    details: [
      "Use `DISTINCTCOUNT(FactSales[SalesOrderID])` for unique orders instead of `COUNTROWS` (which counts lines).",
      "Inspect Model view relationships before rewriting DAX; use temporary debug Card measures (`COUNTROWS`, `SELECTEDVALUE`).",
      "Use `DIVIDE(num, den, 0)` for safe ratios and Performance Analyzer in the Optimize ribbon to spot slow visuals.",
    ],
  },
];

const LAB_TASKS = [
  { id: "dx1", label: "Extend Products.csv with UnitCost (45000, 300, 900, 11000), Refresh, and set Fixed Decimal" },
  { id: "dx2", label: "Create M_Measures table and build Gross Sales All Statuses + Total Revenue (Completed = ₹94,000)" },
  { id: "dx3", label: "Build Total Cost using CALCULATE + SUMX + RELATED(DimProduct[UnitCost]) (Completed = ₹69,400)" },
  { id: "dx4", label: "Build measure-branched Total Profit (₹24,600) and Profit Margin via DIVIDE (26.17%)" },
  { id: "dx5", label: "Build Order Count via DISTINCTCOUNT (5) and Average Order Value via VAR/RETURN/DIVIDE (₹18,800)" },
  { id: "dx6", label: "Add High Value Revenue (₹90,000) + Profitability Status (Moderate), test slicers, and save .pbix" },
];

const DAX_LIBRARY_SNIPPET = `// Retail Sales Analytics — Verified Business Metrics Library (DA M21)
Gross Sales All Statuses = SUM(FactSales[SalesAmount])

Total Revenue =
CALCULATE(
    [Gross Sales All Statuses],
    FactSales[Status] = "Completed"
) // Expected: ₹94,000

Total Cost =
CALCULATE(
    SUMX(
        FactSales,
        FactSales[Quantity] * RELATED(DimProduct[UnitCost])
    ),
    FactSales[Status] = "Completed"
) // Expected: ₹69,400

Total Profit = [Total Revenue] - [Total Cost] // Expected: ₹24,600

Profit Margin = DIVIDE([Total Profit], [Total Revenue], 0) // Expected: 26.17%

Order Count =
CALCULATE(
    DISTINCTCOUNT(FactSales[SalesOrderID]),
    FactSales[Status] = "Completed"
) // Expected: 5

Average Order Value =
VAR Revenue = [Total Revenue]
VAR Orders = [Order Count]
RETURN DIVIDE(Revenue, Orders) // Expected: ₹18,800`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does DAX stand for?",
    options: [
      "Data Analysis Expressions",
      "Data Application Exchange",
      "Database Analysis Extension",
      "Dynamic Analytical XML",
    ],
    correctIndex: 0,
    explanation: "DAX stands for Data Analysis Expressions, Microsoft's formula language for Power BI, Power Pivot, and Analysis Services.",
  },
  {
    id: 2,
    question: "Which calculation is evaluated row by row and stored in the model?",
    options: ["Measure", "Calculated column", "Slicer", "Filter pane"],
    correctIndex: 1,
    explanation: "Calculated columns evaluate row-by-row during model refresh and store their values in the table.",
  },
  {
    id: 3,
    question: "Which context represents the current row?",
    options: ["Filter context", "Report context", "Row context", "Workspace context"],
    correctIndex: 2,
    explanation: "Row context represents the current row being evaluated in a calculated column or an iterator like SUMX.",
  },
  {
    id: 4,
    question: "Which function modifies filter context?",
    options: ["SUM", "COUNTROWS", "CALCULATE", "CONCATENATEX"],
    correctIndex: 2,
    explanation: "`CALCULATE()` evaluates an expression under modified filter conditions and also triggers context transition.",
  },
  {
    id: 5,
    question: "What does FILTER return?",
    options: ["A scalar number", "A filtered table", "A text string", "A calculated measure"],
    correctIndex: 1,
    explanation: "`FILTER(Table, Condition)` is a table function returning the subset of rows that satisfy the condition.",
  },
  {
    id: 6,
    question: "Which function calculates an expression row by row and then sums the results?",
    options: ["SUM", "SUMX", "AVERAGE", "COUNT"],
    correctIndex: 1,
    explanation: "`SUMX(Table, Expression)` iterates row-by-row over a table, evaluates the expression, and sums the results.",
  },
  {
    id: 7,
    question: "Which function counts unique order identifiers?",
    options: ["COUNTROWS", "COUNT", "DISTINCTCOUNT", "SUMX"],
    correctIndex: 2,
    explanation: "`DISTINCTCOUNT()` counts unique values in a column—essential when one order has multiple line items.",
  },
  {
    id: 8,
    question: "Which function retrieves a single related value from another table?",
    options: ["RELATEDTABLE", "RELATED", "FILTER", "SWITCH"],
    correctIndex: 1,
    explanation: "`RELATED()` follows a many-to-one relationship from row context to fetch a single scalar value from the 1-side table.",
  },
  {
    id: 9,
    question: "Which function returns related rows from another table?",
    options: ["RELATED", "RELATEDTABLE", "SUM", "IF"],
    correctIndex: 1,
    explanation: "`RELATEDTABLE()` returns a table of matching rows from the related many-side table.",
  },
  {
    id: 10,
    question: "What is the primary purpose of VAR and RETURN?",
    options: [
      "Create relationships",
      "Organize intermediate calculations and return a final expression",
      "Import CSV files",
      "Create report pages",
    ],
    correctIndex: 1,
    explanation: "`VAR` stores intermediate results once in their defining context, and `RETURN` outputs the final expression cleanly.",
  },
  {
    id: 11,
    question: "What does context transition do?",
    options: [
      "Changes Import to DirectQuery",
      "Converts row context into filter context",
      "Deletes the row context",
      "Changes a column into a measure",
    ],
    correctIndex: 1,
    explanation: "Context transition converts the current row context into an equivalent filter context so aggregations evaluate for that row.",
  },
  {
    id: 12,
    question: "Which formula is appropriate for Average Order Value?",
    options: [
      "AVERAGE(FactSales[SalesAmount])",
      "COUNTROWS(FactSales)",
      "DIVIDE([Total Revenue],[Order Count])",
      "SUM(FactSales[Quantity])",
    ],
    correctIndex: 2,
    explanation: "`DIVIDE([Total Revenue], [Order Count])` divides recognized revenue by distinct completed orders rather than averaging line rows.",
  },
];

export default function DataAnalyticsDaxFundamentals() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("contexts");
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
  const activePillar = DAX_PILLARS.find((s) => s.id === selectedPillar) || DAX_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="dax-fundamentals-business-calculations" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M21 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DAX &middot; CALCULATE &middot; SUMX &middot; RELATED &middot; VAR/RETURN &middot; CONTEXT TRANSITION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DA M21 &mdash; DAX Fundamentals &amp; Business Calculations
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Master Data Analysis Expressions (DAX) in Power BI: syntax, calculated columns vs. measures, row context vs. filter context, CALCULATE and FILTER, iterator functions (`SUMX`, `AVERAGEX`, `CONCATENATEX`), `DISTINCTCOUNT` vs. `COUNTROWS`, `RELATED` and `RELATEDTABLE`, `IF`/`SWITCH`, `VAR`/`RETURN`, context transition, dynamic KPIs, debugging, and building a verified retail metrics library.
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
              <Database size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataAnalyticsDaxFundamentalsSections />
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
                1. DAX Core Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. Metrics Library Lab ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. 6-Measure DAX Library Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (12 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {DAX_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "bg-white border-[#f97316] shadow-xs ring-2 ring-orange-100"
                          : "bg-white/60 border-stone-200 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-stone-900">{pillar.title}</span>
                        <Layers size={16} className="text-[#f97316] shrink-0" />
                      </div>
                      <p className="mt-1 text-xs text-stone-600">{pillar.summary}</p>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold">
                    <Database size={14} />
                    <span>Core Pillar Breakdown</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900">{activePillar.title}</h3>
                  <p className="text-sm text-stone-600">{activePillar.summary}</p>
                  <ul className="space-y-3 pt-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-stone-700 bg-stone-50 p-3 rounded-xl border border-stone-200/60">
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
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
                  <div>
                    <h3 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
                      <ListChecks size={20} className="text-[#f97316]" />
                      <span>Retail_Sales_Analytics_DAX.pbix Lab Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 mt-1">
                      Build the 6 core measures and reconcile Revenue ₹94,000, Cost ₹69,400, Profit ₹24,600, Margin 26.17%, Orders 5, AOV ₹18,800.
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
                            : "bg-stone-50 border-stone-200 hover:bg-white text-stone-800"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={`shrink-0 mt-0.5 ${checked ? "text-emerald-600" : "text-stone-400"}`}
                        />
                        <span className="text-xs sm:text-sm font-medium">{task.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "reference" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-stone-900">
                  <Code2 size={20} className="text-[#f97316]" />
                  <h3 className="text-xl font-extrabold">Verified 6-Measure DAX Business Library</h3>
                </div>
                <p className="text-xs sm:text-sm text-stone-600">
                  Demonstrates CALCULATE, SUMX + RELATED, measure branching, DIVIDE, DISTINCTCOUNT, and VAR/RETURN on Completed orders.
                </p>
                <pre className="bg-stone-900 text-stone-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {DAX_LIBRARY_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#f97316]" />
                      <span>DAX Knowledge Test</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 mt-1">
                      12 questions covering DAX, calculated columns, row context, CALCULATE, FILTER, SUMX, DISTINCTCOUNT, RELATED, RELATEDTABLE, VAR/RETURN, context transition, and AOV.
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
                        className="px-5 py-2.5 rounded-xl bg-[#f97316] text-white text-xs sm:text-sm font-bold hover:bg-orange-600 transition-colors cursor-pointer"
                      >
                        Submit assessment
                      </button>
                    ) : (
                      <button
                        onClick={handleResetQuiz}
                        className="px-5 py-2.5 rounded-xl bg-stone-900 text-white text-xs sm:text-sm font-bold hover:bg-stone-800 transition-colors cursor-pointer"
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
                      <div key={q.id} className="p-5 rounded-2xl bg-stone-50/70 border border-stone-200 space-y-3">
                        <p className="font-bold text-sm sm:text-base text-stone-900">
                          {qIdx + 1}. {q.question}
                        </p>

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
            onClick={() => navigate("/learning/data-analytics/power-bi-data-modeling-relationships")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M20 — Power BI Data Modeling &amp; Relationships</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M22 — Advanced DAX &amp; Time Intelligence</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
