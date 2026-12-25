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
import DataAnalyticsPythonEssentialsSections from "./DataAnalyticsPythonEssentialsSections";

const PYTHON_PILLARS = [
  {
    id: "env-types",
    title: "1. Environment, Data Types & Decimal",
    summary: "Configure Python 3, Jupyter Notebook, snake_case variables, and exact Decimal currency math.",
    details: [
      "Verify Windows Python via `python --version` or `py --version`; launch Jupyter with `python -m notebook`.",
      "Use `Decimal(\"19.99\")` (constructed from strings) for exact currency arithmetic instead of binary floats.",
      "Use `is None` / `is not None` for identity checks rather than `== None`.",
    ],
  },
  {
    id: "collections-control",
    title: "2. Strings, Collections & Control Flow",
    summary: "Master lists, tuples, sets, dictionaries, if/elif/else, and for/while loops.",
    details: [
      "Lists (`[]`) are mutable and ordered; Tuples (`()`) are immutable; Sets (`{}`) store unique elements.",
      "Dictionaries (`{k: v}`) store structured records; use `.get(key, default)` to avoid `KeyError`.",
      "Use `break` to exit loops early, `continue` to skip iterations, and `pass` as a structural placeholder.",
    ],
  },
  {
    id: "functions-errors",
    title: "3. Functions, Comprehensions & Exceptions",
    summary: "Write modular functions with return values, list/dict comprehensions, and try/except blocks.",
    details: [
      "`return` sends values back to callers; `print()` displays output and implicitly returns `None`.",
      "Use list (`[x for x in items if cond]`) and dict comprehensions for concise transformations.",
      "Catch specific exceptions (`FileNotFoundError`, `ValueError`, `KeyError`, `ZeroDivisionError`) and log failures.",
    ],
  },
  {
    id: "files-venv",
    title: "4. CSV, JSON, Excel & Virtual Environments",
    summary: "Automate file I/O with UTF-8, isolate dependencies in `.venv`, and export reports.",
    details: [
      "`csv.DictReader` yields string values—convert numeric fields to `int`/`Decimal` before calculating.",
      "Use `json.dump(report, file, indent=4, default=str)` to serialize `Decimal` values inside tuples/dicts.",
      "Isolate project dependencies with `python -m venv .venv`, `.venv\\Scripts\\Activate.ps1`, and `requirements.txt`.",
    ],
  },
];

const LAB_TASKS = [
  { id: "py1", label: "Setup: Create DA_M12_Transaction_Analysis/, .venv, and data/transactions.csv (12 rows)" },
  { id: "py2", label: "Validation: Implement src/validation.py checking required fields, positive IDs/qty, discount bounds, and status" },
  { id: "py3", label: "Analysis: Implement src/analysis.py using Decimal and defaultdict for completed transactions only" },
  { id: "py4", label: "Main Script: Implement src/main.py with duplicate ID detection, try/except FileNotFoundError, and exports" },
  { id: "py5", label: "Verify Totals: Confirm 11 completed lines, 21 units, ₹298,100 gross, ₹8,400 discount, ₹289,700 net" },
  { id: "py6", label: "Verify Ranking & Exports: Confirm Laptop (₹234,000) #1 and inspect business_summary.json & product_revenue.csv" },
];

const ANALYSIS_REFERENCE_SNIPPET = `# src/analysis.py & JSON/CSV Safe Export Pattern (DA M12)
from collections import defaultdict
from decimal import Decimal
import csv, json

def analyze_transactions(transactions):
    completed = [row for row in transactions if row["status"] == "completed"]
    total_units = 0
    gross_revenue = Decimal("0")
    total_discount = Decimal("0")
    net_revenue = Decimal("0")
    product_revenue = defaultdict(lambda: Decimal("0"))
    category_revenue = defaultdict(lambda: Decimal("0"))

    for row in completed:
        qty = int(row["quantity"])
        price = Decimal(str(row["unit_price"]))
        discount = Decimal(str(row["discount"]))
        gross = qty * price
        net = gross - discount
        total_units += qty
        gross_revenue += gross
        total_discount += discount
        net_revenue += net
        product_revenue[row["product"]] += net
        category_revenue[row["category"]] += net

    top_products = sorted(product_revenue.items(), key=lambda x: x[1], reverse=True)
    return {
        "total_transactions": len(completed),
        "total_units": total_units,
        "gross_revenue": gross_revenue,
        "total_discount": total_discount,
        "net_revenue": net_revenue,
        "average_transaction_line_value": net_revenue / len(completed) if completed else Decimal("0"),
        "top_products": top_products,
        "category_revenue": dict(category_revenue),
    }

# Safe JSON & CSV serialization preserving exact Decimal values:
# json.dump(report, json_file, indent=4, default=str)
# writer.writerows((product, str(rev)) for product, rev in report["top_products"])`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is Python primarily used for?",
    options: [
      "Only database storage",
      "General-purpose programming, automation and analysis",
      "Only spreadsheet formatting",
      "Only operating systems",
    ],
    correctIndex: 1,
    explanation: "Python is a general-purpose, high-level programming language widely used for automation, data analysis, web apps, and ML.",
  },
  {
    id: 2,
    question: "Which command commonly checks the Python version on Windows?",
    options: ["python --version", "python --remove", "pip --version", "python --folder"],
    correctIndex: 0,
    explanation: "`python --version` (or `py --version` on Windows) displays the active Python interpreter version.",
  },
  {
    id: 3,
    question: "Which environment is especially useful for interactive analytical code cells?",
    options: ["Jupyter Notebook", "PowerShell only", "Excel formulas", "File Explorer"],
    correctIndex: 0,
    explanation: "Jupyter Notebook lets analysts run code cell by cell, inspect intermediate outputs, and mix Markdown notes with visualizations.",
  },
  {
    id: 4,
    question: "What is the type of 100?",
    options: ["float", "str", "int", "bool"],
    correctIndex: 2,
    explanation: "Whole numbers without a decimal point are represented by the `int` type in Python.",
  },
  {
    id: 5,
    question: "Which Python type provides exact decimal arithmetic?",
    options: ["float", "Decimal", "str", "bool"],
    correctIndex: 1,
    explanation: "`decimal.Decimal` provides exact base-10 arithmetic, avoiding binary floating-point rounding errors in currency calculations.",
  },
  {
    id: 6,
    question: "Which collection is mutable and ordered?",
    options: ["Tuple", "Set", "List", "None"],
    correctIndex: 2,
    explanation: "A `list` preserves insertion/index order and allows elements to be added, modified, or removed after creation.",
  },
  {
    id: 7,
    question: "Which collection stores key-value pairs?",
    options: ["List", "Dictionary", "Tuple", "Set"],
    correctIndex: 1,
    explanation: "Dictionaries store structured data as unique keys mapped to values (`{key: value}`).",
  },
  {
    id: 8,
    question: "What does the break statement do?",
    options: [
      "Restarts the program",
      "Exits the current loop",
      "Skips only one expression",
      "Creates a function",
    ],
    correctIndex: 1,
    explanation: "`break` immediately terminates the innermost `for` or `while` loop.",
  },
  {
    id: 9,
    question: "What is the purpose of return in a function?",
    options: [
      "Displays text only",
      "Returns a value to the caller",
      "Repeats the function forever",
      "Creates a list",
    ],
    correctIndex: 1,
    explanation: "`return` sends a computed result back to the caller so it can be stored in a variable or used in further calculations.",
  },
  {
    id: 10,
    question: "Which structure is used for list comprehension?",
    options: [
      "{key: value}",
      "[expression for item in iterable]",
      "(if then else)",
      "<expression>",
    ],
    correctIndex: 1,
    explanation: "List comprehensions use square brackets with `[expression for item in iterable]` (and optional `if` filtering).",
  },
  {
    id: 11,
    question: "Which block catches an exception?",
    options: ["try", "except", "finally only", "return"],
    correctIndex: 1,
    explanation: "The `except` block catches and handles exceptions raised inside the corresponding `try` block.",
  },
  {
    id: 12,
    question: "Which built-in module reads JSON files?",
    options: ["csv", "json", "random", "math"],
    correctIndex: 1,
    explanation: "Python's built-in `json` module provides `json.load()` and `json.dump()` for reading and writing JSON files.",
  },
  {
    id: 13,
    question: "Which module can read and write CSV files?",
    options: ["csv", "decimal", "datetime", "math"],
    correctIndex: 0,
    explanation: "Python's built-in `csv` module provides `csv.reader`, `csv.writer`, `csv.DictReader`, and `csv.DictWriter`.",
  },
  {
    id: 14,
    question: "What is the purpose of a virtual environment?",
    options: [
      "Increase monitor resolution",
      "Isolate project dependencies",
      "Replace Python",
      "Delete package versions",
    ],
    correctIndex: 1,
    explanation: "A virtual environment (`.venv`) isolates each project's installed packages and versions to prevent dependency conflicts.",
  },
  {
    id: 15,
    question: "Which statement about Python CSV input is generally correct?",
    options: [
      "All fields are automatically converted to numbers",
      "CSV files can never contain missing values",
      "Fields read by DictReader are generally strings and require conversion",
      "CSV files only store images",
    ],
    correctIndex: 2,
    explanation: "`csv.DictReader` reads field values as strings (`str`), so numeric fields must be explicitly converted to `int`, `float`, or `Decimal`.",
  },
];

export default function DataAnalyticsPythonEssentials() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pillars");
  const [selectedPillar, setSelectedPillar] = useState("env-types");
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
  const activePillar = PYTHON_PILLARS.find((s) => s.id === selectedPillar) || PYTHON_PILLARS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="data-analytics" currentModuleId="python-programming-essentials-for-analysts" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 shadow-xs relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-orange-700">
              DA M12 &middot; University-level curriculum
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              PYTHON 3 &middot; JUPYTER &middot; CSV &middot; JSON &middot; OPENPYXL &middot; VENV
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            DA M12 &mdash; Python Programming Essentials for Analysts
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Python + Jupyter + Practical Programming. Build the programming foundations needed to collect, validate, transform, and analyze business data—covering Python 3, Jupyter Notebook, data types, Decimal currency math, collections, functions, comprehensions, exception handling, CSV/JSON/Excel files, virtual environments, and automated transaction reporting.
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
          <DataAnalyticsPythonEssentialsSections />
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
                1. Python &amp; Automation Pillars
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("lab")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "lab"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Transaction Project Checklist ({completedLabTasks}/{LAB_TASKS.length})
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("reference")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "reference"
                    ? "bg-[#FF6B2C] text-white shadow-xs"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Analysis &amp; Safe Export Reference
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
                  {PYTHON_PILLARS.map((pillar) => (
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
                      <span>DA_M12_Transaction_Analysis Project Milestones</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Track your modular Python project build and reconcile against the verified ₹289,700 net revenue key.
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
                  <h3 className="text-xl font-extrabold">Decimal Analysis &amp; Safe JSON/CSV Export Reference</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Uses `Decimal` for exact currency math and `default=str` / `str(rev)` for clean JSON &amp; CSV serialization without float rounding.
                </p>
                <pre className="bg-[#111111] text-neutral-100 p-4 sm:p-6 rounded-2xl overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                  {ANALYSIS_REFERENCE_SNIPPET}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#FF6B2C]" />
                      <span>DA M12 Python Fundamentals Quiz</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      15 questions covering Python setup, Jupyter, Decimal, collections, functions, comprehensions, exceptions, CSV/JSON, and venv.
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
            onClick={() => navigate("/learning/data-analytics/advanced-sql-analytical-querying")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: DA M11 — Advanced SQL &amp; Analytical Querying</span>
          </button>

          <button
            onClick={() => navigate("/learning/data-analytics/numpy-pandas-data-manipulation")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white hover:bg-orange-600 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Next: DA M13 — NumPy, Pandas &amp; Data Manipulation</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
