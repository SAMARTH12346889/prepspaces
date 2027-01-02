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
  TrendingUp,
  Activity,
  Sliders,
  Filter,
  Eye,
  FileCode,
  Table,
  Target,
  Calculator,
  GitBranch,
  ShieldCheck,
  Zap,
  PieChart,
  Binary,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSafeBack } from "../utils/navigation";
import MachineLearningClassificationSections from "./MachineLearningClassificationSections";
import { MLPhase9Supplement } from "./MLPhase9Widgets";

const PHASE9_ML_MOD_07_DATA = {
  "module": 7,
  "kicker": "Phase 9 Supplement · Module 07",
  "title": "Logistic probability and decision threshold",
  "liveDemo": {
    "href": "/ml-content/demos/07-classification.html",
    "label": "Live Lab: 07-classification.html"
  },
  "notebook": {
    "href": "/ml-content/notebooks/07-classification.ipynb",
    "label": "07-classification.ipynb"
  },
  "dataset": {
    "href": "/ml-content/datasets/classification.csv",
    "label": "classification.csv"
  },
  "zipFile": {
    "href": "/ml-content/fixtures/ml-learner-lab.zip",
    "label": "ml-learner-lab.zip"
  },
  "blocks": [
    {
      "type": "p",
      "text": "**Existing module:** Module 7: Classification & Logistic Regression · **Placement:** 6. Logistic Regression"
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml07-architecture.svg",
      "alt": "Logistic probability and decision threshold: original instructional architecture diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original authored synthetic mathematical example; no vendor or production data."
    },
    {
      "type": "p",
      "text": "**Interactive lab:** [Sigmoid and threshold boundary](/ml-content/demos/07-classification.html). It uses bounded, deterministic synthetic examples and actual calculations in the browser. No server training or external service."
    },
    {
      "type": "p",
      "text": "**Executable notebook:** [Module 07 notebook](/ml-content/notebooks/07-classification.ipynb). · **Dataset:** [Download classification.csv](/ml-content/datasets/classification.csv). For reproducible setup and all datasets, use [complete learner ZIP](/ml-content/fixtures/ml-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Foundations and engineering context"
    },
    {
      "type": "p",
      "text": "Binary logistic regression models log-odds as z=wᵀx+b, with probability p=1/(1+e^(−z)). Odds p/(1−p) multiply by e^w_j for a one-unit change in feature j when other features are fixed. The boundary for threshold 0.5 is z=0; a different threshold changes the action while the probabilities remain unchanged. Probabilities from a model are not guaranteed calibrated."
    },
    {
      "type": "h3",
      "text": "Mathematical and algorithmic internals"
    },
    {
      "type": "p",
      "text": "Binary cross-entropy is −mean[y log p+(1−y) log(1−p)]. A stable implementation clips only for display or uses logaddexp rather than computing log(0). Its gradient is Xᵀ(p−y)/n for unregularized mean loss. Logistic regression does not minimize ordinary squared error or directly optimize accuracy. Use regularization and fit scaling within the training pipeline; decide threshold using cost or precision/recall goals on validation data."
    },
    {
      "type": "h3",
      "text": "Worked example"
    },
    {
      "type": "p",
      "text": "At z=0, p=0.5. At z=ln 3≈1.099, p=0.75. With threshold 0.7 that point is positive, but threshold 0.8 makes it negative without changing p. The browser evaluates a fixed coefficient and the selected score/threshold to show this separation."
    },
    {
      "type": "h3",
      "text": "Guided lab and notebook"
    },
    {
      "type": "p",
      "text": "Change z or the decision threshold. Observe the sigmoid and selected prediction. Run the classification notebook on the synthetic dataset; compare accuracy, log loss and validation confusion matrix at candidate thresholds."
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
      "text": "**Answer:** A prediction label is not a probability and a probability is not necessarily calibrated. Distinguish model parameters from operating threshold and validate probabilities if decisions depend on them."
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
      "src": "/ml-content/assets/ml07-notebook-chart.webp",
      "alt": "Calculated logistic sigmoid probability versus logit",
      "width": 738,
      "height": 424,
      "badge": "Executed Notebook Output (Synthetic Data)",
      "caption": "Calculated logistic sigmoid probability versus logit. Actual output of supplied notebook code on a local synthetic dataset."
    },
    {
      "type": "figure",
      "src": "/ml-content/assets/ml07-lab.webp",
      "alt": "Sigmoid and threshold boundary workbench showing computed fixture values",
      "width": 1100,
      "height": 1133,
      "badge": "Actual Standalone Workbench Capture (Not Real-World Model Results)",
      "caption": "Sigmoid and threshold boundary workbench showing computed fixture values. Actual standalone workbench capture; not staging or real-world model performance."
    }
  ],
  "downloadNote": "Browser labs perform bounded deterministic calculations locally (no server-side training or external calls). Individual notebooks require their paired CSV datasets and project files — download ml-learner-lab.zip for the full reproducible bundle. All datasets and models are synthetic educational examples.",
  "references": [
    {
      "label": "https://developers.google.com/machine-learning/crash-course/logistic-regression",
      "href": "https://developers.google.com/machine-learning/crash-course/logistic-regression"
    },
    {
      "label": "Scikit-learn: common pitfalls and data leakage",
      "href": "https://scikit-learn.org/stable/common_pitfalls.html"
    }
  ]
};

export default function MachineLearningClassification() {
  const navigate = useNavigate();
  const { goBack } = useSafeBack("/learning");

  const [activeTab, setActiveTab] = useState("curriculum"); // 'curriculum' | 'workbench'
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("sigmoid_simulator"); // 'sigmoid_simulator' | 'softmax_calc' | 'confusion_matrix' | 'quiz'
  const [copiedCode, setCopiedCode] = useState(false);

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 1: SIGMOID & THRESHOLD SIMULATOR
  // ---------------------------------------------------------------------------
  const [beta0, setBeta0] = useState(-1.5);
  const [beta1, setBeta1] = useState(0.8);
  const [featureX, setFeatureX] = useState(3.0);
  const [threshold, setThreshold] = useState(0.5);

  const sigmoidMetrics = useMemo(() => {
    const z = beta0 + beta1 * featureX;
    const prob = 1 / (1 + Math.exp(-z));
    const odds = prob >= 0.999 ? 999 : prob <= 0.001 ? 0.001 : prob / (1 - prob);
    const logOdds = z;
    const isPositive = prob >= threshold;
    return {
      z: Number(z.toFixed(3)),
      prob: Number(prob.toFixed(4)),
      probPercent: Number((prob * 100).toFixed(2)),
      odds: Number(odds.toFixed(2)),
      logOdds: Number(logOdds.toFixed(3)),
      prediction: isPositive ? 1 : 0,
      label: isPositive ? "Positive Class (Class 1)" : "Negative Class (Class 0)",
    };
  }, [beta0, beta1, featureX, threshold]);

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 2: SOFTMAX MULTICLASS CALCULATOR
  // ---------------------------------------------------------------------------
  const [logitCat, setLogitCat] = useState(2.0);
  const [logitDog, setLogitDog] = useState(1.0);
  const [logitBird, setLogitBird] = useState(0.5);

  const softmaxMetrics = useMemo(() => {
    const logits = [logitCat, logitDog, logitBird];
    const maxLogit = Math.max(...logits);
    const expScores = logits.map((l) => Math.exp(l - maxLogit));
    const sumExp = expScores.reduce((a, b) => a + b, 0);
    const probs = expScores.map((e) => e / sumExp);
    return {
      catProb: Number((probs[0] * 100).toFixed(1)),
      dogProb: Number((probs[1] * 100).toFixed(1)),
      birdProb: Number((probs[2] * 100).toFixed(1)),
      catExp: Number(Math.exp(logitCat).toFixed(3)),
      dogExp: Number(Math.exp(logitDog).toFixed(3)),
      birdExp: Number(Math.exp(logitBird).toFixed(3)),
      totalExp: Number((Math.exp(logitCat) + Math.exp(logitDog) + Math.exp(logitBird)).toFixed(3)),
      predictedClass:
        probs[0] >= probs[1] && probs[0] >= probs[2]
          ? "Cat"
          : probs[1] >= probs[2]
          ? "Dog"
          : "Bird",
    };
  }, [logitCat, logitDog, logitBird]);

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 3: CONFUSION MATRIX & METRICS EXPLORER
  // ---------------------------------------------------------------------------
  const [tp, setTp] = useState(85);
  const [fp, setFp] = useState(15);
  const [fn, setFn] = useState(25);
  const [tn, setTn] = useState(875);

  const confMetrics = useMemo(() => {
    const total = tp + fp + fn + tn;
    const accuracy = total > 0 ? (tp + tn) / total : 0;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const specificity = tn + fp > 0 ? tn / (tn + fp) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    const balancedAcc = (recall + specificity) / 2;

    return {
      total,
      accuracy: (accuracy * 100).toFixed(2),
      precision: (precision * 100).toFixed(2),
      recall: (recall * 100).toFixed(2),
      specificity: (specificity * 100).toFixed(2),
      f1: (f1 * 100).toFixed(2),
      balancedAcc: (balancedAcc * 100).toFixed(2),
    };
  }, [tp, fp, fn, tn]);

  const loadPreset = (type) => {
    if (type === "balanced") {
      setTp(420);
      setFp(80);
      setFn(70);
      setTn(430);
    } else if (type === "churn") {
      setTp(75);
      setFp(35);
      setFn(25);
      setTn(865);
    } else if (type === "fraud_paradox") {
      // 99% non-fraud, model predicts all negative
      setTp(0);
      setFp(0);
      setFn(100);
      setTn(9900);
    }
  };

  // ---------------------------------------------------------------------------
  // INTERACTIVE BENCH 4: 10-QUESTION MODULE ASSESSMENT
  // ---------------------------------------------------------------------------
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = [
    {
      id: 1,
      question: "What is the primary purpose of classification?",
      options: [
        "Predict continuous numerical values",
        "Predict discrete class labels",
        "Reduce the number of features",
        "Calculate numerical averages",
      ],
      correct: 1,
      explanation: "Classification is a supervised machine learning task where a model learns from labeled observations to predict categorical or discrete class labels.",
    },
    {
      id: 2,
      question: "Which function converts a binary logistic regression score into a probability?",
      options: ["Softmax", "ReLU", "Sigmoid", "Mean"],
      correct: 2,
      explanation: "The sigmoid function σ(z) = 1 / (1 + e^(-z)) maps any real-valued number from -∞ to +∞ to a valid probability in the range (0, 1).",
    },
    {
      id: 3,
      question: "What does logistic regression model linearly?",
      options: [
        "Raw class probabilities directly",
        "Log-odds of the positive class",
        "The number of classes",
        "The confusion matrix",
      ],
      correct: 1,
      explanation: "Logistic regression establishes a linear relationship between input features and the log-odds (logit): log(p / (1 - p)) = β₀ + βᵀX.",
    },
    {
      id: 4,
      question: "What does the default binary threshold of 0.5 mean?",
      options: [
        "Predict positive when probability is at least 0.5",
        "Every prediction is 50% accurate",
        "Always predict the majority class",
        "Remove observations below 0.5",
      ],
      correct: 0,
      explanation: "Under the standard 0.5 decision threshold, any observation with predicted positive probability p >= 0.5 is assigned to class 1, otherwise class 0.",
    },
    {
      id: 5,
      question: "Which loss function evaluates classification probability predictions?",
      options: ["RMSE only", "R-squared", "Log-loss", "MAE only"],
      correct: 2,
      explanation: "Log-loss (cross-entropy) evaluates the quality of predicted probabilities by computing the negative log-likelihood of the true classes, heavily penalizing confident wrong predictions.",
    },
    {
      id: 6,
      question: "What does softmax do?",
      options: [
        "Removes all input features",
        "Converts multiple class scores into probabilities that sum to one",
        "Calculates regression residuals",
        "Balances the training dataset",
      ],
      correct: 1,
      explanation: "The softmax function exponentiates logits across K classes and divides by their sum, generating a normalized multiclass probability distribution summing to 1.",
    },
    {
      id: 7,
      question: "How many classifiers are required for One-vs-Rest with five classes?",
      options: ["5", "10", "15", "25"],
      correct: 0,
      explanation: "One-vs-Rest (OvR) trains one binary classifier per class against all other remaining classes combined, requiring exactly K = 5 binary models.",
    },
    {
      id: 8,
      question: "How many pairwise classifiers are required for One-vs-One with four classes?",
      options: ["4", "6", "8", "12"],
      correct: 1,
      explanation: "One-vs-One (OvO) trains a separate classifier for every pairwise combination of classes: K(K - 1) / 2 = 4(3) / 2 = 6 classifiers.",
    },
    {
      id: 9,
      question: "Why can accuracy be misleading in imbalanced classification?",
      options: [
        "Accuracy cannot be calculated",
        "A model may predict only the majority class and still achieve high accuracy",
        "Accuracy always equals recall",
        "Accuracy only works for multiclass problems",
      ],
      correct: 1,
      explanation: "In an imbalanced dataset (e.g. 99% non-fraud, 1% fraud), a trivial model predicting 100% non-fraud achieves 99% accuracy while detecting 0% of fraudulent transactions.",
    },
    {
      id: 10,
      question: "Where should SMOTE be applied in a standard train-test workflow?",
      options: [
        "Before splitting the complete dataset",
        "Only on the untouched test set",
        "Within training data or training folds",
        "On validation and test data together",
      ],
      correct: 2,
      explanation: "Applying resampling before splitting creates data leakage from validation/test sets into training. Resampling or SMOTE must strictly happen inside training data or cross-validation folds.",
    },
  ];

  const handleSelectOption = (qId, optionIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct) score += 1;
    });
    return score;
  };

  const copySnippet = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C] selection:text-white pb-24">
      {/* Top Module Navigation */}
      <ModuleNav track="machine-learning" currentModuleId="classification" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header Badge & Title */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#C2410C]" />
              Machine Learning Track &bull; Module 07
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              24 COMPLETE SECTIONS &middot; SUPERVISED CLASSIFICATION
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 7 &mdash; Classification &amp; Logistic Regression
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master discrete category prediction in machine learning. Derive logistic regression and the sigmoid function, interpret odds ratios and log-odds, establish linear decision boundaries, evaluate probability quality using log-loss and cross-entropy, deploy Softmax, One-vs-Rest, and One-vs-One multiclass architectures, calibrate decision thresholds, conquer the accuracy paradox with class weighting and leak-free SMOTE pipelines, and execute end-to-end classification projects.
          </p>

          {/* Mode Switcher Tabs */}
          <div className="mt-8 flex items-center gap-3 border-t border-[#E5E5E5] pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555]"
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
                  : "bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555]"
              }`}
            >
              <Terminal size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
              <span className="rounded-full bg-[#F4F4F5] text-[#111111] px-2 py-0.5 text-[10px] font-mono font-bold">
                4 Live Labs
              </span>
            </button>
          </div>
        </div>

        {/* TAB 1: FULL CURRICULUM SPECIFICATION */}
        {activeTab === "curriculum" && <MachineLearningClassificationSections />}

        {/* TAB 2: INTERACTIVE WORKBENCHES & ASSESSMENT */}
        {activeTab === "workbench" && (
          <div className="space-y-8">
            {/* Workbench Navigation Pills */}
            <div className="flex flex-wrap gap-2 p-1.5 bg-[#E5E5E5]/70 rounded-xl w-fit">
              <button
                onClick={() => setActiveWorkbenchTab("sigmoid_simulator")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeWorkbenchTab === "sigmoid_simulator"
                    ? "bg-white text-[#111111]"
                    : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                <Sliders size={15} />
                <span>1. Sigmoid &amp; Threshold Simulator</span>
              </button>

              <button
                onClick={() => setActiveWorkbenchTab("softmax_calc")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeWorkbenchTab === "softmax_calc"
                    ? "bg-white text-[#111111]"
                    : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                <PieChart size={15} />
                <span>2. 3-Class Softmax Calculator</span>
              </button>

              <button
                onClick={() => setActiveWorkbenchTab("confusion_matrix")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeWorkbenchTab === "confusion_matrix"
                    ? "bg-white text-[#111111]"
                    : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                <Table size={15} />
                <span>3. Confusion Matrix &amp; Metrics</span>
              </button>

              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-white text-[#111111]"
                    : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                <HelpCircle size={15} />
                <span>4. Knowledge Exam (10 Questions)</span>
              </button>
            </div>

            {/* LAB 1: SIGMOID & THRESHOLD SIMULATOR */}
            {activeWorkbenchTab === "sigmoid_simulator" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 space-y-6">
                <div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider">
                    Interactive Workbench 01
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-[#111111] tracking-tight mt-2">
                    Sigmoid Function &amp; Classification Threshold Simulator
                  </h2>
                  <p className="text-[#555555] text-xs sm:text-sm mt-1">
                    Adjust intercept β₀, feature weight β₁, input feature x, and the decision threshold to observe the linear score z, sigmoid probability σ(z), log-odds, and final class prediction.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <div>
                    <label className="text-xs font-mono text-[#555555] font-bold block mb-1">
                      Intercept (β₀): <span className="text-[#C2410C]">{beta0}</span>
                    </label>
                    <input
                      type="range"
                      min="-5.0"
                      max="5.0"
                      step="0.1"
                      value={beta0}
                      onChange={(e) => setBeta0(parseFloat(e.target.value))}
                      className="w-full accent-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-[#555555] font-bold block mb-1">
                      Weight (β₁): <span className="text-[#C2410C]">{beta1}</span>
                    </label>
                    <input
                      type="range"
                      min="-3.0"
                      max="3.0"
                      step="0.1"
                      value={beta1}
                      onChange={(e) => setBeta1(parseFloat(e.target.value))}
                      className="w-full accent-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-[#555555] font-bold block mb-1">
                      Input Feature (x): <span className="text-[#C2410C]">{featureX}</span>
                    </label>
                    <input
                      type="range"
                      min="-5.0"
                      max="10.0"
                      step="0.2"
                      value={featureX}
                      onChange={(e) => setFeatureX(parseFloat(e.target.value))}
                      className="w-full accent-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-[#555555] font-bold block mb-1">
                      Decision Threshold: <span className="text-[#C2410C]">{threshold}</span>
                    </label>
                    <input
                      type="range"
                      min="0.10"
                      max="0.90"
                      step="0.05"
                      value={threshold}
                      onChange={(e) => setThreshold(parseFloat(e.target.value))}
                      className="w-full accent-[#111111]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <span className="text-xs font-mono text-[#6B6B6B] uppercase">Linear Score (z)</span>
                    <div className="text-2xl font-black font-mono text-[#111111] mt-1">{sigmoidMetrics.z}</div>
                    <div className="text-[11px] text-[#6B6B6B] mt-1">z = {beta0} + ({beta1} &middot; {featureX})</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <span className="text-xs font-mono text-[#6B6B6B] uppercase">Probability P(y=1)</span>
                    <div className="text-2xl font-black font-mono text-[#C2410C] mt-1">{sigmoidMetrics.prob}</div>
                    <div className="text-[11px] text-[#6B6B6B] mt-1">σ(z) = {sigmoidMetrics.probPercent}%</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <span className="text-xs font-mono text-[#6B6B6B] uppercase">Odds &amp; Log-Odds</span>
                    <div className="text-2xl font-black font-mono text-[#111111] mt-1">{sigmoidMetrics.odds} : 1</div>
                    <div className="text-[11px] text-[#6B6B6B] mt-1">Logit = {sigmoidMetrics.logOdds}</div>
                  </div>

                  <div className={`p-4 rounded-xl border ${sigmoidMetrics.prediction === 1 ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-[#FAFAFA] border-[#E5E5E5] text-[#111111]"}`}>
                    <span className="text-xs font-mono uppercase font-bold">Predicted Class</span>
                    <div className="text-xl font-black font-mono mt-1">{sigmoidMetrics.label}</div>
                    <div className="text-[11px] mt-1">Cutoff: {sigmoidMetrics.prob} {sigmoidMetrics.prediction === 1 ? "≥" : "<"} {threshold}</div>
                  </div>
                </div>

                {/* Visual Probability Bar */}
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <div className="flex justify-between text-xs font-mono text-[#555555] mb-1.5">
                    <span>Negative Region (Class 0)</span>
                    <span>Threshold: {threshold}</span>
                    <span>Positive Region (Class 1)</span>
                  </div>
                  <div className="w-full h-6 bg-[#E5E5E5] rounded-full relative overflow-hidden">
                    <div
                      className="h-full bg-[#111111] transition-all duration-300"
                      style={{ width: `${sigmoidMetrics.probPercent}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-black z-10"
                      style={{ left: `${threshold * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* LAB 2: 3-CLASS SOFTMAX CALCULATOR */}
            {activeWorkbenchTab === "softmax_calc" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 space-y-6">
                <div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider">
                    Interactive Workbench 02
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-[#111111] tracking-tight mt-2">
                    3-Class Softmax Probability Normalizer
                  </h2>
                  <p className="text-[#555555] text-xs sm:text-sm mt-1">
                    Input raw class scores (logits) to observe exponentiation e^z, the normalization denominator, and the final normalized multiclass probability distribution.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <label className="text-xs font-mono font-bold text-[#555555] block mb-2">Class 1: Cat Score (z₁)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={logitCat}
                      onChange={(e) => setLogitCat(parseFloat(e.target.value) || 0)}
                      className="w-full p-2.5 rounded-xl border border-[#D4D4D8] font-mono text-sm bg-white"
                    />
                    <div className="mt-2 text-xs font-mono text-[#6B6B6B]">e^(z₁) = {softmaxMetrics.catExp}</div>
                    <div className="mt-2 text-lg font-black font-mono text-[#C2410C]">{softmaxMetrics.catProb}%</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <label className="text-xs font-mono font-bold text-[#555555] block mb-2">Class 2: Dog Score (z₂)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={logitDog}
                      onChange={(e) => setLogitDog(parseFloat(e.target.value) || 0)}
                      className="w-full p-2.5 rounded-xl border border-[#D4D4D8] font-mono text-sm bg-white"
                    />
                    <div className="mt-2 text-xs font-mono text-[#6B6B6B]">e^(z₂) = {softmaxMetrics.dogExp}</div>
                    <div className="mt-2 text-lg font-black font-mono text-[#C2410C]">{softmaxMetrics.dogProb}%</div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <label className="text-xs font-mono font-bold text-[#555555] block mb-2">Class 3: Bird Score (z₃)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={logitBird}
                      onChange={(e) => setLogitBird(parseFloat(e.target.value) || 0)}
                      className="w-full p-2.5 rounded-xl border border-[#D4D4D8] font-mono text-sm bg-white"
                    />
                    <div className="mt-2 text-xs font-mono text-[#6B6B6B]">e^(z₃) = {softmaxMetrics.birdExp}</div>
                    <div className="mt-2 text-lg font-black font-mono text-[#C2410C]">{softmaxMetrics.birdProb}%</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#111111] uppercase">Argmax Prediction</span>
                    <div className="text-xl font-black text-[#111111] mt-0.5">Most Likely Class: {softmaxMetrics.predictedClass}</div>
                  </div>
                  <div className="text-right text-xs font-mono text-[#111111]">
                    <div>Denominator Σ e^(z): <strong>{softmaxMetrics.totalExp}</strong></div>
                    <div>Sum of Probabilities: <strong>100.0%</strong></div>
                  </div>
                </div>
              </div>
            )}

            {/* LAB 3: CONFUSION MATRIX & METRICS */}
            {activeWorkbenchTab === "confusion_matrix" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider">
                      Interactive Workbench 03
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-[#111111] tracking-tight mt-2">
                      Confusion Matrix &amp; Evaluation Metrics Studio
                    </h2>
                    <p className="text-[#555555] text-xs sm:text-sm mt-1">
                      Enter raw counts or choose a scenario preset to explore how Precision, Recall, Specificity, F1, and Balanced Accuracy react.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => loadPreset("balanced")}
                      className="px-3 py-1.5 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] font-mono text-xs font-bold cursor-pointer"
                    >
                      50/50 Balanced
                    </button>
                    <button
                      onClick={() => loadPreset("churn")}
                      className="px-3 py-1.5 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] font-mono text-xs font-bold cursor-pointer"
                    >
                      Churn (90/10)
                    </button>
                    <button
                      onClick={() => loadPreset("fraud_paradox")}
                      className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-mono text-xs font-bold cursor-pointer"
                    >
                      Fraud Paradox (99/1)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Confusion Matrix Interactive Grid */}
                  <div className="p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-4">
                    <h3 className="text-xs font-mono font-bold text-[#555555] uppercase">Input Confusion Matrix Counts</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                        <label className="text-[11px] font-mono text-emerald-900 font-bold block mb-1">True Negative (TN)</label>
                        <input
                          type="number"
                          value={tn}
                          onChange={(e) => setTn(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full p-2 rounded-lg border border-emerald-300 font-mono text-sm bg-white"
                        />
                      </div>
                      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl">
                        <label className="text-[11px] font-mono text-rose-900 font-bold block mb-1">False Positive (FP - Type I)</label>
                        <input
                          type="number"
                          value={fp}
                          onChange={(e) => setFp(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full p-2 rounded-lg border border-rose-300 font-mono text-sm bg-white"
                        />
                      </div>
                      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl">
                        <label className="text-[11px] font-mono text-rose-900 font-bold block mb-1">False Negative (FN - Type II)</label>
                        <input
                          type="number"
                          value={fn}
                          onChange={(e) => setFn(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full p-2 rounded-lg border border-rose-300 font-mono text-sm bg-white"
                        />
                      </div>
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                        <label className="text-[11px] font-mono text-emerald-900 font-bold block mb-1">True Positive (TP)</label>
                        <input
                          type="number"
                          value={tp}
                          onChange={(e) => setTp(Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-full p-2 rounded-lg border border-emerald-300 font-mono text-sm bg-white"
                        />
                      </div>
                    </div>
                    <div className="text-xs font-mono text-[#6B6B6B] text-right">
                      Total Evaluated Samples: <strong>{confMetrics.total.toLocaleString()}</strong>
                    </div>
                  </div>

                  {/* Computed Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <span className="text-[11px] font-mono text-[#6B6B6B] uppercase font-bold">Accuracy</span>
                      <div className="text-xl font-black font-mono text-[#111111] mt-1">{confMetrics.accuracy}%</div>
                      <div className="text-[10px] text-[#6B6B6B] mt-0.5">(TP + TN) / Total</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <span className="text-[11px] font-mono text-[#6B6B6B] uppercase font-bold">Precision</span>
                      <div className="text-xl font-black font-mono text-[#C2410C] mt-1">{confMetrics.precision}%</div>
                      <div className="text-[10px] text-[#6B6B6B] mt-0.5">TP / (TP + FP)</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <span className="text-[11px] font-mono text-[#6B6B6B] uppercase font-bold">Recall / Sensitivity</span>
                      <div className="text-xl font-black font-mono text-[#C2410C] mt-1">{confMetrics.recall}%</div>
                      <div className="text-[10px] text-[#6B6B6B] mt-0.5">TP / (TP + FN)</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <span className="text-[11px] font-mono text-[#6B6B6B] uppercase font-bold">Specificity</span>
                      <div className="text-xl font-black font-mono text-[#111111] mt-1">{confMetrics.specificity}%</div>
                      <div className="text-[10px] text-[#6B6B6B] mt-0.5">TN / (TN + FP)</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5]">
                      <span className="text-[11px] font-mono text-[#111111] uppercase font-bold">F1-Score</span>
                      <div className="text-xl font-black font-mono text-[#111111] mt-1">{confMetrics.f1}%</div>
                      <div className="text-[10px] text-[#111111] mt-0.5">Harmonic Mean</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <span className="text-[11px] font-mono text-[#6B6B6B] uppercase font-bold">Balanced Accuracy</span>
                      <div className="text-xl font-black font-mono text-[#111111] mt-1">{confMetrics.balancedAcc}%</div>
                      <div className="text-[10px] text-[#6B6B6B] mt-0.5">(Sensitivity + Specificity) / 2</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LAB 4: KNOWLEDGE EXAM */}
            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider">
                      Module Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-[#111111] tracking-tight mt-2">
                      Module 7 Knowledge Check &mdash; 10 Questions
                    </h2>
                    <p className="text-[#555555] text-xs sm:text-sm mt-1">
                      Test your understanding of classification taxonomy, sigmoid mechanics, odds ratios, log-loss, softmax, OvR/OvO, threshold tuning, and imbalanced learning.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-[#555555]">
                      Answered: {Object.keys(selectedAnswers).length} / {quizQuestions.length}
                    </span>
                    {quizSubmitted && (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-mono font-bold text-xs">
                        Score: {calculateScore()} / {quizQuestions.length} ({((calculateScore() / quizQuestions.length) * 100).toFixed(0)}%)
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q) => {
                    const isAnswered = selectedAnswers[q.id] !== undefined;
                    const isCorrect = selectedAnswers[q.id] === q.correct;

                    return (
                      <div
                        key={q.id}
                        className={`p-5 rounded-xl border transition-all ${
                          quizSubmitted
                            ? isCorrect
                              ? "bg-emerald-50/50 border-emerald-200"
                              : "bg-rose-50/50 border-rose-200"
                            : "bg-[#FAFAFA] border-[#E5E5E5]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-xs font-bold text-[#C2410C] mt-0.5">
                            Q{q.id}.
                          </span>
                          <div className="flex-1">
                            <h3 className="text-sm font-bold text-[#111111]">{q.question}</h3>

                            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((opt, optIdx) => {
                                const selected = selectedAnswers[q.id] === optIdx;
                                return (
                                  <button
                                    key={optIdx}
                                    onClick={() => handleSelectOption(q.id, optIdx)}
                                    className={`p-3 rounded-xl text-left text-xs font-medium transition-all cursor-pointer flex items-center justify-between ${
                                      selected
                                        ? "bg-[#111111] text-white font-bold"
                                        : "bg-white hover:bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5]"
                                    }`}
                                  >
                                    <span>{opt}</span>
                                    {quizSubmitted && optIdx === q.correct && (
                                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0 ml-2" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {quizSubmitted && (
                              <div className="mt-3 p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs text-[#555555]">
                                <strong>Explanation:</strong> {q.explanation}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-[#E5E5E5]">
                  <button
                    onClick={() => setQuizSubmitted(true)}
                    className="px-6 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
                  >
                    Submit Assessment
                  </button>

                  <button
                    onClick={() => {
                      setSelectedAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] font-bold text-xs sm:text-sm cursor-pointer transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <MLPhase9Supplement data={PHASE9_ML_MOD_07_DATA} />

        {/* Bottom Nav: Previous Module / Next Step */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/machine-learning/advanced-regression")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 6 &mdash; Advanced Regression &amp; Regularization</span>
          </button>

          <button
            onClick={() => navigate("/learning/machine-learning/decision-trees")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
          >
            <span>Next: Module 8 &mdash; Decision Trees &amp; Rule-Based Learning</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
