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
import DataAnalyticsPowerQuerySections from "./DataAnalyticsPowerQuerySections";

const PQ_PILLARS = [
  {
    id: "connect-profile",
    title: "1. Connectivity, Profiling & Data Types",
    summary: "Connect Excel/CSV/Folders/Databases, profile full datasets, and enforce locale & ID types.",
    details: [
      "Enable Column Quality, Distribution, and Profile across the Entire Dataset (not just the top 1,000 rows).",
      "Keep ProductID, CustomerID, and Postal Codes as Text so leading zeros are never lost.",
      "Use `Data Type -> Using Locale` (`en-IN`) for unambiguous DD/MM/YYYY date parsing.",
    ],
  },
  {
    id: "clean-reshape",
    title: "2. Nulls, Duplicates, Append/Merge & Unpivot",
    summary: "Clean safely with business keys, stack files with Append, enrich with Merge, and Unpivot.",
    details: [
      "Append stacks rows vertically by column name; Merge joins columns horizontally (verify unique lookup keys first!).",
      "Use `Unpivot Other Columns` to convert wide monthly columns into future-proof attribute-value rows.",
      "Distinguish Power Query Merge (physical prep) from Power BI Relationships (logical star-schema filtering).",
    ],
  },
  {
    id: "m-language-params",
    title: "3. M Language, Parameters & Error Handling",
    summary: "Write `let ... in` pipelines, parameterize folder paths, and handle errors with `try ... otherwise`.",
    details: [
      "M is case-sensitive and functional; `each [Sales] > 10000` is shorthand for `(_) => _[Sales] > 10000`.",
      "Use Parameters (`pFolderPath`) and custom M functions to avoid duplicating steps across multiple files.",
      "Use `try Number.FromText([QtyText]) otherwise null` and log failed rows in an exception query.",
    ],
  },
  {
    id: "folding-staging",
    title: "4. Staging, Reference & Query Folding",
    summary: "Architect maintainable staging queries and push filters back to source databases.",
    details: [
      "Use Reference (`Sales_Staging -> FactSales`) for shared staging; disable Enable Load on intermediate queries.",
      "Query Folding translates supported steps into native source SQL—filter and drop columns early.",
      "Always validate row counts, unique keys, and financial totals (`Net Sales = Gross - Discount`) after refresh.",
    ],
  },
];

const LAB_TASKS = [
  { id: "pq1", label: "Steps 1–3: Place 4 RetailPro CSVs in a folder, run Folder -> Combine & Transform, rename to Sales_Staging" },
  { id: "pq2", label: "Steps 4–6: Standardize column names, apply en-IN Date types, keep IDs as Text, and trim/proper text" },
  { id: "pq3", label: "Steps 7–8: Replace confirmed null Feb discount with 0 and verify unique OrderID + OrderLineNumber" },
  { id: "pq4", label: "Steps 9–11: Add GrossSales & NetSales custom columns, Month attributes, and retain Source File name" },
  { id: "pq5", label: "Steps 12–13: Branch Reference queries FactSales_Prepared and Sales_By_Region (disable staging load)" },
  { id: "pq6", label: "Steps 14–15: Reconcile 12 lines, 11 orders, 18 units, ₹2,15,000 gross, ₹16,050 discount, ₹1,98,950 net" },
];

const M_REFERENCE_SNIPPET = `// RetailPro M Transformation & Safe Net Sales Calculation (DA M18)
let
    Source = Sales_Staging,
    ChangedTypes = Table.TransformColumnTypes(
        Source,
        {
            {"OrderID", type text},
            {"OrderLineNumber", Int64.Type},
            {"OrderDate", type date},
            {"CustomerID", type text},
            {"ProductID", type text},
            {"Quantity", Int64.Type},
            {"UnitPrice", Currency.Type},
            {"DiscountAmount", Currency.Type}
        },
        "en-IN"
    ),
    ReplacedNullDiscount = Table.ReplaceValue(
        ChangedTypes, null, 0, Replacer.ReplaceValue, {"DiscountAmount"}
    ),
    AddedGrossSales = Table.AddColumn(
        ReplacedNullDiscount,
        "GrossSales",
        each if [Quantity] = null or [UnitPrice] = null then null else [Quantity] * [UnitPrice],
        Currency.Type
    ),
    AddedNetSales = Table.AddColumn(
        AddedGrossSales,
        "NetSales",
        each if [GrossSales] = null then null else [GrossSales] - [DiscountAmount],
        Currency.Type
    )
in
    AddedNetSales`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of Power Query?",
    options: [
      "Creating visual dashboards only",
      "Connecting, cleaning and transforming data",
      "Managing operating systems",
      "Writing machine learning algorithms",
    ],
    correctIndex: 1,
    explanation: "Power Query extracts, profiles, cleans, reshapes, and combines data from multiple sources before loading it into Excel or Power BI.",
  },
  {
    id: 2,
    question: "Which language powers Power Query transformations?",
    options: ["DAX", "Python", "M", "Java"],
    correctIndex: 2,
    explanation: "Power Query generates and executes functional M language scripts behind every Applied Step.",
  },
  {
    id: 3,
    question: "Which Power Query feature provides valid, error and empty percentages?",
    options: ["Column Quality", "Query Dependencies", "Merge Queries", "Conditional Column"],
    correctIndex: 0,
    explanation: "Column Quality (under the View tab) displays Valid, Error, and Empty percentages for each column.",
  },
  {
    id: 4,
    question: "What should you use when a date such as 05/06/2026 needs regional interpretation?",
    options: ["Remove Duplicates", "Using Locale", "Append Queries", "Unpivot"],
    correctIndex: 1,
    explanation: "`Data Type -> Using Locale` (e.g., `en-IN` for DD/MM/YYYY) prevents month/day swaps.",
  },
  {
    id: 5,
    question: "What does Append Queries do?",
    options: [
      "Combines rows vertically",
      "Combines tables using matching keys",
      "Deletes duplicate columns",
      "Creates a date hierarchy",
    ],
    correctIndex: 0,
    explanation: "Append stacks rows vertically from multiple tables, aligning columns by name (`Table.Combine`).",
  },
  {
    id: 6,
    question: "What does Merge Queries primarily do?",
    options: [
      "Sorts values alphabetically",
      "Combines matching information from tables",
      "Changes data types",
      "Removes null values",
    ],
    correctIndex: 1,
    explanation: "Merge joins two tables horizontally on matching key columns (similar to SQL JOIN).",
  },
  {
    id: 7,
    question: "Which join keeps all rows from the first table and matching rows from the second?",
    options: ["Inner", "Full Outer", "Left Outer", "Left Anti"],
    correctIndex: 2,
    explanation: "Left Outer keeps every row from the left (first) table and pulls matching columns from the right table.",
  },
  {
    id: 8,
    question: "What does Unpivot Other Columns accomplish?",
    options: [
      "Converts multiple columns into attribute-value rows",
      "Deletes all columns except one",
      "Adds a calculated column",
      "Removes duplicate transactions",
    ],
    correctIndex: 0,
    explanation: "It keeps the selected identifier columns fixed and converts all remaining columns into Attribute and Value rows.",
  },
  {
    id: 9,
    question: "What does Table.Group() do in M?",
    options: [
      "Connects to a database",
      "Groups rows and performs aggregations",
      "Changes a date format",
      "Creates a relationship",
    ],
    correctIndex: 1,
    explanation: "`Table.Group()` powers the Group By transformation, summarizing rows by key columns.",
  },
  {
    id: 10,
    question: "What is the main purpose of a Power Query parameter?",
    options: [
      "Store reusable input values",
      "Create a dashboard visual",
      "Delete query errors",
      "Automatically create surrogate keys",
    ],
    correctIndex: 0,
    explanation: "Parameters store configurable inputs (like folder paths or filter dates) reused across queries.",
  },
  {
    id: 11,
    question: "What is query folding?",
    options: [
      "Converting rows into columns",
      "Translating supported transformations into source-system operations",
      "Removing all unused queries",
      "Creating M language functions",
    ],
    correctIndex: 1,
    explanation: "Query folding pushes supported filters and transforms back to the source database (e.g., SQL) for faster execution.",
  },
  {
    id: 12,
    question: "What does the `in` keyword specify in a typical M query?",
    options: [
      "The source database",
      "The final query result",
      "The data type",
      "The number of records",
    ],
    correctIndex: 1,
    explanation: "In a `let ... in` block, `in` identifies the final step expression returned by the query.",
  },
  {
    id: 13,
    question: "What is the main difference between Reference and Duplicate?",
    options: [
      "They always produce identical independent queries",
      "Reference depends on the existing query; Duplicate copies its definition",
      "Reference deletes the original query",
      "Duplicate creates a relationship",
    ],
    correctIndex: 1,
    explanation: "Reference builds downstream on the existing query's output, whereas Duplicate creates an independent copy of its steps.",
  },
  {
    id: 14,
    question: "Which is the safest approach to a missing discount?",
    options: [
      "Always replace it with 100",
      "Always delete the row",
      "Understand the business meaning before deciding how to handle it",
      "Convert the entire column to text",
    ],
    correctIndex: 2,
    explanation: "Confirm with business rules whether a missing discount means zero discount or an unrecorded system error before replacing it.",
  },
];

export default function DataAnalyticsPowerQuery() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("connect-profile");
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
  const activePillar = PQ_PILLARS.find((s) => s.id === selectedPillar) || PQ_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="data-preparation-transformation-power-query" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M18 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              POWER QUERY &middot; M LANGUAGE &middot; APPEND/MERGE &middot; UNPIVOT &middot; QUERY FOLDING
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M18 &mdash; Data Preparation &amp; Transformation with Power Query
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master Power Query in Excel and Power BI: connecting to workbooks, CSVs, folders, and databases; profiling data quality; setting locales and text IDs; handling nulls, errors, and duplicates; appending and merging queries; pivoting and unpivoting; M language (`let ... in`, `each`); query folding; and consolidating the 4-month RetailPro dataset.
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
          <DataAnalyticsPowerQuerySections />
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
                1. Power Query &amp; M Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. RetailPro Folder Lab ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. M Language Pipeline Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (14 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {PQ_PILLARS.map((pillar) => (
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
                      <span>RetailPro 4-Month Consolidation Lab</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your folder pipeline and verify 12 lines, 18 units, and ₹1,98,950 net sales.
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
                  <h3 className="text-xl font-extrabold">M Language (`let ... in`) Pipeline Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Applies `en-IN` locale types, keeps identifiers as Text, replaces null discount with 0, and computes `GrossSales` and `NetSales` safely.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {M_REFERENCE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M18 Assessment</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      14 questions covering Power Query, M language, Column Quality, Locale, Append, Merge, Left Outer join, Unpivot, Table.Group, parameters, query folding, and Reference vs. Duplicate.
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
            onClick={() => navigate("/learning/data-analytics/dimensional-modeling-analytical-data-design")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M17 — Dimensional Modeling &amp; Analytical Data Design</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/power-bi-fundamentals-data-connectivity")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M19 — Power BI Fundamentals &amp; Data Connectivity</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
