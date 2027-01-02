import useModuleContent from "../hooks/useModuleContent";
import AccordionPanel from "./AccordionPanel";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  Globe,
  HelpCircle,
  Layers,
  Lightbulb,
  MessageSquare,
  Network,
  Play,
  RefreshCw,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
  Sliders,
  AlertTriangle,
  Boxes,
  Copy,
  Activity,
  Award,
  HardDrive,
  BarChart3,
  Clock,
  Gauge,
  Lock,
  Key,
  Radio,
  Split,
  Eye,
  GitBranch,
  Cloud,
  Check,
  DollarSign,
  TrendingUp,
  Share2,
  FileCode,
  Compass,
  FileCheck,
  Fingerprint,
  UserCheck,
  KeyRound,
  FileLock2,
  Binary,
  Calculator,
  PieChart,
  FileText,
  Percent,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_12_DATA = {
  "module": 12,
  "kicker": "Phase 6 Supplement · Module 12",
  "title": "Workload-based infrastructure cost model",
  "liveDemo": {
    "href": "/cloud-content/demos/12-economics.html",
    "label": "Live Simulation: 12-economics.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Change synthetic rates, usage and average fleet size. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud12-architecture.svg",
      "alt": "Compute + storage + transfer + requests + fixed",
      "width": 1200,
      "height": 580,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Cloud cost calculator](/cloud-content/demos/12-economics.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "Cost is a workload equation, not a single price tag"
    },
    {
      "type": "p",
      "text": "Cloud bills can contain many independent meters: runtime, machine shape, provisioned storage, snapshots, operations, traffic, network appliance processing, public addresses, managed-service fixed fees, logs and support. Some rates depend on region, tier, volume, usage shape, commitments, architecture and tax. Stopping compute may leave disks, snapshots or other resources billable. Budgets and alerts notify; they do not necessarily cap all usage or automatically delete resources."
    },
    {
      "type": "p",
      "text": "An infrastructure cost exercise must label its assumed currency, period and usage. Use synthetic USD prices here to avoid asserting live provider pricing or free-tier eligibility. The browser calculator never connects to a cloud billing API."
    },
    {
      "type": "h3",
      "text": "Worked fictional monthly estimate"
    },
    {
      "type": "table",
      "headers": [
        "Component",
        "Usage × synthetic rate",
        "USD/month"
      ],
      "rows": [
        [
          "Compute",
          "2 instances × 730 h × $0.05/h",
          "73.00"
        ],
        [
          "Storage",
          "100 GiB-month × $0.02/GiB-month",
          "2.00"
        ],
        [
          "Egress",
          "200 GiB × $0.09/GiB",
          "18.00"
        ],
        [
          "Request charges",
          "2 million × $0.40/million",
          "0.80"
        ],
        [
          "Other",
          "fixed illustrative amount",
          "10.00"
        ],
        [
          "Total",
          "sum",
          "103.80"
        ]
      ]
    },
    {
      "type": "p",
      "text": "The 730 hours is an assumed planning month, not every calendar month's actual hours. With egress reduced to zero under these assumptions, total is $85.80; if average instances are reduced to one as well, total is $49.30. Do not remove capacity blindly: return to M3 and M6, check burst handling and one-zone failure load. A cheaper configuration that violates the workload objectives is not automatically better."
    },
    {
      "type": "p",
      "text": "For provider-specific research, use official calculators: [AWS Pricing Calculator](https://calculator.aws/), [Azure Pricing Calculator](https://azure.microsoft.com/en-us/pricing/calculator/), [Google Cloud Pricing Calculator](https://cloud.google.com/products/calculator). Use the actual selected region, service and expected usage. No checkout or sign-up is required for this fictional lab; any real account activity requires independent authorization."
    },
    {
      "type": "h3",
      "text": "Practice and answers"
    },
    {
      "type": "ul",
      "items": [
        "At 20,000 successful operations per month under the fixture, unit cost=$103.80/20,000=$0.00519 per operation, ignoring other business costs.",
        "Doubling egress to 400 GiB adds $18 at the stated flat rate; total $121.80. Real pricing may be tiered.",
        "Before choosing a commitment, compare stable baseline usage, contractual constraints and forecast risk. The exercise intentionally does not recommend a purchase or assert a vendor discount.",
        "To avoid surprise cost, define tagging/allocation, budget alerts, provisioning permissions, cleanup checks and recurring review of idle resources."
      ]
    },
    {
      "type": "p",
      "text": "**Interview:** Why can an apparently cheaper instance create a larger overall bill? **Answer:** It may need more replicas, longer runtime, more data transfer or additional managed-service capacity."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud12-lab.webp",
      "alt": "Module 12 Cloud Economics & FinOps Cost Optimization: Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 1100,
      "height": 1496,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud12-mobile.webp",
      "alt": "Module 12 Cloud Economics & FinOps Cost Optimization: Actual mobile Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 390,
      "height": 2040,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual mobile Chromium screenshot of the supplied standalone educational lab in its default scenario."
    }
  ],
  "downloads": [
    {
      "href": "/cloud-content/fixtures/cloud-learner-lab.zip",
      "label": "cloud-learner-lab.zip"
    },
    {
      "href": "/cloud-content/qa/engine-test-results.txt",
      "label": "qa/engine-test-results.txt"
    },
    {
      "href": "/cloud-content/qa/browser-results.json",
      "label": "qa/browser-results.json"
    }
  ],
  "downloadNote": "Interactive lab runs purely in your browser using deterministic local fixtures (no cloud account, credentials, billing API, or real provisioning). Synthetic USD rates and recovery timings are illustrative educational models — not live provider quotes or guarantees.",
  "qa": [],
  "references": [
    {
      "label": "AWS calculator",
      "href": "https://calculator.aws/"
    },
    {
      "label": "Azure calculator",
      "href": "https://azure.microsoft.com/en-us/pricing/calculator/"
    },
    {
      "label": "Google Cloud calculator",
      "href": "https://cloud.google.com/products/calculator"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 12: CLOUD ECONOMICS & FINOPS                        */
/* Week 22: Designing for Value, Not Merely Minimizing the Bill               */
/* FinOps Framework (Inform -> Optimize -> Operate), Unit Economics,          */
/* Commitments (Savings Plans, CUDs), Spot Economics, Storage Lifecycle,      */
/* Network Egress Traps, FOCUS Open Standard, 5 Production Failure Games       */
/* -------------------------------------------------------------------------- */

export default function CloudEconomics() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "economics");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Tool 1: FinOps Unit Economics & Hybrid Fleet Portfolio Simulator State
  const [workloadShape, setWorkloadShape] = useState("steady"); // "steady", "bursty", "seasonal", "unpredictable"
  const [baselineVcpu, setBaselineVcpu] = useState(500); // 500 vCPUs
  const [peakVcpu, setPeakVcpu] = useState(1500); // 1500 vCPUs
  const [committedPercent, setCommittedPercent] = useState(60); // 60% of baseline committed
  const [spotPercent, setSpotPercent] = useState(20); // 20% on Spot
  const [monthlyOrders, setMonthlyOrders] = useState(2500000); // 2.5 Million Orders

  // Tool 2: Storage Lifecycle & Retrieval TCO Calculator State
  const [datasetSizeTb, setDatasetSizeTb] = useState(250); // 250 TB
  const [monthlyIngestionGb, setMonthlyIngestionGb] = useState(15000); // 15 TB/month
  const [retrievalPercent, setRetrievalPercent] = useState(5); // 5% accessed per month
  const [storageStrategy, setStorageStrategy] = useState("lifecycle-automated"); // "hot-only", "lifecycle-automated"

  // Tool 3: Cloud Economics GameDay Simulator State (5 Failure Games from Section 101)
  const [gameScenarioIndex, setGameScenarioIndex] = useState(0);
  const [gameSelection, setGameSelection] = useState(null);
  const [gameScore, setGameScore] = useState(0);
  const [gameHistory, setGameHistory] = useState({});

  // Tool 4: Mastery Test State
  const [openMasteryIndex, setOpenMasteryIndex] = useState(null);

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Tool 1: Hybrid Fleet Portfolio & Unit Economics Calculations
  const fleetCalculations = useMemo(() => {
    // Pricing baseline benchmarks:
    // On-Demand vCPU: ~$0.045 / hour
    // 3-Year Commitment vCPU (Savings Plan / CUD): ~$0.021 / hour (approx 53% discount)
    // Spot vCPU: ~$0.009 / hour (approx 80% discount)
    const onDemandRate = 0.045;
    const committedRate = 0.021;
    const spotRate = 0.009;

    const onDemandPercent = Math.max(0, 100 - committedPercent - spotPercent);

    // Active average vCPU demand based on workload shape
    let averageActiveVcpu = baselineVcpu;
    if (workloadShape === "bursty") {
      averageActiveVcpu = baselineVcpu + (peakVcpu - baselineVcpu) * 0.35;
    } else if (workloadShape === "seasonal") {
      averageActiveVcpu = baselineVcpu + (peakVcpu - baselineVcpu) * 0.6;
    } else if (workloadShape === "unpredictable") {
      averageActiveVcpu = baselineVcpu + (peakVcpu - baselineVcpu) * 0.45;
    } else {
      averageActiveVcpu = baselineVcpu + (peakVcpu - baselineVcpu) * 0.15;
    }

    // Capacity provisioned by tier
    const committedVcpuCount = (baselineVcpu * committedPercent) / 100;
    const spotVcpuCount = (averageActiveVcpu * spotPercent) / 100;
    const onDemandVcpuCount = Math.max(0, averageActiveVcpu - committedVcpuCount - spotVcpuCount);

    // Costs
    const hourlyCommittedCost = committedVcpuCount * committedRate;
    const hourlySpotCost = spotVcpuCount * spotRate;
    const hourlyOnDemandCost = onDemandVcpuCount * onDemandRate;
    const totalHourlyCost = hourlyCommittedCost + hourlySpotCost + hourlyOnDemandCost;
    const totalMonthlyCost = totalHourlyCost * 730;

    // Unit Economics: Cost per business order
    const costPerOrder = monthlyOrders > 0 ? totalMonthlyCost / monthlyOrders : 0;

    // Commitment Utilization Rate
    const commitmentUtilization = Math.min(100, Math.round((averageActiveVcpu / (committedVcpuCount || 1)) * 100));

    // Underutilization Risk / Waste Penalty
    const unutilizedCommitmentVcpu = Math.max(0, committedVcpuCount - averageActiveVcpu);
    const monthlyWastedCommitment = unutilizedCommitmentVcpu * committedRate * 730;

    // Resilience rating
    let resilienceRating = "High";
    if (spotPercent > 40) resilienceRating = "At Risk (Excessive Spot Preemption Exposure)";
    else if (spotPercent > 25) resilienceRating = "Moderate (Requires Checkpointing)";

    return {
      onDemandPercent,
      averageActiveVcpu: Math.round(averageActiveVcpu),
      totalMonthlyCost: Math.round(totalMonthlyCost),
      costPerOrder: costPerOrder.toFixed(4),
      commitmentUtilization,
      monthlyWastedCommitment: Math.round(monthlyWastedCommitment),
      resilienceRating,
    };
  }, [workloadShape, baselineVcpu, peakVcpu, committedPercent, spotPercent, monthlyOrders]);

  // Tool 2: Storage Lifecycle & Retrieval TCO Calculations
  const storageCalculations = useMemo(() => {
    // Benchmark Rates:
    // Hot / Standard: $0.023 / GB / month ($23 / TB) | Retrieval: $0.00
    // Cool / Nearline: $0.0125 / GB / month ($12.50 / TB) | Retrieval: $0.01 / GB
    // Cold / Archive: $0.004 / GB / month ($4.00 / TB) | Retrieval: $0.02 / GB + request fee
    const hotRatePerTb = 23.0;

    let monthlyAtRestCost = 0;
    let monthlyRetrievalCost = 0;
    let strategyNote = "";
    let retrievalWarning = false;

    if (storageStrategy === "hot-only") {
      monthlyAtRestCost = datasetSizeTb * hotRatePerTb;
      monthlyRetrievalCost = 0; // Zero retrieval fees on standard tier
      strategyNote = "Hot / Standard Tier: Highest storage cost, but zero retrieval penalties. Ideal for high-frequency access datasets.";
    } else {
      // Automated Lifecycle: 20% in Hot ($23/TB), 30% in Cool ($12.50/TB), 50% in Archive ($4/TB)
      const hotCost = datasetSizeTb * 0.2 * 23.0;
      const coolCost = datasetSizeTb * 0.3 * 12.5;
      const archiveCost = datasetSizeTb * 0.5 * 4.0;
      monthlyAtRestCost = hotCost + coolCost + archiveCost;

      // Retrieval fees if accessing data stored in cool/archive
      const dataRetrievedTb = (datasetSizeTb * (retrievalPercent / 100));
      // Assume 70% of retrieved data is from cool/archive
      const coolArchiveRetrievedGb = dataRetrievedTb * 0.7 * 1000;
      monthlyRetrievalCost = coolArchiveRetrievedGb * 0.015; // Average $0.015/GB retrieval fee

      if (retrievalPercent > 15) {
        retrievalWarning = true;
        strategyNote = "WARNING: High retrieval rate (>15%) on archived data! Retrieval fees and minimum storage durations exceed cold-tier storage savings.";
      } else {
        strategyNote = "Optimized Lifecycle: Tiered across Hot, Cool, and Archive based on age. Massive at-rest savings with predictable low retrieval access.";
      }
    }

    const totalMonthlyStorageCost = monthlyAtRestCost + monthlyRetrievalCost;
    const annualStorageCost = totalMonthlyStorageCost * 12;
    const hotOnlyAnnualCost = datasetSizeTb * hotRatePerTb * 12;
    const netAnnualSavings = Math.max(0, hotOnlyAnnualCost - annualStorageCost);
    const savingsPercent = hotOnlyAnnualCost > 0 ? Math.round((netAnnualSavings / hotOnlyAnnualCost) * 100) : 0;

    return {
      monthlyAtRestCost: Math.round(monthlyAtRestCost),
      monthlyRetrievalCost: Math.round(monthlyRetrievalCost),
      totalMonthlyStorageCost: Math.round(totalMonthlyStorageCost),
      annualStorageCost: Math.round(annualStorageCost),
      netAnnualSavings: Math.round(netAnnualSavings),
      savingsPercent,
      strategyNote,
      retrievalWarning,
    };
  }, [datasetSizeTb, monthlyIngestionGb, retrievalPercent, storageStrategy]);

  // Tool 3: Cloud Economics GameDay Scenarios (5 Failure Games from Section 101)
  const economicsGameScenarios = moduleData?.scenarios || [];

  // Tool 4: Week 22 Mastery Test Questions & Answers (Section 102)
  const masteryQuestions = moduleData?.quiz || [];

  // Syllabus Topics (12 Topics covering Week 22)
  const topics = moduleData?.topics || [];

  const currentTopic = topics[selectedTopic] || topics[0] || {};

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="economics" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="economics" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-sans selection:bg-[#111111] selection:text-[#111111]">
      {/* AMBIENT BACKGROUND GLOWS */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* TOP HEADER */}
        <ModuleNav
          track="cloud"
          currentModuleId="economics"
        />

        {/* HERO HEADER */}
        <div className="relative mb-10 overflow-hidden rounded-xl border border-[#27272a] bg-[#111111] p-8 md:p-12 text-white">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-4">
              <DollarSign size={13} />
              <span>Cloud Economics & FinOps</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl lg:text-6xl text-white">
              Cloud Economics & FinOps
            </h1>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-neutral-300">
              Cloud architecture becomes a business system. Stop asking <span className="text-neutral-400 line-through">"How do I minimize the monthly bill?"</span> and start asking:{" "}
              <span className="text-[#C2410C] font-semibold">
                "What does each unit of capability cost, and is the business getting enough value from it?"
              </span>{" "}
              Grounded in the FinOps Foundation Framework, Hybrid Compute Portfolios, Commitment Management, Spot Economics, Storage Lifecycles, and Unit Economics.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-400">
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> FinOps Inform-Optimize-Operate
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Savings Plans & CUDs
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Unit Economics ($/Order)
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> FOCUS Open Billing Schema
              </span>
            </div>
          </div>
        </div>

        {/* MAIN LAYOUT: SYLLABUS TOPICS (LEFT) + DEEP CONTENT (RIGHT) */}
        <div className="grid gap-8 lg:grid-cols-12 mb-16">
          {/* TOPIC SELECTOR (COL-4) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#6B6B6B] mb-4 px-2">
                FinOps Syllabus • 12 Topics
              </h3>
              <div className="space-y-1.5">
                {topics.map((t, idx) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTopic(idx)}
                    className={`w-full text-left rounded-xl px-4 py-3 text-xs transition flex flex-col gap-1 ${
                      selectedTopic === idx
                        ? "bg-[#111111] text-white font-bold shadow-black/10"
                        : "text-[#555555] hover:bg-[#f2efe9] font-medium"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-[10px] uppercase tracking-wider ${selectedTopic === idx ? "text-[#C2410C]" : "text-neutral-400"}`}>
                        Topic {t.id} • {t.week}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${selectedTopic === idx ? "bg-[#262626] text-[#6B6B6B]" : "bg-[#F4F4F5] text-[#555555]"}`}>
                        {t.badge}
                      </span>
                    </div>
                    <span className="font-bold leading-snug">{t.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* CURRICULUM ROADMAP BADGE */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 text-center">
              <span className="inline-block rounded-full bg-[#F4F4F5] text-[#555555] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                Cloud Architecture Track
              </span>
              <h4 className="text-sm font-bold text-[#111111]">Curriculum Milestone</h4>
              <p className="text-xs text-[#6B6B6B] mt-1 mb-4">
                Module 12 connects technical design to business unit economics, completing the architectural triad of scalability, security, and profitability.
              </p>
              <button
                onClick={() => navigate("/learning")}
                className="w-full rounded-xl bg-[#111111] py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
              >
                Curriculum Overview
              </button>
            </div>
          </div>

          {/* MAIN TOPIC CONTENT (COL-8) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
              {/* TOPIC HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E5E5]">
                <div>
                  <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                    {currentTopic.week} • {currentTopic.badge}
                  </span>
                  <h2 className="text-2xl font-black text-[#111111] mt-1">{currentTopic.title}</h2>
                  <p className="text-xs font-medium text-[#6B6B6B] mt-1">{currentTopic.focus}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={selectedTopic === 0}
                    onClick={() => setSelectedTopic((prev) => Math.max(0, prev - 1))}
                    className="p-2 rounded-xl border border-[#E5E5E5] text-[#555555] hover:bg-[#FAFAFA] disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <span className="font-mono text-xs font-bold text-neutral-400">
                    {selectedTopic + 1} / {topics.length}
                  </span>
                  <button
                    disabled={selectedTopic === topics.length - 1}
                    onClick={() => setSelectedTopic((prev) => Math.min(topics.length - 1, prev + 1))}
                    className="p-2 rounded-xl border border-[#E5E5E5] text-[#555555] hover:bg-[#FAFAFA] disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              {/* THEORY DESCRIPTION */}
              <div className="mt-6">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Theoretical Foundations & Financial Engineering Rationale
                </h4>
                <p className="text-sm leading-relaxed text-[#555555] bg-[#FAFAFA]/70 p-5 rounded-xl border border-[#E5E5E5]/60">
                  {currentTopic.theory}
                </p>
              </div>

              {/* ARCHITECTURE DIAGRAM */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">
                    Financial Topologies & Optimization Systems
                  </h4>
                  <span className="font-mono text-[10px] text-neutral-400">ASCII Economics Blueprint</span>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#111111] p-5 font-mono text-xs leading-relaxed text-neutral-200">
                  {currentTopic.diagram}
                </pre>
              </div>

              {/* KEY TAKEAWAYS */}
              <div className="mt-6">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400 mb-3">
                  Production Invariants & Core FinOps Takeaways
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {currentTopic.keyTakeaways.map((takeaway, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-3.5 text-xs text-[#555555] font-medium leading-snug"
                    >
                      <CheckCircle2 size={16} className="text-[#C2410C] shrink-0 mt-0.5" />
                      <span>{takeaway}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CODE / CONFIGURATION EXAMPLE */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">
                    Production Implementation Blueprint & FinOps Telemetry
                  </h4>
                  <button
                    onClick={() => copyCode(currentTopic.codeExample, currentTopic.id)}
                    className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#C2410C] hover:text-[#C2410C]"
                  >
                    <Copy size={13} />
                    <span>{copiedCodeId === currentTopic.id ? "Copied!" : "Copy Snippet"}</span>
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#1c1c1f] p-4 font-mono text-xs text-orange-300/90 border border-[#111111]">
                  {currentTopic.codeExample}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 1: FINOPS UNIT ECONOMICS & HYBRID FLEET PORTFOLIO SIMULATOR */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Interactive Lab 1
            </span>
            <span className="font-mono text-xs text-neutral-400">Hybrid Fleet & Unit Economics Simulator</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            FinOps Unit Economics & Hybrid Fleet Portfolio Simulator
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            Model your compute purchasing strategy across Savings Plans (Commitments), Elastic On-Demand, and Spot Fleets. Analyze your real-world blended cost per order, commitment utilization, and financial waste risk.
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* CONTROLS (COL-5) */}
            <div className="lg:col-span-5 space-y-5 bg-[#faf8f5] p-6 rounded-xl border border-[#E5E5E5]">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  1. Workload Traffic Profile
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "steady", label: "Steady 24x7" },
                    { id: "bursty", label: "Bursty Traffic" },
                    { id: "seasonal", label: "Seasonal Peaks" },
                    { id: "unpredictable", label: "Unpredictable" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setWorkloadShape(item.id)}
                      className={`rounded-xl py-2 text-xs font-bold border transition text-center ${
                        workloadShape === item.id
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "bg-white text-[#555555] border-[#E5E5E5] hover:border-[#D4D4D8]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>BASELINE VCPU:</span>
                  <span className="text-[#C2410C]">{baselineVcpu} vCPUs</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={2000}
                  step={50}
                  value={baselineVcpu}
                  onChange={(e) => setBaselineVcpu(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>PEAK TRAFFIC VCPU:</span>
                  <span className="text-[#C2410C]">{peakVcpu} vCPUs</span>
                </div>
                <input
                  type="range"
                  min={baselineVcpu}
                  max={5000}
                  step={100}
                  value={peakVcpu}
                  onChange={(e) => setPeakVcpu(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>SAVINGS PLAN COMMITMENT:</span>
                  <span className="text-emerald-700">{committedPercent}% of Baseline</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={committedPercent}
                  onChange={(e) => setCommittedPercent(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
                <span className="text-[10px] text-neutral-400 font-mono">53% Discount rate ($0.021/hr vs $0.045/hr)</span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>SPOT FLEET ALLOCATION:</span>
                  <span className="text-amber-700">{spotPercent}% of Workload</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={spotPercent}
                  onChange={(e) => setSpotPercent(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
                <span className="text-[10px] text-neutral-400 font-mono">80% Discount rate ($0.009/hr) with preemption risk</span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>MONTHLY BUSINESS VOLUME:</span>
                  <span className="text-[#C2410C]">{(monthlyOrders / 1000000).toFixed(1)}M Orders</span>
                </div>
                <input
                  type="range"
                  min={500000}
                  max={10000000}
                  step={250000}
                  value={monthlyOrders}
                  onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
              </div>
            </div>

            {/* RESULTS & UNIT METRICS (COL-7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Unit Cost Per Order</span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#C2410C]">
                      ${fleetCalculations.costPerOrder}
                    </span>
                    <span className="text-xs text-neutral-400">/ order</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 block mt-1">
                    Primary Business Unit Metric
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Total Monthly Spend</span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">
                      ${fleetCalculations.totalMonthlyCost.toLocaleString()}
                    </span>
                    <span className="text-xs text-neutral-400">/ mo</span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400 block mt-1">
                    Avg Active: ~{fleetCalculations.averageActiveVcpu} vCPUs
                  </span>
                </div>
              </div>

              {/* FLEET ALLOCATION VISUAL BAR */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-5 space-y-3">
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555]">
                  <span>HYBRID FLEET PORTFOLIO MIX:</span>
                  <span className="text-[#6B6B6B]">
                    Commitment {committedPercent}% • Spot {spotPercent}% • On-Demand {fleetCalculations.onDemandPercent}%
                  </span>
                </div>
                <div className="h-4 w-full rounded-full overflow-hidden flex bg-[#E5E5E5]">
                  <div style={{ width: `${committedPercent}%` }} className="bg-emerald-600 h-full" title="Savings Plans" />
                  <div style={{ width: `${spotPercent}%` }} className="bg-amber-500 h-full" title="Spot Instances" />
                  <div style={{ width: `${fleetCalculations.onDemandPercent}%` }} className="bg-[#3F3F46] h-full" title="On-Demand Elastic" />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-[#6B6B6B] pt-1">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-600" /> Committed (53% off)</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Spot (80% off)</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#3F3F46]" /> On-Demand (Elastic)</span>
                </div>
              </div>

              {/* RISK & EFFICIENCY AUDIT */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold text-[#555555] uppercase">Commitment Utilization</span>
                  <span className={`font-mono text-xs font-bold ${
                    fleetCalculations.commitmentUtilization >= 95
                      ? "text-emerald-700"
                      : fleetCalculations.commitmentUtilization >= 80
                      ? "text-amber-700"
                      : "text-rose-700"
                  }`}>
                    {fleetCalculations.commitmentUtilization}%
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold text-[#555555] uppercase">Wasted / Idle Commitment</span>
                  <span className="font-mono text-xs font-bold text-[#111111]">
                    ${fleetCalculations.monthlyWastedCommitment.toLocaleString()} / mo
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#555555] uppercase">Fleet Resilience Rating</span>
                  <span className="font-mono text-xs font-bold text-[#C2410C]">{fleetCalculations.resilienceRating}</span>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                <h4 className="font-mono text-xs font-bold text-[#111111] uppercase flex items-center gap-1.5 mb-1">
                  <Lightbulb size={16} className="text-[#C2410C]" />
                  <span>FinOps Golden Rule for Commitments</span>
                </h4>
                <p className="text-xs text-[#111111] leading-relaxed">
                  Notice how sizing commitments to 60% of baseline keeps commitment utilization near 100% with zero wasted spend. The volatile peak demand is safely absorbed by elastic On-Demand autoscaling and interruptible Spot batches.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 2: STORAGE LIFECYCLE & RETRIEVAL TCO CALCULATOR             */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Interactive Lab 2
            </span>
            <span className="font-mono text-xs text-neutral-400">Storage TCO & Retrieval Penalty Simulator</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Storage Lifecycle & Retrieval TCO Calculator
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            Compare flat Standard/Hot storage against automated lifecycle tiering (Hot $\to$ Cool $\to$ Archive $\to$ Delete). Discover how high retrieval frequencies on cold data can inadvertently wipe out predicted storage savings.
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* CONTROLS (COL-5) */}
            <div className="lg:col-span-5 space-y-5 bg-[#faf8f5] p-6 rounded-xl border border-[#E5E5E5]">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  Storage Management Strategy
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setStorageStrategy("hot-only")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      storageStrategy === "hot-only"
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Hot / Standard Only
                  </button>
                  <button
                    onClick={() => setStorageStrategy("lifecycle-automated")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      storageStrategy === "lifecycle-automated"
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Automated Lifecycle
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>TOTAL DATASET SIZE:</span>
                  <span className="text-[#C2410C]">{datasetSizeTb} TB</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={datasetSizeTb}
                  onChange={(e) => setDatasetSizeTb(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
                <span className="text-[10px] text-neutral-400 font-mono">10 TB to 1,000 TB (1 Petabyte)</span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-1.5">
                  <span>MONTHLY RETRIEVAL FREQUENCY:</span>
                  <span className={retrievalPercent > 15 ? "text-rose-600 font-black" : "text-[#C2410C]"}>
                    {retrievalPercent}% of Data
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={retrievalPercent}
                  onChange={(e) => setRetrievalPercent(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
                <span className="text-[10px] text-neutral-400 font-mono">Simulates active queries against historical data</span>
              </div>
            </div>

            {/* FINANCIAL TELEMETRY (COL-7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Monthly Storage Spend</span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#C2410C]">
                      ${storageCalculations.totalMonthlyStorageCost.toLocaleString()}
                    </span>
                    <span className="text-xs text-neutral-400">/ mo</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 block mt-1">
                    At-Rest: ${storageCalculations.monthlyAtRestCost.toLocaleString()} | Retrieval: ${storageCalculations.monthlyRetrievalCost.toLocaleString()}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Annual Net Savings</span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-emerald-400">
                      ${storageCalculations.netAnnualSavings.toLocaleString()}
                    </span>
                    <span className="text-xs text-neutral-400">/ year</span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400 block mt-1">
                    {storageCalculations.savingsPercent}% Net TCO Reduction
                  </span>
                </div>
              </div>

              {/* STRATEGY NOTE & RETRIEVAL TRAP ALERT */}
              <div className={`rounded-xl border p-5 ${
                storageCalculations.retrievalWarning
                  ? "border-rose-300 bg-rose-50/80 text-rose-950"
                  : "border-[#E5E5E5] bg-[#faf8f5] text-[#111111]"
              }`}>
                <h4 className="font-mono text-xs font-bold uppercase flex items-center gap-1.5 mb-2">
                  {storageCalculations.retrievalWarning ? (
                    <AlertTriangle size={16} className="text-rose-600" />
                  ) : (
                    <CheckCircle2 size={16} className="text-emerald-600" />
                  )}
                  <span>Storage Class Economic Analysis</span>
                </h4>
                <p className="text-xs leading-relaxed">{storageCalculations.strategyNote}</p>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                <h4 className="font-mono text-xs font-bold text-[#111111] uppercase flex items-center gap-1.5 mb-1">
                  <Lightbulb size={16} className="text-[#C2410C]" />
                  <span>The Retrieval Fee Invariant</span>
                </h4>
                <p className="text-xs text-[#111111] leading-relaxed">
                  Notice that as retrieval frequency climbs above 15%, cold retrieval fees ($0.01–$0.02/GB) rapidly eat away at at-rest savings. Archive tiers belong exclusively to true compliance data that is almost never read.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 3: CLOUD ECONOMICS GAMEDAY SIMULATOR (5 FAILURE GAMES)     */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#27272a] bg-[#111111] p-6 md:p-10 text-white">
          <div className="flex items-center justify-between pb-4 border-b border-[#111111]">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#111111] border border-[#111111] px-2.5 py-1 font-mono text-xs font-bold text-[#C2410C] uppercase">
                  Interactive Lab 3
                </span>
                <span className="font-mono text-xs text-neutral-400">FinOps Crisis Drills</span>
              </div>
              <h3 className="text-2xl font-black text-white mt-1">
                Cloud Economics GameDay Simulator
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                5 Classic Cost Optimization Failure Games testing overcommitting, Spot failures, and retrieval shocks (Section 101).
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs text-neutral-400">Current Score</span>
              <div className="text-2xl font-black text-[#C2410C]">{gameScore} / 5</div>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* SCENARIO SELECTOR (COL-4) */}
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#6B6B6B] block mb-2">
                Failure Games (A to E)
              </span>
              <div className="space-y-1.5">
                {economicsGameScenarios.map((sc, idx) => (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setGameScenarioIndex(idx);
                      setGameSelection(gameHistory[idx] ?? null);
                    }}
                    className={`w-full text-left rounded-xl px-3.5 py-2.5 text-xs font-bold transition flex items-center justify-between ${
                      gameScenarioIndex === idx
                        ? "bg-[#111111] text-white"
                        : "bg-[#111111]/80 text-neutral-300 hover:bg-[#262626]"
                    }`}
                  >
                    <span className="truncate">{sc.title.split(":")[0]}</span>
                    {gameHistory[idx] !== undefined && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-neutral-200">
                        {economicsGameScenarios[idx].options[gameHistory[idx]].correct ? "PASS" : "FAIL"}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* SCENARIO DETAILS & CHOICES (COL-8) */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-xl border border-[#111111] bg-[#111111]/90 p-6">
                <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                  Scenario {gameScenarioIndex + 1} of 5
                </span>
                <h4 className="text-xl font-black text-white mt-1">
                  {economicsGameScenarios[gameScenarioIndex].title}
                </h4>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed bg-[#111111] p-4 rounded-xl border border-[#111111]">
                  {economicsGameScenarios[gameScenarioIndex].context}
                </p>

                <div className="mt-6 space-y-3">
                  <span className="font-mono text-xs font-bold uppercase text-neutral-400 block">
                    Choose FinOps Action:
                  </span>
                  {economicsGameScenarios[gameScenarioIndex].options.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      onClick={() => {
                        setGameSelection(optIdx);
                        if (gameHistory[gameScenarioIndex] === undefined) {
                          setGameHistory((prev) => ({ ...prev, [gameScenarioIndex]: optIdx }));
                          if (opt.correct) setGameScore((prev) => prev + 1);
                        }
                      }}
                      className={`w-full text-left rounded-xl p-4 text-xs font-bold border transition ${
                        gameSelection === optIdx
                          ? opt.correct
                            ? "bg-emerald-950/80 border-emerald-500 text-emerald-200"
                            : "bg-rose-950/80 border-rose-500 text-rose-200"
                          : "bg-[#111111] border-[#111111] text-neutral-300 hover:border-[#111111]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt.label}</span>
                        {gameSelection === optIdx && (
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/60">
                            {opt.correct ? "OPTIMAL ACTION" : "FINOPS FAILURE"}
                          </span>
                        )}
                      </div>
                      {gameSelection === optIdx && (
                        <p className="mt-2 text-xs font-normal text-neutral-300 pt-2 border-t border-[#111111]">
                          {opt.explanation}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* SECTION 4: WEEK 22 MASTERY TEST & ARCHITECTURAL SELF-ASSESSMENT             */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Mastery Verification
            </span>
            <span className="font-mono text-xs text-neutral-400">Section 102 Questions</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Cloud Economics & FinOps Mastery Test: Cloud Economics & FinOps Interview Questions
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            16 rigorous questions evaluating your ability to balance unit economics, commitments, spot preemption, storage lifecycles, and architectural value.
          </p>

          <div className="mt-8 space-y-3">
            {masteryQuestions.map((mq, idx) => {
              const isOpen = openMasteryIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] overflow-hidden transition"
                >
                  <button
                    onClick={() => setOpenMasteryIndex(isOpen ? null : idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#111111] hover:text-[#C2410C]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#C2410C]">Q{idx + 1}.</span>
                      <span>{mq.q}</span>
                    </span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <AccordionPanel isOpen={Boolean(isOpen)}>
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#555555] leading-relaxed border-t border-[#E5E5E5]/60 bg-white">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#C2410C] block mb-1">
                        Architectural Answer & Deep Explanation:
                      </span>
                      {mq.a}
                    </div>
                  </AccordionPanel>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM CURRICULUM FOOTER */}
        <div className="rounded-xl border border-[#27272a] bg-[#111111] p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
              Cloud Architecture Track
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              Modules 1 through 12 Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              From Cloud Foundations, VPCs, Compute, Storage, Databases, Large-Scale Architecture, Deep AWS, Deep Azure, Deep Google Cloud, Multi-Cloud Engineering, and Cloud Security to Cloud Economics & FinOps.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/cloud/security")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-300 hover:text-white hover:bg-[#3F3F46] transition"
            >
              ← Module 11: Security
            </button>
            <button
              onClick={() => navigate("/learning/cloud/advanced")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
            >
              Next: Module 13 — Advanced Cloud Systems →
            </button>
          </div>
        </div>
        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_12_DATA} />
      </div>
    </div>
  );
}
