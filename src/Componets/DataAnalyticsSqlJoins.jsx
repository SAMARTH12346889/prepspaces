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
import DataAnalyticsSqlJoinsSections from "./DataAnalyticsSqlJoinsSections";

const JOIN_PILLARS = [
  {
    id: "joins-cardinality",
    title: "1. Joins, Cardinality & Fanout Prevention",
    summary: "Combine normalized tables safely without multiplying rows or inflating revenue.",
    details: [
      "Always verify table grain (what one row represents) and cardinality (1:1, 1:N, M:N) before joining.",
      "Joining two 1:N child tables directly (e.g., orders → order_items → payments) causes Cartesian fanout.",
      "Pre-aggregate child tables in separate CTEs to the target grain (order_id) before joining them together.",
    ],
  },
  {
    id: "subqueries-ctes",
    title: "2. Subqueries & Modular CTEs",
    summary: "Structure multi-step analytics with WITH CTEs, EXISTS, scalar, and derived subqueries.",
    details: [
      "CTEs (WITH ...) break complex business queries into readable, testable pipeline stages.",
      "Avoid NOT IN when the subquery can return NULL—use NOT EXISTS instead to prevent silent 0-row results.",
      "Use LEFT JOIN ... WHERE right.key IS NULL or NOT EXISTS for reliable anti-join checks (e.g., zero-order customers).",
    ],
  },
  {
    id: "conditional-date-string",
    title: "3. Conditional Aggregation, Dates & Strings",
    summary: "Pivot statuses with FILTER/CASE, group by DATE_TRUNC, and guard math with NULLIF/COALESCE.",
    details: [
      "Use COUNT(*) FILTER (WHERE ...) in PostgreSQL for clean side-by-side status KPIs in a single scan.",
      "Use DATE_TRUNC('month', order_date)::DATE for time-series grouping and AGE() for SLA intervals.",
      "Wrap denominators with NULLIF(denom, 0) and LEFT JOIN amounts with COALESCE(val, 0) to prevent division-by-zero and NULL propagation.",
    ],
  },
  {
    id: "reconciliation-perf",
    title: "4. Data Reconciliation & Query Performance",
    summary: "Audit order-to-payment mismatches, detect orphans, index foreign keys, and read EXPLAIN.",
    details: [
      "Reconcile expected order_items totals against paid payments at order_id grain to flag Unpaid, Underpaid, and Overpaid orders.",
      "PostgreSQL indexes PRIMARY KEYs automatically, NOT FOREIGN KEYs—index join keys on large tables.",
      "Prefer UNION ALL over UNION when duplicates are impossible or acceptable to avoid unnecessary sort overhead.",
    ],
  },
];

const LAB_TASKS = [
  { id: "lab1", label: "Setup: Create retail_business_db and run the 5-table DDL (customers, products, orders, order_items, payments)" },
  { id: "lab2", label: "Seed Data: Insert 5 customers, 5 products, 5 orders, 8 order_items, and 5 payments (including split & refunded)" },
  { id: "lab3", label: "Tasks 1–3: LEFT JOIN anti-join to verify Kabir Mehta has 0 orders; compute completed revenue per customer" },
  { id: "lab4", label: "Tasks 4–5: Aggregate category revenue and use a scalar subquery to find products priced above average ($86.00)" },
  { id: "lab5", label: "Tasks 6–7: Reconcile Order 2 split payments ($150 + $100 = $250) with zero fanout and flag Order 5 as Unpaid" },
  { id: "lab6", label: "Tasks 8–10: Run monthly trend, cancellation rate (20.00%), and city ranking executive summary CTE query" },
];

const RECONCILIATION_SNIPPET = `-- Order-to-Payment Reconciliation CTE (Zero Fanout)
WITH order_expected AS (
  SELECT order_id, SUM(quantity * unit_price) AS expected_amount
  FROM order_items
  GROUP BY order_id
),
order_paid AS (
  SELECT order_id, SUM(amount_paid) AS paid_amount
  FROM payments
  WHERE payment_status = 'paid'
  GROUP BY order_id
)
SELECT
  o.order_id,
  o.order_status,
  COALESCE(oe.expected_amount, 0) AS expected_amount,
  COALESCE(op.paid_amount, 0) AS paid_amount,
  COALESCE(op.paid_amount, 0) - COALESCE(oe.expected_amount, 0) AS variance,
  CASE
    WHEN COALESCE(op.paid_amount, 0) = 0 THEN 'Unpaid'
    WHEN COALESCE(op.paid_amount, 0) < COALESCE(oe.expected_amount, 0) THEN 'Underpaid'
    WHEN COALESCE(op.paid_amount, 0) > COALESCE(oe.expected_amount, 0) THEN 'Overpaid'
    ELSE 'Balanced'
  END AS reconciliation_status
FROM orders o
LEFT JOIN order_expected oe ON o.order_id = oe.order_id
LEFT JOIN order_paid op ON o.order_id = op.order_id
ORDER BY o.order_id;`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which JOIN returns all rows from the left table and matching rows from the right table (with NULLs when unmatched)?",
    options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
    correctIndex: 1,
    explanation: "LEFT JOIN preserves every row from the left table and fills unmatched right-table columns with NULL.",
  },
  {
    id: 2,
    question: "What happens if you place a filter on the right table (e.g., WHERE o.order_status = 'completed') after a LEFT JOIN?",
    options: [
      "It keeps all unmatched left rows",
      "It turns the LEFT JOIN into an effective INNER JOIN",
      "It causes a syntax error",
      "It doubles the row count",
    ],
    correctIndex: 1,
    explanation: "Unmatched left rows have NULL in right-table columns, which fail the WHERE comparison and get filtered out.",
  },
  {
    id: 3,
    question: "Order #2 has 2 order_items and 2 payments. What happens if you join orders → order_items → payments directly without pre-aggregating?",
    options: [
      "PostgreSQL automatically deduplicates them",
      "You get 4 rows (2 x 2 fanout), inflating both item revenue and payment totals",
      "You get 2 rows",
      "The query fails with a fanout error",
    ],
    correctIndex: 1,
    explanation: "Joining two 1:N child tables directly produces a Cartesian product per parent key, multiplying sums.",
  },
  {
    id: 4,
    question: "How do you safely prevent join fanout when combining order_items and payments on order_id?",
    options: [
      "Use SELECT DISTINCT",
      "Pre-aggregate each child table to order_id grain in separate CTEs before joining",
      "Use CROSS JOIN",
      "Add LIMIT 1",
    ],
    correctIndex: 1,
    explanation: "Pre-aggregating each 1:N child table to the target grain (order_id) ensures a safe 1:1 join per order.",
  },
  {
    id: 5,
    question: "Why is NOT EXISTS generally safer than NOT IN when checking for missing records?",
    options: [
      "NOT IN cannot be used with integers",
      "If the NOT IN subquery returns any NULL, the entire condition evaluates to UNKNOWN (0 rows)",
      "NOT EXISTS sorts the output automatically",
      "NOT IN only works in MySQL",
    ],
    correctIndex: 1,
    explanation: "In SQL three-valued logic, x NOT IN (1, 2, NULL) evaluates to UNKNOWN for every row, returning 0 rows.",
  },
  {
    id: 6,
    question: "What does a CTE (WITH clause) do?",
    options: [
      "Creates a permanent table in the database",
      "Defines a named temporary result set scoped to a single SQL statement",
      "Replaces the need for indexes",
      "Automatically exports results to CSV",
    ],
    correctIndex: 1,
    explanation: "A CTE creates a readable, modular temporary result set that exists only for the execution of that query.",
  },
  {
    id: 7,
    question: "Which PostgreSQL syntax cleanly computes conditional counts without repeating CASE WHEN inside COUNT?",
    options: [
      "COUNT(*) FILTER (WHERE order_status = 'completed')",
      "COUNT(*) IF (order_status = 'completed')",
      "COUNT(WHERE order_status = 'completed')",
      "SUM_IF(order_status = 'completed')",
    ],
    correctIndex: 0,
    explanation: "PostgreSQL supports the standard SQL aggregate FILTER (WHERE ...) clause for clean conditional aggregation.",
  },
  {
    id: 8,
    question: "Which function truncates a date or timestamp to the first day of its month?",
    options: ["EXTRACT('month', dt)", "DATE_TRUNC('month', dt)", "AGE(dt)", "TO_CHAR(dt, 'MM')"],
    correctIndex: 1,
    explanation: "DATE_TRUNC('month', dt) resets day and time fields to the start of the month, ideal for monthly grouping.",
  },
  {
    id: 9,
    question: "How do you prevent a 'division by zero' error in PostgreSQL when dividing revenue by order_count?",
    options: [
      "revenue / COALESCE(order_count, 0)",
      "revenue / NULLIF(order_count, 0)",
      "revenue / ISNULL(order_count)",
      "DIVIDE(revenue, order_count)",
    ],
    correctIndex: 1,
    explanation: "NULLIF(order_count, 0) returns NULL when order_count is 0, making the division evaluate to NULL instead of erroring.",
  },
  {
    id: 10,
    question: "What is the key difference between UNION and UNION ALL?",
    options: [
      "UNION joins columns horizontally; UNION ALL stacks rows",
      "UNION removes duplicate rows (slower); UNION ALL keeps all rows (faster)",
      "UNION ALL requires an ORDER BY clause",
      "There is no difference in PostgreSQL",
    ],
    correctIndex: 1,
    explanation: "UNION performs a deduplication step across the combined result sets, whereas UNION ALL simply appends rows.",
  },
  {
    id: 11,
    question: "Which JOIN type is best for reconciling two independent tables to see matched AND unmatched rows from both sides?",
    options: ["INNER JOIN", "LEFT JOIN", "FULL OUTER JOIN", "CROSS JOIN"],
    correctIndex: 2,
    explanation: "FULL OUTER JOIN retains unmatched rows from both the left and right tables, surfacing gaps on either side.",
  },
  {
    id: 12,
    question: "What is a scalar subquery?",
    options: [
      "A subquery that returns multiple columns and rows",
      "A subquery that returns a single value (1 row, 1 column)",
      "A recursive CTE",
      "A query that uses CROSS JOIN",
    ],
    correctIndex: 1,
    explanation: "A scalar subquery returns at most one row and one column, allowing it to be used in SELECT or WHERE comparisons.",
  },
  {
    id: 13,
    question: "In PostgreSQL, are FOREIGN KEY columns automatically indexed when you create a table?",
    options: [
      "Yes, PostgreSQL indexes all foreign keys automatically",
      "No—only PRIMARY KEY and UNIQUE constraints get automatic indexes",
      "Only if the column is named customer_id",
      "Only for NUMERIC columns",
    ],
    correctIndex: 1,
    explanation: "PostgreSQL creates indexes automatically for PRIMARY KEY and UNIQUE constraints, not for FOREIGN KEYs.",
  },
  {
    id: 14,
    question: "Which command shows the actual execution plan, join strategy, and row counts of a PostgreSQL query?",
    options: ["SHOW PLAN", "DESCRIBE QUERY", "EXPLAIN ANALYZE", "CHECK INDEX"],
    correctIndex: 2,
    explanation: "EXPLAIN ANALYZE executes the query and reports actual timings, join algorithms (Hash/Merge/Nested Loop), and row counts.",
  },
  {
    id: 15,
    question: "In the retail_business_db lab, why does Order #5 appear as 'Unpaid' in the reconciliation query?",
    options: [
      "Its payment_status is 'refunded'",
      "It has no matching row in the payments table, so COALESCE(paid_amount, 0) evaluates to 0",
      "It was deleted by INNER JOIN",
      "Its unit_price is NULL",
    ],
    correctIndex: 1,
    explanation: "Order #5 has no row in payments; LEFT JOIN + COALESCE turns the missing paid_amount into 0, triggering the 'Unpaid' CASE branch.",
  },
];

export default function DataAnalyticsSqlJoins() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("joins-cardinality");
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
  const activePillar = JOIN_PILLARS.find((s) => s.id === selectedPillar) || JOIN_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="sql-joins-subqueries-business-data-analysis" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M10 &middot; University-level curriculum
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              JOINS &middot; FANOUT &middot; SUBQUERIES &middot; CTEs &middot; RECONCILIATION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M10 &mdash; SQL Joins, Subqueries &amp; Business Data Analysis
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Advanced SQL + PostgreSQL + Practical Business Analytics. Master relational cardinality, multi-table JOINs without fanout inflation, scalar and correlated subqueries, modular CTEs, conditional aggregation, date/string transformations, financial reconciliation, and query performance.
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
          <DataAnalyticsSqlJoinsSections />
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
                1. Multi-Table SQL &amp; Fanout Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. retail_business_db Lab Checklist ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Order-Payment Reconciliation CTE
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (15 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {JOIN_PILLARS.map((pillar) => (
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
                      <span>retail_business_db Lab Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your PostgreSQL execution across all 5 normalized tables and 10 analytical tasks.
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
                  <h3 className="text-xl font-extrabold">Zero-Fanout Order-Payment Reconciliation CTE</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Pre-aggregate order_items and paid payments to order_id grain before joining to orders, guaranteeing exact financial reconciliation without duplicate row multiplication.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {RECONCILIATION_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M10 Knowledge Assessment</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      15 university-level questions covering JOINs, fanout, subqueries, CTEs, dates, and PostgreSQL performance.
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
                        Check Answers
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
            onClick={() => navigate("/learning/data-analytics/sql-fundamentals-for-data-analysts")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M9 — SQL Fundamentals for Data Analysts</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/advanced-sql-analytical-querying")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M11 — Advanced SQL &amp; Analytical Querying</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
