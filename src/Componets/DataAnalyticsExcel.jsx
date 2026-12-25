import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  FileSpreadsheet,
  HelpCircle,
  Layers,
  ListChecks,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsExcelSections from "./DataAnalyticsExcelSections";

const EXCEL_PILLARS = [
  {
    id: "tables-refs",
    title: "1. Tables & Cell References",
    summary: "Organize data with Ctrl + T Excel Tables and lock formulas with Relative, Absolute & Mixed refs.",
    details: [
      "Store IDs, postal codes, and phone numbers as Text to preserve leading zeros.",
      "Name Excel Tables without spaces (e.g., Sales, Products) for structured references like Sales[NetAmount].",
      "Use F4 on Windows to cycle A1 (relative) → $A$1 (absolute) → A$1 (row fixed) → $A1 (column fixed).",
    ],
  },
  {
    id: "logic-text-date",
    title: "2. Logic, Text & Date Functions",
    summary: "Classify records with IF/IFS/AND/OR, clean strings with TRIM/SUBSTITUTE, and compute dates.",
    details: [
      "IFS evaluates conditions in order; end with TRUE as a default fallback.",
      "TEXT() outputs a formatted text string—keep raw numbers in separate cells for calculations.",
      "Excel stores dates as serial numbers; use DATE(), EOMONTH(), DAYS(), and NETWORKDAYS().",
    ],
  },
  {
    id: "lookups",
    title: "3. XLOOKUP, VLOOKUP & INDEX/MATCH",
    summary: "Join product masters and lookup tables reliably with exact-match formulas.",
    details: [
      "XLOOKUP searches left or right, defaults to exact match, and supports [if_not_found].",
      "VLOOKUP requires the lookup column to be leftmost and needs FALSE for exact matches.",
      "INDEX/MATCH works across all Excel versions in both directions when MATCH uses 0.",
    ],
  },
  {
    id: "agg-clean",
    title: "4. Conditional Aggregation & Cleaning",
    summary: "Compute segmented KPIs with SUMIFS/COUNTIFS and reconcile subtotals to grand totals.",
    details: [
      "Preserve raw data in Raw_Sales; clean in Clean_Sales and quarantine invalid test records (O1011).",
      "Use SUMIFS/COUNTIFS with exclusive upper date bounds (< DATE(2026,12,1)) for clean monthly sums.",
      "Always reconcile regional/channel subtotals against the grand total (₹1,14,685 all-status; ₹97,775 delivered).",
    ],
  },
];

const EXCEL_LAB_TASKS = [
  { id: "ex1", label: "Task 1 & 2: Inspect Raw_Sales, remove duplicate O1010, quarantine O1011, standardize dates & text in Clean_Sales" },
  { id: "ex2", label: "Task 3: Convert Clean_Sales to Table 'Sales' & add ProductName, GrossAmount, DiscountAmount, NetAmount" },
  { id: "ex3", label: "Task 4 & 5: Compute Summary (SUM, AVERAGE, MIN, MAX, COUNT, COUNTA) & Logical flags (IFS, IF, AND, OR)" },
  { id: "ex4", label: "Task 6 & 7: Apply Text extraction/cleaning (LEFT, RIGHT, MID, TRIM, SUBSTITUTE) & Date functions" },
  { id: "ex5", label: "Task 8–10: Apply Conditional Formatting, Product Lookup (XLOOKUP/VLOOKUP/INDEX+MATCH), and SUMIFS/COUNTIFS" },
  { id: "ex6", label: "Part 14: Build Dashboard with KPI cards, Regional, Channel & Order Status charts (reconciled to ₹1,14,685)" },
];

const EXCEL_FORMULAS_SNIPPET = `Structured Table Calculated Columns (Sales):
  GrossAmount:    =[@Units]*[@UnitPrice]
  DiscountAmount: =[@GrossAmount]*[@DiscountPct]
  NetAmount:      =[@GrossAmount]-[@DiscountAmount]
  ProductName:    =XLOOKUP([@ProductID], Products[ProductID], Products[ProductName], "Not Found")

Logical & Conditional Aggregation:
  Performance:    =IFS([@NetAmount]>=20000,"High", [@NetAmount]>=5000,"Medium", TRUE,"Low")
  Priority Flag:  =IF(AND([@Status]="Delivered", [@NetAmount]>=10000), "Priority", "Normal")
  Nov Delivered:  =COUNTIFS(Sales[Status],"Delivered", Sales[OrderDate],">="&DATE(2026,11,1), Sales[OrderDate],"<"&DATE(2026,12,1))
  North Deliv $:  =SUMIFS(Sales[NetAmount], Sales[Region],"North", Sales[Status],"Delivered")`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is an Excel workbook?",
    options: [
      "A single cell",
      "The entire Excel file containing worksheets",
      "A formula",
      "A column",
    ],
    correctIndex: 1,
    explanation: "A workbook (.xlsx) is the complete Excel file that can contain one or more worksheets.",
  },
  {
    id: 2,
    question: "What is the shortcut to create an Excel Table?",
    options: ["Ctrl + T", "Ctrl + P", "Ctrl + Shift + S", "Alt + F4"],
    correctIndex: 0,
    explanation: "Ctrl + T converts a selected data range into a structured Excel Table.",
  },
  {
    id: 3,
    question: "Which cell reference remains fixed when copied?",
    options: ["A1", "A$1", "$A1", "$A$1"],
    correctIndex: 3,
    explanation: "$A$1 is an absolute reference that locks both column A and row 1 when copied.",
  },
  {
    id: 4,
    question: "Which function adds numerical values?",
    options: ["COUNT", "SUM", "MAX", "LEFT"],
    correctIndex: 1,
    explanation: "SUM adds numerical values in the specified cells or ranges.",
  },
  {
    id: 5,
    question: "What does COUNTA count?",
    options: [
      "Only positive numbers",
      "Only dates",
      "Non-empty cells",
      "Only duplicate records",
    ],
    correctIndex: 2,
    explanation: "COUNTA counts all non-empty cells in a range, including text and formulas returning empty strings.",
  },
  {
    id: 6,
    question: "Which function returns the smallest value?",
    options: ["MAX", "MIN", "AVERAGE", "SUM"],
    correctIndex: 1,
    explanation: "MIN returns the smallest numerical value in the referenced range.",
  },
  {
    id: 7,
    question: "Which function evaluates multiple conditions and returns the first matching result?",
    options: ["IFS", "SUM", "LEFT", "COUNT"],
    correctIndex: 0,
    explanation: "IFS checks multiple conditions sequentially and returns the result for the first condition that is TRUE.",
  },
  {
    id: 8,
    question: "What does AND return?",
    options: [
      "TRUE if any condition is true",
      "TRUE if all conditions are true",
      "Only numerical values",
      "A text result",
    ],
    correctIndex: 1,
    explanation: "AND returns TRUE only when every specified logical condition evaluates to TRUE.",
  },
  {
    id: 9,
    question: "Which function extracts the last four characters?",
    options: ["LEFT", "MID", "RIGHT", "TRIM"],
    correctIndex: 2,
    explanation: "RIGHT(text, 4) extracts the last four characters from the end of a text string.",
  },
  {
    id: 10,
    question: "Which function removes excess ordinary spaces?",
    options: ["SUBSTITUTE", "TRIM", "TEXT", "MAX"],
    correctIndex: 1,
    explanation: "TRIM removes leading, trailing, and extra spaces between words, leaving single spaces.",
  },
  {
    id: 11,
    question: "What does the TEXT function do?",
    options: [
      "Converts a formatted number or date into text",
      "Always returns a numerical value",
      "Counts cells",
      "Removes duplicates",
    ],
    correctIndex: 0,
    explanation: "TEXT formats a number or date according to a format code and returns a text string.",
  },
  {
    id: 12,
    question: "Which function returns the last day of a month?",
    options: ["DAY", "MONTH", "EOMONTH", "TODAY"],
    correctIndex: 2,
    explanation: "EOMONTH(start_date, months) returns the final date of the month a given number of months away.",
  },
  {
    id: 13,
    question: "Which tool helps restrict entries to approved categories?",
    options: ["Sort", "Data Validation", "AVERAGE", "VLOOKUP"],
    correctIndex: 1,
    explanation: "Data Validation (e.g., List dropdowns) restricts what users can enter into cells.",
  },
  {
    id: 14,
    question: "Which function can search in either direction across a lookup and return range?",
    options: ["VLOOKUP", "COUNTIF", "XLOOKUP", "SUMIF"],
    correctIndex: 2,
    explanation: "XLOOKUP searches a lookup array and returns values from a return array in either direction.",
  },
  {
    id: 15,
    question: "Which function searches a vertical table and returns a column value?",
    options: ["VLOOKUP", "TRIM", "IFS", "MAX"],
    correctIndex: 0,
    explanation: "VLOOKUP searches the first column of a table range vertically and returns a value from a specified column.",
  },
  {
    id: 16,
    question: "Which formula combines INDEX and MATCH for an exact match?",
    options: [
      "=SUM(INDEX,MATCH)",
      "=INDEX(range,MATCH(value,lookup_range,0))",
      "=COUNT(INDEX,MATCH)",
      "=MATCH(INDEX)",
    ],
    correctIndex: 1,
    explanation: "MATCH(..., 0) finds the exact row position and INDEX retrieves the corresponding value.",
  },
  {
    id: 17,
    question: "Which function adds values based on multiple criteria?",
    options: ["SUM", "SUMIF", "SUMIFS", "COUNT"],
    correctIndex: 2,
    explanation: "SUMIFS sums values that satisfy multiple criteria across multiple ranges.",
  },
  {
    id: 18,
    question: "Which function counts records meeting multiple conditions?",
    options: ["COUNT", "COUNTA", "COUNTIF", "COUNTIFS"],
    correctIndex: 3,
    explanation: "COUNTIFS counts cells across ranges that meet all specified criteria.",
  },
  {
    id: 19,
    question: "What does IFERROR do?",
    options: [
      "Deletes formula errors",
      "Returns a specified result when a formula produces an error",
      "Changes a date format",
      "Sorts data",
    ],
    correctIndex: 1,
    explanation: "IFERROR catches formula errors like #N/A or #DIV/0! and returns a specified fallback value.",
  },
  {
    id: 20,
    question: "Why should the raw dataset be preserved before cleaning?",
    options: [
      "To create more sheets",
      "To keep an original reference and support auditability",
      "To increase file size",
      "To make formulas slower",
    ],
    correctIndex: 1,
    explanation: "Preserving raw data provides an auditable baseline and allows recovery if a cleaning step needs revision.",
  },
];

export default function DataAnalyticsExcel() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("tables-refs");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = EXCEL_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = EXCEL_PILLARS.find((s) => s.id === selectedPillar) || EXCEL_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="excel-for-data-analysis" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M5 &middot; Phase 1 — Business, Data &amp; Analytics Foundations
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              EXCEL TABLES &middot; REFERENCES &middot; IF/IFS &middot; XLOOKUP/VLOOKUP &middot; SUMIFS/COUNTIFS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M5 &mdash; Excel for Data Analysis
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Beginner to Intermediate &middot; Practical, university-level curriculum. Master structured Excel Tables, cell references, logical/text/date functions, data cleaning, XLOOKUP/VLOOKUP/INDEX-MATCH, conditional aggregation, and building the ShopSphere sales dashboard.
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
              <FileSpreadsheet size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataAnalyticsExcelSections />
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
                1. Excel Analytics Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. ShopSphere_DA_M5 Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formulas")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formulas"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Excel Formula Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (20 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Excel Data Analysis Architecture
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {EXCEL_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "border-[#FF6B2C] bg-orange-50/70 shadow-xs"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">{pillar.title}</div>
                      <div className="text-xs text-[#555555] mt-1">{pillar.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activePillar.title} &mdash; Key Mechanics
                  </div>
                  <ul className="space-y-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#555555]">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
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
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M5 Lab &mdash; Clean &amp; Analyze ShopSphere Sales
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabTasks} / {EXCEL_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {EXCEL_LAB_TASKS.map((item) => {
                    const checked = Boolean(checkedLabTasks[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabTask(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-neutral-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-[#555555]"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "formulas" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Code2 className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    ShopSphere Excel Formula Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{EXCEL_FORMULAS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M5 &mdash; Excel Knowledge Assessment
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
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
                      <div key={q.id} className="rounded-2xl border border-[#E5E5E5] p-5 space-y-3 bg-[#FAFAFA]/50">
                        <div className="font-bold text-sm sm:text-base text-[#111111]">
                          Q{idx + 1}. {q.question}
                        </div>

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
            onClick={() => navigate("/learning/data-analytics/data-quality-governance-privacy-ethics")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M4 — Data Quality, Governance, Privacy &amp; Ethics</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/advanced-excel-pivot-tables-dashboards")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M6 — Advanced Excel, Pivot Tables &amp; Dashboards</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
