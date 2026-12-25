import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  HelpCircle,
  Layers,
  ListChecks,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsDataSourcesSections from "./DataAnalyticsDataSourcesSections";

const DATA_PILLARS = [
  {
    id: "structures",
    title: "1. Structures & Grain",
    summary: "Classify Structured, Semi-Structured & Unstructured data and verify exact row-level grain.",
    details: [
      "Structured: Fixed schema, rows & columns (SQL tables, CSV, spreadsheets).",
      "Semi-Structured: Flexible nested objects, arrays, and keys (JSON, XML, web event logs).",
      "Unstructured: Free text, images, audio, video, PDFs — often paired with structured metadata.",
      "Always verify data grain (1 row = 1 order vs. 1 customer vs. 1 event) before aggregating.",
    ],
  },
  {
    id: "keys-scales",
    title: "2. Keys & Measurement Scales",
    summary: "Connect tables with Primary/Foreign keys and classify Nominal, Ordinal, Interval & Ratio data.",
    details: [
      "Primary keys must be unique and NOT NULL; Foreign keys enforce referential integrity.",
      "Numeric-looking IDs and postal codes are Nominal, not Quantitative.",
      "Ordinal scales have order without guaranteed equal intervals (e.g., 1–5 ratings).",
      "Ratio scales have equal intervals and a true zero (Revenue, Orders, Duration).",
    ],
  },
  {
    id: "sources-olap",
    title: "3. Sources & OLTP vs. OLAP",
    summary: "Distinguish Internal/External, Primary/Secondary, and Transactional vs. Analytical systems.",
    details: [
      "Internal vs. External describes origin; Primary vs. Secondary describes collection purpose.",
      "OLTP runs daily transactions (orders, payments); OLAP integrates historical data for analytics.",
      "Evaluate public datasets for publisher credibility, coverage, missing values, and licensing.",
    ],
  },
  {
    id: "sampling-inventory",
    title: "4. Sampling & Source Inventory",
    summary: "Apply probability/non-probability sampling, avoid bias, and maintain a Source Inventory.",
    details: [
      "Probability sampling (Simple Random, Systematic, Stratified, Cluster) uses known selection probabilities.",
      "Larger samples reduce sampling error, but do NOT fix selection bias or coverage bias.",
      "Source Inventory tracks dataset discovery, owner, grain, refresh cadence, and quality risks.",
    ],
  },
];

const LAB_TASKS = [
  { id: "ds1", label: "Dataset A (Orders.csv): Inspect 6 records, duplicate O103, missing customer_id, and 'Deliverd' typo" },
  { id: "ds2", label: "Dataset B (Customers.json): Inspect 4 JSON objects, nested preferences, and Boolean notifications" },
  { id: "ds3", label: "Dataset C (Product Reviews): Classify mixed structured columns + unstructured review_text + ordinal rating" },
  { id: "ds4", label: "Dataset D (Website Events.json): Inspect event_id, session_id, nullable customer_id, and nested properties" },
  { id: "ds5", label: "Dataset E (Holiday Calendar): Verify external secondary CSV coverage and regional limitations" },
  { id: "ds6", label: "Completed Source Inventory: Document SRC001–SRC005 with owner, grain, keys, refresh, and risks" },
];

const FORMAT_INSPECTION_SNIPPET = `ShopSphere Multi-Format Source Summary:
SRC001 | Orders.csv         | Structured      | Grain: 1 Order    | PK: order_id    | FK: customer_id
SRC002 | Customers.json     | Semi-structured | Grain: 1 Customer | PK: customer_id | Nested: preferences
SRC003 | Product Reviews    | Mixed (CSV+Txt) | Grain: 1 Review   | PK: review_id   | FK: customer_id, product_id
SRC004 | Website Events     | Semi-structured | Grain: 1 Event    | PK: event_id    | Nullable FK: customer_id
SRC005 | Holiday Calendar   | Structured (Ext)| Grain: 1 Holiday  | PK: holiday_id  | Join: date, region

Sample Size Planning (Proportion):
  n0 = (Z² × p × (1 - p)) / e²
  95% CI (Z=1.96), p=0.5, e=0.05 → n0 ≈ 385 completed responses
  With 80% expected response rate → 385 / 0.80 ≈ 482 invitations`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which type of data follows a predefined table structure?",
    options: ["Unstructured", "Semi-structured", "Structured", "Multimedia"],
    correctIndex: 2,
    explanation: "Structured data is organized according to a predefined schema of rows and columns with consistent data types.",
  },
  {
    id: 2,
    question: "Which of these is commonly semi-structured?",
    options: ["A photograph", "JSON", "A voice recording", "A handwritten note"],
    correctIndex: 1,
    explanation: "JSON uses keys, values, nested objects, and arrays without requiring a rigid relational table schema.",
  },
  {
    id: 3,
    question: "What does one row normally represent in an order-level dataset?",
    options: ["One customer", "One product category", "One order record", "One business year"],
    correctIndex: 2,
    explanation: "In an order-level dataset, the data grain is one order record per row.",
  },
  {
    id: 4,
    question: "What is an attribute?",
    options: ["A characteristic of an entity", "A database server", "A sampling method", "A report format"],
    correctIndex: 0,
    explanation: "Attributes describe the properties or characteristics of an entity (e.g., customer city or product price).",
  },
  {
    id: 5,
    question: "Which condition applies to a primary key?",
    options: [
      "It must contain duplicate values",
      "It must be unique and not null",
      "It must always contain numbers",
      "It must be a foreign key",
    ],
    correctIndex: 1,
    explanation: "A primary key uniquely identifies each row in a table and cannot contain NULL or duplicate values.",
  },
  {
    id: 6,
    question: "What does a foreign key do?",
    options: [
      "Encrypts a dataset",
      "References a key in another table",
      "Creates a chart",
      "Counts customer orders",
    ],
    correctIndex: 1,
    explanation: "A foreign key references a candidate/primary key in another table to establish relationships and referential integrity.",
  },
  {
    id: 7,
    question: "Which type of variable is customer payment method?",
    options: ["Ratio", "Interval", "Ordinal", "Nominal"],
    correctIndex: 3,
    explanation: "Payment methods (UPI, Card, Wallet) are unordered categories, making them nominal.",
  },
  {
    id: 8,
    question: "Which measurement scale has a true zero?",
    options: ["Nominal", "Ordinal", "Interval", "Ratio"],
    correctIndex: 3,
    explanation: "Ratio scales have meaningful ordering, equal intervals, and a true zero point (e.g., revenue, weight, order count).",
  },
  {
    id: 9,
    question: "Which of these is a quantitative discrete variable?",
    options: ["City", "Number of orders", "Customer membership", "Payment method"],
    correctIndex: 1,
    explanation: "Number of orders represents countable whole-number values, making it quantitative discrete.",
  },
  {
    id: 10,
    question: "Which source is internal?",
    options: [
      "Government population statistics",
      "Public weather dataset",
      "Company transaction database",
      "Industry market report",
    ],
    correctIndex: 2,
    explanation: "A company's own transaction database is generated within the organization (internal data).",
  },
  {
    id: 11,
    question: "What is OLTP primarily designed for?",
    options: [
      "Long-term historical forecasting",
      "Individual business transactions",
      "Customer sentiment analysis",
      "Public dataset publishing",
    ],
    correctIndex: 1,
    explanation: "OLTP (Online Transaction Processing) is designed to run day-to-day individual business transactions reliably.",
  },
  {
    id: 12,
    question: "What is a common advantage of CSV?",
    options: [
      "It supports complex nested objects natively",
      "It is a lightweight tabular data exchange format",
      "It automatically validates all data",
      "It enforces foreign keys",
    ],
    correctIndex: 1,
    explanation: "CSV is a lightweight, plain-text, widely supported format for flat tabular data exchange.",
  },
  {
    id: 13,
    question: "What does metadata describe?",
    options: [
      "Only revenue",
      "Information about a dataset and its characteristics",
      "Only customer names",
      "Only database passwords",
    ],
    correctIndex: 1,
    explanation: "Metadata describes data—covering identity, structure, provenance, ownership, format, and quality.",
  },
  {
    id: 14,
    question: "What is stratified sampling?",
    options: [
      "Selecting only the easiest participants",
      "Selecting from each defined subgroup",
      "Selecting every twentieth record",
      "Asking participants to recommend others",
    ],
    correctIndex: 1,
    explanation: "Stratified sampling divides the population into meaningful subgroups (strata) and samples from each stratum.",
  },
  {
    id: 15,
    question: "What is a sampling frame?",
    options: [
      "The entire database technology",
      "The list or mechanism from which a sample is selected",
      "A KPI target",
      "A data type",
    ],
    correctIndex: 1,
    explanation: "A sampling frame is the operational list or mechanism from which sample units are drawn.",
  },
  {
    id: 16,
    question: "Which error occurs when certain population groups are missing from the sampling frame?",
    options: ["Coverage error", "Formatting error", "Duplicate error", "Calculation error"],
    correctIndex: 0,
    explanation: "Coverage error occurs when the sampling frame fails to include or adequately represent parts of the target population.",
  },
  {
    id: 17,
    question: "What does data granularity describe?",
    options: [
      "The colour of a dashboard",
      "The level of detail represented by data records",
      "The number of spreadsheets",
      "The size of a computer screen",
    ],
    correctIndex: 1,
    explanation: "Data granularity (data grain) defines the exact level of detail represented by each row or record in a dataset.",
  },
];

export default function DataAnalyticsDataSources() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("structures");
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
  const activePillar = DATA_PILLARS.find((s) => s.id === selectedPillar) || DATA_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="data-fundamentals-sources-collection" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M3 &middot; Phase 1 — Business, Data &amp; Analytics Foundations
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DATA STRUCTURES &middot; KEYS &middot; SCALES &middot; OLTP/OLAP &middot; SAMPLING &middot; SOURCE INVENTORY
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M3 &mdash; Data Fundamentals, Sources &amp; Collection
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Beginner to Intermediate &middot; University-level curriculum. Master structured, semi-structured, and unstructured data, granularity, keys, measurement scales, OLTP vs. OLAP, metadata, sampling, and building a multi-format Source Inventory.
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
          <DataAnalyticsDataSourcesSections />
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
                1. Data Fundamentals Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Source Inventory Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("formats")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "formats"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Source &amp; Sampling Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (17 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Data Fundamentals &amp; Collection Architecture
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {DATA_PILLARS.map((pillar) => (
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
                      DA M3 Lab &mdash; ShopSphere Multi-Dataset Investigation
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedLabTasks} / {LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {LAB_TASKS.map((item) => {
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

            {activeWorkbenchTab === "formats" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    ShopSphere Source Inventory &amp; Sample Size Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{FORMAT_INSPECTION_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      DA M3 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning/data-analytics/business-problem-solving-kpi-frameworks")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M2 — Business Problem Solving &amp; KPIs</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/data-quality-governance-privacy-ethics")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M4 — Data Quality, Governance, Privacy &amp; Ethics</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
