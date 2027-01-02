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
  Cpu,
  Database,
  Play,
  FileCode,
  CheckCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSafeBack } from "../utils/navigation";
import MachineLearningNumpySections from "./MachineLearningNumpySections";
import { MLPhase9Supplement } from "./MLPhase9Widgets";

const PHASE9_ML_MOD_02_DATA = {
  "module": 2,
  "kicker": "Phase 9 Supplement · Module 02",
  "title": "Matrix shapes, dot products and derivatives",
  "liveDemo": {
    "href": "/ml-content/demos/02-numpy.html",
    "label": "Live Lab: 02-numpy.html"
  },
  "notebook": {
    "href": "/ml-content/notebooks/02-numpy.ipynb",
    "label": "02-numpy.ipynb"
  },
  "dataset": {
    "href": "/ml-content/datasets/regression.csv",
    "label": "regression.csv"
  },
  "zipFile": {
    "href": "/ml-content/fixtures/ml-learner-lab.zip",
    "label": "ml-learner-lab.zip"
  },
  "blocks": [
    {
      "type": "p",
      "text": "**Existing module:** Module 2: Numerical Computing with NumPy · **Placement:** 9. Linear Algebra & 11. Machine Learning Mathematics in NumPy"
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml02-architecture.svg",
      "alt": "Matrix shapes, dot products and derivatives: original instructional architecture diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original authored synthetic mathematical example; no vendor or production data."
    },
    {
      "type": "p",
      "text": "**Interactive lab:** [Linear algebra and finite difference check](/ml-content/demos/02-numpy.html). It uses bounded, deterministic synthetic examples and actual calculations in the browser. No server training or external service."
    },
    {
      "type": "p",
      "text": "**Executable notebook:** [Module 02 notebook](/ml-content/notebooks/02-numpy.ipynb). · **Dataset:** [Download regression.csv](/ml-content/datasets/regression.csv). For reproducible setup and all datasets, use [complete learner ZIP](/ml-content/fixtures/ml-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Foundations and engineering context"
    },
    {
      "type": "p",
      "text": "An ndarray stores a homogeneous numeric buffer with shape, dtype and strides. Vectorization performs operations on entire arrays; it is not magic speed for every case, and broadcasting follows trailing-dimension compatibility (equal lengths or one). A feature matrix X with n rows and d columns multiplies a coefficient vector w of length d to return n predictions. Matrix multiplication combines axes rather than multiplying elements independently."
    },
    {
      "type": "h3",
      "text": "Mathematical and algorithmic internals"
    },
    {
      "type": "p",
      "text": "For linear prediction y_hat = Xw + b, residual r = y_hat − y. Define mean squared error L = (rᵀr)/n. By the chain rule, ∇w L = 2Xᵀr/n and ∂L/∂b = 2 mean(r). The gradient has the same shape as w; forgetting the factor of two or confusing a sum with a mean changes the effective learning rate. Compute the gradient using matrix operations, and check a coordinate with the central finite difference [L(w+εe_j) − L(w−εe_j)]/(2ε)."
    },
    {
      "type": "h3",
      "text": "Worked example"
    },
    {
      "type": "p",
      "text": "X = [[1,2],[3,4]], w = [2,−1], b = 1 gives predictions [1,3]. For y=[2,2], r=[−1,1], MSE=1; Xᵀr=[2,2] so gradient [2,2], and bias gradient 0. The next step with η=0.1 changes w to [1.8,−1.2]."
    },
    {
      "type": "h3",
      "text": "Guided lab and notebook"
    },
    {
      "type": "p",
      "text": "Adjust w1 and w2 in the browser, verify predicted values, MSE and gradients. Run the NumPy notebook and compare the analytical gradient against a finite difference; use a tolerance, not exact float equality."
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
      "text": "**Answer:** Use shape annotations before computing. X is n×d, Xᵀr is d×1. Vectorized operations do not eliminate the need for numerical stability, dtype awareness or memory budgeting."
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
      "src": "/ml-content/assets/ml02-notebook-chart.webp",
      "alt": "Analytic weight gradient and central finite-difference verification",
      "width": 738,
      "height": 411,
      "badge": "Executed Notebook Output (Synthetic Data)",
      "caption": "Analytic weight gradient and central finite-difference verification. Actual output of supplied notebook code on a local synthetic dataset."
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml02-lab.webp",
      "alt": "Linear algebra and finite difference check workbench showing computed fixture values",
      "width": 1100,
      "height": 1148,
      "badge": "Actual Standalone Workbench Capture (Not Real-World Model Results)",
      "caption": "Linear algebra and finite difference check workbench showing computed fixture values. Actual standalone workbench capture; not staging or real-world model performance."
    }
  ],
  "downloadNote": "Browser labs perform bounded deterministic calculations locally (no server-side training or external calls). Individual notebooks require their paired CSV datasets and project files — download ml-learner-lab.zip for the full reproducible bundle. All datasets and models are synthetic educational examples.",
  "references": [
    {
      "label": "https://numpy.org/doc/stable/user/basics.broadcasting.html",
      "href": "https://numpy.org/doc/stable/user/basics.broadcasting.html"
    },
    {
      "label": "Scikit-learn: common pitfalls and data leakage",
      "href": "https://scikit-learn.org/stable/common_pitfalls.html"
    }
  ]
};

export default function MachineLearningNumpy() {
  const navigate = useNavigate();
  const { goBack } = useSafeBack("/learning");

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("matrix"); // 'matrix' | 'mlops' | 'descent' | 'quiz'
  const [copiedCode, setCopiedCode] = useState(false);

  // ---------------------------------------------------------------------------
  // INTERACTIVE SIMULATOR: LIVE NUMPY GRADIENT DESCENT ENGINE
  // ---------------------------------------------------------------------------
  const [learningRate, setLearningRate] = useState(0.05);
  const [descentStep, setDescentStep] = useState(0);

  const initialPoints = [
    { x: 1, y: 3 },
    { x: 2, y: 5 },
    { x: 3, y: 7 },
    { x: 4, y: 9 },
    { x: 5, y: 11 },
  ];

  const descentData = useMemo(() => {
    // True equation: y = 2x + 1
    // Simulate steps of gradient descent
    let w = 0.0;
    let b = 0.0;
    const history = [];

    for (let i = 0; i <= 10; i++) {
      let loss = 0;
      let dw = 0;
      let db = 0;
      const n = initialPoints.length;

      initialPoints.forEach((p) => {
        const yPred = w * p.x + b;
        const err = yPred - p.y;
        loss += err * err;
        dw += (2 / n) * p.x * err;
        db += (2 / n) * err;
      });

      loss = loss / n;
      history.push({ step: i, w: Number(w.toFixed(3)), b: Number(b.toFixed(3)), loss: Number(loss.toFixed(3)) });

      w -= learningRate * dw;
      b -= learningRate * db;
    }

    return history;
  }, [learningRate]);

  // ---------------------------------------------------------------------------
  // KNOWLEDGE ASSESSMENT QUIZ (10 QUESTIONS)
  // ---------------------------------------------------------------------------
  const quizQuestions = [
    {
      id: 1,
      question: "1. How does a NumPy ndarray differ in memory representation from a standard Python list?",
      options: [
        "ndarrays store heterogeneous data in linked nodes",
        "ndarrays store homogeneous typed data in a contiguous C-style memory buffer",
        "ndarrays can only store 1D data",
        "ndarrays compile Python into machine code",
      ],
      correct: 1,
      explanation:
        "An ndarray points to a contiguous block of homogeneous typed memory in C, eliminating Python object pointer overhead and cache misses.",
    },
    {
      id: 2,
      question: "2. What do NumPy 'strides' represent?",
      options: [
        "The number of CPU cycles per operation",
        "The step size in range loops",
        "The number of bytes the computer must step through in memory to reach the next element along each dimension",
        "The time delay during matrix inversion",
      ],
      correct: 2,
      explanation:
        "Strides are a tuple of bytes specifying how far to move in the linear memory buffer to advance by one index in each dimension.",
    },
    {
      id: 3,
      question: "3. What is the fundamental rule for NumPy broadcasting compatibility when comparing dimensions from right to left?",
      options: [
        "Dimensions must always be identical powers of 2",
        "Two dimensions are compatible if they are equal or if one of them is 1",
        "Both arrays must have ndim == 2",
        "The first dimension must be greater than the second",
      ],
      correct: 1,
      explanation:
        "Comparing trailing dimensions right to left, two dimensions are compatible if they are strictly equal or if either is 1.",
    },
    {
      id: 4,
      question: "4. What is the difference between the * operator and the @ operator between two 2D arrays?",
      options: [
        "* performs element-wise multiplication, while @ performs true matrix multiplication",
        "@ is element-wise multiplication, while * performs dot product",
        "Both perform identical matrix operations",
        "* is only for scalars",
      ],
      correct: 0,
      explanation:
        "In NumPy, * computes the element-wise Hadamard product, while @ (or np.matmul) executes true linear algebra matrix multiplication.",
    },
    {
      id: 5,
      question: "5. What is the difference between flatten() and ravel()?",
      options: [
        "flatten() only works on 3D arrays",
        "flatten() always allocates and returns a copy, while ravel() returns a memory-sharing view whenever possible",
        "ravel() is deprecated",
        "Neither modifies dimensions",
      ],
      correct: 1,
      explanation:
        "flatten() guarantees a newly allocated array copy; ravel() returns an uncopied view sharing the underlying buffer whenever data is contiguous.",
    },
    {
      id: 6,
      question: "6. Why should you prefer np.linalg.solve(A, b) over np.linalg.inv(A) @ b when solving linear equations?",
      options: [
        "inv() is unsupported in modern NumPy",
        "solve() uses direct decomposition, which is faster and avoids catastrophic loss of numerical precision",
        "solve() works on non-square matrices",
        "There is no performance difference",
      ],
      correct: 1,
      explanation:
        "Calculating explicit matrix inverses is numerically unstable and computationally inefficient; solve() employs LU or Cholesky decomposition.",
    },
    {
      id: 7,
      question: "7. In a 2D array representing (samples, features), which axis should you calculate mean across to get the average of each feature?",
      options: ["axis=0 (down columns across rows)", "axis=1 (across rows)", "axis=2", "axis=-2"],
      correct: 0,
      explanation:
        "axis=0 collapses the rows, returning a 1D vector with one average per feature column.",
    },
    {
      id: 8,
      question: "8. Why is np.random.default_rng() preferred over legacy np.random.seed()?",
      options: [
        "default_rng() encapsulates independent generator state rather than mutating global process state",
        "default_rng() produces true quantum randomness",
        "np.random.seed() is removed from Python 3.12",
        "default_rng() only works with integers",
      ],
      correct: 0,
      explanation:
        "default_rng() returns an isolated Generator object with modern PCG64 bit generators, avoiding shared global state issues in concurrent apps.",
    },
    {
      id: 9,
      question: "9. Why does numerically stable Softmax subtract max(x) before exponentiation?",
      options: [
        "To invert negative probabilities",
        "To prevent np.exp() floating-point overflow when logits have large values",
        "To ensure all logits sum to zero",
        "To remove missing values",
      ],
      correct: 1,
      explanation:
        "Large positive logits produce inf when exponentiated; shifting logits by subtracting max(x) preserves the ratio while preventing overflow.",
    },
    {
      id: 10,
      question: "10. What function should be used to test floating-point equality safely in NumPy?",
      options: ["a == b", "np.allclose(a, b)", "a is b", "np.equal(a, b)"],
      correct: 1,
      explanation:
        "Because floating-point representation has finite precision (e.g. 0.1 + 0.2 != 0.3), np.allclose() or np.isclose() tests within tolerance.",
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

  const handleCopyPythonCode = () => {
    const code = `import numpy as np

# 1. Synthetic Dataset Generation
rng = np.random.default_rng(42)
X = rng.uniform(500, 3000, size=(200, 1))
noise = rng.normal(0, 30, size=200)
y = 80 + 0.25 * X[:, 0] + noise

# 2. Train/Test Split
indices = rng.permutation(len(X))
split = int(0.8 * len(X))
X_train, X_test = X[indices[:split]], X[indices[split:]]
y_train, y_test = y[indices[:split]], y[indices[split:]]

# 3. Z-Score Standardization (Fit on train, apply to test)
mean = np.mean(X_train, axis=0)
std = np.std(X_train, axis=0)
X_train_scaled = (X_train - mean) / std
X_test_scaled = (X_test - mean) / std

# 4. Augment with Bias Column: [1, x]
X_b_train = np.column_stack([np.ones(len(X_train_scaled)), X_train_scaled])
X_b_test = np.column_stack([np.ones(len(X_test_scaled)), X_test_scaled])

# 5. Vectorized Gradient Descent
weights = np.zeros(X_b_train.shape[1])
learning_rate = 0.05
epochs = 1000
n = len(X_b_train)

for _ in range(epochs):
    preds = X_b_train @ weights
    errors = preds - y_train
    gradients = (2 / n) * (X_b_train.T @ errors)
    weights -= learning_rate * gradients

# 6. Evaluation Metrics
test_preds = X_b_test @ weights
mae = np.mean(np.abs(y_test - test_preds))
mse = np.mean((y_test - test_preds) ** 2)
print("Learned Weights (Bias, W1):", weights)
print("Test MAE:", mae)
print("Test MSE:", mse)`;

    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C] selection:text-white pb-24">
      {/* Top Module Navigation */}
      <ModuleNav track="machine-learning" currentModuleId="numpy" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header Badge & Title */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#C2410C]" />
              Machine Learning Track &bull; Module 02
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              17 COMPLETE SECTIONS &middot; VECTORIZED MATHEMATICS
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 2 &mdash; Numerical Computing with NumPy
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master the mathematical engine behind modern machine learning. Explore the internal architecture of ndarray, strides, memory buffers, indexing, broadcasting rules, vectorization, matrix algebra, statistical reductions, linear algebra, and pure NumPy implementations of core ML mathematics.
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
          <MachineLearningNumpySections />
        ) : (
          <div className="space-y-8">
            {/* Workbench Subtabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("matrix")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "matrix"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Vectorized Gradient Descent
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("mlops")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "mlops"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. ML Mathematical Formulas
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("descent")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "descent"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Full Python Lab Script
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

            {/* Workbench 1: Live Gradient Descent */}
            {activeWorkbenchTab === "matrix" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Interactive Simulator &middot; Vectorized Optimization
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      NumPy Gradient Descent Simulator (Target: y = 2x + 1)
                    </h2>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      Observe how parameters (Weight w, Bias b) update step-by-step using matrix gradient multiplication: <code>gradients = (2/n) * (X.T @ errors)</code>.
                    </p>
                  </div>

                  <button
                    onClick={() => setDescentStep(0)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4D4D8] text-[#555555] hover:bg-[#F4F4F5] text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    <span>Reset Epochs</span>
                  </button>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <label className="font-bold text-[#555555]">Learning Rate (α):</label>
                  <select
                    value={learningRate}
                    onChange={(e) => setLearningRate(Number(e.target.value))}
                    className="px-2 py-1 rounded border border-[#D4D4D8] bg-white font-mono"
                  >
                    <option value={0.01}>0.01 (Conservative)</option>
                    <option value={0.05}>0.05 (Balanced)</option>
                    <option value={0.1}>0.10 (Aggressive)</option>
                  </select>
                </div>

                {/* Step Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-[#555555]">
                    <span>Iteration Step: {descentStep} / 10</span>
                    <span>Loss (MSE): {descentData[descentStep]?.loss}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={descentStep}
                    onChange={(e) => setDescentStep(Number(e.target.value))}
                    className="w-full accent-[#FF6B2C] cursor-pointer"
                  />
                </div>

                {/* Values Card */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <span className="text-[11px] font-bold text-[#6B6B6B] uppercase">Learned Weight (w)</span>
                    <div className="text-2xl font-black text-[#111111] font-mono mt-1">
                      {descentData[descentStep]?.w}
                    </div>
                    <span className="text-[10px] text-neutral-400">Target: 2.000</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <span className="text-[11px] font-bold text-[#6B6B6B] uppercase">Learned Bias (b)</span>
                    <div className="text-2xl font-black text-[#111111] font-mono mt-1">
                      {descentData[descentStep]?.b}
                    </div>
                    <span className="text-[10px] text-neutral-400">Target: 1.000</span>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase">Mean Squared Error</span>
                    <div className="text-2xl font-black text-emerald-700 font-mono mt-1">
                      {descentData[descentStep]?.loss}
                    </div>
                    <span className="text-[10px] text-emerald-600">Convergence indicator</span>
                  </div>
                </div>
              </div>
            )}

            {/* Workbench 2: ML Math Formulas */}
            {activeWorkbenchTab === "mlops" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                    NumPy Mathematical Blueprints
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                    Core Machine Learning Operations in NumPy
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-2">
                    <span className="text-xs font-bold text-[#111111] block">Min-Max Normalization</span>
                    <pre className="p-3 rounded bg-white font-mono text-xs text-[#111111] border border-[#E5E5E5] overflow-x-auto">
{`X_norm = (X - np.min(X, axis=0)) / (np.max(X, axis=0) - np.min(X, axis=0))`}
                    </pre>
                  </div>
                  <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-2">
                    <span className="text-xs font-bold text-[#111111] block">Z-Score Standardization</span>
                    <pre className="p-3 rounded bg-white font-mono text-xs text-[#111111] border border-[#E5E5E5] overflow-x-auto">
{`std = np.where(np.std(X, axis=0) == 0, 1, np.std(X, axis=0))
Z = (X - np.mean(X, axis=0)) / std`}
                    </pre>
                  </div>
                  <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-2">
                    <span className="text-xs font-bold text-[#111111] block">Euclidean Distance Norm</span>
                    <pre className="p-3 rounded bg-white font-mono text-xs text-[#111111] border border-[#E5E5E5] overflow-x-auto">
{`distances = np.linalg.norm(points - query_point, axis=1)`}
                    </pre>
                  </div>
                  <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-2">
                    <span className="text-xs font-bold text-[#111111] block">Numerically Stable Softmax</span>
                    <pre className="p-3 rounded bg-white font-mono text-xs text-[#111111] border border-[#E5E5E5] overflow-x-auto">
{`shifted = x - np.max(x, axis=-1, keepdims=True)
probs = np.exp(shifted) / np.sum(np.exp(shifted), axis=-1, keepdims=True)`}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Workbench 3: Full Python Script */}
            {activeWorkbenchTab === "descent" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 2 Engine Script
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Complete NumPy ML Computation Engine
                    </h2>
                  </div>

                  <button
                    onClick={handleCopyPythonCode}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedCode ? "Copied!" : "Copy Python Script"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
{`import numpy as np

# 1. Synthetic Dataset Generation
rng = np.random.default_rng(42)
X = rng.uniform(500, 3000, size=(200, 1))
noise = rng.normal(0, 30, size=200)
y = 80 + 0.25 * X[:, 0] + noise

# 2. Train/Test Split
indices = rng.permutation(len(X))
split = int(0.8 * len(X))
X_train, X_test = X[indices[:split]], X[indices[split:]]
y_train, y_test = y[indices[:split]], y[indices[split:]]

# 3. Z-Score Standardization (Fit on train, apply to test)
mean = np.mean(X_train, axis=0)
std = np.std(X_train, axis=0)
X_train_scaled = (X_train - mean) / std
X_test_scaled = (X_test - mean) / std

# 4. Augment with Bias Column: [1, x]
X_b_train = np.column_stack([np.ones(len(X_train_scaled)), X_train_scaled])
X_b_test = np.column_stack([np.ones(len(X_test_scaled)), X_test_scaled])

# 5. Vectorized Gradient Descent
weights = np.zeros(X_b_train.shape[1])
learning_rate = 0.05
epochs = 1000
n = len(X_b_train)

for _ in range(epochs):
    preds = X_b_train @ weights
    errors = preds - y_train
    gradients = (2 / n) * (X_b_train.T @ errors)
    weights -= learning_rate * gradients

# 6. Evaluation Metrics
test_preds = X_b_test @ weights
mae = np.mean(np.abs(y_test - test_preds))
mse = np.mean((y_test - test_preds) ** 2)
print("Learned Weights (Bias, W1):", weights)
print("Test MAE:", mae)
print("Test MSE:", mse)`}
                </pre>
              </div>
            )}

            {/* Workbench 4: Knowledge Assessment Quiz */}
            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 2 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      NumPy Architecture &amp; Mathematical Examination
                    </h2>
                    <p className="text-xs sm:text-sm text-[#555555] mt-1">
                      10 questions directly testing ndarray architecture, strides, broadcasting, vectorization, and linear algebra.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {showResults && (
                      <div className="px-4 py-1.5 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-bold font-mono">
                        Score: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
                      </div>
                    )}
                    <button
                      onClick={() => setShowResults(!showResults)}
                      className="px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#111111] text-xs font-semibold cursor-pointer transition-all"
                    >
                      {showResults ? "Hide Explanations" : "Check Answers"}
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q) => {
                    const selected = selectedAnswers[q.id];
                    const isCorrect = selected === q.correct;

                    return (
                      <div key={q.id} className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/40 space-y-3">
                        <div className="font-bold text-[#111111] text-sm">{q.question}</div>
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isChosen = selected === oIdx;
                            let btnStyle = "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]";

                            if (showResults) {
                              if (oIdx === q.correct) {
                                btnStyle = "border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (isChosen && !isCorrect) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (isChosen) {
                              btnStyle = "border-[#FF6B2C] bg-[#F4F4F5] text-[#111111] font-semibold";
                            }

                            return (
                              <button
                                key={oIdx}
                                onClick={() => handleSelectOption(q.id, oIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div className={`p-3 rounded-xl text-xs ${isCorrect ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"}`}>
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

        <MLPhase9Supplement data={PHASE9_ML_MOD_02_DATA} />

        {/* Bottom Nav: Previous Module / Next Module */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/machine-learning/intro")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 1 &mdash; ML Environment &amp; Workflow</span>
          </button>

          <button
            onClick={() => navigate("/learning/machine-learning/pandas")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 3 &mdash; Data Analysis with Pandas</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
