import React, { useState } from "react";
import {
  LayoutGrid,
  CheckSquare,
  Code2,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";

const VISUAL_MATRIX = [
  {
    question: "Compare categorical totals (Revenue by Category)",
    bestVisual: "Clustered Bar / Column Chart",
    keyRule: "Always start numeric axis at 0; use horizontal bars for long labels",
  },
  {
    question: "Track trends over continuous time (Monthly Sales)",
    bestVisual: "Line Chart / Area Chart",
    keyRule: "Sort month names by MonthNumber; limit lines to <= 4–5 series",
  },
  {
    question: "Explain sequential variance bridge (Profit Bridge)",
    bestVisual: "Waterfall Chart",
    keyRule: "Use Breakdown field to highlight positive/negative category drivers",
  },
  {
    question: "Correlate two numeric KPIs (Discount % vs. Margin %)",
    bestVisual: "Scatter Chart",
    keyRule: "Add Play Axis for time animation or Size for Revenue magnitude",
  },
  {
    question: "Compare two scales together (Revenue bars + Margin % line)",
    bestVisual: "Line and Clustered Column Chart",
    keyRule: "Clearly label primary and secondary Y-axes to avoid misreading",
  },
  {
    question: "Display hierarchical breakdown + rank shifts over time",
    bestVisual: "Ribbon Chart / Matrix",
    keyRule: "Ribbon shows rank changes; Matrix supports +/- drill & conditional formatting",
  },
  {
    question: "Root-cause exploration across multiple dimensions",
    bestVisual: "Decomposition Tree / Key Influencers",
    keyRule: "Use AI Splits (High/Low Value) to surface top drivers automatically",
  },
];

const QA_CHECKLIST_ITEMS = [
  { id: 1, group: "Layout & Hierarchy", text: "Page follows F/Z-pattern: summary KPIs at top, trends middle, detail bottom." },
  { id: 2, group: "Layout & Hierarchy", text: "Each page has <= 6–8 visuals with balanced whitespace and aligned grid." },
  { id: 3, group: "Layout & Hierarchy", text: "Consistent JSON theme applied (uniform font family, sizes, and brand palette)." },
  { id: 4, group: "Visual Accuracy", text: "All bar and column charts start their value axis at 0 (no truncated scales)." },
  { id: 5, group: "Visual Accuracy", text: "No 3D charts, overloaded pie/donut charts (>5 slices), or unnecessary gridlines." },
  { id: 6, group: "Visual Accuracy", text: "All date/month labels sort chronologically (Sort by Column configured)." },
  { id: 7, group: "Visual Accuracy", text: "Numbers formatted consistently (currency symbol, thousands separator, decimals)." },
  { id: 8, group: "Interactivity", text: "Slicers synced across relevant pages via View -> Sync slicers." },
  { id: 9, group: "Interactivity", text: "Visual interactions (Cross-Filter / Cross-Highlight / None) tuned per visual." },
  { id: 10, group: "Interactivity", text: "Drill-down hierarchies, Drill-through target pages, and Back buttons tested." },
  { id: 11, group: "Interactivity", text: "Report Page Tooltip tested on hover with compact layout and clear context." },
  { id: 12, group: "Dynamic UX", text: "Bookmarks have 'Data' unchecked when toggling visual display only." },
  { id: 13, group: "Dynamic UX", text: "Dynamic chart titles reflect active slicer/filter selections cleanly." },
  { id: 14, group: "Dynamic UX", text: "Field Parameters verified for metric and dimension switching." },
  { id: 15, group: "Accessibility", text: "Text-to-background contrast ratio meets >= 4.5:1 (no color-only status cues)." },
  { id: 16, group: "Accessibility", text: "Descriptive Alt Text added and logical Tab Order configured in Selection pane." },
  { id: 17, group: "Mobile & Service", text: "Dedicated Mobile Layout created for executive KPI pages." },
  { id: 18, group: "Mobile & Service", text: "Performance Analyzer run; slow visuals optimized before publishing to Service." },
];

const DAX_SNIPPETS = [
  {
    title: "1. Dynamic Report Title (SELECTEDVALUE + ISFILTERED)",
    code: `Dynamic Sales Title =
VAR _Region = SELECTEDVALUE(DimRegion[RegionName], "All Regions")
VAR _Year = SELECTEDVALUE(DimDate[Year], "All Years")
RETURN
"Revenue & Profit Performance — " & _Region & " (" & _Year & ")"`,
  },
  {
    title: "2. Conditional Formatting Hex Color Measure",
    code: `Margin Status Color =
VAR _Margin = [Profit Margin %]
RETURN
SWITCH(
    TRUE(),
    _Margin >= 0.25, "#16A34A",   -- Green: Healthy
    _Margin >= 0.15, "#D97706",   -- Amber: Watch
    "#DC2626"                     -- Red: Action Required
)`,
  },
  {
    title: "3. Field Parameter Definition (Metric Switcher)",
    code: `Metric Selector = {
    ("Total Revenue", NAMEOF('Sales Measures'[Total Revenue]), 0),
    ("Total Profit", NAMEOF('Sales Measures'[Total Profit]), 1),
    ("Profit Margin %", NAMEOF('Sales Measures'[Profit Margin %]), 2),
    ("Total Orders", NAMEOF('Sales Measures'[Total Orders]), 3)
}`,
  },
  {
    title: "4. KPI Trend Arrow & Variance Label",
    code: `YoY Growth Label =
VAR _Growth = [Revenue YoY %]
VAR _Arrow = IF(_Growth >= 0, "▲ ", "▼ ")
RETURN
IF(
    ISBLANK(_Growth),
    "N/A vs. LY",
    _Arrow & FORMAT(ABS(_Growth), "0.0%") & " vs. LY"
)`,
  },
];

const QUIZ_QUESTIONS = [
  {
    q: "1. Which visual design principle requires starting bar and column chart value axes at zero?",
    options: ["Simplicity", "Analytical Accuracy", "Consistency", "Visual Hierarchy"],
    answer: 1,
    explanation: "Analytical Accuracy ensures visual bar lengths stay proportional to actual magnitudes without truncating axes.",
  },
  {
    q: "2. What is the difference between Cross-Filtering and Cross-Highlighting when clicking a bar in Visual A?",
    options: [
      "Cross-Filtering deletes rows from the model; Cross-Highlighting exports them",
      "Cross-Filtering removes unmatched data from Visual B; Cross-Highlighting dims unmatched portions while preserving total context",
      "They are identical in all Power BI visuals",
      "Cross-Highlighting only works on slicers",
    ],
    answer: 1,
    explanation: "Cross-Filtering filters Visual B to matching data only, whereas Cross-Highlighting keeps the full bar/column visible and highlights the matching share.",
  },
  {
    q: "3. Which drill action keeps parent labels concatenated with child labels (e.g., '2026 Q1', '2026 Q2')?",
    options: [
      "Single-arrow Drill Down",
      "Double-arrow Go to Next Level",
      "Forked-arrow Expand All Down One Level",
      "Drill-Through",
    ],
    answer: 2,
    explanation: "Expand All Down One Level (the forked arrow) preserves parent context alongside each child level.",
  },
  {
    q: "4. What is the primary purpose of a Power BI Report Page Tooltip?",
    options: [
      "To replace the semantic model relationships",
      "To display a compact, custom-designed report page filtered to the hovered data point",
      "To schedule dataset refreshes in the Power BI Service",
      "To export raw CSV files on hover",
    ],
    answer: 1,
    explanation: "Report Page Tooltips show miniature interactive-looking context (mini trends, KPIs) dynamically filtered to the hovered point.",
  },
  {
    q: "5. When creating Bookmarks purely to toggle between a Chart View and a Table View without resetting user slicers, which Bookmark option should you UNCHECK?",
    options: ["Display", "Current page", "Data", "Selected visuals"],
    answer: 2,
    explanation: "Unchecking 'Data' prevents the bookmark from overwriting active slicer/filter selections when toggling visual visibility.",
  },
  {
    q: "6. Which Power BI feature lets report consumers dynamically switch which measure or dimension appears on a chart axis?",
    options: ["Sync Slicers", "Field Parameters", "DirectQuery Mode", "Power Query Merge"],
    answer: 1,
    explanation: "Field Parameters allow users to pick metrics or dimensions from a slicer to dynamically change chart axes and values.",
  },
  {
    q: "7. Which visual is best suited for showing sequential positive and negative contributions from Starting Profit to Ending Profit?",
    options: ["Pie Chart", "Waterfall Chart", "Gauge Visual", "Funnel Chart"],
    answer: 1,
    explanation: "Waterfall charts clearly visualize running totals and positive/negative bridge contributions.",
  },
  {
    q: "8. Which AI-powered visual lets analysts interactively break down a metric across dimensions in any order and use High/Low Value AI splits?",
    options: ["Decomposition Tree", "Ribbon Chart", "Multi-row Card", "Matrix"],
    answer: 0,
    explanation: "The Decomposition Tree supports interactive root-cause exploration plus AI Splits for highest/lowest drivers.",
  },
  {
    q: "9. What is the difference between a Power BI Report and a Power BI Service Dashboard?",
    options: [
      "Reports are single-page; Dashboards are multi-page",
      "Reports are multi-page interactive canvases in Desktop/Service; Dashboards are single-page pinned tile canvases created in the Power BI Service",
      "Dashboards require DAX; Reports do not",
      "There is no difference",
    ],
    answer: 1,
    explanation: "Power BI Service Dashboards pin tiles from one or more reports onto a single monitoring canvas.",
  },
  {
    q: "10. What is the minimum recommended WCAG text-to-background contrast ratio for accessible Power BI reports?",
    options: ["1.5:1", "2.0:1", "4.5:1", "10:1"],
    answer: 2,
    explanation: "Standard accessible text requires at least a 4.5:1 contrast ratio, plus non-color indicators and Alt Text.",
  },
  {
    q: "11. Why are Small Multiples preferred over a single line chart with 10 overlapping colored lines?",
    options: [
      "Small Multiples disable all filters",
      "They split each series into its own synchronized mini-chart sharing the same Y-axis scale, eliminating spaghetti clutter",
      "They convert line charts into 3D surfaces",
      "They bypass Power BI data models",
    ],
    answer: 1,
    explanation: "Small Multiples preserve a common scale while eliminating overlapping line clutter.",
  },
  {
    q: "12. Which DAX function is most commonly used inside a Dynamic Title measure to handle single vs. multiple slicer selections cleanly?",
    options: ["SUMX()", "SELECTEDVALUE()", "CROSSFILTER()", "USERELATIONSHIP()"],
    answer: 1,
    explanation: "SELECTEDVALUE(Column, AlternateResult) returns the single selected value or a clean fallback like 'All Regions'.",
  },
  {
    q: "13. Where do you configure the reading sequence for keyboard and screen-reader users in Power BI Desktop?",
    options: [
      "Model View -> Properties",
      "Selection Pane -> Tab order",
      "Power Query -> Applied Steps",
      "Manage Relationships",
    ],
    answer: 1,
    explanation: "The Selection Pane includes a Tab order mode to set the exact keyboard navigation sequence.",
  },
  {
    q: "14. Which tool in Power BI Desktop helps you measure whether slow report rendering is caused by DAX queries or visual display rendering?",
    options: ["Sync Slicers", "Performance Analyzer", "Bookmark Navigator", "Q&A Setup"],
    answer: 1,
    explanation: "Performance Analyzer records DAX query, Visual display, and Other durations for every visual on a page.",
  },
  {
    q: "15. When designing a Drill-Through page in Power BI Desktop, what happens automatically once you add a field to the Drill-through well?",
    options: [
      "Power BI deletes all slicers on the page",
      "Power BI automatically adds a Back button to return users to the source page",
      "Power BI switches the model to DirectQuery",
      "Power BI hides the page from Desktop",
    ],
    answer: 1,
    explanation: "Adding a Drill-through field automatically creates a Back button on the target page (Ctrl+Click in Desktop, single click in Service).",
  },
];

export default function DataAnalyticsPowerBiVisualizationSections() {
  const [activeTab, setActiveTab] = useState("pillars");
  const [checkedItems, setCheckedItems] = useState({});
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [answers, setAnswers] = useState({});

  const toggleChecklist = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (idx, code) => {
    navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const score = QUIZ_QUESTIONS.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const tabs = [
    { id: "pillars", label: "Visual Selection Matrix", icon: LayoutGrid },
    { id: "qa", label: `18-Item QA Checklist (${completedCount}/18)`, icon: CheckSquare },
    { id: "dax", label: "Dynamic UX DAX", icon: Code2 },
    { id: "quiz", label: "M23 Assessment (15 Qs)", icon: HelpCircle },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm overflow-hidden">
      <div className="border-b border-[#E5E5E5] bg-[#FAFAFA]/70 px-4 sm:px-6 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#111111]">
          DA M23 Interactive Visualization &amp; Report QA Workbench
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] mt-1">
          Practice chart selection, verify your report against the 18-item QA checklist, copy dynamic UX DAX patterns, and test your mastery.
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
        {activeTab === "pillars" && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Business Question</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Recommended Visual</th>
                    <th className="py-2.5 px-3 font-semibold text-[#111111]">Design &amp; Accuracy Rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {VISUAL_MATRIX.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#FAFAFA]/60">
                      <td className="py-2.5 px-3 text-[#111111] font-medium">{row.question}</td>
                      <td className="py-2.5 px-3 text-emerald-700 font-semibold">{row.bestVisual}</td>
                      <td className="py-2.5 px-3 text-[#555555]">{row.keyRule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "qa" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm text-[#555555]">
                Check off each item before publishing <code className="px-1.5 py-0.5 bg-[#F4F4F5] rounded text-[#111111]">Retail_Executive_Sales_Analytics.pbix</code>.
              </p>
              <button
                onClick={() => setCheckedItems({})}
                className="flex items-center gap-1 text-xs font-semibold text-[#555555] hover:text-[#111111] cursor-pointer"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {QA_CHECKLIST_ITEMS.map((item) => {
                const checked = !!checkedItems[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleChecklist(item.id)}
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
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6B6B6B] block">
                        {item.id}. {item.group}
                      </span>
                      <span className="text-xs sm:text-sm leading-snug">{item.text}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "dax" && (
          <div className="space-y-4">
            {DAX_SNIPPETS.map((snippet, idx) => (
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
