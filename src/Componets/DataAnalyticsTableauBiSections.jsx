import React, { useState } from "react";
import {
  Layers,
  Code2,
  ClipboardCheck,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";

const BI_COMPARISON = [
  {
    feature: "Primary Strength",
    tableau: "Deep visual exploration & flexible chart authoring",
    powerbi: "Integrated semantic modeling, DAX & Microsoft ecosystem",
    looker: "Fast web-based marketing & GA4/Ads reporting",
  },
  {
    feature: "Data Preparation",
    tableau: "Tableau Prep Builder + Data Source relationships/joins",
    powerbi: "Power Query (M language) + Star Schema modeling",
    looker: "Light calculated fields & data blending",
  },
  {
    feature: "Calculation Engine",
    tableau: "Calculated Fields, Table Calcs, FIXED/INCLUDE/EXCLUDE LOD",
    powerbi: "DAX (row/filter context, Time Intelligence, CALCULATE)",
    looker: "Standard row/aggregate calculated fields",
  },
  {
    feature: "Distribution",
    tableau: "Tableau Cloud / Tableau Server (.twbx / .hyper)",
    powerbi: "Power BI Service & Apps (.pbix)",
    looker: "Google Workspace web link sharing",
  },
];

const CALC_SNIPPETS = [
  {
    title: "1. FIXED LOD — Customer Lifetime Sales",
    code: `{ FIXED [Customer Name] : SUM([Sales]) }`,
  },
  {
    title: "2. INCLUDE LOD — Customer-Level Detail Inside Regional View",
    code: `{ INCLUDE [Customer Name] : SUM([Sales]) }`,
  },
  {
    title: "3. EXCLUDE LOD — Category Total Independent of Region",
    code: `{ EXCLUDE [Region] : SUM([Sales]) }`,
  },
  {
    title: "4. Dynamic Metric Parameter Switcher (Tableau)",
    code: `CASE [Select Metric]
    WHEN "Sales" THEN SUM([Sales])
    WHEN "Profit" THEN SUM([Profit])
    WHEN "Quantity" THEN SUM([Quantity])
END`,
  },
  {
    title: "5. Cumulative Running Sales (Table Calculation)",
    code: `RUNNING_SUM(SUM([Sales]))`,
  },
];

const LAB_DELIVERABLES = [
  "Tableau workbook (.twbx) with 7 Superstore worksheets",
  "Power BI project (.pbix) reproducing the same KPIs",
  "Cleaned retail dataset with validated totals & negative profits",
  "Executive dashboard screenshots (Tableau + Power BI)",
  "Calculated-field documentation (Margin, AOV, Customer Count)",
  "LOD expression documentation (FIXED customer sales)",
  "Tableau vs. Power BI comparison report",
  "Written business insights & management recommendations",
];

const QUIZ_QUESTIONS = [
  {
    q: "1. Which Tableau feature calculates a value at an explicitly specified level of detail?",
    options: ["Table calculation", "FIXED LOD", "Filter action", "Parameter"],
    answer: 1,
    explanation: "FIXED LOD calculates at the exact dimension(s) specified in the expression, independent of the dimensions in the view.",
  },
  {
    q: "2. What is the primary difference between an extract and a live connection?",
    options: [
      "An extract stores a snapshot of data",
      "A live connection always copies all data",
      "An extract cannot be refreshed",
      "A live connection only supports Excel",
    ],
    answer: 0,
    explanation: "An extract (.hyper) stores a fast local/cloud snapshot of data, whereas a live connection queries the source directly.",
  },
  {
    q: "3. What does a parameter do by itself?",
    options: [
      "Automatically removes unwanted rows",
      "Automatically joins two tables",
      "Provides a user-controlled value for calculations or other features",
      "Always creates a dashboard filter",
    ],
    answer: 2,
    explanation: "A parameter is an independent user-controlled input; it affects the view only when referenced in a calculation, filter, or reference line.",
  },
  {
    q: "4. Which Tableau feature helps calculate a cumulative sales total across monthly values in a view?",
    options: ["RUNNING_SUM", "COUNTD", "FIXED", "UPPER"],
    answer: 0,
    explanation: "RUNNING_SUM(SUM([Sales])) is a table calculation that computes cumulative totals across the view.",
  },
  {
    q: "5. What is the main purpose of a set?",
    options: [
      "To define a subset of dimension members",
      "To publish a workbook",
      "To change the data type",
      "To connect to a database",
    ],
    answer: 0,
    explanation: "Sets classify dimension members into IN and OUT subsets based on conditions (e.g., Top 10 Customers) or manual selection.",
  },
  {
    q: "6. Which feature can make selecting a region in one worksheet filter another worksheet?",
    options: ["Filter action", "Extract refresh", "Data type conversion", "Union"],
    answer: 0,
    explanation: "Dashboard Filter Actions propagate user selections from one source sheet to target sheets.",
  },
  {
    q: "7. What does a union do?",
    options: [
      "Combines rows from compatible datasets",
      "Calculates averages",
      "Removes duplicated columns automatically",
      "Creates a geographic hierarchy",
    ],
    answer: 0,
    explanation: "A union vertically appends rows from tables/files with matching column structures (e.g., Sales_2024 + Sales_2025).",
  },
  {
    q: "8. Why is an AVG of group-level averages potentially misleading?",
    options: [
      "Because averages cannot be calculated in Tableau",
      "Because groups may contain different numbers of records",
      "Because dimensions cannot contain numbers",
      "Because AVG always returns a percentage",
    ],
    answer: 1,
    explanation: "Unweighted averages of group averages ignore group sizes (Simpson's/weighting effect), producing a different result from the true overall average.",
  },
];

export default function DataAnalyticsTableauBiSections() {
  const [activeTab, setActiveTab] = useState("compare");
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
    { id: "compare", label: "BI Platform Matrix", icon: Layers },
    { id: "calcs", label: "LOD & Table Calcs", icon: Code2 },
    { id: "lab", label: `Dual-BI Lab (${completedLabCount}/8)`, icon: ClipboardCheck },
    { id: "quiz", label: "M25 Assessment (8 Qs)", icon: HelpCircle },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#FAFAFA]/70 px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#111111]">
          DA M25 Tableau &amp; Modern BI Interactive Workbench
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] mt-1">
          Compare Tableau, Power BI, and Looker Studio, copy LOD/Parameter formulas, track the dual-platform lab, and complete the assessment.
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
        {activeTab === "compare" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Dimension</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Tableau</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Microsoft Power BI</th>
                  <th className="py-2.5 px-3 font-semibold text-[#111111]">Looker Studio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {BI_COMPARISON.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAFAFA]/60">
                    <td className="py-2.5 px-3 font-bold text-[#111111]">{row.feature}</td>
                    <td className="py-2.5 px-3 text-[#555555]">{row.tableau}</td>
                    <td className="py-2.5 px-3 text-[#555555]">{row.powerbi}</td>
                    <td className="py-2.5 px-3 text-[#555555]">{row.looker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "calcs" && (
          <div className="space-y-4">
            {CALC_SNIPPETS.map((snippet, idx) => (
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
                Track deliverables for your Tableau (<code className="px-1 py-0.5 bg-[#F4F4F5] rounded">.twbx</code>) + Power BI (<code className="px-1 py-0.5 bg-[#F4F4F5] rounded">.pbix</code>) dual-platform lab.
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
              {LAB_DELIVERABLES.map((item, idx) => {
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
