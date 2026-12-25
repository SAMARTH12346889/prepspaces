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
import DataAnalyticsPowerBiModelingSections from "./DataAnalyticsPowerBiModelingSections";

const MODELING_PILLARS = [
  {
    id: "star-grain",
    title: "1. Star Schema, Grain & Keys",
    summary: "Separate Fact events from Dimension context and enforce unique 1-side keys.",
    details: [
      "Declare exact fact grain before writing measures (`DISTINCTCOUNT(OrderID)` for orders vs. `COUNTROWS` for order lines).",
      "Connect Dimensions to FactSales directly in a Star Schema; use Bridge tables only for genuine M:M relationships.",
      "Surrogate keys isolate the warehouse from source ID collisions and enable SCD Type 2 history.",
    ],
  },
  {
    id: "relationships-dates",
    title: "2. Cross-Filter, Active/Inactive & DimDate",
    summary: "Use single-direction filtering, USERELATIONSHIP(), and continuous sorted date tables.",
    details: [
      "Default to 1:* single-direction filtering (Dimension → Fact); avoid turning on bidirectional filtering everywhere.",
      "Keep OrderDate active and ShipDate inactive, activating ShipDate via `CALCULATE([Total Sales], USERELATIONSHIP(...))`.",
      "Mark `DimDate` as a Date Table and sort `Month` by `Month Number` so months sort chronologically.",
    ],
  },
  {
    id: "dax-context",
    title: "3. Measures vs. Columns & Filter Context",
    summary: "Build dynamic filter-context measures with CALCULATE() and DIVIDE().",
    details: [
      "Calculated Columns run row-by-row during refresh and consume memory; Measures run dynamically under Filter Context.",
      "Use `DIVIDE([Total Profit], [Total Sales], 0)` for non-additive ratios instead of `/` or summing row percentages.",
      "Organize measures into a dedicated `_Measures` table with display folders and hide technical keys.",
    ],
  },
  {
    id: "vertipaq-validation",
    title: "4. High Cardinality, VertiPaq & Validation",
    summary: "Optimize columnar compression and reconcile every model total against source data.",
    details: [
      "Remove unused high-cardinality columns (GUIDs, millisecond timestamps, long free text) to reduce VertiPaq memory.",
      "Verify referential integrity (every fact foreign key matches a dimension member) and reconcile totals.",
      "Use Performance Analyzer, DAX Studio, and VertiPaq Analyzer to profile memory and query latency.",
    ],
  },
];

const LAB_TASKS = [
  { id: "pm1", label: "Steps 1–2: Import raw sales Excel, validate types, and split into DimProduct, DimCustomer, DimStore" },
  { id: "pm2", label: "Steps 3–4: Create FactSales and generate DAX DimDate covering OrderDate & ShipDate (Mark as Date Table)" },
  { id: "pm3", label: "Step 5: Configure 1:* single-direction relationships (OrderDate active, ShipDate inactive)" },
  { id: "pm4", label: "Steps 6–7: Add NetSales/TotalCost/Profit columns and 11 _Measures (Sales, Profit, Margin %, AOV, Ship Date, YoY)" },
  { id: "pm5", label: "Step 8: Hide technical keys, sort Month by Month Number, and format Currency/Percentage measures" },
  { id: "pm6", label: "Steps 9–10: Reconcile totals against raw data and test slicer filtering & Sales by Shipping Date in a report" },
];

const DAX_MODEL_SNIPPET = `// Core Retail Star Schema Measures & Time Intelligence (DA M20)
Total Sales = SUM(FactSales[NetSales])
Total Cost = SUM(FactSales[TotalCost])
Total Profit = [Total Sales] - [Total Cost]
Profit Margin = DIVIDE([Total Profit], [Total Sales], 0)
Total Orders = DISTINCTCOUNT(FactSales[OrderID])
Average Order Value = DIVIDE([Total Sales], [Total Orders], 0)

// Role-playing ShipDate activation
Sales by Shipping Date =
CALCULATE(
    [Total Sales],
    USERELATIONSHIP(FactSales[ShipDate], DimDate[Date])
)

// Time Intelligence (requires DimDate marked as Date Table)
Previous Year Sales =
CALCULATE(
    [Total Sales],
    SAMEPERIODLASTYEAR(DimDate[Date])
)

YoY Growth % =
DIVIDE([Total Sales] - [Previous Year Sales], [Previous Year Sales], 0)`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does one row in a fact table represent?",
    options: [
      "The entire database",
      "A clearly defined business event at a specific grain",
      "A report page",
      "A relationship",
    ],
    correctIndex: 1,
    explanation: "Each row in a fact table represents a measurable business event at the table's declared grain (e.g., one order line).",
  },
  {
    id: 2,
    question: "In a standard star schema, which table usually sits on the one side of a 1:* relationship?",
    options: ["Fact table", "Dimension table", "Both tables", "Neither table"],
    correctIndex: 1,
    explanation: "Dimension tables hold unique primary/surrogate keys on the 1 side and filter the * (many) side of the fact table.",
  },
  {
    id: 3,
    question: "What is the usual cross-filter direction in a basic star schema?",
    options: [
      "Both directions everywhere",
      "Fact to dimension",
      "Dimension to fact",
      "No filtering",
    ],
    correctIndex: 2,
    explanation: "Single-direction filtering from Dimension to Fact keeps filter paths clean and unambiguous.",
  },
  {
    id: 4,
    question: "Which DAX function can use an inactive relationship within a measure?",
    options: ["SUM", "RELATED", "USERELATIONSHIP", "COUNTROWS"],
    correctIndex: 2,
    explanation: "`USERELATIONSHIP()` inside `CALCULATE()` temporarily activates an inactive relationship (such as `ShipDate`) for that measure.",
  },
  {
    id: 5,
    question: "Why is a date table important?",
    options: [
      "It replaces every fact table",
      "It provides a consistent calendar for time-based analysis",
      "It removes all relationships",
      "It stores only financial values",
    ],
    correctIndex: 1,
    explanation: "A continuous `DimDate` table supports chronological sorting, fiscal calendars, hierarchies, and DAX time-intelligence functions.",
  },
  {
    id: 6,
    question: "Which is generally better for a dynamic total that responds to report filters?",
    options: ["Calculated column", "Measure", "Text column", "Primary key"],
    correctIndex: 1,
    explanation: "Measures evaluate dynamically at query time under the active filter context from slicers and visuals.",
  },
  {
    id: 7,
    question: "What does high cardinality mean?",
    options: [
      "Many duplicate rows",
      "Few distinct values",
      "Many distinct values in a column",
      "A column with no values",
    ],
    correctIndex: 2,
    explanation: "High cardinality means a column contains a large number of unique values (such as Order IDs or GUIDs), reducing VertiPaq compression.",
  },
  {
    id: 8,
    question: "What is the correct way to calculate an overall profit margin?",
    options: [
      "Sum all row percentages",
      "Total Profit divided by Total Sales",
      "Count all orders",
      "Average all product prices",
    ],
    correctIndex: 1,
    explanation: "Profit margin is non-additive—always compute `DIVIDE([Total Profit], [Total Sales], 0)` from the underlying additive totals.",
  },
];

export default function DataAnalyticsPowerBiModeling() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("star-grain");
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
      <ModuleNav track="data-analytics" currentModuleId="power-bi-data-modeling-relationships" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M20 &middot; Power BI &middot; Advanced Foundational Module
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              STAR SCHEMA &middot; CARDINALITY &middot; USERELATIONSHIP &middot; DIMDATE &middot; VERTIPAQ
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M20 &mdash; Power BI Data Modeling &amp; Relationships
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Build production-grade Power BI semantic models. Master fact and dimension tables, grain, star vs. snowflake schemas, cardinality and cross-filter direction, active and inactive relationships with `USERELATIONSHIP()`, DAX `DimDate` tables, hierarchies, measures vs. calculated columns, high-cardinality compression, and VertiPaq performance design.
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
          <DataAnalyticsPowerBiModelingSections />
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
                1. Power BI Modeling Pillars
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
                3. DAX Measures &amp; Time Intelligence
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (8 Qs)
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
                      <span>10-Step Power BI Sales Model Lab</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Transform raw Excel sales into a validated star-schema semantic model with active/inactive dates.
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
                  <h3 className="text-xl font-extrabold">DAX Business Measures, USERELATIONSHIP &amp; YoY Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Standard semantic model measures using `DIVIDE()`, `CALCULATE()`, `USERELATIONSHIP()`, and `SAMEPERIODLASTYEAR()`.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {DAX_MODEL_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M20 Assessment</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      8 questions covering fact grain, 1:* cardinality, cross-filter direction, USERELATIONSHIP, date tables, measures, high cardinality, and profit margin.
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
                        Submit assessment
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
            onClick={() => navigate("/learning/data-analytics/power-bi-fundamentals-data-connectivity")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M19 — Power BI Fundamentals &amp; Data Connectivity</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/dax-fundamentals-business-calculations")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M21 — DAX Fundamentals &amp; Business Calculations</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
