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
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_11_DATA = {
  "module": 11,
  "kicker": "Phase 6 Supplement · Module 11",
  "title": "Scoped permissions and access decisions",
  "liveDemo": {
    "href": "/cloud-content/demos/11-security.html",
    "label": "Live Simulation: 11-security.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Evaluate a simplified access policy with a scoped role. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud11-architecture.svg",
      "alt": "Principal → scope → policy → decision",
      "width": 1200,
      "height": 580,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Least-privilege simulator](/cloud-content/demos/11-security.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "Identity, authorization and least privilege"
    },
    {
      "type": "p",
      "text": "Authentication establishes who or what is making a request. Authorization determines whether that authenticated principal may perform a particular action on a resource, under applicable conditions. Network reachability is separate: a request might reach a private endpoint and still be denied by IAM, or a correctly authorized principal might have no network path."
    },
    {
      "type": "p",
      "text": "A human role should reflect job duties, and machine-to-machine access should use workload identity with short-lived credentials where possible. Grant the smallest required action and scope, review inheritance, capture access decisions, and separate administrative authority from application identity. Never paste access keys, tokens or passwords into the browser lab. Use safe fixtures and inspect policy assumptions, not live account data."
    },
    {
      "type": "p",
      "text": "AWS IAM policies and permission boundaries, Azure role assignments at management scopes, and Google Cloud IAM roles and policies have distinct evaluation rules. The exercise intentionally uses a simplified decision table: Reader can read; Operator can read/restart; Administrator can read/restart/delete; scope must match; an explicit toy deny wins. It does not claim to implement any vendor's complete policy system."
    },
    {
      "type": "h3",
      "text": "Guided access-review experiment"
    },
    {
      "type": "p",
      "text": "Start Reader, Development scope, Development resource, Delete: DENY. Select Operator and Restart: ALLOW. Switch resource to Production: scope mismatch, DENY. Move resource back to Development and apply explicit deny: DENY. A role called Administrator in this model is still scope-limited. Actual roles can have inheritance, conditions, identity and resource policies, deny rules, organization guardrails and service-specific exceptions."
    },
    {
      "type": "h3",
      "text": "Practice and controls"
    },
    {
      "type": "ol",
      "items": [
        "A pipeline only needs to read artifacts from one bucket. **Answer:** Scope access to the relevant object path/resources and required read actions, use workload identity, and verify audit events; do not give blanket admin.",
        "An app can connect to a database endpoint but receives permission denied. **Answer:** Keep network and identity tests separate; review service identity, database permissions and scope.",
        "Why rotate secrets and restrict encryption key access? **Answer:** A compromised credential or key affects recoverability and confidentiality; design rotation and recovery with access logging and approved procedures.",
        "Why record denied decisions in a drill? **Answer:** They provide evidence that guardrails work and highlight mis-scoped access; protect logs from containing secrets."
      ]
    },
    {
      "type": "p",
      "text": "**Interview:** Zero trust is not simply a firewall or a VPN. It requires explicit identity, context and least privilege across request boundaries, with ongoing verification and observability."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud11-lab.webp",
      "alt": "Module 11 Cloud Security, IAM & Zero-Trust Governance: Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 1100,
      "height": 1028,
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
      "label": "NIST Zero Trust architecture",
      "href": "https://csrc.nist.gov/pubs/sp/800/207/final"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 11: CLOUD SECURITY ARCHITECTURE                     */
/* Week 21: Identity -> Encryption -> Zero Trust -> Workload Security        */
/* NIST SP 800-207 & 800-207A Zero Trust, Workload Identity, KMS Architecture,*/
/* Container Hardening, Supply Chain Security (Sigstore/SBOM), Threat Models   */
/* -------------------------------------------------------------------------- */

export default function CloudSecurity() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "security");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Tool 1: Multi-Layer Zero Trust Architecture & Attack Graph Simulator State
  const [selectedAttackVector, setSelectedAttackVector] = useState("phished-dev");
  const [layerIdentity, setLayerIdentity] = useState(true);
  const [layerNetwork, setLayerNetwork] = useState(true);
  const [layerWorkload, setLayerWorkload] = useState(true);
  const [layerCrypto, setLayerCrypto] = useState(true);
  const [layerObservability, setLayerObservability] = useState(true);

  // Tool 2: Container Supply Chain & Runtime Hardening Inspector State
  const [imageTagType, setImageTagType] = useState("digest"); // "latest", "semver", "digest"
  const [containerUser, setContainerUser] = useState("non-root"); // "root", "non-root"
  const [rootFsMode, setRootFsMode] = useState("read-only"); // "writable", "read-only"
  const [capabilitiesMode, setCapabilitiesMode] = useState("drop-all"); // "all", "drop-all"
  const [seccompProfile, setSeccompProfile] = useState("runtime-default"); // "unconfined", "runtime-default"
  const [imageSignature, setImageSignature] = useState("cosign-signed"); // "unsigned", "cosign-signed"
  const [secretsDelivery, setSecretsDelivery] = useState("csi-driver"); // "embedded-env", "csi-driver"

  // Tool 3: Cloud Security GameDay Simulator State (7 Scenarios from Section 82)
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

  // Tool 1: Attack Path & Defense-in-Depth Analysis
  const attackAnalysis = useMemo(() => {
    let breached = false;
    let contained = false;
    let blockedAtPerimeter = false;
    let blastRadiusPercent = 100;
    let attackNarrative = [];
    let activeStopLayer = "None";

    if (selectedAttackVector === "phished-dev") {
      attackNarrative.push("Attacker captures developer credentials via targeted phishing.");
      if (layerIdentity) {
        attackNarrative.push("Layer 1 (Identity): FIDO2 Hardware MFA and Conditional Access policy block unmanaged device login.");
        blockedAtPerimeter = true;
        blastRadiusPercent = 0;
        activeStopLayer = "Layer 1: Identity & MFA";
      } else {
        attackNarrative.push("Identity bypass: Attacker enters cloud console with developer session.");
        if (layerObservability) {
          attackNarrative.push("Layer 5 (SIEM): CloudTrail / Cloud Audit Logs trigger anomaly alert on impossible travel.");
        }
        if (layerNetwork && layerWorkload) {
          attackNarrative.push("Production boundary: Developer role lacks direct DB access; JIT approval required.");
          contained = true;
          blastRadiusPercent = 15;
          activeStopLayer = "Layer 2/3: Role Scope & Segmentation";
        } else {
          breached = true;
          blastRadiusPercent = 85;
        }
      }
    } else if (selectedAttackVector === "compromised-frontend") {
      attackNarrative.push("Attacker exploits Remote Code Execution (RCE) vulnerability in public web frontend pod.");
      if (layerWorkload) {
        attackNarrative.push("Layer 3 (Workload): Read-only root filesystem and non-root execution prevent persistence and malware download.");
      }
      if (layerNetwork) {
        attackNarrative.push("Layer 2 (Network): Kubernetes NetworkPolicy blocks east-west traffic to internal database and cloud metadata API.");
        contained = true;
        blastRadiusPercent = 10;
        activeStopLayer = "Layer 2: NetworkPolicy Micro-Segmentation";
      } else {
        attackNarrative.push("Flat Network: Compromised pod scans internal VPC subnet 10.10.0.0/16.");
        if (layerCrypto) {
          attackNarrative.push("Layer 4 (Crypto): Database requires mTLS and KMS-backed token; raw connection rejected.");
          contained = true;
          blastRadiusPercent = 40;
          activeStopLayer = "Layer 4: Data Encryption & mTLS";
        } else {
          breached = true;
          blastRadiusPercent = 95;
        }
      }
    } else if (selectedAttackVector === "supply-chain-ci") {
      attackNarrative.push("Attacker compromises upstream NPM/PyPI dependency incorporated during CI/CD build.");
      if (layerWorkload) {
        attackNarrative.push("Layer 3 (Workload): Sigstore/Cosign signature verification in admission controller blocks unsigned image from cluster.");
        blockedAtPerimeter = true;
        blastRadiusPercent = 0;
        activeStopLayer = "Layer 3: Cosign Admission Controller";
      } else {
        attackNarrative.push("Untrusted image runs in production cluster.");
        if (layerNetwork) {
          attackNarrative.push("Layer 2 (Network): Egress filtering blocks pod from connecting to external Command & Control (C2) server.");
          contained = true;
          blastRadiusPercent = 20;
          activeStopLayer = "Layer 2: Egress Traffic Filtering";
        } else {
          breached = true;
          blastRadiusPercent = 90;
        }
      }
    } else if (selectedAttackVector === "leaked-db-creds") {
      attackNarrative.push("Attacker discovers hardcoded database connection string leaked in public GitHub commit.");
      if (layerNetwork) {
        attackNarrative.push("Layer 2 (Network): Database resides in private isolated subnet without public IP; internet connection timed out.");
        blockedAtPerimeter = true;
        blastRadiusPercent = 5;
        activeStopLayer = "Layer 2: Private Endpoints & Subnet Isolation";
      } else {
        attackNarrative.push("Public DB exposed: Attacker authenticates directly to database endpoint.");
        if (layerCrypto) {
          attackNarrative.push("Layer 4 (Secrets): Secrets Manager auto-rotation already expired the leaked credential.");
          contained = true;
          blastRadiusPercent = 15;
          activeStopLayer = "Layer 4: Secret Manager Auto-Rotation";
        } else {
          breached = true;
          blastRadiusPercent = 100;
        }
      }
    } else {
      attackNarrative.push("Attacker discovers AWS IAM Access Key pair in public pastebin.");
      if (layerIdentity) {
        attackNarrative.push("Layer 1 (Identity): IAM zero-static-key guardrail and SCP restrict API calls to specific VPC endpoints only.");
        blockedAtPerimeter = true;
        blastRadiusPercent = 0;
        activeStopLayer = "Layer 1: IAM Condition IP/VPC Guardrail";
      } else {
        breached = true;
        blastRadiusPercent = 90;
      }
    }

    return {
      breached,
      contained,
      blockedAtPerimeter,
      blastRadiusPercent,
      attackNarrative,
      activeStopLayer,
    };
  }, [selectedAttackVector, layerIdentity, layerNetwork, layerWorkload, layerCrypto, layerObservability]);

  // Tool 2: Container Supply Chain & Hardening Inspector Calculations
  const containerHardeningScore = useMemo(() => {
    let score = 0;
    let issues = [];
    let cisRating = "F (Non-Compliant)";

    if (imageTagType === "digest") {
      score += 20;
    } else if (imageTagType === "semver") {
      score += 10;
      issues.push("SemVer tag (e.g., :v2.4.0) is mutable in registry. Prefer immutable sha256 digests for cryptographic reproducibility.");
    } else {
      issues.push("CRITICAL: ':latest' tag is mutable and unpredictable. Violates supply chain integrity and breaks deployment reproducibility.");
    }

    if (containerUser === "non-root") {
      score += 20;
    } else {
      issues.push("CRITICAL: Container runs as Root (UID 0). Compromised processes can escalate privileges and attack host Linux kernel.");
    }

    if (rootFsMode === "read-only") {
      score += 15;
    } else {
      issues.push("Writable root filesystem allows attackers to download malware binaries, alter application files, and achieve persistence.");
    }

    if (capabilitiesMode === "drop-all") {
      score += 15;
    } else {
      issues.push("All Linux kernel capabilities enabled. Violates least privilege; grants excessive OS syscall access.");
    }

    if (seccompProfile === "runtime-default") {
      score += 10;
    } else {
      issues.push("Unconfined seccomp profile allows arbitrary kernel system calls, increasing container escape attack surface.");
    }

    if (imageSignature === "cosign-signed") {
      score += 10;
    } else {
      issues.push("Image lacks Sigstore/Cosign digital signature. Cluster cannot verify artifact provenance or tamper resistance.");
    }

    if (secretsDelivery === "csi-driver") {
      score += 10;
    } else {
      issues.push("Secrets passed as plaintext environment variables leak into process inspect, crash dumps, and child fork trees.");
    }

    if (score >= 90) cisRating = "A+ (Restricted Profile Compliant)";
    else if (score >= 70) cisRating = "B (Baseline Compliant)";
    else if (score >= 50) cisRating = "C (Marginal)";
    else cisRating = "F (High Vulnerability Surface)";

    return { score, issues, cisRating };
  }, [imageTagType, containerUser, rootFsMode, capabilitiesMode, seccompProfile, imageSignature, secretsDelivery]);

  // Tool 3: Cloud Security GameDay Scenarios (7 Scenarios from Section 82)
  const securityGameScenarios = moduleData?.scenarios || [];

  // Tool 4: Week 21 Mastery Test Questions & Answers (Section 85)
  const masteryQuestions = moduleData?.quiz || [];

  // Syllabus Topics (12 Topics covering Week 21)
  const topics = moduleData?.topics || [];

  const currentTopic = topics[selectedTopic] || topics[0] || {};

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="security" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="security" error={error} onRetry={reload} />;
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
          currentModuleId="security"
        />

        {/* HERO HEADER */}
        <div className="relative mb-10 overflow-hidden rounded-xl border border-[#27272a] bg-[#111111] p-8 md:p-12 text-white">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-4">
              <ShieldCheck size={13} />
              <span>Cloud Security Architecture</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl lg:text-6xl text-white">
              Cloud Security Architecture
            </h1>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-neutral-300">
              Security is not <span className="text-neutral-400 line-through">"firewall + password + encryption = secure."</span>{" "}
              Production cloud security is built on one invariant:{" "}
              <span className="text-[#C2410C] font-semibold">
                "Assume something eventually gets compromised. Design so the compromise is limited, detected, and recoverable."
              </span>{" "}
              Grounded in NIST SP 800-207 Zero Trust, Workload Identity Federation, Envelope Encryption, Container Hardening, and Threat Modeling.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-400">
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> NIST SP 800-207 Zero Trust
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Zero Static Keys
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Envelope KMS Cryptography
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Supply Chain & Cosign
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
                Security Syllabus • 12 Topics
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
                Module 11 transforms your mindset from happy-path architecture to defensive Zero Trust systems resilient against sophisticated adversaries.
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
                  Threat Model, Architecture & Theoretical Foundations
                </h4>
                <p className="text-sm leading-relaxed text-[#555555] bg-[#FAFAFA]/70 p-5 rounded-xl border border-[#E5E5E5]/60">
                  {currentTopic.theory}
                </p>
              </div>

              {/* ARCHITECTURE DIAGRAM */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">
                    Architectural Attack Paths & Defensive Boundaries
                  </h4>
                  <span className="font-mono text-[10px] text-neutral-400">ASCII Security Blueprint</span>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#111111] p-5 font-mono text-xs leading-relaxed text-neutral-200">
                  {currentTopic.diagram}
                </pre>
              </div>

              {/* KEY TAKEAWAYS */}
              <div className="mt-6">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400 mb-3">
                  Production Invariants & Core Defensive Takeaways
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
                    Production Hardening & Policy Implementation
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
        {/* INTERACTIVE LAB 1: MULTI-LAYER ZERO TRUST & ATTACK GRAPH SIMULATOR         */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Interactive Lab 1
            </span>
            <span className="font-mono text-xs text-neutral-400">Attack Graph & Blast Radius Simulator</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Multi-Layer Zero Trust Architecture & Attack Graph Simulator
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            Simulate real-world adversary attack vectors against your cloud architecture. Toggle individual defense-in-depth layers to observe how defense failures at one layer are neutralized by downstream controls to prevent catastrophic breaches.
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* CONTROLS (COL-5) */}
            <div className="lg:col-span-5 space-y-5 bg-[#faf8f5] p-6 rounded-xl border border-[#E5E5E5]">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  1. Select Adversary Attack Vector
                </label>
                <div className="space-y-2">
                  {[
                    { id: "phished-dev", label: "Phished Developer Credentials" },
                    { id: "compromised-frontend", label: "Compromised Ingress Pod (Remote Code Execution)" },
                    { id: "supply-chain-ci", label: "Malicious NPM Dependency in CI/CD Pipeline" },
                    { id: "leaked-db-creds", label: "Leaked Database Connection String on GitHub" },
                    { id: "stolen-aws-key", label: "Stolen Long-Lived AWS IAM Access Key" },
                  ].map((atk) => (
                    <button
                      key={atk.id}
                      onClick={() => setSelectedAttackVector(atk.id)}
                      className={`w-full text-left rounded-xl p-3 text-xs font-bold transition flex items-center justify-between ${
                        selectedAttackVector === atk.id
                          ? "bg-[#111111] text-white"
                          : "bg-white text-[#555555] border border-[#E5E5E5] hover:border-[#D4D4D8]"
                      }`}
                    >
                      <span>{atk.label}</span>
                      {selectedAttackVector === atk.id && <Check size={14} className="text-[#C2410C]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-2">
                  2. Defense-in-Depth Toggleable Layers
                </label>
                <div className="space-y-2.5">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <div>
                      <span className="block font-bold">Layer 1: Identity & IAM</span>
                      <span className="text-[10px] text-[#6B6B6B] font-normal">FIDO2 Hardware MFA, JIT Roles & Short-Lived Tokens</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={layerIdentity}
                      onChange={(e) => setLayerIdentity(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <div>
                      <span className="block font-bold">Layer 2: Network Segmentation</span>
                      <span className="text-[10px] text-[#6B6B6B] font-normal">Default-Deny NetworkPolicy & Egress Filtering</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={layerNetwork}
                      onChange={(e) => setLayerNetwork(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <div>
                      <span className="block font-bold">Layer 3: Workload Hardening</span>
                      <span className="text-[10px] text-[#6B6B6B] font-normal">Non-Root, Read-Only RootFS, Cosign Verification</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={layerWorkload}
                      onChange={(e) => setLayerWorkload(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <div>
                      <span className="block font-bold">Layer 4: Data & Cryptography</span>
                      <span className="text-[10px] text-[#6B6B6B] font-normal">KMS Envelope Encryption & Secret Auto-Rotation</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={layerCrypto}
                      onChange={(e) => setLayerCrypto(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs font-semibold cursor-pointer">
                    <div>
                      <span className="block font-bold">Layer 5: SIEM & Observability</span>
                      <span className="text-[10px] text-[#6B6B6B] font-normal">CloudTrail Anomaly Alarms & Auto-Quarantine SOAR</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={layerObservability}
                      onChange={(e) => setLayerObservability(e.target.checked)}
                      className="rounded accent-[#111111] h-4 w-4"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* RESULTS & ATTACK GRAPH (COL-7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Breach Outcome Status</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-2xl font-black ${
                      attackAnalysis.blockedAtPerimeter
                        ? "text-emerald-400"
                        : attackAnalysis.contained
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}>
                      {attackAnalysis.blockedAtPerimeter
                        ? "Blocked at Perimeter"
                        : attackAnalysis.contained
                        ? "Contained (Blast Limited)"
                        : "CRITICAL BREACH"}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 block mt-1">
                    Neutralizing Layer: {attackAnalysis.activeStopLayer}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Calculated Blast Radius</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-3xl font-black ${
                      attackAnalysis.blastRadiusPercent <= 15
                        ? "text-emerald-400"
                        : attackAnalysis.blastRadiusPercent <= 40
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}>
                      {attackAnalysis.blastRadiusPercent}%
                    </span>
                    <span className="text-xs text-neutral-400">Environment Impact</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 block mt-1">
                    {attackAnalysis.blastRadiusPercent === 0 ? "Zero lateral movement" : "Scope limited to isolated zone"}
                  </span>
                </div>
              </div>

              {/* ATTACK PATH LOG & NARRATIVE */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-5 space-y-3">
                <h4 className="font-mono text-xs font-bold text-[#555555] uppercase flex items-center gap-1.5">
                  <Activity size={15} className="text-[#C2410C]" />
                  <span>Adversary Attack Path Execution Telemetry</span>
                </h4>
                <div className="space-y-2 mt-2">
                  {attackAnalysis.attackNarrative.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs text-[#111111] leading-snug flex items-start gap-2.5"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#C2410C] mt-0.5">
                        [T+{idx * 3}s]
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                <h4 className="font-mono text-xs font-bold text-[#111111] uppercase flex items-center gap-1.5 mb-1">
                  <Lightbulb size={16} className="text-[#C2410C]" />
                  <span>Zero Trust Principle in Action</span>
                </h4>
                <p className="text-xs text-[#111111] leading-relaxed">
                  Notice that when Layer 1 (Identity) is bypassed by a stolen credential, Layer 2 (Network Segmentation) and Layer 4 (KMS & Secret Rotation) still prevent the attacker from reaching or decrypting production data. Security is an emergent property of multiple independent boundaries.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 2: CONTAINER SUPPLY CHAIN & RUNTIME HARDENING INSPECTOR     */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Interactive Lab 2
            </span>
            <span className="font-mono text-xs text-neutral-400">CIS Benchmark & Supply Chain Auditor</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Container Supply Chain & Runtime Hardening Inspector
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            Audit your Kubernetes container deployment parameters against the CIS Kubernetes Benchmark and the Pod Security Standards Restricted profile. View your real-time compliance score and generate production-grade hardened manifests.
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* CONFIG CONTROLS (COL-6) */}
            <div className="lg:col-span-6 space-y-4 bg-[#faf8f5] p-6 rounded-xl border border-[#E5E5E5]">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  Image Provenance Tagging
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "latest", label: ":latest (Mutable)" },
                    { id: "semver", label: ":v2.4.0 (SemVer)" },
                    { id: "digest", label: "@sha256:... (Digest)" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setImageTagType(item.id)}
                      className={`rounded-xl py-2 px-1 text-[11px] font-bold border transition text-center ${
                        imageTagType === item.id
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
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  User Execution Privilege
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setContainerUser("root")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      containerUser === "root"
                        ? "bg-rose-900 text-white border-rose-900"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Root User (UID 0 - Unsafe)
                  </button>
                  <button
                    onClick={() => setContainerUser("non-root")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      containerUser === "non-root"
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Non-Root (UID 10001 - Safe)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  Root Filesystem Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setRootFsMode("writable")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      rootFsMode === "writable"
                        ? "bg-amber-800 text-white border-amber-800"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Writable Filesystem
                  </button>
                  <button
                    onClick={() => setRootFsMode("read-only")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      rootFsMode === "read-only"
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Read-Only Root Filesystem
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  Linux Kernel Capabilities
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setCapabilitiesMode("all")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      capabilitiesMode === "all"
                        ? "bg-rose-900 text-white border-rose-900"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Default Linux Capabilities
                  </button>
                  <button
                    onClick={() => setCapabilitiesMode("drop-all")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      capabilitiesMode === "drop-all"
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Drop ALL Capabilities
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  Sigstore / Cosign Signature
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setImageSignature("unsigned")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      imageSignature === "unsigned"
                        ? "bg-amber-800 text-white border-amber-800"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Unsigned Artifact
                  </button>
                  <button
                    onClick={() => setImageSignature("cosign-signed")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      imageSignature === "cosign-signed"
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Cosign Keyless Verified
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#555555] mb-1.5">
                  Secrets Ingestion Architecture
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSecretsDelivery("embedded-env")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      secretsDelivery === "embedded-env"
                        ? "bg-rose-900 text-white border-rose-900"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Plaintext Env Vars
                  </button>
                  <button
                    onClick={() => setSecretsDelivery("csi-driver")}
                    className={`rounded-xl py-2 text-xs font-bold border transition ${
                      secretsDelivery === "csi-driver"
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    Secret Store CSI / External
                  </button>
                </div>
              </div>
            </div>

            {/* AUDIT OUTPUT & GENERATOR (COL-6) */}
            <div className="lg:col-span-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">CIS Hardening Score</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-4xl font-black ${
                      containerHardeningScore.score >= 90
                        ? "text-emerald-400"
                        : containerHardeningScore.score >= 60
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}>
                      {containerHardeningScore.score}%
                    </span>
                    <span className="text-xs text-neutral-400">/ 100</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-300 block mt-1">
                    Benchmark: {containerHardeningScore.cisRating}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-5 text-white">
                  <span className="font-mono text-xs text-neutral-400 uppercase">Supply Chain Grade</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-4xl font-black ${
                      imageTagType === "digest" && imageSignature === "cosign-signed"
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }`}>
                      {imageTagType === "digest" && imageSignature === "cosign-signed" ? "A+" : "C-"}
                    </span>
                    <span className="text-xs text-neutral-400">SLSA Level 3</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-400 block mt-1">
                    {imageSignature === "cosign-signed" ? "Cryptographically Signed" : "Unverified Origin"}
                  </span>
                </div>
              </div>

              {/* AUDIT FINDINGS */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f5] p-5">
                <h4 className="font-mono text-xs font-bold text-[#555555] uppercase mb-2 flex items-center gap-1.5">
                  <AlertTriangle size={15} className="text-amber-500" />
                  <span>Vulnerability & Compliance Findings ({containerHardeningScore.issues.length})</span>
                </h4>
                {containerHardeningScore.issues.length === 0 ? (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>Flawless Configuration! Meets Pod Security Standards Restricted profile.</span>
                  </div>
                ) : (
                  <div className="space-y-2 mt-2">
                    {containerHardeningScore.issues.map((iss, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 leading-snug"
                      >
                        {iss}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------------------- */}
        {/* INTERACTIVE LAB 3: CLOUD SECURITY GAMEDAY SIMULATOR (7 SCENARIOS)          */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#27272a] bg-[#111111] p-6 md:p-10 text-white">
          <div className="flex items-center justify-between pb-4 border-b border-[#111111]">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#111111] border border-[#111111] px-2.5 py-1 font-mono text-xs font-bold text-[#C2410C] uppercase">
                  Interactive Lab 3
                </span>
                <span className="font-mono text-xs text-neutral-400">SOC Incident Response</span>
              </div>
              <h3 className="text-2xl font-black text-white mt-1">
                Cloud Security GameDay Simulator
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                7 Real-world Incident Response Scenarios testing credential leaks, RCE containment, and break-glass recovery (Section 82).
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs text-neutral-400">Current Score</span>
              <div className="text-2xl font-black text-[#C2410C]">{gameScore} / 7</div>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* SCENARIO SELECTOR (COL-4) */}
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#6B6B6B] block mb-2">
                Incident Scenarios (A to G)
              </span>
              <div className="space-y-1.5">
                {securityGameScenarios.map((sc, idx) => (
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
                        {securityGameScenarios[idx].options[gameHistory[idx]].correct ? "PASS" : "FAIL"}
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
                  Incident {gameScenarioIndex + 1} of 7
                </span>
                <h4 className="text-xl font-black text-white mt-1">
                  {securityGameScenarios[gameScenarioIndex].title}
                </h4>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed bg-[#111111] p-4 rounded-xl border border-[#111111]">
                  {securityGameScenarios[gameScenarioIndex].context}
                </p>

                <div className="mt-6 space-y-3">
                  <span className="font-mono text-xs font-bold uppercase text-neutral-400 block">
                    Choose Incident Response Action:
                  </span>
                  {securityGameScenarios[gameScenarioIndex].options.map((opt, optIdx) => (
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
                            {opt.correct ? "CORRECT ACTION" : "INCORRECT ACTION"}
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
        {/* SECTION 4: WEEK 21 MASTERY TEST & ARCHITECTURAL SELF-ASSESSMENT             */}
        {/* -------------------------------------------------------------------------- */}
        <div className="mb-16 rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#555555] uppercase">
              Mastery Verification
            </span>
            <span className="font-mono text-xs text-neutral-400">Section 85 Questions</span>
          </div>
          <h3 className="text-2xl font-black text-[#111111]">
            Cloud Security Mastery Test: Cloud Security Architect Interview Questions
          </h3>
          <p className="mt-2 text-sm text-[#555555] max-w-3xl">
            15 rigorous architectural questions evaluating your mastery of authentication vs authorization, privilege escalation, envelope encryption, mTLS, supply chain integrity, and Zero Trust resilience.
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
              Modules 1 through 11 Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              From Cloud Foundations, VPCs, and Compute to Distributed Storage, Databases, Large-Scale Architecture, Deep AWS, Deep Azure, Deep Google Cloud, Multi-Cloud Engineering, and Cloud Security.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/cloud/multicloud")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-300 hover:text-white hover:bg-[#3F3F46] transition"
            >
              ← Module 10: Multi-Cloud
            </button>
            <button
              onClick={() => navigate("/learning/cloud/economics")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
            >
              Next: Module 12 — Cloud Economics →
            </button>
          </div>
        </div>
        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_11_DATA} />
      </div>
    </div>
  );
}
