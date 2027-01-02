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
  CpuIcon,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { DevOpsPhase7Supplement } from "./DevOpsPhase7Widgets";

const PHASE7_DEVOPS_MOD_10_DATA = {
  "module": 10,
  "kicker": "Phase 7 Supplement · Module 10",
  "title": "Explain build evidence and enforce a toy release policy",
  "liveDemo": {
    "href": "/devops-content/demos/10-devsecops.html",
    "label": "Live Simulation: 10-devsecops.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Evaluate synthetic scan severity, SBOM, signature and approved provenance evidence. This supplement extends the existing course; it does not replace its theory, quizzes or existing exercises."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops10-architecture.svg",
      "alt": "Explain build evidence and enforce a toy release policy: original illustrative diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching visual; not vendor artwork, measured production data or an actual console."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Supply-chain policy gate](/devops-content/demos/10-devsecops.html). Synthetic data only; no system, cluster or cloud resource changes."
    },
    {
      "type": "p",
      "text": "**Download:** [Local DevOps engineering labs and instructions](/devops-content/fixtures/devops-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Verify what the supply-chain evidence actually proves"
    },
    {
      "type": "p",
      "text": "A DevSecOps pipeline incorporates security checks throughout development and delivery. Static analysis examines code patterns, composition analysis examines dependencies, secret scanning detects known credential patterns, image scanning assesses packaged software, and IaC scanning flags risky configuration. None guarantees the absence of vulnerabilities. A software bill of materials lists known component inventory; provenance describes how an artifact was built and what inputs/identity were associated; signatures enable verification of who signed particular content under a trusted key/identity policy. A signature alone does not prove safety, and an SBOM is not a vulnerability verdict."
    },
    {
      "type": "p",
      "text": "Use least-privilege build runners, isolated credentials, reviewed dependencies, immutable artifact references and transparent policy. Do not place source secrets in Docker layers or logs. Verification must check the actual artifact digest, trusted signing identity, provenance policy and relevant timestamps/freshness. Runtime policies (least privileges, network restrictions, resource limits) complement build-time evidence."
    },
    {
      "type": "h3",
      "text": "Toy policy gate"
    },
    {
      "type": "p",
      "text": "The interactive lab evaluates a simple deterministic release policy: any critical finding blocks; high findings block absent an approved time-bounded exception; SBOM, verified signature and trusted provenance are all required. Default high=1 means BLOCK. Enable approved high exception: ALLOW candidate if evidence present. Set critical=1: BLOCK even with high exception. Return critical to zero and uncheck verified signature: BLOCK because required evidence missing. The checkbox represents prior verification; the lab does not create, verify or fake a real signature, scanner report or SBOM. Actual risk acceptance needs named owner, expiry, compensating controls and independent authority."
    },
    {
      "type": "h3",
      "text": "Local exercise"
    },
    {
      "type": "p",
      "text": "Run the Python CI lab; its \"synthetic fixture gate\" is intentionally a small marker check, not a scanner. Review Dockerfile non-root user and Kubernetes workload restricted privileges, read-only root filesystem and no automatic service account token, but acknowledge the base tag isn't a reviewed immutable digest. A production workflow should validate image and dependencies, generate SBOM, verify provenance/signatures, enforce policy, review exceptions and keep logs without secrets."
    },
    {
      "type": "p",
      "text": "**Interview:** Why distinguish image tag from digest? **Answer:** A tag can be mutable; a digest references particular content. Match the verified digest to deployment. **Practice:** Provenance exists but signing identity is untrusted. **Answer:** Block until trust/verification policy passes, even if no high vulnerabilities were found."
    },
    {
      "type": "h3",
      "text": "Demo screenshots"
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops10-lab.webp",
      "alt": "Supply-chain evidence gate",
      "width": 1100,
      "height": 992,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Supply-chain evidence gate. Captured from the supplied interactive training model; not production telemetry."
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
    }
  ],
  "downloadNote": "Interactive lab runs purely in your browser using deterministic local fixtures (no real shell, host filesystem, container runtime, cluster, cloud credentials, or backend execution). Simulated outputs are educational models — not production telemetry or security certifications.",
  "qa": [],
  "references": [
    {
      "label": "NIST Secure Software Development Framework",
      "href": "https://csrc.nist.gov/pubs/sp/800/218/final"
    },
    {
      "label": "SLSA provenance",
      "href": "https://slsa.dev/spec/v1.0/provenance"
    }
  ]
};

export default function DevOpsSecOps() {
  const { data: moduleData, loading, error, reload } = useModuleContent("devops", "secops");
  const navigate = useNavigate();

  // Navigation & UI State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'pipeline-lab' | 'hardening-lab' | 'sbom-lab' | 'signing-lab' | 'iam-lab' | 'failure-drills' | 'mastery'
  const [openMasteryIndex, setOpenMasteryIndex] = useState(null);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  const handleCopyCode = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // =========================================================================
  // SIMULATOR 1: DEVSECOPS 6-STAGE GATED PIPELINE SIMULATOR
  // Enforces SAST, SCA, BuildKit, Trivy, Syft SBOM, and Cosign Verification
  // =========================================================================
  const [injectVulnerableDep, setInjectVulnerableDep] = useState(false);
  const [injectLeakedSecret, setInjectLeakedSecret] = useState(false);
  const [injectPrivilegedPod, setInjectPrivilegedPod] = useState(false);
  const [injectUntrustedSigner, setInjectUntrustedSigner] = useState(false);
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [pipelineStage, setPipelineStage] = useState(0); // 0: Idle, 1: SAST/SCA, 2: BuildKit, 3: Container Scan, 4: SBOM/Provenance, 5: Cosign Sign, 6: K8s Admission
  const [pipelineLogs, setPipelineLogs] = useState([]);

  const handleRunPipeline = () => {
    setPipelineRunning(true);
    setPipelineStage(1);
    const logs = [];

    setTimeout(() => {
      // Stage 1: Source & SAST/SCA
      if (injectLeakedSecret) {
        logs.push({ stage: "1. SAST & Secrets", status: "FAILED", text: "Gitleaks / push-protection detected committed AWS_SECRET_KEY in config.py! Aborting pipeline.", type: "error" });
        setPipelineLogs([...logs]);
        setPipelineRunning(false);
        return;
      }
      if (injectVulnerableDep) {
        logs.push({ stage: "1. SAST & Secrets", status: "FAILED", text: "pip-audit flagged CVE-2023-46136 in werkzeug==2.2.2 (Severity: HIGH). Release policy rejects high CVEs.", type: "error" });
        setPipelineLogs([...logs]);
        setPipelineRunning(false);
        return;
      }
      logs.push({ stage: "1. SAST & Secrets", status: "PASSED", text: "Bandit scanned 42 files (0 issues). pip-audit verified 18 dependencies (0 vulnerabilities).", type: "success" });
      setPipelineLogs([...logs]);
      setPipelineStage(2);

      setTimeout(() => {
        // Stage 2: BuildKit Hardened Build
        logs.push({ stage: "2. BuildKit Build", status: "PASSED", text: "Docker BuildKit secret mount utilized (--mount=type=secret). 0 credentials persisted in layers.", type: "success" });
        setPipelineLogs([...logs]);
        setPipelineStage(3);

        setTimeout(() => {
          // Stage 3: Trivy Container & IaC Scan
          if (injectPrivilegedPod) {
            logs.push({ stage: "3. Container & IaC", status: "FAILED", text: "Trivy config detected privileged: true and missing seccompProfile in kubernetes/deployment.yaml!", type: "error" });
            setPipelineLogs([...logs]);
            setPipelineRunning(false);
            return;
          }
          logs.push({ stage: "3. Container & IaC", status: "PASSED", text: "Trivy image scan: 0 CRITICAL, 0 HIGH. Trivy config: Pod Security Standard Restricted compliant.", type: "success" });
          setPipelineLogs([...logs]);
          setPipelineStage(4);

          setTimeout(() => {
            // Stage 4: SBOM & SLSA Provenance
            logs.push({ stage: "4. SBOM & Provenance", status: "PASSED", text: "Anchore Syft generated SPDX JSON SBOM (114 components). SLSA Level 3 provenance predicate recorded.", type: "success" });
            setPipelineLogs([...logs]);
            setPipelineStage(5);

            setTimeout(() => {
              // Stage 5: Cosign Keyless Signing
              if (injectUntrustedSigner) {
                logs.push({ stage: "5. Cosign Signing", status: "PASSED", text: "Signed with rogue personal certificate: cert-identity=attacker@bad-actor.org.", type: "warn" });
              } else {
                logs.push({ stage: "5. Cosign Signing", status: "PASSED", text: "Cosign keyless signature generated via GitHub Actions OIDC (https://token.actions.githubusercontent.com).", type: "success" });
              }
              setPipelineLogs([...logs]);
              setPipelineStage(6);

              setTimeout(() => {
                // Stage 6: Kubernetes Admission Controller
                if (injectUntrustedSigner) {
                  logs.push({ stage: "6. K8s Admission", status: "BLOCKED", text: "Kyverno / Sigstore policy rejected deployment! Certificate identity does not match trusted GitHub repo.", type: "error" });
                } else {
                  logs.push({ stage: "6. K8s Admission", status: "DEPLOYED", text: "Admission controller verified image digest and signature! notes-api:v2.2.0 successfully deployed.", type: "success" });
                }
                setPipelineLogs([...logs]);
                setPipelineRunning(false);
              }, 600);
            }, 600);
          }, 600);
        }, 600);
      }, 600);
    }, 600);
  };

  const handleResetPipeline = () => {
    setPipelineRunning(false);
    setPipelineStage(0);
    setPipelineLogs([]);
  };

  // =========================================================================
  // SIMULATOR 2: DOCKERFILE & K8S HARDENING AUDIT SANDBOX
  // =========================================================================
  const [runAsNonRoot, setRunAsNonRoot] = useState(true);
  const [readOnlyRoot, setReadOnlyRoot] = useState(true);
  const [dropAllCaps, setDropAllCaps] = useState(true);
  const [seccompDefault, setSeccompDefault] = useState(true);
  const [useSecretMount, setUseSecretMount] = useState(true);

  const securityScore = useMemo(() => {
    let score = 100;
    if (!runAsNonRoot) score -= 25;
    if (!readOnlyRoot) score -= 20;
    if (!dropAllCaps) score -= 20;
    if (!seccompDefault) score -= 15;
    if (!useSecretMount) score -= 20;
    return Math.max(0, score);
  }, [runAsNonRoot, readOnlyRoot, dropAllCaps, seccompDefault, useSecretMount]);

  const pssCompliance = useMemo(() => {
    if (securityScore >= 90) return { label: "Restricted (Hardened)", color: "text-emerald-700 bg-emerald-50 border-emerald-300" };
    if (securityScore >= 60) return { label: "Baseline (Standard)", color: "text-amber-700 bg-amber-50 border-amber-300" };
    return { label: "Privileged (Insecure)", color: "text-rose-700 bg-rose-50 border-rose-300" };
  }, [securityScore]);

  // =========================================================================
  // SIMULATOR 3: SOFTWARE BILL OF MATERIALS (SBOM) EXPLORER
  // =========================================================================
  const [sbomFilter, setSbomFilter] = useState("all"); // 'all' | 'os' | 'python'
  const sbomItems = [
    { name: "flask", version: "3.0.2", type: "python", license: "BSD-3-Clause", hash: "sha256:7b4a...", direct: true },
    { name: "werkzeug", version: "3.0.1", type: "python", license: "BSD-3-Clause", hash: "sha256:1a8c...", direct: false },
    { name: "sqlalchemy", version: "2.0.27", type: "python", license: "MIT", hash: "sha256:9f2d...", direct: true },
    { name: "psycopg2-binary", version: "2.9.9", type: "python", license: "LGPL-3.0", hash: "sha256:5e1f...", direct: true },
    { name: "libssl3", version: "3.0.11-1~deb12u2", type: "os", license: "Apache-2.0", hash: "sha256:3c8d...", direct: false },
    { name: "libc6", version: "2.36-9+deb12u4", type: "os", license: "LGPL-2.1", hash: "sha256:8b4e...", direct: false },
    { name: "ca-certificates", version: "20230311", type: "os", license: "MPL-2.0", hash: "sha256:4d2a...", direct: false },
  ];

  const filteredSbom = useMemo(() => {
    if (sbomFilter === "all") return sbomItems;
    return sbomItems.filter((item) => item.type === sbomFilter);
  }, [sbomFilter]);

  // =========================================================================
  // SIMULATOR 4: SIGSTORE COSIGN SIGNING & VERIFICATION ENGINE
  // =========================================================================
  const [signerIdentity, setSignerIdentity] = useState("https://github.com/my-org/notes-api/.github/workflows/release.yml@refs/heads/main");
  const [expectedIdentity, setExpectedIdentity] = useState("https://github.com/my-org/notes-api/.github/workflows/release.yml@refs/heads/main");
  const [issuerUrl, setIssuerUrl] = useState("https://token.actions.githubusercontent.com");

  const cosignVerifyResult = useMemo(() => {
    const isIdentityMatch = signerIdentity.trim() === expectedIdentity.trim();
    const isIssuerMatch = issuerUrl.trim() === "https://token.actions.githubusercontent.com";

    if (isIdentityMatch && isIssuerMatch) {
      return {
        status: "VERIFIED_SUCCESS",
        badge: "Cryptographically Verified",
        color: "text-emerald-700 bg-emerald-50 border-emerald-300",
        desc: "Image digest matches signature. Certificate issued by GitHub Actions OIDC Fulcio CA with Rekor transparency proof. Image admitted to cluster.",
      };
    }
    return {
      status: "ADMISSION_REJECTED",
      badge: "Signature Policy Mismatch",
      color: "text-rose-700 bg-rose-50 border-rose-300",
      desc: "Untrusted signing identity or rogue OIDC issuer. Kubernetes admission controller rejected deployment Pod creation!",
    };
  }, [signerIdentity, expectedIdentity, issuerUrl]);

  // =========================================================================
  // SIMULATOR 5: ZERO TRUST IAM & BLAST RADIUS CALCULATOR
  // =========================================================================
  const [iamModel, setIamModel] = useState("least_privilege"); // 'least_privilege' | 'shared_admin'

  const blastRadiusMetrics = useMemo(() => {
    if (iamModel === "least_privilege") {
      return {
        score: "8%",
        label: "Minimal Blast Radius (Zero Trust)",
        ciCreds: "Short-lived OIDC federated token (15 mins duration, id-token: write only)",
        k8sPerms: "ServiceAccount with non-root UID 10001, restricted namespace role",
        dbPerms: "Role notes_app: SELECT, INSERT, UPDATE on notes table only (NO DDL)",
        compromiseScenario: "If CI runner is breached, attacker can only push to staging repository. Database and production cluster remain completely unreachable.",
        color: "border-emerald-300 bg-emerald-50/60 text-emerald-950",
      };
    }
    return {
      score: "96%",
      label: "Catastrophic Blast Radius (Shared Admin)",
      ciCreds: "Long-lived AWS_ACCESS_KEY_ID stored in repo secrets with AdministratorAccess",
      k8sPerms: "cluster-admin ClusterRoleBinding assigned to default ServiceAccount",
      dbPerms: "Role postgres (superuser) with unrestricted DROP TABLE / ALTER permissions",
      compromiseScenario: "If any pull-request executes malicious code, attacker acquires permanent AWS root access, exfiltrates entire production database, and destroys the EKS cluster.",
      color: "border-rose-300 bg-rose-50/60 text-rose-950",
    };
  }, [iamModel]);

  // =========================================================================
  // 8 FAILURE-INJECTION SECURITY DRILLS (SECTION 14)
  // =========================================================================
  const [securityChecks, setSecurityChecks] = useState({
    secretLeakage: false,
    vulnDep: false,
    containerFinding: false,
    misconfigK8s: false,
    sbomAccuracy: false,
    wrongDigest: false,
    untrustedSig: false,
    runtimePolicy: false,
  });

  const securityChecksCompleted = Object.values(securityChecks).filter(Boolean).length;

  const toggleSecurityCheck = (key) => {
    setSecurityChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // =========================================================================
  // THEORY CURRICULUM TOPICS (8 DEEP-DIVE SECTIONS)
  // =========================================================================
  const theoryTopics = [
    {
      id: "operating-model",
      title: "1. The DevSecOps Operating Model & NIST SSDF",
      subtitle: "Moving from security as an afterthought to enforceable trust decisions",
      icon: ShieldCheck,
      tag: "Operating Model",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            <strong>DevSecOps</strong> means integrating security into every phase of the software development and
            operations lifecycle instead of conducting a manual security audit right before production.
            This module aligns with the <strong>NIST Secure Software Development Framework (SP 800-218)</strong> and
            the <strong>OWASP CI/CD Security Cheat Sheet</strong>.
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#C2410C] font-bold mb-4">
              The 6-Stage DevSecOps Pipeline Architecture
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-[#C2410C] font-bold block mb-1">1. Source & Dependencies</span>
                Code review, SAST (Bandit / CodeQL), secret scanning (push protection), SCA (pip-audit).
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-[#C2410C] font-bold block mb-1">2. Build & Configuration</span>
                Docker BuildKit secret mounts, IaC scanning (Trivy config), non-root build environments.
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-[#C2410C] font-bold block mb-1">3. Container Artifact</span>
                Trivy image scan (OS + packages), Syft SBOM generation, SLSA provenance record.
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-emerald-400 font-bold block mb-1">4. Release Gating</span>
                Sigstore Cosign keyless signing with OIDC identity, immutable digest verification.
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800">
                <span className="text-emerald-400 font-bold block mb-1">5. Production Runtime</span>
                Kubernetes Pod Security Standards (Restricted), NetworkPolicies, Falco runtime audit.
              </div>
              <div className="p-3.5 rounded-xl bg-[#111111]/60 border border-[#3F3F46]">
                <span className="text-neutral-300 font-bold block mb-1">6. Continuous Feedback</span>
                CVE monitoring on deployed digests, vulnerability triage, policy adjustment.
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
            <h4 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
              <AlertOctagon size={16} className="text-[#C2410C]" />
              The Core Principle: Security as Enforceable Policy
            </h4>
            <p className="text-xs text-[#555555] leading-relaxed">
              Running more scanners produces zero value if developers ignore warnings, credentials possess administrative
              wildcards, or production admits untrusted container images. DevSecOps succeeds only when security checks
              generate actionable evidence tied to immutable artifact digests and enforceable release gates.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "sast-sca",
      title: "2. SAST & Software Composition Analysis (SCA)",
      subtitle: "Detecting code-level vulnerabilities and untangling transitive dependency trees",
      icon: FileSearch,
      tag: "Code & Dependencies",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            <strong>Static Application Security Testing (SAST)</strong> inspects source code without executing it, searching for
            injection flaws, hardcoded credentials, and unsafe serialization. <strong>Software Composition Analysis (SCA)</strong>
            inspects third-party libraries for publicly disclosed CVEs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">SAST (Source Code)</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Analyzing What You Wrote</h4>
              <p className="text-xs text-[#555555] leading-relaxed mb-3">
                Tools like <strong>Bandit</strong> (Python), <strong>Semgrep</strong>, and <strong>GitHub CodeQL</strong> trace
                untrusted user input from request parameters down to database queries and system calls.
              </p>
              <div className="p-2.5 rounded-lg bg-[#111111] text-neutral-200 font-mono text-[11px]">
                <code>python -m pip install bandit<br />bandit -r . -x ./tests</code>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">SCA (Dependencies)</span>
              <h4 className="font-bold text-[#111111] text-sm mt-1 mb-2">Analyzing What You Imported</h4>
              <p className="text-xs text-[#555555] leading-relaxed mb-3">
                Tools like <strong>pip-audit</strong> and GitHub Dependency Review parse lockfiles to identify vulnerable packages
                in both direct and transitive dependency trees.
              </p>
              <div className="p-2.5 rounded-lg bg-[#111111] text-neutral-200 font-mono text-[11px]">
                <code>python -m pip install pip-audit<br />pip-audit -r requirements.txt</code>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-3">
            <h4 className="font-bold text-[#111111] text-sm">Direct vs. Transitive Vulnerabilities</h4>
            <p className="text-xs text-[#555555] leading-relaxed">
              Your application imports <code className="font-mono text-[#111111]">Flask</code> directly. But Flask imports
              <code className="font-mono text-[#111111]">Werkzeug</code>, which imports other low-level parsers. Even if you never
              write a line of code touching Werkzeug, a buffer overflow or denial-of-service CVE in that transitive package
              exposes your production environment. Always pin exact versions with lockfiles!
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "secrets-buildkit",
      title: "3. Secrets Management & Docker BuildKit Mounts",
      subtitle: "Never committing credentials and eliminating leaked build layers",
      icon: Key,
      tag: "Secrets Security",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Credentials (API keys, database passwords, private certificates) must never reside in Git or container images.
            An attacker does not need to find zero-day vulnerabilities in your application if your public repository or
            Docker image layer contains an exposed database password.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5">
              <h4 className="font-bold text-rose-950 text-sm mb-2 flex items-center gap-2">
                <XCircle size={16} className="text-rose-600" />
                The Dangerous Anti-Pattern: ARG & ENV
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed font-mono">
                ARG GITHUB_TOKEN<br />
                ENV DB_PASSWORD=secret123
              </p>
              <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                <strong>Why this is fatal:</strong> Any value passed via <code className="font-mono font-bold">ARG</code> or
                <code className="font-mono font-bold">ENV</code> is baked permanently into image metadata and layer history.
                Running <code className="font-mono text-rose-700">docker history --no-trunc notes-api</code> immediately exposes it!
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
              <h4 className="font-bold text-emerald-950 text-sm mb-2 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                The Secure Pattern: BuildKit Secret Mounts
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed font-mono">
                RUN --mount=type=secret,id=pip_config,target=/etc/pip.conf \
                pip install -r requirements.txt
              </p>
              <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                <strong>Why this is secure:</strong> The secret file is mounted in memory during the execution of that specific
                command only. It is <strong>never</strong> committed to intermediate or final image filesystem layers.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#C2410C] font-bold mb-3">
              What to Do When a Secret Is Accidentally Committed
            </h4>
            <div className="space-y-2 text-xs font-mono text-neutral-300">
              <p>1. <strong>Assume Compromise:</strong> Treat the secret as completely exposed even if the repo was private.</p>
              <p>2. <strong>Immediate Revocation:</strong> Revoke and rotate the credential at the provider immediately.</p>
              <p>3. <strong>Audit Blast Radius:</strong> Inspect CloudTrail / access logs to verify if the token was used maliciously.</p>
              <p>4. <strong>Clean Git History:</strong> Merely deleting the line in a new commit leaves the secret in history. Use <code className="text-[#C2410C]">git-filter-repo</code> or BFG Repo-Cleaner.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "iam-oidc-k8s",
      title: "4. Zero-Trust IAM, OIDC & Kubernetes Pod Hardening",
      subtitle: "Eliminating static cloud keys with OIDC and restricting container privileges",
      icon: Fingerprint,
      tag: "Least Privilege",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Static credentials stored in CI/CD secrets (e.g. AWS access keys that never expire) present severe attack vectors.
            Modern DevSecOps uses <strong>OpenID Connect (OIDC) federation</strong> to grant GitHub Actions ephemeral,
            short-lived credentials scoped strictly to specific branches and repositories.
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
              <div className="flex items-center gap-2">
                <FileCode size={14} className="text-[#C2410C]" />
                <span>kubernetes-security-context.yaml • Pod Security Standard: Restricted</span>
              </div>
              <button
                onClick={() =>
                  handleCopyCode(
                    "k8s-sec-context",
                    `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: notes-api\nspec:\n  template:\n    spec:\n      securityContext:\n        runAsNonRoot: true\n        runAsUser: 10001\n        runAsGroup: 10001\n        seccompProfile:\n          type: RuntimeDefault\n      containers:\n      - name: api\n        image: ghcr.io/org/notes-api@sha256:7b4a6829f0e14a1e941190bc1f302b11e2f3d4e5f6\n        securityContext:\n          allowPrivilegeEscalation: false\n          readOnlyRootFilesystem: true\n          capabilities:\n            drop:\n            - ALL\n        volumeMounts:\n        - name: tmp-volume\n          mountPath: /tmp\n      volumes:\n      - name: tmp-volume\n        emptyDir: {}`
                  )
                }
                className="flex items-center gap-1 text-neutral-400 hover:text-white transition"
              >
                <Copy size={12} />
                <span>{copiedCodeId === "k8s-sec-context" ? "Copied!" : "Copy"}</span>
              </button>
            </div>
            <pre className="mt-4 font-mono text-xs sm:text-sm text-neutral-200 leading-relaxed overflow-x-auto">
{`apiVersion: apps/v1
kind: Deployment
metadata:
  name: notes-api
spec:
  template:
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        seccompProfile:
          type: RuntimeDefault
      containers:
      - name: api
        image: ghcr.io/org/notes-api@sha256:7b4a6829f0e14a1e941190bc1f302b11e2f3d4e5f6
        securityContext:
          allowPrivilegeEscalation: false
          readOnlyRootFilesystem: true
          capabilities:
            drop:
            - ALL
        volumeMounts:
        - name: tmp-volume
          mountPath: /tmp
      volumes:
      - name: tmp-volume
        emptyDir: {}`}
            </pre>
          </div>
        </div>
      ),
    },
    {
      id: "container-trivy",
      title: "5. Container Image & IaC Scanning with Trivy",
      subtitle: "Catching operating-system vulnerabilities and misconfigured Kubernetes manifests",
      icon: Scan,
      tag: "Vulnerability Scanning",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Scanning Python requirements alone is insufficient. A container image also packages an entire Linux userspace
            (Debian, Alpine, Ubuntu) with system binaries, SSL libraries, and glibc. A clean Python dependency scan can easily
            ship on an image harboring a critical OpenSSL remote code execution flaw.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <h4 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                <Package size={16} className="text-[#C2410C]" />
                Image Scanning Gate
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed mb-3">
                Scan the built image and fail the CI pipeline if any unaccepted High or Critical CVEs are detected:
              </p>
              <div className="p-2.5 rounded-lg bg-[#111111] text-neutral-200 font-mono text-[11px] overflow-x-auto">
                <code>trivy image \<br />  --severity HIGH,CRITICAL \<br />  --exit-code 1 \<br />  notes-api:local</code>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <h4 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                <FileCode size={16} className="text-[#111111]" />
                IaC Misconfiguration Gate
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed mb-3">
                Detect privileged containers, missing resource limits, and open network rules in Terraform & Kubernetes manifests:
              </p>
              <div className="p-2.5 rounded-lg bg-[#111111] text-neutral-200 font-mono text-[11px] overflow-x-auto">
                <code>trivy config ./kubernetes<br />trivy config ./terraform</code>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
            <h4 className="font-bold text-amber-950 text-sm mb-2 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-700" />
              The Immutable Digest Deployment Rule
            </h4>
            <p className="text-xs text-[#111111] leading-relaxed">
              <strong>Never deploy using mutable tags like <code>:latest</code> or <code>:v1.0</code>!</strong>
              If you build, scan, and approve an image tag, but another developer or automated process pushes a new image
              to the same tag, Kubernetes will deploy unverified, unscanned code. Always reference the immutable digest:
              <code className="block mt-1 font-mono text-[#111111] bg-white p-1.5 rounded border border-amber-200">
                image: ghcr.io/org/notes-api@sha256:4f8e6c7d2b1a9...
              </code>
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "sbom-slsa",
      title: "6. Software Bill of Materials (SBOM) & SLSA Provenance",
      subtitle: "Creating comprehensive component inventories and verifying build authenticity",
      icon: Binary,
      tag: "Supply-Chain Integrity",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            A <strong>Software Bill of Materials (SBOM)</strong> is a structured ingredient list of every software component,
            library, OS package, version, and license embedded inside an artifact. Popular formats include <strong>SPDX</strong> and
            <strong> CycloneDX</strong>.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase">SBOM</span>
              <h5 className="font-bold text-[#111111] text-sm mt-1 mb-2">What is in the artifact?</h5>
              <p className="text-xs text-[#555555] leading-relaxed">
                Generated with Anchore Syft. Catalogs 100% of embedded libraries so that when a zero-day (like Log4Shell) breaks,
                you can query instantly if you are vulnerable.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <span className="font-mono text-xs font-bold text-[#111111] uppercase">SLSA Provenance</span>
              <h5 className="font-bold text-[#111111] text-sm mt-1 mb-2">How was it built?</h5>
              <p className="text-xs text-[#555555] leading-relaxed">
                Verifiable cryptographic metadata proving which source commit, CI runner, workflow file, and build parameters
                manufactured the artifact (SLSA Level 3).
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
              <span className="font-mono text-xs font-bold text-emerald-600 uppercase">Digital Signature</span>
              <h5 className="font-bold text-[#111111] text-sm mt-1 mb-2">Who stands behind it?</h5>
              <p className="text-xs text-[#555555] leading-relaxed">
                Cryptographic signature (via Sigstore Cosign) tying the image digest to a trusted signing identity and proving
                the artifact was not tampered with in transit.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "cosign-signing",
      title: "7. Container Signing & Admission Verification with Cosign",
      subtitle: "Keyless signing via Sigstore and cryptographic enforcement at cluster ingress",
      icon: FileCheck,
      tag: "Cryptographic Attestation",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            <strong>Sigstore Cosign</strong> enables keyless image signing. Instead of managing sensitive private PGP keys in CI
            secrets, Cosign uses OpenID Connect (OIDC) to issue short-lived certificates via the <strong>Fulcio</strong> CA,
            recording the signature into the <strong>Rekor</strong> public transparency log.
          </p>

          <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#C2410C] font-bold mb-3">
              Cosign Keyless Signing & Verification Commands
            </h4>
            <div className="space-y-3 font-mono text-xs text-neutral-200">
              <div className="p-3 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-[#C2410C] block mb-1"># 1. Sign container image digest in GitHub Actions</span>
                <code>cosign sign --yes "$IMAGE_DIGEST"</code>
              </div>
              <div className="p-3 rounded-xl bg-[#111111] border border-[#111111]">
                <span className="text-emerald-400 block mb-1"># 2. Verify image against trusted GitHub repository identity</span>
                <code>cosign verify \<br />
  --certificate-identity "https://github.com/my-org/notes-api/.github/workflows/release.yml@refs/heads/main" \<br />
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \<br />
  "$IMAGE_DIGEST"</code>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "runtime-security-falco",
      title: "8. Runtime Security, Falco & NetworkPolicies",
      subtitle: "Detecting malicious syscalls and containing post-deployment breaches",
      icon: Activity,
      tag: "Runtime Defense",
      content: (
        <div className="space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-[#555555]">
            Security does not end once the image is admitted into Kubernetes. A vulnerability in application logic or an
            authenticated credential compromise can still allow an adversary to execute remote commands at runtime.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <h4 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                <Network size={16} className="text-[#C2410C]" />
                Kubernetes NetworkPolicies
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                By default, all pods in a Kubernetes cluster can communicate with all other pods. A strict NetworkPolicy
                ensures that <code className="font-mono text-[#111111]">notes-api</code> can only initiate egress to
                <code className="font-mono text-[#111111]">postgresql:5432</code> and drops unauthorized lateral movement.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
              <h4 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                <ShieldAlert size={16} className="text-rose-600" />
                Falco Kernel Syscall Auditing
              </h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Using eBPF, Falco monitors Linux kernel system calls in real-time. It triggers high-priority alerts whenever
                a shell (<code className="font-mono text-[#111111]">/bin/bash</code>) is spawned inside a container or an unauthorized
                binary is written to disk.
              </p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  // =========================================================================
  // 16 MASTERY ASSESSMENT QUESTIONS (SECTION 16)
  // =========================================================================
  const masteryQuestions = moduleData?.quiz || [];

    if (loading) {
    return <ModuleLoadingSkeleton track="devops" currentModuleId="secops" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="devops" currentModuleId="secops" error={error} onRetry={reload} />;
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
          currentModuleId="secops"
        />

        {/* HERO SECTION */}
        <div className="mt-8 rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-mono font-bold text-[#555555] mb-4">
                <Lock size={14} />
                <span>NIST SSDF & SLSA Supply-Chain Security</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#111111] leading-tight">
                Module 11 — DevSecOps
              </h1>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#555555]">
                Integrate security throughout the delivery pipeline: SAST with Bandit/CodeQL, dependency auditing with pip-audit,
                BuildKit secret mounts, Trivy container & IaC scanning, Anchore Syft SBOM generation, Sigstore Cosign
                keyless signing, Zero Trust IAM, and Kubernetes Pod Security Standards.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 text-center shrink-0">
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-[#111111]">NIST</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">SSDF SP 800-218</span>
              </div>
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-[#C2410C]">SLSA</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Supply-Chain L3</span>
              </div>
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-[#111111]">5</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Security Labs</span>
              </div>
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/80 p-3.5">
                <span className="block text-2xl font-black text-emerald-600">16</span>
                <span className="text-[11px] font-mono text-[#6B6B6B] uppercase">Mastery Qs</span>
              </div>
            </div>
          </div>
        </div>

        {/* PRIMARY MODULE NAVIGATION TABS */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-3">
          {[
            { id: "theory", label: "Curriculum Deep-Dive", icon: BookOpen },
            { id: "pipeline-lab", label: "Lab 1: 6-Stage Gate Simulator", icon: ShieldCheck },
            { id: "hardening-lab", label: "Lab 2: Pod & Docker Hardening", icon: Lock },
            { id: "sbom-lab", label: "Lab 3: Syft SBOM Explorer", icon: Binary },
            { id: "signing-lab", label: "Lab 4: Cosign Keyless Signing", icon: Fingerprint },
            { id: "iam-lab", label: "Lab 5: Zero Trust Blast Radius", icon: Key },
            { id: "failure-drills", label: "8 Failure-Injection Drills", icon: Flame },
            { id: "mastery", label: "16 Mastery Questions", icon: HelpCircle },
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
        {/* TAB 1: CURRICULUM THEORY & ARCHITECTURE                            */}
        {/* =================================================================== */}
        {activeTab === "theory" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
            {/* LEFT SIDEBAR: TOPIC LIST */}
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-400 px-2 block mb-3">
                Curriculum Syllabus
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
        {/* TAB 2: LAB 1 - DEVSECOPS 6-STAGE GATED PIPELINE SIMULATOR          */}
        {/* =================================================================== */}
        {activeTab === "pipeline-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive DevSecOps Lab 1
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                6-Stage Security-Gated Release Pipeline Simulator
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Test the automated security controls defending <code>notes-api</code>. Inject security faults
                (leaked secrets, CVEs, misconfigurations, or rogue signers) and watch how automated gates enforce release policy.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* FAULT INJECTION TOGGLES */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
                <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                  <Sliders size={16} className="text-[#C2410C]" />
                  <span>Fault Injection Scenarios</span>
                </h3>

                <div className="space-y-3">
                  <div
                    onClick={() => setInjectLeakedSecret(!injectLeakedSecret)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between ${
                      injectLeakedSecret ? "border-rose-500 bg-rose-50/70" : "border-[#E5E5E5] bg-[#FAFAFA]"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-[#111111] block">Commit Leaked API Secret</span>
                      <span className="text-[11px] text-[#6B6B6B]">Injects AWS_SECRET_KEY in config.py</span>
                    </div>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center ${injectLeakedSecret ? "bg-rose-600 text-white" : "border border-[#D4D4D8]"}`}>
                      {injectLeakedSecret && <Check size={14} />}
                    </div>
                  </div>

                  <div
                    onClick={() => setInjectVulnerableDep(!injectVulnerableDep)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between ${
                      injectVulnerableDep ? "border-rose-500 bg-rose-50/70" : "border-[#E5E5E5] bg-[#FAFAFA]"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-[#111111] block">Introduce Vulnerable Dependency</span>
                      <span className="text-[11px] text-[#6B6B6B]">Adds werkzeug==2.2.2 with High CVE</span>
                    </div>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center ${injectVulnerableDep ? "bg-rose-600 text-white" : "border border-[#D4D4D8]"}`}>
                      {injectVulnerableDep && <Check size={14} />}
                    </div>
                  </div>

                  <div
                    onClick={() => setInjectPrivilegedPod(!injectPrivilegedPod)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between ${
                      injectPrivilegedPod ? "border-rose-500 bg-rose-50/70" : "border-[#E5E5E5] bg-[#FAFAFA]"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-[#111111] block">Insecure Kubernetes Manifest</span>
                      <span className="text-[11px] text-[#6B6B6B]">Runs container as root with privileged: true</span>
                    </div>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center ${injectPrivilegedPod ? "bg-rose-600 text-white" : "border border-[#D4D4D8]"}`}>
                      {injectPrivilegedPod && <Check size={14} />}
                    </div>
                  </div>

                  <div
                    onClick={() => setInjectUntrustedSigner(!injectUntrustedSigner)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between ${
                      injectUntrustedSigner ? "border-rose-500 bg-rose-50/70" : "border-[#E5E5E5] bg-[#FAFAFA]"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-[#111111] block">Sign with Untrusted Identity</span>
                      <span className="text-[11px] text-[#6B6B6B]">Cosign certificate from rogue OIDC identity</span>
                    </div>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center ${injectUntrustedSigner ? "bg-rose-600 text-white" : "border border-[#D4D4D8]"}`}>
                      {injectUntrustedSigner && <Check size={14} />}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5E5E5] flex gap-2">
                  <button
                    disabled={pipelineRunning}
                    onClick={handleRunPipeline}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#111111] p-3 text-xs font-bold text-white hover:bg-[#27272A] disabled:opacity-50 transition"
                  >
                    <Play size={14} />
                    <span>{pipelineRunning ? "Executing Pipeline..." : "Trigger CI/CD Pipeline"}</span>
                  </button>
                  <button
                    onClick={handleResetPipeline}
                    className="p-3 rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5] transition"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              </div>

              {/* LIVE STAGE TRACKER & LOGS */}
              <div className="lg:col-span-7 rounded-xl border border-[#111111] bg-[#111111] p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <span>Automated Security Gates</span>
                    <span>Stage {pipelineStage} / 6</span>
                  </div>

                  {/* STAGE STATUS INDICATOR */}
                  <div className="mt-4 grid grid-cols-6 gap-1.5 text-center text-[10px] font-mono">
                    {[
                      "1. SAST",
                      "2. BuildKit",
                      "3. Trivy",
                      "4. Syft SBOM",
                      "5. Cosign",
                      "6. Admission",
                    ].map((name, i) => (
                      <div
                        key={i}
                        className={`p-2 rounded-lg border transition ${
                          pipelineStage > i + 1
                            ? "bg-emerald-950/60 border-emerald-700 text-emerald-300"
                            : pipelineStage === i + 1
                            ? pipelineRunning
                              ? "bg-[#111111] border-[#111111] text-[#6B6B6B] animate-pulse"
                              : "bg-rose-950/80 border-rose-600 text-rose-300"
                            : "bg-[#111111] border-[#111111] text-[#6B6B6B]"
                        }`}
                      >
                        {name}
                      </div>
                    ))}
                  </div>

                  {/* REAL-TIME LOG STREAM */}
                  <div className="mt-6 space-y-2 max-h-72 overflow-y-auto font-mono text-xs pr-1">
                    {pipelineLogs.length === 0 ? (
                      <div className="text-[#6B6B6B] text-center py-10">
                        Pipeline idle. Configure scenarios and click "Trigger CI/CD Pipeline" to begin.
                      </div>
                    ) : (
                      pipelineLogs.map((log, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-xl border ${
                            log.type === "error"
                              ? "bg-rose-950/60 border-rose-800 text-rose-300"
                              : log.type === "warn"
                              ? "bg-amber-950/60 border-amber-800 text-amber-300"
                              : "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1 font-bold text-[11px]">
                            <span>{log.stage}</span>
                            <span>[{log.status}]</span>
                          </div>
                          <p className="text-[11px] text-neutral-300">{log.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#111111] text-xs font-mono text-[#6B6B6B] flex justify-between">
                  <span>Enforcement Engine: Kyverno + Cosign OIDC</span>
                  <span>Exit Code: {pipelineLogs.some((l) => l.type === "error") ? "1 (BLOCKED)" : "0 (PROMOTED)"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: LAB 2 - POD & DOCKERFILE HARDENING AUDIT                     */}
        {/* =================================================================== */}
        {activeTab === "hardening-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive DevSecOps Lab 2
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Kubernetes Pod Security Standard (PSS) Hardening Audit
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Toggle Linux kernel and container security controls. Watch the real-time Trivy misconfiguration score
                and see the generated production-hardened Pod manifest update dynamically.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* TOGGLES */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm">Security Controls</h3>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${pssCompliance.color}`}>
                    PSS: {pssCompliance.label}
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { state: runAsNonRoot, set: setRunAsNonRoot, label: "runAsNonRoot: true (UID 10001)", desc: "Blocks container execution as root (UID 0)" },
                    { state: readOnlyRoot, set: setReadOnlyRoot, label: "readOnlyRootFilesystem: true", desc: "Prevents attackers from dropping malware into image" },
                    { state: dropAllCaps, set: setDropAllCaps, label: "capabilities.drop: [ALL]", desc: "Strips all 38 dangerous Linux kernel capabilities" },
                    { state: seccompDefault, set: setSeccompDefault, label: "seccompProfile: RuntimeDefault", desc: "Filters dangerous Linux syscalls via seccomp" },
                    { state: useSecretMount, set: setUseSecretMount, label: "BuildKit secret mount (No ARG/ENV)", desc: "Mounts build tokens in memory, zero layer persistence" },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => item.set(!item.state)}
                      className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between ${
                        item.state ? "border-emerald-500 bg-emerald-50/50" : "border-[#E5E5E5] bg-[#FAFAFA]"
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold text-[#111111] block font-mono">{item.label}</span>
                        <span className="text-[11px] text-[#6B6B6B]">{item.desc}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${item.state ? "bg-emerald-600 text-white" : "border border-[#D4D4D8]"}`}>
                        {item.state && <Check size={14} />}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs">
                  <div className="flex justify-between font-bold mb-1">
                    <span>Hardening Compliance Score:</span>
                    <span className="text-[#C2410C]">{securityScore} / 100</span>
                  </div>
                  <div className="w-full bg-[#E5E5E5] h-2 rounded-full overflow-hidden mt-2">
                    <div
                      className={`h-full transition-all duration-300 ${
                        securityScore >= 90 ? "bg-emerald-600" : securityScore >= 60 ? "bg-amber-500" : "bg-rose-600"
                      }`}
                      style={{ width: `${securityScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* GENERATED MANIFEST */}
              <div className="lg:col-span-7 rounded-xl border border-[#111111] bg-[#111111] p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <span>Generated Hardened Manifest</span>
                    <span>Trivy Misconfig Findings: {100 - securityScore === 0 ? "0 Clean" : `${Math.round((100 - securityScore) / 15)} Detected`}</span>
                  </div>
                  <pre className="mt-4 font-mono text-xs text-neutral-200 leading-relaxed overflow-x-auto">
{`apiVersion: v1
kind: Pod
metadata:
  name: notes-api-pod
spec:
  securityContext:
    runAsNonRoot: ${runAsNonRoot}
    runAsUser: ${runAsNonRoot ? "10001" : "0 (ROOT - INSECURE)"}
    seccompProfile:
      type: ${seccompDefault ? "RuntimeDefault" : "Unconfined (INSECURE)"}
  containers:
  - name: api
    image: ghcr.io/org/notes-api@sha256:4f8e6c7d2...
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: ${readOnlyRoot}
      capabilities:
        drop:
        ${dropAllCaps ? "- ALL" : "# WARNING: Kernel capabilities retained!"}`}
                  </pre>
                </div>
                <div className="mt-4 pt-3 border-t border-[#111111] text-xs font-mono text-[#6B6B6B]">
                  Target: Kubernetes Pod Security Standards (PSS) Restricted Profile
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: LAB 3 - SYFT SBOM EXPLORER                                  */}
        {/* =================================================================== */}
        {activeTab === "sbom-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive DevSecOps Lab 3
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Software Bill of Materials (SBOM) Inspector
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Explore the SPDX JSON component inventory generated by <strong>Anchore Syft</strong> for
                <code>notes-api:v2.2.0</code>. Filter by OS libraries and Python wheels to understand your attack surface.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5E5]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#6B6B6B] uppercase">Filter Components:</span>
                  <div className="flex gap-1.5">
                    {[
                      { id: "all", label: "All Packages (7)" },
                      { id: "python", label: "Python Wheels (4)" },
                      { id: "os", label: "Debian OS (3)" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setSbomFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition ${
                          sbomFilter === f.id
                            ? "bg-[#111111] text-white"
                            : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() =>
                    handleCopyCode(
                      "sbom-cli",
                      "syft notes-api:local -o spdx-json=sbom.spdx.json"
                    )
                  }
                  className="flex items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 text-xs font-mono text-[#555555] hover:bg-[#F4F4F5]"
                >
                  <Copy size={13} />
                  <span>{copiedCodeId === "sbom-cli" ? "Copied Command!" : "syft notes-api:local -o spdx-json"}</span>
                </button>
              </div>

              {/* SBOM TABLE */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-neutral-400">
                      <th className="pb-2.5">Package Name</th>
                      <th className="pb-2.5">Version</th>
                      <th className="pb-2.5">Type</th>
                      <th className="pb-2.5">Relationship</th>
                      <th className="pb-2.5">License</th>
                      <th className="pb-2.5">Integrity Hash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#111111]">
                    {filteredSbom.map((pkg, idx) => (
                      <tr key={idx} className="hover:bg-[#FAFAFA]/80 transition">
                        <td className="py-3 font-bold text-[#111111]">{pkg.name}</td>
                        <td className="py-3 text-[#C2410C]">{pkg.version}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pkg.type === "python"
                                ? "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"
                                : "bg-[#F4F4F5] text-[#C2410C] border border-[#E5E5E5]"
                            }`}
                          >
                            {pkg.type.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={pkg.direct ? "font-bold text-emerald-700" : "text-[#6B6B6B]"}>
                            {pkg.direct ? "Direct Dependency" : "Transitive"}
                          </span>
                        </td>
                        <td className="py-3 text-[#555555]">{pkg.license}</td>
                        <td className="py-3 text-neutral-400 text-[11px]">{pkg.hash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: LAB 4 - COSIGN KEYLESS SIGNING & ADMISSION                   */}
        {/* =================================================================== */}
        {activeTab === "signing-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive DevSecOps Lab 4
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Sigstore Cosign Keyless Signing & Admission Verification
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Sigstore replaces static private keys with short-lived OIDC signing certificates. Test verification
                against an expected identity and see why unauthorized signers are blocked at cluster admission.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* INPUTS */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-5">
                <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                  <Fingerprint size={16} className="text-[#C2410C]" />
                  <span>Signing Certificate Parameters</span>
                </h3>

                <div>
                  <span className="text-xs font-mono font-bold text-[#555555] block mb-1.5">
                    Signing Certificate Identity (Claims Subject):
                  </span>
                  <input
                    type="text"
                    value={signerIdentity}
                    onChange={(e) => setSignerIdentity(e.target.value)}
                    className="w-full text-xs font-mono p-3 rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] focus:bg-white focus:border-[#111111] focus:outline-none"
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => setSignerIdentity("https://github.com/my-org/notes-api/.github/workflows/release.yml@refs/heads/main")}
                      className="text-[10px] font-mono text-emerald-700 hover:underline"
                    >
                      [Set Trusted CI Identity]
                    </button>
                    <button
                      onClick={() => setSignerIdentity("https://github.com/attacker-org/rogue-repo/.github/workflows/malicious.yml@refs/heads/main")}
                      className="text-[10px] font-mono text-rose-700 hover:underline"
                    >
                      [Set Attacker Identity]
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-mono font-bold text-[#555555] block mb-1.5">
                    Cluster Policy Expected Identity:
                  </span>
                  <input
                    type="text"
                    value={expectedIdentity}
                    onChange={(e) => setExpectedIdentity(e.target.value)}
                    className="w-full text-xs font-mono p-3 rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] focus:bg-white focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="text-xs font-mono font-bold text-[#555555] block mb-1.5">
                    OIDC Issuer URL:
                  </span>
                  <input
                    type="text"
                    value={issuerUrl}
                    onChange={(e) => setIssuerUrl(e.target.value)}
                    className="w-full text-xs font-mono p-3 rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] focus:bg-white focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              {/* VERIFICATION VERDICT */}
              <div className="lg:col-span-7 space-y-6">
                <div className={`rounded-xl border p-6 sm:p-8 ${cosignVerifyResult.color}`}>
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]/60 text-xs font-mono">
                    <span className="font-bold uppercase tracking-wider">Admission Controller Verdict</span>
                    <span className="px-3 py-1 rounded-full font-bold text-xs bg-white">
                      {cosignVerifyResult.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#111111] mt-4">
                    {cosignVerifyResult.status === "VERIFIED_SUCCESS" ? "Image Admitted into Production" : "Deployment Rejected by Kyverno Policy"}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#555555] mt-2 leading-relaxed">
                    {cosignVerifyResult.desc}
                  </p>
                </div>

                {/* VERIFICATION COMMAND */}
                <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <span>Equivalent Cosign CLI Verification Command</span>
                    <button
                      onClick={() =>
                        handleCopyCode(
                          "cosign-verify-cmd",
                          `cosign verify \\\n  --certificate-identity "${expectedIdentity}" \\\n  --certificate-oidc-issuer "${issuerUrl}" \\\n  ghcr.io/my-org/notes-api@sha256:4f8e...`
                        )
                      }
                      className="flex items-center gap-1 text-neutral-400 hover:text-white"
                    >
                      <Copy size={12} />
                      <span>{copiedCodeId === "cosign-verify-cmd" ? "Copied!" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="mt-4 font-mono text-xs text-neutral-200 leading-relaxed overflow-x-auto">
{`cosign verify \\
  --certificate-identity "${expectedIdentity}" \\
  --certificate-oidc-issuer "${issuerUrl}" \\
  ghcr.io/my-org/notes-api@sha256:4f8e6c7d...`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 6: LAB 5 - ZERO TRUST IAM & BLAST RADIUS                        */}
        {/* =================================================================== */}
        {activeTab === "iam-lab" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Interactive DevSecOps Lab 5
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                Zero Trust IAM & Attack Blast Radius Sandbox
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Compare the blast radius of a compromised CI/CD workflow under a traditional Shared Admin model
                versus a Least-Privilege Zero Trust architecture.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* MODEL SELECTOR */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-6">
                <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                  <Key size={16} className="text-[#C2410C]" />
                  <span>IAM Architecture Model</span>
                </h3>

                <div className="space-y-3">
                  <button
                    onClick={() => setIamModel("least_privilege")}
                    className={`w-full p-4 rounded-xl border text-left transition ${
                      iamModel === "least_privilege"
                        ? "border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-500"
                        : "border-[#E5E5E5] bg-white hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <span className="text-xs font-bold text-emerald-950 block">Least-Privilege Zero Trust</span>
                    <span className="text-[11px] text-[#6B6B6B]">Short-lived OIDC, granular DB roles, non-root K8s</span>
                  </button>

                  <button
                    onClick={() => setIamModel("shared_admin")}
                    className={`w-full p-4 rounded-xl border text-left transition ${
                      iamModel === "shared_admin"
                        ? "border-rose-500 bg-rose-50/80 ring-2 ring-rose-500"
                        : "border-[#E5E5E5] bg-white hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <span className="text-xs font-bold text-rose-950 block">Shared Administrator Model (Anti-Pattern)</span>
                    <span className="text-[11px] text-[#6B6B6B]">Static AWS keys in GitHub secrets, superuser DB role</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs space-y-2">
                  <span className="font-mono font-bold text-[#555555] block">Compromise Scenario Analysis:</span>
                  <p className="text-[#555555] leading-relaxed">
                    {blastRadiusMetrics.compromiseScenario}
                  </p>
                </div>
              </div>

              {/* BLAST RADIUS CARD */}
              <div className="lg:col-span-7 space-y-6">
                <div className={`rounded-xl border p-6 sm:p-8 ${blastRadiusMetrics.color}`}>
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]/60 text-xs font-mono">
                    <span className="font-bold uppercase tracking-wider">Attack Blast Radius</span>
                    <span className="text-2xl font-black">{blastRadiusMetrics.score}</span>
                  </div>

                  <h3 className="text-xl font-black text-[#111111] mt-4">
                    {blastRadiusMetrics.label}
                  </h3>

                  <div className="mt-6 space-y-3 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]/80">
                      <span className="text-[#6B6B6B] block text-[10px]">CI/CD Workflow Credentials</span>
                      <strong className="text-[#111111]">{blastRadiusMetrics.ciCreds}</strong>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]/80">
                      <span className="text-[#6B6B6B] block text-[10px]">Kubernetes Workload Permissions</span>
                      <strong className="text-[#111111]">{blastRadiusMetrics.k8sPerms}</strong>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]/80">
                      <span className="text-[#6B6B6B] block text-[10px]">Database Role & Privilege Scope</span>
                      <strong className="text-[#111111]">{blastRadiusMetrics.dbPerms}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 7: 8 FAILURE-INJECTION EXERCISES                               */}
        {/* =================================================================== */}
        {activeTab === "failure-drills" && (
          <div className="mt-8 space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                    Section 14 Audit Standard
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                    8 Failure-Injection Security Exercises
                  </h2>
                  <p className="text-sm text-[#555555] mt-2 max-w-2xl leading-relaxed">
                    Security controls are verified only when negative tests demonstrate that policy violations
                    are actively blocked before reaching production.
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-3 bg-[#FAFAFA] border border-[#E5E5E5] px-4 py-3 rounded-xl">
                  <Flame size={20} className="text-[#C2410C]" />
                  <div>
                    <span className="block text-xs font-mono font-bold text-[#111111]">
                      Drills Completed: {securityChecksCompleted} / 8
                    </span>
                    <div className="w-32 bg-[#E5E5E5] h-1.5 rounded-full overflow-hidden mt-1">
                      <div
                        className="bg-[#111111] h-full transition-all duration-300"
                        style={{ width: `${(securityChecksCompleted / 8) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  id: "secretLeakage",
                  title: "1. Secret Leakage Push Prevention",
                  scenario: "Introduce a dummy test secret (e.g. fake GitHub personal access token).",
                  verification: "Confirm git push protection or local pre-commit hook blocks the commit.",
                  cmd: "git add . && git commit -m 'test secret' && git push origin main",
                },
                {
                  id: "vulnDep",
                  title: "2. Vulnerable Dependency Gate",
                  scenario: "Add werkzeug==2.2.2 (affected by CVE-2023-46136) to requirements.txt.",
                  verification: "Verify pip-audit fails with exit code 1 and blocks PR merge.",
                  cmd: "pip-audit -r requirements.txt",
                },
                {
                  id: "containerFinding",
                  title: "3. Container Image CVE Rejection",
                  scenario: "Build an image from an unpatched Debian base image.",
                  verification: "Verify Trivy image scan detects High/Critical CVEs and fails the build.",
                  cmd: "trivy image --severity HIGH,CRITICAL --exit-code 1 notes-api:local",
                },
                {
                  id: "misconfigK8s",
                  title: "4. Misconfigured Kubernetes Manifest",
                  scenario: "Add privileged: true and hostNetwork: true to deployment YAML.",
                  verification: "Verify Trivy config scanning flags violations against PSS Restricted profile.",
                  cmd: "trivy config ./kubernetes",
                },
                {
                  id: "sbomAccuracy",
                  title: "5. SBOM Accuracy Verification",
                  scenario: "Generate an SBOM and audit against installed packages.",
                  verification: "Verify Syft catalogs exact package versions and license metadata in SPDX JSON.",
                  cmd: "syft notes-api:local -o spdx-json=sbom.spdx.json",
                },
                {
                  id: "wrongDigest",
                  title: "6. Mismatched Image Digest",
                  scenario: "Change the referenced SHA256 digest in deployment YAML to an unscanned image.",
                  verification: "Confirm verification gate rejects deployment because digest does not match scan record.",
                  cmd: "kubectl set image deployment/notes-api api=ghcr.io/org/notes-api@sha256:bad...",
                },
                {
                  id: "untrustedSig",
                  title: "7. Untrusted Cosign Signature",
                  scenario: "Sign the image using a rogue GitHub repository OIDC workflow.",
                  verification: "Confirm Kyverno admission controller rejects the Pod deployment.",
                  cmd: "cosign verify --certificate-identity https://github.com/rogue/... $DIGEST",
                },
                {
                  id: "runtimePolicy",
                  title: "8. Runtime Pod Security Admission",
                  scenario: "Attempt to run a container as root (UID 0) in the production namespace.",
                  verification: "Verify Kubernetes Pod Security admission rejects pod with 403 Forbidden.",
                  cmd: "kubectl apply -f root-pod.yaml -n production",
                },
              ].map((drill) => {
                const isDone = securityChecks[drill.id];
                return (
                  <div
                    key={drill.id}
                    onClick={() => toggleSecurityCheck(drill.id)}
                    className={`cursor-pointer rounded-xl border p-5 transition flex flex-col justify-between ${
                      isDone
                        ? "border-emerald-500 bg-emerald-50/50"
                        : "border-[#E5E5E5] bg-white hover:border-[#D4D4D8]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                        <span className="font-bold text-[#111111] text-sm">{drill.title}</span>
                        <div
                          className={`w-5 h-5 rounded-lg flex items-center justify-center transition ${
                            isDone ? "bg-emerald-600 text-white" : "border border-[#D4D4D8] bg-[#FAFAFA]"
                          }`}
                        >
                          {isDone && <Check size={14} />}
                        </div>
                      </div>
                      <p className="text-xs text-[#555555] mt-2">
                        <strong>Scenario:</strong> {drill.scenario}
                      </p>
                      <p className="text-xs text-[#555555] mt-1">
                        <strong>Expected Evidence:</strong> {drill.verification}
                      </p>
                    </div>

                    <div className="mt-3 p-2 rounded-lg bg-[#111111] text-neutral-200 font-mono text-[11px] overflow-x-auto flex items-center justify-between">
                      <code>{drill.cmd}</code>
                      <Copy
                        size={12}
                        className="text-neutral-400 hover:text-white shrink-0 ml-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyCode(drill.id, drill.cmd);
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 8: 16 MASTERY ASSESSMENT QUESTIONS                              */}
        {/* =================================================================== */}
        {activeTab === "mastery" && (
          <div className="mt-8 space-y-6 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Production Certification
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                DevSecOps Mastery Assessment
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Test your expertise across SAST, SCA, BuildKit secret mounts, Trivy container scanning,
                Anchore Syft SBOMs, Sigstore Cosign keyless signing, Zero Trust, and Kubernetes admission gates.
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
              DevOps & SRE Track • Module 11 Complete
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              DevSecOps & Supply-Chain Security Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              You understand how to build an enforceable chain of cryptographic trust: SAST and SCA gates,
              BuildKit secret mounts, Trivy container and IaC scanning, Anchore Syft SBOM generation,
              Sigstore Cosign keyless signing, Zero Trust IAM, and Kubernetes Pod Security Standards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/devops/reliability")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              ← Module 10: Reliability
            </button>
            <button
              onClick={() => navigate("/learning")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/learning/devops/platform")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
            >
              Next: Module 12 — Platform Engineering →
            </button>
          </div>
        </div>
        <DevOpsPhase7Supplement data={PHASE7_DEVOPS_MOD_10_DATA} />
      </div>
    </div>
  );
}
