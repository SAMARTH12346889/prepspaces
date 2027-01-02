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
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_09_DATA = {
  "module": 9,
  "kicker": "Phase 6 Supplement · Module 09",
  "title": "Google Cloud Compute Engine console workflow",
  "liveDemo": {
    "href": "/cloud-content/demos/09-gcp.html",
    "label": "Live Simulation: 09-gcp.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Review a synthetic Compute Engine plan, simulate creation and cleanup. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud09-architecture.svg",
      "alt": "Project → global VPC → regional subnet → zonal VM",
      "width": 1200,
      "height": 580,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Google Cloud guided console exercise](/cloud-content/demos/09-gcp.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "Google Cloud: global network, regional subnet, zonal VM"
    },
    {
      "type": "p",
      "text": "A Google Cloud project groups resources, IAM policy and service usage and associates with billing when applicable. The VPC network is global; subnets are regional. A Compute Engine VM is zonal, with machine type, boot disk, network interfaces and access configuration. A regional managed instance group (MIG) can place replicas across zones, depending on configuration; a zonal group cannot by itself tolerate a full zone outage."
    },
    {
      "type": "p",
      "text": "Read the [official Compute Engine create/start guide](https://docs.cloud.google.com/compute/docs/instances/create-start-instance), including Machine configuration, OS and storage, Networking, Security and equivalent-code options if offered. Do not enable services or submit a real create action merely to finish the lesson. The original educational workflow intentionally does not copy Google's console interface."
    },
    {
      "type": "h3",
      "text": "Guided console practice — no account required"
    },
    {
      "type": "ol",
      "items": [
        "Choose synthetic project scope and training location; in a real console select the correct project, region and zone.",
        "Choose an illustrative machine type and boot image. These are training sizes, not exact available Google SKUs.",
        "Set a 20 GiB disk. Review the network interface, external IP decision, firewall and workload identity. Keep the training VM private.",
        "Review plan, simulate create and inspect RUNNING in browser memory. The lab cannot provision a real VM. Test unsafe broad administrative access and see the local training guardrail reject it (not a Google policy emulator).",
        "Simulate delete and verify DELETED. Real cleanup includes persistent disks, static IPs, snapshots, load balancers and other dependencies as applicable.",
        "For production, inspect the official [MIG documentation](https://docs.cloud.google.com/compute/docs/instance-groups). Instance templates, autoscaling and autohealing have distinct roles; a load-balancer health check routes traffic while an autohealing check may trigger replacement."
      ]
    },
    {
      "type": "p",
      "text": "**Practice:** Compare AWS's regional VPC/AZ subnet with GCP's global VPC/regional subnet. **Answer:** Their scope models differ, so avoid mapping subnet placement one-to-one. Azure VNet is regional; its subnets are scoped inside that VNet. **Interview:** Will autoscaling repair an unhealthy VM automatically? **Answer:** Autoscaling changes capacity; autohealing/health checks determine repair in their configured context. Validate the actual group behavior."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud09-lab.webp",
      "alt": "Module 09 Google Cloud Platform (GCP) Architecture: Actual desktop Chromium screenshot of the supplied standalone provider guided simulation in REVIEWED state (not a live provider console).",
      "width": 1100,
      "height": 1360,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual desktop Chromium screenshot of the supplied standalone provider guided simulation in REVIEWED state (not a live provider console)."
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
      "label": "Google Cloud Compute Engine instance guide",
      "href": "https://docs.cloud.google.com/compute/docs/instances/create-start-instance"
    },
    {
      "label": "Google Cloud MIGs",
      "href": "https://docs.cloud.google.com/compute/docs/instance-groups"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 9: GOOGLE CLOUD ARCHITECTURE                        */
/* Weeks 17–19: Primitives to Distributed Data Architecture                   */
/* GCP 6 Pillars, Global VPC, Regional Subnets, Workload Identity Fed,       */
/* Compute Engine MIGs, Cloud Storage, Cloud SQL, BigQuery Slots & Cost,      */
/* Pub/Sub Decoupling & Replay, Cloud Run Concurrency, GKE Autopilot,         */
/* Global External Load Balancing, Cloud Monitoring SLOs, Secret Manager,     */
/* 3-Cloud Translation Matrix & Production GlobalCommerce GCP Blueprint       */
/* -------------------------------------------------------------------------- */

export default function CloudGCP() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "gcp");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Tool 1: GCP Service Matcher State
  const [selectedWorkloadCategory, setSelectedWorkloadCategory] = useState("compute");
  const [selectedRequirement, setSelectedRequirement] = useState("container-serverless");

  // Tool 2: BigQuery Slot & Partition Scan Cost Simulator State
  const [tableSizeTb, setTableSizeTb] = useState(50); // 50 TB Table
  const [queryStrategy, setQueryStrategy] = useState("partitioned-clustered"); // "unpartitioned-full", "partitioned-only", "partitioned-clustered"
  const [queriesPerDay, setQueriesPerDay] = useState(120);
  const [pricingModel, setPricingModel] = useState("on-demand"); // "on-demand", "edition-reservation"

  // Tool 3: GCP GameDay Failure Simulator State (8 Scenarios from Sections 59–66)
  const [gameScenarioIndex, setGameScenarioIndex] = useState(0);
  const [gameSelection, setGameSelection] = useState(null);
  const [gameScore, setGameScore] = useState(0);
  const [gameHistory, setGameHistory] = useState({});

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Tool 2: BigQuery Math & Cost Calculations
  const bigqueryCalculations = useMemo(() => {
    let scanFraction = 1.0;
    let strategyNote = "";
    let riskLevel = "safe";

    if (queryStrategy === "unpartitioned-full") {
      scanFraction = 1.0; // Scans 100% of bytes
      strategyNote =
        "DANGER: Full table scan! Every single query reads every byte on disk. Classic BigQuery Cost Explosion failure mode (Section 63).";
      riskLevel = "critical";
    } else if (queryStrategy === "partitioned-only") {
      scanFraction = 0.033; // Scans roughly 1 day out of 30 days = ~3.3%
      strategyNote =
        "Good: Date partitioning prunes 96.7% of table bytes. Query engine reads only the targeted daily partition.";
      riskLevel = "moderate";
    } else if (queryStrategy === "partitioned-clustered") {
      scanFraction = 0.005; // Scans 0.5% due to clustering on customer_id/product_id
      strategyNote =
        "Optimal: Partition pruning + Clustering skips 99.5% of columnar blocks. Sub-second response time and minimal billing footprint.";
      riskLevel = "safe";
    }

    const bytesScannedPerQueryTb = Number((tableSizeTb * scanFraction).toFixed(3));
    const totalDailyScannedTb = Number((bytesScannedPerQueryTb * queriesPerDay).toFixed(2));
    const totalMonthlyScannedTb = Number((totalDailyScannedTb * 30).toFixed(2));

    // Pricing models: On-demand is $6.25 per TB scanned
    let monthlyCostEstimate = 0;
    let costSummary = "";

    if (pricingModel === "on-demand") {
      monthlyCostEstimate = Math.round(totalMonthlyScannedTb * 6.25);
      costSummary = `$6.25 / TB scanned × ${totalMonthlyScannedTb.toLocaleString()} TB = $${monthlyCostEstimate.toLocaleString()}/mo`;
    } else {
      // Standard / Enterprise Slot Reservation (e.g. 100 Baseline Slots ~$2,000/mo flat)
      monthlyCostEstimate = 2000;
      costSummary = "Flat Edition Slot Reservation: Predictable $2,000/mo regardless of query scan volume.";
    }

    return {
      scanFraction,
      strategyNote,
      riskLevel,
      bytesScannedPerQueryTb,
      totalDailyScannedTb,
      totalMonthlyScannedTb,
      monthlyCostEstimate,
      costSummary,
    };
  }, [tableSizeTb, queryStrategy, queriesPerDay, pricingModel]);

  // Decision Tree Matcher Data
  const gcpDecisionOptions = {
    compute: [
      {
        id: "container-serverless",
        title: "Containerized Microservices & Web APIs with Direct VPC Egress",
        service: "Cloud Run (Fully Managed)",
        why: "Runs any Docker container, scales down to zero, supports per-instance concurrency up to 1,000, and uses Direct VPC egress.",
        tradeoff: "Cold start latencies on scale-out; rapid scaling can saturate backend Cloud SQL database connection pools.",
        antiPattern: "Using Serverless VPC Access connectors when Direct VPC egress provides better throughput and lower cost.",
      },
      {
        id: "k8s-managed-enterprise",
        title: "Production Kubernetes Clusters with Automated Node Operations",
        service: "Google Kubernetes Engine (GKE Autopilot)",
        why: "Google-managed node provisioning, security hardening, automated OS upgrades, and Workload Identity Federation.",
        tradeoff: "Opinionated defaults; cannot modify underlying worker node OS kernels or install custom host daemons.",
        antiPattern: "Creating GKE Standard clusters solely to run stateless web APIs without custom host requirements.",
      },
      {
        id: "resilient-vm-fleet",
        title: "Stateful Virtual Machine Fleets, Custom Kernels & Legacy Linux Apps",
        service: "Compute Engine Regional Managed Instance Groups (MIG)",
        why: "Distributes VMs across 3 zones with autohealing, predictive autoscaling, and rolling instance template upgrades.",
        tradeoff: "Requires 50% capacity overprovisioning to maintain full serving throughput after losing an entire zone.",
        antiPattern: "Deploying standalone single-zone Compute Engine VMs for mission-critical production workloads.",
      },
    ],
    storage: [
      {
        id: "object-storage-media",
        title: "Unstructured Media, Data Lake Files & Strong Read-After-Write Consistency",
        service: "Cloud Storage (GCS - Standard / Nearline / Coldline / Archive)",
        why: "Global bucket namespace, immediate strong consistency for object mutations and listings, lifecycle management.",
        tradeoff: "Object storage does not support POSIX file byte append locking.",
        antiPattern: "Treating Cloud Storage replication as a replacement for Object Versioning and Soft Delete against overwrites.",
      },
      {
        id: "transactional-oltp",
        title: "Enterprise Relational Database (PostgreSQL / MySQL ACID Transactions)",
        service: "Cloud SQL (Regional HA with Cross-Region Read Replica)",
        why: "Managed relational database engine with automated synchronous zonal failover and continuous point-in-time recovery (PITR).",
        tradeoff: "Cloud SQL is fundamentally regional; it is NOT an active-active globally distributed multi-master database.",
        antiPattern: "Assuming global VPC networking automatically provides active-active multi-region transactional writes.",
      },
    ],
    analytics: [
      {
        id: "serverless-data-warehouse",
        title: "Massive Petabyte-Scale SQL Analytics, BI & Ad-Hoc Data Exploration",
        service: "BigQuery (Columnar Storage + Slot Query Engine)",
        why: "Decoupled storage and compute, distributed slot allocation, date partitioning, clustering, and BI Engine acceleration.",
        tradeoff: "Not an OLTP database (unsuitable for high-concurrency single-record updates or row-by-row transactions).",
        antiPattern: "Executing 'SELECT * FROM giant_table' without partition filters, triggering massive on-demand scan bills.",
      },
      {
        id: "async-pubsub-decoupling",
        title: "High-Throughput Global Asynchronous Messaging & Stream Decoupling",
        service: "Cloud Pub/Sub (Topics & Subscriptions)",
        why: "Decouples producer/consumer rate and time, built-in message retention up to 31 days with historical replay, DLQ redrive.",
        tradeoff: "At-least-once delivery by default; consumers must implement deduplication and idempotent business logic.",
        antiPattern: "Assuming exactly-once messaging delivery automatically guarantees distributed business transactions.",
      },
    ],
    network: [
      {
        id: "global-http-ingress",
        title: "Global HTTP/HTTPS Anycast Edge Ingress, SSL Termination & Cloud Armor WAF",
        service: "Global External Application Load Balancer",
        why: "Single global Anycast IP address, intelligent backend health selection across regions, and Cloud Armor DDoS mitigation.",
        tradeoff: "Directs HTTP traffic globally; does not resolve backend database replication or transactional failover state.",
        antiPattern: "Relying on client-side DNS round-robin routing instead of Google's global Anycast load balancing frontend.",
      },
      {
        id: "private-outbound-egress",
        title: "Secure Outbound Internet Access for Private Compute Engine / GKE Nodes",
        service: "Cloud NAT (Software-Defined)",
        why: "Software-defined outbound address translation with zero single-point-of-failure VM appliances; denies unsolicited inbound.",
        tradeoff: "Regional resource; requires configuring independent NAT gateways per region.",
        antiPattern: "Assigning public IP addresses directly to private GKE worker nodes or database VMs.",
      },
    ],
    security: [
      {
        id: "workload-identity-fed",
        title: "Zero-Trust Pod & Workload Authentication without Static Secret Keys",
        service: "GKE Workload Identity Federation",
        why: "Binds Kubernetes ServiceAccounts to Google Service Accounts via OIDC; eliminates long-lived JSON private key files.",
        tradeoff: "Requires configuring GKE metadata server on all node pools.",
        antiPattern: "Downloading service account JSON private keys and mounting them into Kubernetes secrets.",
      },
      {
        id: "secret-versioning-rotation",
        title: "Centralized Secret Management with Staged Version Rollouts",
        service: "Secret Manager + Pub/Sub Rotation Notifications",
        why: "Encrypted, auditable versioning (v1, v2) with Pub/Sub event hooks to coordinate gradual consumer migration.",
        tradeoff: "Application code must handle dual-version validation during rotation to prevent downtime.",
        antiPattern: "Blindly using the 'latest' alias in production, causing instant outages if a new version is not backwards-compatible.",
      },
    ],
  };

  // 8 GameDay Failure Scenarios from Sections 59–66 of brief
  const gcpGameDayScenarios = moduleData?.scenarios || [];

  const handleGameAnswer = (option) => {
    setGameSelection(option.id);
    if (!gameHistory[gameScenarioIndex]) {
      if (option.isCorrect) {
        setGameScore((prev) => prev + 10);
      }
      setGameHistory((prev) => ({
        ...prev,
        [gameScenarioIndex]: option.isCorrect ? "correct" : "incorrect",
      }));
    }
  };

  // 12 Rigorous GCP Topics
  const topics = moduleData?.topics || [];

  const currentTopic = topics[selectedTopic] || topics[0] || {};

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="gcp" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="gcp" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#111111] selection:text-white">
      {/* BACKGROUND AMBIENT GLOW */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* TOP HEADER */}
        <ModuleNav
          track="cloud"
          currentModuleId="gcp"
        />

        {/* HERO BANNER */}
        <div className="relative overflow-hidden rounded-xl border border-[#111111] bg-[#111111] p-8 md:p-12 text-white mb-10">
          <div className="relative z-10 max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-3.5 py-1 text-xs font-mono font-bold text-[#C2410C] mb-4">
              <Cloud size={14} />
              <span>Google Cloud Architecture</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl text-white">
              From GCP Primitives to Distributed Data Architecture
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-neutral-300">
              Google Cloud exposes distributed systems in a distinctive, powerful way: Global VPC networks with regional subnets,
              Compute Engine Regional MIGs with 50% overprovisioning, Cloud Run container serverless with concurrency tuning,
              GKE Autopilot managed operations, Pub/Sub large-scale decoupling and historical replay, BigQuery decoupled analytical slots,
              and Global External Application Load Balancing with Anycast IPs.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="rounded-lg bg-white/10 px-3 py-1.5 text-neutral-300">
                Foundations: Global VPC • Regional Subnets • MIGs • GCS • Cloud SQL HA
              </span>
              <span className="rounded-lg bg-white/10 px-3 py-1.5 text-neutral-300">
                Analytics & Scale: BigQuery Slots • Pub/Sub Replay • Cloud Run • GKE Autopilot
              </span>
              <span className="rounded-lg bg-[#111111] text-[#6B6B6B] border border-[#111111] px-3 py-1.5">
                Capstone: GlobalCommerce GCP & 3-Cloud Translation Matrix
              </span>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB 1 & 2: TWO-COLUMN LAB DECK */}
        <div className="grid gap-8 lg:grid-cols-12 mb-12">
          {/* TOOL 1: GCP SERVICE SELECTOR & ARCHITECTURAL MATCHER (COL-7) */}
          <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#C2410C]">
                    <Workflow size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">
                      Interactive GCP Service Selector & Matcher
                    </h3>
                    <p className="text-xs text-[#6B6B6B]">
                      Map workload constraints to exact architectural recommendations (Section 68)
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F4F4F5] px-3 py-1 font-mono text-[10px] font-bold text-[#555555] uppercase">
                  Decision Matrix
                </span>
              </div>

              {/* Workload Category Tabs */}
              <div className="grid grid-cols-5 gap-1.5 mb-6">
                {[
                  { id: "compute", label: "Compute" },
                  { id: "storage", label: "Storage/DB" },
                  { id: "analytics", label: "Data/Msg" },
                  { id: "network", label: "Network" },
                  { id: "security", label: "Security" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedWorkloadCategory(cat.id);
                      setSelectedRequirement(gcpDecisionOptions[cat.id][0].id);
                    }}
                    className={`rounded-xl py-2 px-1 text-center font-mono text-xs font-bold transition ${
                      selectedWorkloadCategory === cat.id
                        ? "bg-[#111111] text-white"
                        : "bg-[#FAFAFA] text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Requirement Selection Radios */}
              <div className="space-y-2.5 mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Select Architectural Requirement:
                </label>
                {gcpDecisionOptions[selectedWorkloadCategory].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedRequirement(opt.id)}
                    className={`w-full text-left rounded-xl border p-3.5 text-xs transition flex items-center justify-between ${
                      selectedRequirement === opt.id
                        ? "border-[#111111] bg-[#F4F4F5] font-bold text-[#111111]"
                        : "border-[#E5E5E5] bg-[#FAFAFA]/50 text-[#555555] hover:border-[#D4D4D8]"
                    }`}
                  >
                    <span>{opt.title}</span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        selectedRequirement === opt.id ? "bg-[#F4F4F5]" : "bg-[#D4D4D8]"
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Active Recommendation Card */}
              {(() => {
                const match = gcpDecisionOptions[selectedWorkloadCategory].find(
                  (o) => o.id === selectedRequirement
                );
                if (!match) return null;
                return (
                  <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                      <span className="font-mono text-[11px] font-bold text-[#6B6B6B] uppercase">
                        Recommended GCP Primitive
                      </span>
                      <span className="rounded-lg bg-[#111111] text-white px-3 py-1 font-mono text-xs font-bold">
                        {match.service}
                      </span>
                    </div>

                    <div className="mt-3.5 space-y-2 text-xs">
                      <div>
                        <span className="font-bold text-[#111111]">Why this service: </span>
                        <span className="text-[#555555]">{match.why}</span>
                      </div>
                      <div>
                        <span className="font-bold text-amber-800">Architectural Trade-Off: </span>
                        <span className="text-[#555555]">{match.tradeoff}</span>
                      </div>
                      <div className="pt-2 border-t border-[#E5E5E5] text-rose-800 font-mono text-[11px]">
                        <strong>Avoid Anti-Pattern: </strong>
                        {match.antiPattern}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* TOOL 2: BIGQUERY SLOT & PARTITION SCAN COST SIMULATOR (COL-5) */}
          <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                    <Sliders size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111111]">
                      BigQuery Slot & Partition Scan Simulator
                    </h3>
                    <p className="text-xs text-[#6B6B6B]">
                      Simulate Bytes Scanned & The BigQuery Cost Explosion (Sections 26–29)
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F4F4F5] px-3 py-1 font-mono text-[10px] font-bold text-[#555555] uppercase">
                  Data Sizer
                </span>
              </div>

              {/* Sliders & Controls */}
              <div className="space-y-4 mb-6">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Total Analytics Table Size:</span>
                    <span className="font-mono text-[#C2410C]">{tableSizeTb} TB</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="200"
                    step="5"
                    value={tableSizeTb}
                    onChange={(e) => setTableSizeTb(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Query Optimization Strategy:</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "unpartitioned-full", label: "Full Scan (0%)" },
                      { id: "partitioned-only", label: "Date Part (96%)" },
                      { id: "partitioned-clustered", label: "Part+Cluster (99.5%)" },
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setQueryStrategy(s.id)}
                        className={`rounded-xl py-2 px-1 text-center text-[11px] font-bold transition ${
                          queryStrategy === s.id
                            ? "border border-[#111111] bg-[#F4F4F5] text-[#111111] font-mono"
                            : "border border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Queries Per Day:</span>
                    <span className="font-mono text-[#555555]">{queriesPerDay.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="10"
                    value={queriesPerDay}
                    onChange={(e) => setQueriesPerDay(Number(e.target.value))}
                    className="w-full accent-stone-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Pricing Model:</span>
                    <span className="font-mono text-[#555555]">{pricingModel}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "on-demand", label: "On-Demand ($6.25/TB)" },
                      { id: "edition-reservation", label: "Edition Slot Reservation" },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPricingModel(m.id)}
                        className={`rounded-xl py-1.5 px-2 text-center text-xs font-bold transition ${
                          pricingModel === m.id
                            ? "bg-[#111111] text-white"
                            : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Real-time Math Output */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-[#E5E5E5]">
                  <span className="text-[#555555]">Bytes Scanned per Query:</span>
                  <span className="font-mono font-bold text-[#111111]">
                    {bigqueryCalculations.bytesScannedPerQueryTb} TB ({(bigqueryCalculations.scanFraction * 100).toFixed(1)}% of table)
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-[#E5E5E5]">
                  <span className="text-[#555555]">Total Monthly Scanned:</span>
                  <span className="font-mono font-bold text-[#111111]">
                    {bigqueryCalculations.totalMonthlyScannedTb.toLocaleString()} TB / mo
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2 border-b border-[#E5E5E5]">
                  <span className="text-[#555555]">Estimated Monthly Billing:</span>
                  <span
                    className={`font-mono font-bold text-sm ${
                      bigqueryCalculations.monthlyCostEstimate > 10000
                        ? "text-rose-600"
                        : "text-emerald-700"
                    }`}
                  >
                    ${bigqueryCalculations.monthlyCostEstimate.toLocaleString()} / mo
                  </span>
                </div>

                <div className="pt-1">
                  <div className="text-[11px] font-bold text-[#6B6B6B] uppercase">Billing Summary:</div>
                  <p className="text-xs text-[#555555] mt-0.5 leading-snug font-mono">
                    {bigqueryCalculations.costSummary}
                  </p>
                </div>
              </div>

              {/* Status Alert Banner */}
              <div
                className={`mt-4 rounded-xl p-3 text-xs leading-relaxed ${
                  bigqueryCalculations.riskLevel === "critical"
                    ? "bg-rose-50 text-rose-800 border border-rose-200 font-bold"
                    : bigqueryCalculations.riskLevel === "moderate"
                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                }`}
              >
                {bigqueryCalculations.strategyNote}
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LAB 3: GCP GAMEDAY FAILURE SIMULATOR (8 SCENARIOS FROM SECTIONS 59–66) */}
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10 mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 font-mono text-[10px] font-bold text-rose-700 uppercase mb-2">
                <AlertTriangle size={12} />
                <span>Sections 59–66 Failure Game</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-[#111111]">
                Google Cloud GameDay: 8 Production Incident Simulations
              </h2>
              <p className="text-xs md:text-sm text-[#6B6B6B] mt-1">
                Test your architectural recovery across VM crashes, zonal outages, Cloud Run DB storms, Pub/Sub redeliveries, BigQuery cost leaks, object overwrites, leaked keys, and regional DR.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-2 text-right">
                <div className="text-[10px] font-mono uppercase text-neutral-400 font-bold">GameDay Score</div>
                <div className="text-lg font-mono font-bold text-[#C2410C]">{gameScore} / 80 Pts</div>
              </div>
            </div>
          </div>

          {/* Scenario Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto py-4">
            {gcpGameDayScenarios.map((sc, idx) => {
              const status = gameHistory[idx];
              return (
                <button
                  key={sc.id}
                  onClick={() => {
                    setGameScenarioIndex(idx);
                    setGameSelection(null);
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs font-bold transition ${
                    gameScenarioIndex === idx
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                  }`}
                >
                  <span>Failure {sc.id}</span>
                  {status === "correct" && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
                  {status === "incorrect" && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                </button>
              );
            })}
          </div>

          {/* Active Scenario Card */}
          {(() => {
            const currentScenario = gcpGameDayScenarios[gameScenarioIndex];

            return (
              <div className="mt-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-6">
                <h3 className="text-base font-bold text-[#111111] mb-2">{currentScenario.title}</h3>
                <p className="text-xs text-[#555555] leading-relaxed mb-4">{currentScenario.context}</p>

                <div className="rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] p-3.5 mb-6 text-xs font-bold text-[#111111]">
                  Question: {currentScenario.question}
                </div>

                <div className="space-y-3">
                  {currentScenario.options.map((opt) => {
                    const isSelected = gameSelection === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleGameAnswer(opt)}
                        className={`w-full text-left rounded-xl border p-4 text-xs transition ${
                          isSelected
                            ? opt.isCorrect
                              ? "border-emerald-500 bg-emerald-50/80 text-emerald-950"
                              : "border-rose-500 bg-rose-50/80 text-rose-950"
                            : "border-[#E5E5E5] bg-white text-[#555555] hover:border-[#6B6B6B]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                              isSelected
                                ? opt.isCorrect
                                  ? "bg-emerald-600 text-white"
                                  : "bg-rose-600 text-white"
                                : "bg-[#F4F4F5] text-[#555555]"
                            }`}
                          >
                            {opt.id}
                          </span>
                          <div className="flex-1">
                            <p className="font-semibold">{opt.text}</p>
                            {isSelected && (
                              <div className="mt-3 pt-3 border-t border-[#E5E5E5]/60">
                                <span
                                  className={`inline-block font-bold text-[11px] uppercase tracking-wider mb-1 ${
                                    opt.isCorrect ? "text-emerald-700" : "text-rose-700"
                                  }`}
                                >
                                  {opt.verdict}
                                </span>
                                <p className="text-xs text-[#555555] leading-relaxed">
                                  {opt.explanation}
                                </p>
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

        {/* CURRICULUM TOPIC EXPLORER (12 TOPICS) */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* SIDEBAR NAVIGATION (COL-4) */}
          <div className="lg:col-span-4 space-y-2">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
                  Module 9 Topic Index
                </span>
                <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#555555]">
                  12 Topics
                </span>
              </div>

              <div className="space-y-1.5 max-h-[720px] overflow-y-auto pr-1">
                {topics.map((t, idx) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTopic(idx)}
                    className={`w-full text-left rounded-xl p-3.5 text-xs transition flex flex-col gap-1 ${
                      selectedTopic === idx
                        ? "bg-[#111111] text-white"
                        : "bg-[#FAFAFA]/80 text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          selectedTopic === idx ? "text-[#C2410C]" : "text-[#C2410C]"
                        }`}
                      >
                        {t.week}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[9px] font-bold ${
                          selectedTopic === idx ? "bg-white/10 text-neutral-300" : "bg-[#E5E5E5] text-[#555555]"
                        }`}
                      >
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
                Modules 1 through 9 master foundational cloud systems across AWS, Azure, and Google Cloud. Next: Design systems spanning all three clouds.
              </p>
              <button
                onClick={() => navigate("/learning/cloud/multicloud")}
                className="w-full rounded-xl bg-[#111111] py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
              >
                Next: Module 10 Multi-Cloud →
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
                  <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                    {currentTopic.title}
                  </h2>
                  <p className="text-xs md:text-sm text-[#6B6B6B] mt-1 font-mono">
                    Focus: {currentTopic.focus}
                  </p>
                </div>
              </div>

              {/* THEORY BODY */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Systems Theory & Architectural Analysis
                </h4>
                <p className="text-sm leading-relaxed text-[#555555] font-normal">
                  {currentTopic.theory}
                </p>
              </div>

              {/* ASCII / TECHNICAL TOPOLOGY DIAGRAM */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Architectural Blueprint & Data Plane Flow
                  </h4>
                  <span className="font-mono text-[10px] text-neutral-400">GCP Topology</span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-[#111111] bg-[#111111] p-5 font-mono text-xs leading-relaxed text-emerald-400">
                  <pre>{currentTopic.diagram}</pre>
                </div>
              </div>

              {/* KEY TAKEAWAYS */}
              <div className="mt-8">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3">
                  Core Invariants & Well-Architected Takeaways
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {currentTopic?.keyTakeaways?.map((point, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#555555] flex items-start gap-2.5"
                    >
                      <CheckCircle2 size={16} className="text-[#C2410C] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CODE / CONFIGURATION EXAMPLE */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Production Implementation Artifact
                  </h4>
                  <button
                    onClick={() => copyCode(currentTopic.codeExample, currentTopic.id)}
                    className="flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-mono text-[#555555] hover:bg-[#FAFAFA] transition"
                  >
                    {copiedCodeId === currentTopic.id ? (
                      <>
                        <Check size={12} className="text-emerald-600" />
                        <span className="text-emerald-600 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy Artifact</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="overflow-x-auto rounded-xl border border-[#111111] bg-[#111111] p-5 font-mono text-xs leading-relaxed text-neutral-200">
                  <pre>{currentTopic.codeExample}</pre>
                </div>
              </div>

              {/* TOPIC NAVIGATION FOOTER */}
              <div className="module-footer-nav mt-10 flex items-center justify-between pt-6 border-t border-[#E5E5E5]">
                <button
                  disabled={selectedTopic === 0}
                  onClick={() => setSelectedTopic((prev) => Math.max(0, prev - 1))}
                  className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] px-4 py-2 text-xs font-bold text-[#555555] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#FAFAFA] transition"
                >
                  <ArrowLeft size={14} />
                  <span>Previous Topic</span>
                </button>
                <span className="font-mono text-xs text-neutral-400 font-bold">
                  {selectedTopic + 1} of {topics.length}
                </span>
                <button
                  disabled={selectedTopic === topics.length - 1}
                  onClick={() => setSelectedTopic((prev) => Math.min(topics.length - 1, prev + 1))}
                  className="flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#262626] transition"
                >
                  <span>Next Topic</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_09_DATA} />
      </div>
    </div>
  );
}
