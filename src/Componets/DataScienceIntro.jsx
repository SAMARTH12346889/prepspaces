import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Layers,
  LineChart,
  ListChecks,
  TrendingUp,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import DataScienceIntroSections from "./DataScienceIntroSections";

const PPDAC_STAGES = [
  {
    id: "problem",
    title: "01 — Problem",
    summary: "Define the real-world research problem, knowledge gap, and the exact statistical question to answer.",
    details: [
      "Identify the real-world problem and target population before opening any spreadsheet or writing code.",
      "Ensure the question anticipates variability and defines measurable outcomes and context.",
      "Example: 'Which recorded student characteristics are associated with course completion?'",
    ],
  },
  {
    id: "plan",
    title: "02 — Plan",
    summary: "Select the population, sampling frame, observational unit, variables, measurement scales, and study design.",
    details: [
      "Distinguish target population vs sampling frame to avoid coverage gaps and selection bias.",
      "Classify variables (nominal, ordinal, interval, ratio; discrete vs continuous).",
      "Match the study design (observational vs experimental) to the question (descriptive, associational, causal, or predictive).",
    ],
  },
  {
    id: "data",
    title: "03 — Data",
    summary: "Collect or obtain suitable observations while guarding against measurement, recall, and non-response biases.",
    details: [
      "Document how observations were generated, recorded, and whether records are complete.",
      "Investigate missing values, duplicates, and inconsistent definitions rather than ignoring them.",
      "Remember: more data does not automatically fix systematic bias.",
    ],
  },
  {
    id: "analysis",
    title: "04 — Analysis",
    summary: "Examine patterns, variation, group differences, and relationships using appropriate statistical methods.",
    details: [
      "Choose operations valid for each variable's measurement scale (e.g., never average nominal codes).",
      "Check for confounding variables that could distort observed associations.",
      "Distinguish statistical detectability from practical real-world importance.",
    ],
  },
  {
    id: "conclusion",
    title: "05 — Conclusion",
    summary: "Interpret findings in context, communicate uncertainty and limitations, and avoid unsupported causal claims.",
    details: [
      "Restrict generalizations to the population the sample can legitimately represent.",
      "State study design limitations clearly (association vs causation).",
      "Iterate back to earlier PPDAC stages if interpretation reveals a measurement or design flaw.",
    ],
  },
];

const LAB_CHECKLIST_ITEMS = [
  { id: "lab1_1", label: "Lab 01 Task 1–3: Formulate research problem, population/sampling frame, and observational unit (5,000 students)" },
  { id: "lab1_2", label: "Lab 01 Task 4: Classify all 10 student variables by type and measurement scale" },
  { id: "lab1_3", label: "Lab 01 Task 5: Write 5 statistical questions (descriptive, comparative, associational, causal, predictive)" },
  { id: "lab1_4", label: "Lab 01 Task 6–7: Justify experimental vs observational design for tutoring & list 5+ dataset limitations" },
  { id: "lab2_1", label: "Lab 02 Tasks 1–5: Classify remote-work productivity claim & verify percentage difference (+35.48%)" },
  { id: "lab2_2", label: "Lab 02 Tasks 6–10: Identify confounding variables (working hours, experience), propose better design & balanced conclusion" },
];

const LAB_REFERENCE_SNIPPET = `Lab 02 — Statistical Claim Investigation Calculations:
  Remote tasks/day  = 42
  Office tasks/day  = 31
  Observed % diff   = ((42 - 31) / 31) × 100 ≈ +35.48%

Confounding Factors in Lab 02 Comparison:
  - Working hours/day: Remote (9 hrs) vs Office (8 hrs) -> Tasks/hr: 4.67 vs 3.88
  - Experience (years): Remote (6 yrs) vs Office (4 yrs)
  - Conclusion: Observational comparison shows a difference, NOT proof that remote work alone caused +35% productivity.

5 Question Types (Online Education Scenario):
  - Descriptive:   What proportion of students complete their courses?
  - Comparative:   Do online and classroom students have different examination scores?
  - Associational: Is weekly study time associated with current examination performance?
  - Causal:        Does introducing an additional tutoring programme improve examination scores?
  - Predictive:    Which enrolled students are likely to discontinue their courses?`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of statistics?",
    options: [
      "To store data",
      "To learn from data while accounting for uncertainty",
      "To create visualizations only",
      "To write programming code",
    ],
    correctIndex: 1,
    explanation:
      "Statistics is the scientific discipline of learning about a larger population from available data while accounting for uncertainty and variation.",
  },
  {
    id: 2,
    question: "What is the complete group a researcher wants to study called?",
    options: ["Sample", "Variable", "Population", "Observation"],
    correctIndex: 2,
    explanation:
      "A population is the complete set of individuals, objects, events, or units that a research question is intended to describe or study.",
  },
  {
    id: 3,
    question: "What does one row represent in a student-level dataset?",
    options: [
      "Always one university",
      "One observational unit",
      "The sample size",
      "A research question",
    ],
    correctIndex: 1,
    explanation:
      "An observational unit is the basic entity on which information is collected, represented by one observation (row) in a dataset.",
  },
  {
    id: 4,
    question: "Which variable is nominal?",
    options: [
      "Temperature",
      "Customer satisfaction ranking",
      "Payment method",
      "Weight",
    ],
    correctIndex: 2,
    explanation:
      "Payment method (e.g., Cash, Card, UPI) consists of distinct categories with no natural ranking or numerical order.",
  },
  {
    id: 5,
    question: "Which measurement scale has equal intervals but no true zero?",
    options: ["Nominal", "Ordinal", "Interval", "Ratio"],
    correctIndex: 2,
    explanation:
      "An interval scale (such as Celsius or Fahrenheit) has equal differences between adjacent units, but zero does not represent the complete absence of the quantity.",
  },
  {
    id: 6,
    question: "Which variable is discrete?",
    options: ["Height", "Time", "Number of orders", "Temperature"],
    correctIndex: 2,
    explanation:
      "Number of orders takes distinct, countable integer values (0, 1, 2, 3...), whereas height, time, and temperature are continuous measurements.",
  },
  {
    id: 7,
    question: "Which research question is associational?",
    options: [
      "What is the average income?",
      "Is study time related to examination scores?",
      "Does a medicine cause recovery?",
      "Which customer will leave?",
    ],
    correctIndex: 1,
    explanation:
      "Associational questions investigate whether two or more variables change together or are related, without claiming causation.",
  },
  {
    id: 8,
    question: "What is the main characteristic of an experimental study?",
    options: [
      "Only existing records are analysed",
      "The researcher assigns an intervention or treatment",
      "No outcome is measured",
      "Only one participant is required",
    ],
    correctIndex: 1,
    explanation:
      "In an experimental study, the researcher deliberately introduces or assigns an intervention, treatment, or condition and observes its effect.",
  },
  {
    id: 9,
    question: "What does random assignment primarily help with?",
    options: [
      "Increasing website traffic",
      "Supporting causal comparisons by balancing groups on average",
      "Guaranteeing perfect measurements",
      "Removing all uncertainty",
    ],
    correctIndex: 1,
    explanation:
      "Random assignment allocates participants by chance, balancing both known and unknown pre-existing characteristics across groups on average.",
  },
  {
    id: 10,
    question: "A company finds that advertising expenditure and sales increase together. What can it conclude immediately?",
    options: [
      "Advertising definitely causes sales",
      "Sales definitely cause advertising",
      "An association is observed",
      "The relationship is meaningless",
    ],
    correctIndex: 2,
    explanation:
      "Observing two variables increasing together establishes an association, not automatically causation, because confounding factors (such as seasonality) may be involved.",
  },
  {
    id: 11,
    question: "Which is an example of survivorship bias?",
    options: [
      "Including unsuccessful businesses",
      "Analysing only successful startups and ignoring failures",
      "Randomly selecting customers",
      "Measuring every transaction",
    ],
    correctIndex: 1,
    explanation:
      "Survivorship bias occurs when analysis focuses only on observations that remain visible (such as surviving startups) while ignoring those that failed or disappeared.",
  },
  {
    id: 12,
    question: "What does PPDAC stand for?",
    options: [
      "Population, Probability, Data, Algorithm, Conclusion",
      "Problem, Plan, Data, Analysis, Conclusion",
      "Problem, Programming, Development, Accuracy, Calculation",
      "Prediction, Planning, Design, Assessment, Control",
    ],
    correctIndex: 1,
    explanation:
      "PPDAC stands for Problem, Plan, Data, Analysis, Conclusion — an iterative framework for statistical investigations.",
  },
];

export default function DataScienceIntro() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("ppdac");
  const [selectedStage, setSelectedStage] = useState("problem");
  const [checkedLabItems, setCheckedLabItems] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleLabItem = (id) => {
    setCheckedLabItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedLabItems = LAB_CHECKLIST_ITEMS.filter((e) => checkedLabItems[e.id]).length;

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
  const activeStage = PPDAC_STAGES.find((s) => s.id === selectedStage) || PPDAC_STAGES[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#18181b] font-sans">
      <ModuleNav track="data-science" currentModuleId="statistical-thinking-data-analysis" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DS01 &middot; Phase 1 — Statistical Data Analysis
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              STATISTICAL THINKING &middot; RESEARCH DESIGN &middot; MEASUREMENT &middot; BIAS &middot; LABS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#18181b] tracking-tight">
            DS01 &mdash; Statistical Thinking &amp; Data Analysis
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-stone-600 max-w-4xl">
            Beginner to Intermediate &middot; Foundation Module (Theory + Research + Practical Lab). Learn how to formulate statistical questions, define populations and observational units, classify measurement scales, design studies, and evaluate evidence before writing analytical code.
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
              <LineChart size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <DataScienceIntroSections />
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("ppdac")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "ppdac"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                1. PPDAC Investigation Framework
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                2. DS01 Practical Lab Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                3. Question Types &amp; Lab 02 Reference
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#f97316] text-white shadow-xs"
                    : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
                }`}
              >
                4. Knowledge Assessment (12 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "ppdac" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    PPDAC Statistical Investigation Framework Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {PPDAC_STAGES.map((stage) => (
                    <button
                      key={stage.id}
                      onClick={() => setSelectedStage(stage.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedStage === stage.id
                          ? "border-[#f97316] bg-orange-50/70 shadow-xs"
                          : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                      }`}
                    >
                      <div className="font-bold text-sm text-stone-900">{stage.title}</div>
                      <div className="text-xs text-stone-600 mt-1">{stage.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 space-y-3">
                  <div className="font-bold text-stone-900 text-sm sm:text-base">
                    {activeStage.title} &mdash; Key Principles
                  </div>
                  <ul className="space-y-2">
                    {activeStage.details.map((item, idx) => (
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
                      DS01 Practical Labs &mdash; Investigation &amp; Claim Evaluation
                    </h2>
                  </div>
                  <span className="rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs font-bold text-stone-700">
                    {completedLabItems} / {LAB_CHECKLIST_ITEMS.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {LAB_CHECKLIST_ITEMS.map((item) => {
                    const checked = Boolean(checkedLabItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleLabItem(item.id)}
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

            {activeWorkbenchTab === "reference" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="text-[#f97316]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                    DS01 &mdash; Question Types &amp; Lab 02 Calculations Reference
                  </h2>
                </div>
                <div className="rounded-2xl bg-stone-900 text-stone-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{LAB_REFERENCE_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-3xl border border-[#e7e3da] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#f97316]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#18181b]">
                      DS01 &mdash; Knowledge Assessment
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
            onClick={() => navigate("/learning")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to Learning Tracks</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-science/data-quality-statistical-preprocessing")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs"
          >
            <span>Next: DS02 — Data Quality &amp; Statistical Preprocessing</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
