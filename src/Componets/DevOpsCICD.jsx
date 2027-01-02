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
  Table,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { DevOpsPhase7Supplement } from "./DevOpsPhase7Widgets";

const PHASE7_DEVOPS_MOD_06_DATA = {
  "module": 6,
  "kicker": "Phase 7 Supplement · Module 06",
  "title": "Animated promotion pipeline with stop gates",
  "liveDemo": {
    "href": "/devops-content/demos/06-cicd.html",
    "label": "Live Simulation: 06-cicd.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Run or step a commit-to-staging pipeline, inject test/scan/smoke failures and inspect promotion gates. This supplement extends the existing course; it does not replace its theory, quizzes or existing exercises."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops06-architecture.svg",
      "alt": "Animated promotion pipeline with stop gates: original illustrative diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching visual; not vendor artwork, measured production data or an actual console."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open CI/CD pipeline animation](/devops-content/demos/06-cicd.html). Synthetic data only; no system, cluster or cloud resource changes."
    },
    {
      "type": "p",
      "text": "**Download:** [Local DevOps engineering labs and instructions](/devops-content/fixtures/devops-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Continuous integration and delivery are evidence gates"
    },
    {
      "type": "p",
      "text": "CI integrates and validates changes frequently. Continuous delivery keeps an artifact ready to release with an appropriate release decision; continuous deployment automatically releases passing changes under its policy. A useful pipeline separates code checkout, deterministic tests, artifact build, vulnerability/license policy, approval, staging deployment, smoke verification and release candidate promotion. A failing prerequisite stops dependent jobs. Parallel jobs can save time but need explicit dependencies. A pipeline must track commit and artifact identity so the item tested is the item promoted; rebuilding from a mutable tag or a changed dependency can produce a different artifact. Secrets belong in tightly scoped secret management, not in logs or source."
    },
    {
      "type": "h3",
      "text": "Animated pipeline walkthrough"
    },
    {
      "type": "p",
      "text": "The browser animation uses eight discrete gates from Checkout to Promote candidate. Start with no approval. Press Run animation. Each passed stage turns green; the current stage is outlined. It pauses at approval and stops with downstream waiting. Approve staging, then resume; successful smoke verification sets CANDIDATE READY while production deployments stays zero. Pause and step are supported, and animation respects reduced-motion preferences. The artifact label is a synthetic demo identity, not a cryptographic digest claim."
    },
    {
      "type": "p",
      "text": "Reset and inject Test failure, then run. Checkout passes, Test fails, Build and later stages remain waiting. Try Scan or Smoke test failure; downstream promotion is blocked. A deployment on staging does not itself certify safe production release. In a real CI runner verify artifact digest, test results, policy and release approval; keep secrets out of artifact metadata and never use production tokens in a course lab."
    },
    {
      "type": "h3",
      "text": "Real local CI lab"
    },
    {
      "type": "p",
      "text": "Use the supplied Python service and ci/run_pipeline.py. It runs actual unit/integration tests, packages the tested source into a temporary file, computes a SHA-256 digest, checks a deliberately narrow synthetic secret-marker fixture gate, verifies digest and runs a loopback readiness/HTTP smoke test from the artifact. This is a real local execution with no registry or remote deployment. It is not a substitute for SAST, SCA, SBOM, signature/provenance verification or actual staged HTTPS acceptance."
    },
    {
      "type": "h3",
      "text": "Practice and answers"
    },
    {
      "type": "ul",
      "items": [
        "Test passes but smoke fails after deploy. **Answer:** Stop promotion, preserve logs and artifact identity, investigate environment/configuration/dependency differences; roll back staging changes if authorized.",
        "Why avoid rebuilding a candidate during promotion? **Answer:** It could differ from the tested artifact; promote the immutable verified content.",
        "Why explicit approval? **Answer:** Separate automated readiness from risk/ownership decision; production changes need actual policy and authorization."
      ]
    },
    {
      "type": "h3",
      "text": "Demo screenshots"
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops06-lab.webp",
      "alt": "CI/CD pipeline paused for approval",
      "width": 1100,
      "height": 1195,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "CI/CD pipeline paused for approval. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops06-mobile.webp",
      "alt": "CI/CD pipeline paused for approval at mobile width",
      "width": 390,
      "height": 2167,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "CI/CD pipeline paused for approval at mobile width. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops06-pipeline-failed.webp",
      "alt": "Pipeline stopped at failing test gate; downstream stages waiting",
      "width": 1100,
      "height": 1195,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Pipeline stopped at failing test gate; downstream stages waiting. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops06-pipeline-passed.webp",
      "alt": "Pipeline candidate ready after staging gates; production deploy count zero",
      "width": 1100,
      "height": 1195,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Pipeline candidate ready after staging gates; production deploy count zero. Captured from the supplied interactive training model; not production telemetry."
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
      "label": "GitHub Actions workflow syntax",
      "href": "https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions"
    }
  ]
};

export default function DevOpsCICD() {
  const { data: moduleData, loading, error, reload } = useModuleContent("devops", "cicd");
  const navigate = useNavigate();

  // Navigation & UI State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'pipeline-lab' | 'argocd-lab' | 'devsecops-gameday' | 'mastery'
  const [openMasteryIndex, setOpenMasteryIndex] = useState(null);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  const handleCopyCode = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // =========================================================================
  // SIMULATOR 1: END-TO-END NOTES API GITOPS CI/CD PIPELINE SIMULATOR
  // Developer -> Git Push -> CI Runner -> Tests -> Security Scan -> Build Image ->
  // Container Registry -> CD (GitOps) -> Kubernetes -> Production
  // =========================================================================
  const pipelineSteps = [
    {
      id: "developer",
      name: "1. Developer",
      short: "Dev",
      icon: Terminal,
      actor: "Local Workspace",
      desc: "Engineer writes Notes API code, tests locally & commits to Git",
    },
    {
      id: "git_push",
      name: "2. Git Push",
      short: "Push",
      icon: GitCommit,
      actor: "GitHub / GitLab",
      desc: "Branch pushed; PR opened; Webhook dispatches to CI runner",
    },
    {
      id: "ci_runner",
      name: "3. CI Runner",
      short: "CI",
      icon: Cpu,
      actor: "GitHub Actions / Jenkins",
      desc: "Clean ephemeral runner provisioned with minimal read permissions",
    },
    {
      id: "tests",
      name: "4. Tests",
      short: "Tests",
      icon: CheckCircle2,
      actor: "Pytest & Linting",
      desc: "Flake8 style check, unit tests & integration tests with PostgreSQL",
    },
    {
      id: "security_scan",
      name: "5. Security Scan",
      short: "SecOps",
      icon: ShieldCheck,
      actor: "pip-audit & Gitleaks",
      desc: "Dependency CVE audit (pip-audit), secret leak detection & Trivy",
    },
    {
      id: "build_image",
      name: "6. Build Image",
      short: "Build",
      icon: Boxes,
      actor: "Docker Buildx",
      desc: "Multi-stage build of notes-api container, stripping dev tools",
    },
    {
      id: "container_registry",
      name: "7. Container Registry",
      short: "Registry",
      icon: Package,
      actor: "GHCR / ECR / Harbor",
      desc: "Publish immutable SHA-256 digest & Cosign cryptographic signature",
    },
    {
      id: "cd_gitops",
      name: "8. CD (GitOps)",
      short: "CD",
      icon: RefreshCw,
      actor: "Argo CD Controller",
      desc: "Pull-based sync: Git platform-config repository vs live cluster",
    },
    {
      id: "kubernetes",
      name: "9. Kubernetes",
      short: "K8s",
      icon: Layers,
      actor: "K8s API & Kubelet",
      desc: "Rolling update with /healthz & /readyz probes, zero downtime",
    },
    {
      id: "production",
      name: "10. Production",
      short: "Prod",
      icon: Globe,
      actor: "End Users & Ingress",
      desc: "Live Notes API traffic served at 1,000 req/sec, 0 dropped requests",
    },
  ];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [pipelineStatus, setPipelineStatus] = useState("idle"); // 'idle' | 'running' | 'paused' | 'failed' | 'success'
  const [injectedFailure, setInjectedFailure] = useState("none"); // 'none' | 'unit_tests' | 'pip_audit_cve' | 'registry_denied' | 'k8s_crash'
  const [pipelineLogs, setPipelineLogs] = useState([
    "System ready. Pipeline standing by for Git push event on notes-api repository...",
  ]);

  const stepDetails = useMemo(() => {
    const details = {
      developer: {
        title: "Developer Workstation & Code Quality Verification",
        command: "git commit -m 'feat(notes): add tag filtering and postgres query optimization' && git push origin main",
        outputs: [
          "[local] Running pre-commit hook on notes-api/app.py...",
          "[local] Flake8 linting check passed in 120ms (0 errors).",
          "[local] GPG commit signing key 0x489B1A attached.",
          "[local] Pushing to git@github.com:example/notes-api.git (branch: main).",
        ],
        inspect: {
          repository: "example/notes-api",
          commit: "4b91e70c8a129d38f24b01e9124a87c9103982e1",
          author: "Samarth <samarth@prepspaces.io>",
          branch: "main",
          message: "feat(notes): add tag filtering and postgres query optimization",
        },
      },
      git_push: {
        title: "Version Control Webhook & Concurrency Evaluation",
        command: "POST /repos/example/notes-api/dispatches HTTP/2",
        outputs: [
          "[github] Push event received on refs/heads/main (commit 4b91e70).",
          "[github] Evaluating branch protection: 2 required reviews satisfied.",
          "[github] Concurrency group 'ci-notes-api-main' active; canceling any in-progress superseded runs.",
          "[github] Status check 'Notes API CI' created with status 'pending'.",
        ],
        inspect: {
          event: "push",
          ref: "refs/heads/main",
          concurrencyGroup: "ci-notes-api-main",
          permissionsGranted: "contents: read (least privilege)",
        },
      },
      ci_runner: {
        title: "Ephemeral CI Runner Orchestration",
        command: "runs-on: ubuntu-latest (ephemeral container VM)",
        outputs: [
          "[runner] Requesting clean runner VM from GitHub Actions pool...",
          "[runner] Runner ID: gh-runner-ew1-9482 provisioned (Linux 6.8 x86_64, 2 vCPU, 7GB RAM).",
          "[runner] Step 1: actions/checkout@v4 with minimal read-only token.",
          "[runner] Step 2: actions/setup-python@v5 with python-version: '3.13'.",
          "[runner] Clean virtualenv created; zero residual state from previous runs.",
        ],
        inspect: {
          runner: "ubuntu-latest",
          pythonVersion: "3.13.0",
          isolation: "Hermetic, destroyed on completion",
        },
      },
      tests: {
        title: "Automated Testing Hierarchy: Pytest & PostgreSQL Integration",
        command: "pytest -q tests/test_app.py",
        outputs: [
          "[pytest] Running test suite against disposable test database...",
          "[pytest] tests/test_app.py::test_healthz PASSED [ 20%]",
          "[pytest] tests/test_app.py::test_create_note PASSED [ 40%]",
          "[pytest] tests/test_app.py::test_list_notes_empty PASSED [ 60%]",
          "[pytest] tests/test_app.py::test_note_validation_title_length PASSED [ 80%]",
          "[pytest] tests/test_app.py::test_postgres_tag_filter PASSED [100%]",
          "[pytest] 5 passed in 0.84s (100% statement coverage on app.py).",
        ],
        inspect: {
          framework: "pytest 8.3",
          totalTests: 5,
          passed: 5,
          duration: "0.84s",
          testDb: "disposable postgres:16-alpine container",
        },
      },
      security_scan: {
        title: "Shift-Left Security: pip-audit & Secret Detection",
        command: "pip-audit -r requirements.txt && gitleaks detect",
        outputs: [
          "[audit] pip-audit inspecting 14 installed Python packages against PyPI & OSV databases...",
          "[audit] fastapi: 0.115.0 (No known vulnerabilities).",
          "[audit] uvicorn: 0.31.0 (No known vulnerabilities).",
          "[audit] psycopg2-binary: 2.9.9 (No known vulnerabilities).",
          "[audit] Result: 0 vulnerabilities found in project dependencies.",
          "[gitleaks] Scanning commit diff for private keys, AWS tokens, and DB passwords... Clean (0 leaks).",
        ],
        inspect: {
          auditor: "pip-audit v2.7.3",
          vulnerabilitiesFound: 0,
          secretScanner: "Gitleaks v8.18",
          securityGate: "PASSED (Release Eligible)",
        },
      },
      build_image: {
        title: "Multi-Stage Docker Container Build (Buildx)",
        command: "docker buildx build -t ghcr.io/example/notes-api:ci .",
        outputs: [
          "[docker] Using BuildKit engine with Dockerfile build context...",
          "[docker] Stage 1 (builder): Compiling dependencies in python:3.13-slim.",
          "[docker] Stage 2 (runtime): python:3.13-alpine (non-root UID 10001).",
          "[docker] Stripping pip cache, build compilers, and development headers.",
          "[docker] Final image footprint: 48.2 MB (reduced from 920 MB).",
          "[docker] Generated image digest: sha256:4b91e70c8a129d38f24b01e9124a87c9103982e1...",
        ],
        inspect: {
          baseImage: "python:3.13-alpine",
          user: "appuser (UID 10001, non-root)",
          imageSize: "48.2 MB",
          digest: "sha256:4b91e70c8a129d38f24b01e9124a87c9103982e1",
        },
      },
      container_registry: {
        title: "Publish Immutable Digest to Container Registry (GHCR)",
        command: "docker push ghcr.io/example/notes-api:sha-4b91e70 && cosign sign --yes ghcr.io/example/notes-api@sha256:4b91e70c...",
        outputs: [
          "[ghcr] Authenticating to ghcr.io using scoped permissions: packages: write.",
          "[ghcr] Pushing layers to ghcr.io/example/notes-api:sha-4b91e70 (180ms).",
          "[ghcr] Output recorded: digest=sha256:4b91e70c8a129d38f24b01e9124a87c9103982e1.",
          "[cosign] Generating keyless cryptographic attestation via Sigstore Rekor transparency log.",
          "[provenance] SLSA Level 3 Build Attestation published alongside container image.",
        ],
        inspect: {
          registry: "ghcr.io (GitHub Packages)",
          tag: "sha-4b91e70",
          immutableDigest: "sha256:4b91e70c8a129d38f24b01e9124a87c9103982e1",
          cosignAttested: "true (Sigstore Rekor Log #489210)",
        },
      },
      cd_gitops: {
        title: "GitOps Delivery: Argo CD Configuration Reconciler",
        command: "argocd app sync notes-api-staging",
        outputs: [
          "[gitops] Automation opened PR on platform-config: updated image digest to sha256:4b91e70c.",
          "[gitops] Pull request merged to main in platform-config repository.",
          "[gitops] Argo CD Application Controller detected desired state change in apps/notes-api/overlays/staging.",
          "[gitops] Sync Wave 0: Verifying ConfigMaps and DB Secret connections.",
          "[gitops] Sync Wave 1: Applying updated Deployment manifest with immutable digest.",
          "[gitops] SyncStatus changed from OutOfSync to Synced.",
        ],
        inspect: {
          gitRepo: "https://github.com/example/platform-config",
          appPath: "apps/notes-api/overlays/staging",
          syncPolicy: "automated: prune=true, selfHeal=true",
          healthStatus: "Progressing",
        },
      },
      kubernetes: {
        title: "Kubernetes Cluster Scheduling & Zero-Downtime Rollout",
        command: "kubectl rollout status deployment/notes-api -n notes",
        outputs: [
          "[k8s] Kubelet pulling ghcr.io/example/notes-api@sha256:4b91e70c on worker node-2...",
          "[k8s] Pod notes-api-6f9b8c-kz92l created. Evaluating probes...",
          "[k8s] GET /healthz: 200 OK (Process alive).",
          "[k8s] GET /readyz: 200 OK (Database connection pool verified).",
          "[k8s] Pod marked Ready. Ingress endpoints updated.",
          "[k8s] Graceful termination: SIGTERM sent to retiring v1 Pod (draining connections for 30s).",
          "[k8s] Deployment successfully rolled out without dropping any connections.",
        ],
        inspect: {
          replicas: "3 / 3 Ready",
          strategy: "RollingUpdate (maxSurge=1, maxUnavailable=0)",
          readinessProbe: "HTTP GET /readyz:8000 (Passed)",
          gracePeriod: "30 seconds",
        },
      },
      production: {
        title: "Production Telemetry & Verifiable Zero Downtime",
        command: "curl -I https://notes.enterprise.io/healthz",
        outputs: [
          "HTTP/2 200",
          "server: envoy-ingress",
          "content-type: application/json",
          "{\"status\":\"healthy\",\"version\":\"sha-4b91e70\",\"db_latency_ms\":1.4}",
          "[telemetry] Edge Ingress 5xx error rate: 0.00% across 1,000 req/sec.",
          "[telemetry] DORA Lead Time: 3 minutes 42 seconds from commit to live traffic.",
          "[telemetry] Invariant satisfied: Release verified at every gate before live traffic shift.",
        ],
        inspect: {
          service: "notes-api",
          liveDigest: "sha256:4b91e70c8a129d38f24b01e9124a87c9103982e1",
          trafficServed: "100%",
          errorRate: "0.00%",
          doraLeadTime: "3m 42s",
        },
      },
    };
    return details[pipelineSteps[currentStepIndex].id];
  }, [currentStepIndex]);

  const handleRunFullPipeline = () => {
    setPipelineStatus("running");
    setCurrentStepIndex(0);
    setPipelineLogs(["[trigger] Full automated Notes API pipeline initiated from Developer commit..."]);

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      if (step >= pipelineSteps.length) {
        clearInterval(interval);
        setPipelineStatus("success");
        setPipelineLogs((prev) => [
          ...prev,
          "🎉 [SUCCESS] Notes API pipeline reached 100% production with zero downtime!",
        ]);
        return;
      }

      // Check injected failures
      if (injectedFailure === "unit_tests" && step === 3) {
        clearInterval(interval);
        setPipelineStatus("failed");
        setPipelineLogs((prev) => [
          ...prev,
          "❌ [QUALITY GATE FAILED] Pytest failed on tests/test_app.py! Invariant violated: pipeline halts before build.",
        ]);
        return;
      }

      if (injectedFailure === "pip_audit_cve" && step === 4) {
        clearInterval(interval);
        setPipelineStatus("failed");
        setPipelineLogs((prev) => [
          ...prev,
          "❌ [SECURITY GATE BLOCKED] pip-audit detected CVE-2026-3819 (CRITICAL) in dependency! Image publication denied.",
        ]);
        return;
      }

      if (injectedFailure === "registry_denied" && step === 6) {
        clearInterval(interval);
        setPipelineStatus("failed");
        setPipelineLogs((prev) => [
          ...prev,
          "❌ [AUTH ERROR] Push to GHCR denied: Missing 'packages: write' permission in workflow token.",
        ]);
        return;
      }

      if (injectedFailure === "k8s_crash" && step === 8) {
        clearInterval(interval);
        setPipelineStatus("failed");
        setPipelineLogs((prev) => [
          ...prev,
          "❌ [READINESS PROBE FAILED] Pod /readyz returned 503 (DB unreachable)! Kubernetes halted rollout; old pods still serving.",
        ]);
        return;
      }

      setCurrentStepIndex(step);
      setPipelineLogs((prev) => [
        ...prev,
        `[step ${step + 1}/${pipelineSteps.length}] Passed ${pipelineSteps[step - 1].name} -> Entering ${pipelineSteps[step].name}...`,
      ]);
    }, 1100);
  };

  const handleNextStep = () => {
    if (currentStepIndex < pipelineSteps.length - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      setPipelineLogs((prev) => [
        ...prev,
        `[manual] Advanced to Step ${nextIndex + 1}: ${pipelineSteps[nextIndex].name}`,
      ]);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      setPipelineLogs((prev) => [
        ...prev,
        `[manual] Reverted view to Step ${prevIndex + 1}: ${pipelineSteps[prevIndex].name}`,
      ]);
    }
  };

  const handleResetPipeline = () => {
    setPipelineStatus("idle");
    setCurrentStepIndex(0);
    setPipelineLogs(["System reset. Notes API pipeline standing by for new run..."]);
  };

  // =========================================================================
  // SIMULATOR 2: ARGO CD SYNC & DRIFT TRIAGE SANDBOX (NOTES API)
  // Git Repo (Desired) vs Live Cluster (Observed State)
  // =========================================================================
  const [gitReplicas, setGitReplicas] = useState(3);
  const [gitImageDigest, setGitImageDigest] = useState("sha256:4b91e70c8a129d38f24b");
  const [gitCpuLimit, setGitCpuLimit] = useState("500m");

  const [clusterReplicas, setClusterReplicas] = useState(3);
  const [clusterImageDigest, setClusterImageDigest] = useState("sha256:4b91e70c8a129d38f24b");
  const [clusterCpuLimit, setClusterCpuLimit] = useState("500m");

  const [selfHealEnabled, setSelfHealEnabled] = useState(false);
  const [autoPruneEnabled, setAutoPruneEnabled] = useState(false);
  const [activeSyncWave, setActiveSyncWave] = useState(0);
  const [syncHistory, setSyncHistory] = useState([
    "Argo CD tracking https://github.com/example/platform-config.git at apps/notes-api/overlays/staging.",
  ]);

  const isDrifted =
    gitReplicas !== clusterReplicas ||
    gitImageDigest !== clusterImageDigest ||
    gitCpuLimit !== clusterCpuLimit;

  const handleManualClusterTamper = (field, val) => {
    if (field === "replicas") setClusterReplicas(val);
    if (field === "image") setClusterImageDigest(val);
    if (field === "cpu") setClusterCpuLimit(val);

    setSyncHistory((prev) => [
      `⚠️ [DRIFT DETECTED] Rogue manual cluster mutation via direct kubectl: ${field} changed to '${val}'. Status changed to OutOfSync!`,
      ...prev,
    ]);

    if (selfHealEnabled) {
      setTimeout(() => {
        if (field === "replicas") setClusterReplicas(gitReplicas);
        if (field === "image") setClusterImageDigest(gitImageDigest);
        if (field === "cpu") setClusterCpuLimit(gitCpuLimit);
        setSyncHistory((prev) => [
          `⚡ [SELF-HEAL RECONCILED] Argo CD selfHeal detected drift and re-applied Git declarative state: ${field} restored!`,
          ...prev,
        ]);
      }, 900);
    }
  };

  const handleArgoSync = () => {
    setSyncHistory((prev) => [
      `🔄 [SYNC] Initiating manual Argo CD sync for Application 'notes-api-staging'...`,
      ...prev,
    ]);

    setActiveSyncWave(1);
    setTimeout(() => {
      setActiveSyncWave(2);
      setClusterReplicas(gitReplicas);
      setClusterImageDigest(gitImageDigest);
      setClusterCpuLimit(gitCpuLimit);
      setSyncHistory((prev) => [
        `✅ [SYNC COMPLETE] Cluster reconciled with Git repository. Status: Synced & Healthy. Live state matches commit digest.`,
        ...prev,
      ]);
    }, 800);
  };

  // =========================================================================
  // SIMULATOR 3: DEVSECOPS & PRODUCTION CI/CD FAILURE GAMEDAY
  // 5 Realistic Incidents
  // =========================================================================
  const gamedayScenarios = moduleData?.scenarios || [];

  const [activeGamedayIndex, setActiveGamedayIndex] = useState(0);
  const [selectedGamedayChoice, setSelectedGamedayChoice] = useState(null);
  const currentScenario = gamedayScenarios[activeGamedayIndex];

  // =========================================================================
  // CURRICULUM THEORY: 10 COMPREHENSIVE PRODUCTION TOPICS (UNIVERSITY-INFORMED)
  // Aligned with Cornell CS 5150, Cambridge, OWASP, and official docs
  // =========================================================================
  const curriculumTopics = useMemo(
    () => [
      {
        id: "pipeline_end_to_end",
        title: "1. The End-to-End Delivery Pipeline & The Invariant",
        badge: "Systems & Invariant",
        icon: Activity,
        summary:
          "CI/CD connects a developer's commit to a tested, versioned, deployable release. Master the end-to-end stages, the distinction between CI, Continuous Delivery, and Continuous Deployment, and the fundamental pipeline invariant.",
        academicSource:
          "Cornell CS 5150: Software Engineering (Release Management) & Cambridge Software and Security Engineering",
        details: [
          {
            heading: "The End-to-End Pipeline Stages",
            body: "A robust software delivery system follows a strict progression:\n1. Developer: Changes code, adds tests, commits and pushes to Git.\n2. Source Control: Branching, pull requests, and peer code review.\n3. CI (Verify): Linting, unit tests, integration tests with databases, and security dependency checks.\n4. Build and Publish: Container image compilation, container registry push, immutable SHA-256 digest generation, and build metadata attestations.\n5. CD (Deliver): Update deployment configuration repository, approval gates, and GitOps reconciliation.\n6. Kubernetes: Pod scheduling, readiness probe verification, monitoring, and automated recovery.",
          },
          {
            heading: "CI vs Continuous Delivery vs Continuous Deployment",
            body: "These concepts answer fundamentally different operational questions:\n- Continuous Integration (CI): 'Does the change meet build and test requirements?' Automates rapid feedback on pull requests.\n- Continuous Delivery (CD): 'Is a verified release ready to deploy?' Code is automatically tested, packaged, and staged, but promotion to production requires a human release decision or approval gate.\n- Continuous Deployment: 'Can a qualifying change be released automatically?' Every commit that passes verification gates flows directly to production with zero manual intervention.",
          },
          {
            heading: "The Most Important Pipeline Invariant",
            body: "A release pipeline must NOT proceed merely because a command was executed! It should proceed ONLY when the required previous stage succeeded and produced the expected evidence:\n- Tests must pass before an image is eligible for release.\n- Security policy checks must pass before publication.\n- The image must be published under an immutable content digest (`@sha256:...`).\n- Deployment health must be evaluated independently from whether the deployment command returned exit code 0.",
          },
        ],
        codeSnippet: `# Continuous Delivery vs Deployment Pipeline Governance
# Pipeline Invariant: Every gate must verify cryptographic evidence before promoting!
stages:
  - verify_source       # Linting, unit tests, pip-audit
  - build_artifact      # OCI container image creation
  - publish_digest      # Push to GHCR & capture immutable sha256 digest
  - deploy_staging      # GitOps sync to staging environment
  - manual_approval     # Continuous Delivery gate (omitted in Continuous Deployment)
  - deploy_production   # GitOps sync to production Kubernetes cluster`,
      },
      {
        id: "ci_tools_compared",
        title: "2. CI/CD Tools Compared: GitHub Actions, Jenkins, GitLab & Argo CD",
        badge: "Tool Architecture",
        icon: Terminal,
        summary:
          "Modern engineering uses different tools for different responsibilities. Compare GitHub Actions, Jenkins, GitLab CI/CD, and Argo CD across pipeline definitions, runner infrastructure, secrets, and artifacts.",
        academicSource:
          "Official GitHub Actions, Jenkins, GitLab, and Argo CD Architectural Guides",
        details: [
          {
            heading: "Core Roles in Modern Infrastructure",
            body: "- GitHub Actions: Event-driven workflows defined in `.github/workflows/*.yml`. Ideal when source code is hosted on GitHub, with native OIDC cloud authentication and hosted runners.\n- Jenkins: Highly customizable automation server defined in a `Jenkinsfile`. Ideal for on-premises enterprise infrastructure, requiring team maintenance of controllers, agent pools, and plugins.\n- GitLab CI/CD: Native GitLab integration defined in `.gitlab-ci.yml`. Pipeline stages, Auto DevOps, and DAG execution (`needs:`) managed via GitLab Runners.\n- Argo CD: Kubernetes continuous-delivery controller based on GitOps. Argo CD does not run tests or build images; it continuously reconciles declarative Git manifests with live Kubernetes clusters.",
          },
          {
            heading: "Which Combination Should You Learn First?",
            body: "- GitHub Actions + Argo CD: The industry-standard modern path for cloud-native Kubernetes delivery.\n- Jenkins + Argo CD: Common in traditional enterprises transitioning legacy monoliths to Kubernetes.\n- GitLab CI/CD + Argo CD: Preferred by organizations hosting end-to-end DevOps on self-managed GitLab instances.",
          },
        ],
        codeSnippet: `# Architectural Tool Matrix Comparison
# Tool              | Pipeline File            | Execution Unit   | Runner Infrastructure | Secrets Model
# ------------------|--------------------------|------------------|-----------------------|-----------------------
# GitHub Actions    | .github/workflows/*.yml  | Job & Step       | Hosted/Ephemeral VM   | Repo Secrets & OIDC
# Jenkins           | Jenkinsfile              | Stage & Step     | Controller/Agent Pods | Jenkins Credentials
# GitLab CI/CD      | .gitlab-ci.yml           | Stage & Job      | GitLab Runners (k8s)  | CI/CD Variables
# Argo CD (CD only) | Application CRD (YAML)   | Reconciliation   | In-Cluster Operator   | SealedSecrets/Vault`,
      },
      {
        id: "pipeline_stages",
        title: "3. Pipeline Stages: Source Control & The Testing Hierarchy",
        badge: "Testing Hierarchy",
        icon: CheckCircle2,
        summary:
          "Different tests catch different categories of failure. Understand the testing pyramid for the Notes API: linting, unit tests, integration tests with PostgreSQL, smoke tests, and performance benchmarks.",
        academicSource:
          "Cornell CS 5150: Software Engineering & Martin Fowler Test Pyramid",
        details: [
          {
            heading: "Source Control & Pull Request Policies",
            body: "Never allow direct, unreviewed pushes to production branches! A robust engineering workflow enforces:\n- Pull requests run automated test matrices and security audits.\n- Merging to `main` creates an immutable candidate build.\n- Deployment configuration is updated only after candidate images pass verification.\n- Branch protection rules require at least two approving reviews and green CI checks.",
          },
          {
            heading: "The Testing Pyramid for the Notes API",
            body: "1. Linting & Static Analysis: Flake8 and Black verify Python formatting and detect common syntax blunders.\n2. Unit Tests: Test isolated functions (e.g. note title validation, character limit rules) using Pytest in < 1 second.\n3. Integration Tests: Test API endpoints against a real disposable PostgreSQL database to verify transactions, indexes, and constraints.\n4. API & Smoke Tests: Query `/healthz` and `/notes` against deployed staging instances.\n5. End-to-End (E2E) Tests: Simulate complete user journeys: create note $\\rightarrow$ search by tag $\\rightarrow$ delete note.\n6. Performance Tests: Measure p95/p99 API latency under 1,000 req/sec load.",
          },
        ],
        codeSnippet: `# Notes API Pytest Suite (tests/test_app.py)
import pytest
from app import app, get_db_connection

def test_healthz():
    client = app.test_client()
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json == {"status": "ok"}

def test_create_and_retrieve_note():
    client = app.test_client()
    # 1. Create Note
    res = client.post("/notes", json={"title": "DevOps", "body": "Study CI/CD"})
    assert res.status_code == 201
    note_id = res.json["id"]
    
    # 2. Retrieve Note from PostgreSQL
    get_res = client.get(f"/notes/{note_id}")
    assert get_res.status_code == 200
    assert get_res.json["title"] == "DevOps"`,
      },
      {
        id: "security_scanning",
        title: "4. Shift-Left Security: pip-audit, Secrets & OWASP CI/CD Guidance",
        badge: "DevSecOps",
        icon: ShieldCheck,
        summary:
          "Security checks belong inside CI because they can block unsafe releases before deployment. Master dependency vulnerability auditing with pip-audit, secret detection, and OWASP CI/CD protections.",
        academicSource:
          "OWASP CI/CD Security Cheat Sheet & Cambridge Software and Security Engineering",
        details: [
          {
            heading: "Core Automated Security Controls in CI",
            body: "- Dependency Auditing: Tools like `pip-audit` check Python packages against PyPI and Open Source Vulnerabilities (OSV) databases to prevent vulnerable libraries from entering builds.\n- Secret Scanning: High-entropy scanners like Gitleaks and TruffleHog inspect git commit trees to block committed credentials, AWS keys, and database passwords before they reach remote repositories.\n- Container Image Scanning: Trivy scans compiled OCI images for OS package vulnerabilities (dpkg/apk) and misconfigurations.\n- Provenance & Attestations: Cryptographic evidence linking build artifacts to source commits.",
          },
          {
            heading: "OWASP CI/CD Security Principles",
            body: "CI/CD systems are high-value targets for attackers. The OWASP CI/CD Cheat Sheet emphasizes:\n1. Workflows are production assets; protect workflow definitions with branch protection.\n2. Apply least privilege to execution tokens (`permissions: contents: read`).\n3. Never run untrusted pull request code with privileged secrets or triggers.",
          },
        ],
        codeSnippet: `# Automated Security Gate Commands
# 1. Audit Python dependencies against known CVEs
python -m pip install pip-audit
pip-audit -r requirements.txt --desc on

# 2. Scan Git history for committed API tokens and secrets
gitleaks detect --source . --verbose

# 3. Scan compiled container image for OS-level vulnerabilities
trivy image --severity HIGH,CRITICAL --exit-code 1 ghcr.io/example/notes-api:ci`,
      },
      {
        id: "artifacts_and_caches",
        title: "5. Artifacts, Caches, SBOM & Provenance",
        badge: "Supply Chain",
        icon: Package,
        summary:
          "A cache is a performance optimization, not a trusted release artifact. Learn the critical terminology: build artifacts, caches, container images, registries, SBOMs, and cryptographic provenance.",
        academicSource:
          "OpenSSF SLSA Specification & GitHub Artifact Attestations Documentation",
        details: [
          {
            heading: "Taxonomy of Build Outputs",
            body: "- Build Artifact: A file produced by a pipeline (e.g. compiled binary, release tarball).\n- Pipeline Artifact: An output retained or passed between jobs (e.g. JUnit XML test results, coverage HTML).\n- Cache: Reusable data intended to speed up subsequent jobs (e.g. `~/.cache/pip`, `node_modules/`). Caches are non-deterministic and can be deleted at any time without affecting build correctness.\n- Container Image: Packaged application code and runtime dependencies.\n- SBOM (Software Bill of Materials): Machine-readable inventory of all packages, dependencies, and licenses.\n- Provenance: Cryptographic attestation linking an artifact to the exact source commit, runner, and workflow.",
          },
          {
            heading: "Tags vs Immutable Content Digests",
            body: "Never rely on `:latest` or mutable tags for production deployments! A tag like `:v1.2` is a moving pointer that can be overwritten or drift across cluster nodes. Production Kubernetes manifests must ALWAYS reference immutable SHA-256 digests (`ghcr.io/org/notes-api@sha256:...`) to guarantee bit-for-bit mathematical reproducibility.",
          },
        ],
        codeSnippet: `# Generate SBOM and Capture Immutable Digest
# 1. Build and capture registry SHA-256 digest
docker buildx build --push \
  -t ghcr.io/example/notes-api:sha-4b91e70 \
  --output type=image,name=ghcr.io/example/notes-api,push-by-digest=true .

# 2. Generate Software Bill of Materials (SBOM) with Syft
syft ghcr.io/example/notes-api:sha-4b91e70 -o spdx-json=notes-sbom.json

# 3. Pin in Kubernetes manifest using exact immutable digest:
# image: ghcr.io/example/notes-api@sha256:4b91e70c8a129d38f24b01e9124a87c9103982e1`,
      },
      {
        id: "github_actions_notes_api",
        title: "6. GitHub Actions Implementation: Verification & Publishing",
        badge: "GitHub Actions",
        icon: Terminal,
        summary:
          "Step-by-step implementation of the Notes API delivery pipeline in GitHub Actions: the 'verify' test job, least privilege token permissions, concurrency cancellation, and the 'publish' job.",
        academicSource:
          "Official GitHub Actions Workflow Syntax & Docker Buildx Integration Guide",
        details: [
          {
            heading: "Workflow Structure (.github/workflows/ci.yml)",
            body: "The workflow runs on pushes to `main` and all pull requests. Key architectural settings:\n- `permissions: contents: read`: Grants minimal read permissions for repository checkout.\n- `concurrency: group: ... cancel-in-progress: true`: Automatically cancels outdated CI runs when new commits are pushed to the same PR, conserving runner resources.\n- `pytest -q`: Fails the build immediately if any unit or integration test fails.\n- `pip-audit -r requirements.txt`: Fails the build if vulnerable dependencies are detected.",
          },
          {
            heading: "The Publish Job & The 'needs: verify' Invariant",
            body: "The `publish` job runs ONLY on merges to `main` and depends on `needs: verify`. If testing or auditing fails, the publishing job never executes! It configures Docker Buildx, logs into GHCR, builds the production container, and outputs the resulting immutable digest.",
          },
        ],
        codeSnippet: `# .github/workflows/ci.yml (Notes API Complete Pipeline)
name: Notes API CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-\${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    name: Test and scan
    runs-on: ubuntu-latest
    steps:
      - name: Check out source
        uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.13"

      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          python -m pip install -r requirements.txt
          python -m pip install pytest pip-audit

      - name: Run tests
        run: pytest -q

      - name: Audit dependencies
        run: pip-audit -r requirements.txt

      - name: Build container image
        run: docker build -t notes-api:ci .

  publish:
    name: Publish container image
    needs: verify
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      image: \${{ steps.image.outputs.name }}
      digest: \${{ steps.build.outputs.digest }}
    steps:
      - name: Check out source
        uses: actions/checkout@v4

      - name: Normalize image name
        id: image
        shell: bash
        run: |
          image="ghcr.io/\${GITHUB_REPOSITORY,,}"
          echo "name=$image" >> "$GITHUB_OUTPUT"

      - name: Set up Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to GHCR
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: Build and push
        id: build
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            \${{ steps.image.outputs.name }}:sha-\${{ github.sha }}`,
      },
      {
        id: "jenkins_notes_api",
        title: "7. Enterprise Jenkins Pipeline: Declarative Jenkinsfile",
        badge: "Jenkins",
        icon: Server,
        summary:
          "How the same delivery concepts look in Jenkins. Master the Declarative Jenkinsfile syntax, stage ordering, post-build actions, credential binding, and distributed agent pools.",
        academicSource:
          "Jenkins Official Pipeline Reference & Carnegie Mellon 17-645",
        details: [
          {
            heading: "Declarative Pipeline Architecture",
            body: "Jenkins stores pipeline logic in a `Jenkinsfile` committed alongside code in Git. Key directives:\n- `agent any`: Instructs the Jenkins Controller to schedule the build on an available agent node.\n- `options { timestamps(); disableConcurrentBuilds() }`: Prevents overlapping builds and formats console output.\n- `stages { ... }`: Groups tasks into discrete reviewable milestones (Checkout, Install dependencies, Test, Dependency audit, Build image).\n- `post { always { ... } }`: Guaranteed notification block for Slack or email reporting.",
          },
          {
            heading: "Production Jenkins Considerations",
            body: "In production, never use `agent any` on the Controller. Configure the Kubernetes plugin to spin up disposable container pods (Maven, Python, Docker-in-Docker) that are terminated after each build.",
          },
        ],
        codeSnippet: `// Jenkinsfile (Notes API Verification Pipeline)
pipeline {
    agent any
    options {
        timestamps()
        disableConcurrentBuilds()
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Install dependencies') {
            steps {
                sh '''
                python3 -m pip install --upgrade pip
                python3 -m pip install -r requirements.txt
                python3 -m pip install pytest pip-audit
                '''
            }
        }
        stage('Test') {
            steps {
                sh 'pytest -q'
            }
        }
        stage('Dependency audit') {
            steps {
                sh 'pip-audit -r requirements.txt'
            }
        }
        stage('Build image') {
            steps {
                sh 'docker build -t notes-api:ci .'
            }
        }
    }
    post {
        always {
            echo 'CI run finished. Review stage results.'
        }
        failure {
            echo 'Pipeline failed! Invariant enforced: release aborted.'
        }
    }
}`,
      },
      {
        id: "gitlab_notes_api",
        title: "8. GitLab CI/CD: Stages, Runners & Cache Configuration",
        badge: "GitLab CI",
        icon: GitBranch,
        summary:
          "Implement the Notes API pipeline in `.gitlab-ci.yml`. Understand stage execution, caching dependencies across jobs, runner environments, and passing artifacts.",
        academicSource:
          "Official GitLab CI/CD Documentation & Imperial College London Systems Engineering",
        details: [
          {
            heading: ".gitlab-ci.yml Architecture",
            body: "- `stages: [verify, build]`: Defines sequential execution phases. All jobs in `verify` must complete before `build` begins.\n- `variables: PIP_CACHE_DIR`: Specifies local cache location to avoid re-downloading Python wheels.\n- `image: python:3.13`: Declares the container environment for running Pytest and pip-audit.\n- `image: docker:cli`: Spawns a lightweight Docker client connected to the runner's Docker daemon.",
          },
          {
            heading: "Cache vs Artifacts in GitLab",
            body: "The `PIP_CACHE_DIR` is strictly a performance enhancement. The build will succeed even if the cache is purged. Artifacts, on the other hand, are durable outputs passed downstream to deployment jobs.",
          },
        ],
        codeSnippet: `# .gitlab-ci.yml (Notes API Pipeline)
stages:
  - verify
  - build

variables:
  PIP_CACHE_DIR: "$CI_PROJECT_DIR/.cache/pip"

cache:
  paths:
    - .cache/pip/

test_and_audit:
  stage: verify
  image: python:3.13
  script:
    - python -m pip install --upgrade pip
    - python -m pip install -r requirements.txt
    - python -m pip install pytest pip-audit
    - pytest -q
    - pip-audit -r requirements.txt

build_image:
  stage: build
  image: docker:cli
  services:
    - docker:dind
  script:
    - docker build -t notes-api:ci .`,
      },
      {
        id: "gitops_and_argocd",
        title: "9. GitOps Doctrine: Separating CI from CD & Argo CD",
        badge: "GitOps Doctrine",
        icon: RefreshCw,
        summary:
          "CI and CD have distinct responsibilities. GitOps uses Git as the single source of truth for desired cluster state. Learn the platform-config repository layout and Argo CD Application tracking.",
        academicSource:
          "CNCF OpenGitOps Standard & Argo CD Official Documentation",
        details: [
          {
            heading: "Separating CI from GitOps CD Responsibilities",
            body: "- CI System (GitHub Actions / Jenkins / GitLab): Runs tests and scans, builds container images, publishes immutable digests to GHCR, and proposes deployment updates.\n- Git Configuration Repository (`platform-config`): Stores desired Kubernetes manifests (base and environment overlays for staging and production).\n- Argo CD Controller: Continuously polls the Git configuration repository and reconciles the live Kubernetes cluster to match declared manifests.",
          },
          {
            heading: "Repository Separation for the Notes API",
            body: "A clean enterprise architecture maintains two separate repositories:\n1. Application Repository (`notes-api`): Source code, Dockerfile, tests, `.github/workflows/ci.yml`.\n2. Platform Config Repository (`platform-config`):\n   - `apps/notes-api/base/` (deployment.yaml, service.yaml)\n   - `apps/notes-api/overlays/staging/`\n   - `apps/notes-api/overlays/production/`",
          },
        ],
        codeSnippet: `# Argo CD Application CRD (notes-api-staging)
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: notes-api-staging
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/YOUR_ORG/platform-config.git
    targetRevision: main
    path: apps/notes-api/overlays/staging
  destination:
    server: https://kubernetes.default.svc
    namespace: notes
  syncPolicy:
    automated:
      prune: true      # Automatically delete resources removed from Git
      selfHeal: true   # Automatically revert rogue manual cluster changes
    syncOptions:
      - CreateNamespace=true`,
      },
      {
        id: "secure_release_automation",
        title: "10. Secure Release Automation: Least Privilege & OIDC Federation",
        badge: "Pipeline Security",
        icon: Lock,
        summary:
          "A pipeline that publishes images and deploys applications has significant privileges. Treat it as part of your production security boundary. Master least privilege and OIDC federation.",
        academicSource:
          "OWASP CI/CD Security Cheat Sheet & GitHub Security Hardening for Workflows",
        details: [
          {
            heading: "Least Privilege Token Permissions",
            body: "Always start workflows with minimal permissions:\n`permissions: contents: read`\nGrant `packages: write` only to the specific job that publishes container images, and grant deployment-specific permissions only to the job that coordinates rollouts.",
          },
          {
            heading: "Defending Against Untrusted Pull Requests",
            body: "Be exceptionally careful with workflows triggered by public pull requests:\n- Never expose production secrets to untrusted forks.\n- Avoid `pull_request_target` with unsafe checkout patterns (`ref: ${{ github.event.pull_request.head.sha }}`). That pattern runs untrusted PR code with the repository's privileged write tokens, enabling credential theft.\n- Use standard `on: pull_request` which runs with a strictly read-only token.",
          },
          {
            heading: "Short-Lived Cloud Credentials via OIDC Federation",
            body: "Never store permanent, static AWS Access Keys or GCP JSON service account keys in CI/CD secrets. Use OpenID Connect (OIDC) federation: the CI runner exchanges a short-lived, cryptographically signed JWT token directly with AWS STS or GCP Workload Identity for temporary credentials that expire automatically.",
          },
        ],
        codeSnippet: `# Secretless AWS Deployment via OIDC Federation (No Static Keys!)
name: deploy-notes-api
on:
  push:
    branches: [main]

permissions:
  id-token: write  # Required for requesting OIDC JWT token
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Check out configuration
        uses: actions/checkout@v4

      - name: Configure AWS Credentials via OIDC
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/NotesApiDeploymentRole
          aws-region: us-east-1
          audience: https://github.com/YOUR_ORG`,
      },
    ],
    []
  );

  // =========================================================================
  // MASTERY ASSESSMENT QUESTIONS (15 IN-DEPTH PRODUCTION QUESTIONS)
  // Aligned with Cornell CS 5150, Cambridge, and OWASP
  // =========================================================================
  const masteryQuestions = moduleData?.quiz || [];

    if (loading) {
    return <ModuleLoadingSkeleton track="devops" currentModuleId="cicd" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="devops" currentModuleId="cicd" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#111111] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* TOP NAVIGATION & MODULE SWITCHER */}
        <ModuleNav
          track="devops"
          currentModuleId="cicd"
        />

        {/* HERO SECTION */}
        <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10 mb-10">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 text-xs font-bold text-[#555555] mb-3">
              <RefreshCw size={14} />
              <span>Continuous Integration, Delivery, GitOps & Release Engineering</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#111111] leading-tight">
              Module 6 — CI/CD & GitOps
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#555555] leading-relaxed font-sans">
              CI/CD is the automation system that takes software from a developer's commit to a tested, versioned, deployable release.{" "}
              <strong className="text-[#111111] font-semibold">
                The objective is not merely to automate commands. It is to make every release repeatable, traceable, testable and recoverable.
              </strong>{" "}
              Grounded in software engineering foundations from{" "}
              <span className="font-semibold text-[#111111]">Cornell CS 5150</span>,{" "}
              <span className="font-semibold text-[#111111]">Cambridge Software & Security Engineering</span>,{" "}
              <span className="font-semibold text-[#111111]">OWASP CI/CD Guidance</span>, and official GitHub Actions, Jenkins, GitLab CI, and Argo CD documentation.
            </p>
          </div>

          {/* TAB BAR NAVIGATION */}
          <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E5E5E5] pb-3">
            {[
              { id: "theory", label: "Curriculum & Theory (10 Topics)", icon: BookOpen },
              { id: "pipeline-lab", label: "Lab 1: Notes API End-to-End Pipeline", icon: Activity },
              { id: "argocd-lab", label: "Lab 2: Argo CD Sync & Drift Triage", icon: RefreshCw },
              { id: "devsecops-gameday", label: "Lab 3: DevSecOps Incident GameDay", icon: ShieldAlert },
              { id: "mastery", label: "Mastery Assessment (15 Questions)", icon: CheckCircle2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]/80 border border-[#E5E5E5]"
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* TAB 1: THEORY & CURRICULUM (10 TOPICS)                             */}
        {/* =================================================================== */}
        {activeTab === "theory" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
            {/* TOPICS SIDEBAR */}
            <div className="lg:col-span-4 space-y-2">
              <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#555555] font-mono">
                Curriculum Topics (10)
              </div>
              {curriculumTopics.map((topic, idx) => {
                const Icon = topic.icon;
                const isSelected = selectedTopic === idx;
                return (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopic(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                      isSelected
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white hover:bg-white border-[#E5E5E5]/80 text-[#111111]"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isSelected
                          ? "bg-[#111111] text-white"
                          : "bg-[#F4F4F5] text-[#555555]"
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                            isSelected
                              ? "bg-[#262626] text-[#C2410C]"
                              : "bg-[#F4F4F5] text-[#555555]"
                          }`}
                        >
                          {topic.badge}
                        </span>
                      </div>
                      <h4
                        className={`text-sm font-bold mt-1 truncate ${
                          isSelected ? "text-white" : "text-[#111111]"
                        }`}
                      >
                        {topic.title}
                      </h4>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* TOPIC CONTENT DISPLAY */}
            <div className="lg:col-span-8">
              {curriculumTopics[selectedTopic] && (
                <div className="rounded-xl border border-[#E5E5E5]/90 bg-white p-6 sm:p-10 space-y-8">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5] text-xs font-bold font-mono uppercase mb-3">
                      {curriculumTopics[selectedTopic].badge}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
                      {curriculumTopics[selectedTopic].title}
                    </h2>
                    <p className="mt-3 text-[#555555] text-sm sm:text-base leading-relaxed">
                      {curriculumTopics[selectedTopic].summary}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-xs font-mono text-[#555555] bg-[#FAFAFA] border border-[#E5E5E5] p-2.5 rounded-xl">
                      <BookOpen size={14} className="text-[#C2410C] shrink-0" />
                      <span>
                        Academic Source:{" "}
                        <strong className="text-[#111111]">
                          {curriculumTopics[selectedTopic].academicSource}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* DEEP DIVE DETAILS */}
                  <div className="space-y-6 pt-4 border-t border-[#E5E5E5]">
                    {curriculumTopics[selectedTopic].details.map((detail, dIdx) => (
                      <div
                        key={dIdx}
                        className="rounded-xl border border-[#E5E5E5]/70 bg-[#FAFAFA]/50 p-5"
                      >
                        <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                          <CheckCircle size={16} className="text-[#C2410C]" />
                          <span>{detail.heading}</span>
                        </h3>
                        <p className="mt-2 text-sm text-[#555555] leading-relaxed whitespace-pre-line font-sans">
                          {detail.body}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* CODE SNIPPET BOX */}
                  {curriculumTopics[selectedTopic].codeSnippet && (
                    <div className="rounded-xl border border-[#111111] bg-[#111111] overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-[#111111] border-b border-[#111111] text-xs font-mono text-neutral-400">
                        <div className="flex items-center gap-2">
                          <FileCode size={14} className="text-[#C2410C]" />
                          <span>Production Manifest / Pipeline Code</span>
                        </div>
                        <button
                          onClick={() =>
                            handleCopyCode(
                              selectedTopic,
                              curriculumTopics[selectedTopic].codeSnippet
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] text-neutral-300 hover:text-white transition"
                        >
                          {copiedCodeId === selectedTopic ? (
                            <>
                              <Check size={12} className="text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>Copy code</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-5 text-xs sm:text-sm font-mono text-neutral-200 overflow-x-auto leading-relaxed">
                        <code>{curriculumTopics[selectedTopic].codeSnippet}</code>
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: LAB 1 - NOTES API END-TO-END PIPELINE SIMULATOR             */}
        {/* =================================================================== */}
        {activeTab === "pipeline-lab" && (
          <div className="space-y-8 mb-16">
            {/* INTRO BANNER */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                    Interactive Production Simulator • Lab 1
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                    Notes API End-to-End GitOps CI/CD Pipeline
                  </h2>
                  <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                    Step through the ten-stage production lifecycle for the Notes API:{" "}
                    <strong>Developer</strong> → <strong>Git Push</strong> → <strong>CI Runner</strong> →{" "}
                    <strong>Pytest</strong> → <strong>pip-audit & Gitleaks</strong> → <strong>Docker Buildx</strong> →{" "}
                    <strong>GHCR Registry</strong> → <strong>Argo CD GitOps</strong> → <strong>Kubernetes</strong> →{" "}
                    <strong>Production</strong>. Test automated rollouts or inject failure gates.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleRunFullPipeline}
                    disabled={pipelineStatus === "running"}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#111111] disabled:opacity-50 transition"
                  >
                    <Play size={14} />
                    <span>Run Full Pipeline</span>
                  </button>
                  <button
                    onClick={handleResetPipeline}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] px-3.5 py-2.5 text-xs font-bold text-[#555555] hover:bg-[#E5E5E5] transition"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* FAILURE INJECTION CONTROLS */}
              <div className="mt-6 pt-5 border-t border-[#E5E5E5] flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold text-[#555555] flex items-center gap-1.5 font-mono">
                  <Sliders size={13} className="text-[#C2410C]" />
                  <span>Failure Injection Mode:</span>
                </span>
                {[
                  { id: "none", label: "Normal (Happy Path)" },
                  { id: "unit_tests", label: "Break Pytest" },
                  { id: "pip_audit_cve", label: "pip-audit CVE Block" },
                  { id: "registry_denied", label: "Missing packages:write" },
                  { id: "k8s_crash", label: "DB /readyz Probe Failure" },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setInjectedFailure(f.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold font-mono transition border ${
                      injectedFailure === f.id
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#555555] border-[#D4D4D8] hover:bg-[#FAFAFA]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 10-STAGE HORIZONTAL PIPELINE VISUALIZER */}
            <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white overflow-x-auto">
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                <span>Notes API Delivery Pipeline (10 Discrete Stages)</span>
                <span className="text-[#C2410C] font-bold">
                  Status: {pipelineStatus.toUpperCase()}
                </span>
              </div>

              <div className="min-w-[840px] flex items-center justify-between relative py-4">
                {/* Connecting Line */}
                <div className="absolute top-1/2 left-6 right-6 h-1 bg-[#262626] -translate-y-1/2 z-0" />

                {pipelineSteps.map((step, idx) => {
                  const StepIcon = step.icon;
                  const isCurrent = currentStepIndex === idx;
                  const isPast = currentStepIndex > idx;
                  const isFailedAtThis = pipelineStatus === "failed" && isCurrent;

                  let nodeBg = "bg-[#262626] text-neutral-400 border-[#3F3F46]";
                  if (isPast) nodeBg = "bg-emerald-500 text-white border-emerald-400 shadow-md";
                  if (isCurrent && !isFailedAtThis)
                    nodeBg = "bg-orange-500 text-white border-orange-300 ring-4 ring-orange-500/20";
                  if (isFailedAtThis)
                    nodeBg = "bg-rose-600 text-white border-rose-400 ring-4 ring-rose-500/30";

                  return (
                    <button
                      key={step.id}
                      onClick={() => setCurrentStepIndex(idx)}
                      className="relative z-10 flex flex-col items-center group cursor-pointer"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center transition-all ${nodeBg}`}
                      >
                        <StepIcon size={18} />
                      </div>
                      <span className="text-[11px] font-bold mt-2 text-neutral-300 group-hover:text-white transition">
                        {step.short}
                      </span>
                      <span className="text-[9px] font-mono text-[#6B6B6B]">
                        {idx + 1} of 10
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* STEP CONTROLS (PREV / NEXT) */}
              <div className="module-footer-nav mt-4 pt-4 border-t border-[#111111] flex items-center justify-between text-xs font-mono">
                <button
                  onClick={handlePrevStep}
                  disabled={currentStepIndex === 0}
                  className="inline-flex items-center gap-1 text-neutral-300 hover:text-white disabled:opacity-40 transition"
                >
                  <ArrowLeft size={14} />
                  <span>Previous Step</span>
                </button>
                <span className="text-neutral-400">
                  Inspecting Stage:{" "}
                  <strong className="text-[#C2410C]">
                    {pipelineSteps[currentStepIndex].name}
                  </strong>
                </span>
                <button
                  onClick={handleNextStep}
                  disabled={currentStepIndex === pipelineSteps.length - 1}
                  className="inline-flex items-center gap-1 text-neutral-300 hover:text-white disabled:opacity-40 transition"
                >
                  <span>Next Step</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* STAGE DETAILS & LIVE TERMINAL LOGS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* STAGE DETAILS & INSPECTION CARD */}
              <div className="lg:col-span-6 rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-mono font-bold uppercase mb-2">
                    {pipelineSteps[currentStepIndex].actor}
                  </div>
                  <h3 className="text-2xl font-black text-[#111111]">
                    {stepDetails.title}
                  </h3>
                  <p className="text-sm text-[#555555] mt-1">
                    {pipelineSteps[currentStepIndex].desc}
                  </p>
                </div>

                {/* COMMAND */}
                <div>
                  <div className="text-xs font-mono font-bold text-[#6B6B6B] uppercase tracking-wider mb-1.5">
                    Command Executed in Stage
                  </div>
                  <div className="rounded-xl border border-[#111111] bg-[#111111] p-3 text-xs font-mono text-emerald-400 overflow-x-auto">
                    $ {stepDetails.command}
                  </div>
                </div>

                {/* INSPECTABLE ARTIFACTS / ATTRIBUTES */}
                <div>
                  <div className="text-xs font-mono font-bold text-[#6B6B6B] uppercase tracking-wider mb-2">
                    Inspectable Artifacts & Cryptographic Metadata
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-2 text-xs font-mono">
                    {Object.entries(stepDetails.inspect).map(([key, val]) => (
                      <div
                        key={key}
                        className="flex flex-col sm:flex-row sm:items-center justify-between py-1 border-b border-[#E5E5E5]/60 last:border-none gap-1"
                      >
                        <span className="text-[#6B6B6B] font-bold">{key}:</span>
                        <span className="text-[#111111] font-semibold break-all">
                          {String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* TERMINAL LOG STREAM */}
              <div className="lg:col-span-6 rounded-xl border border-[#111111] bg-[#111111] p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                    <div className="flex items-center gap-2">
                      <Terminal size={14} className="text-[#C2410C]" />
                      <span>Real-Time CI/CD Orchestration Log Stream</span>
                    </div>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  <div className="mt-4 space-y-2 font-mono text-xs max-h-96 overflow-y-auto pr-2">
                    {stepDetails.outputs.map((line, lIdx) => (
                      <div
                        key={lIdx}
                        className="text-neutral-300 leading-relaxed flex items-start gap-2"
                      >
                        <span className="text-[#555555] select-none">{">"}</span>
                        <span>{line}</span>
                      </div>
                    ))}

                    <div className="pt-4 border-t border-[#111111]/80">
                      <div className="text-[10px] uppercase font-bold text-[#6B6B6B] mb-2">
                        Global Pipeline Event History:
                      </div>
                      {pipelineLogs.map((log, pIdx) => (
                        <div
                          key={pIdx}
                          className="text-[11px] text-neutral-400 leading-relaxed font-mono"
                        >
                          {log}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#111111] flex items-center justify-between text-xs font-mono text-[#6B6B6B]">
                  <span>Engine: GitHub Actions + Pytest + Argo CD</span>
                  <span>Exit Code: {pipelineStatus === "failed" ? "1 (Error)" : "0 (Success)"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: LAB 2 - ARGO CD SYNC & DRIFT TRIAGE SANDBOX                 */}
        {/* =================================================================== */}
        {activeTab === "argocd-lab" && (
          <div className="space-y-8 mb-16">
            {/* BANNER */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                    Interactive Production Sandbox • Lab 2
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                    Argo CD Declarative Sync & Cluster Drift Sandbox
                  </h2>
                  <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                    Compare Git repository desired state (`platform-config/apps/notes-api`) against live Kubernetes cluster state.
                    Simulate out-of-band mutations (e.g. rogue <code>kubectl edit</code>), test
                    automated <strong>selfHeal</strong> reconciliation, and observe automated pruning.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleArgoSync}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#111111] transition"
                  >
                    <RefreshCw size={14} />
                    <span>Synchronize (Argo CD Sync)</span>
                  </button>
                </div>
              </div>

              {/* AUTOMATION TOGGLES */}
              <div className="mt-6 pt-5 border-t border-[#E5E5E5] flex flex-wrap items-center gap-6 text-xs font-mono">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selfHealEnabled}
                    onChange={(e) => setSelfHealEnabled(e.target.checked)}
                    className="rounded border-[#D4D4D8] text-[#C2410C] focus:ring-[#111111]/15 h-4 w-4"
                  />
                  <span className="font-bold text-[#111111]">
                    spec.syncPolicy.automated.selfHeal (Auto-revert cluster drift)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPruneEnabled}
                    onChange={(e) => setAutoPruneEnabled(e.target.checked)}
                    className="rounded border-[#D4D4D8] text-[#C2410C] focus:ring-[#111111]/15 h-4 w-4"
                  />
                  <span className="font-bold text-[#111111]">
                    spec.syncPolicy.automated.prune (Auto-delete removed resources)
                  </span>
                </label>

                <div className="ml-auto flex items-center gap-2">
                  <span className="font-bold text-[#555555]">Application Status:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      isDrifted
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    }`}
                  >
                    {isDrifted ? "OutOfSync" : "Synced (Healthy)"}
                  </span>
                </div>
              </div>
            </div>

            {/* SIDE-BY-SIDE: GIT REPO (DESIRED) VS LIVE CLUSTER (OBSERVED) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* GIT REPOSITORY (DESIRED STATE) */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-2">
                    <GitBranch size={16} className="text-[#C2410C]" />
                    <h3 className="text-base font-bold text-[#111111]">
                      Git Config Repo: Desired State (Source of Truth)
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-[#6B6B6B]">
                    platform-config/apps/notes-api/overlays/staging
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-mono font-bold text-[#555555] block mb-1">
                      Deployment Replicas: {gitReplicas}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={gitReplicas}
                      onChange={(e) => setGitReplicas(parseInt(e.target.value))}
                      className="w-full accent-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono font-bold text-[#555555] block mb-1">
                      Immutable Image SHA Digest:
                    </label>
                    <div className="flex items-center gap-2">
                      {["sha256:4b91e70c8a129d38f24b", "sha256:9f82d1a3c4b5e6f7a8b9"].map((dig) => (
                        <button
                          key={dig}
                          onClick={() => setGitImageDigest(dig)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition truncate max-w-[200px] ${
                            gitImageDigest === dig
                              ? "bg-[#111111] text-white border-[#111111]"
                              : "bg-[#FAFAFA] text-[#555555] border-[#D4D4D8] hover:bg-[#F4F4F5]"
                          }`}
                        >
                          {dig}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono font-bold text-[#555555] block mb-1">
                      CPU Limit:
                    </label>
                    <div className="flex items-center gap-2">
                      {["250m", "500m", "1000m"].map((cpu) => (
                        <button
                          key={cpu}
                          onClick={() => setGitCpuLimit(cpu)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition ${
                            gitCpuLimit === cpu
                              ? "bg-[#111111] text-white border-[#111111]"
                              : "bg-[#FAFAFA] text-[#555555] border-[#D4D4D8] hover:bg-[#F4F4F5]"
                          }`}
                        >
                          {cpu}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* YAML DESIRED PREVIEW */}
                <div className="rounded-xl border border-[#111111] bg-[#111111] p-4 text-xs font-mono text-neutral-200">
                  <div className="text-neutral-400 text-[10px] uppercase font-bold mb-2">
                    Git Manifest: deployment.yaml
                  </div>
                  <div>spec:</div>
                  <div className="pl-4">replicas: {gitReplicas}</div>
                  <div className="pl-4">template:</div>
                  <div className="pl-8">spec:</div>
                  <div className="pl-12">containers:</div>
                  <div className="pl-16">
                    - name: api
                  </div>
                  <div className="pl-16">
                    image: ghcr.io/example/notes-api@{gitImageDigest}
                  </div>
                  <div className="pl-16">resources:</div>
                  <div className="pl-20">limits:</div>
                  <div className="pl-24">cpu: "{gitCpuLimit}"</div>
                </div>
              </div>

              {/* LIVE KUBERNETES CLUSTER (OBSERVED STATE) */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-2">
                    <Layers size={16} className="text-[#C2410C]" />
                    <h3 className="text-base font-bold text-[#111111]">
                      Live Kubernetes Cluster (Observed State)
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-[#6B6B6B]">
                    namespace: notes
                  </span>
                </div>

                {/* TAMPER BUTTONS */}
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="text-xs font-mono font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-amber-700" />
                    <span>Simulate Rogue Manual Out-of-Band Modification:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <button
                      onClick={() => handleManualClusterTamper("replicas", 8)}
                      className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 font-bold text-amber-900 transition"
                    >
                      kubectl scale --replicas=8
                    </button>
                    <button
                      onClick={() => handleManualClusterTamper("image", "sha256:corrupted000000000000")}
                      className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 font-bold text-amber-900 transition"
                    >
                      kubectl set image notes:corrupt
                    </button>
                    <button
                      onClick={() => handleManualClusterTamper("cpu", "2000m")}
                      className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 font-bold text-amber-900 transition"
                    >
                      kubectl edit cpu=2000m
                    </button>
                  </div>
                </div>

                {/* YAML OBSERVED PREVIEW WITH DRIFT HIGHLIGHTING */}
                <div className="rounded-xl border border-[#111111] bg-[#111111] p-4 text-xs font-mono text-neutral-200">
                  <div className="text-neutral-400 text-[10px] uppercase font-bold mb-2 flex items-center justify-between">
                    <span>Live Cluster: pods & deployment</span>
                    {isDrifted && (
                      <span className="text-amber-400 font-bold">
                        DIFF DETECTED (OutOfSync)
                      </span>
                    )}
                  </div>
                  <div>spec:</div>
                  <div
                    className={`pl-4 ${
                      clusterReplicas !== gitReplicas
                        ? "text-amber-300 font-bold bg-amber-500/20 px-1 rounded"
                        : ""
                    }`}
                  >
                    replicas: {clusterReplicas}
                  </div>
                  <div className="pl-4">template:</div>
                  <div className="pl-8">spec:</div>
                  <div className="pl-12">containers:</div>
                  <div className="pl-16">
                    - name: api
                  </div>
                  <div
                    className={`pl-16 ${
                      clusterImageDigest !== gitImageDigest
                        ? "text-amber-300 font-bold bg-amber-500/20 px-1 rounded truncate"
                        : ""
                    }`}
                  >
                    image: ghcr.io/example/notes-api@{clusterImageDigest}
                  </div>
                  <div className="pl-16">resources:</div>
                  <div className="pl-20">limits:</div>
                  <div
                    className={`pl-24 ${
                      clusterCpuLimit !== gitCpuLimit
                        ? "text-amber-300 font-bold bg-amber-500/20 px-1 rounded"
                        : ""
                    }`}
                  >
                    cpu: "{clusterCpuLimit}"
                  </div>
                </div>
              </div>
            </div>

            {/* SYNC HISTORY LOGS */}
            <div className="rounded-xl border border-[#111111] bg-[#111111] p-6 text-white">
              <div className="flex items-center justify-between pb-3 border-b border-[#111111] text-xs font-mono text-neutral-400">
                <div className="flex items-center gap-2">
                  <RefreshCw size={14} className="text-[#C2410C]" />
                  <span>Argo CD Application Controller Reconciliation Log</span>
                </div>
                <span>Sync Wave: {activeSyncWave}</span>
              </div>
              <div className="mt-4 space-y-1.5 font-mono text-xs max-h-48 overflow-y-auto">
                {syncHistory.map((item, idx) => (
                  <div key={idx} className="text-neutral-300 leading-relaxed">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: LAB 3 - DEVSECOPS & PRODUCTION CI/CD GAMEDAY                */}
        {/* =================================================================== */}
        {activeTab === "devsecops-gameday" && (
          <div className="space-y-8 mb-16">
            {/* BANNER */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Production Incident GameDay • Lab 3
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                DevSecOps & CI/CD Failure Triage GameDay
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Tackle 5 realistic production incidents: compromised third-party GitHub Actions,
                blocking dependency CVEs (pip-audit), mutating webhook drift loops in Argo CD,
                insecure pull_request_target token exfiltration, and CI runner cache poisoning.
              </p>

              {/* SCENARIO PICKER */}
              <div className="mt-6 flex flex-wrap gap-2">
                {gamedayScenarios.map((sc, sIdx) => (
                  <button
                    key={sc.id}
                    onClick={() => {
                      setActiveGamedayIndex(sIdx);
                      setSelectedGamedayChoice(null);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-mono font-bold transition border ${
                      activeGamedayIndex === sIdx
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#F4F4F5] text-[#555555] border-[#E5E5E5] hover:bg-[#E5E5E5]"
                    }`}
                  >
                    {sc.badge}
                  </button>
                ))}
              </div>
            </div>

            {/* SCENARIO CARD */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono font-bold">
                  <ShieldAlert size={14} />
                  <span>Severity: {currentScenario.severity}</span>
                </div>
                <span className="text-xs font-mono text-[#6B6B6B]">
                  Incident {activeGamedayIndex + 1} of {gamedayScenarios.length}
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-[#111111]">
                  {currentScenario.title}
                </h3>
                <div className="mt-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                  <div className="text-xs font-mono font-bold text-[#6B6B6B] uppercase">
                    Incident Description:
                  </div>
                  <p className="text-sm text-[#111111] leading-relaxed">
                    {currentScenario.situation}
                  </p>
                  <div className="text-xs text-rose-700 font-bold mt-2">
                    Production Impact: {currentScenario.impact}
                  </div>
                </div>
              </div>

              {/* REMEDIATION CHOICES */}
              <div className="space-y-3 pt-4 border-t border-[#E5E5E5]">
                <div className="text-xs font-mono font-bold text-[#555555] uppercase tracking-wider">
                  Select the Architecturally Correct SRE Remediation:
                </div>
                {currentScenario.remediationChoices.map((choice, cIdx) => {
                  const isSelected = selectedGamedayChoice === cIdx;
                  return (
                    <button
                      key={cIdx}
                      onClick={() => setSelectedGamedayChoice(cIdx)}
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-all ${
                        isSelected
                          ? choice.correct
                            ? "bg-emerald-50 border-emerald-300 text-emerald-950 ring-2 ring-emerald-500/20"
                            : "bg-rose-50 border-rose-300 text-rose-950 ring-2 ring-rose-500/20"
                          : "bg-white border-[#E5E5E5] hover:bg-[#FAFAFA] text-[#111111]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0 mt-0.5 ${
                            isSelected
                              ? choice.correct
                                ? "bg-emerald-600 text-white"
                                : "bg-rose-600 text-white"
                              : "bg-[#F4F4F5] text-[#555555]"
                          }`}
                        >
                          {String.fromCharCode(65 + cIdx)}
                        </span>
                        <div className="space-y-2">
                          <p className="font-semibold leading-relaxed">
                            {choice.text}
                          </p>
                          {isSelected && (
                            <div
                              className={`p-3 rounded-xl text-xs leading-relaxed font-sans ${
                                choice.correct
                                  ? "bg-emerald-100/70 text-emerald-900 border border-emerald-200"
                                  : "bg-rose-100/70 text-rose-900 border border-rose-200"
                              }`}
                            >
                              <strong>
                                {choice.correct ? "✓ Correct SRE Playbook: " : "✗ Architectural Flaw: "}
                              </strong>
                              {choice.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: MASTERY ASSESSMENT (15 IN-DEPTH QUESTIONS)                  */}
        {/* =================================================================== */}
        {activeTab === "mastery" && (
          <div className="space-y-8 mb-16">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                Comprehensive Assessment • 15 Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                CI/CD, GitOps & SRE Mastery Certification
              </h2>
              <p className="text-sm text-[#555555] mt-2 max-w-3xl leading-relaxed">
                Test your conceptual and operational depth across Continuous Delivery vs Deployment,
                pipeline invariants, the testing pyramid, pip-audit, immutable digests, GitHub Actions,
                Jenkins distributed architecture, GitLab DAG execution, and Argo CD GitOps.
              </p>
            </div>

            <div className="space-y-4">
              {masteryQuestions.map((mq, mIdx) => {
                const isOpen = openMasteryIndex === mIdx;
                return (
                  <div
                    key={mIdx}
                    className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenMasteryIndex(isOpen ? null : mIdx)}
                      className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-[#FAFAFA]/80 transition"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#555555] text-xs font-mono font-bold shrink-0 mt-0.5">
                          {mIdx + 1}
                        </span>
                        <h4 className="text-base font-bold text-[#111111] leading-snug">
                          {mq.q}
                        </h4>
                      </div>
                      <div className="p-1 rounded-lg text-[#6B6B6B] shrink-0">
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                    </button>

                    <AccordionPanel isOpen={Boolean(isOpen)}>
                      <div className="p-6 pt-0 border-t border-[#E5E5E5] space-y-4 mt-2">
                        <div className="space-y-2">
                          {mq.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`p-3.5 rounded-xl border text-xs sm:text-sm font-sans flex items-start gap-3 ${
                                oIdx === mq.correctIndex
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold"
                                  : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555]"
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold shrink-0 mt-0.5 ${
                                  oIdx === mq.correctIndex
                                    ? "bg-emerald-600 text-white"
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
              DevOps & SRE Track • Module 6 Complete
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              CI/CD & GitOps Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              You understand the full pipeline: Developer → Source Control → CI (verify) → Build Image →
              Container Registry → CD → Kubernetes → Production. You have mastered GitHub Actions,
              Jenkins, GitLab CI, Argo CD, pip-audit, and cryptographic provenance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/devops/iac")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              ← Module 5: IaC
            </button>
            <button
              onClick={() => navigate("/learning/devops/deployment")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
            >
              Next: Module 7 — Deployment Strategies →
            </button>
            <button
              onClick={() => navigate("/learning")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              Dashboard
            </button>
          </div>
        </div>
        <DevOpsPhase7Supplement data={PHASE7_DEVOPS_MOD_06_DATA} />
      </div>
    </div>
  );
}
