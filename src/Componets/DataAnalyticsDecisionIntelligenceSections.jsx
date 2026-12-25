import React, { useState } from "react";
import {
  MessageSquare,
  Calculator,
  ShieldAlert,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";

const STORY_FRAMEWORKS = [
  {
    name: "What – So What – Now What",
    bestFor: "Quick management updates",
    flow: "Observation (Retention fell 82% -> 74%) -> Business impact (higher CAC pressure) -> Pilot retention action",
  },
  {
    name: "SCQA",
    bestFor: "Complex business problems",
    flow: "Situation -> Complication (Revenue fell despite higher ad spend) -> Question -> Evidence-backed Answer",
  },
  {
    name: "Pyramid Principle",
    bestFor: "Time-constrained board decks",
    flow: "Lead with Recommendation first -> Group supporting findings -> Back each with data",
  },
  {
    name: "Problem – Evidence – Solution",
    bestFor: "Investment & pilot proposals",
    flow: "Problem -> Evidence -> Root Cause -> Options -> Financial Impact -> Measurement Plan",
  },
];

const AI_VALIDATION_STAGES = [
  "1. Verify Source: Confirm table names, date ranges, and reporting period match the task.",
  "2. Verify Logic: Inspect joins, filters, denominators, and aggregation grain (no double-counting).",
  "3. Execute Code: Run generated SQL/Python/DAX in an approved environment with real data.",
  "4. Reconcile Totals: Compare totals against trusted KPI baselines or independent queries.",
  "5. Check Interpretations: Ensure narrative claims match actual numbers (no correlation = causation leaps).",
  "6. Audit for Confabulation: Remove any invented statistics, non-existent columns, or fabricated citations.",
];

const PYTHON_AUTOMATION_SNIPPET = `from pathlib import Path
import pandas as pd

def create_daily_sales_report(input_file: str, output_file: str) -> None:
    source = Path(input_file)
    if not source.is_file():
        raise FileNotFoundError(f"Input file not found: {source}")

    df = pd.read_csv(source)
    required = {"Order Date", "Order ID", "Sales", "Profit"}
    missing = required.difference(df.columns)
    if missing:
        raise ValueError(f"Missing required columns: {sorted(missing)}")

    df["Order Date"] = pd.to_datetime(df["Order Date"], errors="coerce")
    df["Sales"] = pd.to_numeric(df["Sales"], errors="coerce")
    df["Profit"] = pd.to_numeric(df["Profit"], errors="coerce")
    if df[["Order Date", "Sales", "Profit"]].isna().any().any():
        raise ValueError("Invalid dates or numeric values detected.")

    report = (
        df.groupby(df["Order Date"].dt.date)
        .agg(total_sales=("Sales", "sum"), total_profit=("Profit", "sum"), total_orders=("Order ID", "nunique"))
        .reset_index()
    )
    Path(output_file).parent.mkdir(parents=True, exist_ok=True)
    report.to_csv(output_file, index=False)`;

const QUIZ_QUESTIONS = [
  {
    q: "1. What is the main difference between information and insight?",
    options: [
      "Information is always more accurate",
      "Insight interprets information to reveal meaningful implications",
      "Insight is raw data",
      "They mean exactly the same thing",
    ],
    answer: 1,
    explanation: "Information summarizes what happened; insight explains why it matters and what patterns drive it.",
  },
  {
    q: "2. Which framework asks What, So What and Now What?",
    options: ["SCQA", "What–So What–Now What", "Monte Carlo", "Pyramid data model"],
    answer: 1,
    explanation: "What–So What–Now What moves cleanly from observation to business implication to recommended action.",
  },
  {
    q: "3. Which metric estimates how long an initial investment takes to recover?",
    options: ["Profit margin", "Confidence interval", "Payback period", "Market share"],
    answer: 2,
    explanation: "Payback Period = Initial Investment / Annual Net Cash Inflow.",
  },
  {
    q: "4. What does NPV account for?",
    options: [
      "Only initial costs",
      "The time value of money in projected cash flows",
      "Only monthly revenue",
      "Only employee productivity",
    ],
    answer: 1,
    explanation: "Net Present Value discounts future cash flows by the discount rate r to reflect the time value of money.",
  },
  {
    q: "5. What does a decision tree represent?",
    options: [
      "Only historical business data",
      "Decisions, uncertain events and possible outcomes",
      "Only data visualizations",
      "A database schema",
    ],
    answer: 1,
    explanation: "Decision trees model decision nodes, chance nodes (probabilities), and financial/operational outcomes.",
  },
  {
    q: "6. What is the primary purpose of sensitivity analysis?",
    options: [
      "To remove all uncertainty",
      "To examine the effect of changing assumptions",
      "To publish dashboards",
      "To anonymize all records",
    ],
    answer: 1,
    explanation: "Sensitivity analysis tests how changing one or two key assumptions shifts projected ROI, profit, or NPV.",
  },
  {
    q: "7. What is the objective function in linear programming?",
    options: [
      "The quantity to maximize or minimize",
      "The list of database tables",
      "A data-quality rule",
      "A presentation title",
    ],
    answer: 0,
    explanation: "The objective function defines the target to maximize (e.g., profit Z = 50x + 40y) or minimize (e.g., cost).",
  },
  {
    q: "8. Which is a useful automation reliability practice?",
    options: [
      "Ignoring errors",
      "Duplicating records after each run",
      "Logging executions and validating inputs",
      "Removing all monitoring",
    ],
    answer: 2,
    explanation: "Reliable automation validates inputs, logs runs/errors, and stays idempotent.",
  },
  {
    q: "9. Why should AI-generated SQL be independently checked?",
    options: [
      "AI always produces invalid SQL",
      "Generated queries can contain incorrect logic or assumptions",
      "SQL cannot be tested",
      "AI cannot understand table names",
    ],
    answer: 1,
    explanation: "AI can hallucinate columns, use the wrong SQL dialect, or join keys in ways that double-count revenue.",
  },
  {
    q: "10. What is the safest general approach for using confidential business data with AI?",
    options: [
      "Upload the complete database to any chatbot",
      "Share credentials with the AI",
      "Use approved tools and minimize sensitive information",
      "Disable all data validation",
    ],
    answer: 2,
    explanation: "Classify data, redact/aggregate sensitive fields, and use only organization-approved AI environments.",
  },
  {
    q: "11. Does correlation automatically establish causation?",
    options: ["Yes", "No", "Only in large datasets", "Only when visualized"],
    answer: 1,
    explanation: "Observed correlation can be driven by confounding variables, seasonality, or selection effects.",
  },
  {
    q: "12. What is Monte Carlo simulation used for?",
    options: [
      "Creating static reports only",
      "Repeatedly sampling uncertain inputs to examine possible outcomes",
      "Removing uncertainty entirely",
      "Replacing all business decisions",
    ],
    answer: 1,
    explanation: "Monte Carlo simulation runs thousands of random trials across input distributions to quantify outcome risk.",
  },
];

export default function DataAnalyticsDecisionIntelligenceSections() {
  const [activeTab, setActiveTab] = useState("story");
  const [impact, setImpact] = useState(5);
  const [urgency, setUrgency] = useState(4);
  const [confidence, setConfidence] = useState(5);
  const [actionability, setActionability] = useState(4);
  const [reach, setReach] = useState(5);
  const [copied, setCopied] = useState(false);
  const [answers, setAnswers] = useState({});

  const priorityScore = (
    0.3 * impact +
    0.2 * urgency +
    0.2 * confidence +
    0.2 * actionability +
    0.1 * reach
  ).toFixed(2);

  const score = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(PYTHON_AUTOMATION_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const tabs = [
    { id: "story", label: "Storytelling & Priority", icon: MessageSquare },
    { id: "finance", label: "ROI / NPV / EMV & LP", icon: Calculator },
    { id: "ai", label: "AI Guardrails & Automation", icon: ShieldAlert },
    { id: "quiz", label: "M27 Assessment (12 Qs)", icon: HelpCircle },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#FAFAFA]/70 px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#111111]">
          DA M27 Decision Intelligence &amp; Responsible AI Workbench
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] mt-1">
          Calculate insight priority scores, review ROI/NPV/EMV decision models, audit AI outputs, and complete the 12-question assessment.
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
        {activeTab === "story" && (
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Framework</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Best For</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Narrative Flow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {STORY_FRAMEWORKS.map((f, idx) => (
                    <tr key={idx} className="hover:bg-[#FAFAFA]/60">
                      <td className="py-2.5 px-3 font-bold text-[#111111]">{f.name}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">{f.bestFor}</td>
                      <td className="py-2.5 px-3 text-[#555555]">{f.flow}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-[#111111]">
                  Interactive Insight Priority Calculator (P = 0.30I + 0.20U + 0.20C + 0.20A + 0.10R)
                </h3>
                <span className="px-3 py-1 rounded-full bg-[#111111] text-white text-xs font-bold">
                  Score: {priorityScore} / 5.00
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
                {[
                  { label: "Impact (30%)", val: impact, set: setImpact },
                  { label: "Urgency (20%)", val: urgency, set: setUrgency },
                  { label: "Confidence (20%)", val: confidence, set: setConfidence },
                  { label: "Actionability (20%)", val: actionability, set: setActionability },
                  { label: "Reach (10%)", val: reach, set: setReach },
                ].map((dim, i) => (
                  <label key={i} className="bg-white p-2.5 rounded-lg border border-[#E5E5E5] space-y-1">
                    <span className="font-semibold text-[#555555] block">{dim.label}: {dim.val}</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={dim.val}
                      onChange={(e) => dim.set(Number(e.target.value))}
                      className="w-full accent-stone-900"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "finance" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-4 rounded-xl border border-[#E5E5E5] space-y-2">
              <h3 className="font-bold text-[#111111]">Financial Evaluation Formulas</h3>
              <ul className="space-y-1.5 text-[#555555]">
                <li><strong>ROI:</strong> ((Total Benefits - Total Costs) / Investment Cost) * 100</li>
                <li><strong>Payback Period:</strong> Initial Investment / Annual Net Cash Inflow</li>
                <li><strong>NPV:</strong> Sum(CF_t / (1 + r)^t) - C_0</li>
                <li><strong>Example (30L invest, 15L/yr, 3 yrs, 10%):</strong> Payback = 2.0 yrs, ROI = 50%, NPV = ~₹7.30L</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-[#E5E5E5] space-y-2">
              <h3 className="font-bold text-[#111111]">Decision Tree (EMV) &amp; Linear Optimization</h3>
              <ul className="space-y-1.5 text-[#555555]">
                <li><strong>EMV:</strong> Sum(P_i * V_i) = (0.55 * 10L) + (0.45 * -3L) = <strong>+₹4.15L</strong></li>
                <li><strong>LP Objective:</strong> Maximize Z = 50x + 40y</li>
                <li><strong>Constraints:</strong> 2x + y &lt;= 100 (Labor), x + 2y &lt;= 80 (Machine)</li>
                <li><strong>Optimal Mix:</strong> x = 40, y = 20 -&gt; Max Profit = <strong>₹2,800</strong></li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === "ai" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {AI_VALIDATION_STAGES.map((stage, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 text-xs sm:text-sm text-[#111111]">
                  {stage}
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-[#E5E5E5] overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2 bg-[#FAFAFA] border-b border-[#E5E5E5]">
                <span className="text-xs sm:text-sm font-semibold text-[#111111]">
                  Validated Python Daily Sales Automation Pipeline
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
                >
                  {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <pre className="p-3.5 text-xs bg-[#111111] text-neutral-100 overflow-x-auto leading-relaxed">
                <code>{PYTHON_AUTOMATION_SNIPPET}</code>
              </pre>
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
