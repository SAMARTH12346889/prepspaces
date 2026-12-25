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
import DataAnalyticsNumpyPandasSections from "./DataAnalyticsNumpyPandasSections";

const NUMPY_PANDAS_PILLARS = [
  {
    id: "numpy-vectorization",
    title: "1. NumPy ndarrays, Vectorization & Broadcasting",
    summary: "Operate on homogeneous numerical arrays with shape, axis, Boolean masks, and ufuncs.",
    details: [
      "Unlike Python lists (`prices * 2` repeats elements), NumPy `ndarray` multiplies every element vectorially.",
      "`axis=0` aggregates down rows (per column); `axis=1` aggregates across columns (per row).",
      "Use `ddof=1` in `np.std(..., ddof=1)` for sample standard deviation instead of the default `ddof=0`.",
    ],
  },
  {
    id: "pandas-ingest-inspect",
    title: "2. Series, DataFrames, Ingestion & Profiling",
    summary: "Load CSV, Excel, and nested JSON, then inspect structure before cleaning.",
    details: [
      "Profile raw data with `.shape`, `.info()`, `.describe(include='all')`, `.isna().sum()`, and `.duplicated().sum()`.",
      "Use `df.loc[...]` for label-based selection (inclusive slices) and `df.iloc[...]` for positional selection (exclusive).",
      "Always filter DataFrames with `&` and `|` wrapped in parentheses—never Python `and`/`or`.",
    ],
  },
  {
    id: "cleaning-types-dates",
    title: "3. Missing Values, Duplicates, Types, .str & .dt",
    summary: "Coerce dirty numbers/dates, deduplicate by grain, and standardize text cleanly.",
    details: [
      "Use `pd.to_numeric(..., errors='coerce')` and `pd.to_datetime(..., errors='coerce')` so bad inputs become `NaN`/`NaT`.",
      "Use nullable `Int64` dtype for integer IDs that may contain missing values.",
      "Preserve the distinction between unknown/missing values (e.g., missing email) and true zeros.",
    ],
  },
  {
    id: "merge-groupby-reshape",
    title: "4. Validated Merges, GroupBy, Pivot/Melt & Export",
    summary: "Combine multi-table data safely with validate= and indicator=True, then export reports.",
    details: [
      "Always pass `validate='many_to_one'` (or appropriate cardinality) and `indicator=True` in `merge()` to catch orphan keys.",
      "Use `pivot_table()` instead of `pivot()` when duplicate index-column pairs need aggregation (`aggfunc='sum'`).",
      "Reconcile totals across fact and summary tables with `np.isclose()` and export with `index=False`.",
    ],
  },
];

const LAB_TASKS = [
  { id: "np1", label: "Setup: Create DA_M13_Pandas_Project/, .venv, and run src/create_sample_data.py (5 messy files)" },
  { id: "np2", label: "Clean Customers & Orders: Deduplicate 101 (keep last), preserve Neha's missing email, exclude Order 5008 bad date" },
  { id: "np3", label: "Clean Items & Products: Strip commas from '60,000', coerce 'two' to NaN, dedup line 10, standardize categories" },
  { id: "np4", label: "Validated Merges: Catch Order 5007 (cust 999), Lines 9 & 11 (missing orders), and Line 12 (product 999)" },
  { id: "np5", label: "Verify Financials: Confirm 9 clean items, ₹155,500 gross, ₹6,600 discounts, ₹148,900 net revenue (10 units)" },
  { id: "np6", label: "Verify Summaries & Export: Jan ₹132,500 + Feb ₹16,400 = ₹148,900; export CSVs, JSON quality report, and Excel workbook" },
];

const MERGE_VALIDATE_SNIPPET = `# Validated Multi-Table Integration & Reconciliation Pattern (DA M13)
orders_customers = orders.merge(
    customers[["customer_id", "customer_name", "email", "city"]],
    on="customer_id",
    how="left",
    validate="many_to_one",
    indicator=True,
)
unmatched_orders = orders_customers[orders_customers["_merge"] == "left_only"]
valid_orders = orders_customers[orders_customers["_merge"] == "both"].drop(columns="_merge").copy()

# Retain zero-sale categories & products after GroupBy
product_summary = (
    products.merge(product_agg, on=["product_id", "product_name", "category"], how="left", validate="one_to_one")
    .fillna({"units_sold": 0, "total_gross_revenue": 0, "total_discount": 0, "net_revenue": 0, "completed_sales_lines": 0})
    .sort_values("net_revenue", ascending=False)
)

assert np.isclose(completed_sales["net_revenue"].sum(), product_summary["net_revenue"].sum())`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the main data structure in NumPy?",
    options: ["DataFrame", "Series", "ndarray", "Dictionary"],
    correctIndex: 2,
    explanation: "NumPy's core multidimensional homogeneous array structure is the `ndarray`.",
  },
  {
    id: 2,
    question: "What does NumPy array shape (3, 4) represent?",
    options: [
      "4 rows and 3 columns",
      "3 rows and 4 columns",
      "12 dimensions",
      "3 arrays containing 4 dimensions",
    ],
    correctIndex: 1,
    explanation: "In a 2D NumPy array, `.shape` returns `(rows, columns)`, so `(3, 4)` means 3 rows and 4 columns.",
  },
  {
    id: 3,
    question: "Which NumPy operation multiplies every element by 2?",
    options: ["Python list repetition", "array * 2", "array + 2", "array.reshape(2)"],
    correctIndex: 1,
    explanation: "NumPy vectorized arithmetic (`array * 2`) multiplies every element in the array by 2.",
  },
  {
    id: 4,
    question: "What is broadcasting?",
    options: [
      "Sending data to a server",
      "Allowing compatible array shapes to participate in element-wise operations",
      "Removing duplicates",
      "Creating a DataFrame",
    ],
    correctIndex: 1,
    explanation: "Broadcasting automatically expands compatible smaller arrays or scalars across larger array dimensions during element-wise operations.",
  },
  {
    id: 5,
    question: "What is a pandas Series?",
    options: [
      "A two-dimensional table",
      "A one-dimensional labeled array",
      "An Excel file",
      "A database server",
    ],
    correctIndex: 1,
    explanation: "A pandas `Series` is a 1D labeled array with an index and a dtype; multiple Series form a `DataFrame`.",
  },
  {
    id: 6,
    question: "What does df.info() provide?",
    options: [
      "Only the first five rows",
      "Structure, non-null counts, data types and memory information",
      "Only total revenue",
      "A duplicate-free dataset",
    ],
    correctIndex: 1,
    explanation: "`df.info()` prints column names, non-null counts, data types, and memory usage.",
  },
  {
    id: 7,
    question: "Which function reads a CSV dataset?",
    options: ["pd.read_excel()", "pd.read_json()", "pd.read_csv()", "pd.to_csv()"],
    correctIndex: 2,
    explanation: "`pd.read_csv()` imports CSV files into a pandas DataFrame.",
  },
  {
    id: 8,
    question: "How do you count missing values by column?",
    options: ["df.empty()", "df.isna().sum()", "df.dropna()", "df.count_duplicates()"],
    correctIndex: 1,
    explanation: "`df.isna().sum()` counts `True` (missing) values down each column.",
  },
  {
    id: 9,
    question: "Which method removes duplicate records?",
    options: ["drop_duplicates()", "remove_rows()", "unique_rows()", "drop_columns()"],
    correctIndex: 0,
    explanation: "`df.drop_duplicates()` removes duplicate rows, optionally scoped to business keys via `subset=[...]`.",
  },
  {
    id: 10,
    question: "Which function converts a column into datetime?",
    options: ["pd.to_numeric()", "pd.to_datetime()", "pd.to_excel()", "pd.Series()"],
    correctIndex: 1,
    explanation: "`pd.to_datetime()` parses date strings into pandas datetime64 values (with `errors='coerce'` turning invalid dates into `NaT`).",
  },
  {
    id: 11,
    question: "Which pandas operation is most similar to SQL JOIN?",
    options: ["melt()", "concat()", "merge()", "describe()"],
    correctIndex: 2,
    explanation: "`pd.merge()` combines DataFrames on matching key columns just like SQL `JOIN`.",
  },
  {
    id: 12,
    question: "What does GROUP BY in pandas generally use?",
    options: ["pivot()", "groupby()", "sort_index()", "dropna()"],
    correctIndex: 1,
    explanation: "`df.groupby()` splits rows into groups and applies aggregate functions like `.sum()` or `.agg()`.",
  },
  {
    id: 13,
    question: "What is the main purpose of melt()?",
    options: [
      "Convert long to wide",
      "Convert wide to long",
      "Delete missing values",
      "Merge matching IDs",
    ],
    correctIndex: 1,
    explanation: "`df.melt()` unpivots wide columns into long-format `variable` and `value` rows.",
  },
  {
    id: 14,
    question: "What is the main difference between pivot() and pivot_table()?",
    options: [
      "pivot() cannot reshape",
      "pivot_table() supports aggregation for repeated combinations",
      "pivot() is only for numbers",
      "They are identical",
    ],
    correctIndex: 1,
    explanation: "`pivot()` fails on duplicate index-column pairs, whereas `pivot_table()` aggregates them with `aggfunc`.",
  },
  {
    id: 15,
    question: "What is merge(validate='many_to_one') used for?",
    options: [
      "Sort records",
      "Check that right-side merge keys are unique",
      "Remove all missing values",
      "Convert text into dates",
    ],
    correctIndex: 1,
    explanation: "`validate='many_to_one'` enforces that the right-hand lookup table has unique merge keys, preventing accidental row multiplication.",
  },
];

export default function DataAnalyticsNumpyPandas() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("numpy-vectorization");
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
  const activePillar = NUMPY_PANDAS_PILLARS.find((s) => s.id === selectedPillar) || NUMPY_PANDAS_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="numpy-pandas-data-manipulation" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M13 &middot; University-level curriculum
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              NUMPY &middot; PANDAS &middot; MERGE &middot; GROUPBY &middot; PIVOT/MELT &middot; DATA CLEANING
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M13 &mdash; NumPy, Pandas &amp; Data Manipulation
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Python + NumPy + pandas + Data Engineering Foundations. Master NumPy ndarrays, vectorization and broadcasting, pandas Series and DataFrames, multi-format ingestion (CSV, Excel, JSON), data cleaning, GroupBy aggregations, validated merges, pivot/melt reshaping, and an end-to-end 5-file retail integration pipeline.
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
          <DataAnalyticsNumpyPandasSections />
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
                1. NumPy &amp; pandas Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. 5-File Integration Lab ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Validated Merge &amp; Reconciliation
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (15 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "pillars" && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {NUMPY_PANDAS_PILLARS.map((pillar) => (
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
                      <span>DA_M13_Pandas_Project Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your 5-file cleaning &amp; integration pipeline and verify against ₹148,900 net revenue.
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
                  <h3 className="text-xl font-extrabold">Validated Merge &amp; Financial Reconciliation Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Enforces `validate='many_to_one'`, surfaces orphan keys via `indicator=True`, retains zero-sale products, and verifies totals with `np.isclose()`.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {MERGE_VALIDATE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M13 NumPy &amp; pandas Quiz</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      15 questions covering NumPy ndarrays, broadcasting, Series/DataFrames, missing values, merge validation, GroupBy, and reshaping.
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
                        Submit assessment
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
            onClick={() => navigate("/learning/data-analytics/python-programming-essentials-for-analysts")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M12 — Python Programming Essentials for Analysts</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/exploratory-data-analysis-data-visualization-python")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M14 — EDA &amp; Data Visualization with Python</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
