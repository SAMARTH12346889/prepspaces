import { getLucideIcon } from "../utils/iconMap";
import useModuleContent from "../hooks/useModuleContent";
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
  Sparkles,
  Terminal,
  Workflow,
  Zap,
  Sliders,
  AlertTriangle,
  Building2,
  Boxes,
  Copy,
  Activity,
  Award,
  HardDrive,
  BarChart3,
  Clock,
  Gauge,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import PracticeCTA from "./PracticeCTA";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_03_DATA = {
  "module": 3,
  "kicker": "Phase 6 Supplement · Module 03",
  "title": "VM sizing and autoscaling with warmup",
  "liveDemo": {
    "href": "/cloud-content/demos/03-autoscale.html",
    "label": "Live Simulation: 03-autoscale.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Exploit the teaching model to compare warmup, target and maximum capacity. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud03-architecture.svg",
      "alt": "Demand → controller → pending VMs → ready",
      "width": 1200,
      "height": 580,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/server-rack-cabling.webp",
      "alt": "Rear of rack-mounted servers with network cabling",
      "width": 699,
      "height": 1050,
      "badge": "Licensed Photograph (CC BY-SA 3.0)",
      "caption": "Photograph: Rear of rack-mounted servers with network cabling — Abigor, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [source](https://commons.wikimedia.org/wiki/File:Servers_in_a_Rack.jpg). Resized and converted to WebP."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Autoscaling simulator](/cloud-content/demos/03-autoscale.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "Sizing and scaling are related, not interchangeable"
    },
    {
      "type": "p",
      "text": "A VM machine family describes a combination of compute, memory, network and accelerator characteristics. CPU-bound work may benefit from compute-optimized resources; memory-intensive caches need sufficient memory; I/O-bound workloads may hit disk or network limits first. A vCPU count alone does not tell you throughput. Measure requests per second, p95/p99 latency, CPU, memory, queue age and downstream limits before selecting resources."
    },
    {
      "type": "p",
      "text": "Horizontal scaling adds replicas; vertical scaling changes capacity of a resource. Horizontal scaling works best when replicas can accept interchangeable requests, with persistent state externalized or coordinated. A target-tracking controller uses a workload metric and a desired target. The goal is not simply maximum utilization: keep headroom for bursts, health checks, cold starts and dependency saturation. Scaling requires quotas, placement and healthy initialization. A scale-out request creates pending capacity; only healthy ready capacity serves new traffic."
    },
    {
      "type": "h3",
      "text": "Worked autoscaling timeline"
    },
    {
      "type": "p",
      "text": "The teaching simulator uses 100 requests/minute maximum capacity per ready instance and target 70%. The desired count is ceil(demand/(100×0.70)), clamped between minimum 2 and maximum 6. It starts with two ready instances; pending instances take two one-minute ticks to become ready. It records served=min(demand, ready×100), rejected=demand−served. There is no retry queue; this is a discrete model, not the actual autoscaling algorithm of any vendor."
    },
    {
      "type": "p",
      "text": "At minute 3, demand rises from 120 to 520. Desired=ceil(520/70)=8, capped to six. Two ready instances serve 200 and 320 requests are rejected. Four new instances warm up. At minute 5, six are ready, so 520 are served and zero rejected. At later points the policy may scale in after warmup. The model applies scale-in at the next interval, not during warmup; providers use more nuanced stabilization and safeguards."
    },
    {
      "type": "h3",
      "text": "Practice and answers"
    },
    {
      "type": "ul",
      "items": [
        "Set max to 3. **Answer:** Peak desired becomes three; after warmup a 520 request/minute load still exceeds 300 capacity, so 220/minute remain unserved.",
        "Raise min from two to four (max six). **Answer:** At the spike, if four are ready, 400 can be served and 120 rejected before extra capacity arrives. More baseline capacity costs money.",
        "Compare a ramp with a sudden spike. **Answer:** Gradual demand gives a delayed controller more time to add capacity. Consider predictive or scheduled capacity for known events.",
        "What if only the database saturates? **Answer:** Scaling app replicas can increase contention; use admission control, pooling, query improvements or database capacity measures.",
        "Why may CPU target tracking fail for a queue worker? **Answer:** Queue age/backlog and service rate may better represent work and latency goals."
      ]
    },
    {
      "type": "p",
      "text": "**Interview:** Explain min, max, desired, pending, healthy and actual traffic separately; autoscaling is not an SLA."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud03-lab.webp",
      "alt": "Module 03 Cloud Compute: Virtual Machines to Serverless: Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 1100,
      "height": 1393,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud03-mobile.webp",
      "alt": "Module 03 Cloud Compute: Virtual Machines to Serverless: Actual mobile Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 390,
      "height": 2127,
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
      "label": "AWS target tracking scaling policies",
      "href": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html"
    },
    {
      "label": "Azure VM Scale Sets",
      "href": "https://learn.microsoft.com/en-us/azure/virtual-machines/flexible-virtual-machine-scale-sets"
    },
    {
      "label": "Google Cloud managed instance groups",
      "href": "https://docs.cloud.google.com/compute/docs/instance-groups"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 3: COMPUTE                                          */
/* Week 5: How Cloud Computing Resources Actually Run Your Applications        */
/* Systems Theory: MIT 6.004 (Computation Structures), CMU 15-440 (Dist. Sys) */
/* -------------------------------------------------------------------------- */


export default function CloudCompute() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "compute");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [showDetails, setShowDetails] = useState(true);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Little's Law Calculator State
  const [arrivalRate, setArrivalRate] = useState(5000); // req/sec
  const [latencyMs, setLatencyMs] = useState(150); // ms
  const [headroomPct, setHeadroomPct] = useState(30); // %

  // Compute Game State
  const [gameScenarioIndex, setGameScenarioIndex] = useState(0);
  const [gameSelection, setGameSelection] = useState(null);
  const [gameScore, setGameScore] = useState(0);
  const [gameHistory, setGameHistory] = useState({});

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Little's Law Math: L = lambda * W
  const concurrency = useMemo(() => {
    const lambda = parseFloat(arrivalRate) || 0;
    const wSec = (parseFloat(latencyMs) || 0) / 1000;
    const baseConcurrency = Math.ceil(lambda * wSec);
    const withHeadroom = Math.ceil(baseConcurrency * (1 + (parseFloat(headroomPct) || 0) / 100));
    // Assuming 1 standard container handles ~50 concurrent connections
    const containersNeeded = Math.ceil(withHeadroom / 50);
    // Multi-AZ N+1 (2 AZs) needs each AZ to handle total load on failure
    const multiAzContainers = containersNeeded * 2;
    return { baseConcurrency, withHeadroom, containersNeeded, multiAzContainers };
  }, [arrivalRate, latencyMs, headroomPct]);

  const computeTopics = moduleData?.topics || [];

  const currentTopic = computeTopics[selectedTopic] || computeTopics[0] || {};
  const CurrentIcon = getLucideIcon(currentTopic?.icon, Cpu);
  const topicNumber = String(selectedTopic + 1).padStart(2, "0");

  const nextTopic = () => {
    setSelectedTopic((prev) => (prev < computeTopics.length - 1 ? prev + 1 : 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousTopic = () => {
    setSelectedTopic((prev) => (prev > 0 ? prev - 1 : computeTopics.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 8 Compute Game Scenarios
  const computeGameScenarios = moduleData?.scenarios || [];

  const handleGameAnswer = (scenario, option) => {
    const isFirstTry = gameHistory[scenario.id] === undefined;
    setGameSelection(option.id);
    setGameHistory((prev) => ({
      ...prev,
      [scenario.id]: { optionId: option.id, isCorrect: option.isCorrect },
    }));

    if (isFirstTry && option.isCorrect) {
      setGameScore((prev) => prev + 15);
    }
  };

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="compute" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="compute" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#FF6B2C] selection:text-white">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 md:px-8">
        {/* TOP NAVIGATION & MODULE SWITCHER */}
        <ModuleNav
          track="cloud"
          currentModuleId="compute"
        />

        {/* HERO BANNER */}
        <div className="mb-8 overflow-hidden rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white md:p-9 relative">

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between relative z-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF6B2C] mb-3">
                <Cpu size={13} />
                <span>How Compute Resources Actually Run Applications</span>
              </div>

              <h1 className="text-2xl font-black tracking-tight text-white md:text-4xl lg:text-5xl">
                Virtual Machines, Containers, GPUs & Autoscaling
              </h1>

              <p className="mt-3 text-xs md:text-sm leading-relaxed text-neutral-300 max-w-2xl">
                Where does the code actually run? Master processor cores vs vCPUs, workload profiling (CPU vs Memory vs I/O bound), container scheduling, GPU matrix acceleration, Spot economics, Little's Law capacity planning, and deep cross-cloud architecture.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center min-w-[120px]">
                <div className="font-mono text-2xl font-black text-[#FF6B2C]">12</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Core Sections</div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center min-w-[120px]">
                <div className="font-mono text-2xl font-black text-emerald-400">L = λW</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Little's Law</div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center min-w-[120px]">
                <div className="font-mono text-2xl font-black text-amber-400">8</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Labs & Scenarios</div>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN INTERACTIVE COURSE CONTAINER */}
        <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
          {/* TOP CONTROLS & MODULE TITLE */}
          <div className="border-b border-[#E5E5E5] bg-[#faf8f4]/70 px-6 py-5 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
                  Cloud Compute Masterclass
                </p>
                <h2 className="text-xl md:text-2xl font-black text-[#111111]">
                  {currentTopic.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-1.5 font-mono text-xs font-bold text-[#555555]">
                  Topic {topicNumber} / {computeTopics.length}
                </span>

                <span className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] px-3.5 py-1.5 font-mono text-xs font-bold text-[#C2410C]">
                  {currentTopic.category}
                </span>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr]">
            {/* SIDEBAR NAVIGATION */}
            <aside className="border-b border-[#E5E5E5] bg-[#faf8f4]/50 p-4 md:border-b-0 md:border-r">
              <div className="mb-3 px-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
                  Compute Topics
                </h3>
              </div>

              <div className="space-y-1.5">
                {computeTopics.map((topic, index) => {
                  const Icon = getLucideIcon(topic.icon, Cpu);
                  const active = selectedTopic === index;

                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopic(index)}
                      className={`group flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left transition-all ${
                        active
                          ? "bg-[#111111] text-white font-bold shadow-[0_4px_16px_rgba(249,115,22,0.25)]"
                          : "text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-white text-[#555555] border border-[#E5E5E5] group-hover:border-[#D4D4D8] group-hover:text-[#C2410C]"
                        }`}
                      >
                        <Icon size={15} />
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono text-[10px] ${
                              active ? "text-white/80" : "text-neutral-400"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-xs font-bold truncate">
                            {topic.shortTitle.replace(/^\d+\.\s*/, "")}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 block text-[10px] truncate ${
                            active ? "text-[#6B6B6B]" : "text-neutral-400"
                          }`}
                        >
                          {topic.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick links */}
              <div className="mt-6 border-t border-[#E5E5E5] pt-4 px-2 space-y-2">
                <button
                  onClick={() => setSelectedTopic(11)} // Compute Failure Game
                  className="flex w-full items-center justify-between rounded-xl border border-red-200 bg-red-50/70 p-2.5 text-xs font-bold text-red-800 hover:bg-red-100 transition"
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert size={14} className="text-red-600" />
                    Play Crisis Game
                  </span>
                  <span className="rounded-full bg-red-200 px-2 py-0.5 text-[10px]">Game</span>
                </button>

                <button
                  onClick={() => setSelectedTopic(9)} // Capacity Planning & Little's Law
                  className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
                >
                  <span className="flex items-center gap-2">
                    <Gauge size={14} className="text-emerald-600" />
                    Little's Law Tool
                  </span>
                  <span className="rounded-full bg-emerald-200 px-2 py-0.5 text-[10px]">Math</span>
                </button>
              </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="min-w-0 p-5 md:p-8">
              {/* SUMMARY CARD */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <Lightbulb size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                      Core Compute Architecture Invariant
                    </h4>
                    <p className="mt-1 text-sm md:text-base leading-relaxed text-[#111111] font-medium">
                      {currentTopic.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* VISUAL DIAGRAM / CALCULATOR */}
              <div className="mt-6">
                <VisualComputeDiagram
                  type={currentTopic.diagramType}
                  topic={currentTopic}
                  arrivalRate={arrivalRate}
                  setArrivalRate={setArrivalRate}
                  latencyMs={latencyMs}
                  setLatencyMs={setLatencyMs}
                  headroomPct={headroomPct}
                  setHeadroomPct={setHeadroomPct}
                  concurrency={concurrency}
                  computeGameScenarios={computeGameScenarios}
                  gameScenarioIndex={gameScenarioIndex}
                  setGameScenarioIndex={setGameScenarioIndex}
                  gameSelection={gameSelection}
                  handleGameAnswer={handleGameAnswer}
                  gameScore={gameScore}
                  gameHistory={gameHistory}
                  copyCode={copyCode}
                  copiedCodeId={copiedCodeId}
                />
              </div>

              {/* IN-DEPTH THEORY SECTION */}
              <section className="mt-8 rounded-xl border border-[#E5E5E5] bg-white">
                <div className="border-b border-[#E5E5E5] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen size={18} className="text-[#FF6B2C]" />
                    <h3 className="font-bold text-[#111111]">
                      In-Depth Systems & Compute Theory
                    </h3>
                  </div>

                  <span className="font-mono text-xs text-neutral-400">MIT 6.004 & CMU 15-440</span>
                </div>

                <div className="space-y-4 px-6 py-6 text-sm md:text-[15px] leading-relaxed text-[#555555]">
                  {currentTopic.theory.map((para, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#FF6B2C]" />
                      <p>{para}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* KEY PRINCIPLES */}
              <section className="mt-6 rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
                <div
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-4 cursor-pointer hover:bg-[#FAFAFA] transition"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-[#FF6B2C]" />
                    <h3 className="font-bold text-[#111111]">
                      Compute Invariants & Key Architectural Rules
                    </h3>
                  </div>
                  {showDetails ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                {showDetails && (
                  <div className="p-6 space-y-3 border-b border-[#E5E5E5]">
                    {currentTopic.keyPoints.map((pt, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs md:text-sm text-[#555555]">
                        <span className="font-mono text-xs font-bold text-[#C2410C]">{`0${i + 1}`}</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* SENIOR ARCHITECT DECISION */}
              {currentTopic.architectDecision && (
                <section className="mt-6 rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white">
                  <div className="flex items-center gap-2 text-[#FF6B2C] mb-2 font-mono text-xs font-bold uppercase tracking-wider">
                    <Shield size={16} />
                    <span>Senior Architect Decision Rationale</span>
                  </div>
                  <p className="text-sm md:text-[15px] text-neutral-300 leading-relaxed">
                    {currentTopic.architectDecision}
                  </p>
                </section>
              )}

              {/* TECHNICAL INTERVIEW QUESTIONS */}
              {currentTopic.interviewQuestions && currentTopic.interviewQuestions.length > 0 && (
                <section className="mt-6 rounded-xl border border-[#E5E5E5] bg-white p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MessageSquare size={18} className="text-[#FF6B2C]" />
                    <h3 className="font-bold text-[#111111]">
                      Technical Interview & Systems Defense Questions
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {currentTopic.interviewQuestions.map((qa, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4]/60 p-4"
                      >
                        <div className="flex items-start gap-2 text-sm font-bold text-[#111111]">
                          <span className="text-[#C2410C] font-mono">Q:</span>
                          <span>{qa.q}</span>
                        </div>
                        <div className="mt-2.5 flex items-start gap-2 text-xs md:text-sm leading-relaxed text-[#555555] pl-4 border-l-2 border-[#E5E5E5]">
                          <span className="text-neutral-400 font-mono">A:</span>
                          <span>{qa.a}</span>
                        </div>
                        <PracticeCTA
                          topic="cloud"
                          role="cloud"
                          question={qa.q}
                          ctaId={`module_q_cloudcompute_${index}`}
                          variant="inline-question"
                          label="Practice this question out loud with AI"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* BOTTOM NAVIGATION */}
              <div className="module-footer-nav mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6">
                <button
                  type="button"
                  onClick={previousTopic}
                  className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-5 py-2.5 text-xs md:text-sm font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#FF6B2C] transition"
                >
                  <ArrowLeft size={16} />
                  <span>Previous: {selectedTopic === 0 ? "Last Topic" : computeTopics[selectedTopic - 1].shortTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={nextTopic}
                  className="flex items-center gap-2 rounded-xl bg-[#111111] hover:bg-[#C2410C] px-6 py-2.5 text-xs md:text-sm font-bold text-white transition hover:scale-105 active:scale-95"
                >
                  <span>Next: {selectedTopic === computeTopics.length - 1 ? "Overview" : computeTopics[selectedTopic + 1].shortTitle}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </main>
          </div>
        </div>
        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_03_DATA} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* VISUAL COMPUTE DIAGRAM DISPATCHER                                          */
/* -------------------------------------------------------------------------- */

function VisualComputeDiagram({
  type,
  topic,
  arrivalRate,
  setArrivalRate,
  latencyMs,
  setLatencyMs,
  headroomPct,
  setHeadroomPct,
  concurrency,
  computeGameScenarios,
  gameScenarioIndex,
  setGameScenarioIndex,
  gameSelection,
  handleGameAnswer,
  gameScore,
  gameHistory,
  copyCode,
  copiedCodeId,
}) {
  switch (type) {
    case "compute-hierarchy":
      return <ComputeHierarchyDiagram />;

    case "cpu-core-thread-diagram":
      return <CpuCoreThreadDiagram />;

    case "bottleneck-diagnostic-tree":
      return <BottleneckDiagnosticTree />;

    case "machine-families-grid":
      return <MachineFamiliesGrid />;

    case "container-bin-packing":
      return <ContainerBinPackingDiagram />;

    case "cpu-vs-gpu-architecture":
      return <CpuVsGpuArchitectureDiagram />;

    case "autoscaling-engine":
      return <AutoscalingEngineDiagram />;

    case "compute-granularity-comparison":
      return <ComputeGranularityDiagram />;

    case "batch-spot-architecture":
      return <BatchSpotArchitectureDiagram />;

    case "littles-law-calculator":
      return (
        <LittlesLawCalculatorDiagram
          arrivalRate={arrivalRate}
          setArrivalRate={setArrivalRate}
          latencyMs={latencyMs}
          setLatencyMs={setLatencyMs}
          headroomPct={headroomPct}
          setHeadroomPct={setHeadroomPct}
          concurrency={concurrency}
        />
      );

    case "cross-cloud-compute-table":
      return <CrossCloudComputeTable />;

    case "compute-game-simulator":
    default:
      return (
        <ComputeGameSimulator
          computeGameScenarios={computeGameScenarios}
          gameScenarioIndex={gameScenarioIndex}
          setGameScenarioIndex={setGameScenarioIndex}
          gameSelection={gameSelection}
          handleGameAnswer={handleGameAnswer}
          gameScore={gameScore}
          gameHistory={gameHistory}
        />
      );
  }
}

/* -------------------------------------------------------------------------- */
/* INDIVIDUAL VISUAL DIAGRAMS                                                 */
/* -------------------------------------------------------------------------- */

function ComputeHierarchyDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Execution Stack
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            How Code Translates to Silicon Execution
          </h4>
        </div>
      </div>

      <div className="space-y-3 font-mono text-xs">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-3 flex items-center justify-between">
          <span className="font-bold text-[#C2410C]">1. Application Code (JavaScript / Go / Python)</span>
          <span className="text-[10px] text-[#6B6B6B]">Node.js V8 / Go Runtime</span>
        </div>

        <div className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA]/70 p-3 flex items-center justify-between">
          <span className="font-bold text-[#111111]">2. OS Thread & Process Scheduler</span>
          <span className="text-[10px] text-[#6B6B6B]">Linux CFS / systemd</span>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-3 flex items-center justify-between">
          <span className="font-bold text-[#C2410C]">3. Hypervisor Scheduling (vCPU Time-Slicing)</span>
          <span className="text-[10px] text-[#6B6B6B]">KVM / AWS Nitro / Hyper-V</span>
        </div>

        <div className="rounded-xl border-2 border-[#111111] bg-[#111111] p-3 text-white flex items-center justify-between">
          <span className="font-bold text-emerald-400">4. Physical CPU Execution Units (ALU, Registers, L1/L2 Cache)</span>
          <span className="text-[10px] text-neutral-400">Intel Xeon / AMD EPYC / Graviton ARM</span>
        </div>
      </div>
    </div>
  );
}

function CpuCoreThreadDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Hardware Architecture
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Physical Core vs SMT Hardware Thread vs Cloud vCPU
          </h4>
        </div>
      </div>

      <div className="rounded-xl border-2 border-[#D4D4D8] bg-[#FAFAFA] p-4">
        <span className="font-mono text-xs font-bold text-[#555555] block mb-2">
          Physical CPU Socket (e.g. 64 Physical Cores)
        </span>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Core 1 */}
          <div className="rounded-xl border-2 border-[#E5E5E5] bg-white p-4">
            <span className="font-mono text-xs font-bold text-[#C2410C] block mb-2">
              Physical Core 01 (Hardware ALU + L1/L2 Cache)
            </span>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] p-2">
                <span className="font-bold text-[#111111] block">vCPU 0</span>
                <span className="text-[10px] text-[#C2410C]">Thread 1</span>
              </div>
              <div className="rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] p-2">
                <span className="font-bold text-[#111111] block">vCPU 1</span>
                <span className="text-[10px] text-[#C2410C]">Thread 2</span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#6B6B6B]">
              Shared execution pipeline and L2 cache. If Thread 1 stalls on RAM, Thread 2 runs.
            </p>
          </div>

          {/* Core 2 */}
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
            <span className="font-mono text-xs font-bold text-[#111111] block mb-2">
              Physical Core 02 (Hardware ALU + L1/L2 Cache)
            </span>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] p-2">
                <span className="font-bold text-[#111111] block">vCPU 2</span>
                <span className="text-[10px] text-[#6B6B6B]">Thread 1</span>
              </div>
              <div className="rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] p-2">
                <span className="font-bold text-[#111111] block">vCPU 3</span>
                <span className="text-[10px] text-[#6B6B6B]">Thread 2</span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#6B6B6B]">
              Isolated from Core 01. No shared L1/L2 cache contention with Core 01.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BottleneckDiagnosticTree() {
  const [activeCheck, setActiveCheck] = useState("cpu");

  const bottlenecks = {
    cpu: {
      metric: "CPU % > 90% (with low iowait)",
      type: "CPU-Bound",
      solution: "Upgrade to Compute-Optimized instances (AWS C7g / GCP C3). Profile application CPU flamegraphs to eliminate algorithmic bottlenecks.",
    },
    ram: {
      metric: "Memory % > 90% or Swapping (si/so in vmstat)",
      type: "Memory-Bound",
      solution: "Upgrade to Memory-Optimized instances (AWS R7g / Azure Edsv5). Investigate JVM heap leaks or Redis cache eviction policies.",
    },
    disk: {
      metric: "High %iowait in top, await > 15ms in iostat",
      type: "Storage I/O-Bound",
      solution: "Upgrade EBS volume to io2 Block Express with provisioned IOPS, or switch to Storage-Optimized instances (AWS I4i) with local NVMe SSDs.",
    },
    network: {
      metric: "High packet drops (ethtool), bandwidth capped",
      type: "Network-Bound",
      solution: "Upgrade instance to 25Gbps/100Gbps network bandwidth. Enable Enhanced Networking (SR-IOV) and AWS Elastic Fabric Adapter (EFA).",
    },
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Diagnostic Flowchart
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Systems Bottleneck Diagnostic Engine
          </h4>
        </div>

        <div className="flex gap-1.5 rounded-xl bg-[#F4F4F5] p-1 border border-[#E5E5E5]">
          {["cpu", "ram", "disk", "network"].map((key) => (
            <button
              key={key}
              onClick={() => setActiveCheck(key)}
              className={`rounded-lg px-3 py-1 font-mono text-xs font-bold uppercase transition ${
                activeCheck === key ? "bg-[#111111] text-white" : "text-[#555555] hover:text-[#111111]"
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs font-bold text-[#C2410C]">
            Diagnostic Signal: {bottlenecks[activeCheck].metric}
          </span>
          <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
            {bottlenecks[activeCheck].type}
          </span>
        </div>
        <p className="text-xs md:text-sm text-[#111111] leading-relaxed font-medium">
          <strong>Architectural Remedy:</strong> {bottlenecks[activeCheck].solution}
        </p>
      </div>
    </div>
  );
}

function MachineFamiliesGrid() {
  const families = [
    { name: "General Purpose", ratio: "1 vCPU : 4 GB RAM", aws: "m7g / m7i", azure: "Dsv5", gcp: "n4 / c3-standard", bestFor: "Web APIs, microservices, container worker pools" },
    { name: "Compute Optimized", ratio: "1 vCPU : 2 GB RAM", aws: "c7g / c7i", azure: "Fsv2", gcp: "c3-highcpu", bestFor: "Batch compute, media transcoding, scientific modeling" },
    { name: "Memory Optimized", ratio: "1 vCPU : 8 GB RAM", aws: "r7g / r7i", azure: "Edsv5", gcp: "m3-megamem", bestFor: "In-memory caches (Redis), relational DBs, Spark analytics" },
    { name: "Storage Optimized", ratio: "High NVMe SSD IOPS", aws: "i4i / i3en", azure: "Lsv3", gcp: "z3", bestFor: "Elasticsearch, Cassandra, Kafka brokers, data lakes" },
    { name: "Accelerated (GPU)", ratio: "Dedicated H100 / A100", aws: "p5 / g5", azure: "NDv5", gcp: "a3 (H100)", bestFor: "Deep learning training, LLM inference, 3D rendering" },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Hardware Classification
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Cloud Machine Families Across AWS, Azure & GCP
          </h4>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[#6B6B6B]">
              <th className="py-2.5 px-3">Family Category</th>
              <th className="py-2.5 px-3">RAM : CPU Ratio</th>
              <th className="py-2.5 px-3 text-amber-700">AWS</th>
              <th className="py-2.5 px-3 text-[#111111]">Azure</th>
              <th className="py-2.5 px-3 text-emerald-700">GCP</th>
              <th className="py-2.5 px-3 font-sans">Ideal Workload</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] text-[#111111]">
            {families.map((f, idx) => (
              <tr key={idx} className="hover:bg-[#FAFAFA]">
                <td className="py-2.5 px-3 font-sans font-bold text-[#111111]">{f.name}</td>
                <td className="py-2.5 px-3 text-[#555555]">{f.ratio}</td>
                <td className="py-2.5 px-3 font-bold text-amber-800">{f.aws}</td>
                <td className="py-2.5 px-3 font-bold text-[#111111]">{f.azure}</td>
                <td className="py-2.5 px-3 font-bold text-emerald-800">{f.gcp}</td>
                <td className="py-2.5 px-3 font-sans text-[#555555]">{f.bestFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ContainerBinPackingDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Distributed Systems Bin-Packing
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Container Scheduling: Requests vs Limits & Density
          </h4>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Node 1 */}
        <div className="rounded-xl border-2 border-[#D4D4D8] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between mb-2 font-mono text-xs font-bold text-[#111111]">
            <span>Worker Node 01 (8 vCPU / 32 GB)</span>
            <span className="text-emerald-700">75% Utilized</span>
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            <div className="p-2 rounded bg-[#F4F4F5] border border-[#E5E5E5] text-[#111111]">
              Pod A (Checkout) • Req: 2 CPU / 4 GB
            </div>
            <div className="p-2 rounded bg-[#F4F4F5] border border-[#D4D4D8] text-[#111111]">
              Pod B (Search API) • Req: 4 CPU / 16 GB
            </div>
            <div className="p-2 rounded bg-[#E5E5E5] text-[#555555] text-[10px]">
              Available Headroom: 2 CPU / 12 GB
            </div>
          </div>
        </div>

        {/* Node 2 */}
        <div className="rounded-xl border-2 border-[#D4D4D8] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between mb-2 font-mono text-xs font-bold text-[#111111]">
            <span>Worker Node 02 (8 vCPU / 32 GB)</span>
            <span className="text-emerald-700">65% Utilized</span>
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            <div className="p-2 rounded bg-[#F4F4F5] border border-[#E5E5E5] text-[#111111]">
              Pod A Replica (Checkout Anti-Affinity) • Req: 2 CPU / 4 GB
            </div>
            <div className="p-2 rounded bg-[#F4F4F5] border border-[#E5E5E5] text-[#9A3412]">
              Pod C (Auth Service) • Req: 3 CPU / 8 GB
            </div>
            <div className="p-2 rounded bg-[#E5E5E5] text-[#555555] text-[10px]">
              Available Headroom: 3 CPU / 20 GB
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CpuVsGpuArchitectureDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Silicon Execution Paradigms
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            CPU (Few Latency-Optimized Cores) vs. GPU (Thousands of Parallel ALUs)
          </h4>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] p-4">
          <span className="font-mono text-xs font-bold text-[#111111] block mb-2">
            CPU (General Purpose Sequential Processor)
          </span>
          <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono mb-3">
            <div className="rounded bg-white border border-[#D4D4D8] p-3 font-bold text-[#111111]">Heavy Core 1</div>
            <div className="rounded bg-white border border-[#D4D4D8] p-3 font-bold text-[#111111]">Heavy Core 2</div>
          </div>
          <div className="p-2 rounded bg-[#E5E5E5] text-center font-mono text-xs text-[#555555]">
            Large L3 Cache + Advanced Branch Predictor
          </div>
          <p className="mt-2 text-[11px] text-[#555555]">
            Optimized for low-latency sequential logic, branching conditionals, and complex instruction sets.
          </p>
        </div>

        <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50/50 p-4">
          <span className="font-mono text-xs font-bold text-emerald-900 block mb-2">
            GPU (Massively Parallel Matrix Accelerator)
          </span>
          <div className="grid grid-cols-6 gap-1 text-center text-[10px] font-mono mb-3">
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} className="rounded bg-emerald-200 border border-emerald-300 py-1 font-bold text-emerald-900">
                ALU
              </div>
            ))}
          </div>
          <div className="p-2 rounded bg-emerald-200 text-center font-mono text-xs text-emerald-950 font-bold">
            High Bandwidth Memory (HBM3 • 3.35 TB/s)
          </div>
          <p className="mt-2 text-[11px] text-[#555555]">
            Optimized for matrix multiplication ($C = A \times B$) in Deep Learning, Computer Vision, and LLM inference.
          </p>
        </div>
      </div>
    </div>
  );
}

function AutoscalingEngineDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Closed-Loop Feedback Controller
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Autoscaling Policy Engine (Thermostat Model)
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center text-xs font-mono">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
          <span className="text-[10px] text-neutral-400 block mb-1">Step 1</span>
          <span className="font-bold text-[#111111] block">Telemetry Signal</span>
          <span className="text-[10px] text-[#6B6B6B]">CloudWatch / Prometheus (CPU, Queue Depth)</span>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
          <span className="text-[10px] text-neutral-400 block mb-1">Step 2</span>
          <span className="font-bold text-[#111111] block">Target Tracking Policy</span>
          <span className="text-[10px] text-[#6B6B6B]">Target: 60% CPU (Current: 85%)</span>
        </div>

        <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F4F4F5] p-3">
          <span className="text-[10px] text-[#C2410C] block mb-1">Step 3</span>
          <span className="font-bold text-[#C2410C] block">Scaling Decision</span>
          <span className="text-[10px] text-[#555555]">Scale Out: Desired Capacity + 3</span>
        </div>

        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3">
          <span className="text-[10px] text-emerald-600 block mb-1">Step 4</span>
          <span className="font-bold text-emerald-900 block">Health Check Target</span>
          <span className="text-[10px] text-[#555555]">Register into ALB Target Group</span>
        </div>
      </div>
    </div>
  );
}

function ComputeGranularityDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Evolution of Compute
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            The Compute Granularity Spectrum
          </h4>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 text-xs">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <span className="font-mono text-xs font-bold text-[#111111] block mb-1">Virtual Machine (VM)</span>
          <span className="font-mono text-[10px] text-neutral-400 block mb-2">Unit: Machine</span>
          <p className="text-[#555555]">You manage full OS kernel, patches, background daemons, security agents, and static capacity.</p>
        </div>

        <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F4F4F5] p-4">
          <span className="font-mono text-xs font-bold text-[#C2410C] block mb-1">Container (Kubernetes / ECS)</span>
          <span className="font-mono text-[10px] text-[#C2410C] block mb-2">Unit: Application Environment</span>
          <p className="text-[#555555]">You package code and dependencies. Shared host kernel gives 10x density and fast startup.</p>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <span className="font-mono text-xs font-bold text-[#111111] block mb-1">Serverless Function (FaaS)</span>
          <span className="font-mono text-[10px] text-neutral-400 block mb-2">Unit: Invocation</span>
          <p className="text-[#555555]">Zero server management. Event-driven scale-to-zero, per-millisecond billing, cold start trade-offs.</p>
        </div>
      </div>
    </div>
  );
}

function BatchSpotArchitectureDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Cost-Optimized Scale
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Asynchronous Batch Processing with Spot Compute (80% Cost Savings)
          </h4>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 text-xs font-mono">
        <div className="rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] px-4 py-2 font-bold text-[#111111]">
          Job Ingestion (10 Million Nightly Records)
        </div>

        <div className="text-neutral-400">↓ Enqueue Messages</div>

        <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F4F4F5] px-6 py-2.5 text-center">
          <span className="font-bold text-[#C2410C] block">Amazon SQS / Google Cloud Pub/Sub</span>
          <span className="text-[10px] text-[#6B6B6B]">Decouples web tier from heavy processing</span>
        </div>

        <div className="text-neutral-400">↓ Drained by dynamically scaled worker pool</div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-center">
            <span className="font-bold text-emerald-900 block">Spot Worker 1</span>
            <span className="text-[10px] text-emerald-700">70–90% Discounted EC2</span>
          </div>

          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-center">
            <span className="font-bold text-emerald-900 block">Spot Worker 2</span>
            <span className="text-[10px] text-emerald-700">Auto-retries on eviction</span>
          </div>

          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-center">
            <span className="font-bold text-emerald-900 block">Spot Worker 3</span>
            <span className="text-[10px] text-emerald-700">Checkpoints progress to S3</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LittlesLawCalculatorDiagram({
  arrivalRate,
  setArrivalRate,
  latencyMs,
  setLatencyMs,
  headroomPct,
  setHeadroomPct,
  concurrency,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Queuing Theory Sizing Engine
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Little's Law Concurrency & Capacity Sizing Calculator
          </h4>
        </div>
        <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          Formula: L = λ × W
        </span>
      </div>

      {/* Input controls */}
      <div className="grid gap-3 md:grid-cols-3 mb-5">
        <div>
          <label className="font-mono text-[11px] text-[#6B6B6B] uppercase block mb-1">
            Arrival Rate λ (Req / Sec):
          </label>
          <input
            type="number"
            value={arrivalRate}
            onChange={(e) => setArrivalRate(e.target.value)}
            className="w-full rounded-lg border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1.5 font-mono text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
          />
        </div>

        <div>
          <label className="font-mono text-[11px] text-[#6B6B6B] uppercase block mb-1">
            Avg Latency W (Milliseconds):
          </label>
          <input
            type="number"
            value={latencyMs}
            onChange={(e) => setLatencyMs(e.target.value)}
            className="w-full rounded-lg border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1.5 font-mono text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
          />
        </div>

        <div>
          <label className="font-mono text-[11px] text-[#6B6B6B] uppercase block mb-1">
            Headroom Safety Margin (%):
          </label>
          <input
            type="number"
            value={headroomPct}
            onChange={(e) => setHeadroomPct(e.target.value)}
            className="w-full rounded-lg border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1.5 font-mono text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
          />
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
          <span className="font-mono text-[10px] text-[#6B6B6B] uppercase block">Concurrency (L)</span>
          <div className="text-xl font-black text-[#111111] font-mono mt-1">
            {concurrency.baseConcurrency.toLocaleString()}
          </div>
          <span className="text-[10px] text-neutral-400">In-flight requests</span>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-3 text-center">
          <span className="font-mono text-[10px] text-[#C2410C] uppercase block font-bold">With Headroom</span>
          <div className="text-xl font-black text-[#C2410C] font-mono mt-1">
            {concurrency.withHeadroom.toLocaleString()}
          </div>
          <span className="text-[10px] text-[#C2410C]">Peak buffer target</span>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
          <span className="font-mono text-[10px] text-[#6B6B6B] uppercase block">Single-AZ Instances</span>
          <div className="text-xl font-black text-[#111111] font-mono mt-1">
            {concurrency.containersNeeded}
          </div>
          <span className="text-[10px] text-neutral-400">At 50 conn/container</span>
        </div>

        <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50/70 p-3 text-center">
          <span className="font-mono text-[10px] text-emerald-800 uppercase block font-bold">Multi-AZ (N+AZ)</span>
          <div className="text-xl font-black text-emerald-950 font-mono mt-1">
            {concurrency.multiAzContainers}
          </div>
          <span className="text-[10px] text-emerald-700">Survives 1 AZ Outage</span>
        </div>
      </div>
    </div>
  );
}

function CrossCloudComputeTable() {
  const matrix = [
    { primitive: "Virtual Machines", aws: "Amazon EC2", azure: "Azure Virtual Machines", gcp: "Google Compute Engine" },
    { primitive: "VM Scaling Group", aws: "EC2 Auto Scaling Groups", azure: "Virtual Machine Scale Sets (VMSS)", gcp: "Managed Instance Groups (MIG)" },
    { primitive: "Serverless Containers", aws: "AWS Fargate / App Runner", azure: "Azure Container Apps", gcp: "Google Cloud Run" },
    { primitive: "Serverless FaaS", aws: "AWS Lambda", azure: "Azure Functions", gcp: "Cloud Run Functions" },
    { primitive: "Managed Batch", aws: "AWS Batch", azure: "Azure Batch", gcp: "Google Cloud Batch" },
    { primitive: "Spare / Spot Compute", aws: "EC2 Spot Instances", azure: "Azure Spot Virtual Machines", gcp: "Compute Engine Spot VMs" },
    { primitive: "Custom Machine Shapes", aws: "Fixed Pre-packaged SKUs", azure: "Fixed Pre-packaged SKUs", gcp: "Custom vCPU/RAM Sizing" },
    { primitive: "AI / ML Hardware", aws: "Trainium / Inferentia / H100", azure: "Maia / NDv5 (H100)", gcp: "Google Cloud TPU / A3 (H100)" },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Multi-Cloud Compute Mapping
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            AWS vs. Azure vs. Google Cloud Compute Matrix
          </h4>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[#6B6B6B]">
              <th className="py-2.5 px-3">Compute Primitive</th>
              <th className="py-2.5 px-3 text-amber-700">AWS</th>
              <th className="py-2.5 px-3 text-[#111111]">Azure</th>
              <th className="py-2.5 px-3 text-emerald-700">Google Cloud (GCP)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] text-[#111111]">
            {matrix.map((row, idx) => (
              <tr key={idx} className="hover:bg-[#FAFAFA]">
                <td className="py-2.5 px-3 font-sans font-bold text-[#111111]">{row.primitive}</td>
                <td className="py-2.5 px-3 font-bold text-amber-900">{row.aws}</td>
                <td className="py-2.5 px-3 font-bold text-[#111111]">{row.azure}</td>
                <td className="py-2.5 px-3 font-bold text-emerald-900">{row.gcp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ComputeGameSimulator({
  computeGameScenarios,
  gameScenarioIndex,
  setGameScenarioIndex,
  gameSelection,
  handleGameAnswer,
  gameScore,
  gameHistory,
}) {
  const currentScenario = computeGameScenarios[gameScenarioIndex];
  const historyForCurrent = gameHistory[currentScenario.id];

  return (
    <div className="overflow-hidden rounded-xl border-2 border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C] flex items-center gap-1.5">
            <ShieldAlert size={14} className="text-red-500" />
            Live Compute Crisis Simulator
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            "You are the Compute Architect" Capacity Crisis Game
          </h4>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-mono font-bold text-[#C2410C]">
            Score: {gameScore} / 90
          </div>

          <div className="flex gap-1">
            {computeGameScenarios.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setGameScenarioIndex(idx)}
                className={`h-7 w-7 rounded-lg font-mono text-xs font-bold transition ${
                  gameScenarioIndex === idx
                    ? "bg-[#111111] text-white"
                    : gameHistory[s.id]
                    ? gameHistory[s.id].isCorrect
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-red-100 text-red-800 border border-red-300"
                    : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <h5 className="font-bold text-[#111111] text-sm mb-1">{currentScenario.title}</h5>
        <p className="text-xs md:text-sm text-[#555555] leading-relaxed">{currentScenario.context}</p>
      </div>

      <div className="mb-4">
        <h6 className="font-bold text-[#111111] text-xs md:text-sm">{currentScenario.question}</h6>
      </div>

      <div className="space-y-2.5">
        {currentScenario.options.map((opt) => {
          const isSelected = historyForCurrent?.optionId === opt.id;
          let btnStyle = "border-[#E5E5E5] hover:border-[#D4D4D8] bg-white";

          if (isSelected) {
            btnStyle = opt.isCorrect
              ? "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold"
              : "border-red-500 bg-red-50 text-red-950 font-bold";
          }

          return (
            <div key={opt.id}>
              <button
                type="button"
                onClick={() => handleGameAnswer(currentScenario, opt)}
                className={`w-full text-left rounded-xl border-2 p-3.5 text-xs md:text-sm transition flex items-start gap-3 ${btnStyle}`}
              >
                <span className="font-mono font-bold text-neutral-400">{opt.id}.</span>
                <span className="flex-1">{opt.text}</span>
              </button>

              {isSelected && (
                <div
                  className={`mt-2 rounded-lg p-3 text-xs leading-relaxed border ${
                    opt.isCorrect
                      ? "bg-emerald-100/70 border-emerald-300 text-emerald-900"
                      : "bg-red-100/70 border-red-300 text-red-900"
                  }`}
                >
                  <strong className="block mb-1 font-bold">{opt.verdict}</strong>
                  <span>{opt.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex justify-between items-center border-t border-[#E5E5E5] pt-4">
        <button
          disabled={gameScenarioIndex === 0}
          onClick={() => setGameScenarioIndex((prev) => prev - 1)}
          className="rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-xs font-bold text-[#555555] disabled:opacity-40"
        >
          Previous Scenario
        </button>

        <span className="font-mono text-xs text-neutral-400">
          Scenario {gameScenarioIndex + 1} of {computeGameScenarios.length}
        </span>

        <button
          disabled={gameScenarioIndex === computeGameScenarios.length - 1}
          onClick={() => setGameScenarioIndex((prev) => prev + 1)}
          className="rounded-lg bg-[#111111] px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40"
        >
          Next Scenario
        </button>
      </div>
    </div>
  );
}
