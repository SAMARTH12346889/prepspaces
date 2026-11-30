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
import DataAnalyticsSqlFundamentalsSections from "./DataAnalyticsSqlFundamentalsSections";

const SQL_PILLARS = [
  {
    id: "rdbms-types",
    title: "1. RDBMS, Keys & Data Types",
    summary: "Organize schemas, Primary/Foreign keys, relationships, and PostgreSQL data types.",
    details: [
      "Database → Schema (public, academic) → Table → Row (record) → Column (attribute).",
      "Primary keys are unique & NOT NULL; Foreign keys link tables across 1:1, 1:N, and M:N (junction) relationships.",
      "Use NUMERIC(10,2) for exact money, INTEGER/BIGINT for IDs/counts, DATE/TIMESTAMPTZ for dates, and BOOLEAN for flags.",
    ],
  },
  {
    id: "select-filter",
    title: "2. SELECT, Filtering & NULLs",
    summary: "Retrieve columns, deduplicate with DISTINCT, pattern match with LIKE/ILIKE, and handle NULL.",
    details: [
      "Output aliases work in ORDER BY, not in WHERE (because WHERE runs before SELECT).",
      "Use parentheses when combining AND (higher precedence) and OR; ILIKE is PostgreSQL case-insensitive matching.",
      "Three-valued logic (TRUE, FALSE, UNKNOWN): never use = NULL—always use IS NULL / IS NOT NULL.",
    ],
  },
  {
    id: "case-agg",
    title: "3. CASE & Aggregates",
    summary: "Classify business tiers with CASE and summarize with COUNT, SUM, AVG, MIN, MAX.",
    details: [
      "CASE evaluates WHEN conditions in order and supports conditional aggregation inside COUNT/SUM.",
      "COUNT(*) counts all rows; COUNT(col) counts non-NULL values; COUNT(DISTINCT col) counts unique values.",
      "SUM/AVG/MIN/MAX ignore NULLs and return NULL on empty inputs (unlike COUNT(*), which returns 0).",
    ],
  },
  {
    id: "group-order",
    title: "4. GROUP BY, HAVING & Query Order",
    summary: "Aggregate by dimensions, filter groups with HAVING, and follow logical execution order.",
    details: [
      "WHERE filters rows before grouping; HAVING filters aggregated groups after GROUP BY.",
      "Logical order: FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.",
      "Never use LIMIT without ORDER BY when asking for top/bottom performers.",
    ],
  },
];

const SQL_LAB_TASKS = [
  { id: "sq1", label: "Setup: Create retail_analytics DB in pgAdmin, run retail_sales DDL & insert 12 sample rows" },
  { id: "sq2", label: "Tasks 1–5: Inspect rows, list DISTINCT categories, filter status = 'completed' (11 lines, 17 units)" },
  { id: "sq3", label: "Tasks 6–8: Calculate Gross Revenue (₹19,483), Net Sales (₹18,433), and highest-priced product (Headphones ₹2,499)" },
  { id: "sq4", label: "Tasks 9–11: Rank products by net revenue (Headphones ₹6,797 > Keyboard ₹5,796 > Mouse ₹3,845 > Bottle ₹1,995) & categories" },
  { id: "sq5", label: "Tasks 12–14: Filter groups with HAVING > 3000, analyze regional sales, and classify with CASE" },
  { id: "sq6", label: "Section 40: Run the complete combined product-performance query and verify against the answer key" },
];

const SQL_REFERENCE_SNIPPET = `-- Complete Product Performance Analytical Query (PostgreSQL)
SELECT
  product_id,
  product_name,
  category,
  SUM(quantity) AS total_units_sold,
  COUNT(*) AS completed_sales_records,
  SUM(quantity * unit_price) AS gross_revenue,
  SUM(discount_amount) AS total_discount,
  SUM((quantity * unit_price) - discount_amount) AS net_revenue,
  ROUND(AVG(unit_price), 2) AS average_unit_price,
  CASE
    WHEN SUM((quantity * unit_price) - discount_amount) > 5000 THEN 'High Performer'
    WHEN SUM((quantity * unit_price) - discount_amount) >= 2000 THEN 'Moderate Performer'
    ELSE 'Low Performer'
  END AS performance_category
FROM retail_sales
WHERE status = 'completed'
GROUP BY product_id, product_name, category
ORDER BY net_revenue DESC;`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is a relational database?",
    options: [
      "A collection of unrelated files",
      "A database organizing information into related tables",
      "A programming language",
      "A spreadsheet only",
    ],
    correctIndex: 1,
    explanation: "A relational database stores structured data in tables connected through defined key relationships.",
  },
  {
    id: 2,
    question: "What uniquely identifies a record in a table?",
    options: ["Foreign key", "Column alias", "Primary key", "Schema"],
    correctIndex: 2,
    explanation: "A primary key uniquely identifies each row in a table and cannot contain NULL or duplicate values.",
  },
  {
    id: 3,
    question: "What does a foreign key do?",
    options: [
      "Sorts a table",
      "References a key in another table",
      "Deletes duplicate records automatically",
      "Calculates revenue",
    ],
    correctIndex: 1,
    explanation: "A foreign key references a primary/candidate key in another table to maintain referential integrity.",
  },
  {
    id: 4,
    question: "Which PostgreSQL type is generally suitable for exact decimal prices?",
    options: ["BOOLEAN", "TEXT", "NUMERIC", "DATE"],
    correctIndex: 2,
    explanation: "NUMERIC (or DECIMAL) stores exact decimal values without floating-point rounding errors.",
  },
  {
    id: 5,
    question: "Which SQL statement retrieves data?",
    options: ["SELECT", "DELETE", "UPDATE", "DROP"],
    correctIndex: 0,
    explanation: "SELECT retrieves data from database tables and queryable sources.",
  },
  {
    id: 6,
    question: "Which clause filters individual records?",
    options: ["HAVING", "ORDER BY", "WHERE", "GROUP BY"],
    correctIndex: 2,
    explanation: "WHERE filters individual rows before grouping and aggregation occur.",
  },
  {
    id: 7,
    question: "Which clause removes duplicate output rows?",
    options: ["UNIQUE", "DISTINCT", "LIMIT", "CASE"],
    correctIndex: 1,
    explanation: "SELECT DISTINCT removes duplicate combinations of the selected output columns.",
  },
  {
    id: 8,
    question: "What is the correct way to check for missing values?",
    options: ["= NULL", "== NULL", "IS NULL", "LIKE NULL"],
    correctIndex: 2,
    explanation: "In SQL three-valued logic, comparisons with = NULL evaluate to UNKNOWN; always use IS NULL or IS NOT NULL.",
  },
  {
    id: 9,
    question: "Which function calculates total revenue from a numeric expression?",
    options: ["AVG", "MIN", "COUNT", "SUM"],
    correctIndex: 3,
    explanation: "SUM() adds numerical values across rows in the query or group.",
  },
  {
    id: 10,
    question: "What is the purpose of GROUP BY?",
    options: [
      "Sort records",
      "Group rows for aggregation",
      "Remove all NULL values",
      "Rename columns",
    ],
    correctIndex: 1,
    explanation: "GROUP BY organizes rows sharing the same column values into groups so aggregate functions can summarize each group.",
  },
  {
    id: 11,
    question: "Which clause filters aggregated groups?",
    options: ["WHERE", "HAVING", "LIMIT", "DISTINCT"],
    correctIndex: 1,
    explanation: "HAVING filters grouped results after GROUP BY and aggregate calculations have been computed.",
  },
  {
    id: 12,
    question: "What does LIMIT 5 do?",
    options: [
      "Returns five columns",
      "Returns at most five rows",
      "Deletes five rows",
      "Groups five records",
    ],
    correctIndex: 1,
    explanation: "LIMIT 5 restricts the query output to at most five rows (always pair with ORDER BY for top-N queries).",
  },
];

export default function DataAnalyticsSqlFundamentals() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("rdbms-types");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = SQL_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = SQL_PILLARS.find((s) => s.id === selectedPillar) || SQL_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="sql-fundamentals-for-data-analysts" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M9 &middot; University-level curriculum
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              POSTGRESQL &middot; SELECT &middot; WHERE &middot; NULL &middot; CASE &middot; GROUP BY &middot; HAVING
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DA M9 &mdash; SQL Fundamentals for Data Analysts
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Theory + Practical SQL + PostgreSQL. Learn relational database architecture, schemas, keys, PostgreSQL data types, declarative querying, filtering, NULL three-valued logic, CASE expressions, aggregations, GROUP BY, HAVING, and retail product-performance analysis.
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
          <DataAnalyticsSqlFundamentalsSections />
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
                1. SQL &amp; Database Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. Retail SQL Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("code")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "code"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. PostgreSQL Query Reference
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
                    PostgreSQL &amp; SQL Fundamentals Architecture
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {SQL_PILLARS.map((pillar) => (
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
                    {activePillar.title} &mdash; Key Mechanics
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
                      DA M9 Lab &mdash; Retail Database Product Analysis
                    </h2>
                  </div>
                  <span className="rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs font-bold text-stone-700">
                    {completedLabTasks} / {SQL_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {SQL_LAB_TASKS.map((item) => {
                    const checked = Boolean(checkedLabTasks[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabTask(item.id)}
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

            {activeWorkbenchTab === "code" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Code2 className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    PostgreSQL Retail Product-Performance Query
                  </h2>
                </div>
                <div className="rounded-2xl bg-stone-900 text-stone-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{SQL_REFERENCE_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DA M9 &mdash; SQL Fundamentals Assessment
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
            onClick={() => navigate("/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M8 — Statistical Inference &amp; Experimentation</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/sql-joins-subqueries-business-data-analysis")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M10 — SQL Joins, Subqueries &amp; Business Data Analysis</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
