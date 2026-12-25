import React, { useState } from "react";
import {
  Briefcase,
  Code2,
  ClipboardCheck,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";

const DOMAIN_KPIS = [
  { domain: "Marketing", objective: "Campaign effectiveness & acquisition efficiency", kpis: "CTR, CPC, CPA, CAC, ROAS, Marketing ROI" },
  { domain: "Sales", objective: "Revenue generation & pipeline velocity", kpis: "Revenue Growth, Stage Conversion, Win Rate, Pipeline Coverage, Target Achievement" },
  { domain: "Customer", objective: "Customer value & retention", kpis: "RFM Segments, Retention Rate, Churn Rate, CLV (ARPU * Margin / Churn)" },
  { domain: "Product", objective: "Adoption, engagement & retention", kpis: "Activation Rate, Funnel Conversion, Cohort Retention, DAU/MAU Stickiness" },
  { domain: "Finance", objective: "Profitability, budget control & liquidity", kpis: "Gross/Operating/Net Margin, Budget & Cost Variance, Operating Cash Flow" },
  { domain: "Operations", objective: "Process throughput & service quality", kpis: "Productivity, Median & P90 TAT, SLA Compliance, First-Pass Yield" },
  { domain: "Supply Chain", objective: "Availability & working capital balance", kpis: "Inventory Turnover, DIO, Stockout Rate, Supplier OTD & Fill Rate" },
  { domain: "Human Resources", objective: "Hiring efficiency & workforce retention", kpis: "Recruitment Funnel, Time to Hire/Fill, Turnover Rate, Cost per Hire" },
  { domain: "Healthcare", objective: "Patient flow & operational capacity", kpis: "Patient Volume, Median Wait Time, Bed Occupancy, LOS, Readmission Rate" },
  { domain: "E-Commerce", objective: "Conversion & order unit economics", kpis: "Conversion Rate, Cart Abandonment, AOV, Support/Confidence/Lift, Order Contribution" },
];

const CODE_SNIPPETS = [
  {
    title: "1. E-Commerce Monthly Revenue & Orders (SQL)",
    code: `SELECT
    EXTRACT(YEAR FROM order_date) AS year,
    EXTRACT(MONTH FROM order_date) AS month,
    SUM(net_revenue) AS monthly_revenue,
    COUNT(DISTINCT order_id) AS total_orders
FROM orders
WHERE order_status = 'Completed'
GROUP BY
    EXTRACT(YEAR FROM order_date),
    EXTRACT(MONTH FROM order_date)
ORDER BY year, month;`,
  },
  {
    title: "2. Repeat Customer Rate (SQL CTE)",
    code: `WITH customer_orders AS (
    SELECT
        customer_id,
        COUNT(DISTINCT order_id) AS order_count
    FROM orders
    WHERE order_status = 'Completed'
    GROUP BY customer_id
)
SELECT
    COUNT(*) AS total_customers,
    SUM(CASE WHEN order_count > 1 THEN 1 ELSE 0 END) AS repeat_customers
FROM customer_orders;`,
  },
  {
    title: "3. HR Departures & Active Headcount by Department (SQL)",
    code: `SELECT
    department,
    COUNT(CASE WHEN employment_status = 'Active' THEN 1 END) AS active_employees,
    COUNT(CASE WHEN exit_date IS NOT NULL THEN 1 END) AS employees_left
FROM employees
GROUP BY department
ORDER BY active_employees DESC;`,
  },
  {
    title: "4. E-Commerce KPI Validation Pipeline (Python / Pandas)",
    code: `import pandas as pd

orders = pd.read_csv("orders.csv")
required_columns = {"order_id", "customer_id", "order_status", "net_revenue"}
missing = required_columns.difference(orders.columns)
if missing:
    raise ValueError(f"Missing required columns: {sorted(missing)}")

completed = orders[orders["order_status"].eq("Completed")].copy()
completed["net_revenue"] = pd.to_numeric(completed["net_revenue"], errors="coerce")
completed = completed.dropna(subset=["net_revenue", "order_id", "customer_id"])

total_revenue = completed["net_revenue"].sum()
total_orders = completed["order_id"].nunique()
aov = total_revenue / total_orders`,
  },
];

const LAB_TASKS = [
  "Lab A (E-Commerce): Calculate Revenue, AOV, Monthly Trend, and Category/Region breakdown",
  "Lab A (E-Commerce): Analyze New vs. Returning customers and Repeat Purchase Rate",
  "Lab A (E-Commerce): Build 5-stage Conversion Funnel (Visit -> Product -> Cart -> Checkout -> Purchase)",
  "Lab A (E-Commerce): Identify loss-making promotions using Order Contribution",
  "Lab A (E-Commerce): Compare Acquisition Channels by CAC and Conversion Rate",
  "Lab B (HR): Calculate Active Headcount by Department, Location & Role",
  "Lab B (HR): Compute Turnover Rate and early-tenure (<6 months) departure clusters",
  "Lab B (HR): Build 6-stage Recruitment Funnel & Offer Acceptance Rate",
  "Lab B (HR): Evaluate Time to Fill, Time to Hire, and Cost per Hire by Source",
  "KPI Governance: Document formulas, denominators & owners in a KPI Dictionary",
];

const QUIZ_QUESTIONS = [
  {
    q: "1. A marketing campaign generates ₹4 lakh in attributed revenue after spending ₹1 lakh. What is its ROAS?",
    options: ["0.25x", "2x", "4x", "400%"],
    answer: 2,
    explanation: "ROAS = Attributed Revenue / Advertising Spend = 4,00,000 / 1,00,000 = 4 (4x).",
  },
  {
    q: "2. A company begins a month with 5,000 customers and loses 250. What is its period churn rate?",
    options: ["2.5%", "5.0%", "10.0%", "20.0%"],
    answer: 1,
    explanation: "Churn Rate = (250 / 5,000) * 100 = 5.0%.",
  },
  {
    q: "3. A company has a sales target of ₹40 lakh and achieves ₹36 lakh. What is its target achievement?",
    options: ["80%", "85%", "90%", "95%"],
    answer: 2,
    explanation: "Target Achievement = (36 / 40) * 100 = 90%.",
  },
  {
    q: "4. An organization spends ₹80,000 to recruit 40 employees. What is its cost per hire?",
    options: ["₹1,000", "₹2,000", "₹4,000", "₹20,000"],
    answer: 1,
    explanation: "Cost per Hire = 80,000 / 40 = ₹2,000.",
  },
  {
    q: "5. A warehouse has annual COGS of ₹60 lakh and average inventory of ₹10 lakh. What is its inventory turnover?",
    options: ["3", "6", "10", "60"],
    answer: 1,
    explanation: "Inventory Turnover = COGS / Average Inventory = 60 / 10 = 6 turns per year.",
  },
  {
    q: "6. A retailer generates ₹12 lakh in revenue from 2,400 completed orders. What is its Average Order Value (AOV)?",
    options: ["₹200", "₹400", "₹500", "₹600"],
    answer: 2,
    explanation: "AOV = 12,00,000 / 2,400 = ₹500.",
  },
  {
    q: "7. Which phenomenon occurs when an aggregate trend reverses after segmenting the data into underlying groups?",
    options: ["Cohort Drift", "Simpson's Paradox", "Data Blending", "Zero-Baseline Error"],
    answer: 1,
    explanation: "Simpson's Paradox happens when combined group totals mask or reverse the true subgroup relationship.",
  },
  {
    q: "8. Why is a shorter hospital Length of Stay (LOS) not automatically proof of better healthcare quality?",
    options: [
      "LOS cannot be measured in days",
      "Premature discharge can increase unplanned readmissions or harm clinical outcomes",
      "Bed occupancy is always 100%",
      "LOS is a marketing KPI",
    ],
    answer: 1,
    explanation: "LOS must be interpreted alongside clinical context and readmission rates.",
  },
];

export default function DataAnalyticsIndustryAnalyticsSections() {
  const [activeTab, setActiveTab] = useState("domains");
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [checkedLab, setCheckedLab] = useState({});
  const [answers, setAnswers] = useState({});

  const handleCopy = (idx, code) => {
    navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const toggleLab = (idx) => {
    setCheckedLab((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedLabCount = Object.values(checkedLab).filter(Boolean).length;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const tabs = [
    { id: "domains", label: "10-Domain KPI Explorer", icon: Briefcase },
    { id: "code", label: "SQL & Python KPIs", icon: Code2 },
    { id: "lab", label: `Dual-Domain Lab (${completedLabCount}/10)`, icon: ClipboardCheck },
    { id: "quiz", label: "KPI Problem-Solving (8 Qs)", icon: HelpCircle },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#FAFAFA]/70 px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#111111]">
          DA M26 Cross-Industry Analytics Workbench
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] mt-1">
          Explore KPIs across 10 business domains, copy SQL/Python KPI queries, track the E-Commerce &amp; HR labs, and solve KPI problems.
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
        {activeTab === "domains" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Industry / Function</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Primary Objective</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Core KPIs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {DOMAIN_KPIS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAFA]/60">
                    <td className="py-2.5 px-3 font-bold text-[#111111]">{row.domain}</td>
                    <td className="py-2.5 px-3 text-[#555555]">{row.objective}</td>
                    <td className="py-2.5 px-3 text-emerald-800 font-medium">{row.kpis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "code" && (
          <div className="space-y-4">
            {CODE_SNIPPETS.map((snippet, idx) => (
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

        {activeTab === "lab" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#555555]">
                Complete both Lab A (E-Commerce) and Lab B (Human Resources) analytical dashboards.
              </p>
              <button
                onClick={() => setCheckedLab({})}
                className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {LAB_TASKS.map((item, idx) => {
                const checked = !!checkedLab[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => toggleLab(idx)}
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
