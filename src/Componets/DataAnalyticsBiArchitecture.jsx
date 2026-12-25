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
import DataAnalyticsBiArchitectureSections from "./DataAnalyticsBiArchitectureSections";

const BI_ARCH_PILLARS = [
  {
    id: "oltp-olap-storage",
    title: "1. OLTP vs. OLAP & Analytical Storage",
    summary: "Separate daily transactions from historical analytics across warehouses, marts, and lakes.",
    details: [
      "OLTP handles high-concurrency inserts/updates with ACID guarantees; OLAP handles large-scale historical aggregations.",
      "Enterprise Data Warehouses integrate organization-wide data (schema-on-write); Data Marts serve specific departments.",
      "Data Lakes store raw structured/unstructured files (schema-on-read) and pair with warehouses in Lakehouses.",
    ],
  },
  {
    id: "etl-elt-freshness",
    title: "2. ETL/ELT, CDC & Batch vs. Streaming",
    summary: "Move and transform data reliably using incremental loads and the right latency model.",
    details: [
      "ETL transforms before loading into the warehouse; ELT loads raw data first and transforms inside the warehouse.",
      "Incremental loads and Change Data Capture (CDC) process only new/updated/deleted records instead of full reloads.",
      "Match freshness to business needs: Batch (daily KPIs), Near-Real-Time (5-min stock), Streaming (fraud alerts).",
    ],
  },
  {
    id: "semantic-star-schema",
    title: "3. Managed Self-Service BI & Semantic Layers",
    summary: "Unify business definitions with star schemas and governed shared measures.",
    details: [
      "Managed Self-Service BI: governed data & semantic models at the centre, flexible report creation at the edge.",
      "Semantic layers separate Measures (e.g., Net_Sales = Gross_Sales - Discount - Refunds) from Dimensions (Region, Date).",
      "Star schemas connect a central Fact table (`Fact_Sales`) to descriptive Dimension tables (`Dim_Customer`, `Dim_Product`).",
    ],
  },
  {
    id: "governance-lineage",
    title: "4. Metadata, Lineage, Governance & Roles",
    summary: "Ensure trusted, secure BI through lineage tracking, RLS/CLS, and clear ownership.",
    details: [
      "4 Metadata types: Technical (schema/types), Business (KPI definitions), Operational (refresh logs), Governance (owners/RLS).",
      "Data lineage traces metrics from source tables through pipelines to dashboards for fast impact & root-cause analysis.",
      "Row-Level Security (RLS) restricts rows by user region; Column-Level Security protects sensitive PII fields.",
    ],
  },
];

const ARCH_CHECKLIST = [
  { id: "bi1", label: "Business problem and architecture requirements" },
  { id: "bi2", label: "Operational and analytical source classification" },
  { id: "bi3", label: "OLTP and OLAP workload explanation" },
  { id: "bi4", label: "Source-system connectivity plan" },
  { id: "bi5", label: "ETL and ELT approach selection" },
  { id: "bi6", label: "Batch, incremental, CDC, and streaming decisions" },
  { id: "bi7", label: "Warehouse, data mart, and optional data lake design" },
  { id: "bi8", label: "Fact and dimension table design" },
  { id: "bi9", label: "Conceptual star schema diagram" },
  { id: "bi10", label: "Reusable semantic measures and business definitions" },
  { id: "bi11", label: "Executive and departmental reporting requirements" },
  { id: "bi12", label: "Metadata and data lineage plan" },
  { id: "bi13", label: "Governance, ownership, and data-quality policies" },
  { id: "bi14", label: "Security and access-control design" },
  { id: "bi15", label: "Role and responsibility assignment" },
  { id: "bi16", label: "Complete BI architecture diagram" },
  { id: "bi17", label: "Architecture design justification and limitations" },
];

const STAR_SCHEMA_SNIPPET = `-- Conceptual Star Schema & Governed Semantic Measure (DA M16)
-- Central Fact Table: Fact_Sales
--   Keys: Sales_ID, Order_ID, Customer_ID -> Dim_Customer, Product_ID -> Dim_Product,
--         Date_ID -> Dim_Date, Region_ID -> Dim_Region
--   Metrics: Quantity, Gross_Sales, Discount, Refund, Net_Sales

-- Governed Semantic Layer Measure (shared across Executive, Sales & Finance dashboards):
SELECT
  d.Year,
  d.Month,
  r.Region_Name,
  p.Category,
  COUNT(DISTINCT f.Order_ID) AS Total_Orders,
  SUM(f.Gross_Sales) AS Gross_Sales,
  SUM(f.Gross_Sales - f.Discount - f.Refund) AS Net_Sales,
  SUM(f.Quantity) AS Total_Quantity
FROM Fact_Sales f
JOIN Dim_Date d ON f.Date_ID = d.Date_ID
JOIN Dim_Region r ON f.Region_ID = r.Region_ID
JOIN Dim_Product p ON f.Product_ID = p.Product_ID
GROUP BY d.Year, d.Month, r.Region_Name, p.Category;`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of a Business Intelligence architecture?",
    options: [
      "To replace all operational applications",
      "To integrate, organize, and deliver business information for analysis and decisions",
      "To store only customer information",
      "To eliminate the need for databases",
    ],
    correctIndex: 1,
    explanation: "BI architecture connects distributed operational sources, transforms and stores them, applies governed semantic definitions, and delivers reliable reports.",
  },
  {
    id: 2,
    question: "Which workload is typically associated with OLTP?",
    options: [
      "Historical revenue aggregation",
      "Individual customer transactions",
      "Multiyear sales comparisons",
      "Executive performance analysis",
    ],
    correctIndex: 1,
    explanation: "OLTP (Online Transaction Processing) supports high-concurrency, short individual transactions like order placement and payments.",
  },
  {
    id: 3,
    question: "Which workload is commonly associated with OLAP?",
    options: [
      "Payment authorization",
      "Customer registration",
      "Complex historical business analysis",
      "Updating a single order",
    ],
    correctIndex: 2,
    explanation: "OLAP (Online Analytical Processing) is optimized for read-intensive historical aggregations and multidimensional queries.",
  },
  {
    id: 4,
    question: "What is the primary purpose of a data warehouse?",
    options: [
      "Manage website sessions",
      "Store integrated information for organizational analysis",
      "Process individual credit card payments",
      "Replace every operational application",
    ],
    correctIndex: 1,
    explanation: "A data warehouse integrates historical, standardized data from multiple operational sources for enterprise reporting and analysis.",
  },
  {
    id: 5,
    question: "What is a data mart?",
    options: [
      "A complete operational application",
      "A database backup",
      "A subject- or department-focused analytical data store",
      "An API connector",
    ],
    correctIndex: 2,
    explanation: "A data mart provides curated analytical data tailored to a specific department or subject area, such as Sales, Finance, or Marketing.",
  },
  {
    id: 6,
    question: "In which order does ETL process data?",
    options: [
      "Extract, Load, Transform",
      "Transform, Extract, Load",
      "Extract, Transform, Load",
      "Load, Transform, Extract",
    ],
    correctIndex: 2,
    explanation: "ETL extracts data from sources, transforms/cleans it in a separate processing stage, and loads it into the target warehouse.",
  },
  {
    id: 7,
    question: "What is the defining difference of ELT?",
    options: [
      "It never transforms data",
      "It loads data before transforming it",
      "It only supports spreadsheets",
      "It replaces analytical storage",
    ],
    correctIndex: 1,
    explanation: "ELT loads raw extracted data into the target analytical platform first and performs transformations inside that platform.",
  },
  {
    id: 8,
    question: "Which approach is appropriate for a continuously generated stream of payment events?",
    options: [
      "Streaming processing",
      "Monthly batch reporting only",
      "Manual spreadsheets",
      "Annual full load only",
    ],
    correctIndex: 0,
    explanation: "Streaming processing handles continuously arriving events with low latency for use cases like fraud detection and live alerts.",
  },
  {
    id: 9,
    question: "What does a semantic layer primarily provide?",
    options: [
      "A replacement for every source database",
      "Reusable business definitions, relationships, measures, and rules",
      "Only data backups",
      "A physical network connection",
    ],
    correctIndex: 1,
    explanation: "A semantic layer exposes governed business measures, dimensions, hierarchies, and security rules consistently across BI reports.",
  },
  {
    id: 10,
    question: "What is data lineage?",
    options: [
      "The number of records in a table",
      "The history of a database password",
      "The movement and transformation of data from source to destination",
      "The average value of a dataset",
    ],
    correctIndex: 2,
    explanation: "Data lineage tracks how data originates, transforms, and flows into semantic models and dashboards.",
  },
  {
    id: 11,
    question: "Which statement best describes managed self-service BI?",
    options: [
      "All reporting must be written by database administrators",
      "Every department defines its own revenue independently",
      "Governed shared data is combined with flexible business reporting",
      "All data access is public",
    ],
    correctIndex: 2,
    explanation: "Managed self-service BI pairs centrally governed data and semantic models with decentralized report creation by business users.",
  },
  {
    id: 12,
    question: "Which of these is an example of technical metadata?",
    options: [
      "The definition of a loyal customer",
      "The owner of a business KPI",
      "The data type of a database column",
      "The recommended marketing strategy",
    ],
    correctIndex: 2,
    explanation: "Technical metadata describes structural attributes like table names, column names, data types, and schemas.",
  },
];

export default function DataAnalyticsBiArchitecture() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("oltp-olap-storage");
  const [checkedChecklist, setCheckedChecklist] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleChecklist = (id) => {
    setCheckedChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedChecklist = ARCH_CHECKLIST.filter((e) => checkedChecklist[e.id]).length;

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
  const activePillar = BI_ARCH_PILLARS.find((s) => s.id === selectedPillar) || BI_ARCH_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="business-intelligence-architecture-analytics-systems" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M16 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              OLTP/OLAP &middot; WAREHOUSE &middot; ETL/ELT &middot; SEMANTIC LAYER &middot; GOVERNANCE
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M16 &mdash; Business Intelligence Architecture &amp; Analytics Systems
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Understanding how organizations collect, integrate, store, govern, model, and deliver business information through BI systems. Master OLTP vs. OLAP, data warehouses/marts/lakes, managed self-service BI, ETL/ELT, CDC, batch vs. streaming, semantic layers, star schemas, metadata, lineage, governance, and team collaboration.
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
          <DataAnalyticsBiArchitectureSections />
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
                1. BI Architecture Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Architecture Design Checklist ({completedChecklist}/{ARCH_CHECKLIST.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Star Schema &amp; Semantic Layer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (12 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {BI_ARCH_PILLARS.map((pillar) => (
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
                      <span>Enterprise BI Architecture Design Checklist</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Verify all 17 architectural deliverables for the 7-system online retail BI design.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    {completedChecklist} / {ARCH_CHECKLIST.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {ARCH_CHECKLIST.map((task) => {
                    const checked = Boolean(checkedChecklist[task.id]);
                    return (
                      <button
                        key={task.id}
                        onClick={() => toggleChecklist(task.id)}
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
                  <h3 className="text-xl font-extrabold">Star Schema &amp; Governed Semantic Layer Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Connects central `Fact_Sales` metrics to conformed dimensions (`Dim_Date`, `Dim_Region`, `Dim_Product`) using a single standardized `Net_Sales` definition.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {STAR_SCHEMA_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M16 Module Knowledge Test</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      12 questions covering BI architecture, OLTP vs. OLAP, warehouses/marts, ETL/ELT, streaming, semantic layers, lineage, managed self-service BI, and metadata.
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
                        Submit answers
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
            onClick={() => navigate("/learning/data-analytics/business-analytics-techniques-forecasting")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M15 — Business Analytics Techniques &amp; Forecasting</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/dimensional-modeling-analytical-data-design")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M17 — Dimensional Modeling &amp; Analytical Data Design</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
