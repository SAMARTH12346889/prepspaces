import useModuleContent from "../hooks/useModuleContent";
import AccordionPanel from "./AccordionPanel";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Terminal,
  Boxes,
  Layers,
  HardDrive,
  Network,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  Sliders,
  ChevronDown,
  ChevronUp,
  FileCode,
  Lock,
  Activity,
  Tag,
  BookOpen,
  Check,
  Eye,
  Server,
  Database,
  Cpu,
  RefreshCw,
  Zap,
  Globe,
  Radio,
  Flame,
  Cloud,
  GitBranch,
  GitCommit,
  GitPullRequest,
  ShieldAlert,
  Package,
  CheckCircle,
  XCircle,
  ArrowDown,
  ExternalLink,
  FastForward,
  Pause,
  Info,
  Copy,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
  Split,
  Undo2,
  Calendar,
  Gauge,
  Clock,
  TrendingDown,
  TrendingUp,
  FileText,
  UserCheck,
  LifeBuoy,
  ListChecks,
  Filter,
  BarChart3,
  Timer,
  Shield,
  Shuffle,
  AlertOctagon,
  Anchor,
  Minimize2,
  Share2,
  Key,
  Fingerprint,
  FileCheck,
  FileSearch,
  Scan,
  Bug,
  Binary,
  Compass,
  LayoutGrid,
  Workflow,
  FolderTree,
  DollarSign,
  Users,
  Trophy,
  Award,
  Milestone,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { DevOpsPhase7Supplement } from "./DevOpsPhase7Widgets";

const PHASE7_DEVOPS_MOD_12_DATA = {
  "module": 12,
  "kicker": "Phase 7 Supplement · Module 12",
  "title": "Production incident triage and rollback runbook",
  "liveDemo": {
    "href": "/devops-content/demos/12-capstone.html",
    "label": "Live Simulation: 12-capstone.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Triage synthetic rollout, dependency, and disk incidents using evidence, mitigation and verification. This supplement extends the existing course; it does not replace its theory, quizzes or existing exercises."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops12-architecture.svg",
      "alt": "Production incident triage and rollback runbook: original illustrative diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching visual; not vendor artwork, measured production data or an actual console."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Incident command game day](/devops-content/demos/12-capstone.html). Synthetic data only; no system, cluster or cloud resource changes."
    },
    {
      "type": "p",
      "text": "**Download:** [Local DevOps engineering labs and instructions](/devops-content/fixtures/devops-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "End-to-end production incident game day"
    },
    {
      "type": "p",
      "text": "Treat this capstone as a controlled exercise, not permission to fault a production service. A reliable service needs versioned source, repeatable builds, safe delivery, verified artifacts, a monitored runtime, incident ownership and recovery objectives. Tie these together with explicit evidence. Consider the small notes API: source commit -> CI tests -> artifact digest -> reviewed release -> healthy deployment -> observable response, with stable fallback. Real databases or queues would add persistence and recovery requirements."
    },
    {
      "type": "p",
      "text": "A good incident response separates detection, declaration, technical evidence, mitigation, verification and learning. Assign commander/technical owner/communications roles where appropriate. State impact in terms of failed operations, time windows and denominators. Keep evidence and changes observable; avoid blame and avoid leaking user information in incident records."
    },
    {
      "type": "h3",
      "text": "Three synthetic scenarios"
    },
    {
      "type": "p",
      "text": "**Canary regression.** Alert: 5xx errors rose immediately after v2 exposure. Inspect: stable error 0.1%, v2 8%, readiness green, no database saturation in fixture. Hypothesis: candidate regression despite readiness. Approved mitigation: roll back candidate traffic; verify candidate share zero and stable errors back to baseline."
    },
    {
      "type": "p",
      "text": "**Dependency saturation.** Alert: latency and timeouts rose without deploy. Inspect: saturated dependency, retry amplification, healthy app pods. Mitigate by reducing admission/attempt budget and following dependency-owner runbook. Verify attempts/queue age drop and accepted requests recover."
    },
    {
      "type": "p",
      "text": "**Disk exhaustion.** Alert: write errors, filesystem full, earlier restart didn't change capacity. Inspect actual file/disk evidence before approved cleanup or capacity recovery. Verify free headroom and successful writes. A blind restart is the negative path in each scenario."
    },
    {
      "type": "p",
      "text": "Open the incident lab. Attempt mitigation without inspection: refused. Inspect, choose the evidence-supported mitigation, verify recovery. Do not label a modeled response as measured production recovery. Reset and repeat all three fixtures."
    },
    {
      "type": "h3",
      "text": "Local production-like practice"
    },
    {
      "type": "p",
      "text": "Run the downloaded CI script and real local Python app. Start v2 with synthetic failures, query health, notes and metrics. Compare with v1; stop the failing local process, restart healthy fixture and verify readiness/notes. No actual data persistence or network load generation. Optionally use the isolated local Docker/kind/Terraform labs if installed. Fill the supplied incident record with timestamps, evidence, mitigation, verification and follow-up. Do not use real user data."
    },
    {
      "type": "h3",
      "text": "Evaluation rubric"
    },
    {
      "type": "ul",
      "items": [
        "20% evidence and correct hypothesis; 20% bounded mitigation; 20% verification including unaffected path; 20% reproducible tests and immutable artifact reasoning; 20% incident communication/follow-up and safe scope.",
        "Explain why a healthy readiness endpoint can miss a functional failure; why rollback may not restore data; and why actual RTO/RPO require measured recovery and recoverable data evidence."
      ]
    },
    {
      "type": "h3",
      "text": "Demo screenshots"
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops12-lab.webp",
      "alt": "Incident command exercise with evidence and verification controls",
      "width": 1100,
      "height": 1088,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Incident command exercise with evidence and verification controls. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops12-mobile.webp",
      "alt": "Incident command exercise with evidence and verification controls at mobile width",
      "width": 390,
      "height": 1809,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Incident command exercise with evidence and verification controls at mobile width. Captured from the supplied interactive training model; not production telemetry."
    }
  ],
  "downloads": [
    {
      "href": "/devops-content/fixtures/devops-learner-lab.zip",
      "label": "devops-learner-lab.zip"
    },
    {
      "href": "/devops-content/qa/engine-test-results.txt",
      "label": "qa/engine-test-results.txt"
    },
    {
      "href": "/devops-content/qa/browser-results.json",
      "label": "qa/browser-results.json"
    },
    {
      "href": "/devops-content/qa/git-local-results.txt",
      "label": "qa/git-local-results.txt"
    },
    {
      "href": "/devops-content/qa/linux-local-results.txt",
      "label": "qa/linux-local-results.txt"
    },
    {
      "href": "/devops-content/qa/local-ci-results.txt",
      "label": "qa/local-ci-results.txt"
    },
    {
      "href": "/devops-content/qa/python-service-results.txt",
      "label": "qa/python-service-results.txt"
    },
    {
      "href": "/devops-content/qa/static-validation.json",
      "label": "qa/static-validation.json"
    }
  ],
  "downloadNote": "Interactive lab runs purely in your browser using deterministic local fixtures (no real shell, host filesystem, container runtime, cluster, cloud credentials, or backend execution). Simulated outputs are educational models — not production telemetry or security certifications.",
  "qa": [],
  "references": [
    {
      "label": "Google SRE Workbook: Incident Response",
      "href": "https://sre.google/workbook/incident-response/"
    }
  ]
};

export default function DevOpsCapstone() {
  const { data: moduleData, loading, error, reload } = useModuleContent("devops", "capstone");
  const navigate = useNavigate();

  // Navigation & UI State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'architecture-lab' | 'gitops-lab' | 'incident-lab' | 'dr-drill' | 'rubric-audit' | 'synthesis' | 'mastery'
  const [openMasteryIndex, setOpenMasteryIndex] = useState(null);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  const handleCopyCode = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // =========================================================================
  // SIMULATOR 1: LIVE CAPSTONE TOPOLOGY & TELEMETRY SIMULATOR
  // Shows real-time flow: Ingress -> API -> Worker -> DB -> Observability
  // =========================================================================
  const [systemLoadRps, setSystemLoadRps] = useState(450);
  const [dbHealth, setDbHealth] = useState("healthy"); // 'healthy' | 'lagging' | 'exhausted'
  const [activeReplicas, setActiveReplicas] = useState(4);
  const [workerQueueDepth, setWorkerQueueDepth] = useState(12);

  const topologyTelemetry = useMemo(() => {
    const errorRate = dbHealth === "exhausted" ? 14.8 : dbHealth === "lagging" ? 2.1 : 0.04;
    const p95Latency = dbHealth === "exhausted" ? 1850 : dbHealth === "lagging" ? 420 : 48;
    const cpuUtil = Math.min(95, Math.round((systemLoadRps / (activeReplicas * 120)) * 100));

    return {
      errorRate,
      p95Latency,
      cpuUtil,
      sloStatus: errorRate < 0.1 && p95Latency < 500 ? "COMPLIANT (99.9% SLO)" : "AT RISK (BURN RATE ALERT)",
      sloColor: errorRate < 0.1 && p95Latency < 500 ? "text-emerald-700 bg-emerald-50 border-emerald-300" : "text-rose-700 bg-rose-50 border-rose-300 animate-pulse",
    };
  }, [systemLoadRps, dbHealth, activeReplicas]);

  // =========================================================================
  // SIMULATOR 2: ARGO ROLLOUTS CANARY RELEASE & AUTOMATED ROLLBACK
  // =========================================================================
  const [canaryStep, setCanaryStep] = useState(0); // 0: Idle/v1, 1: 10% Canary, 2: 25%, 3: 50%, 4: 100% Promoted, -1: Rolled Back
  const [injectFaultyCanary, setInjectFaultyCanary] = useState(false);
  const [canaryLogs, setCanaryLogs] = useState([]);

  const handleStartCanary = () => {
    setCanaryStep(1);
    setCanaryLogs([
      { step: "Canary 10%", text: "Routing 10% traffic to notes-api:v2.1.0 (sha256:4f8e...). 90% on v2.0.0.", type: "info" },
    ]);

    setTimeout(() => {
      if (injectFaultyCanary) {
        setCanaryStep(-1);
        setCanaryLogs((prev) => [
          { step: "Analysis Failed", text: "Prometheus metric 'http_errors_5xx_total' spiked to 8.4% (Threshold: <1%). Aborting rollout!", type: "error" },
          { step: "Automated Rollback", text: "Argo Rollouts reverted traffic 100% to stable revision v2.0.0 in 2.4s. 0 user downtime.", type: "success" },
          ...prev,
        ]);
        return;
      }

      setCanaryStep(2);
      setCanaryLogs((prev) => [
        { step: "Canary 25%", text: "Analysis passed (p95: 42ms, 5xx: 0.01%). Expanding traffic to 25%.", type: "info" },
        ...prev,
      ]);

      setTimeout(() => {
        setCanaryStep(3);
        setCanaryLogs((prev) => [
          { step: "Canary 50%", text: "Analysis passed. Expanding traffic to 50%. Soaking for 30s.", type: "info" },
          ...prev,
        ]);

        setTimeout(() => {
          setCanaryStep(4);
          setCanaryLogs((prev) => [
            { step: "Promoted 100%", text: "Promotion complete! notes-api:v2.1.0 is now 100% active. Old ReplicaSet scaled to 0.", type: "success" },
            ...prev,
          ]);
        }, 800);
      }, 800);
    }, 800);
  };

  const handleResetCanary = () => {
    setCanaryStep(0);
    setCanaryLogs([]);
  };

  // =========================================================================
  // SIMULATOR 3: 5-STAGE CRITICAL INCIDENT & POSTMORTEM GENERATOR
  // =========================================================================
  const [incidentStage, setIncidentStage] = useState(0); // 0: Normal, 1: Detection, 2: Triage, 3: Mitigation, 4: Resolution, 5: Postmortem
  const [incidentAction, setIncidentAction] = useState("");

  const handleAdvanceIncident = (nextStage, actionTaken) => {
    setIncidentStage(nextStage);
    setIncidentAction(actionTaken);
  };

  // =========================================================================
  // 20-POINT CAPSTONE READINESS CHECKLIST (SECTION 12)
  // =========================================================================
  const [readinessChecks, setReadinessChecks] = useState({
    tfReviewedPlan: false,
    threeWorkloads: false,
    probesAndLimits: false,
    hpaTested: false,
    ciGatesEnforced: false,
    imageDigestRefs: false,
    argoCdSync: false,
    rollbackTested: false,
    metricsLogsTraces: false,
    slosDefined: false,
    alertsRunbooks: false,
    postmortemDrill: false,
    leastPrivilegeIam: false,
    supplyChainVerified: false,
    drRestoreTested: false,
    rtoRpoDocumented: false,
    architectureDocs: false,
    versionControlled: false,
    costAwareness: false,
    reproduciblePath: false,
  });

  const readinessScore = Object.values(readinessChecks).filter(Boolean).length;

  const toggleReadinessCheck = (key) => {
    setReadinessChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // =========================================================================
  // THEORY CURRICULUM TOPICS (8 DEEP-DIVE SECTIONS)
  // =========================================================================
  const theoryTopics = [
    {
      id: "capstone-architecture",
      title: "1. The Capstone End-to-End Architecture",
      subtitle: "Connecting code, infrastructure, delivery, observability, and operations",
      icon: Layers,
      tag: "Enterprise Blueprint",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            The Capstone Project synthesizes all skills from Courses 1 & 2 into an enterprise-grade application platform.
            The objective is not merely deploying a container, but operating a complete distributed system with
            production security, high availability, GitOps automation, and disaster recovery.
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#C2410C] font-bold mb-4">
              Unified Production Architecture Flow
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-[#C2410C] font-bold block mb-1">1. Developer Ingress</span>
                Feature branches $\to$ Pull Requests $\to$ CI Security Gates (Bandit, pip-audit, Trivy, Cosign).
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-[#C2410C] font-bold block mb-1">2. GitOps Delivery</span>
                Argo CD tracking Git configuration repo $\to$ Kustomize overlays $\to$ Argo Rollouts canary.
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-emerald-400 font-bold block mb-1">3. Kubernetes Engine</span>
                Notes API Deployment, Notes Worker (asynchronous jobs), and Scheduled CronJob with HPA v2.
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111]/60 border border-[#3F3F46]">
                <span className="text-neutral-300 font-bold block mb-1">4. SRE & Observability</span>
                Prometheus metrics, OpenTelemetry traces, Grafana dashboards, and Alertmanager SLO alerts.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">Stateful Core</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Managed PostgreSQL Storage</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Persistent source of truth. Provisioned via Terraform with automated snapshots, private subnet groups,
                least-privilege database roles, and connection pool bounds.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-emerald-600 uppercase">Operational Hygiene</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">SRE Operating Model</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Explicit SLIs/SLOs (99.9% availability, p95 &lt; 500ms), multi-window burn-rate alerts,
                actionable on-call runbooks, and tested disaster recovery (RTO: 1h, RPO: 15m).
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "repo-structure",
      title: "2. Monorepo Structure & Terraform Modularization",
      subtitle: "Organizing code, infrastructure as code, GitOps overlays, and runbooks",
      icon: FolderTree,
      tag: "Codebase Design",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            A production platform requires a clean, navigable directory hierarchy separating application code,
            infrastructure as code modules, GitOps deployment overlays, and operational runbooks.
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
              <div className="flex items-center gap-2">
                <FolderTree size={14} className="text-[#C2410C]" />
                <span>sre-devops-capstone/ • Production Directory Layout</span>
              </div>
            </div>
            <pre className="mt-4 font-mono text-xs text-neutral-200 leading-relaxed overflow-x-auto">
{`sre-devops-capstone/
├── apps/
│   ├── notes-api/            # Stateless REST API (Flask/FastAPI)
│   │   ├── Dockerfile
│   │   └── requirements.txt
│   └── notes-worker/         # Asynchronous background job consumer
├── infra/terraform/
│   ├── modules/
│   │   ├── network/          # VPC, subnets, NAT gateways, security groups
│   │   ├── kubernetes/       # EKS cluster, node groups, OIDC provider
│   │   └── database/         # RDS PostgreSQL, subnet group, backup policy
│   └── environments/
│       ├── staging/
│       └── production/
├── deploy/
│   └── apps/
│       ├── notes-api/
│       │   ├── base/         # Shared deployment, service, PDB, HPA
│       │   └── overlays/     # Staging & production Kustomize overlays
│       ├── notes-worker/
│       └── scheduled-jobs/   # Database maintenance CronJob
├── observability/
│   ├── prometheus-rules/     # Multi-window burn-rate alert rules
│   └── grafana-dashboards/   # Service RED metrics & Pod utilization
└── docs/
    ├── architecture.md
    ├── runbook.md
    └── disaster-recovery.md`}
            </pre>
          </div>
        </div>
      ),
    },
    {
      id: "three-workloads",
      title: "3. The Three Workload Patterns: API, Worker & CronJob",
      subtitle: "Designing stateless request handlers, asynchronous queues, and scheduled tasks",
      icon: Boxes,
      tag: "Workload Orchestration",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            A complete platform does not consist solely of web servers. The capstone implements three distinctly
            configured workload patterns, each with tailored scaling, shutdown, and fault tolerance policies:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">Workload 1: Web API</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Stateless HTTP Service</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Kubernetes Deployment + Service. HorizontalPodAutoscaler scaling on CPU/request rate.
                Readiness/liveness probes, <code className="font-mono text-[#111111]">preStop</code> sleep 5s hook,
                and connection draining.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#111111] uppercase">Workload 2: Worker</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Asynchronous Queue Processor</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Independent deployment processing expensive tasks (exports, previews).
                Bounded concurrency, idempotent task execution, and graceful SIGTERM handling to prevent dropped in-flight jobs.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">Workload 3: CronJob</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Scheduled Maintenance</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Kubernetes CronJob executing nightly reconciliation, stale token pruning, and partition cleanup.
                Configured with <code className="font-mono text-[#111111]">concurrencyPolicy: Forbid</code>.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "gitops-canary",
      title: "4. GitOps Delivery & Argo Rollouts Canary Releases",
      subtitle: "Automated zero-downtime progressive delivery with real-time metric analysis",
      icon: GitPullRequest,
      tag: "Progressive Delivery",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Moving beyond simple rolling updates, the capstone demonstrates <strong>Canary Releases with Argo Rollouts</strong>.
            New container revisions are routed to a fraction of users while Prometheus metrics are continuously analyzed.
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
              <div className="flex items-center gap-2">
                <FileCode size={14} className="text-[#C2410C]" />
                <span>rollout.yaml • Argo Rollouts Canary Definition with Prometheus Analysis</span>
              </div>
            </div>
            <pre className="mt-4 font-mono text-xs text-neutral-200 leading-relaxed overflow-x-auto">
{`apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: notes-api
spec:
  replicas: 8
  strategy:
    canary:
      analysis:
        templates:
        - templateName: success-rate-check
        args:
        - name: service-name
          value: notes-api
      steps:
      - setWeight: 10
      - pause: { duration: 5m }
      - setWeight: 25
      - pause: { duration: 10m }
      - setWeight: 50
      - pause: { duration: 15m }`}
            </pre>
          </div>
        </div>
      ),
    },
    {
      id: "observability-sre",
      title: "5. Observability Pipeline: Metrics, Logs & Distributed Tracing",
      subtitle: "Correlating symptoms to exact database transactions with OpenTelemetry",
      icon: Activity,
      tag: "Unified Telemetry",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Observability is the nervous system of the platform. The capstone instruments both the API and worker
            with the <strong>Three Pillars of Observability</strong> connected via the <strong>OpenTelemetry Collector</strong>:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">Metrics (Prometheus)</span>
              <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                RED metrics (Rate, Errors, Duration). Informs HPA autoscaling and multi-window burn-rate alerting.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <span className="font-mono text-xs font-bold text-[#111111] uppercase">Logs (Structured JSON)</span>
              <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                Stdout JSON streams with trace-id correlation. Shipped to Loki/CloudWatch for contextual error diagnosis.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">Traces (OpenTelemetry)</span>
              <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                Distributed trace spans following requests across Ingress $\to$ Notes API $\to$ PostgreSQL query spans.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "devsecops-supply-chain",
      title: "6. DevSecOps & Cryptographic Supply-Chain Verification",
      subtitle: "Enforcing zero unverified artifacts from Git commit to Kubernetes admission",
      icon: ShieldCheck,
      tag: "Supply-Chain Defense",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Security controls protect the delivery chain from end to end:
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white space-y-3 text-xs font-mono">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#111111] border border-[#111111]">
              <span className="px-2 py-0.5 rounded bg-[#111111] text-white font-bold shrink-0">Gate 1</span>
              <span><strong>Pre-Commit & PR:</strong> Gitleaks secret push-protection + Bandit SAST + pip-audit SCA.</span>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#111111] border border-[#111111]">
              <span className="px-2 py-0.5 rounded bg-[#111111] text-white font-bold shrink-0">Gate 2</span>
              <span><strong>BuildKit Hardening:</strong> Secret mounts in RAM + non-root UID 10001 container base.</span>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-[#111111] border border-[#111111]">
              <span className="px-2 py-0.5 rounded bg-[#111111] text-white font-bold shrink-0">Gate 3</span>
              <span><strong>Artifact Attestation:</strong> Trivy image scan (0 Critical/High CVEs) + Syft SPDX SBOM generation.</span>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300">
              <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold shrink-0">Gate 4</span>
              <span><strong>Admission Control:</strong> Cosign keyless OIDC signature verification via Kyverno admission controller.</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "incident-dr",
      title: "7. Incident Management & Disaster Recovery (RTO/RPO)",
      subtitle: "Responding to production outages, executing rollbacks, and proving restore SLAs",
      icon: Flame,
      tag: "Disaster Recovery",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            A platform is only as resilient as its tested recovery procedures. The capstone requires:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">Incident Lifecycle</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Blameless Postmortem Practice</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Triage driven by Incident Commander, Operations Lead, and Communications Lead. Documented postmortem
                with 5-Whys root-cause analysis, contributing factors, and prioritized P0/P1 remediation tickets.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-emerald-600 uppercase">Disaster Recovery (DR)</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Tested Restore Drill</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Target RTO: <strong>1 Hour</strong> • Target RPO: <strong>15 Minutes</strong>.
                Periodic automated restoration drill restoring encrypted PostgreSQL WAL snapshots into an isolated environment.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "rubric-standards",
      title: "8. Capstone Evaluation Rubric & University Standards",
      subtitle: "The 100% assessment criteria across all 7 operational domains",
      icon: Award,
      tag: "Academic Standards",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Evaluation is based on verified operational evidence rather than static configuration files:
          </p>

          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-neutral-400">
                  <th className="pb-2">Evaluation Domain</th>
                  <th className="pb-2">Weight</th>
                  <th className="pb-2">Required Proof of Competence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5] text-[#111111]">
                <tr>
                  <td className="py-2.5 font-bold">1. Terraform & Infrastructure Lifecycle</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">15%</td>
                  <td className="py-2.5">Modularized IaC, remote state locking, reviewed plan/apply.</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">2. Kubernetes Workloads & Autoscaling</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">15%</td>
                  <td className="py-2.5">API, worker, and CronJob; HPA v2 tested under load.</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">3. CI/CD, GitOps & Delivery Strategy</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">15%</td>
                  <td className="py-2.5">Argo CD sync loop, immutable digest references, canary/rollback.</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">4. Observability & SLOs</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">15%</td>
                  <td className="py-2.5">Prometheus RED metrics, OpenTelemetry traces, burn-rate alerts.</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">5. Security & Supply-Chain Integrity</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">15%</td>
                  <td className="py-2.5">SAST, SCA, BuildKit, Trivy CVE gate, Syft SBOM, Cosign signature.</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">6. Reliability & Disaster Recovery</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">15%</td>
                  <td className="py-2.5">Tested DB restore against RTO/RPO, simulated incident & postmortem.</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">7. Documentation & Reproducibility</td>
                  <td className="py-2.5 text-[#C2410C] font-bold">10%</td>
                  <td className="py-2.5">Living runbooks, architecture diagrams, cost teardown scripts.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
  ];

  // =========================================================================
  // 16 CAPSTONE DEFENSE MASTERY QUESTIONS
  // =========================================================================
  const masteryQuestions = moduleData?.quiz || [];

    if (loading) {
    return <ModuleLoadingSkeleton track="devops" currentModuleId="capstone" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="devops" currentModuleId="capstone" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#111111] selection:text-white">
      {/* BACKGROUND AMBIENT GLOW */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* TOP NAVIGATION & MODULE SWITCHER */}
        <ModuleNav
          track="devops"
          currentModuleId="capstone"
        />

        {/* HERO SECTION */}
        <div className="mt-8 rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-mono font-bold text-[#555555] mb-4">
                <Award size={14} />
                <span>Capstone Project • Production Engineering Defense</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#111111] leading-tight">
                Module 13 — Final SRE & DevOps Project
              </h1>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#555555]">
                The comprehensive capstone integrating Linux, Git, Docker, Kubernetes, Terraform, CI/CD, GitOps,
                Observability, SRE, DevSecOps, Production Resilience, and Platform Engineering into a unified,
                production-grade application platform with live chaos testing and disaster recovery.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 text-center shrink-0">
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-[#111111]">7-Day</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Roadmap</span>
              </div>
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-[#C2410C]">20-Pt</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Readiness Audit</span>
              </div>
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-[#111111]">100%</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Rubric Score</span>
              </div>
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-emerald-600">16</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Defense Qs</span>
              </div>
            </div>
          </div>
        </div>

        {/* PRIMARY MODULE NAVIGATION TABS */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-3">
          {[
            { id: "theory", label: "Capstone Blueprint", icon: BookOpen },
            { id: "architecture-lab", label: "Lab 1: Live Topology Simulator", icon: Network },
            { id: "gitops-lab", label: "Lab 2: Canary & Rollback", icon: GitPullRequest },
            { id: "incident-lab", label: "Lab 3: Incident & Postmortem", icon: Flame },
            { id: "rubric-audit", label: "20-Point Readiness Audit", icon: CheckCircle2 },
            { id: "synthesis", label: "Course 1 & 2 Synthesis Matrix", icon: Milestone },
            { id: "mastery", label: "16 Capstone Defense Qs", icon: HelpCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  isActive
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] hover:bg-[#F4F4F5] border border-[#E5E5E5]/60"
                }`}
              >
                <Icon size={14} className={isActive ? "text-[#C2410C]" : "text-neutral-400"} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* TAB 1: CURRICULUM THEORY & BLUEPRINT                                */}
        {/* =================================================================== */}
        {activeTab === "theory" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
            {/* LEFT SIDEBAR: TOPIC LIST */}
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-400 px-2 block mb-3">
                Capstone Syllabus
              </span>
              {theoryTopics.map((topic, idx) => {
                const Icon = topic.icon;
                const isSelected = selectedTopic === idx;
                return (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopic(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3.5 ${
                      isSelected
                        ? "border-[#111111] bg-white ring-1 ring-[#111111]/15"
                        : "border-[#E5E5E5]/70 bg-white/70 hover:bg-white hover:border-[#D4D4D8]"
                    }`}
                  >
                    <div
                      className={`p-2.5 rounded-xl shrink-0 ${
                        isSelected ? "bg-[#111111] text-white" : "bg-[#F4F4F5] text-[#555555]"
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-[#C2410C] block">
                        {topic.tag}
                      </span>
                      <h3 className="font-bold text-[#111111] text-xs sm:text-sm mt-0.5 leading-snug">
                        {topic.title}
                      </h3>
                      <p className="text-[11px] text-[#6B6B6B] mt-1 line-clamp-1">
                        {topic.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* RIGHT MAIN PANEL: SELECTED TOPIC CONTENT */}
            <div className="lg:col-span-8">
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-4 mb-6">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                      {theoryTopics[selectedTopic].tag}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-[#111111] mt-1">
                      {theoryTopics[selectedTopic].title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#6B6B6B] mt-1">
                      {theoryTopics[selectedTopic].subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={selectedTopic === 0}
                      onClick={() => setSelectedTopic(selectedTopic - 1)}
                      className="p-2 rounded-xl border border-[#E5E5E5] text-[#555555] hover:bg-[#FAFAFA] disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      disabled={selectedTopic === theoryTopics.length - 1}
                      onClick={() => setSelectedTopic(selectedTopic + 1)}
                      className="p-2 rounded-xl border border-[#E5E5E5] text-[#555555] hover:bg-[#FAFAFA] disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                {theoryTopics[selectedTopic].content}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: LAB 1 - LIVE TOPOLOGY & TELEMETRY SIMULATOR                 */}
        {/* =================================================================== */}
        {activeTab === "architecture-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive Capstone Lab 1
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Live Microservices Topology & Telemetry Engine
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Inspect real-time telemetry across the deployed capstone platform. Simulate traffic surges and
                database latency to observe how the autoscaler, circuit breaker, and SLO alerting interact dynamically.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* CONTROLS */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
                <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                  <Sliders size={16} className="text-[#C2410C]" />
                  <span>Platform Operating Conditions</span>
                </h3>

                <div>
                  <div className="flex justify-between text-xs font-mono font-bold mb-1.5">
                    <span className="text-[#555555]">Incoming Traffic Load:</span>
                    <span className="text-[#C2410C]">{systemLoadRps} RPS</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="1500"
                    step="50"
                    value={systemLoadRps}
                    onChange={(e) => setSystemLoadRps(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono font-bold mb-1.5">
                    <span className="text-[#555555]">Active API Pod Replicas:</span>
                    <span className="text-emerald-600">{activeReplicas} Pods (HPA 2-10)</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    value={activeReplicas}
                    onChange={(e) => setActiveReplicas(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <span className="text-xs font-mono font-bold text-[#555555] block mb-1.5">
                    PostgreSQL Health State:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "healthy", label: "Healthy (5ms)" },
                      { id: "lagging", label: "Lagging (420ms)" },
                      { id: "exhausted", label: "Pool Max (Crash)" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setDbHealth(st.id)}
                        className={`p-2 rounded-xl border text-center text-xs font-bold transition ${
                          dbHealth === st.id
                            ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                            : "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`p-4 rounded-xl border text-xs leading-relaxed ${topologyTelemetry.sloColor}`}>
                  <strong className="block font-bold text-sm mb-1">
                    SLO Target: {topologyTelemetry.sloStatus}
                  </strong>
                  Availability SLI: <strong>{(100 - topologyTelemetry.errorRate).toFixed(2)}%</strong> • Latency p95: <strong>{topologyTelemetry.p95Latency} ms</strong>.
                </div>
              </div>

              {/* TOPOLOGY VISUALIZER */}
              <div className="lg:col-span-7 rounded-xl border border-[#111111] bg-[#111111] p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <span>Active Kubernetes Cluster Map</span>
                    <span className="text-emerald-400">Namespace: notes-prod</span>
                  </div>

                  <div className="mt-6 space-y-3 font-mono text-xs">
                    {/* INGRESS */}
                    <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Globe size={16} className="text-neutral-300" />
                        <span>Ingress / ALB Gateway</span>
                      </div>
                      <span className="text-neutral-400">{systemLoadRps} req/s</span>
                    </div>

                    {/* API PODS */}
                    <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Server size={16} className="text-emerald-400" />
                        <span>Notes API Deployment ({activeReplicas} Replicas)</span>
                      </div>
                      <span className="text-emerald-400">CPU: {topologyTelemetry.cpuUtil}%</span>
                    </div>

                    {/* WORKER */}
                    <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Boxes size={16} className="text-[#FF8A57]" />
                        <span>Notes Worker (2 Replicas)</span>
                      </div>
                      <span className="text-[#FF8A57]">Queue Depth: {workerQueueDepth} jobs</span>
                    </div>

                    {/* POSTGRESQL */}
                    <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      dbHealth === "exhausted"
                        ? "bg-rose-950/60 border-rose-800 text-rose-300"
                        : "bg-[#111111] border-[#111111] text-neutral-200"
                    }`}>
                      <div className="flex items-center gap-2">
                        <Database size={16} className={dbHealth === "exhausted" ? "text-rose-400" : "text-[#C2410C]"} />
                        <span>RDS PostgreSQL Standard (Multi-AZ)</span>
                      </div>
                      <span className="font-bold">{dbHealth.toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#111111] text-xs font-mono text-[#6B6B6B] flex justify-between">
                  <span>Collector: OpenTelemetry agent-v0.98</span>
                  <span>Prometheus: Scraping every 15s</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: LAB 2 - ARGO ROLLOUTS CANARY RELEASE & ROLLBACK              */}
        {/* =================================================================== */}
        {activeTab === "gitops-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive Capstone Lab 2
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Argo Rollouts Progressive Delivery & Automated Rollback
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Release a new version of <code>notes-api</code> using canary routing. Test automated metric analysis
                and witness how Argo Rollouts aborts and reverts a faulty release in under 3 seconds without human intervention.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* CONTROLS */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
                <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                  <Sliders size={16} className="text-[#C2410C]" />
                  <span>Canary Deployment Controls</span>
                </h3>

                <div
                  onClick={() => setInjectFaultyCanary(!injectFaultyCanary)}
                  className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between ${
                    injectFaultyCanary ? "border-rose-500 bg-rose-50/70" : "border-[#E5E5E5] bg-[#FAFAFA]"
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-[#111111] block">Deploy Faulty Release (HTTP 500 Spike)</span>
                    <span className="text-[11px] text-[#6B6B6B]">Triggers automated rollback analysis</span>
                  </div>
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center ${injectFaultyCanary ? "bg-rose-600 text-white" : "border border-[#D4D4D8]"}`}>
                    {injectFaultyCanary && <Check size={14} />}
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    disabled={canaryStep > 0 && canaryStep < 4}
                    onClick={handleStartCanary}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#111111] p-3 text-xs font-bold text-white hover:bg-[#27272A] disabled:opacity-50 transition"
                  >
                    <Play size={14} />
                    <span>{canaryStep > 0 && canaryStep < 4 ? "Canary in Progress..." : "Deploy notes-api:v2.1.0"}</span>
                  </button>
                  <button
                    onClick={handleResetCanary}
                    className="p-3 rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5] transition"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>

                {/* VISUAL STEPS */}
                <div className="pt-4 border-t border-[#E5E5E5] space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span>Progressive Canary Traffic:</span>
                    <strong className="text-[#C2410C]">
                      {canaryStep === 0 && "0% (Stable v2.0.0)"}
                      {canaryStep === 1 && "10% Canary Weight"}
                      {canaryStep === 2 && "25% Canary Weight"}
                      {canaryStep === 3 && "50% Canary Weight"}
                      {canaryStep === 4 && "100% Promoted"}
                      {canaryStep === -1 && "ROLLED BACK TO v2.0.0"}
                    </strong>
                  </div>
                  <div className="w-full bg-[#E5E5E5] h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        canaryStep === -1 ? "bg-rose-600 w-full" : "bg-emerald-600"
                      }`}
                      style={{
                        width: canaryStep === -1 ? "100%" : canaryStep === 4 ? "100%" : canaryStep === 3 ? "50%" : canaryStep === 2 ? "25%" : canaryStep === 1 ? "10%" : "0%",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* LOGS & STATUS */}
              <div className="lg:col-span-7 rounded-xl border border-[#111111] bg-[#111111] p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <span>Argo Rollouts Controller Stream</span>
                    <span className="text-[#C2410C]">Rollout/notes-api</span>
                  </div>

                  <div className="mt-4 space-y-2 max-h-72 overflow-y-auto font-mono text-xs pr-1">
                    {canaryLogs.length === 0 ? (
                      <div className="text-[#6B6B6B] text-center py-10">
                        Rollout idle. Click "Deploy notes-api:v2.1.0" to initiate progressive canary.
                      </div>
                    ) : (
                      canaryLogs.map((log, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border ${
                            log.type === "error"
                              ? "bg-rose-950/60 border-rose-800 text-rose-300"
                              : log.type === "success"
                              ? "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                              : "bg-[#111111] border-[#111111] text-neutral-300"
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold mb-1 text-[11px]">
                            <span>{log.step}</span>
                          </div>
                          <p className="text-[11px] text-neutral-300">{log.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#111111] text-xs font-mono text-[#6B6B6B] flex justify-between">
                  <span>Strategy: Canary with Prometheus Metric Analysis</span>
                  <span>Health: {canaryStep === -1 ? "ABORTED & REVERTED" : "HEALTHY"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: LAB 3 - INCIDENT DRILL & POSTMORTEM GENERATOR                */}
        {/* =================================================================== */}
        {activeTab === "incident-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive Capstone Lab 3
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Full-Scale Incident Response & Blameless Postmortem Drill
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Walk through a realistic high-severity production outage: database connection pool saturation
                causing API latency spikes and error budget burn. Triage, mitigate, and generate an auditable postmortem.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* STAGES */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-4">
                <h3 className="font-bold text-[#111111] text-sm">Incident Command Timeline</h3>

                <div className="space-y-2 text-xs font-mono">
                  {[
                    { s: 0, title: "1. Baseline (Normal Traffic)", desc: "p95: 45ms, 0 errors, full budget" },
                    { s: 1, title: "2. Detection (Burn Alert)", desc: "Multi-window burn rate = 14.4x! PagerDuty fires." },
                    { s: 2, title: "3. Triage (Roles Assigned)", desc: "IC appointed; Ops Lead inspects DB pool." },
                    { s: 3, title: "4. Mitigation (Rollback & Pool Drain)", desc: "Canary aborted, connection pool expanded." },
                    { s: 4, title: "5. Resolution & Recovery", desc: "p95 recovers to 46ms, errors drop to 0." },
                    { s: 5, title: "6. Blameless Postmortem", desc: "5-Whys analyzed, action items assigned." },
                  ].map((st) => (
                    <button
                      key={st.s}
                      onClick={() => setIncidentStage(st.s)}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        incidentStage === st.s
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                          : "border-[#E5E5E5] bg-[#FAFAFA]/60 text-[#555555] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <span className="block font-bold">{st.title}</span>
                      <span className="text-[10px] text-[#6B6B6B]">{st.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* INCIDENT DETAILS & POSTMORTEM */}
              <div className="lg:col-span-7 rounded-xl border border-[#111111] bg-[#111111] p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <span>Incident Stage: {incidentStage + 1} / 6</span>
                    <span className="text-[#C2410C]">Severity: SEV-1 (Production Outage)</span>
                  </div>

                  {incidentStage === 0 && (
                    <div className="py-8 text-center text-xs font-mono text-neutral-400 space-y-2">
                      <p>System operating normally under 99.9% availability SLO.</p>
                      <button
                        onClick={() => setIncidentStage(1)}
                        className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
                      >
                        Trigger Production Outage Scenario
                      </button>
                    </div>
                  )}

                  {incidentStage === 1 && (
                    <div className="py-4 space-y-3 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300">
                        <strong className="block mb-1">🚨 PagerDuty High-Priority Incident #48291</strong>
                        Alert: MultiWindowMultiBurnRateAlert firing on notes-api. 2% error budget consumed in 1 hour.
                      </div>
                      <p className="text-neutral-300">
                        Symptoms: API latency p95 surged from 45ms to 1,950ms. HTTP 504 Gateway Timeouts at Ingress.
                      </p>
                      <button
                        onClick={() => setIncidentStage(2)}
                        className="px-4 py-2 rounded-xl bg-[#111111] text-white font-bold"
                      >
                        Appoint Incident Commander & Start Triage →
                      </button>
                    </div>
                  )}

                  {incidentStage === 2 && (
                    <div className="py-4 space-y-3 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-[#111111] border border-[#111111]">
                        <strong className="text-[#C2410C] block mb-1">Triage Findings (Incident Commander):</strong>
                        OpenTelemetry traces show 98% of duration spent inside <code className="text-neutral-200">pg_connect()</code> waiting for available connection pool slots.
                      </div>
                      <button
                        onClick={() => setIncidentStage(3)}
                        className="px-4 py-2 rounded-xl bg-[#111111] text-white font-bold"
                      >
                        Execute Immediate Mitigation →
                      </button>
                    </div>
                  )}

                  {incidentStage === 3 && (
                    <div className="py-4 space-y-3 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300">
                        <strong className="block mb-1">Mitigation Executed:</strong>
                        1. Halted faulty canary rollout v2.1.0.<br />
                        2. Enabled PgBouncer connection pooler.<br />
                        3. Scaled backend API pods down to 4 to release leaked connections.
                      </div>
                      <button
                        onClick={() => setIncidentStage(4)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Verify System Recovery →
                      </button>
                    </div>
                  )}

                  {incidentStage === 4 && (
                    <div className="py-4 space-y-3 text-xs font-mono">
                      <p className="text-emerald-400 font-bold">System Fully Recovered (0 Errors, p95: 46ms).</p>
                      <button
                        onClick={() => setIncidentStage(5)}
                        className="px-4 py-2 rounded-xl bg-[#111111] text-white font-bold"
                      >
                        Generate Blameless Postmortem Report →
                      </button>
                    </div>
                  )}

                  {incidentStage === 5 && (
                    <div className="py-2 space-y-3 text-xs font-mono">
                      <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111] space-y-2 text-neutral-300">
                        <strong className="text-white block font-bold">Blameless Postmortem • Incident #48291</strong>
                        <p><strong>Root Cause:</strong> Unclosed SQLAlchemy cursor in new note export feature exhausted PostgreSQL connections.</p>
                        <p><strong>Contributing Factor:</strong> Missing statement_timeout and lack of connection pool limits per pod.</p>
                        <p><strong>Action Items:</strong></p>
                        <ul className="list-disc pl-4 space-y-0.5 text-neutral-400">
                          <li>[P0] Add connection pool sizing formula to HPA admission webhook (Owner: SRE).</li>
                          <li>[P1] Deploy PgBouncer in front of RDS PostgreSQL (Owner: Platform).</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#111111] text-xs font-mono text-[#6B6B6B] flex justify-between">
                  <span>Google SRE Incident Lifecycle Standard</span>
                  <span>Status: {incidentStage === 5 ? "RESOLVED & POSTMORTEM FILED" : "ACTIVE EXERCISE"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: 20-POINT CAPSTONE READINESS AUDIT CHECKLIST                 */}
        {/* =================================================================== */}
        {activeTab === "rubric-audit" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                    Section 12 Readiness Standard
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                    20-Point Final Capstone Readiness Checklist
                  </h2>
                  <p className="text-sm text-[#555555] mt-2 max-w-2xl leading-relaxed">
                    Verify all 20 non-negotiable operational requirements before defending your capstone project.
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-3 bg-[#FAFAFA] border border-[#E5E5E5] px-4 py-3 rounded-xl">
                  <Trophy size={20} className="text-[#C2410C]" />
                  <div>
                    <span className="block text-xs font-mono font-bold text-[#111111]">
                      Readiness Score: {readinessScore} / 20
                    </span>
                    <span className="text-[10px] font-mono text-[#6B6B6B]">
                      {readinessScore === 20 ? "100% Certified Defense-Ready" : "Pending Verifications"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { id: "tfReviewedPlan", label: "1. Terraform Modularized with Reviewed Plan/Apply", desc: "No state files in Git; remote state locking enabled." },
                { id: "threeWorkloads", label: "2. Three Separate Workloads: API, Worker & CronJob", desc: "Distinct scaling, lifecycle, and concurrency policies." },
                { id: "probesAndLimits", label: "3. Probes, Resources & Graceful Draining", desc: "Readiness/liveness probes and preStop sleep 5s." },
                { id: "hpaTested", label: "4. HPA v2 Autoscaling Tested Under Load", desc: "Demonstrated horizontal pod autoscaling within safe limits." },
                { id: "ciGatesEnforced", label: "5. Automated Pull Request Security Gates", desc: "SAST Bandit, pip-audit SCA, and unit tests block invalid PRs." },
                { id: "imageDigestRefs", label: "6. Immutable Digest References (@sha256:...)", desc: "Zero deployments using mutable tags like :latest." },
                { id: "argoCdSync", label: "7. Argo CD Declarative GitOps Sync Loop", desc: "Cluster reconciled directly from Git configuration repo." },
                { id: "rollbackTested", label: "8. Tested Canary & Automated Rollback", desc: "Rollouts automated abort verified during failure drill." },
                { id: "metricsLogsTraces", label: "9. Unified Prometheus, Logs & OpenTelemetry", desc: "Distributed trace spans linking API down to database." },
                { id: "slosDefined", label: "10. Documented SLIs/SLOs (99.9% Availability)", desc: "Measurable latency p95 and error budget burn calculation." },
                { id: "alertsRunbooks", label: "11. Actionable Multi-Window Alerts with Runbooks", desc: "Every PagerDuty alert links directly to a living runbook." },
                { id: "postmortemDrill", label: "12. Incident Management & Blameless Postmortem", desc: "Documented triage exercise with root-cause analysis." },
                { id: "leastPrivilegeIam", label: "13. Least-Privilege IAM & OIDC Federation", desc: "Zero permanent cloud root keys; short-lived OIDC." },
                { id: "supplyChainVerified", label: "14. Syft SBOM & Sigstore Cosign Signature", desc: "Admission controllers reject unsigned container images." },
                { id: "drRestoreTested", label: "15. Tested Database Restore Drill", desc: "Snapshot restoration verified in isolated environment." },
                { id: "rtoRpoDocumented", label: "16. Explicit Documented RTO & RPO", desc: "RTO: 1 hour, RPO: 15 minutes proven by drill records." },
                { id: "architectureDocs", label: "17. Architecture & System Flow Diagrams", desc: "Documented component relationships and dependencies." },
                { id: "versionControlled", label: "18. 100% Version-Controlled Configuration", desc: "Zero manual kubectl or cloud console modifications." },
                { id: "costAwareness", label: "19. Documented Cloud Cost & Teardown Scripts", desc: "Automated scripts to tear down resources cleanly." },
                { id: "reproduciblePath", label: "20. Reproducible by an Independent Reviewer", desc: "Step-by-step instructions allow a peer to deploy." },
              ].map((item) => {
                const isChecked = readinessChecks[item.id];
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleReadinessCheck(item.id)}
                    className={`cursor-pointer rounded-xl border p-4 transition flex items-start gap-3.5 ${
                      isChecked
                        ? "border-emerald-500 bg-emerald-50/60"
                        : "border-[#E5E5E5] bg-white hover:border-[#D4D4D8]"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md shrink-0 flex items-center justify-center transition mt-0.5 ${
                        isChecked ? "bg-emerald-600 text-white" : "border border-[#D4D4D8] bg-[#FAFAFA]"
                      }`}
                    >
                      {isChecked && <Check size={14} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#111111] text-xs sm:text-sm leading-snug">
                        {item.label}
                      </h4>
                      <p className="text-[11px] text-[#6B6B6B] mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 6: COURSE 1 & 2 SYNTHESIS MATRIX                                */}
        {/* =================================================================== */}
        {activeTab === "synthesis" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Curriculum Integration Blueprint
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                How Course 1 (Cloud) & Course 2 (DevOps) Fit Together
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Course 1 establishes the distributed architectural foundation; Course 2 provides the automation,
                security, reliability, and platform engineering needed to operate it as a resilient system.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#E5E5E5] text-neutral-400">
                    <th className="pb-3">Domain</th>
                    <th className="pb-3 text-[#C2410C]">Course 1: Cloud Computing (Architecture)</th>
                    <th className="pb-3 text-[#111111]">Course 2: DevOps + SRE (Operation)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] text-[#111111]">
                  <tr>
                    <td className="py-3 font-bold">Compute & Containers</td>
                    <td className="py-3">EC2, VMs, ECS, Serverless Lambda architectures.</td>
                    <td className="py-3">Docker multi-stage, Kubernetes Pod Security, HPA v2.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold">Networking</td>
                    <td className="py-3">VPCs, Subnets, Route Tables, Transit Gateways.</td>
                    <td className="py-3">Kubernetes NetworkPolicies, Ingress, DNS, Envoy mesh.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold">Databases & Storage</td>
                    <td className="py-3">RDS, DynamoDB, Spanner, S3 bucket storage.</td>
                    <td className="py-3">Expand/Contract migrations, WAL backups, RTO/RPO drills.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold">Infrastructure as Code</td>
                    <td className="py-3">CloudFormation & Terraform core concepts.</td>
                    <td className="py-3">Modularized Terraform, remote locking, CI plan/apply.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold">Delivery & Releases</td>
                    <td className="py-3">Basic deployment models (Rolling vs Recreate).</td>
                    <td className="py-3">GitHub Actions CI, Argo CD GitOps, Argo Rollouts canary.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold">Observability & SRE</td>
                    <td className="py-3">CloudWatch metrics and alarm concepts.</td>
                    <td className="py-3">Prometheus RED, OTel distributed traces, SLI/SLO burn.</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-bold">Security & Identity</td>
                    <td className="py-3">IAM policies, KMS encryption, Zero Trust concepts.</td>
                    <td className="py-3">OIDC federated CI, Trivy, Syft SBOM, Cosign signing.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 7: 16 CAPSTONE DEFENSE MASTERY QUESTIONS                        */}
        {/* =================================================================== */}
        {activeTab === "mastery" && (
          <div className="mt-8 space-y-6 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Production Certification
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Capstone Defense Mastery Assessment
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Defend your architectural and operational choices across Terraform, Kubernetes, GitOps,
                Observability, SRE, DevSecOps, and Disaster Recovery.
              </p>
            </div>

            <div className="space-y-4">
              {masteryQuestions.map((mq, qIdx) => {
                const isOpen = openMasteryIndex === qIdx;
                return (
                  <div
                    key={qIdx}
                    className="rounded-xl border border-[#E5E5E5] bg-white p-5 transition"
                  >
                    <div
                      onClick={() => setOpenMasteryIndex(isOpen ? null : qIdx)}
                      className="cursor-pointer flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-bold text-[#C2410C] bg-[#F4F4F5] px-2.5 py-1 rounded-lg border border-[#E5E5E5] shrink-0">
                          Q{qIdx + 1}
                        </span>
                        <h4 className="font-bold text-[#111111] text-sm sm:text-base leading-snug">
                          {mq.q}
                        </h4>
                      </div>
                      <div className="text-neutral-400 hover:text-[#555555] shrink-0">
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                    </div>

                    <AccordionPanel isOpen={Boolean(isOpen)}>
                      <div className="mt-5 pt-4 border-t border-[#E5E5E5] space-y-4">
                        <div className="space-y-2">
                          {mq.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`p-3 rounded-xl border text-xs sm:text-sm font-mono flex items-start gap-3 ${
                                oIdx === mq.c
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-bold"
                                  : "bg-[#FAFAFA]/70 border-[#E5E5E5] text-[#555555]"
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-xs ${
                                  oIdx === mq.c
                                    ? "bg-emerald-600 text-white font-bold"
                                    : "bg-[#E5E5E5] text-[#555555]"
                                }`}
                              >
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span>{opt}</span>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-xs text-[#111111] leading-relaxed font-sans">
                          <strong className="text-[#111111] font-bold block mb-1">
                            Architectural Rationale:
                          </strong>
                          {mq.a}
                        </div>
                      </div>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BOTTOM CURRICULUM FOOTER */}
        <div className="rounded-xl border border-[#27272a] bg-[#111111] p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-16">
          <div>
            <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
              Course 2 Complete • All 13 Modules Finished
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              DevOps, SRE & Platform Engineering Track Complete!
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              Congratulations! You have mastered the complete DevOps & SRE discipline from Linux administration
              to Git, Docker, Kubernetes, Terraform, GitOps, Observability, SRE, Production Reliability, DevSecOps,
              Platform Engineering, and the Final Production Capstone.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/devops/platform")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              ← Module 12: Platform Engineering
            </button>
            <button
              onClick={() => navigate("/learning")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
            >
              Back to Main Curriculum
            </button>
          </div>
        </div>
        <DevOpsPhase7Supplement data={PHASE7_DEVOPS_MOD_12_DATA} />
      </div>
    </div>
  );
}
