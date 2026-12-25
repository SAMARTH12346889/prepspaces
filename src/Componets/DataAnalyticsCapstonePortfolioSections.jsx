import React, { useState } from "react";
import {
  Award,
  FolderGit2,
  Code2,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";

const CAPSTONE_MATRIX = [
  {
    name: "Capstone 1: Enterprise Sales BI",
    stakeholders: "Sales & Finance Managers",
    techniques: "Power Query, SQL Validation, Star Schema, DAX",
    output: "3-Dashboard Sales & Finance BI (.pbix)",
  },
  {
    name: "Capstone 2: E-Commerce Analytics",
    stakeholders: "Growth & Product Managers",
    techniques: "RFM, Cohort Retention, CLV, Funnels, Market Basket",
    output: "Customer & Product Intelligence System",
  },
  {
    name: "Capstone 3: Executive Decision System",
    stakeholders: "CEO, CFO, COO & Board",
    techniques: "Balanced Scorecard, Forecasting, Scenarios, RLS/OLS",
    output: "4-Dashboard Cross-Departmental Executive BI",
  },
];

const PORTFOLIO_CHECKLIST = [
  "3 distinct capstone repositories/folders on GitHub with clean structure",
  "Business Requirements Document (BRD) & KPI Dictionary in each project",
  "SQL data validation scripts (duplicate keys, orphan FKs, net sales checks)",
  "Reproducible Python/Pandas notebooks (EDA, RFM, Cohorts, Forecasting)",
  "Working Power BI (.pbix) files with documented Star Schema & DAX measures",
  "High-resolution dashboard screenshots embedded directly in README.md",
  "3 standalone 11-section written Case Studies with honest limitations",
  "Executive slide presentation + concise 1-page management summary",
  "Quantified, truthful project bullets on Data Analyst resume (no invented metrics)",
  "Completed timed mock assessments (SQL, Excel, Python, Power BI, Business Case)",
];

const INTERVIEW_SNIPPETS = [
  {
    title: "SQL: Second-Highest Distinct Salary",
    code: `SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
  },
  {
    title: "SQL: Rank Employees Within Each Department",
    code: `SELECT
    employee_id,
    department,
    salary,
    DENSE_RANK() OVER (
        PARTITION BY department
        ORDER BY salary DESC
    ) AS salary_rank
FROM employees;`,
  },
  {
    title: "Python: Validated Average Sales by Region",
    code: `import pandas as pd

df = pd.read_csv("sales.csv")
required = {"region", "sales"}
missing = required.difference(df.columns)
if missing:
    raise ValueError(f"Missing columns: {sorted(missing)}")

df["sales"] = pd.to_numeric(df["sales"], errors="coerce")
result = (
    df.dropna(subset=["region", "sales"])
      .groupby("region")["sales"]
      .mean()
      .sort_values(ascending=False)
)`,
  },
  {
    title: "DAX: Calculated Column vs. Measure",
    code: `// Calculated Column (evaluated per row at refresh, stored in RAM)
Row Profit = FactSales[Revenue] - FactSales[Cost]

// Measure (evaluated dynamically at query time under Filter Context)
Total Profit = SUM(FactSales[Revenue]) - SUM(FactSales[Cost])`,
  },
];

const QUIZ_QUESTIONS = [
  {
    q: "1. In Power Query, what is the difference between Append and Merge?",
    options: [
      "Append joins columns by key; Merge stacks rows vertically",
      "Append stacks rows from compatible tables; Merge combines columns from related tables using a matching key",
      "They perform the exact same operation",
      "Merge deletes duplicate rows automatically",
    ],
    answer: 1,
    explanation: "Append combines rows (e.g., Jan + Feb sales), while Merge joins columns horizontally on matching keys (e.g., ProductID).",
  },
  {
    q: "2. Why must you define FactSales grain (e.g., one product line per transaction) before writing DAX?",
    options: [
      "To change theme colors",
      "To prevent overcounting orders, units, or revenue when aggregating",
      "To disable relationships",
      "To avoid using a Date table",
    ],
    answer: 1,
    explanation: "Knowing what one row represents prevents counting order-line items as distinct orders.",
  },
  {
    q: "3. In Capstone 2 RFM scoring, why is Recency score reversed (e.g., 6 - quantile)?",
    options: [
      "Because more days since last purchase is worse, so fewer days should earn a higher score (5)",
      "Because Python cannot sort dates",
      "Because Monetary value is always negative",
      "To hide inactive customers",
    ],
    answer: 0,
    explanation: "Lower recency days (purchased yesterday) indicates stronger engagement and should receive the highest R score (5).",
  },
  {
    q: "4. When is MAPE unsuitable as a forecast accuracy metric?",
    options: [
      "When forecasts are monthly",
      "When actual values are zero or very close to zero",
      "When using Python",
      "When comparing two regions",
    ],
    answer: 1,
    explanation: "MAPE divides by Actual_i, so zeros or near-zero actuals cause division-by-zero or extreme distortion.",
  },
  {
    q: "5. What is the primary difference between a Calculated Column and a Measure in Power BI?",
    options: [
      "Calculated columns use SQL; Measures use Python",
      "Calculated columns are computed row-by-row at refresh and stored; Measures are computed dynamically at query time under Filter Context",
      "Measures cannot use SUM()",
      "Calculated columns always bypass RLS",
    ],
    answer: 1,
    explanation: "Measures respond dynamically to slicers, rows, columns, and filter context without bloating model storage.",
  },
  {
    q: "6. In a business case where 'Revenue is growing 15% while Profit Margin falls 6 points', what should you investigate FIRST?",
    options: [
      "Change the dashboard font",
      "Decompose COGS, discounts, product mix, returns, shipping, and regional margins",
      "Delete unprofitable products from the dataset",
      "Assume marketing caused the issue",
    ],
    answer: 1,
    explanation: "Decomposing revenue vs. cost drivers isolates whether discounting, product mix, or rising costs compressed margin.",
  },
  {
    q: "7. What are the duration and passing score for Microsoft Exam PL-300?",
    options: [
      "60 minutes, 500/1000",
      "100 minutes, 700/1000",
      "120 minutes, 800/1000",
      "90 minutes, 600/1000",
    ],
    answer: 1,
    explanation: "Microsoft specifies a 100-minute exam duration and a passing score of 700 out of 1,000.",
  },
  {
    q: "8. Which item should NEVER be committed to a public GitHub analytics portfolio?",
    options: [
      "README.md with dashboard screenshots",
      "SQL validation queries",
      "Real customer PII, employee compensation, API keys, or database passwords",
      "A KPI dictionary",
    ],
    answer: 2,
    explanation: "Always use synthetic or properly authorized datasets and keep credentials/PII out of repositories via .gitignore.",
  },
];

export default function DataAnalyticsCapstonePortfolioSections() {
  const [activeTab, setActiveTab] = useState("capstones");
  const [checkedPortfolio, setCheckedPortfolio] = useState({});
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [answers, setAnswers] = useState({});

  const togglePortfolio = (idx) => {
    setCheckedPortfolio((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopy = (idx, code) => {
    navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const completedCount = Object.values(checkedPortfolio).filter(Boolean).length;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const tabs = [
    { id: "capstones", label: "3-Capstone Matrix", icon: Award },
    { id: "portfolio", label: `Portfolio Checklist (${completedCount}/10)`, icon: FolderGit2 },
    { id: "interviews", label: "SQL/Python/DAX Drills", icon: Code2 },
    { id: "quiz", label: "PL-300 & Case Quiz (8 Qs)", icon: HelpCircle },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#FAFAFA]/70 px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#111111]">
          DA M28 Capstone, Portfolio &amp; Interview Readiness Workbench
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] mt-1">
          Track your three capstones, verify GitHub portfolio completeness, practice SQL/Python/DAX interview drills, and test PL-300 readiness.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5]"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {activeTab === "capstones" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Capstone</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Primary Stakeholders</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Core Techniques</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Deliverable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {CAPSTONE_MATRIX.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAFA]/60">
                    <td className="py-2.5 px-3 font-bold text-[#111111]">{row.name}</td>
                    <td className="py-2.5 px-3 text-[#555555]">{row.stakeholders}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-medium">{row.techniques}</td>
                    <td className="py-2.5 px-3 text-[#555555]">{row.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "portfolio" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#555555]">
                Verify all 10 industry-ready GitHub portfolio &amp; career deliverables.
              </p>
              <button
                onClick={() => setCheckedPortfolio({})}
                className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {PORTFOLIO_CHECKLIST.map((item, idx) => {
                const checked = !!checkedPortfolio[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => togglePortfolio(idx)}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      checked
                        ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                        : "bg-white border-[#E5E5E5] hover:bg-[#FAFAFA] text-[#111111]"
                    }`}
                  >
                    <CheckCircle2
                      size={16}
                      className={`mt-0.5 shrink-0 ${checked ? "text-emerald-600" : "text-neutral-300"}`}
                    />
                    <span className="text-xs sm:text-sm leading-snug">
                      {idx + 1}. {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "interviews" && (
          <div className="space-y-4">
            {INTERVIEW_SNIPPETS.map((snippet, idx) => (
              <div key={idx} className="rounded-xl border border-[#E5E5E5] overflow-hidden">
                <div className="flex items-center justify-between px-3.5 py-2 bg-[#FAFAFA] border-b border-[#E5E5E5]">
                  <span className="text-xs sm:text-sm font-semibold text-[#111111]">{snippet.title}</span>
                  <button
                    onClick={() => handleCopy(idx, snippet.code)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
                  >
                    {copiedIdx === idx ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                    <span>{copiedIdx === idx ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-3.5 text-xs bg-[#111111] text-neutral-100 overflow-x-auto leading-relaxed">
                  <code>{snippet.code}</code>
                </pre>
              </div>
            ))}
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
              <span className="text-xs sm:text-sm font-semibold text-[#111111]">
                Score: {score} / {QUIZ_QUESTIONS.length}
              </span>
              <button
                onClick={() => setAnswers({})}
                className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset Quiz
              </button>
            </div>
            {QUIZ_QUESTIONS.map((item, qIdx) => {
              const selected = answers[qIdx];
              const isAnswered = selected !== undefined;
              return (
                <div key={qIdx} className="p-4 rounded-xl border border-[#E5E5E5] space-y-2.5">
                  <p className="text-xs sm:text-sm font-semibold text-[#111111]">{item.q}</p>
                  <div className="grid grid-cols-1 gap-2">
                    {item.options.map((opt, oIdx) => {
                      const isThis = selected === oIdx;
                      const isRight = item.answer === oIdx;
                      let btnStyle = "border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#555555]";
                      if (isAnswered) {
                        if (isRight) btnStyle = "border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold";
                        else if (isThis) btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                      }
                      return (
                        <button
                          key={oIdx}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs sm:text-sm transition-colors cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isRight && <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />}
                          {isAnswered && isThis && !isRight && <XCircle size={15} className="text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="text-xs text-[#555555] bg-[#FAFAFA] p-2.5 rounded-lg border border-[#E5E5E5]">
                      {item.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
