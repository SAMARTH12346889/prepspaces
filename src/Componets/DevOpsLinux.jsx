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
  Server,
  Cpu,
  Layers,
  Check,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Sliders,
  ChevronDown,
  ChevronUp,
  FileCode,
  Lock,
  Network,
  Activity,
  HardDrive,
  FolderTree,
  ShieldCheck,
  Zap,
  Globe,
  Radio,
  BookOpen,
  Boxes,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { DevOpsPhase7Supplement } from "./DevOpsPhase7Widgets";

const PHASE7_DEVOPS_MOD_01_DATA = {
  "module": 1,
  "kicker": "Phase 7 Supplement · Module 01",
  "title": "Filesystem, process and service diagnosis with a safe terminal",
  "liveDemo": {
    "href": "/devops-content/demos/01-linux.html",
    "label": "Live Simulation: 01-linux.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Virtual terminal with files, commands, diagnostics and restart decisions. This supplement extends the existing course; it does not replace its theory, quizzes or existing exercises."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops01-architecture.svg",
      "alt": "Filesystem, process and service diagnosis with a safe terminal: original illustrative diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching visual; not vendor artwork, measured production data or an actual console."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Linux terminal incident lab](/devops-content/demos/01-linux.html). Synthetic data only; no system, cluster or cloud resource changes."
    },
    {
      "type": "p",
      "text": "**Download:** [Local DevOps engineering labs and instructions](/devops-content/fixtures/devops-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "From a symptom to the Linux subsystem"
    },
    {
      "type": "p",
      "text": "A Linux service depends on processes, files, permissions, storage, networking and its service manager. The kernel mediates resource access through system calls. A shell interprets commands in user space: its working directory affects relative paths, its environment affects programs, and pipelines connect one command's standard output to another command's standard input. Real shells support expansion, globbing, substitution, redirection and many other features. This practice shell intentionally implements a small allowlist in a browser-only virtual filesystem. It never executes a real shell or reaches a host, network, credential or PrepSpaces backend. It models permission bits as metadata rather than pretending to enforce Linux kernel permission semantics."
    },
    {
      "type": "p",
      "text": "Inspect the diagram. A request reaches a socket bound to an address and port; the service process needs readable configuration and writable data/log paths. A supervisor may restart a crashed process but cannot make a saturated disk or bad configuration recover by itself. Begin with least-invasive diagnostics. Use available evidence rather than indiscriminately restarting services."
    },
    {
      "type": "h3",
      "text": "Terminal walkthrough — type the commands"
    },
    {
      "type": "p",
      "text": "Start on the stopped-web-service fixture. Type:"
    },
    {
      "type": "code",
      "lang": "sh",
      "code": "pwd\nls -l\ncat notes.txt\nmkdir practice\ncd practice\necho \"first finding\" > evidence.txt\necho \"second finding\" >> evidence.txt\ncat evidence.txt | wc -l\nchmod 600 evidence.txt\nstat evidence.txt"
    },
    {
      "type": "p",
      "text": "Expected: two lines; mode 0600 in the training file metadata. Redirection replaces or appends, a pipe passes text to the next supported command. Try reading /etc/web.conf, but writing to /etc is rejected by the training guardrail; writes are confined to /home/learner and /tmp. The input supports Up/Down command history, quick commands, clear and reset. No arbitrary shell syntax, sudo, package installation or network calls."
    },
    {
      "type": "p",
      "text": "Next inspect:"
    },
    {
      "type": "code",
      "lang": "sh",
      "code": "ps\ndf\nss\nsystemctl status web\njournalctl -u web\nsystemctl restart web\nss"
    },
    {
      "type": "p",
      "text": "The fixture shows a stopped process and no modeled listener, then an active service and 127.0.0.1:8080 after the simulated restart. Change fixture to disk-full. The model shows 100% disk use and a write error. Restart fails; do not repeat it blindly. In a real incident, inspect filesystem use and inode exhaustion, identify ownership, follow approved cleanup/capacity procedures and verify writes. Changing permission bits without understanding ownership can cause harm; avoid blanket recursive chmod."
    },
    {
      "type": "h3",
      "text": "Local exercise and interview"
    },
    {
      "type": "p",
      "text": "Download the lab ZIP, run the Linux script in a disposable environment. It uses a temporary workspace, creates logs, counts error lines, changes mode only on its own file, and reads process/disk information. It never calls actual systemctl."
    },
    {
      "type": "ol",
      "items": [
        "Why can df show capacity yet a write fail? **Answer:** Inode exhaustion, quotas, read-only mount, permissions or filesystem errors may matter; inspect evidence.",
        "Why can a service be running but unreachable? **Answer:** Incorrect bind/listen port, policy, routing, readiness or dependency failures.",
        "Why inspect before restart? **Answer:** Preserve evidence and avoid amplifying a dependency or resource problem."
      ]
    },
    {
      "type": "h3",
      "text": "Demo screenshots"
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops01-lab.webp",
      "alt": "Linux terminal with virtual diagnostic command output",
      "width": 1100,
      "height": 1085,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Linux terminal with virtual diagnostic command output. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops01-mobile.webp",
      "alt": "Linux terminal with virtual diagnostic command output at mobile width",
      "width": 390,
      "height": 1740,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Linux terminal with virtual diagnostic command output at mobile width. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops01-terminal-session.webp",
      "alt": "Virtual terminal incident session showing evidence commands",
      "width": 1100,
      "height": 1196,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Virtual terminal incident session showing evidence commands. Captured from the supplied interactive training model; not production telemetry."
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
      "label": "GNU Bash manual",
      "href": "https://www.gnu.org/software/bash/manual/bash.html"
    },
    {
      "label": "Linux man-pages project",
      "href": "https://www.kernel.org/doc/man-pages/"
    }
  ]
};

export default function DevOpsLinux() {
  const { data: moduleData, loading, error, reload } = useModuleContent("devops", "linux");
  const navigate = useNavigate();

  // Navigation & Workspace State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'terminal-lab' | 'permissions-lab' | 'gameday' | 'mastery'
  const [openMasteryIndex, setOpenMasteryIndex] = useState(null);

  // =========================================================================
  // SIMULATOR 1: INTERACTIVE BASH TERMINAL COMMAND SIMULATOR
  // =========================================================================
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalHistory, setTerminalHistory] = useState([
    {
      cmd: "uname -a",
      output:
        "Linux ubuntu-devops-node-01 5.15.0-1049-aws #54-Ubuntu SMP x86_64 x86_64 x86_64 GNU/Linux",
    },
    {
      cmd: "whoami && id",
      output:
        "devops\nuid=1000(devops) gid=1000(devops) groups=1000(devops),4(adm),27(sudo),110(lxd)",
    },
  ]);

  const commandDatabase = moduleData?.commands || {};

  const handleExecuteCommand = (cmdText = terminalInput) => {
    const trimmed = cmdText.trim();
    if (!trimmed) return;

    let output = commandDatabase[trimmed];
    if (!output) {
      if (trimmed.startsWith("cat ")) {
        output = `cat: ${trimmed.split(" ")[1]}: No such file or directory`;
      } else if (trimmed.startsWith("curl ")) {
        output = "* Connected to target port...\n< HTTP/1.1 200 OK\n< Content-Type: application/json\n< Content-Length: 26\n\n{\"status\":\"healthy\",\"v\":\"1.0\"}";
      } else if (trimmed === "clear") {
        setTerminalHistory([]);
        setTerminalInput("");
        return;
      } else {
        output = `bash: ${trimmed.split(" ")[0]}: command not found (try: df -h, free -h, ss -lntp, systemctl status nginx, ps aux | head -n 5)`;
      }
    }

    setTerminalHistory((prev) => [...prev, { cmd: trimmed, output }]);
    setTerminalInput("");
  };

  // =========================================================================
  // SIMULATOR 2: PERMISSIONS & OCTAL MODE SANDBOX
  // =========================================================================
  const [permOwner, setPermOwner] = useState({ r: true, w: true, x: true }); // 7
  const [permGroup, setPermGroup] = useState({ r: true, w: false, x: true }); // 5
  const [permOther, setPermOther] = useState({ r: false, w: false, x: false }); // 0
  const [specialBits, setSpecialBits] = useState({ suid: false, sgid: false, sticky: false });

  const octalOwner = (permOwner.r ? 4 : 0) + (permOwner.w ? 2 : 0) + (permOwner.x ? 1 : 0);
  const octalGroup = (permGroup.r ? 4 : 0) + (permGroup.w ? 2 : 0) + (permGroup.x ? 1 : 0);
  const octalOther = (permOther.r ? 4 : 0) + (permOther.w ? 2 : 0) + (permOther.x ? 1 : 0);
  const octalSpecial = (specialBits.suid ? 4 : 0) + (specialBits.sgid ? 2 : 0) + (specialBits.sticky ? 1 : 0);

  const numericCode = `${octalSpecial > 0 ? octalSpecial : ""}${octalOwner}${octalGroup}${octalOther}`;
  const symbolicString = `-${permOwner.r ? "r" : "-"}${permOwner.w ? "w" : "-"}${
    specialBits.suid ? (permOwner.x ? "s" : "S") : permOwner.x ? "x" : "-"
  }${permGroup.r ? "r" : "-"}${permGroup.w ? "w" : "-"}${
    specialBits.sgid ? (permGroup.x ? "s" : "S") : permGroup.x ? "x" : "-"
  }${permOther.r ? "r" : "-"}${permOther.w ? "w" : "-"}${
    specialBits.sticky ? (permOther.x ? "t" : "T") : permOther.x ? "x" : "-"
  }`;

  const permissionDevOpsUsage = useMemo(() => {
    const code = `${octalOwner}${octalGroup}${octalOther}`;
    switch (code) {
      case "600":
        return "Strict Private Key Mode: Used for SSH private keys (~/.ssh/id_ed25519) and secret credentials. Group/other have zero access.";
      case "640":
        return "Protected App Config: Owner (service user) has read/write, service group has read-only, others have zero access.";
      case "644":
        return "Standard Public Config / Asset: Owner has read/write, everyone else has read-only (e.g., /etc/hosts, static assets).";
      case "700":
        return "Private Directory: Used for ~/.ssh or root-only directories. Only the owner can enter and inspect files.";
      case "750":
        return "Deployment / App Home Directory: Deployer/owner has full access, application group can traverse & read, world has no access.";
      case "755":
        return "Standard Executable Script / Binary: Owner can modify, all users can execute & read (e.g., /usr/local/bin scripts).";
      case "777":
        return "CRITICAL ANTI-PATTERN: Full public read/write/execute. Allows any process or local attacker to overwrite or tamper with files!";
      default:
        return `Custom Unix mode: Owner can ${octalOwner >= 4 ? "read" : ""}${octalOwner % 4 >= 2 ? "+write" : ""}${
          octalOwner % 2 === 1 ? "+exec" : ""
        }. Group has value ${octalGroup}, Others have value ${octalOther}.`;
    }
  }, [octalOwner, octalGroup, octalOther]);

  // =========================================================================
  // SIMULATOR 3: PRODUCTION LINUX INCIDENT TROUBLESHOOTING GAMEDAY
  // =========================================================================
  const [gameScenarioIndex, setGameScenarioIndex] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [selectedGameChoice, setSelectedGameChoice] = useState(null);
  const [gameFeedback, setGameFeedback] = useState(null);

  const gameScenarios = moduleData?.scenarios || [];

  const handleSelectGameOption = (option) => {
    setSelectedGameChoice(option.id);
    setGameFeedback(option);
    if (option.isCorrect) {
      setGameScore((prev) => prev + 100);
    }
  };

  const handleNextGameScenario = () => {
    setSelectedGameChoice(null);
    setGameFeedback(null);
    setGameScenarioIndex((prev) => (prev + 1) % gameScenarios.length);
  };

  // =========================================================================
  // 10 SYLLABUS TOPICS
  // =========================================================================
  const topics = moduleData?.topics || [];

  const currentTopic = topics[selectedTopic] || topics[0] || {};

  // =========================================================================
  // 12 MASTERY TEST QUESTIONS
  // =========================================================================
  const masteryQuestions = moduleData?.quiz || [];

    if (loading) {
    return <ModuleLoadingSkeleton track="devops" currentModuleId="linux" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="devops" currentModuleId="linux" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#FF6B2C] selection:text-white">
      {/* AMBIENT BACKGROUND GLOWS */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        {/* TOP NAVIGATION & MODULE SWITCHER */}
        <ModuleNav
          track="devops"
          currentModuleId="linux"
        />

        {/* HERO BANNER */}
        <header className="relative mb-6 overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 text-[#111111]">
          <div className="relative z-10 max-w-4xl">
            <p className="text-[13px] font-semibold text-[#555555] mb-2">
              DevOps &amp; SRE · Module 01 · Linux System Administration
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#111111]">
              Linux for DevOps
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#555555]">
              Grounded in the academic operating systems foundations of{" "}
              <span className="text-[#C2410C] font-semibold">
                MIT 6.033/6.828, Stanford CS111, Harvard CS1610, Cambridge OS, and Imperial College
              </span>
              . Master server administration from first principles: Filesystem Hierarchy Standard, Inode vs Block
              capacity, Kernel Process Scheduling, Octal Permissions, Sockets & the 6-Layer Network Debugging Sequence,
              systemd Service Architecture, journalctl Root-Cause Timelines, and Defensive Bash Automation.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-mono text-[#555555]">
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> FHS & Inode Exhaustion
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> Process States (R, S, D, Z)
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> 6-Layer Network Sequence
              </span>
              <span className="flex items-center gap-1.5 text-[#C2410C] font-bold">
                <Check size={14} /> systemd & Defensive Bash
              </span>
            </div>
          </div>
        </header>

        {/* WORKSPACE NAVIGATION TABS (wraps cleanly, orange underline active state) */}
        <div className="mb-8 flex flex-wrap items-center gap-1 border-b border-[#E5E5E5]">
          {[
            { id: "theory", label: "Curriculum (10 topics)", icon: BookOpen },
            { id: "terminal-lab", label: "Lab 1: Command Terminal", icon: Terminal },
            { id: "permissions-lab", label: "Lab 2: Permissions", icon: Lock },
            { id: "gameday", label: "Lab 3: Troubleshooting", icon: AlertTriangle },
            { id: "mastery", label: "Mastery Test (12)", icon: CheckCircle2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 text-[14px] font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
                  isActive
                    ? "border-[#C2410C] text-[#111111] font-bold"
                    : "border-transparent text-[#555555] hover:text-[#111111] hover:border-[#D4D4D8]"
                }`}
              >
                <Icon size={15} className={isActive ? "text-[#C2410C]" : "text-[#555555]"} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* VIEW 1: THEORY & 10 SYLLABUS TOPICS */}
        {/* =================================================================== */}
        {activeTab === "theory" && (
          <div className="grid gap-8 lg:grid-cols-12 mb-16">
            {/* TOPIC SELECTOR (COL-4) */}
            <div className="lg:col-span-4 space-y-3">
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-5">
                <h2 className="text-[14px] font-bold text-[#111111] mb-3 px-2">
                  DevOps Module 1 Syllabus · 10 Topics
                </h2>
                <div className="space-y-1.5">
                  {topics.map((t, idx) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTopic(idx)}
                      className={`w-full text-left rounded-xl px-3.5 py-2.5 text-[14px] transition flex flex-col gap-0.5 ${
                        selectedTopic === idx
                          ? "bg-[#FAFAFA] border-l-4 border-[#C2410C] text-[#111111] font-bold"
                          : "text-[#555555] hover:bg-[#FAFAFA] hover:text-[#111111] font-medium border-l-4 border-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-[13px] ${
                            selectedTopic === idx ? "text-[#C2410C]" : "text-[#555555]"
                          }`}
                        >
                          Topic {t.id} · {t.week}
                        </span>
                        <span
                          className={`text-[13px] px-2 py-0.5 rounded-full font-mono ${
                            selectedTopic === idx
                              ? "bg-[#F4F4F5] text-[#C2410C]"
                              : "bg-[#F4F4F5] text-[#555555]"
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

              {/* QS TOP 10 ACADEMIC FOUNDATIONS CARD */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
                <span className="inline-block rounded-full bg-[#F4F4F5] text-[#555555] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                  Top 10 QS Universities 2027
                </span>
                <h3 className="text-sm font-bold text-[#111111]">Academic OS Foundations</h3>
                <p className="text-xs text-[#6B6B6B] mt-1 mb-4 leading-relaxed">
                  Synthesizing OS Engineering curricula from MIT, Stanford CS111, Harvard CS1610, Cambridge, Oxford,
                  Caltech, Imperial, ETH Zurich, UCL, and NUS.
                </p>
                <div className="space-y-1.5 text-[11px] font-mono text-[#555555]">
                  <div className="flex justify-between border-b border-[#E5E5E5] pb-1">
                    <span>MIT 6.828</span>
                    <span className="font-bold text-[#111111]">Kernels & Virtual Memory</span>
                  </div>
                  <div className="flex justify-between border-b border-[#E5E5E5] pb-1">
                    <span>Stanford CS111</span>
                    <span className="font-bold text-[#111111]">Crash Recovery & Sockets</span>
                  </div>
                  <div className="flex justify-between border-b border-[#E5E5E5] pb-1">
                    <span>Cambridge 2026</span>
                    <span className="font-bold text-[#111111]">Scheduling & Protection</span>
                  </div>
                  <div className="flex justify-between border-b border-[#E5E5E5] pb-1">
                    <span>Harvard CS1610</span>
                    <span className="font-bold text-[#111111]">Process Trees & Inodes</span>
                  </div>
                </div>
              </div>
            </div>

            {/* MAIN TOPIC CONTENT (COL-8) */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10">
                {/* TOPIC HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E5E5]">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
                      {currentTopic.badge}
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
                  <h3 className="text-[13px] font-bold text-[#555555] mb-2">
                    Operating Systems Principles &amp; Administration Rationale
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#111111]">{currentTopic.theory}</p>
                </div>

                {/* DIAGRAM CONTAINER */}
                <div className="mt-6">
                  <h3 className="text-[13px] font-bold text-[#555555] mb-2">
                    Linux Architecture &amp; Kernel Flow Diagram
                  </h3>
                  <pre className="rounded-xl bg-[#111111] p-4 text-[11px] font-mono leading-relaxed text-neutral-200 overflow-x-auto border border-[#111111]">
                    {currentTopic.diagram}
                  </pre>
                </div>

                {/* KEY TAKEAWAYS */}
                <div className="mt-6 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] p-5">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] mb-3 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#C2410C]" />
                    Essential DevOps Administration Takeaways
                  </h4>
                  <ul className="space-y-2 text-xs text-[#555555]">
                    {currentTopic.keyTakeaways.map((takeaway, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2">
                        <span className="text-[#C2410C] font-bold shrink-0">•</span>
                        <span>{takeaway}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CODE / IMPLEMENTATION EXAMPLE */}
                <div className="mt-6">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400 mb-2 flex items-center gap-2">
                    <FileCode size={14} />
                    Verified Terminal Commands & Production Snippets
                  </h4>
                  <pre className="rounded-xl bg-[#111111] p-4 text-[11px] font-mono leading-relaxed text-emerald-400 overflow-x-auto border border-[#111111]">
                    {currentTopic.codeExample}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 2: LAB 1 - INTERACTIVE BASH TERMINAL COMMAND SIMULATOR */}
        {/* =================================================================== */}
        {activeTab === "terminal-lab" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10 mb-16">
            <div className="max-w-3xl mb-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                Interactive Engineering Lab 1 • Linux CLI Simulation
              </span>
              <h2 className="text-2xl font-black text-[#111111] mt-1">
                Interactive Ubuntu Server Terminal
              </h2>
              <p className="text-xs md:text-sm text-[#555555] mt-2 leading-relaxed">
                Execute live diagnostic commands in an interactive Ubuntu 24.04 LTS shell environment. Test disk space,
                inode quotas, process states, listening sockets, memory utilization, and systemd units.
              </p>
            </div>

            {/* QUICK COMMAND PRESETS */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#6B6B6B] mr-2">Quick Commands:</span>
              {[
                "df -h",
                "df -i",
                "free -h",
                "ss -lntp",
                "systemctl status nginx",
                "uptime",
                "ps aux | head -n 5",
                "ip route",
                "cat /etc/os-release",
              ].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => handleExecuteCommand(cmd)}
                  className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 font-mono text-[11px] font-bold text-[#555555] hover:border-[#E5E5E5] hover:bg-[#F4F4F5] transition shadow-2xs"
                >
                  {cmd}
                </button>
              ))}
              <button
                onClick={() => handleExecuteCommand("clear")}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 font-mono text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition ml-auto"
              >
                clear
              </button>
            </div>

            {/* TERMINAL SURFACE */}
            <div className="rounded-xl border border-[#111111] bg-[#141416] p-5 md:p-7 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[#111111] mb-4 text-neutral-400 text-[11px]">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-bold text-neutral-300">devops@ubuntu-devops-node-01: ~</span>
                </div>
                <span>Ubuntu 24.04 LTS (Bash 5.2.21)</span>
              </div>

              {/* TERMINAL OUTPUT STREAM */}
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin">
                {terminalHistory.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold">
                      <span className="text-[#C2410C]">devops@ubuntu-server:~$</span>
                      <span>{item.cmd}</span>
                    </div>
                    <pre className="text-neutral-300 whitespace-pre-wrap leading-relaxed pl-4 border-l-2 border-[#111111] font-mono text-[11px]">
                      {item.output}
                    </pre>
                  </div>
                ))}
              </div>

              {/* TERMINAL INPUT BAR */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleExecuteCommand();
                }}
                className="mt-5 flex items-center gap-2 border-t border-[#111111] pt-3"
              >
                <span className="text-[#C2410C] font-bold">devops@ubuntu-server:~$</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="type command (e.g. df -h, free -h, ss -lntp, clear)..."
                  className="flex-1 bg-transparent text-emerald-400 focus:outline-hidden font-mono text-xs placeholder:text-[#555555]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#111111] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#C2410C] transition"
                >
                  Run
                </button>
              </form>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 3: LAB 2 - PERMISSIONS & OCTAL MODE SANDBOX */}
        {/* =================================================================== */}
        {activeTab === "permissions-lab" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10 mb-16">
            <div className="max-w-3xl mb-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                Interactive Engineering Lab 2 • Unix DAC & Permissions
              </span>
              <h2 className="text-2xl font-black text-[#111111] mt-1">
                Linux Octal Permissions & Mode Sandbox
              </h2>
              <p className="text-xs md:text-sm text-[#555555] mt-2 leading-relaxed">
                Toggle Read (4), Write (2), and Execute (1) bits across Owner, Group, and Others. Observe real-time
                symbolic string calculation, numeric octal modes, SUID/SGID/Sticky bits, and real-world DevOps usage.
              </p>
            </div>

            {/* INTERACTIVE BIT TOGGLE MATRIX */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* OWNER */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold uppercase text-[#555555]">Owner (User / u)</span>
                  <span className="font-mono text-base font-black text-[#C2410C]">Value: {octalOwner}</span>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    { key: "r", label: "Read (r = 4)", val: permOwner.r },
                    { key: "w", label: "Write (w = 2)", val: permOwner.w },
                    { key: "x", label: "Execute / Traverse (x = 1)", val: permOwner.x },
                  ].map((bit) => (
                    <label key={bit.key} className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="font-medium text-[#555555]">{bit.label}</span>
                      <input
                        type="checkbox"
                        checked={bit.val}
                        onChange={(e) => setPermOwner((prev) => ({ ...prev, [bit.key]: e.target.checked }))}
                        className="h-4 w-4 rounded accent-[#111111] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* GROUP */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold uppercase text-[#555555]">Group (g)</span>
                  <span className="font-mono text-base font-black text-[#C2410C]">Value: {octalGroup}</span>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    { key: "r", label: "Read (r = 4)", val: permGroup.r },
                    { key: "w", label: "Write (w = 2)", val: permGroup.w },
                    { key: "x", label: "Execute / Traverse (x = 1)", val: permGroup.x },
                  ].map((bit) => (
                    <label key={bit.key} className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="font-medium text-[#555555]">{bit.label}</span>
                      <input
                        type="checkbox"
                        checked={bit.val}
                        onChange={(e) => setPermGroup((prev) => ({ ...prev, [bit.key]: e.target.checked }))}
                        className="h-4 w-4 rounded accent-[#111111] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* OTHERS */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                  <span className="font-mono text-xs font-bold uppercase text-[#555555]">Others / World (o)</span>
                  <span className="font-mono text-base font-black text-[#C2410C]">Value: {octalOther}</span>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    { key: "r", label: "Read (r = 4)", val: permOther.r },
                    { key: "w", label: "Write (w = 2)", val: permOther.w },
                    { key: "x", label: "Execute / Traverse (x = 1)", val: permOther.x },
                  ].map((bit) => (
                    <label key={bit.key} className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="font-medium text-[#555555]">{bit.label}</span>
                      <input
                        type="checkbox"
                        checked={bit.val}
                        onChange={(e) => setPermOther((prev) => ({ ...prev, [bit.key]: e.target.checked }))}
                        className="h-4 w-4 rounded accent-[#111111] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* SPECIAL PERMISSIONS TOGGLES */}
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50 p-4 mb-8">
              <span className="font-mono text-xs font-bold uppercase text-[#555555] block mb-3">
                Special Permission Bits (Advanced):
              </span>
              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialBits.suid}
                    onChange={(e) => setSpecialBits((prev) => ({ ...prev, suid: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#111111]"
                  />
                  <span className="font-medium">SUID (4xxx: Exec as Owner, e.g. /usr/bin/passwd)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialBits.sgid}
                    onChange={(e) => setSpecialBits((prev) => ({ ...prev, sgid: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#111111]"
                  />
                  <span className="font-medium">SGID (2xxx: Inherit group in directories)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialBits.sticky}
                    onChange={(e) => setSpecialBits((prev) => ({ ...prev, sticky: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#111111]"
                  />
                  <span className="font-medium">Sticky Bit (1xxx: Only owner can delete, e.g. /tmp)</span>
                </label>
              </div>
            </div>

            {/* REAL-TIME CALCULATION & CONTEXT CARD */}
            <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-[#E5E5E5]">
                <div>
                  <span className="font-mono text-xs font-bold uppercase text-[#6B6B6B]">Numeric Mode (chmod)</span>
                  <div className="text-3xl md:text-4xl font-black font-mono text-[#111111] mt-1">
                    chmod {numericCode} target_file
                  </div>
                </div>
                <div>
                  <span className="font-mono text-xs font-bold uppercase text-[#6B6B6B]">Symbolic String (ls -l)</span>
                  <div className="text-3xl md:text-4xl font-black font-mono text-[#C2410C] mt-1">
                    {symbolicString}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <span className="font-mono text-xs font-bold uppercase text-[#111111] block mb-1">
                  Production DevOps Analysis & Guidance:
                </span>
                <p className="text-xs md:text-sm text-[#111111] leading-relaxed font-medium">
                  {permissionDevOpsUsage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 4: LAB 3 - INCIDENT TROUBLESHOOTING GAMEDAY */}
        {/* =================================================================== */}
        {activeTab === "gameday" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10 mb-16">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                  Interactive Engineering Lab 3 • Production Troubleshooting
                </span>
                <h2 className="text-2xl font-black text-[#111111] mt-1">
                  Linux SRE Incident Troubleshooting GameDay
                </h2>
                <p className="text-xs md:text-sm text-[#555555] mt-1">
                  Diagnose real-world server failures before executing administrative changes.
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] px-4 py-2 font-mono text-xs font-bold text-[#555555]">
                Score: {gameScore} XP • Incident {gameScenarioIndex + 1} / {gameScenarios.length}
              </div>
            </div>

            {/* INCIDENT CARD */}
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 md:p-8 mb-8">
              <span className="inline-block rounded-full bg-rose-100 text-rose-800 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider mb-3">
                {gameScenarios[gameScenarioIndex].title}
              </span>
              <h3 className="text-base font-bold text-[#111111] mb-2">
                Production Incident Description & Telemetry:
              </h3>
              <p className="text-sm text-[#555555] leading-relaxed mb-4">
                {gameScenarios[gameScenarioIndex].symptom}
              </p>
              <h4 className="text-sm font-bold text-[#111111] font-mono uppercase tracking-wide">
                Question: {gameScenarios[gameScenarioIndex].question}
              </h4>
            </div>

            {/* MULTI-CHOICE OPTIONS */}
            <div className="space-y-3 mb-8">
              {gameScenarios[gameScenarioIndex].options.map((option) => (
                <button
                  key={option.id}
                  disabled={selectedGameChoice !== null}
                  onClick={() => handleSelectGameOption(option)}
                  className={`w-full text-left rounded-xl border p-4 text-xs md:text-sm transition flex items-start gap-3 ${
                    selectedGameChoice === null
                      ? "border-[#E5E5E5] bg-white hover:border-[#D4D4D8] hover:bg-[#F4F4F5]"
                      : option.isCorrect
                      ? "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold"
                      : selectedGameChoice === option.id
                      ? "border-rose-500 bg-rose-50 text-rose-950"
                      : "border-[#E5E5E5] bg-[#FAFAFA] opacity-50"
                  }`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono font-bold text-xs bg-white">
                    {option.id}
                  </span>
                  <span className="mt-0.5">{option.text}</span>
                </button>
              ))}
            </div>

            {/* FEEDBACK & NEXT BUTTON */}
            {gameFeedback && (
              <div
                className={`rounded-xl border p-5 mb-8 ${
                  gameFeedback.isCorrect
                    ? "border-emerald-300 bg-emerald-50/60 text-emerald-900"
                    : "border-rose-300 bg-rose-50/60 text-rose-900"
                }`}
              >
                <div className="flex items-center gap-2 font-bold mb-1 font-mono text-sm">
                  {gameFeedback.isCorrect ? (
                    <>
                      <CheckCircle2 size={18} className="text-emerald-600" />
                      <span>Architectural Verdict: Correct Diagnostic Investigation (+100 XP)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={18} className="text-rose-600" />
                      <span>Architectural Verdict: Incorrect Diagnostic Hypothesis</span>
                    </>
                  )}
                </div>
                <p className="text-xs md:text-sm leading-relaxed mt-2">{gameFeedback.rationale}</p>
                <button
                  onClick={handleNextGameScenario}
                  className="mt-4 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#262626] transition"
                >
                  Proceed to Next Incident Case →
                </button>
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* VIEW 5: MASTERY TEST ACCORDION (12 QUESTIONS) */}
        {/* =================================================================== */}
        {activeTab === "mastery" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10 mb-16">
            <div className="max-w-3xl mb-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                Final Assessment • SRE Interview Prep
              </span>
              <h2 className="text-2xl font-black text-[#111111] mt-1">
                Linux for DevOps Mastery Test
              </h2>
              <p className="text-xs md:text-sm text-[#555555] mt-2 leading-relaxed">
                12 foundational questions derived from MIT, Stanford CS111, Cambridge OS, and production Linux manual
                pages. Click any question to reveal the rigorous architectural explanation.
              </p>
            </div>

            <div className="space-y-3">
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
                          Authoritative Operating Systems Answer:
                        </span>
                        {mq.a}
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
              DevOps & SRE Track • Module 1 Complete
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              Linux System Administration Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              From the Filesystem Hierarchy Standard, Inode vs Block Storage, and Kernel Process Scheduling to Octal
              Permissions, 6-Layer Network Diagnostics, systemd Units, journalctl Timelines, and Defensive Bash
              Automation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/learning/devops/git")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition flex items-center gap-1.5"
            >
              <span>Next: Module 2 — Git & Workflow</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
        <DevOpsPhase7Supplement data={PHASE7_DEVOPS_MOD_01_DATA} />
      </div>
    </div>
  );
}
