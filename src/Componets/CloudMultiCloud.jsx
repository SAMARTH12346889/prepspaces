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
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_10_DATA = {
  "module": 10,
  "kicker": "Phase 6 Supplement · Module 10",
  "title": "Cross-cloud failover and recovery objectives",
  "liveDemo": {
    "href": "/cloud-content/demos/10-multicloud.html",
    "label": "Live Simulation: 10-multicloud.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Test RPO/RTO and shared dependencies. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud10-architecture.svg",
      "alt": "Primary → data replication → standby; shared identity",
      "width": 1200,
      "height": 660,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Cross-cloud disaster recovery simulator](/cloud-content/demos/10-multicloud.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "DR architecture spans dependencies, not vendor names"
    },
    {
      "type": "p",
      "text": "Multi-cloud can reduce certain concentration risks, but it introduces duplicated tooling, connectivity, identity, data synchronization, cost and operational complexity. Draw the end-to-end dependency graph. Two clouds can still share a DNS provider, identity service, certificate authority, source repository, deployment system, third-party payment API or operator access path. A failure in such a common dependency may eliminate both environments."
    },
    {
      "type": "p",
      "text": "Active-passive keeps a secondary environment ready to take traffic, ranging from backup/restore to pilot light and warm standby. Active-active serves traffic in multiple locations, but write ownership, consistency and conflict resolution become harder. DNS-based traffic steering may be affected by cached records and client behavior; a single DNS change cannot guarantee every client immediately moves."
    },
    {
      "type": "p",
      "text": "RPO and RTO are business objectives. Time since last recoverable data is the observed loss window. Detection, declaration, provisioning/promotion, traffic switching and validation contribute to elapsed recovery. A realistic drill tests authentication, key access, certificates, dependency readiness and routing, not just whether secondary VMs boot."
    },
    {
      "type": "h3",
      "text": "Worked disaster recovery fixture"
    },
    {
      "type": "p",
      "text": "Primary fails at 12:00. Last recoverable data replicated to standby at 11:56, so observed loss window four minutes. Detect and declare in three minutes; switch and verify in seven, modeled recovery time ten minutes. For RPO five minutes and RTO 15 minutes the model passes both. Increase lag to nine and RPO fails. Choose a shared identity failure with common identity enabled: even if compute and database are ready, the modeled secondary cannot be used. Turn off that common dependency in the model: secondary reachable if prepared; this is an assumption, not proof that real clouds are independent."
    },
    {
      "type": "h3",
      "text": "DR exercise and decision record"
    },
    {
      "type": "ul",
      "items": [
        "Choose a failure scope, quantify business RPO/RTO and identify all dependencies.",
        "Record last recoverable timestamp and detection time; fence the old writer before promoting the standby.",
        "Verify authenticated routes, data checksums or representative records, idempotent operations and traffic switch.",
        "Measure the actual recovery time; run failback as a separate controlled operation with reconciliation.",
        "Compare duplicate capacity, storage replication, egress and on-call complexity with the expected benefit."
      ]
    },
    {
      "type": "p",
      "text": "**Interview:** Is backup-and-restore inherently cheaper than warm standby? **Answer:** It commonly needs less always-running infrastructure, but restore time, transfer, retention and labor matter; compare measured trade-offs rather than assuming universal prices."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud10-lab.webp",
      "alt": "Module 10 Multi-Cloud Strategy & Hybrid Architectures: Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 1100,
      "height": 1232,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud10-mobile.webp",
      "alt": "Module 10 Multi-Cloud Strategy & Hybrid Architectures: Actual mobile Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 390,
      "height": 1888,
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
      "label": "Google Cloud disaster recovery planning",
      "href": "https://docs.cloud.google.com/architecture/disaster-recovery"
    },
    {
      "label": "Azure disaster recovery architecture",
      "href": "https://learn.microsoft.com/en-us/azure/architecture/reliability/disaster-recovery"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 10: MULTI-CLOUD ARCHITECTURE                        */
/* Week 20: Designing Systems that Span AWS, Azure, and Google Cloud          */
/* -------------------------------------------------------------------------- */

export default function CloudMultiCloud() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "multicloud");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Tool 1: Multi-Cloud Dependency & Common-Mode Failure Analyzer State
  const [selectedArchPattern, setSelectedArchPattern] = useState("active-passive");
  const [sharedIdp, setSharedIdp] = useState(true);
  const [sharedDns, setSharedDns] = useState(true);
  const [sharedRegistry, setSharedRegistry] = useState(false);
  const [dataSyncStrategy, setDataSyncStrategy] = useState("event-driven");
  const [observabilityStack, setObservabilityStack] = useState("opentelemetry");

  // Tool 2: Cross-Cloud Egress Cost & Failover RPO/RTO Calculator State
  const [crossCloudTransferGb, setCrossCloudTransferGb] = useState(15000); // 15,000 GB = 15 TB
  const [trafficCallPattern, setTrafficCallPattern] = useState("event-driven"); // "sync-api", "event-driven", "batch-nightly"
  const [trafficSteeringMethod, setTrafficSteeringMethod] = useState("dns-steered"); // "dns-steered", "anycast-proxy"
  const [dnsTtlSeconds, setDnsTtlSeconds] = useState(60);
  const [replicationLagSeconds, setReplicationLagSeconds] = useState(15);

  // Tool 3: Multi-Cloud GameDay Simulator State (10 Scenarios from Section 74)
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

  // Tool 1: Calculations for Common-Mode Failure & Dependency Analysis
  const dependencyAnalysis = useMemo(() => {
    let commonModeRisk = 20; // baseline
    let portabilityScore = 75;
    let complexityRating = "Moderate";
    let capClassification = "AP (Available / Partition Tolerant with Eventual Consistency)";
    let criticalWarnings = [];

    if (selectedArchPattern === "active-active") {
      commonModeRisk += 25;
      portabilityScore += 15;
      complexityRating = "Extremely High (Distributed Systems Research)";
      if (dataSyncStrategy === "sync-multimaster") {
        capClassification = "CP attempt (Split-brain hazard during cross-cloud network partitions)";
        criticalWarnings.push(
          "Synchronous multi-master across clouds violates the CAP theorem under network partitions. Latency spikes and split-brain conflicts will occur."
        );
      }
    } else if (selectedArchPattern === "active-passive") {
      complexityRating = "Manageable (Production-Grade)";
      portabilityScore = 80;
    } else if (selectedArchPattern === "best-of-breed") {
      complexityRating = "Moderate (Specialized services)";
      portabilityScore = 45;
      criticalWarnings.push(
        "Best-of-breed introduces deep proprietary service lock-in (e.g., BigQuery, Cosmos DB, DynamoDB), lowering workload portability."
      );
    } else if (selectedArchPattern === "naive-shared") {
      commonModeRisk += 50;
      complexityRating = "High Risk";
      criticalWarnings.push(
        "Single points of failure exist at the management plane. If the shared component dies, all 3 clouds fail simultaneously."
      );
    }

    if (sharedIdp) {
      commonModeRisk += 20;
      criticalWarnings.push(
        "Single IdP dependency: If Okta/Entra suffers a global outage, operators cannot access consoles and workloads cannot refresh cross-cloud tokens."
      );
    }

    if (sharedDns) {
      commonModeRisk += 15;
      criticalWarnings.push(
        "Single DNS provider: If the primary DNS control plane or Anycast edge fails, users cannot reach any of the three cloud endpoints."
      );
    }

    if (sharedRegistry) {
      commonModeRisk += 20;
      criticalWarnings.push(
        "Single container registry: If AWS ECR goes down, Azure AKS and GCP GKE auto-scalers cannot pull container images to handle failover."
      );
    }

    if (observabilityStack === "vendor-siloed") {
      portabilityScore -= 20;
    } else {
      portabilityScore += 10;
    }

    commonModeRisk = Math.min(100, commonModeRisk);
    portabilityScore = Math.min(100, Math.max(10, portabilityScore));

    return {
      commonModeRisk,
      portabilityScore,
      complexityRating,
      capClassification,
      criticalWarnings,
    };
  }, [selectedArchPattern, sharedIdp, sharedDns, sharedRegistry, dataSyncStrategy, observabilityStack]);

  // Tool 2: Cross-Cloud Egress & Failover RPO/RTO Calculations
  const egressCalculations = useMemo(() => {
    // Average internet / inter-cloud egress cost is ~$0.08 to $0.09 per GB
    const ratePerGb = 0.085;
    let monthlyEgressCost = crossCloudTransferGb * ratePerGb;

    if (trafficCallPattern === "sync-api") {
      // Synchronous API calls amplify payload by request/response chatty overhead (approx 2.5x)
      monthlyEgressCost *= 2.5;
    } else if (trafficCallPattern === "batch-nightly") {
      // Compressed columnar formats save ~60% bandwidth
      monthlyEgressCost *= 0.4;
    }

    let calculatedRtoSeconds = 0;
    let rtoDescription = "";

    if (trafficSteeringMethod === "dns-steered") {
      // DNS failover RTO = Health Check detect (30s) + TTL cache duration + resolver cache skew (~30s)
      calculatedRtoSeconds = 30 + dnsTtlSeconds + 30;
      rtoDescription = `DNS convergence (~${calculatedRtoSeconds}s): Subject to recursive resolver TTL caching, client browser DNS cache, and TCP connection persistence.`;
    } else {
      // Anycast Proxy / L7 Edge = sub-second to 5s failover
      calculatedRtoSeconds = 4;
      rtoDescription = "Global Anycast L7 Proxy failover (~4s): Immediate health check reroute. However, the proxy layer itself is a shared cross-cloud dependency.";
    }

    let calculatedRpoSeconds = 0;
    let rpoDescription = "";

    if (trafficCallPattern === "batch-nightly") {
      calculatedRpoSeconds = 86400; // 24 hours
      rpoDescription = "Daily snapshot export: RPO is up to 24 hours of lost transactions in the event of an unrecoverable disaster.";
    } else if (trafficCallPattern === "event-driven") {
      calculatedRpoSeconds = replicationLagSeconds;
      rpoDescription = `Event log stream: RPO bounded by average replication consumer lag (~${replicationLagSeconds} seconds).`;
    } else {
      calculatedRpoSeconds = Math.max(1, Math.round(replicationLagSeconds * 0.4));
      rpoDescription = `Synchronous / semi-sync replication: RPO is ~${calculatedRpoSeconds} seconds, but susceptible to cross-cloud WAN jitter.`;
    }

    return {
      monthlyEgressCost: Math.round(monthlyEgressCost),
      calculatedRtoSeconds,
      rtoDescription,
      calculatedRpoSeconds,
      rpoDescription,
    };
  }, [crossCloudTransferGb, trafficCallPattern, trafficSteeringMethod, dnsTtlSeconds, replicationLagSeconds]);

  // Tool 3: Multi-Cloud GameDay Simulator Scenarios (10 Scenarios from Section 74)
  const gameScenarios = moduleData?.scenarios || [];

  // Tool 4: Mastery Test Questions & Answers (Section 78)
  const masteryQuestions = moduleData?.quiz || [];

  // Syllabus Topics (12 Topics covering Week 20)
  const topics = moduleData?.topics || [];

  const currentTopic = topics[selectedTopic] || topics[0] || {};

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="multicloud" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="multicloud" error={error} onRetry={reload} />;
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
          currentModuleId="multicloud"
        />

        {/* HERO HEADER */}
        <div className="relative mb-10 overflow-hidden rounded-xl border border-[#27272a] bg-[#111111] p-8 md:p-12 text-white">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-4">
              <Globe size={13} />
              <span>Multi-Cloud Engineering</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl lg:text-6xl text-white">
              Multi-Cloud Architecture
            </h1>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-neutral-300">
              Stop thinking in terms of <span className="text-[#C2410C] font-semibold">"Which cloud service should I use?"</span> and start thinking in terms of{" "}
              <span className="text-white font-semibold">"What must remain true even when the underlying cloud provider changes or disappears?"</span> Designing systems that span AWS, Azure, and Google Cloud with Workload Identity Federation, Non-Overlapping CIDRs, Global Traffic Steering, and Disaster Recovery.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-400">
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Level 1 to 4 Multi-Cloud
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> OIDC Workload Federation
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> OpenTelemetry Unified SRE
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Tested Disaster Recovery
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
                Multi-Cloud Syllabus • 12 Topics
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
                Module 10 synthesizes Foundations, VPCs, Compute, Storage, Databases, Architecture, AWS, Azure, and GCP into high-resilience multi-cloud systems.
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
                  Theoretical Foundations & Architectural Rationale
                </h4>
                <p className="text-sm leading-relaxed text-[#555555] bg-[#FAFAFA]/70 p-5 rounded-xl border border-[#E5E5E5]/60">
                  {currentTopic.theory}
                </p>
              </div>

              {/* ARCHITECTURE DIAGRAM */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">
                    Architectural Topologies & System Invariants
                  </h4>
                  <span className="font-mono text-[10px] text-neutral-400">ASCII Architecture Blueprint</span>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#111111] p-5 font-mono text-xs leading-relaxed text-neutral-200">
                  {currentTopic.diagram}
                </pre>
              </div>

              {/* KEY TAKEAWAYS */}
              <div className="mt-6">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400 mb-3">
                  Production Invariants & Core Takeaways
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
                    Production Implementation Blueprint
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
        {/* INTERACTIVE LAB 1: MULTI-CLOUD DEPENDENCY & COMMON-MODE FAILURE ANALYZER    */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Interactive Lab 1
            </span>
            <span className="font-mono text-xs text-neutral-400">Architecture Tradeoff Engine</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Multi-Cloud Dependency & Common-Mode Failure Analyzer
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            Configure your multi-cloud architecture topology and dependency graph. Analyze how shared components (central IdPs, single DNS providers, and container registries) introduce common-mode single points of failure that undermine multi-cloud resilience.
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* CONTROLS (COL-5) */}
            <div className="lg:col-span-5 space-y-5 bg-[#faf8f5] p-6 rounded-xl border border-[#E5E5E5]">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  1. Multi-Cloud Topology Pattern
                </label>
                <div className="space-y-2">
                  {[
                    { id: "active-passive", label: "Active-Passive (Primary AWS, Warm Azure DR, GCP Analytics)" },
                    { id: "active-active", label: "Active-Active Tri-Cloud (AWS + Azure + GCP all serving)" },
                    { id: "best-of-breed", label: "Best-of-Breed / Functional Multi-Cloud" },
                    { id: "naive-shared", label: "Naive Multi-Cloud (Shared single DNS, single IdP, single ECR)" },
                  ].map((pat) => (
                    <button
                      key={pat.id}
                      onClick={() => setSelectedArchPattern(pat.id)}
                      className={`w-full text-left rounded-xl p-3 text-xs font-bold transition flex items-center justify-between ${
                        selectedArchPattern === pat.id
                          ? "bg-[#111111] text-white"
                          : "bg-white text-[#555555] border border-[#E5E5E5] hover:border-[#D4D4D8]"
                      }`}
                    >
                      <span>{pat.label}</span>
                      {selectedArchPattern === pat.id && <Check size={14} className="text-[#C2410C]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  2. Dependency Graph Configuration
                </label>
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <span>Centralized Corporate IdP (Single Okta/Entra)</span>
                    <input
                      type="checkbox"
                      checked={sharedIdp}
                      onChange={(e) => setSharedIdp(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <span>Single Global DNS Provider (Only Route 53 or Cloudflare)</span>
                    <input
                      type="checkbox"
                      checked={sharedDns}
                      onChange={(e) => setSharedDns(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <span>Single Container Registry (Only AWS ECR)</span>
                    <input
                      type="checkbox"
                      checked={sharedRegistry}
                      onChange={(e) => setSharedRegistry(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  3. State Synchronization Method
                </label>
                <select
                  value={dataSyncStrategy}
                  onChange={(e) => setDataSyncStrategy(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E5E5] bg-white p-2.5 text-xs font-semibold text-[#111111]"
                >
                  <option value="event-driven">Event-Driven Asynchronous (Kafka / Pub/Sub CDC Log)</option>
                  <option value="single-master-rep">Single Master Primary with Asynchronous Read Replicas</option>
                  <option value="sync-multimaster">Synchronous Multi-Master across WAN (Split-Brain Hazard)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  4. Observability Integration
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setObservabilityStack("opentelemetry")}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold border transition ${
                      observabilityStack === "opentelemetry"
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#555555] border-[#E5E5E5] hover:border-[#D4D4D8]"
                    }`}
                  >
                    OpenTelemetry (CNCF)
                  </button>
                  <button
                    onClick={() => setObservabilityStack("vendor-siloed")}
                    className={`flex-1 rounded-xl py-2 text-xs font-bold border transition ${
                      observabilityStack === "vendor-siloed"
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#555555] border-[#E5E5E5] hover:border-[#D4D4D8]"
                    }`}
                  >
                    Vendor Siloed
                  </button>
                </div>
              </div>
            </div>

            {/* RESULTS & AUDIT (COL-7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Common-Mode Risk Score</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-4xl font-black ${
                      dependencyAnalysis.commonModeRisk > 60
                        ? "text-rose-400"
                        : dependencyAnalysis.commonModeRisk > 35
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}>
                      {dependencyAnalysis.commonModeRisk}%
                    </span>
                    <span className="text-xs text-neutral-400">
                      {dependencyAnalysis.commonModeRisk > 60 ? "Critical Hazard" : dependencyAnalysis.commonModeRisk > 35 ? "Elevated" : "Resilient"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-neutral-300">
                    Probability that a single external provider or control-plane outage collapses all clouds.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Portability Rating</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-black text-[#C2410C]">
                      {dependencyAnalysis.portabilityScore}%
                    </span>
                    <span className="text-xs text-neutral-400">OCI & Kubernetes</span>
                  </div>
                  <p className="mt-2 text-xs text-neutral-300">
                    Workload exit mobility without architectural re-engineering.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold text-[#555555] uppercase">Operational Complexity</span>
                  <span className="font-mono text-xs font-bold text-[#C2410C]">{dependencyAnalysis.complexityRating}</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold text-[#555555] uppercase">CAP Theorem Status</span>
                  <span className="font-mono text-xs font-bold text-[#111111]">{dependencyAnalysis.capClassification}</span>
                </div>
              </div>

              {/* CRITICAL WARNINGS */}
              <div>
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-3 flex items-center gap-1.5">
                  <AlertTriangle size={15} className="text-amber-500" />
                  <span>Dependency Architecture Audit & Critical Findings</span>
                </h4>
                {dependencyAnalysis.criticalWarnings.length === 0 ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-bold text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>Clean Architecture: All critical dependencies have independent multi-cloud mirrors and fallback paths.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dependencyAnalysis.criticalWarnings.map((warn, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 leading-snug flex items-start gap-2.5"
                      >
                        <ShieldAlert size={16} className="text-amber-600 shrink-0 mt-0.5" />
                        <span>{warn}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 2: CROSS-CLOUD EGRESS & FAILOVER RPO/RTO CALCULATOR         */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Interactive Lab 2
            </span>
            <span className="font-mono text-xs text-neutral-400">FinOps & Resilience Simulator</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Cross-Cloud Egress Cost & Failover RPO/RTO Calculator
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            Simulate the financial and operational impact of moving data between AWS, Azure, and Google Cloud. Compare how DNS TTL caching vs Global Anycast Proxies alters your real-world Recovery Time Objective (RTO) and Recovery Point Objective (RPO).
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* SLIDERS & CONTROLS (COL-6) */}
            <div className="lg:col-span-6 space-y-6 bg-[#faf8f5] p-6 rounded-xl border border-[#E5E5E5]">
              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-2">
                  <span>MONTHLY CROSS-CLOUD DATA TRANSFER:</span>
                  <span className="text-[#C2410C]">{(crossCloudTransferGb / 1000).toFixed(1)} TB ({crossCloudTransferGb.toLocaleString()} GB)</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={crossCloudTransferGb}
                  onChange={(e) => setCrossCloudTransferGb(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
                <div className="flex justify-between text-[10px] font-mono text-neutral-400 mt-1">
                  <span>1 TB / mo</span>
                  <span>50 TB / mo</span>
                  <span>100 TB / mo</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  Traffic Communication Pattern
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "sync-api", label: "Sync REST API (Chatty 2.5x)" },
                    { id: "event-driven", label: "Event Stream (Kafka / Pub/Sub)" },
                    { id: "batch-nightly", label: "Batch Parquet (Compressed 60%)" },
                  ].map((pat) => (
                    <button
                      key={pat.id}
                      onClick={() => setTrafficCallPattern(pat.id)}
                      className={`rounded-xl p-2.5 text-[11px] font-bold border transition text-center ${
                        trafficCallPattern === pat.id
                          ? "bg-[#111111] text-white border-[#111111]"
                          : "bg-white text-[#555555] border-[#E5E5E5] hover:border-[#D4D4D8]"
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  Global Traffic Steering Layer
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setTrafficSteeringMethod("dns-steered")}
                    className={`rounded-xl p-3 text-xs font-bold border transition ${
                      trafficSteeringMethod === "dns-steered"
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#555555] border-[#E5E5E5] hover:border-[#D4D4D8]"
                    }`}
                  >
                    DNS-Based (Route 53 / Traffic Mgr)
                  </button>
                  <button
                    onClick={() => setTrafficSteeringMethod("anycast-proxy")}
                    className={`rounded-xl p-3 text-xs font-bold border transition ${
                      trafficSteeringMethod === "anycast-proxy"
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#555555] border-[#E5E5E5] hover:border-[#D4D4D8]"
                    }`}
                  >
                    Global Anycast Proxy (L7 Edge)
                  </button>
                </div>
              </div>

              {trafficSteeringMethod === "dns-steered" && (
                <div>
                  <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-2">
                    <span>DNS TIME-TO-LIVE (TTL):</span>
                    <span className="text-[#C2410C]">{dnsTtlSeconds} SECONDS</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={300}
                    step={10}
                    value={dnsTtlSeconds}
                    onChange={(e) => setDnsTtlSeconds(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400 mt-1">
                    <span>10s (High DNS QPS Cost)</span>
                    <span>60s (Standard)</span>
                    <span>300s (5 Mins)</span>
                  </div>
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-mono font-bold text-[#555555] mb-2">
                  <span>AVERAGE REPLICATION LAG:</span>
                  <span className="text-[#C2410C]">{replicationLagSeconds} SECONDS</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={120}
                  step={1}
                  value={replicationLagSeconds}
                  onChange={(e) => setReplicationLagSeconds(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
              </div>
            </div>

            {/* LIVE TELEMETRY OUTPUT (COL-6) */}
            <div className="lg:col-span-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Estimated Egress Cost</span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#C2410C]">
                      ${egressCalculations.monthlyEgressCost.toLocaleString()}
                    </span>
                    <span className="text-xs text-neutral-400">/ month</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 block mt-1">
                    ~${(egressCalculations.monthlyEgressCost * 12).toLocaleString()} / year network transfer fee
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Calculated Failover RTO</span>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">
                      {egressCalculations.calculatedRtoSeconds}s
                    </span>
                    <span className="text-xs text-neutral-400">to reroute</span>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400 block mt-1">
                    Recovery Time Objective
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-5 space-y-4">
                <div>
                  <h4 className="font-mono text-xs font-bold text-[#555555] uppercase mb-1">
                    RTO Analysis (Traffic Convergence)
                  </h4>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    {egressCalculations.rtoDescription}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E5E5E5]">
                  <h4 className="font-mono text-xs font-bold text-[#555555] uppercase mb-1">
                    RPO Analysis (Data Loss Window: ~{egressCalculations.calculatedRpoSeconds}s)
                  </h4>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    {egressCalculations.rpoDescription}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                <h4 className="font-mono text-xs font-bold text-[#111111] uppercase flex items-center gap-1.5 mb-2">
                  <Lightbulb size={16} className="text-[#C2410C]" />
                  <span>FinOps & Latency Optimization Rule</span>
                </h4>
                <p className="text-xs text-[#111111] leading-relaxed">
                  Moving data across clouds is 10x more expensive than moving compute. To prevent egress cost explosion, always compress cross-cloud payloads with Snappy/Parquet, maintain localized read replicas, and never perform synchronous cross-cloud joins in critical transactional paths.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 3: MULTI-CLOUD GAMEDAY SIMULATOR (10 SCENARIOS)            */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#27272a] bg-[#111111] p-6 md:p-10 text-white">
          <div className="flex items-center justify-between pb-4 border-b border-[#111111]">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#111111] border border-[#111111] px-2.5 py-1 font-mono text-xs font-bold text-[#C2410C] uppercase">
                  Interactive Lab 3
                </span>
                <span className="font-mono text-xs text-neutral-400">SRE Chaos Drills</span>
              </div>
              <h3 className="text-2xl font-black text-white mt-1">
                Multi-Cloud GameDay Simulator
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                10 Production Failure Scenarios testing common-mode outages, network partitions, and failover runbooks (Section 74).
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs text-neutral-400">Current Score</span>
              <div className="text-2xl font-black text-[#C2410C]">{gameScore} / 10</div>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* SCENARIO SELECTOR (COL-4) */}
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#6B6B6B] block mb-2">
                GameDay Scenarios (A to J)
              </span>
              <div className="space-y-1.5">
                {gameScenarios.map((sc, idx) => (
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
                        {gameScenarios[idx].options[gameHistory[idx]].correct ? "PASS" : "FAIL"}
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
                  Incident {gameScenarioIndex + 1} of 10
                </span>
                <h4 className="text-xl font-black text-white mt-1">
                  {gameScenarios[gameScenarioIndex].title}
                </h4>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed bg-[#111111] p-4 rounded-xl border border-[#111111]">
                  {gameScenarios[gameScenarioIndex].context}
                </p>

                <div className="mt-6 space-y-3">
                  <span className="font-mono text-xs font-bold uppercase text-neutral-400 block">
                    Choose Architectural Response:
                  </span>
                  {gameScenarios[gameScenarioIndex].options.map((opt, optIdx) => (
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
                            {opt.correct ? "CORRECT" : "INCORRECT"}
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
        {/* SECTION 4: WEEK 20 MASTERY TEST & ARCHITECTURAL SELF-ASSESSMENT             */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Mastery Verification
            </span>
            <span className="font-mono text-xs text-neutral-400">Section 78 Questions</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Multi-Cloud Mastery Test: Multi-Cloud Architect Interview Questions
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            12 deep architectural questions designed to verify your understanding of multi-cloud tradeoffs, failure domains, workload identity, CAP theorem constraints, and disaster recovery.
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
              Modules 1 through 10 Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              From Cloud Foundations, VPCs, and Compute to Distributed Storage, Databases, Large-Scale Architecture, Deep AWS, Deep Azure, Deep Google Cloud, and Multi-Cloud Engineering. Next: Zero Trust Cloud Security.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/cloud/security")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
            >
              Next: Module 11 Security →
            </button>
            <button
              onClick={() => navigate("/learning")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-300 hover:text-white hover:bg-[#3F3F46] transition"
            >
              Curriculum Dashboard
            </button>
          </div>
        </div>
        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_10_DATA} />
      </div>
    </div>
  );
}
