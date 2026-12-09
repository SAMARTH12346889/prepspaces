import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  HelpCircle,
  Layers,
  ListChecks,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataAnalyticsGovernanceEthicsSections from "./DataAnalyticsGovernanceEthicsSections";

const GOVERNANCE_PILLARS = [
  {
    id: "quality",
    title: "1. Quality & Profiling",
    summary: "Evaluate Accuracy, Completeness, Consistency, Validity, Timeliness, and Uniqueness.",
    details: [
      "Run structural, content, and relationship profiling before trusting any dataset.",
      "Investigate duplicates (exact, partial, near), missingness (MCAR/MAR/MNAR), and outliers (IQR/Z-score).",
      "Never mask critical field failures behind a single overall average quality score.",
    ],
  },
  {
    id: "governance",
    title: "2. Governance & Lineage",
    summary: "Assign Data Owners, Stewards, Custodians, and trace source-to-report Data Lineage.",
    details: [
      "Data Owners hold business accountability; Data Stewards manage definitions and quality; Custodians manage infrastructure.",
      "Technical lineage maps tables/pipelines; Business lineage explains metric rules (e.g., net revenue).",
      "Manage the full lifecycle from collection and validation through retention and secure deletion.",
    ],
  },
  {
    id: "privacy-security",
    title: "3. Privacy, DPDP & CIA Triad",
    summary: "Enforce Purpose Limitation, Data Minimisation, Consent, RBAC, Least Privilege & CIA.",
    details: [
      "Protect direct and indirect identifiers; pseudonymized data remains personal data if re-identifiable.",
      "Use free, specific, informed, unambiguous consent—never treat 'Maybe' as affirmative permission.",
      "Balance Confidentiality, Integrity, and Availability with encryption, masking, MFA, and audit logs.",
    ],
  },
  {
    id: "ethics-bias",
    title: "4. Bias, Fairness & Causation",
    summary: "Detect analytical bias, audit subgroup fairness, and separate correlation from causation.",
    details: [
      "Watch for selection, sampling, historical, measurement, reporting, confirmation, and proxy bias.",
      "Correlation (r ∈ [-1, 1]) does not imply causation due to confounding, reverse causality, or spurious links.",
      "Report aggregated, privacy-preserving insights with explicit assumptions and limitations.",
    ],
  },
];

const AUDIT_LAB_TASKS = [
  { id: "a1", label: "Task 1 & 2: Inspect 14 records / 12 fields and compute missing-value rates (email, phone, age, last_purchase)" },
  { id: "a2", label: "Task 3: Investigate potential duplicate entity pair C001 (Asha Rao) vs. C007 (Asha R.)" },
  { id: "a3", label: "Task 4: Flag validity & consistency defects (BOM, 2026/05/02, isha@example, consent variants, active/ACTIVE)" },
  { id: "a4", label: "Task 5: Investigate outliers (age -5, age 150, LTV -2500, LTV ₹2,00,000, future date 2026-12-30)" },
  { id: "a5", label: "Task 6 & 7: Define 12 validation rules (DQ001–DQ012) and build the ShopSphere Data-Quality Scorecard" },
  { id: "a6", label: "Task 8 & 9: Complete Privacy/Security review (including under-18 C004) & Executive Audit Report" },
];

const AUDIT_SCORECARD_SNIPPET = `ShopSphere_Customers.csv Audit Scorecard (14 Records, 12 Fields):
Core-Field Completeness (5 required fields × 14 = 70): 69 / 70 = 98.57%
Customer ID Uniqueness:                                14 / 14 = 100.00% (Entity duplicate C001/C007 pending!)
Email Syntax Validity:                                 12 / 14 = 85.71%  (C003 missing, C009 isha@example)
Age-Range Validity (0–120):                            12 / 14 = 85.71%  (C006=-5, C011=150; C004=17 review)
Non-Negative Order & LTV Check:                        13 / 14 = 92.86%  (C010: -1 orders, -2500 LTV)
Consent-Category Recognition:                          13 / 14 = 92.86%  (C010 'Maybe' unrecognized)

Outlier Fences (IQR):
  IQR = Q3 - Q1
  Lower Fence = Q1 - 1.5 × IQR  |  Upper Fence = Q3 + 1.5 × IQR`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What does data accuracy measure?",
    options: [
      "Number of records",
      "Whether values represent reality correctly",
      "Number of columns",
      "Data refresh frequency",
    ],
    correctIndex: 1,
    explanation: "Accuracy measures how closely recorded values represent the actual real-world information.",
  },
  {
    id: 2,
    question: "Which data-quality dimension checks whether required information is present?",
    options: ["Consistency", "Timeliness", "Completeness", "Uniqueness"],
    correctIndex: 2,
    explanation: "Completeness evaluates whether all required values for an intended use are present.",
  },
  {
    id: 3,
    question: "What is an exact duplicate?",
    options: [
      "Two similar customer names",
      "Two identical records under the defined comparison fields",
      "A missing email",
      "A high numerical value",
    ],
    correctIndex: 1,
    explanation: "Exact duplicates contain identical values across all relevant comparison fields.",
  },
  {
    id: 4,
    question: "What should an analyst do with a potential outlier?",
    options: [
      "Delete it immediately",
      "Replace it with zero",
      "Investigate it against source information and business context",
      "Always use the mean",
    ],
    correctIndex: 2,
    explanation: "An outlier may be a legitimate extreme observation (e.g., high-value customer) or a data-entry error; always investigate before acting.",
  },
  {
    id: 5,
    question: "Which technique identifies potential outliers using quartiles?",
    options: ["Foreign keys", "IQR", "Data masking", "Sampling"],
    correctIndex: 1,
    explanation: "The Interquartile Range (IQR = Q3 − Q1) uses 1.5×IQR fences around Q1 and Q3 to flag potential outliers.",
  },
  {
    id: 6,
    question: "What is data profiling?",
    options: [
      "Creating employee profiles",
      "Examining data structure, content and relationships",
      "Deleting all missing values",
      "Designing a website",
    ],
    correctIndex: 1,
    explanation: "Data profiling inspects a dataset's structure, statistical content, and cross-table relationships before relying on it.",
  },
  {
    id: 7,
    question: "Who is primarily accountable for the business meaning and governance of a data domain?",
    options: [
      "Data Owner",
      "Website visitor",
      "Every employee equally",
      "External customer",
    ],
    correctIndex: 0,
    explanation: "The Data Owner holds business accountability for approving definitions, quality expectations, and access policies.",
  },
  {
    id: 8,
    question: "What is the primary purpose of data lineage?",
    options: [
      "Improve chart colours",
      "Track data origins and transformations",
      "Increase customer advertising",
      "Replace databases",
    ],
    correctIndex: 1,
    explanation: "Data lineage traces where data originated, how it moved, and what transformations produced final metrics.",
  },
  {
    id: 9,
    question: "What is the principle of data minimisation?",
    options: [
      "Collect all possible information",
      "Collect information necessary for the defined purpose",
      "Never store data",
      "Delete every customer record",
    ],
    correctIndex: 1,
    explanation: "Data minimisation limits personal data collection and retention to what is genuinely necessary for the specified purpose.",
  },
  {
    id: 10,
    question: "What does the CIA security triad represent?",
    options: [
      "Customer, Information, Analytics",
      "Confidentiality, Integrity, Availability",
      "Collection, Integration, Accuracy",
      "Consent, Identity, Authentication",
    ],
    correctIndex: 1,
    explanation: "The CIA triad stands for Confidentiality, Integrity, and Availability.",
  },
  {
    id: 11,
    question: "Which is an example of selection bias?",
    options: [
      "Randomly selecting all eligible groups",
      "Surveying only premium customers and generalizing to all customers",
      "Validating email formats",
      "Removing duplicated IDs",
    ],
    correctIndex: 1,
    explanation: "Surveying only premium customers excludes ordinary customers, making the sample unrepresentative of the full population.",
  },
  {
    id: 12,
    question: "Does correlation prove causation?",
    options: ["Always", "Only with large datasets", "No", "Only with positive correlations"],
    correctIndex: 2,
    explanation: "Correlation measures association, which does not prove causation due to confounding, reverse causality, or spurious links.",
  },
  {
    id: 13,
    question: "What is the best response to ambiguous marketing consent?",
    options: [
      "Assume permission",
      "Convert it to Yes",
      "Treat it as unverified and investigate",
      "Delete all customer information",
    ],
    correctIndex: 2,
    explanation: "Consent must be clear and affirmative; ambiguous values like 'Maybe' must never be treated as permission.",
  },
  {
    id: 14,
    question: "What is a Data Steward generally responsible for?",
    options: [
      "Maintaining data definitions and quality",
      "Approving every company purchase",
      "Managing advertisements",
      "Designing product packaging",
    ],
    correctIndex: 0,
    explanation: "Data Stewards maintain data definitions, metadata, and coordinate routine data-quality monitoring and issue resolution.",
  },
  {
    id: 15,
    question: "Why should sensitive identifiers be removed from general dashboards?",
    options: [
      "To make dashboards smaller",
      "To reduce unnecessary personal-data exposure",
      "To increase revenue directly",
      "To hide poor performance",
    ],
    correctIndex: 1,
    explanation: "General business performance dashboards rarely need personal identifiers; aggregating protects privacy and reduces exposure risk.",
  },
];

export default function DataAnalyticsGovernanceEthics() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("quality");
  const [checkedLabTasks, setCheckedLabTasks] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabTask = (id) => {
    setCheckedLabTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabTasks = AUDIT_LAB_TASKS.filter((e) => checkedLabTasks[e.id]).length;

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
  const activePillar = GOVERNANCE_PILLARS.find((s) => s.id === selectedPillar) || GOVERNANCE_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="data-quality-governance-privacy-ethics" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M4 &middot; Phase 1 — Business, Data &amp; Analytics Foundations
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DATA QUALITY &middot; GOVERNANCE &middot; PRIVACY &amp; DPDP &middot; BIAS &amp; ETHICS &middot; CIA TRIAD
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DA M4 &mdash; Data Quality, Governance, Privacy &amp; Ethics
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Intermediate &middot; University-level curriculum. Master data profiling, quality scorecards, data ownership &amp; lineage, privacy &amp; India&apos;s DPDP framework, bias &amp; fairness, correlation vs. causation, security controls, and the ShopSphere customer-data audit.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-stone-200 pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#f97316] text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              <ShieldCheck size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataAnalyticsGovernanceEthicsSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("pillars")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "pillars"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. Quality &amp; Governance Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. ShopSphere Audit Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("scorecard")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "scorecard"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. Audit Scorecard Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (15 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    Data Quality, Governance &amp; Responsible Analytics Pillars
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {GOVERNANCE_PILLARS.map((pillar) => (
                    <button
                      key={pillar.id}
                      onClick={() => setSelectedPillar(pillar.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPillar === pillar.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{pillar.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{pillar.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activePillar.title} &mdash; Key Mechanics
                  </div>
                  <ul className="space-y-2">
                    {activePillar.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-stone-700">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "lab" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DA M4 Lab &mdash; ShopSphere_Customers.csv Audit
                    </h2>
                  </div>
                  <span className="rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs font-bold text-stone-700">
                    {completedLabTasks} / {AUDIT_LAB_TASKS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {AUDIT_LAB_TASKS.map((item) => {
                    const checked = Boolean(checkedLabTasks[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabTask(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-stone-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-stone-700"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "scorecard" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    ShopSphere Audit Scorecard &amp; Outlier Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-stone-900 text-stone-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{AUDIT_SCORECARD_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DA M4 &mdash; Knowledge Assessment
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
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
                      <div key={q.id} className="rounded-2xl border border-stone-200 p-5 space-y-3 bg-stone-50/50">
                        <div className="font-bold text-sm sm:text-base text-stone-900">
                          Q{idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle = "border-stone-200 bg-white text-stone-700 hover:bg-stone-50";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (selected && optIdx !== q.correctIndex) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle = "border-[#f97316] bg-orange-50 text-stone-900 font-semibold";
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
                                : "bg-stone-100 text-stone-800 border border-stone-200"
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
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-stone-200">
          <button
            onClick={() => navigate("/learning/data-analytics/data-fundamentals-sources-collection")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M3 — Data Fundamentals, Sources &amp; Collection</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/excel-for-data-analysis")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DA M5 — Excel for Data Analysis</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
