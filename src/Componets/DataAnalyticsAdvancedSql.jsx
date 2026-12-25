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
import DataAnalyticsAdvancedSqlSections from "./DataAnalyticsAdvancedSqlSections";

const ADVANCED_SQL_PILLARS = [
  {
    id: "window-ranking",
    title: "1. Window Functions, Ranking & NTILE",
    summary: "Calculate across partitions without collapsing rows using OVER(), PARTITION BY, and ranking.",
    details: [
      "GROUP BY collapses rows into summary groups; OVER (PARTITION BY ...) preserves individual rows.",
      "ROW_NUMBER() assigns unique sequential numbers; RANK() leaves gaps after ties; DENSE_RANK() leaves no gaps.",
      "NTILE(n) divides ordered rows into n roughly equal buckets (quartiles, quintiles) for segmentation.",
    ],
  },
  {
    id: "time-series",
    title: "2. LAG/LEAD, Running Totals, Frames & MoM/YoY",
    summary: "Compare neighboring rows, smooth noise with moving averages, and gap-fill calendars.",
    details: [
      "Specify ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for exact row-by-row running totals.",
      "Use ROWS BETWEEN 2 PRECEDING AND CURRENT ROW for 3-period moving averages on a complete calendar.",
      "Generate a continuous monthly series with GENERATE_SERIES before LAG(revenue, 1) (MoM) and LAG(revenue, 12) (YoY).",
    ],
  },
  {
    id: "cohorts-churn-funnel",
    title: "3. Cohort Retention, Churn & Funnels",
    summary: "Track acquisition cohorts, 90-day inactivity churn, and sequential conversion drop-offs.",
    details: [
      "Cohort month = DATE_TRUNC('month', MIN(order_date))::DATE of each customer's first completed order.",
      "Operational e-commerce churn flags customers with no completed purchase in > 90 days before analysis date.",
      "Sequential session funnels verify strict timestamp ordering: view_time < cart_time < checkout_time < purchase_time.",
    ],
  },
  {
    id: "rfm-perf-views",
    title: "4. RFM Segmentation, EXPLAIN & Views",
    summary: "Score Recency/Frequency/Monetary quintiles, inspect execution plans, and persist views.",
    details: [
      "RFM direction: 6 - NTILE(5) OVER (ORDER BY recency_days ASC), and ORDER BY frequency DESC / monetary_value DESC.",
      "Use EXPLAIN ANALYZE on read queries to compare estimated vs. actual rows and inspect Index vs. Seq Scans.",
      "Regular views run dynamically on access; Materialized Views persist snapshots updated via REFRESH MATERIALIZED VIEW.",
    ],
  },
];

const DA11_LAB_TASKS = [
  { id: "da11-1", label: "Setup: Create schema da11, tables (customers, orders, user_events), and insert 9 customers & 23 orders" },
  { id: "da11-2", label: "Tasks 1–2: Customer purchase summary with FILTER + LEFT JOIN and RANK() by completed revenue" },
  { id: "da11-3", label: "Tasks 3–4: Monthly cumulative running total and 3-month moving average" },
  { id: "da11-4", label: "Tasks 5–6: Continuous GENERATE_SERIES MoM & YoY growth (Jan 2025 ₹17,000 → Jan 2026 ₹27,500 = +61.76%)" },
  { id: "da11-5", label: "Tasks 7–9: Monthly cohort retention table, 90-day churn flags (as of Apr 30, 2026), and RFM quintiles" },
  { id: "da11-6", label: "Task 10 & Funnel: Unified executive retention dataset + 6→4→3→2 session funnel (33.33% conversion)" },
];

const EXECUTIVE_CTE_SNIPPET = `-- Complete Customer Retention, Ranking & Churn Dataset (da11)
WITH customer_metrics AS (
  SELECT c.customer_id, c.customer_name,
         MIN(o.order_date) FILTER (WHERE o.status = 'completed') AS first_purchase_date,
         MAX(o.order_date) FILTER (WHERE o.status = 'completed') AS last_purchase_date,
         COUNT(o.order_id) FILTER (WHERE o.status = 'completed') AS total_orders,
         COALESCE(SUM(o.order_total) FILTER (WHERE o.status = 'completed'), 0) AS total_revenue,
         COALESCE(AVG(o.order_total) FILTER (WHERE o.status = 'completed'), 0) AS average_order_value
  FROM da11.customers c
  LEFT JOIN da11.orders o ON c.customer_id = o.customer_id
  GROUP BY c.customer_id, c.customer_name
),
ranked_customers AS (
  SELECT *,
         RANK() OVER (ORDER BY total_revenue DESC) AS revenue_rank,
         DENSE_RANK() OVER (ORDER BY total_orders DESC) AS frequency_rank
  FROM customer_metrics
)
SELECT customer_id, customer_name, first_purchase_date, last_purchase_date,
       total_orders, total_revenue,
       ROUND(average_order_value, 2) AS average_order_value,
       DATE '2026-04-30' - last_purchase_date AS days_since_purchase,
       revenue_rank, frequency_rank,
       CASE
         WHEN last_purchase_date IS NULL THEN 'Never Purchased'
         WHEN last_purchase_date < DATE '2026-04-30' - 90 THEN 'Inactive More Than 90 Days'
         ELSE 'Recently Active'
       END AS customer_status
FROM ranked_customers
ORDER BY revenue_rank;`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main difference between a GROUP BY aggregate and a window function?",
    options: [
      "Window functions always remove duplicates",
      "GROUP BY reduces rows into groups, while window functions preserve individual result rows",
      "GROUP BY only works with dates",
      "There is no difference",
    ],
    correctIndex: 1,
    explanation: "GROUP BY collapses rows into one row per group, whereas window functions keep every input row and append the window calculation.",
  },
  {
    id: 2,
    question: "Which clause divides records into separate analytical windows?",
    options: ["GROUP BY", "WHERE", "PARTITION BY", "LIMIT"],
    correctIndex: 2,
    explanation: "PARTITION BY inside OVER() splits the result set into independent analytical windows without collapsing rows.",
  },
  {
    id: 3,
    question: "What does ROW_NUMBER() do?",
    options: [
      "Assigns the same rank to all ties",
      "Assigns a unique sequential row number",
      "Calculates revenue",
      "Counts customers",
    ],
    correctIndex: 1,
    explanation: "ROW_NUMBER() assigns a unique sequential integer (1, 2, 3, ...) to each row within its window partition.",
  },
  {
    id: 4,
    question: "Which ranking function leaves gaps after tied ranks?",
    options: ["DENSE_RANK", "ROW_NUMBER", "RANK", "NTILE"],
    correctIndex: 2,
    explanation: "RANK() assigns identical ranks to ties and skips subsequent numbers (e.g., 1, 2, 2, 4).",
  },
  {
    id: 5,
    question: "Which function divides rows into approximately equal buckets?",
    options: ["LAG", "LEAD", "NTILE", "SUM"],
    correctIndex: 2,
    explanation: "NTILE(n) distributes ordered rows into n roughly equal-sized buckets (such as quartiles or quintiles).",
  },
  {
    id: 6,
    question: "What does LAG() retrieve?",
    options: [
      "The next row's value",
      "A value from a preceding row",
      "The highest value",
      "The total of all rows",
    ],
    correctIndex: 1,
    explanation: "LAG() accesses a column value from a previous row in the ordered window without needing a self-join.",
  },
  {
    id: 7,
    question: "What is a running total?",
    options: [
      "An average of future values",
      "A cumulative aggregation up to the current row",
      "A ranking of customers",
      "A count of unique records",
    ],
    correctIndex: 1,
    explanation: "A running total accumulates values sequentially from the start of the partition up to the current row.",
  },
  {
    id: 8,
    question: "What does ROWS BETWEEN 2 PRECEDING AND CURRENT ROW include?",
    options: [
      "Only the current row",
      "Two previous rows and the current row",
      "All rows in the table",
      "Two following rows",
    ],
    correctIndex: 1,
    explanation: "That physical window frame includes up to 3 rows: the 2 preceding rows plus the current row.",
  },
  {
    id: 9,
    question: "What is a moving average used for?",
    options: [
      "Removing all duplicates",
      "Smoothing fluctuations in a time series",
      "Joining tables",
      "Identifying foreign keys",
    ],
    correctIndex: 1,
    explanation: "A moving average smooths short-term noise to reveal underlying trends over time.",
  },
  {
    id: 10,
    question: "Which offset in LAG is commonly used for YoY monthly comparison with a complete calendar series?",
    options: ["1", "3", "6", "12"],
    correctIndex: 3,
    explanation: "With one row per calendar month and no gaps, LAG(revenue, 12) looks back exactly 12 months (1 year).",
  },
  {
    id: 11,
    question: "What is a cohort?",
    options: [
      "A database index",
      "A group sharing a defined acquisition time or behavior",
      "A SQL join type",
      "A payment status",
    ],
    correctIndex: 1,
    explanation: "A cohort groups customers who share a common starting event or time period, such as their first purchase month.",
  },
  {
    id: 12,
    question: "What does retention measure?",
    options: [
      "Customers who continue to remain active",
      "Only customers who cancel",
      "Total database rows",
      "The number of product categories",
    ],
    correctIndex: 0,
    explanation: "Retention measures the proportion of customers who remain active or return to purchase in subsequent periods.",
  },
  {
    id: 13,
    question: "What does RFM stand for?",
    options: [
      "Revenue, Forecast, Margin",
      "Recency, Frequency, Monetary",
      "Ranking, Funnel, Market",
      "Revenue, Frequency, Marketing",
    ],
    correctIndex: 1,
    explanation: "RFM stands for Recency (how recently), Frequency (how often), and Monetary Value (how much a customer spends).",
  },
  {
    id: 14,
    question: "What does EXPLAIN ANALYZE do?",
    options: [
      "Only checks SQL syntax",
      "Shows estimates but never executes",
      "Executes the statement and reports actual execution information",
      "Automatically creates indexes",
    ],
    correctIndex: 2,
    explanation: "EXPLAIN ANALYZE runs the query and prints both the planner's estimates and actual runtime, row counts, and loops.",
  },
  {
    id: 15,
    question: "What is the main difference between a regular view and materialized view?",
    options: [
      "Views cannot contain SELECT",
      "A materialized view stores a result snapshot that can be refreshed",
      "A view always stores duplicate rows",
      "They are identical",
    ],
    correctIndex: 1,
    explanation: "A regular view executes its underlying query dynamically when accessed, whereas a materialized view stores a physical snapshot refreshed with REFRESH MATERIALIZED VIEW.",
  },
];

export default function DataAnalyticsAdvancedSql() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("window-ranking");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = DA11_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = ADVANCED_SQL_PILLARS.find((s) => s.id === selectedPillar) || ADVANCED_SQL_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="advanced-sql-analytical-querying" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M11 &middot; University-level curriculum
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              WINDOW FUNCTIONS &middot; COHORTS &middot; CHURN &middot; FUNNELS &middot; RFM &middot; EXPLAIN
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M11 &mdash; Advanced SQL &amp; Analytical Querying
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Advanced PostgreSQL + Business Analytics. Master window functions (OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, NTILE, LAG, LEAD), running totals and moving averages, continuous MoM/YoY trends, cohort retention, 90-day churn, sequential funnels, RFM segmentation, execution plans, and views.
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
          <DataAnalyticsAdvancedSqlSections />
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
                1. Window &amp; Analytics Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. da11 Lab Checklist ({completedLabTasks}/{DA11_LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Executive Retention CTE Reference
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
                  {ADVANCED_SQL_PILLARS.map((pillar) => (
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
                      <span>da11 Retention, Cohort &amp; Funnel Lab Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your PostgreSQL execution across Tasks 1–10 and the sequential funnel extension.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    {completedLabTasks} / {DA11_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {DA11_LAB_TASKS.map((task) => {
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
                  <h3 className="text-xl font-extrabold">Executive Customer Retention, Ranking &amp; Churn CTE</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Combines FILTER aggregation, RANK/DENSE_RANK window functions, AOV, recency days, and 90-day inactivity churn classification in a single reusable query.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {EXECUTIVE_CTE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M11 Advanced SQL Quiz</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      15 questions covering window functions, ranking, LAG/LEAD, frames, cohorts, retention, RFM, EXPLAIN ANALYZE, and views.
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
            onClick={() => navigate("/learning/data-analytics/sql-joins-subqueries-business-data-analysis")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M10 — SQL Joins, Subqueries &amp; Business Data Analysis</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/python-programming-essentials-for-analysts")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M12 — Python Programming Essentials for Analysts</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
