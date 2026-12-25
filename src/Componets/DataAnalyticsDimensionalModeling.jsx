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
import DataAnalyticsDimensionalModelingSections from "./DataAnalyticsDimensionalModelingSections";

const MODELING_PILLARS = [
  {
    id: "facts-grain-schemas",
    title: "1. Facts, Dimensions, Grain & Star Schemas",
    summary: "Separate measurable events from descriptive context and declare exact row grain.",
    details: [
      "Golden Rule: Define exact fact grain (e.g., one row per completed order line) before choosing dimensions or measures.",
      "Prefer Star Schemas (central Fact connected directly to denormalized Dimensions) over Snowflake schemas for BI usability.",
      "Keep separate business processes (Sales, Returns, Inventory, Payments) in separate fact tables with Conformed Dimensions.",
    ],
  },
  {
    id: "fact-types-keys",
    title: "2. Fact Types, Surrogate Keys & SCD Type 2",
    summary: "Choose transactional/snapshot facts and preserve history with surrogate keys.",
    details: [
      "Transactional facts record events; Periodic snapshots record interval balances; Accumulating snapshots track lifecycle milestones.",
      "Use warehouse-generated Surrogate Keys (`CustomerKey`) instead of operational Natural Keys (`C101`) to avoid collisions.",
      "SCD Type 1 overwrites; SCD Type 2 adds a new row with `EffectiveFrom`, `EffectiveTo`, `IsCurrent`, and a new surrogate key.",
    ],
  },
  {
    id: "relationships-dates",
    title: "3. Cardinality, Filter Direction & Role-Playing Dates",
    summary: "Keep 1:M single-direction filtering and reuse DimDate across multiple date roles.",
    details: [
      "Default to 1:M single-direction filtering (Dimension → Fact); use Bridge tables only for genuine M:M cases.",
      "Dedicated `DimDate` covers every calendar day with Month, Quarter, CalendarYear, FiscalYear, IsWeekend, and IsHoliday.",
      "Role-playing `DimDate` links to `OrderDateKey` (active) and `ShipDateKey` (inactive, activated via DAX `USERELATIONSHIP`).",
    ],
  },
  {
    id: "dax-additivity-perf",
    title: "4. Measures vs. Columns, Additivity & Performance",
    summary: "Build dynamic DAX measures, respect semi-additive balances, and optimize models.",
    details: [
      "Measures evaluate dynamically in Filter Context; Calculated Columns evaluate row-by-row during refresh.",
      "Closing inventory is semi-additive (do not sum across dates); Profit Margin % is non-additive (`DIVIDE([Profit], [Net Sales], 0)`).",
      "Include an Unknown/N/A dimension member (key 0), partition large facts, and remove unused high-cardinality columns.",
    ],
  },
];

const LAB_TASKS = [
  { id: "dm1", label: "Steps 1–3: Identify Retail Sales process, declare order-line grain, and list 7 dimensions" },
  { id: "dm2", label: "Steps 4–5: Design FactSales (with degenerate OrderNumber) and DimDate/DimCustomer/DimProduct/DimStore/DimPromotion/DimSalesperson/DimChannel" },
  { id: "dm3", label: "Steps 6–7: Configure 1:M single-direction relationships (active OrderDateKey, inactive ShipDateKey)" },
  { id: "dm4", label: "Steps 8–9: Run SQL DDL with CHECK constraints & insert sample orders (Net Sales ₹96,800, Cost ₹71,200, Profit ₹25,600)" },
  { id: "dm5", label: "Steps 10–11: Execute analytical SQL queries & build Power BI DAX measures (Revenue, Profit, Margin %, AOV)" },
  { id: "dm6", label: "Step 12: Validate source reconciliation, zero duplicate lines, SCD Type 2 effective dates, and additivity rules" },
];

const DAX_SQL_REFERENCE_SNIPPET = `-- Power BI DAX Semantic Measures & Role-Playing Date Activation (DA M17)
Total Revenue       = SUM(FactSales[NetSalesAmount])
Total Quantity      = SUM(FactSales[Quantity])
Total Discounts     = SUM(FactSales[DiscountAmount])
Total Cost          = SUM(FactSales[CostAmount])
Total Profit        = SUM(FactSales[ProfitAmount])
Profit Margin       = DIVIDE([Total Profit], [Total Revenue], 0)
Order Count         = DISTINCTCOUNT(FactSales[OrderNumber])
Average Order Value = DIVIDE([Total Revenue], [Order Count], 0)

-- Activate inactive ShipDateKey role-playing relationship:
Shipped Sales =
CALCULATE(
    [Total Revenue],
    USERELATIONSHIP(DimDate[DateKey], FactSales[ShipDateKey])
)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does the grain of a fact table represent?",
    options: [
      "The number of dimension tables",
      "What one row in the fact table represents",
      "The total number of sales",
      "The database storage size",
    ],
    correctIndex: 1,
    explanation: "The grain defines the exact level of detail represented by a single row in the fact table (e.g., one order line).",
  },
  {
    id: 2,
    question: "Which table normally contains revenue and quantity sold?",
    options: ["Dimension table", "Date dimension", "Fact table", "Metadata table"],
    correctIndex: 2,
    explanation: "Fact tables store measurable numerical events (revenue, quantity, discount, cost, profit) and dimension foreign keys.",
  },
  {
    id: 3,
    question: "Which schema connects dimensions directly to a central fact table?",
    options: ["Star schema", "Snowflake schema", "Network schema", "Hierarchical schema"],
    correctIndex: 0,
    explanation: "A star schema places one central fact table surrounded directly by denormalized dimension tables.",
  },
  {
    id: 4,
    question: "A retail company wants one row for each product sold in an order. What is this grain?",
    options: [
      "One row per customer",
      "One row per order",
      "One row per order line",
      "One row per store per month",
    ],
    correctIndex: 2,
    explanation: "Each product line inside an order gets its own row—this is order-line grain.",
  },
  {
    id: 5,
    question: "Which fact table type tracks an order through placed, shipped and delivered milestones?",
    options: ["Transactional fact", "Periodic snapshot", "Accumulating snapshot", "Bridge table"],
    correctIndex: 2,
    explanation: "An accumulating snapshot fact table has multiple milestone date keys and updates the row as the order progresses.",
  },
  {
    id: 6,
    question: "What is a surrogate key?",
    options: [
      "A business-defined customer name",
      "An artificial warehouse identifier",
      "A date formatted as text",
      "A calculated revenue field",
    ],
    correctIndex: 1,
    explanation: "A surrogate key is an artificial warehouse-generated key (often an integer) used to link facts and dimensions reliably across history.",
  },
  {
    id: 7,
    question: "Which relationship is most common between a dimension and a fact table?",
    options: ["One-to-one", "One-to-many", "Many-to-many", "No relationship"],
    correctIndex: 1,
    explanation: "One dimension record (e.g., one product) connects to many rows in the fact table (1:M).",
  },
  {
    id: 8,
    question: "What is the preferred filter direction for a conventional star schema?",
    options: [
      "Fact to dimension only",
      "Dimension to fact",
      "Random in both directions",
      "No filtering",
    ],
    correctIndex: 1,
    explanation: "Single-direction filtering from Dimension to Fact keeps filter propagation predictable and unambiguous.",
  },
  {
    id: 9,
    question: "Which SCD type creates a new row to preserve historical changes?",
    options: ["Type 0", "Type 1", "Type 2", "Type 3"],
    correctIndex: 2,
    explanation: "SCD Type 2 inserts a new dimension row with a new surrogate key and effective-date range to preserve full history.",
  },
  {
    id: 10,
    question: "Which is generally the better choice for a dynamic total revenue calculation in Power BI?",
    options: ["Calculated column", "Measure", "Primary key", "Date attribute"],
    correctIndex: 1,
    explanation: "Measures evaluate dynamically at query time under the active filter context from slicers and visuals.",
  },
  {
    id: 11,
    question: "A closing inventory balance should usually be treated as which measure type across dates?",
    options: ["Fully additive", "Semi-additive", "Always non-numeric", "A surrogate key"],
    correctIndex: 1,
    explanation: "Closing stock can be summed across stores/products on a single date, but NOT summed across multiple dates.",
  },
  {
    id: 12,
    question: "What is a conformed dimension?",
    options: [
      "A dimension shared consistently across fact tables",
      "A dimension with no primary key",
      "A table containing only measures",
      "A fact table that has been aggregated",
    ],
    correctIndex: 0,
    explanation: "Conformed dimensions (like shared DimDate and DimProduct) provide consistent attributes across FactSales, FactReturns, and FactInventory.",
  },
];

export default function DataAnalyticsDimensionalModeling() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("facts-grain-schemas");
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
  const activePillar = MODELING_PILLARS.find((s) => s.id === selectedPillar) || MODELING_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="dimensional-modeling-analytical-data-design" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M17 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              STAR SCHEMA &middot; GRAIN &middot; SCD TYPE 2 &middot; DIMDATE &middot; DAX MEASURES
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M17 &mdash; Dimensional Modeling &amp; Analytical Data Design
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master fact and dimension tables, fact grain, star vs. snowflake schemas, transactional/snapshot fact types, surrogate keys, cardinality &amp; filter direction, dedicated date and role-playing dimensions, Slowly Changing Dimensions (SCD Type 0–3), DAX measures vs. calculated columns, and a complete 7-dimension Retail Sales Star Schema lab.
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
          <DataAnalyticsDimensionalModelingSections />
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
                1. Dimensional Modeling Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Star Schema Lab ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. DAX Measures &amp; USERELATIONSHIP
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (12 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {MODELING_PILLARS.map((pillar) => (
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
                      <span>Retail Sales Star Schema Lab Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your 12-step star schema build and verify Net Sales ₹96,800 / Profit ₹25,600.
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
                  <h3 className="text-xl font-extrabold">Power BI DAX Measures &amp; Role-Playing Dates</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Reusable semantic layer measures on `FactSales` plus `USERELATIONSHIP` to evaluate revenue by shipping date.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {DAX_SQL_REFERENCE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>Module 17 Assessment</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      12 questions covering grain, fact tables, star schemas, accumulating snapshots, surrogate keys, filter direction, SCD Type 2, measures, semi-additive balances, and conformed dimensions.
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
            onClick={() => navigate("/learning/data-analytics/business-intelligence-architecture-analytics-systems")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M16 — BI Architecture &amp; Analytics Systems</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/data-preparation-transformation-power-query")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M18 — Data Preparation &amp; Transformation with Power Query</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
