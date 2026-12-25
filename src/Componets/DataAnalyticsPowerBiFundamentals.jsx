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
import DataAnalyticsPowerBiFundamentalsSections from "./DataAnalyticsPowerBiFundamentalsSections";

const PBI_PILLARS = [
  {
    id: "ecosystem-views",
    title: "1. Power BI Ecosystem & Desktop Views",
    summary: "Understand Desktop (.pbix), Service, Mobile, Gateways, and Report/Table/Model views.",
    details: [
      "Power BI Desktop (.pbix) is for authoring models and reports; Power BI Service is for cloud sharing & scheduled refresh.",
      "On-Premises Data Gateways (Standard mode preferred for teams) bridge private SQL servers to Power BI Service.",
      "Desktop Views: Report view (visuals), Table view (inspect data), Model view (relationships), plus Power Query Editor.",
    ],
  },
  {
    id: "storage-modes",
    title: "2. Import, DirectQuery, Dual & Live Connection",
    summary: "Choose the right connectivity and storage mode for performance, freshness, and scale.",
    details: [
      "Import mode loads an in-memory copy into the semantic model—start here unless freshness or scale requires otherwise.",
      "DirectQuery keeps data in the source database and translates visuals into source queries at runtime.",
      "Dual mode supports Composite models; Live Connection reuses an existing shared semantic model.",
    ],
  },
  {
    id: "credentials-privacy",
    title: "3. Credentials, Refresh & Privacy Levels",
    summary: "Configure authentication, privacy boundaries, and systematic error troubleshooting.",
    details: [
      "Desktop credentials do not transfer automatically to Power BI Service—configure Service credentials/gateway mappings.",
      "Privacy levels (Private, Organizational, Public) prevent confidential data from leaking to public sources during folding.",
      "Always validate refreshed row counts, dates, and financial totals—not just the refresh success message.",
    ],
  },
  {
    id: "models-workspaces",
    title: "4. Semantic Models, Reports, Workspaces & Roles",
    summary: "Organize shared BI assets cleanly across Admin, Member, Contributor, and Viewer roles.",
    details: [
      "Semantic Model (formerly Dataset) = analytical foundation; Report = multi-page visuals; Dashboard = single-page overview.",
      "Workspace Roles: Admin (full config), Member (collaborate), Contributor (create/edit), Viewer (consume only).",
      "Keep source files in structured folders, use clear query names (FactSales, DimCustomer), and drop unused columns.",
    ],
  },
];

const LAB_TASKS = [
  { id: "pbi1", label: "Setup: Create Retail_Sales_Analytics/Data/ with SalesOrders.xlsx, Customers.xlsx, Products.csv, Regions.xlsx" },
  { id: "pbi2", label: "Connect & Transform: Import all 4 sources as FactSales, DimCustomer, DimProduct, DimRegion (IDs as Text)" },
  { id: "pbi3", label: "Custom Column: Add SalesAmount = [Quantity] * [UnitPrice] (Fixed Decimal) and Close & Apply" },
  { id: "pbi4", label: "Model View: Create 1:M single-direction relationships from DimCustomer, DimProduct, DimRegion to FactSales" },
  { id: "pbi5", label: "Validate Model: Confirm 6 sales rows, 4 customers, 4 products, 3 regions, and Total Sales = ₹1,54,000" },
  { id: "pbi6", label: "Test Refresh: Update Wireless Mouse -> Wireless Optical Mouse in Products.csv, Refresh, and save .pbix" },
];

const CONNECTIVITY_REFERENCE_SNIPPET = `-- Optional Enterprise SQL Server Extension & Model Validation (DA M19)
-- 1. Create RetailOperations.Inventory in SQL Server and import as FactInventory:
CREATE TABLE Inventory (
    ProductID VARCHAR(10),
    WarehouseID VARCHAR(10),
    AvailableQuantity INT,
    LastUpdated DATE
);

INSERT INTO Inventory VALUES
('P101', 'WH01', 25, '2026-01-10'),
('P102', 'WH01', 150, '2026-01-10'),
('P103', 'WH02', 75, '2026-01-10'),
('P104', 'WH02', 40, '2026-01-10');

-- 2. Power Query M Custom Column for FactSales[SalesAmount]:
-- = Table.AddColumn(ChangedType, "SalesAmount", each [Quantity] * [UnitPrice], Currency.Type)
-- Verified Sample Total SalesAmount across 6 orders = ₹1,54,000`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which Power BI component is primarily responsible for data preparation and transformation?",
    options: ["Power BI Service", "Power Query", "Power BI Mobile", "Workspace"],
    correctIndex: 1,
    explanation: "Power Query (powered by M) connects, cleans, reshapes, and transforms data before loading it into the semantic model.",
  },
  {
    id: 2,
    question: "What happens in Import mode?",
    options: [
      "All data remains in SQL Server",
      "A copy of selected data is loaded into the semantic model",
      "Power BI deletes source records",
      "Only column names are imported",
    ],
    correctIndex: 1,
    explanation: "Import mode loads a compressed in-memory copy of the selected data into Power BI's semantic model.",
  },
  {
    id: 3,
    question: "Which mode queries the underlying source when report visuals request data?",
    options: ["Import", "DirectQuery", "CSV", "Excel"],
    correctIndex: 1,
    explanation: "DirectQuery leaves data in the source system and translates visual interactions into live source queries.",
  },
  {
    id: 4,
    question: "What is the primary role of an on-premises data gateway?",
    options: [
      "Create visualizations",
      "Connect Power BI Service to supported private/on-premises sources",
      "Clean CSV data",
      "Create DAX measures",
    ],
    correctIndex: 1,
    explanation: "An On-Premises Data Gateway acts as a secure bridge between Power BI Service in the cloud and private network data sources.",
  },
  {
    id: 5,
    question: "Which Power BI file format is used for a standard Desktop project?",
    options: [".xlsx", ".csv", ".pbix", ".sql"],
    correctIndex: 2,
    explanation: "Power BI Desktop saves reports, semantic models, Power Query definitions, and imported data in `.pbix` files.",
  },
  {
    id: 6,
    question: "Which command applies Power Query transformations and loads configured data?",
    options: ["Publish", "Close & Apply", "Export", "New Measure"],
    correctIndex: 1,
    explanation: "`Close & Apply` executes the Power Query steps and loads enabled queries into the Power BI semantic model.",
  },
  {
    id: 7,
    question: "Which storage mode can behave as Import or DirectQuery depending on query context?",
    options: ["Dual", "CSV", "Live connection only", "Anonymous"],
    correctIndex: 0,
    explanation: "Dual storage mode allows a table (typically a shared dimension) to serve both Import and DirectQuery queries in a composite model.",
  },
  {
    id: 8,
    question: "What is the purpose of data source credentials?",
    options: [
      "Change visual formatting",
      "Authenticate access to a source",
      "Create report pages",
      "Calculate total revenue",
    ],
    correctIndex: 1,
    explanation: "Credentials authenticate Power BI's permission to read from databases, cloud services, or protected files.",
  },
  {
    id: 9,
    question: "What does a semantic model contain?",
    options: [
      "Only report screenshots",
      "Tables, relationships and analytical definitions",
      "Only raw CSV files",
      "Only workspace users",
    ],
    correctIndex: 1,
    explanation: "A semantic model stores tables, relationships, measures, calculated columns, hierarchies, and security rules.",
  },
  {
    id: 10,
    question: "Which workspace role is primarily intended for users who only consume content?",
    options: ["Admin", "Member", "Contributor", "Viewer"],
    correctIndex: 3,
    explanation: "The `Viewer` role allows users to view and interact with published reports and dashboards without editing workspace assets.",
  },
  {
    id: 11,
    question: "What happens when an Import model is not refreshed after its source changes?",
    options: [
      "It automatically imports every update",
      "It continues to reflect the previously imported data",
      "It deletes the model",
      "It automatically changes to DirectQuery",
    ],
    correctIndex: 1,
    explanation: "Import models hold a snapshot from the last refresh until a manual, scheduled, or incremental refresh runs.",
  },
  {
    id: 12,
    question: "What is query folding?",
    options: [
      "Combining visuals",
      "Translating supported transformations into source-side queries",
      "Compressing PBIX files manually",
      "Deleting duplicate reports",
    ],
    correctIndex: 1,
    explanation: "Query folding pushes supported Power Query transformations down to the source database engine (e.g., as native SQL).",
  },
];

export default function DataAnalyticsPowerBiFundamentals() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("ecosystem-views");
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
  const activePillar = PBI_PILLARS.find((s) => s.id === selectedPillar) || PBI_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="power-bi-fundamentals-data-connectivity" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M19 &middot; Data Analytics &amp; Business Intelligence
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              POWER BI DESKTOP &middot; IMPORT/DIRECTQUERY &middot; GATEWAYS &middot; WORKSPACES
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M19 &mdash; Power BI Fundamentals &amp; Data Connectivity
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master Power BI Desktop (`.pbix`), Service, Mobile, and On-Premises Data Gateways; connect Excel, CSV, SQL, and web sources; choose between Import, DirectQuery, Dual, Composite, and Live Connection modes; configure refresh, credentials, and privacy levels; and build the 4-source Retail Sales Analytics dataset.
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
          <DataAnalyticsPowerBiFundamentalsSections />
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
                1. Power BI &amp; Connectivity Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Retail_Sales_Analytics Lab ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. SQL Extension &amp; M Reference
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
                  {PBI_PILLARS.map((pillar) => (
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
                      <span>Retail_Sales_Analytics.pbix Lab Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Connect 4 business files, build 1:M relationships, and verify Total Sales = ₹1,54,000.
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
                  <h3 className="text-xl font-extrabold">SQL Server Extension &amp; M SalesAmount Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Enterprise SQL Inventory table setup plus the M custom column formula for `FactSales[SalesAmount]`.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {CONNECTIVITY_REFERENCE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>M19 Assessment</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      12 questions covering Power Query, Import vs. DirectQuery, gateways, .pbix, Close &amp; Apply, Dual mode, credentials, semantic models, Viewer role, refresh, and query folding.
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
            onClick={() => navigate("/learning/data-analytics/data-preparation-transformation-power-query")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M18 — Data Preparation &amp; Transformation with Power Query</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/power-bi-data-modeling-relationships")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M20 — Power BI Data Modeling &amp; Relationships</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
