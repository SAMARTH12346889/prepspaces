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
  FolderTree,
  Box,
  Archive,
  ShieldCheck,
  Lock,
  FileText,
  DollarSign,
  FileCode,
  Table,
  Radio,
  Split,
  Eye,
  GitBranch,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import PracticeCTA from "./PracticeCTA";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_06_DATA = {
  "module": 6,
  "kicker": "Phase 6 Supplement · Module 06",
  "title": "Multi-zone sizing and failure capacity",
  "liveDemo": {
    "href": "/cloud-content/demos/06-architecture.html",
    "label": "Live Simulation: 06-architecture.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Test how surviving zones handle demand. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud06-architecture.svg",
      "alt": "LB → three zones → resilient data layer",
      "width": 1200,
      "height": 660,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Architecture outage simulator](/cloud-content/demos/06-architecture.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "Capacity planning around failure domains"
    },
    {
      "type": "p",
      "text": "A three-tier system separates ingress, application execution and data persistence. The load balancer routes requests to healthy application targets; stateless application replicas can be replaced. Sessions and durable state must survive the failure assumptions. The architecture also needs resilient DNS, secrets, control dependencies, monitoring and database capacity. A multi-zone application without a resilient data tier is not end-to-end multi-zone."
    },
    {
      "type": "p",
      "text": "Define success in workload terms: requests served within latency and error budgets, recovery objectives, data integrity and cost envelope. A deployment spread evenly over three zones may survive one zone loss only if other zones have enough capacity. Place spare capacity before an outage, or accept a verified period of slowdown/shedding while scaling. Avoid synchronously retrying every failed request at once; timeouts, bounded retries with jitter, circuit breakers and admission control help prevent amplification."
    },
    {
      "type": "h3",
      "text": "Worked N−1 scenario"
    },
    {
      "type": "p",
      "text": "Three zones each serve 200 requests/minute, for normal aggregate capacity 600. Demand is 450. Lose one zone: 400 remains, so 50 per minute are unserved. To support 450 after loss of any zone in the equal-capacity model, each surviving zone needs at least ceil(450/2)=225. Using 250 per zone gives 500 remaining and 50 headroom. A healthy capacity count is insufficient if traffic distribution is skewed or the database saturates."
    },
    {
      "type": "p",
      "text": "In the lab change per-zone capacity, failures, and demand. Start with the fixture 3×200, one lost zone, 450 traffic. Increase to 250; the output changes to meets demand. Lose two zones: only 250 remains and 200 are unserved. Run a planned staging exercise in an isolated synthetic environment, not on a live production service."
    },
    {
      "type": "h3",
      "text": "Architecture review scenario"
    },
    {
      "type": "p",
      "text": "A review service accepts 450 requests/minute, requires one-zone tolerance, and cannot lose committed review records. Propose health-checked regional ingress, three stateless app groups, a resilient database with service-specific failover guarantees, versioned backups and fault-isolated dependencies. Evaluate recovery in a game day by disabling one modeled zone, confirming remaining capacity, testing database promotion and measuring tail latency. Keep the preexisting course's architecture ADR and circuit-breaker simulators; this lab complements them."
    },
    {
      "type": "p",
      "text": "**Interview:** Is an additional availability zone always better? **Answer:** It may reduce correlated failure exposure but costs and cross-zone dependencies can rise. Validate failure independence, spare capacity, latency and pricing."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud06-lab.webp",
      "alt": "Module 06 Well-Architected Cloud Framework: Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 1100,
      "height": 992,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario."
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
      "label": "Google Cloud disaster recovery planning",
      "href": "https://docs.cloud.google.com/architecture/disaster-recovery"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 6: CLOUD ARCHITECTURE                               */
/* Weeks 9–10: Designing Large-Scale Systems                                  */
/* Systems Theory: MIT 6.033, Amazon Builders' Library, Google SRE, Uber DOMA */
/* -------------------------------------------------------------------------- */


export default function CloudArchitecture() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "architecture");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Architecture Trade-Off Engine State
  const [archetypeStyle, setArchetypeStyle] = useState("modular-monolith"); // "modular-monolith", "three-tier", "microservices", "cell-based"
  const [resilienceTier, setResilienceTier] = useState("multi-az"); // "single-az", "multi-az", "multi-region-active-passive", "multi-region-active-active"
  const [peakTrafficQps, setPeakTrafficQps] = useState(50000); // 50,000 QPS

  // Circuit Breaker Live Simulator State
  const [dependencyLatencyMs, setDependencyLatencyMs] = useState(45); // Latency of downstream dependency
  const [dependencyFailureRate, setDependencyFailureRate] = useState(2); // % failures
  const [circuitBreakerEnabled, setCircuitBreakerEnabled] = useState(true);

  // Architecture GameDay State
  const [gameScenarioIndex, setGameScenarioIndex] = useState(0);
  const [gameSelection, setGameSelection] = useState(null);
  const [gameScore, setGameScore] = useState(0);
  const [gameHistory, setGameHistory] = useState({});

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Trade-Off Engine Calculations
  const architectureTradeOffs = useMemo(() => {
    let blastRadiusPct = 100;
    let rpcOverheadMs = 0;
    let complexityScore = 20; // 1-100
    let monthlyCostEstimate = "$1,200 - $3,500";
    let adrSummary = "";

    // Style calculations
    if (archetypeStyle === "modular-monolith") {
      blastRadiusPct = 80;
      rpcOverheadMs = 1;
      complexityScore = 25;
      monthlyCostEstimate = "$800 - $2,200";
      adrSummary =
        "ADR: Modular Monolith. Single deployable unit with strictly enforced internal domain boundaries. Minimal RPC overhead and zero network serialization penalty. Ideal for teams under 50 engineers.";
    } else if (archetypeStyle === "three-tier") {
      blastRadiusPct = 60;
      rpcOverheadMs = 5;
      complexityScore = 40;
      monthlyCostEstimate = "$2,000 - $6,000";
      adrSummary =
        "ADR: Classic 3-Tier. Clear separation between Presentation, Application Logic, and Database tiers. Simple operational model with independent scaling per tier.";
    } else if (archetypeStyle === "microservices") {
      blastRadiusPct = 35;
      rpcOverheadMs = 35;
      complexityScore = 75;
      monthlyCostEstimate = "$8,000 - $25,000";
      adrSummary =
        "ADR: Microservices with Domain Boundaries. Independent team ownership and deployments. Requires distributed tracing, service discovery, and circuit breakers to handle RPC failure propagation.";
    } else if (archetypeStyle === "cell-based") {
      blastRadiusPct = 10;
      rpcOverheadMs = 25;
      complexityScore = 95;
      monthlyCostEstimate = "$20,000 - $70,000";
      adrSummary =
        "ADR: Cell-Based Architecture. Users partitioned into independent self-contained cells (e.g. 10% of users per cell). Complete blast radius isolation where a failure in Cell 3 never impacts other users.";
    }

    // Resilience Tier adjustments
    if (resilienceTier === "single-az") {
      complexityScore = Math.max(10, complexityScore - 15);
    } else if (resilienceTier === "multi-region-active-active") {
      complexityScore = Math.min(100, complexityScore + 20);
      rpcOverheadMs += 40; // cross-region synchronization
      blastRadiusPct = Math.max(5, Math.round(blastRadiusPct * 0.5));
    }

    return {
      blastRadiusPct,
      rpcOverheadMs,
      complexityScore,
      monthlyCostEstimate,
      adrSummary,
    };
  }, [archetypeStyle, resilienceTier, peakTrafficQps]);

  // Circuit Breaker Simulation State
  const circuitBreakerStatus = useMemo(() => {
    const lat = Number(dependencyLatencyMs) || 0;
    const failPct = Number(dependencyFailureRate) || 0;

    let state = "CLOSED (Healthy)";
    let stateColor = "text-emerald-400 border-emerald-500/40 bg-emerald-950/30";
    let upstreamThreadSaturation = Math.min(100, Math.round((lat / 100) * 8 + failPct * 0.5));
    let effectiveResponseTimeMs = lat;

    if (!circuitBreakerEnabled) {
      if (lat > 500 || failPct > 20) {
        state = "NO PROTECTION: Thread Pool Starvation!";
        stateColor = "text-red-400 border-red-500/50 bg-red-950/40";
        upstreamThreadSaturation = 100;
        effectiveResponseTimeMs = Math.max(lat, 3000);
      }
    } else {
      if (lat > 300 || failPct > 15) {
        state = "OPEN (Tripped - Fast Failing in 2ms)";
        stateColor = "text-orange-400 border-orange-500/50 bg-orange-950/40";
        upstreamThreadSaturation = 12; // protected!
        effectiveResponseTimeMs = 2; // immediate fast fail / cached fallback
      } else if (lat > 150 || failPct > 8) {
        state = "HALF-OPEN (Canary Testing)";
        stateColor = "text-amber-400 border-amber-500/40 bg-amber-950/30";
        upstreamThreadSaturation = 45;
      }
    }

    return {
      state,
      stateColor,
      upstreamThreadSaturation,
      effectiveResponseTimeMs,
    };
  }, [dependencyLatencyMs, dependencyFailureRate, circuitBreakerEnabled]);

  const architectureTopics = moduleData?.topics || [];

  const currentTopic = architectureTopics[selectedTopic] || architectureTopics[0] || {};
  const CurrentIcon = getLucideIcon(currentTopic?.icon, Workflow);
  const topicNumber = String(selectedTopic + 1).padStart(2, "0");

  const nextTopic = () => {
    setSelectedTopic((prev) => (prev < architectureTopics.length - 1 ? prev + 1 : 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousTopic = () => {
    setSelectedTopic((prev) => (prev > 0 ? prev - 1 : architectureTopics.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 7 Real-World Architecture Incident Failures (Section 113 of Syllabus)
  const architectureGameScenarios = moduleData?.scenarios || [];

  const handleGameAnswer = (scenarioId, optionId) => {
    const scenario = architectureGameScenarios.find((s) => s.id === scenarioId);
    if (!scenario) return;

    const selectedOption = scenario.options.find((o) => o.id === optionId);
    const isCorrect = selectedOption?.isCorrect || false;

    setGameSelection(optionId);
    setGameHistory((prev) => {
      const alreadyAnswered = prev[scenarioId] !== undefined;
      if (!alreadyAnswered && isCorrect) {
        setGameScore((s) => s + 100);
      }
      return { ...prev, [scenarioId]: optionId };
    });
  };

  const nextGameScenario = () => {
    if (gameScenarioIndex < architectureGameScenarios.length - 1) {
      setGameScenarioIndex((prev) => prev + 1);
      setGameSelection(gameHistory[architectureGameScenarios[gameScenarioIndex + 1]?.id] || null);
    }
  };

  const prevGameScenario = () => {
    if (gameScenarioIndex > 0) {
      setGameScenarioIndex((prev) => prev - 1);
      setGameSelection(gameHistory[architectureGameScenarios[gameScenarioIndex - 1]?.id] || null);
    }
  };

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="architecture" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="architecture" error={error} onRetry={reload} />;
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
          currentModuleId="architecture"
        />

        {/* HERO BANNER */}
        <div className="mb-8 overflow-hidden rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white md:p-9 relative">

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between relative z-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF6B2C] mb-3">
                <Building2 size={13} />
                <span>Designing Large-Scale Distributed Cloud Systems</span>
              </div>

              <h1 className="text-2xl font-black tracking-tight text-white md:text-4xl lg:text-5xl">
                Cloud Architecture & System Design
              </h1>

              <p className="mt-3 text-xs md:text-sm leading-relaxed text-neutral-300 max-w-2xl">
                Where all building blocks unite. Transform ambiguous business requirements into resilient engineering architectures: Modular Monoliths vs Microservices, Circuit Breakers, Exponential Backoff with Jitter, Transactional Outbox pattern, Cell-Based isolation, and Multi-Region disaster recovery.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-[#111111] bg-[#111111]/90 p-4 text-center">
                <div className="font-mono text-2xl font-extrabold text-[#FF6B2C]">MIT 6.033</div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mt-0.5">
                  Systems Theory
                </div>
              </div>

              <div className="rounded-xl border border-[#111111] bg-[#111111]/90 p-4 text-center">
                <div className="font-mono text-2xl font-extrabold text-amber-400">12 Topics</div>
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mt-0.5">
                  Architecture Track
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TOPIC SELECTION PILLS */}
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {architectureTopics.map((topic, index) => {
            const Icon = getLucideIcon(topic.icon, Workflow);
            const isSelected = selectedTopic === index;

            return (
              <button
                key={topic.id}
                onClick={() => {
                  setSelectedTopic(index);
                  window.scrollTo({ top: 300, behavior: "smooth" });
                }}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  isSelected
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#E5E5E5] bg-white text-[#555555] hover:border-[#D4D4D8] hover:bg-[#F4F4F5]"
                }`}
              >
                <Icon size={14} className={isSelected ? "text-white" : "text-[#6B6B6B]"} />
                <span>{topic.shortTitle}</span>
              </button>
            );
          })}
        </div>

        {/* MAIN TOPIC CONTENT SECTION */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* LEFT 8 COLS: DEEP DIVE CONTENT */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* TOPIC HEADER CARD */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#FF6B2C]">
                    <CurrentIcon size={22} />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
                      Topic {topicNumber} • {currentTopic.category}
                    </span>
                    <h2 className="text-xl md:text-2xl font-bold text-[#111111]">
                      {currentTopic.title}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={previousTopic}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:border-[#E5E5E5] hover:text-[#FF6B2C] transition"
                    title="Previous Topic"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <span className="font-mono text-xs font-bold text-neutral-400 px-1">
                    {selectedTopic + 1} / {architectureTopics.length}
                  </span>
                  <button
                    onClick={nextTopic}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:border-[#E5E5E5] hover:text-[#FF6B2C] transition"
                    title="Next Topic"
                  >
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* SUMMARY BOX */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4 mb-6 text-xs md:text-sm leading-relaxed text-[#111111] font-medium">
                <span className="font-bold text-[#111111] block mb-1">Architecture Summary:</span>
                {currentTopic.summary}
              </div>

              {/* CORE THEORY PARAGRAPHS */}
              <div className="space-y-4 text-xs md:text-sm leading-relaxed text-[#555555]">
                {currentTopic.theory.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* ARCHITECTURE DIAGRAM / VISUALIZATION CONTAINER */}
              <div className="mt-8 rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                <div className="flex items-center justify-between border-b border-[#111111] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Workflow size={15} className="text-[#FF6B2C]" />
                    <span className="font-mono text-xs font-bold text-neutral-300">
                      System Diagram: {currentTopic.shortTitle}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#111111] border border-[#111111] px-2.5 py-0.5 font-mono text-[10px] text-[#6B6B6B]">
                    Production Architecture
                  </span>
                </div>

                {/* DIAGRAM RENDERER BASED ON TOPIC */}
                {currentTopic.diagramType === "architecture-six-questions" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="text-[#C2410C] font-bold mb-1 text-[11px]">The Six Foundational Architecture Drivers:</div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10px]">
                      <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]">
                        <span className="text-emerald-400 font-bold">1. Functional:</span><br/>What must it do?
                      </div>
                      <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]">
                        <span className="text-amber-400 font-bold">2. Performance:</span><br/>p95 latency & throughput
                      </div>
                      <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]">
                        <span className="text-red-400 font-bold">3. Reliability:</span><br/>Faults, RPO & RTO
                      </div>
                      <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]">
                        <span className="text-neutral-300 font-bold">4. Security:</span><br/>Zero-Trust & KMS
                      </div>
                      <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]">
                        <span className="text-[#FF8A57] font-bold">5. Scalability:</span><br/>10x traffic expansion
                      </div>
                      <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]">
                        <span className="text-[#C2410C] font-bold">6. Economics:</span><br/>FinOps budget limits
                      </div>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "three-tier-vs-modular" && (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                      <div className="rounded-xl border border-[#3F3F46] bg-[#262626] p-3">
                        <div className="text-[#C2410C] font-bold mb-1">Classic 3-Tier Layering</div>
                        <div className="text-neutral-300">Presentation: Web / REST / GraphQL</div>
                        <div className="text-neutral-300">Application: Business Workflows</div>
                        <div className="text-neutral-300">Data: PostgreSQL / Redis</div>
                        <div className="text-neutral-400 text-[10px] mt-1">Clear operational separation per tier.</div>
                      </div>
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3">
                        <div className="text-emerald-400 font-bold mb-1">Modular Monolith</div>
                        <div className="text-neutral-300">[Users] ↔ [Orders] ↔ [Payments]</div>
                        <div className="text-neutral-300">Zero network RPC overhead (in-memory)</div>
                        <div className="text-neutral-400 text-[10px] mt-1">Single atomic database transactions.</div>
                      </div>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "cascading-failure-death-spiral" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="rounded-xl bg-red-950/40 border border-red-500/40 p-3 text-red-200 text-[11px]">
                      <div className="font-bold text-red-300">The Cascading Failure Death Spiral:</div>
                      Downstream Service C stalls (5s latency) → Service B blocks waiting → Service A blocks waiting → All HTTP connection pools saturate → Health checks fail → Global platform crashes!
                    </div>
                    <div className="text-neutral-400 text-[10px] text-center">
                      Mitigation: Strict client timeouts (200ms) + Circuit Breakers + Bulkhead isolated thread pools.
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "backoff-jitter-timeline" && (
                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="rounded-lg bg-[#262626] p-2.5 border border-red-500/40 flex justify-between items-center">
                      <div>
                        <span className="text-red-400 font-bold">Without Jitter (Thundering Herd)</span>
                        <div className="text-neutral-400 text-[10px]">All 10,000 clients retry at exactly +100ms, +200ms, +400ms</div>
                      </div>
                      <span className="text-xs text-red-300 font-bold">System Overload!</span>
                    </div>
                    <div className="rounded-lg bg-[#262626] p-2.5 border border-emerald-500/40 flex justify-between items-center">
                      <div>
                        <span className="text-emerald-400 font-bold">With Full Jitter (Amazon Builders' Library)</span>
                        <div className="text-neutral-400 text-[10px]">Retries scattered uniformly across random intervals (23ms, 89ms, 174ms)</div>
                      </div>
                      <span className="text-xs text-emerald-300 font-bold">Smooth Traffic</span>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "circuit-breaker-state-machine" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                      <div className="rounded-lg bg-emerald-950/40 border border-emerald-500/40 p-2 text-emerald-200">
                        <span className="font-bold">1. CLOSED</span><br/>
                        Requests pass through.<br/>Monitor error rate.
                      </div>
                      <div className="rounded-lg bg-red-950/40 border border-red-500/40 p-2 text-red-200">
                        <span className="font-bold">2. OPEN</span><br/>
                        Fail rate {'>'} 50%.<br/>Fast-fail in 1ms locally!
                      </div>
                      <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-2 text-amber-200">
                        <span className="font-bold">3. HALF-OPEN</span><br/>
                        Probe with 5% traffic.<br/>Reset or re-trip.
                      </div>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "queue-load-leveling-buffer" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="rounded-xl bg-black/60 p-3 border border-[#111111] text-[11px] text-center">
                      <div className="text-[#C2410C] font-bold mb-1">Queue Load Leveling (Shock Absorber):</div>
                      <div className="text-neutral-300">
                        [Elastic Traffic Surge: 500,000 req/s] → [SQS / PubSub Buffer] → [Worker Pool Throttled: 25,000 req/s] → [Database Capacity: 25,000 writes/s]
                      </div>
                      <div className="text-[10px] text-emerald-400 font-bold mt-1">
                        Zero dropped orders. Queue depth swells temporarily during peak and drains smoothly.
                      </div>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "transactional-outbox-flow" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="rounded-xl bg-[#262626] p-3 border border-[#111111] text-[11px]">
                      <div className="text-[#C2410C] font-bold mb-1">Single Local ACID Database Transaction:</div>
                      <div className="text-neutral-300">
                        BEGIN;<br/>
                        &nbsp;&nbsp;INSERT INTO orders (id, total) VALUES (904, ₹1500);<br/>
                        &nbsp;&nbsp;INSERT INTO outbox_events (event_type, payload) VALUES ('OrderCreated', '{`{"orderId":904}`}');<br/>
                        COMMIT;
                      </div>
                    </div>
                    <div className="text-neutral-400 text-[10px] text-center">
                      Change Data Capture (Debezium) reads outbox table and streams to Kafka with at-least-once guarantee. Zero dual-write risk!
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "netflix-data-movement-architecture" && (
                  <div className="space-y-2 font-mono text-[10px]">
                    <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46] flex justify-between items-center">
                      <span className="text-[#C2410C] font-bold">1. Operational Tier:</span>
                      <span className="text-neutral-300">Apache Cassandra (Low-latency Member & Billing state)</span>
                    </div>
                    <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46] flex justify-between items-center">
                      <span className="text-neutral-300 font-bold">2. Data Movement Fleet:</span>
                      <span className="text-neutral-300">Automated CDC into Apache Iceberg table format</span>
                    </div>
                    <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46] flex justify-between items-center">
                      <span className="text-emerald-400 font-bold">3. Analytical Tier:</span>
                      <span className="text-neutral-300">Amazon S3 Lakehouse queried via Spark & Trino</span>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "stateless-multi-az-architecture" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="rounded-xl bg-black/60 p-3 border border-[#111111] text-center text-[11px]">
                      <div className="text-amber-400 font-bold mb-1">Stateless Compute + Externalized State:</div>
                      <div className="text-neutral-300">
                        ALB → [App VM 1 (AZ-A)] [App VM 2 (AZ-B)] [App VM 3 (AZ-C)]
                      </div>
                      <div className="text-neutral-400 text-[10px] mt-1">
                        State externalized to: Redis Cluster (Sessions) + Multi-AZ PostgreSQL (Entities) + S3 (Files)
                      </div>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "multi-region-active-active-conflict" && (
                  <div className="space-y-2 font-mono text-[10px]">
                    <div className="rounded-lg bg-[#262626] p-2.5 border border-[#3F3F46] flex justify-between items-center">
                      <div>
                        <span className="text-[#C2410C] font-bold">Active-Passive (Warm Standby)</span>
                        <div className="text-neutral-400 text-[10px]">US-East primary, US-West standby. RPO: &lt;1 min, RTO: &lt;15 min</div>
                      </div>
                      <span className="text-xs text-neutral-300">Recommended for 95% of apps</span>
                    </div>
                    <div className="rounded-lg bg-[#262626] p-2.5 border border-amber-500/40 flex justify-between items-center">
                      <div>
                        <span className="text-amber-400 font-bold">Active-Active (Dual Region)</span>
                        <div className="text-neutral-400 text-[10px]">Both serve traffic. Requires CRDTs or Last-Writer-Wins conflict resolution</div>
                      </div>
                      <span className="text-xs text-amber-300 font-bold">RTO ≈ 0</span>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "canary-deployment-pipeline" && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="rounded-xl bg-black/60 p-3 border border-emerald-500/40 text-center text-[11px]">
                      <div className="text-emerald-400 font-bold mb-1">Automated Canary Deployment Stages:</div>
                      <div className="text-neutral-300">
                        [1% Traffic] → Metric Gate (5xx &lt; 0.1%) → [10% Traffic] → [50% Traffic] → [100% Traffic]
                      </div>
                      <div className="text-red-400 text-[10px] mt-1">
                        If 5xx errors breach threshold at ANY point: Automated instantaneous rollback in &lt;30 seconds!
                      </div>
                    </div>
                  </div>
                )}

                {currentTopic.diagramType === "globalnow-platform-blueprint" && (
                  <div className="space-y-2 font-mono text-[10px]">
                    <div className="rounded-lg bg-[#262626] p-2 border border-[#111111] flex justify-between items-center">
                      <span className="text-[#C2410C] font-bold">Edge & Routing:</span>
                      <span className="text-neutral-300">Anycast DNS + Cloudflare CDN + Envoy API Gateways</span>
                    </div>
                    <div className="rounded-lg bg-[#262626] p-2 border border-[#3F3F46]/40 flex justify-between items-center">
                      <span className="text-neutral-300 font-bold">Core Domains:</span>
                      <span className="text-neutral-300">Identity, Orders (Bulkhead), Payments (Idempotent), Location (Streaming)</span>
                    </div>
                    <div className="rounded-lg bg-[#262626] p-2 border border-emerald-500/40 flex justify-between items-center">
                      <span className="text-emerald-400 font-bold">Data Tier:</span>
                      <span className="text-neutral-300">Aurora PostgreSQL (Orders) + DynamoDB (Sessions) + S3 (Media)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* ARCHITECTURAL DECISION CALLOUT */}
              <div className="mt-6 rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <Lightbulb size={16} className="text-[#C2410C]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                    Principal Architect Invariant:
                  </span>
                </div>
                <p className="text-xs md:text-sm text-[#555555] leading-relaxed font-medium">
                  {currentTopic.architectDecision}
                </p>
              </div>

              {/* INTERVIEW QUESTIONS ACCORDION */}
              <div className="mt-6 border-t border-[#E5E5E5] pt-6">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-3 flex items-center gap-2">
                  <HelpCircle size={14} className="text-[#C2410C]" />
                  <span>Senior Cloud Systems Architecture Challenge:</span>
                </h3>

                {currentTopic.interviewQuestions.map((qa, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4">
                    <div className="font-bold text-xs md:text-sm text-[#111111] mb-2 flex items-start gap-2">
                      <span className="text-[#C2410C] font-mono font-black">Q:</span>
                      <span>{qa.q}</span>
                    </div>
                    <div className="text-xs md:text-sm leading-relaxed text-[#555555] pl-6 border-l-2 border-[#E5E5E5]">
                      <span className="font-bold text-[#111111] block mb-1">Architectural Answer:</span>
                      {qa.a}
                    </div>
                    <PracticeCTA
                      topic="cloud"
                      role="cloud"
                      question={qa.q}
                      ctaId={`module_q_cloudarchitecture_${idx}`}
                      variant="inline-question"
                      label="Practice this question out loud with AI"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* INTERACTIVE ARCHITECTURE TRADE-OFF ENGINE */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-8">
              <div className="flex items-center gap-3 border-b border-[#E5E5E5] pb-4 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                  <Sliders size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#111111]">
                    Interactive Architecture Trade-Off & ADR Engine
                  </h3>
                  <p className="text-xs text-[#6B6B6B]">
                    Select your architectural style, resilience tier, and peak traffic to calculate blast radius, latency overhead, and generate an ADR.
                  </p>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3 mb-6">
                <div>
                  <label className="block text-xs font-mono font-bold text-[#555555] uppercase tracking-wider mb-2">
                    1. Architecture Style:
                  </label>
                  <select
                    value={archetypeStyle}
                    onChange={(e) => setArchetypeStyle(e.target.value)}
                    className="w-full rounded-xl border border-[#D4D4D8] bg-white p-2.5 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                  >
                    <option value="modular-monolith">Modular Monolith (In-Memory)</option>
                    <option value="three-tier">Classic 3-Tier Layered</option>
                    <option value="microservices">Microservices (DOMA Domains)</option>
                    <option value="cell-based">Cell-Based Bulkhead Architecture</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#555555] uppercase tracking-wider mb-2">
                    2. Resilience Tier:
                  </label>
                  <select
                    value={resilienceTier}
                    onChange={(e) => setResilienceTier(e.target.value)}
                    className="w-full rounded-xl border border-[#D4D4D8] bg-white p-2.5 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                  >
                    <option value="single-az">Single-AZ (Cost Minimalist)</option>
                    <option value="multi-az">Multi-AZ (Standard High Availability)</option>
                    <option value="multi-region-active-passive">Multi-Region (Warm Standby DR)</option>
                    <option value="multi-region-active-active">Multi-Region (Active-Active)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-[#555555] uppercase tracking-wider mb-2">
                    3. Target Peak Traffic:
                  </label>
                  <select
                    value={peakTrafficQps}
                    onChange={(e) => setPeakTrafficQps(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#D4D4D8] bg-white p-2.5 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                  >
                    <option value="5000">5,000 QPS (Emerging Product)</option>
                    <option value="50000">50,000 QPS (Enterprise Scale)</option>
                    <option value="250000">250,000 QPS (Hyper-Growth)</option>
                    <option value="1000000">1,000,000 QPS (Global Peak)</option>
                  </select>
                </div>
              </div>

              {/* TRADE-OFF ENGINE OUTPUT CARD */}
              <div className="rounded-xl border border-[#E5E5E5] bg-gradient-to-br from-[#F4F4F5] via-white to-amber-50/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-[#C2410C]" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                      System Trade-Off Profile:
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#555555]">
                    Est. Cost: {architectureTradeOffs.monthlyCostEstimate}
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-3 mb-4 text-xs font-mono">
                  <div className="rounded-xl bg-white p-3 border border-[#E5E5E5]">
                    <span className="text-neutral-400 block text-[10px]">FAILURE BLAST RADIUS:</span>
                    <span className={`text-lg font-black ${architectureTradeOffs.blastRadiusPct <= 20 ? "text-emerald-700" : "text-amber-700"}`}>
                      {architectureTradeOffs.blastRadiusPct}% of users
                    </span>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">Impact if 1 core service dies</span>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-[#E5E5E5]">
                    <span className="text-neutral-400 block text-[10px]">RPC LATENCY TAX:</span>
                    <span className="text-lg font-black text-[#111111]">
                      +{architectureTradeOffs.rpcOverheadMs} ms
                    </span>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">Serialization & network hops</span>
                  </div>

                  <div className="rounded-xl bg-white p-3 border border-[#E5E5E5]">
                    <span className="text-neutral-400 block text-[10px]">OPERATIONAL COMPLEXITY:</span>
                    <span className={`text-lg font-black ${architectureTradeOffs.complexityScore > 70 ? "text-red-600" : "text-emerald-700"}`}>
                      {architectureTradeOffs.complexityScore} / 100
                    </span>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">DevOps & tracing overhead</span>
                  </div>
                </div>

                <div className="rounded-xl bg-white/95 p-3.5 border border-[#E5E5E5] text-xs text-[#111111] font-mono">
                  <span className="font-bold text-[#111111] block mb-1">Architectural Decision Record (ADR):</span>
                  {architectureTradeOffs.adrSummary}
                </div>
              </div>
            </div>

            {/* LIVE CIRCUIT BREAKER SIMULATOR */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-8">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
                    <Zap size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">
                      Interactive Circuit Breaker Simulator (Resilience Lab)
                    </h3>
                    <p className="text-xs text-[#6B6B6B]">
                      Simulate a failing downstream dependency. Watch the Circuit Breaker trip and save calling thread pools.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setCircuitBreakerEnabled((prev) => !prev)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-mono font-bold transition ${
                    circuitBreakerEnabled
                      ? "bg-emerald-600 text-white"
                      : "bg-[#E5E5E5] text-[#555555]"
                  }`}
                >
                  {circuitBreakerEnabled ? "Circuit Breaker: ON" : "Circuit Breaker: OFF"}
                </button>
              </div>

              {/* SIMULATOR SLIDERS */}
              <div className="grid gap-6 md:grid-cols-2 mb-6">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="font-bold text-[#555555]">Downstream Dependency Latency:</span>
                    <span className={`font-bold ${dependencyLatencyMs > 250 ? "text-red-600" : "text-emerald-600"}`}>
                      {dependencyLatencyMs} ms
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="20"
                    value={dependencyLatencyMs}
                    onChange={(e) => setDependencyLatencyMs(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-400 font-mono mt-0.5">
                    <span>10ms (Healthy)</span>
                    <span>250ms (Slow)</span>
                    <span>1,000ms (Stalled)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="font-bold text-[#555555]">Downstream Error Rate:</span>
                    <span className={`font-bold ${dependencyFailureRate > 10 ? "text-red-600" : "text-emerald-600"}`}>
                      {dependencyFailureRate}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="2"
                    value={dependencyFailureRate}
                    onChange={(e) => setDependencyFailureRate(Number(e.target.value))}
                    className="w-full accent-red-600"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-400 font-mono mt-0.5">
                    <span>0% (Clean)</span>
                    <span>15% (Threshold)</span>
                    <span>50% (Catastrophic)</span>
                  </div>
                </div>
              </div>

              {/* SIMULATOR STATUS READOUT */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className={`rounded-xl border p-4 ${circuitBreakerStatus.stateColor}`}>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider block mb-1 opacity-80">
                    Circuit State:
                  </span>
                  <div className="text-sm font-bold font-mono">
                    {circuitBreakerStatus.state}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
                  <span className="text-[11px] font-mono font-bold text-[#6B6B6B] uppercase tracking-wider block mb-1">
                    Caller Thread Pool Load:
                  </span>
                  <div className={`text-2xl font-black font-mono ${circuitBreakerStatus.upstreamThreadSaturation > 70 ? "text-red-600" : "text-emerald-700"}`}>
                    {circuitBreakerStatus.upstreamThreadSaturation}%
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {circuitBreakerStatus.upstreamThreadSaturation > 70 ? "Thread starvation risk!" : "Threads protected"}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
                  <span className="text-[11px] font-mono font-bold text-[#6B6B6B] uppercase tracking-wider block mb-1">
                    Client Response Time:
                  </span>
                  <div className="text-2xl font-black text-[#111111] font-mono">
                    {circuitBreakerStatus.effectiveResponseTimeMs} ms
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {circuitBreakerStatus.effectiveResponseTimeMs <= 5 ? "Fast failback in 2ms" : "Synchronous wait"}
                  </span>
                </div>
              </div>
            </div>

            {/* ARCHITECTURE GAMEDAY INCIDENT SIMULATOR */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">
                      Architecture GameDay: Production Incident Defense
                    </h3>
                    <p className="text-xs text-[#6B6B6B]">
                      Triage 7 critical architectural disasters from Section 113 of the syllabus. Test your principal architect instincts.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 text-center font-mono text-xs">
                    <span className="text-neutral-400 block text-[9px]">TOTAL SCORE</span>
                    <span className="font-bold text-[#FF6B2C]">{gameScore} pts</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={prevGameScenario}
                      disabled={gameScenarioIndex === 0}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#555555] hover:text-[#111111] disabled:opacity-40"
                    >
                      <ArrowLeft size={14} />
                    </button>
                    <span className="font-mono text-xs font-bold text-[#6B6B6B] px-2">
                      {gameScenarioIndex + 1} / {architectureGameScenarios.length}
                    </span>
                    <button
                      onClick={nextGameScenario}
                      disabled={gameScenarioIndex === architectureGameScenarios.length - 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#555555] hover:text-[#111111] disabled:opacity-40"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* CURRENT SCENARIO CARD */}
              {(() => {
                const scenario = architectureGameScenarios[gameScenarioIndex];
                const answered = gameHistory[scenario.id];

                return (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold text-red-800 uppercase tracking-wider mb-1">
                        <AlertTriangle size={15} />
                        <span>{scenario.title}</span>
                      </div>
                      <p className="text-xs md:text-sm text-[#111111] leading-relaxed font-medium">
                        {scenario.context}
                      </p>
                    </div>

                    <div className="font-bold text-sm text-[#111111]">
                      {scenario.question}
                    </div>

                    {/* OPTIONS */}
                    <div className="space-y-3">
                      {scenario.options.map((option) => {
                        const isSelected = answered === option.id;
                        let btnStyle = "border-[#E5E5E5] bg-white hover:border-[#D4D4D8] hover:bg-[#F4F4F5] text-[#111111]";

                        if (answered) {
                          if (option.isCorrect) {
                            btnStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-400";
                          } else if (isSelected && !option.isCorrect) {
                            btnStyle = "border-red-500 bg-red-50 text-red-950 font-bold ring-2 ring-red-400";
                          } else {
                            btnStyle = "border-[#E5E5E5] bg-[#FAFAFA] text-neutral-400 opacity-60";
                          }
                        }

                        return (
                          <button
                            key={option.id}
                            onClick={() => handleGameAnswer(scenario.id, option.id)}
                            className={`w-full text-left rounded-xl border p-4 text-xs md:text-sm transition-all ${btnStyle}`}
                          >
                            <div className="flex items-start gap-3">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] font-mono text-xs font-bold text-[#555555]">
                                {option.id}
                              </span>
                              <div className="flex-1">
                                <div>{option.text}</div>
                                {answered && (
                                  <div className="mt-2 text-xs font-medium border-t border-[#E5E5E5]/60 pt-2">
                                    <span className={option.isCorrect ? "text-emerald-700 font-bold" : "text-red-700 font-bold"}>
                                      {option.verdict} —{" "}
                                    </span>
                                    <span className="text-[#555555]">{option.explanation}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* RIGHT 4 COLS: SYLLABUS OUTLINE, KEY INVARIANTS, ROADMAP */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* SYLLABUS DIRECTORY CARD */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 mb-4">
                <BookOpen size={16} className="text-[#C2410C]" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Module 6 Topic Index
                </h3>
              </div>

              <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
                {architectureTopics.map((topic, index) => {
                  const isSelected = selectedTopic === index;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => {
                        setSelectedTopic(index);
                        window.scrollTo({ top: 300, behavior: "smooth" });
                      }}
                      className={`w-full text-left rounded-xl px-3 py-2 text-xs font-medium transition flex items-center justify-between ${
                        isSelected
                          ? "bg-[#111111] text-white font-bold"
                          : "text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111]"
                      }`}
                    >
                      <span className="truncate">{topic.shortTitle}</span>
                      <span className="font-mono text-[10px] opacity-70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SYSTEMS ARCHITECTURE INVARIANTS CHEAT SHEET */}
            <div className="rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white">
              <div className="flex items-center gap-2 border-b border-[#111111] pb-3 mb-4">
                <ShieldCheck size={18} className="text-[#FF6B2C]" />
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                  Core Architecture Invariants
                </h3>
              </div>

              <div className="space-y-3 font-mono text-[11px] text-neutral-300">
                <div className="rounded-xl bg-[#111111]/90 p-3 border border-[#111111]">
                  <span className="text-[#C2410C] font-bold block mb-1">Architecture ≠ Diagram</span>
                  Architecture is the management of complexity, failure propagation, scale, and trade-offs.
                </div>

                <div className="rounded-xl bg-[#111111]/90 p-3 border border-[#111111]">
                  <span className="text-[#C2410C] font-bold block mb-1">Jitter Prevents Herd Storms</span>
                  Never retry on fixed intervals. Always add pseudo-random full jitter to desynchronize clients.
                </div>

                <div className="rounded-xl bg-[#111111]/90 p-3 border border-[#111111]">
                  <span className="text-[#C2410C] font-bold block mb-1">Transactional Outbox Invariant</span>
                  Never execute network calls inside database transactions. Write events to an outbox table atomically.
                </div>

                <div className="rounded-xl bg-[#111111]/90 p-3 border border-[#111111]">
                  <span className="text-[#C2410C] font-bold block mb-1">Static Stability</span>
                  Ensure the data plane continues serving existing users even if the control plane goes dark.
                </div>
              </div>
            </div>

            {/* CURRICULUM ROADMAP BADGE */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 text-center">
              <span className="inline-block rounded-full bg-[#F4F4F5] text-[#555555] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                Cloud Architecture Track
              </span>
              <h4 className="text-sm font-bold text-[#111111]">
                Next in the Program:
              </h4>
              <p className="text-xs text-[#6B6B6B] mt-1 mb-4">
                Module 7: Deep AWS Engineering (IAM, VPC, EC2, S3, Aurora, DynamoDB, Lambda, ECS/EKS, SQS/SNS, CloudWatch & KMS).
              </p>
              <button
                onClick={() => navigate("/learning/cloud/aws")}
                className="w-full rounded-xl bg-[#111111] py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
              >
                Launch Module 7: AWS
              </button>
            </div>
          </div>
        </div>
        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_06_DATA} />
      </div>
    </div>
  );
}
