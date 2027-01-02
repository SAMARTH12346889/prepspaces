import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  Terminal,
  BookOpen,
  HelpCircle,
  Copy,
  Check,
  ChevronRight,
  Layers,
  Database,
  Play,
  FileCode,
  Table,
  Filter,
  GitMerge,
  Sliders,
  CheckCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSafeBack } from "../utils/navigation";
import MachineLearningPandasSections from "./MachineLearningPandasSections";
import { MLPhase9Supplement } from "./MLPhase9Widgets";

const PHASE9_ML_MOD_03_DATA = {
  "module": 3,
  "kicker": "Phase 9 Supplement · Module 03",
  "title": "Tabular cleaning with explicit semantics",
  "liveDemo": {
    "href": "/ml-content/demos/03-pandas.html",
    "label": "Live Lab: 03-pandas.html"
  },
  "notebook": {
    "href": "/ml-content/notebooks/03-pandas.ipynb",
    "label": "03-pandas.ipynb"
  },
  "dataset": {
    "href": "/ml-content/datasets/mixed.csv",
    "label": "mixed.csv"
  },
  "zipFile": {
    "href": "/ml-content/fixtures/ml-learner-lab.zip",
    "label": "ml-learner-lab.zip"
  },
  "blocks": [
    {
      "type": "p",
      "text": "**Existing module:** Data Analysis & Manipulation with Pandas · **Placement:** 8. Missing Value Detection & Strategic Imputation"
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml03-architecture.svg",
      "alt": "Tabular cleaning with explicit semantics: original instructional architecture diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original authored synthetic mathematical example; no vendor or production data."
    },
    {
      "type": "p",
      "text": "**Interactive lab:** [Schema, missingness and joins](/ml-content/demos/03-pandas.html). It uses bounded, deterministic synthetic examples and actual calculations in the browser. No server training or external service."
    },
    {
      "type": "p",
      "text": "**Executable notebook:** [Module 03 notebook](/ml-content/notebooks/03-pandas.ipynb). · **Dataset:** [Download mixed.csv](/ml-content/datasets/mixed.csv). For reproducible setup and all datasets, use [complete learner ZIP](/ml-content/fixtures/ml-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Foundations and engineering context"
    },
    {
      "type": "p",
      "text": "EDA begins with a schema and a unit of observation: define each column, data type, valid range, null meaning and key. A duplicated row may be an accidental repeat or a legitimate repeated event; only remove it after understanding the intended unit. A null may represent missing measurement rather than zero. Imputing a categorical null as an unknown level can preserve information, but the missingness mechanism can still introduce bias."
    },
    {
      "type": "h3",
      "text": "Mathematical and algorithmic internals"
    },
    {
      "type": "p",
      "text": "Pandas operations such as isna, groupby, merge and duplicated are useful, but joins can silently fan out rows if both keys contain duplicates. Validate relationship cardinality and compare row counts before and after merging. For numerical imputation, a mean is sensitive to extremes while a median is robust. In a prediction pipeline the imputer must be fit only on training data, then reused without refitting."
    },
    {
      "type": "h3",
      "text": "Worked example"
    },
    {
      "type": "p",
      "text": "For [2,4,NaN,10], the observed mean is 16/3≈5.333 and median is 4. Adding a duplicate 10 changes the mean to 26/4=6.5 and median to 7; that is a reason to investigate duplicates rather than blindly discard them. The browser fixture deliberately has a repeated record ID, so keeping/removing it changes observed counts."
    },
    {
      "type": "h3",
      "text": "Guided lab and notebook"
    },
    {
      "type": "p",
      "text": "Toggle duplicate handling and mean/median in the lab. Compare missing counts and imputation value. Open mixed.csv in the notebook, inspect types/missingness, and calculate training-only imputation statistics for a split."
    },
    {
      "type": "h3",
      "text": "Interview check and model answer"
    },
    {
      "type": "p",
      "text": "**Question:** What does this method optimize or estimate, and what is the key validation limitation?"
    },
    {
      "type": "p",
      "text": "**Answer:** Never infer a missing-data rule from the test partition. Confirm that row counts, join cardinality and imputation values match the data contract. Record decisions rather than treating cleaning as merely cosmetic."
    },
    {
      "type": "h3",
      "text": "Verify your understanding"
    },
    {
      "type": "ul",
      "items": [
        "Reproduce the numerical example by hand or in the notebook; identify variables, units, objective and assumptions.",
        "Change one control, record the actual result and explain what changed mathematically and what did not.",
        "Record the partition, fit scope, metric and model limitation. Where applicable, compare a baseline and a candidate without optimizing the final test.",
        "Extend the notebook using only a fresh development split or independent synthetic data. Document your evidence and random seed."
      ]
    },
    {
      "type": "h3",
      "text": "Computed plots and workbench captures"
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml03-notebook-chart.webp",
      "alt": "Training-partition missingness by column",
      "width": 737,
      "height": 411,
      "badge": "Executed Notebook Output (Synthetic Data)",
      "caption": "Training-partition missingness by column. Actual output of supplied notebook code on a local synthetic dataset."
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml03-lab.webp",
      "alt": "Schema, missingness and joins workbench showing computed fixture values",
      "width": 1100,
      "height": 1111,
      "badge": "Actual Standalone Workbench Capture (Not Real-World Model Results)",
      "caption": "Schema, missingness and joins workbench showing computed fixture values. Actual standalone workbench capture; not staging or real-world model performance."
    }
  ],
  "downloadNote": "Browser labs perform bounded deterministic calculations locally (no server-side training or external calls). Individual notebooks require their paired CSV datasets and project files — download ml-learner-lab.zip for the full reproducible bundle. All datasets and models are synthetic educational examples.",
  "references": [
    {
      "label": "https://pandas.pydata.org/docs/user_guide/missing_data.html",
      "href": "https://pandas.pydata.org/docs/user_guide/missing_data.html"
    },
    {
      "label": "Scikit-learn: common pitfalls and data leakage",
      "href": "https://scikit-learn.org/stable/common_pitfalls.html"
    }
  ]
};

export default function MachineLearningPandas() {
  const navigate = useNavigate();
  const { goBack } = useSafeBack("/learning");

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pipeline"); // 'pipeline' | 'joins' | 'iqr' | 'quiz'
  const [copiedCode, setCopiedCode] = useState(false);

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 1: E-COMMERCE PIPELINE SIMULATOR
  // ---------------------------------------------------------------------------
  const [cleanedCities, setCleanedCities] = useState(false);
  const [dedupedOrders, setDedupedOrders] = useState(false);
  const [imputedAges, setImputedAges] = useState(false);
  const [computedRevenue, setComputedRevenue] = useState(false);
  const [cityFilter, setCityFilter] = useState("All");

  const rawRows = [
    { id: "O001", user: "Amit", city: "Mumbai", age: 25, prod: "Laptop", qty: 1, price: 60000 },
    { id: "O002", user: "Neha", city: "Pune", age: 30, prod: "Phone", qty: 2, price: 20000 },
    { id: "O003", user: "Rahul", city: "mumbai", age: 28, prod: "Tablet", qty: 3, price: 15000 },
    { id: "O004", user: "Priya", city: "Nagpur", age: null, prod: "Laptop", qty: 1, price: 60000 },
    { id: "O005", user: "Karan", city: "Pune", age: 35, prod: "Phone", qty: 2, price: 20000 },
    { id: "O006", user: "Sneha", city: "Mumbai", age: 26, prod: "Laptop", qty: 1, price: 60000 },
    { id: "O006", user: "Sneha", city: "Mumbai", age: 26, prod: "Laptop", qty: 1, price: 60000 }, // Duplicate
    { id: "O007", user: "Arjun", city: "Nagpur", age: 150, prod: "Tablet", qty: 4, price: 15000 }, // Invalid Age
  ];

  const processedData = useMemo(() => {
    let rows = rawRows.map((r) => ({ ...r }));

    // 1. Deduplication
    if (dedupedOrders) {
      const seen = new Set();
      rows = rows.filter((r) => {
        if (seen.has(r.id)) return false;
        seen.add(r.id);
        return true;
      });
    }

    // 2. City Standardization
    if (cleanedCities) {
      rows = rows.map((r) => ({
        ...r,
        city: r.city.trim().charAt(0).toUpperCase() + r.city.trim().slice(1).toLowerCase(),
      }));
    }

    // 3. Age Imputation (Median = 28)
    if (imputedAges) {
      rows = rows.map((r) => {
        let validAge = r.age;
        if (validAge === null || validAge > 120 || validAge < 0) {
          validAge = 28; // Imputed median
        }
        return { ...r, age: validAge };
      });
    }

    // 4. Computed Revenue
    if (computedRevenue) {
      rows = rows.map((r) => ({
        ...r,
        revenue: r.qty * r.price,
      }));
    }

    // Filter
    if (cityFilter !== "All") {
      rows = rows.filter((r) => r.city.toLowerCase() === cityFilter.toLowerCase());
    }

    return rows;
  }, [dedupedOrders, cleanedCities, imputedAges, computedRevenue, cityFilter]);

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 2: RELATIONAL MERGE SIMULATOR
  // ---------------------------------------------------------------------------
  const [joinType, setJoinType] = useState("inner");

  const ordersTable = [
    { orderId: "O001", custId: "C001", amount: 5000 },
    { orderId: "O002", custId: "C002", amount: 8000 },
    { orderId: "O003", custId: "C003", amount: 3000 },
  ];

  const customersTable = [
    { custId: "C001", name: "Amit", city: "Mumbai" },
    { custId: "C002", name: "Neha", city: "Pune" },
    { custId: "C004", name: "Priya", city: "Nagpur" },
  ];

  const mergedResults = useMemo(() => {
    if (joinType === "inner") {
      return [
        { orderId: "O001", custId: "C001", amount: "₹5,000", name: "Amit", city: "Mumbai", origin: "both" },
        { orderId: "O002", custId: "C002", amount: "₹8,000", name: "Neha", city: "Pune", origin: "both" },
      ];
    } else if (joinType === "left") {
      return [
        { orderId: "O001", custId: "C001", amount: "₹5,000", name: "Amit", city: "Mumbai", origin: "both" },
        { orderId: "O002", custId: "C002", amount: "₹8,000", name: "Neha", city: "Pune", origin: "both" },
        { orderId: "O003", custId: "C003", amount: "₹3,000", name: "NaN", city: "NaN", origin: "left_only" },
      ];
    } else if (joinType === "right") {
      return [
        { orderId: "O001", custId: "C001", amount: "₹5,000", name: "Amit", city: "Mumbai", origin: "both" },
        { orderId: "O002", custId: "C002", amount: "₹8,000", name: "Neha", city: "Pune", origin: "both" },
        { orderId: "NaN", custId: "C004", amount: "NaN", name: "Priya", city: "Nagpur", origin: "right_only" },
      ];
    } else {
      // outer
      return [
        { orderId: "O001", custId: "C001", amount: "₹5,000", name: "Amit", city: "Mumbai", origin: "both" },
        { orderId: "O002", custId: "C002", amount: "₹8,000", name: "Neha", city: "Pune", origin: "both" },
        { orderId: "O003", custId: "C003", amount: "₹3,000", name: "NaN", city: "NaN", origin: "left_only" },
        { orderId: "NaN", custId: "C004", amount: "NaN", name: "Priya", city: "Nagpur", origin: "right_only" },
      ];
    }
  }, [joinType]);

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 3: IQR OUTLIER DETECTOR
  // ---------------------------------------------------------------------------
  const [iqrMultiplier, setIqrMultiplier] = useState(1.5);
  const houseData = [
    { id: "H1", area: 900, price: 3500000 },
    { id: "H2", area: 1100, price: 4200000 },
    { id: "H3", area: 1250, price: 5000000 },
    { id: "H4", area: 1400, price: 5800000 },
    { id: "H5", area: 1600, price: 7200000 },
    { id: "H6", area: 1850, price: 8500000 },
    { id: "H7", area: 2100, price: 9200000 },
    { id: "H8", area: 3800, price: 28000000 }, // Outlier
  ];

  const q1 = 4600000;
  const q3 = 8850000;
  const iqrVal = q3 - q1; // 4250000
  const lowerBound = q1 - iqrMultiplier * iqrVal;
  const upperBound = q3 + iqrMultiplier * iqrVal;

  // ---------------------------------------------------------------------------
  // KNOWLEDGE ASSESSMENT QUIZ (10 QUESTIONS)
  // ---------------------------------------------------------------------------
  const quizQuestions = [
    {
      id: 1,
      question: "1. Which Pandas structure is one-dimensional and contains labeled values?",
      options: ["DataFrame", "Series", "Index only", "ndarray"],
      correct: 1,
      explanation:
        "A Series is a one-dimensional labeled array in Pandas that holds homogeneous data with an associated index.",
    },
    {
      id: 2,
      question: "2. Which method selects rows using integer positions?",
      options: ["loc[]", "query()", "iloc[]", "merge()"],
      correct: 2,
      explanation:
        ".iloc[] provides strictly integer position-based indexing (0 to length-1), while .loc[] is label-based.",
    },
    {
      id: 3,
      question: "3. Which method identifies missing values?",
      options: ["duplicated()", "isna()", "describe()", "sort_values()"],
      correct: 1,
      explanation:
        "isna() (and its alias isnull()) returns a boolean mask indicating where elements are missing (NaN/None).",
    },
    {
      id: 4,
      question: "4. Which aggregation is generally more resistant to extreme values (outliers)?",
      options: ["Mean", "Sum", "Median", "Maximum"],
      correct: 2,
      explanation:
        "The median is the middle value in an ordered series and is robust against extreme outliers compared to the arithmetic mean.",
    },
    {
      id: 5,
      question: "5. Which join keeps every row from the left DataFrame?",
      options: ["Inner", "Left", "Right", "Outer"],
      correct: 1,
      explanation:
        "A left join (how='left') preserves all rows from the left table and populates unmatched right columns with NaN.",
    },
    {
      id: 6,
      question: "6. Which method combines DataFrames using matching key columns?",
      options: ["concat()", "pivot()", "merge()", "apply()"],
      correct: 2,
      explanation:
        "pd.merge() combines DataFrames based on common key columns (similar to SQL relational joins).",
    },
    {
      id: 7,
      question: "7. Which method is suitable for aggregation across rows and columns?",
      options: ["pivot_table()", "astype()", "iloc[]", "drop_duplicates()"],
      correct: 0,
      explanation:
        "pd.pivot_table() summarizes multidimensional data by grouping intersecting row and column categories with aggregation functions.",
    },
    {
      id: 8,
      question: "8. What is the main benefit of reading CSV data with chunksize?",
      options: [
        "Automatically removes missing values",
        "Avoids loading the complete dataset into memory at once",
        "Automatically trains a model",
        "Converts all text into numbers",
      ],
      correct: 1,
      explanation:
        "chunksize returns an iterator yielding manageable batches, preventing Out-Of-Memory (OOM) errors on large files.",
    },
    {
      id: 9,
      question: "9. Which operation creates binary columns from categorical features?",
      options: ["dropna()", "groupby()", "get_dummies()", "duplicated()"],
      correct: 2,
      explanation:
        "pd.get_dummies() performs one-hot encoding, transforming categorical levels into separate binary indicator columns (0 or 1).",
    },
    {
      id: 10,
      question: "10. Why should imputation statistics be learned using training data only?",
      options: [
        "To increase the number of features",
        "To prevent information leakage",
        "To remove all outliers",
        "To sort the dataset",
      ],
      correct: 1,
      explanation:
        "Computing statistics across the whole dataset before splitting leaks test set distributions into training, causing overly optimistic evaluations.",
    },
  ];

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleSelectOption = (qId, optionIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const score = useMemo(() => {
    let s = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct) s++;
    });
    return s;
  }, [selectedAnswers]);

  const handleCopyCode = () => {
    const code = `import pandas as pd
import numpy as np

# 1. Ingestion with explicit dtypes
df = pd.read_csv("sales_data.csv", dtype={"City": "category"})

# 2. Text normalization & deduplication
df["City"] = df["City"].str.strip().str.title()
df = df.drop_duplicates(subset=["Order_ID"], keep="first")

# 3. Numeric sanitization & median imputation
df["Salary"] = pd.to_numeric(df["Salary"].str.replace(",", "", regex=False), errors="coerce")
median_sal = df["Salary"].median()
df["Salary"] = df["Salary"].fillna(median_sal)

# 4. Feature Engineering
df["Revenue"] = df["Quantity"] * df["Unit_Price"]
df["Revenue_Category"] = pd.cut(df["Revenue"], bins=[0, 30000, 70000, float("inf")], labels=["Low", "Med", "High"])

# 5. GroupBy Aggregation & Pivot Table
summary = df.groupby("Product").agg(Total_Rev=("Revenue", "sum"), Avg_Rev=("Revenue", "mean")).reset_index()
pivot = pd.pivot_table(df, values="Revenue", index="City", columns="Product", aggfunc="sum", fill_value=0, margins=True)

# 6. Handover to Scikit-learn
X = df[["Quantity", "Unit_Price", "Salary"]].to_numpy()
y = df["Revenue"].to_numpy()`;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C] selection:text-white pb-24">
      {/* Top Module Navigation */}
      <ModuleNav track="machine-learning" currentModuleId="pandas" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header Badge & Title */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#C2410C]" />
              Machine Learning Track &bull; Module 03
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              22 COMPLETE SECTIONS &middot; PRODUCTION DATA PREPARATION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 3 &mdash; Data Analysis &amp; Manipulation with Pandas
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master the tabular data manipulation powerhouse of Python data science. Explore Series and DataFrames, robust ingestion, conditional indexing, strategic missing-value imputation, deduplication, GroupBy transforms, relational joins, cross-tab pivot tables, chunk streaming for large datasets, and leak-free feature pipelines.
          </p>

          {/* Mode Switcher Tabs */}
          <div className="mt-8 flex items-center gap-3 border-t border-[#E5E5E5] pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white"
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
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <Sparkles size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        {activeTab === "curriculum" ? (
          <MachineLearningPandasSections />
        ) : (
          <div className="space-y-8">
            {/* Workbench Subtabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("pipeline")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "pipeline"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Data Cleaning Pipeline
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("joins")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "joins"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Relational Join Visualizer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("iqr")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "iqr"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. IQR Outlier Inspector
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Qs)
              </button>
            </div>

            {/* TAB 1: PIPELINE SIMULATOR */}
            {activeWorkbenchTab === "pipeline" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                      <Table size={20} className="text-[#C2410C]" />
                      Live Interactive Pandas Data Cleaning Pipeline
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Toggle transformation steps to observe real-time row purging, casing standardization, median age imputation, and derived column calculations.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCleanedCities(false);
                      setDedupedOrders(false);
                      setImputedAges(false);
                      setComputedRevenue(false);
                      setCityFilter("All");
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E5E5] text-xs font-semibold text-[#555555] hover:bg-[#FAFAFA] cursor-pointer self-start sm:self-auto"
                  >
                    <RefreshCw size={12} />
                    Reset Data
                  </button>
                </div>

                {/* Pipeline Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <button
                    onClick={() => setDedupedOrders(!dedupedOrders)}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                      dedupedOrders ? "bg-[#F4F4F5] border-[#E5E5E5] text-[#111111]" : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between mb-1">
                      <span>1. drop_duplicates()</span>
                      {dedupedOrders && <Check size={14} className="text-[#C2410C]" />}
                    </div>
                    <span className="text-[11px] block font-normal">Purges redundant order O006</span>
                  </button>

                  <button
                    onClick={() => setCleanedCities(!cleanedCities)}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                      cleanedCities ? "bg-[#F4F4F5] border-[#E5E5E5] text-[#111111]" : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between mb-1">
                      <span>2. .str.title()</span>
                      {cleanedCities && <Check size={14} className="text-[#C2410C]" />}
                    </div>
                    <span className="text-[11px] block font-normal">Standardizes 'mumbai' to 'Mumbai'</span>
                  </button>

                  <button
                    onClick={() => setImputedAges(!imputedAges)}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                      imputedAges ? "bg-[#F4F4F5] border-[#E5E5E5] text-[#111111]" : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between mb-1">
                      <span>3. fillna(median)</span>
                      {imputedAges && <Check size={14} className="text-[#C2410C]" />}
                    </div>
                    <span className="text-[11px] block font-normal">Replaces null &amp; age 150 with 28</span>
                  </button>

                  <button
                    onClick={() => setComputedRevenue(!computedRevenue)}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                      computedRevenue ? "bg-[#F4F4F5] border-[#E5E5E5] text-[#111111]" : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between mb-1">
                      <span>4. Derive Revenue</span>
                      {computedRevenue && <Check size={14} className="text-[#C2410C]" />}
                    </div>
                    <span className="text-[11px] block font-normal">Quantity * Unit_Price</span>
                  </button>
                </div>

                {/* Filter Selector */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#555555]">Location Filter:</span>
                  {["All", "Mumbai", "Pune", "Nagpur"].map((city) => (
                    <button
                      key={city}
                      onClick={() => setCityFilter(city)}
                      className={`px-3 py-1 rounded-lg border cursor-pointer font-medium ${
                        cityFilter === city
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "bg-white text-[#555555] border-[#E5E5E5] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>

                {/* Live Table */}
                <div className="overflow-x-auto border border-[#E5E5E5] rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F4F4F5] text-[#555555] font-bold border-b border-[#E5E5E5]">
                      <tr>
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Customer</th>
                        <th className="p-3">City</th>
                        <th className="p-3">Age</th>
                        <th className="p-3">Product</th>
                        <th className="p-3 text-right">Qty</th>
                        <th className="p-3 text-right">Unit Price</th>
                        {computedRevenue && <th className="p-3 text-right text-[#C2410C] font-black">Revenue</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5] font-mono text-[#555555]">
                      {processedData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#FAFAFA]">
                          <td className="p-3 font-bold text-[#111111]">{row.id}</td>
                          <td className="p-3">{row.user}</td>
                          <td className="p-3">
                            <span className={row.city === "mumbai" ? "text-rose-600 font-bold" : "text-emerald-700"}>
                              {row.city}
                            </span>
                          </td>
                          <td className="p-3">
                            {row.age === null ? (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">NaN</span>
                            ) : row.age === 150 ? (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">150 (Invalid)</span>
                            ) : (
                              <span>{row.age}</span>
                            )}
                          </td>
                          <td className="p-3">{row.prod}</td>
                          <td className="p-3 text-right">{row.qty}</td>
                          <td className="p-3 text-right">₹{row.price.toLocaleString()}</td>
                          {computedRevenue && (
                            <td className="p-3 text-right text-[#C2410C] font-bold">
                              ₹{(row.qty * row.price).toLocaleString()}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="text-xs text-[#6B6B6B] flex items-center justify-between font-mono">
                  <span>Active Rows: {processedData.length}</span>
                  <span>
                    Total Revenue: ₹
                    {processedData.reduce((acc, r) => acc + r.qty * r.price, 0).toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* TAB 2: RELATIONAL JOINS VISUALIZER */}
            {activeWorkbenchTab === "joins" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                    <GitMerge size={20} className="text-[#C2410C]" />
                    Relational Merge &amp; Join Visualizer (pd.merge)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] mt-1">
                    Select a join type to inspect how key matching, null preservation, and indicator origins operate across tables.
                  </p>
                </div>

                {/* Join Selector */}
                <div className="flex flex-wrap gap-2">
                  {["inner", "left", "right", "outer"].map((type) => (
                    <button
                      key={type}
                      onClick={() => setJoinType(type)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        joinType === type
                          ? "bg-[#111111] text-white"
                          : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                      }`}
                    >
                      {type} Join
                    </button>
                  ))}
                </div>

                {/* Output Merged Table */}
                <div className="overflow-x-auto border border-[#E5E5E5] rounded-xl">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#F4F4F5] text-[#111111] font-bold border-b border-[#E5E5E5]">
                      <tr>
                        <th className="p-3">Order_ID</th>
                        <th className="p-3">Customer_ID (Key)</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Customer Name</th>
                        <th className="p-3">City</th>
                        <th className="p-3">_merge Indicator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5] text-[#555555]">
                      {mergedResults.map((r, i) => (
                        <tr key={i} className="hover:bg-[#FAFAFA]">
                          <td className="p-3">{r.orderId}</td>
                          <td className="p-3 font-bold text-[#C2410C]">{r.custId}</td>
                          <td className="p-3">{r.amount}</td>
                          <td className="p-3">{r.name}</td>
                          <td className="p-3">{r.city}</td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                r.origin === "both"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : r.origin === "left_only"
                                  ? "bg-[#F4F4F5] text-[#111111]"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {r.origin}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-[#1c1917] p-4 rounded-xl text-neutral-100 text-xs font-mono">
                  <span className="text-[#C2410C] font-bold block mb-1"># Equivalent Python Code:</span>
                  <div>result = pd.merge(orders, customers, on=<span className="text-emerald-300">"Customer_ID"</span>, how=<span className="text-emerald-300">"{joinType}"</span>, indicator=True)</div>
                </div>
              </div>
            )}

            {/* TAB 3: IQR OUTLIER INSPECTOR */}
            {activeWorkbenchTab === "iqr" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                    <Sliders size={20} className="text-[#C2410C]" />
                    IQR Outlier Detection Workbench
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] mt-1">
                    Adjust the IQR multiplier threshold to observe dynamic boundary calculation and outlier row filtering.
                  </p>
                </div>

                {/* Multiplier Slider */}
                <div className="bg-[#FAFAFA] p-4 rounded-xl border border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-[#111111] block">IQR Multiplier Factor (k)</span>
                    <span className="text-xs text-[#6B6B6B]">Standard rule is 1.5x (moderate), 3.0x (extreme).</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {[1.0, 1.5, 2.0, 3.0].map((val) => (
                      <button
                        key={val}
                        onClick={() => setIqrMultiplier(val)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          iqrMultiplier === val
                            ? "bg-[#111111] text-white"
                            : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        {val}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Boundary Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block mb-1">Q1 (25th %)</span>
                    <span className="font-bold text-[#111111] text-sm">₹{q1.toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block mb-1">Q3 (75th %)</span>
                    <span className="font-bold text-[#111111] text-sm">₹{q3.toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block mb-1">Lower Fence</span>
                    <span className="font-bold text-rose-700 text-sm">₹{Math.max(0, lowerBound).toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="text-[#6B6B6B] block mb-1">Upper Fence</span>
                    <span className="font-bold text-rose-700 text-sm">₹{upperBound.toLocaleString()}</span>
                  </div>
                </div>

                {/* Outlier Table */}
                <div className="overflow-x-auto border border-[#E5E5E5] rounded-xl">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#F4F4F5] text-[#111111] font-bold border-b border-[#E5E5E5]">
                      <tr>
                        <th className="p-3">House ID</th>
                        <th className="p-3">Area (sq.ft)</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5] text-[#555555]">
                      {houseData.map((h, i) => {
                        const isOutlier = h.price < lowerBound || h.price > upperBound;
                        return (
                          <tr key={i} className={isOutlier ? "bg-rose-50" : "hover:bg-[#FAFAFA]"}>
                            <td className="p-3 font-bold">{h.id}</td>
                            <td className="p-3">{h.area}</td>
                            <td className="p-3 font-bold">₹{h.price.toLocaleString()}</td>
                            <td className="p-3">
                              {isOutlier ? (
                                <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-800 font-bold">
                                  Outlier (&gt; Fence)
                                </span>
                              ) : (
                                <span className="text-emerald-700 font-semibold">Normal</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: QUIZ ASSESSMENT */}
            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-5">
                  <div>
                    <h3 className="text-xl font-bold text-[#111111] flex items-center gap-2">
                      <HelpCircle size={20} className="text-[#C2410C]" />
                      Module 3 Knowledge Assessment
                    </h3>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Validate your understanding of Series, DataFrames, indexing, joins, missing data, and leakage prevention.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#6B6B6B]">
                      Answered: {Object.keys(selectedAnswers).length} / {quizQuestions.length}
                    </span>
                    {showResults && (
                      <span className="px-3 py-1 bg-[#F4F4F5] text-[#555555] font-mono text-xs font-bold rounded-lg">
                        Score: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q) => {
                    const isAnswered = selectedAnswers[q.id] !== undefined;
                    const isCorrect = selectedAnswers[q.id] === q.correct;

                    return (
                      <div key={q.id} className="p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-3">
                        <h4 className="text-sm font-bold text-[#111111]">{q.question}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = selectedAnswers[q.id] === optIdx;
                            let btnStyle = "bg-white border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]";

                            if (showResults) {
                              if (optIdx === q.correct) {
                                btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-900 font-bold";
                              } else if (isSelected) {
                                btnStyle = "bg-rose-100 border-rose-400 text-rose-900";
                              }
                            } else if (isSelected) {
                              btnStyle = "bg-[#111111] text-white border-[#111111]";
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className={`p-3 rounded-xl border text-xs text-left transition-all cursor-pointer font-medium ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div className={`p-3 rounded-xl text-xs ${isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
                            <strong>{isCorrect ? "Correct!" : "Incorrect."}</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E5E5E5]">
                  <button
                    onClick={() => setShowResults(!showResults)}
                    className="px-6 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
                  >
                    {showResults ? "Hide Evaluation" : "Submit Assessment"}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedAnswers({});
                      setShowResults(false);
                    }}
                    className="text-xs font-semibold text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <MLPhase9Supplement data={PHASE9_ML_MOD_03_DATA} />

        {/* Bottom Nav: Previous Module / Next Step */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/machine-learning/numpy")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 2 &mdash; Numerical Computing with NumPy</span>
          </button>

          <button
            onClick={() => navigate("/learning/machine-learning/eda")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 4 &mdash; Exploratory Data Analysis &amp; Visualization</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
