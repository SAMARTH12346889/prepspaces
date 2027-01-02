import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  FileCode,
  FileText,
  Search,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  BookOpen,
  Award,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Check,
  X,
  Copy,
  Activity,
  Layers,
  Fingerprint,
  Radio,
  Lock,
  Unlock,
  Key,
  Server,
  Database,
  Cpu,
  Clock,
  Eye,
  FileSearch,
  Network,
  Share2,
  HardDrive,
  RefreshCw,
  FolderLock,
  Flame,
  Workflow,
  BarChart3,
  Calendar,
  Sliders,
  SlidersHorizontal,
  Compass,
  FileSignature,
  FileCheck,
  PhoneCall,
  UserCheck,
  AlertOctagon,
  Scale,
  Target,
  Crosshair,
  ClipboardList,
  Binary,
  Globe,
  Users,
  Zap,
  Bug,
  GitMerge,
  Filter,
  AlertCircle
} from "lucide-react";
import { CybersecurityPhase8Supplement } from "./CybersecurityPhase8Widgets";

const PHASE8_CYBER_MOD_22_DATA = {
  "module": 22,
  "kicker": "Phase 8 Supplement · Module 22",
  "title": "Purple-team defensive validation loop",
  "liveDemo": {
    "href": "/cybersecurity-content/demos/22-red-blue-purple-teams.html",
    "label": "Live Workbench: 22-red-blue-purple-teams.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "**Existing lesson:** Red, Blue & Purple Team Operations · **Placement:** One Scenario, Three Perspectives"
    },
    {
      "type": "figure",
      "src": "/cybersecurity-content/assets/cyber22-architecture.svg",
      "alt": "Purple-team defensive validation loop: original instructional architecture diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching diagram; synthetic architecture and data, not vendor artwork or measured production evidence."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open the Purple-team defensive validation loop workbench](/cybersecurity-content/demos/22-red-blue-purple-teams.html). These exercises use only synthetic records, in-memory policy decisions and isolated local files. No real targets, active scans or external requests."
    },
    {
      "type": "p",
      "text": "**Download:** [Cybersecurity engineering lab source and worksheets](/cybersecurity-content/fixtures/cybersecurity-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Concept and engineering context"
    },
    {
      "type": "p",
      "text": "Red-team exercises emulate agreed adversary behaviors under explicit authorization; blue teams focus on prevention, detection and response; purple collaboration connects exercise evidence to defensive improvements; a white-team owner manages scope and safety. This lesson uses only a synthetic event replay with no adversary command, payload, credential activity, system probing or exploitation."
    },
    {
      "type": "h3",
      "text": "Practical defensive engineering"
    },
    {
      "type": "p",
      "text": "Start with a declared detection objective, such as recognizing repeated denied access decisions. Replay already-provided records in memory, check whether telemetry was collected, whether the rule triggered and whether analyst context was sufficient. Improve rule or instrumentation, retest the same fixture and compare gaps. A missing signal may reflect collection failure rather than a weak rule."
    },
    {
      "type": "h3",
      "text": "Worked example"
    },
    {
      "type": "p",
      "text": "A generated synthetic event exists but telemetry is off, so the result is not observed. With telemetry on but detection off, evidence exists without alert. Both on and a runbook available produce a validated toy exercise; a real control still needs broader representative testing."
    },
    {
      "type": "h3",
      "text": "Guided practice"
    },
    {
      "type": "p",
      "text": "Toggle collection, detection and response runbook. Observe stage outcomes. Record who owns each gap and what evidence confirms the repair."
    },
    {
      "type": "h3",
      "text": "Interview check and model answer"
    },
    {
      "type": "p",
      "text": "**Question:** What is the security boundary or evidence requirement in this exercise, and what does a passing result prove?"
    },
    {
      "type": "p",
      "text": "**Answer:** Purple teaming is a feedback process, not a contest or a claim that a single scenario measures total resilience. Use safe, repeatable test cases and clear success criteria."
    },
    {
      "type": "h3",
      "text": "Verify your understanding"
    },
    {
      "type": "ul",
      "items": [
        "Identify the data or policy that must be trusted and what must remain untrusted.",
        "Change the specified controls and record the observed output; distinguish an observed result from an assumption.",
        "Write a positive test for intended behavior and a negative test for a forbidden or failed condition. State one limitation of the teaching model.",
        "Record the evidence without real secrets, private records or external target details."
      ]
    },
    {
      "type": "h3",
      "text": "Workbench screenshots"
    },
    {
      "type": "figure",
      "src": "/cybersecurity-content/assets/cyber22-lab.webp",
      "alt": "Purple-team defensive validation loop workbench showing fixed fixture decision",
      "width": 1100,
      "height": 850,
      "badge": "Actual Local Workbench Capture (Not Production Evidence)",
      "caption": "Purple-team defensive validation loop workbench showing fixed fixture decision. Captured from the supplied local workbench; not production evidence."
    }
  ],
  "downloads": [
    {
      "href": "/cybersecurity-content/fixtures/cybersecurity-learner-lab.zip",
      "label": "cybersecurity-learner-lab.zip"
    }
  ],
  "downloadNote": "Interactive workbenches run strictly in your browser using bounded synthetic fixtures (no real targets, scanning, exploits, credentials, malware, sockets, or backend execution). Module 12 executes real browser Web Crypto AES-GCM with ephemeral keys and fresh random nonces. Model verdicts are educational — not certifications of production security.",
  "qa": [],
  "references": [
    {
      "label": "https://attack.mitre.org/",
      "href": "https://attack.mitre.org/"
    },
    {
      "label": "https://csrc.nist.gov/projects/incident-response",
      "href": "https://csrc.nist.gov/projects/incident-response"
    }
  ]
};

export default function CybersecurityRedBluePurple() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cybersecurity", "red-blue-purple-teams");
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState("theory");
  const [activeLesson, setActiveLesson] = useState(1);

  // Copy helper
  const [copiedSnippets, setCopiedSnippets] = useState({});
  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippets((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedSnippets((prev) => ({ ...prev, [id]: false }));
    }, 2000);
  };

  // ---------------------------------------------------------------------------
  // INTERACTIVE CHECKPOINTS (LESSONS 1 & 6)
  // ---------------------------------------------------------------------------
  const [checkpoint1Answer, setCheckpoint1Answer] = useState(null);
  const [checkpoint1Submitted, setCheckpoint1Submitted] = useState(false);

  const [checkpoint2Answer, setCheckpoint2Answer] = useState(null);
  const [checkpoint2Submitted, setCheckpoint2Submitted] = useState(false);

  // ---------------------------------------------------------------------------
  // LAB 1: DEFINE TEAM ROLES & EXERCISE CHARTER
  // ---------------------------------------------------------------------------
  const [lab1Objective, setLab1Objective] = useState("Validate detection and triage of unapproved IAM privileged-role assignments in cloud staging.");
  const [lab1Scenario, setLab1Scenario] = useState("T1098: Account Manipulation via synthetic role delegation");
  const [lab1RedLead, setLab1RedLead] = useState("Alex Vance (Simulation Operator)");
  const [lab1BlueLead, setLab1BlueLead] = useState("Sarah Lin (Detection Analyst)");
  const [lab1PurpleLead, setLab1PurpleLead] = useState("Marcus Brody (Exercise Coordinator)");
  const [lab1StopCondition, setLab1StopCondition] = useState("Any modification to production IAM or latency spike > 2,000ms");
  const [lab1GeneratedCharter, setLab1GeneratedCharter] = useState(false);

  // ---------------------------------------------------------------------------
  // LAB 2: ATT&CK-INFORMED DETECTION PLAN ARCHITECT
  // ---------------------------------------------------------------------------
  const [lab2Technique, setLab2Technique] = useState("T1098");
  const [lab2AttackVersion, setLab2AttackVersion] = useState("v20.0 (October 2026)");
  const [lab2DataSource, setLab2DataSource] = useState("cloud-audit");
  const [lab2Hypothesis, setLab2Hypothesis] = useState(
    "Detect privileged role changes that occur outside the approved change window or lack an associated valid ticket ID, followed by administrative activity."
  );
  const [lab2GeneratedPlan, setLab2GeneratedPlan] = useState(false);

  // ---------------------------------------------------------------------------
  // LAB 3: INVESTIGATE A SIMULATED DETECTION PIPELINE FAILURE
  // ---------------------------------------------------------------------------
  const [lab3SelectedFix, setLab3SelectedFix] = useState(null);
  const [lab3FixVerified, setLab3FixVerified] = useState(false);

  const lab3PipelineStages = [
    { stage: "1. Test Event Generated", status: "pass", detail: "Synthetic IAM RoleAssignment event emitted in lab environment." },
    { stage: "2. Raw Event Collected", status: "pass", detail: "Central syslog collector received JSON payload at 10:15:02 UTC." },
    { stage: "3. Actor Identity Parsed", status: "pass", detail: "Field 'actor.id' successfully normalized to 'lab-user-01'." },
    { stage: "4. Target Role Field Parsed", status: "fail", detail: "MISSING: Parser dropped 'requestParameters.roleArn' due to schema mismatch." },
    { stage: "5. Detection Rule Evaluated", status: "fail", detail: "Rule condition (target_role IN ['Admin','SecOps']) evaluated to NULL (No Match)." },
    { stage: "6. Alert Generated", status: "fail", detail: "No alert dispatched to SIEM queue." },
    { stage: "7. Analyst Case Created", status: "fail", detail: "SOC queue received 0 incidents." },
  ];

  // ---------------------------------------------------------------------------
  // LAB 4: DESIGN A PURPLE-TEAM DETECTION VALIDATION
  // ---------------------------------------------------------------------------
  const [lab4SelectedScenario, setLab4SelectedScenario] = useState("all");
  const lab4Scenarios = [
    {
      id: "approved",
      name: "Approved Change Window",
      roleChange: true,
      ticketValid: true,
      expectedAlert: false,
      actualResult: "No Alert (Correct)",
      classification: "True Negative"
    },
    {
      id: "unapproved",
      name: "Unapproved Privilege Escalation",
      roleChange: true,
      ticketValid: false,
      expectedAlert: true,
      actualResult: "Actionable Alert Dispatched (Correct)",
      classification: "True Positive"
    },
    {
      id: "routine",
      name: "Standard Read Operation",
      roleChange: false,
      ticketValid: false,
      expectedAlert: false,
      actualResult: "No Alert (Correct)",
      classification: "True Negative"
    },
    {
      id: "missing_ingestion",
      name: "Missing Ticket API Ingestion",
      roleChange: true,
      ticketValid: "null",
      expectedAlert: true,
      actualResult: "Medium Alert (Triage: Ingestion Degraded)",
      classification: "True Positive (Enriched)"
    }
  ];

  // ---------------------------------------------------------------------------
  // LAB 5: RUN AN AUTHORIZED, BENIGN CONTROL TEST (ATOMIC RED TEAM SIMULATOR)
  // ---------------------------------------------------------------------------
  const [lab5Step, setLab5Step] = useState(1);
  const [lab5PrereqPassed, setLab5PrereqPassed] = useState(false);
  const [lab5TestOutput, setLab5TestOutput] = useState(null);
  const [lab5CleanupDone, setLab5CleanupDone] = useState(false);

  const handleLab5RunTest = () => {
    setLab5TestOutput({
      command: "Invoke-AtomicTest T1098 -TestNumbers 1 -PromptForInputArgs $false",
      time: "2026-10-22T10:30:15Z",
      output: "[+] Simulating benign creation of local test role 'Atomic-Lab-Auditor'...\n[+] Event logged: Security ID 4728 (A member was added to a security-enabled group)\n[+] Test complete. Target role created in isolated sandbox.",
      detected: true,
      telemetry: "WinEventLog:Security / EventID: 4728 / TargetRole: Atomic-Lab-Auditor"
    });
    setLab5Step(3);
  };

  const handleLab5Cleanup = () => {
    setLab5CleanupDone(true);
    setLab5Step(4);
  };

  // ---------------------------------------------------------------------------
  // LAB 6: PURPLE-TEAM IMPROVEMENT CYCLE (BEFORE & AFTER)
  // ---------------------------------------------------------------------------
  const [lab6CycleStage, setLab6CycleStage] = useState("baseline"); // 'baseline', 'remediated', 'retested'

  // ---------------------------------------------------------------------------
  // 9-POINT PURPLE-TEAM READINESS CHECKLIST
  // ---------------------------------------------------------------------------
  const [checklist, setChecklist] = useState({
    c1: true,
    c2: true,
    c3: false,
    c4: false,
    c5: false,
    c6: false,
    c7: false,
    c8: false,
    c9: false,
  });

  const toggleChecklist = (key) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const checklistTotal = Object.values(checklist).filter(Boolean).length;

  // ---------------------------------------------------------------------------
  // QUIZ - 6 QUESTIONS (FROM SPECIFICATION)
  // ---------------------------------------------------------------------------
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = moduleData?.quiz || [];

  const handleSelectQuizAnswer = (qId, optionIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const calculateQuizScore = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        score++;
      }
    });
    return score;
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

    if (loading) {
    return <ModuleLoadingSkeleton track="cybersecurity" currentModuleId="red-blue-purple-teams" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cybersecurity" currentModuleId="red-blue-purple-teams" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased font-sans relative pb-20 selection:bg-[#111111] selection:text-white">
      {/* Ambient Atmospheric Glows */}


      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Track & Module Navigation */}
      <ModuleNav track="cybersecurity" currentModuleId="red-blue-purple-teams" />

        {/* ========================================================================= */}
        {/* HERO CARD                                                                 */}
        {/* ========================================================================= */}
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 md:p-10 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-linear-to-bl from-[#FF6B2C]/10 via-rose-400/5 to-transparent rounded-bl-full pointer-events-none" />

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#9A3412] border border-[#E5E5E5]">
              <Users className="w-3.5 h-3.5 text-[#C2410C]" />
              Module 22
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5]">
              Intermediate to Advanced
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
              Red Team Operations
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FAFAFA] text-[#111111] border border-[#E5E5E5]">
              Blue Team Defense
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              Detection Engineering &amp; Purple Teaming
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-[#111111] mb-4">
            Red Team and Blue Team Operations, Detection Engineering, and Purple Team Exercises
          </h1>

          <p className="text-base md:text-lg text-[#555555] max-w-4xl leading-relaxed mb-6">
            A resilient security organization unites two critical perspectives: how an adversary challenges defenses and how defenders detect, investigate, and respond to suspicious activity. Master the collaborative purple-team lifecycle: define exercise charters, structure threat-informed scenarios using <strong>MITRE ATT&CK Enterprise v20.0 (October 2026)</strong>, build hypothesis-driven detection analytics, isolate pipeline failures, and validate measurable defensive improvements.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E5E5E5]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-center text-[#C2410C]">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B] font-medium">Curriculum</p>
                <p className="text-sm font-bold text-[#111111]">8 In-Depth Lessons</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] flex items-center justify-center text-[#111111]">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B] font-medium">Practice</p>
                <p className="text-sm font-bold text-[#111111]">6 Interactive Sandboxes</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B] font-medium">Framework</p>
                <p className="text-sm font-bold text-[#111111]">MITRE ATT&CK v20.0</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#6B6B6B] font-medium">Capstone</p>
                <p className="text-sm font-bold text-[#111111]">Purple Team Cycle</p>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* NAVIGATION TABS                                                           */}
        {/* ========================================================================= */}
        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-[#E5E5E5] pb-3">
          <button
            onClick={() => setActiveTab("theory")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "theory"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>1. Curriculum &amp; Core Theory</span>
          </button>

          <button
            onClick={() => setActiveTab("labs")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "labs"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>2. Practical Labs &amp; Sandboxes</span>
          </button>

          <button
            onClick={() => setActiveTab("case-study")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "case-study"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>3. Walkthrough &amp; Case Study</span>
          </button>

          <button
            onClick={() => setActiveTab("quiz")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "quiz"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>4. Knowledge Assessment</span>
          </button>

          <button
            onClick={() => setActiveTab("capstone")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "capstone"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>5. Portfolio Capstone Project</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: CURRICULUM & THEORY                                               */}
        {/* ========================================================================= */}
        {activeTab === "theory" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Lesson Selector */}
            <div className="lg:col-span-1 space-y-2">
              <div className="p-4 bg-white/70 border border-[#E5E5E5] rounded-xl mb-4">
                <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">Module Lessons</p>
                <div className="space-y-1">
                  {[
                    { num: 1, title: "Red, Blue, Purple & White Teams" },
                    { num: 2, title: "Pentest vs Emulation vs Purple" },
                    { num: 3, title: "MITRE ATT&CK v20.0 Exercises" },
                    { num: 4, title: "Detection Engineering Lifecycle" },
                    { num: 5, title: "Running a Purple-Team Exercise" },
                    { num: 6, title: "Safe Emulation & Control Testing" },
                    { num: 7, title: "Measuring Coverage & Latency" },
                    { num: 8, title: "Governance, Comms & Reporting" },
                  ].map((l) => (
                    <button
                      key={l.num}
                      onClick={() => setActiveLesson(l.num)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium transition flex items-center justify-between cursor-pointer ${
                        activeLesson === l.num
                          ? "bg-[#111111] text-white font-semibold"
                          : "text-[#555555] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <span>Lesson {l.num}: {l.title}</span>
                      <ChevronRight className={`w-3 h-3 ${activeLesson === l.num ? "text-white" : "text-neutral-400"}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Learning Objectives Card */}
              <div className="p-4 bg-white/70 border border-[#E5E5E5] rounded-xl text-xs space-y-2">
                <p className="font-bold text-[#111111] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C2410C]" />
                  Key Takeaways
                </p>
                <ul className="space-y-1.5 text-[#555555] list-disc list-inside">
                  <li>Understand Red, Blue, Purple &amp; White roles</li>
                  <li>Structure tests using ATT&CK v20.0</li>
                  <li>Translate threat reports into safe hypotheses</li>
                  <li>Isolate pipeline failures (telemetry vs logic)</li>
                  <li>Perform Atomic Red Team simulations safely</li>
                  <li>Quantify detection and triage latencies</li>
                </ul>
              </div>
            </div>

            {/* Lesson Body */}
            <div className="lg:col-span-3 space-y-8">
              {/* LESSON 1 */}
              {activeLesson === 1 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 1</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Understanding Red, Blue, Purple and White Teams
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      Defining organizational responsibilities, core missions, shared perspectives, and common misconceptions.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      Modern enterprise defense requires continuous verification. Organizations cannot assume their security tooling works simply because agents are installed and licenses are active. Four distinct functional perspectives collaborate to test, defend, coordinate, and improve the defensive posture:
                    </p>

                    {/* Team Definitions Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                      <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50">
                        <span className="text-xs font-bold text-rose-700 uppercase flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5" />
                          Red Team (Adversary Emulation)
                        </span>
                        <p className="text-xs text-[#555555] mt-2">
                          An authorized team that simulates agreed adversary behaviors to assess security posture, demonstrate business impact, and evaluate whether attack paths can be detected or prevented. A professional red team strictly adheres to Rules of Engagement (RoE).
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                        <span className="text-xs font-bold text-[#111111] uppercase flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Blue Team (Defensive Operations)
                        </span>
                        <p className="text-xs text-[#555555] mt-2">
                          Responsible for protecting the environment: monitoring and investigating alerts, managing endpoint/cloud/identity controls, developing and tuning detection analytics, handling incidents, and remediating weaknesses.
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FFF4EE]/50">
                        <span className="text-xs font-bold text-[#C2410C] uppercase flex items-center gap-1.5">
                          <GitMerge className="w-3.5 h-3.5" />
                          Purple Team (Collaborative Validation)
                        </span>
                        <p className="text-xs text-[#555555] mt-2">
                          A collaborative working model connecting simulated adversary behavior directly to measurable defensive improvements. Instead of operating in silos, red and blue work together to test hypotheses, inspect telemetry, tune rules, and retest.
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-[#D4D4D8] bg-[#F4F4F5]/60">
                        <span className="text-xs font-bold text-[#555555] uppercase flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5" />
                          White Team (Exercise Oversight)
                        </span>
                        <p className="text-xs text-[#555555] mt-2">
                          Provides independent exercise coordination and neutral governance: managing scope boundaries, safety compliance, timeline schedules, emergency stop triggers, and adjudication of findings between competing teams.
                        </p>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Team Comparison Matrix</h3>
                    <div className="overflow-x-auto my-3">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#F4F4F5] text-[#111111] border-b border-[#E5E5E5]">
                            <th className="p-3 font-semibold">Team</th>
                            <th className="p-3 font-semibold">Primary Question</th>
                            <th className="p-3 font-semibold">Typical Responsibilities</th>
                            <th className="p-3 font-semibold">Main Outputs</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-rose-900">Red Team</td>
                            <td className="p-3 text-[#555555]">Can the agreed adversary behavior achieve the exercise objective?</td>
                            <td className="p-3 text-[#555555]">Threat emulation, controlled testing, evasion analysis, and evidence gathering.</td>
                            <td className="p-3 text-[#111111] font-medium">Test logs, behavior observations, and defensive gaps.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Blue Team</td>
                            <td className="p-3 text-[#555555]">Can we prevent, detect, investigate, and respond to the behavior?</td>
                            <td className="p-3 text-[#555555]">Monitoring, alert triage, incident response, hardening, and rule engineering.</td>
                            <td className="p-3 text-[#111111] font-medium">Alerts, investigation cases, containment actions, and control fixes.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA] bg-[#FFF4EE]/40">
                            <td className="p-3 font-bold text-[#9A3412]">Purple Team</td>
                            <td className="p-3 text-[#9A3412] font-medium">How do we validate and improve defensive capabilities together?</td>
                            <td className="p-3 text-[#9A3412]">Shared hypotheses, joint test execution, pipeline telemetry tuning, and retesting.</td>
                            <td className="p-3 text-[#9A3412] font-bold">Validated detections, telemetry coverage improvements, and metrics.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">White Team</td>
                            <td className="p-3 text-[#555555]">Is the exercise being conducted safely, within scope, and as agreed?</td>
                            <td className="p-3 text-[#555555]">Scope oversight, schedule control, escalation handling, and safety stop decisions.</td>
                            <td className="p-3 text-[#111111] font-medium">Exercise timeline, safety decisions, and official completion record.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">One Scenario, Three Perspectives</h3>
                    <p>
                      Consider a simulated identity-security scenario: a training account experiences an anomalous authentication event followed immediately by an administrative role assignment in a mock environment.
                    </p>
                    <ul className="list-disc list-inside space-y-1.5 pl-2 text-[#555555]">
                      <li><strong>Red Team Perspective:</strong> The operator executes the agreed sequence and verifies whether the simulation successfully generates the expected event artifacts without triggering unintended alarms.</li>
                      <li><strong>Blue Team Perspective:</strong> SOC analysts review authentication logs, directory audit trails, and correlation alerts to see if the anomaly was caught, contextualized, and triaged effectively.</li>
                      <li><strong>Purple Team Perspective:</strong> Both teams sit together, compare expected telemetry with actual SIEM events, discover that the target role name was dropped by the log parser, patch the parser, and rerun the test to confirm end-to-end alert delivery.</li>
                    </ul>

                    {/* Common Misconceptions */}
                    <h3 className="text-lg font-bold text-[#111111] pt-2">Common Misconceptions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Misconception 1: &quot;Red team wins if defenders miss an alert.&quot;</strong>
                        <p className="text-[#555555] mt-1">A missed alert is not a defeat; it is an invaluable finding that exposes a visibility or detection gap to be remediated.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Misconception 2: &quot;Blue team wins by generating the most alerts.&quot;</strong>
                        <p className="text-[#555555] mt-1">High alert volume causes alert fatigue and analyst burnout. Detections must be high-fidelity, contextual, and actionable.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Misconception 3: &quot;Purple teaming is just a post-pentest meeting.&quot;</strong>
                        <p className="text-[#555555] mt-1">Purple teaming is a structured, iterative validation process with predefined hypotheses, telemetry requirements, and retest criteria.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Misconception 4: &quot;If EDR alerts on one test, we are completely safe.&quot;</strong>
                        <p className="text-[#555555] mt-1">A single alert on one endpoint does not prove universal coverage across identities, clouds, network boundaries, or sub-techniques.</p>
                      </div>
                    </div>

                    {/* Interactive Checkpoint */}
                    <div className="mt-6 p-5 rounded-xl border border-[#E5E5E5] bg-[#FFF4EE]/40">
                      <p className="font-bold text-[#111111] text-sm flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#C2410C]" />
                        Checkpoint: What is the Primary Output of Purple Teaming?
                      </p>
                      <p className="text-xs text-[#555555] mt-1">
                        Select the statement that best characterizes a successful purple-team engagement:
                      </p>

                      <div className="space-y-2 mt-3">
                        {[
                          { id: "a", label: "A 200-page list of executed adversary scripts showing how many systems were compromised." },
                          { id: "b", label: "A verified defensive improvement—such as improved telemetry, tuned detection rules, and validated retest results." },
                          { id: "c", label: "A victory certificate proving the red team bypassed all firewalls." }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => {
                              setCheckpoint1Answer(opt.id);
                              setCheckpoint1Submitted(true);
                            }}
                            className={`w-full text-left p-3 rounded-xl border text-xs transition cursor-pointer flex items-center gap-2 ${
                              checkpoint1Answer === opt.id
                                ? "border-[#C2410C] bg-white font-semibold text-[#111111]"
                                : "border-[#E5E5E5] bg-white hover:bg-white text-[#555555]"
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full border border-[#D4D4D8] flex items-center justify-center font-bold text-[10px]">
                              {opt.id.toUpperCase()}
                            </span>
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>

                      {checkpoint1Submitted && (
                        <div className={`mt-3 p-3 rounded-xl text-xs ${
                          checkpoint1Answer === "b"
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            : "bg-rose-100 text-rose-900 border border-rose-300"
                        }`}>
                          {checkpoint1Answer === "b" ? (
                            <p className="flex items-center gap-1.5 font-medium">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              Correct! The defining outcome of purple teaming is a measurable, verified defensive improvement—not merely an inventory of executed attacks.
                            </p>
                          ) : (
                            <p className="flex items-center gap-1.5 font-medium">
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                              Incorrect. A list of attacks or bragging rights provides zero lasting value. The goal is closing security gaps through collaboration and verified retesting.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* LESSON 2 */}
              {activeLesson === 2 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 2</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Penetration Testing, Red Teaming and Adversary Emulation
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      Distinguishing exercise types, threat intelligence workflows, and avoiding blind script execution.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      While penetration tests, red-team engagements, and adversary emulation exercises all involve simulated attacks, each discipline answers fundamentally different security questions:
                    </p>

                    {/* Comparison Table */}
                    <div className="overflow-x-auto my-3">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#F4F4F5] text-[#111111] border-b border-[#E5E5E5]">
                            <th className="p-3 font-semibold">Approach</th>
                            <th className="p-3 font-semibold">Main Goal</th>
                            <th className="p-3 font-semibold">Typical Scope</th>
                            <th className="p-3 font-semibold">Success Measure</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Penetration Test</td>
                            <td className="p-3">Validate selected security vulnerabilities and exploitability.</td>
                            <td className="p-3">Defined application, network, or cloud assets.</td>
                            <td className="p-3 text-[#555555]">Confirmed vulnerability findings and actionable remediation.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-rose-900">Red-Team Exercise</td>
                            <td className="p-3">Evaluate organizational defense against a realistic adversary scenario.</td>
                            <td className="p-3">Broad scope governed by the strategic exercise objective.</td>
                            <td className="p-3 text-[#555555]">Whether the objective and defensive controls were thoroughly evaluated.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-amber-900">Adversary Emulation</td>
                            <td className="p-3">Reproduce selected behaviors associated with a specific documented threat actor.</td>
                            <td className="p-3">Specific behavior sequence or threat-informed emulation plan.</td>
                            <td className="p-3 text-[#555555]">Whether expected behaviors and defensive observations were reproduced.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA] bg-[#FFF4EE]/50">
                            <td className="p-3 font-bold text-[#9A3412]">Purple-Team Exercise</td>
                            <td className="p-3 font-medium text-[#9A3412]">Collaboratively improve detection, triage, and response capabilities.</td>
                            <td className="p-3 text-[#9A3412]">Focused use cases and controlled scenarios.</td>
                            <td className="p-3 text-[#9A3412] font-bold">Measurable improvement in visibility, detection, or response latency.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Tabletop Exercise</td>
                            <td className="p-3">Evaluate decision-making, escalation, and coordination through discussion.</td>
                            <td className="p-3">Defined scenario without executing technical actions.</td>
                            <td className="p-3 text-[#555555]">Whether roles, decisions, and escalation procedures functioned effectively.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Building an Exercise from Threat Intelligence (9-Step Workflow)</h3>
                    <p>
                      Rather than downloading random exploit payloads from GitHub, professional teams translate public cyber threat intelligence (CTI) into structured defensive validations using this 9-step workflow:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">1. Select Threat</span>
                        <p className="text-[#555555] mt-1">Choose a documented behavior that poses real risk to the organization.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">2. Define Objective</span>
                        <p className="text-[#555555] mt-1">State which control or detection capability will be tested.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">3. Map Behavior</span>
                        <p className="text-[#555555] mt-1">Identify relevant ATT&CK tactics, techniques, and detection analytics.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">4. Choose Safe Representation</span>
                        <p className="text-[#555555] mt-1">Use synthetic logs or benign actions instead of live malware.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">5. Define Expected Observations</span>
                        <p className="text-[#555555] mt-1">Specify what the endpoint, identity provider, or SIEM must log.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">6. Set Safety Controls</span>
                        <p className="text-[#555555] mt-1">Define explicit scope, test window, stop conditions, and cleanup.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">7. Run the Test</span>
                        <p className="text-[#555555] mt-1">Execute the approved benign or simulated event sequence.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">8. Evaluate Result</span>
                        <p className="text-[#555555] mt-1">Check collection, parsing, detection, triage, and response.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#C2410C]">9. Improve &amp; Retest</span>
                        <p className="text-[#555555] mt-1">Tune analytics, correct schemas, and rerun the identical test.</p>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Avoid Blindly Copying Threat Reports</h3>
                    <p>
                      Threat reports describe what happened in someone else&apos;s environment. Copying malware binaries or unverified command strings into your environment creates severe operational danger. Instead, <strong>extract the behavioral pattern</strong> (e.g. creating a local user and adding them to an administrative group) and test that behavior using the least intrusive method possible.
                    </p>
                  </div>
                </div>
              )}

              {/* LESSON 3 */}
              {activeLesson === 3 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 3</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      MITRE ATT&CK and Threat-Informed Exercises
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      Navigating ATT&CK Enterprise v20.0 (October 2026), tactics, techniques, detection strategies, and analytics.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      <strong>MITRE ATT&CK®</strong> is a curated knowledge base of adversary tactics and techniques based on real-world observations. It serves as the common taxonomy bridging red and blue teams. The current official release, <strong>ATT&CK Enterprise v20.0 (October 13, 2026)</strong>, substantially expanded detection-oriented resources, including formal Detection Strategies and Analytics.
                    </p>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Hierarchical Structure of ATT&CK</h3>
                    <div className="overflow-x-auto my-3">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#F4F4F5] text-[#111111] border-b border-[#E5E5E5]">
                            <th className="p-3 font-semibold">Hierarchy Term</th>
                            <th className="p-3 font-semibold">Formal Definition</th>
                            <th className="p-3 font-semibold">Example in Defensive Exercise</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Tactic</td>
                            <td className="p-3">The adversary&apos;s tactical objective (the &quot;Why&quot;).</td>
                            <td className="p-3 text-[#555555]"><em>Privilege Escalation</em> (TA0004)</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Technique</td>
                            <td className="p-3">A general method used to achieve a tactical goal (the &quot;How&quot;).</td>
                            <td className="p-3 text-[#555555]"><em>Account Manipulation</em> (T1098)</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Sub-Technique</td>
                            <td className="p-3">A specific technical implementation of a technique.</td>
                            <td className="p-3 text-[#555555]"><em>Additional Cloud Credentials</em> (T1098.001)</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Procedure</td>
                            <td className="p-3">The exact observed sequence of actions taken by an adversary.</td>
                            <td className="p-3 text-[#555555]">Using AWS CLI <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">aws iam attach-role-policy</code></td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA] bg-[#FFF4EE]/50">
                            <td className="p-3 font-bold text-[#9A3412]">Detection Strategy</td>
                            <td className="p-3 text-[#9A3412] font-medium">A structured defensive concept for identifying relevant activity.</td>
                            <td className="p-3 text-[#9A3412]">Correlate identity changes with unexpected admin actions.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA] bg-[#FFF4EE]/50">
                            <td className="p-3 font-bold text-[#9A3412]">Analytic</td>
                            <td className="p-3 text-[#9A3412] font-medium">Specific detection logic or query evaluating evidence patterns.</td>
                            <td className="p-3 text-[#9A3412]">SIEM rule matching role assignments without approved change ID.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">From ATT&CK to a Defensible Detection Hypothesis</h3>
                    <p>
                      Never write detection rules based on technique names alone. Formulate a structured 8-point hypothesis:
                    </p>
                    <div className="bg-[#111111] text-neutral-200 rounded-xl p-4 font-mono text-xs space-y-1.5 leading-relaxed">
                      <p><span className="text-[#FF8A57]">1. Behavior:</span> Simulated role delegation via AWS IAM without ticket reference.</p>
                      <p><span className="text-[#FF8A57]">2. Objective:</span> Detect unapproved permission elevation before attacker accesses S3 buckets.</p>
                      <p><span className="text-[#FF8A57]">3. Data Sources:</span> CloudTrail audit logs (<code className="text-emerald-300">eventName: AttachRolePolicy</code>), Okta auth records.</p>
                      <p><span className="text-[#FF8A57]">4. Expected Evidence:</span> Principal ARN, target role ARN, timestamp, source IP, ticket parameter.</p>
                      <p><span className="text-[#FF8A57]">5. Detection Logic:</span> EventName in (&apos;AttachUserPolicy&apos;,&apos;AttachRolePolicy&apos;) AND change_ticket IS NULL.</p>
                      <p><span className="text-[#FF8A57]">6. Benign Alternatives:</span> Automated Terraform CI/CD pipelines deploying infrastructure updates.</p>
                      <p><span className="text-[#FF8A57]">7. Response Action:</span> SOC verifies ticket status; if unapproved, revokes policy and isolates session.</p>
                      <p><span className="text-[#FF8A57]">8. Known Limitations:</span> Does not detect pre-existing over-privileged service accounts.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* LESSON 4 */}
              {activeLesson === 4 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 4</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Detection Engineering Fundamentals
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      The detection lifecycle, telemetry dependencies, Sigma rule specifications, and alert quality metrics.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      <strong>Detection Engineering</strong> is the disciplined practice of designing, implementing, validating, maintaining, and improving analytics that identify suspicious activity. A detection rule is useless if the required data is never collected, or if its alerts overwhelm analysts with benign noise.
                    </p>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The Detection Engineering Lifecycle</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs pt-1">
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="text-[10px] font-bold text-neutral-400 block">Phase 1</span>
                        <strong className="text-[#111111]">Define Behavior</strong>
                      </div>
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="text-[10px] font-bold text-neutral-400 block">Phase 2</span>
                        <strong className="text-[#111111]">Identify Telemetry</strong>
                      </div>
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5]">
                        <span className="text-[10px] font-bold text-[#C2410C] block">Phase 3</span>
                        <strong className="text-[#9A3412]">Design Analytic</strong>
                      </div>
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5]">
                        <span className="text-[10px] font-bold text-[#C2410C] block">Phase 4</span>
                        <strong className="text-[#9A3412]">Test Logic</strong>
                      </div>
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="text-[10px] font-bold text-neutral-400 block">Phase 5</span>
                        <strong className="text-[#111111]">Deploy &amp; Monitor</strong>
                      </div>
                      <div className="p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="text-[10px] font-bold text-neutral-400 block">Phase 6</span>
                        <strong className="text-[#111111]">Tune &amp; Retest</strong>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Required Telemetry Matrix</h3>
                    <div className="overflow-x-auto my-3">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-[#F4F4F5] text-[#111111] border-b border-[#E5E5E5]">
                            <th className="p-3 font-semibold">Telemetry Source</th>
                            <th className="p-3 font-semibold">Critical Fields &amp; Context</th>
                            <th className="p-3 font-semibold">Common Failure Point</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Identity Provider (IdP)</td>
                            <td className="p-3">User principal, auth result, MFA status, IP geolocation, session UUID.</td>
                            <td className="p-3 text-[#555555]">SSO logs not forwarded to central SIEM; session tokens unindexed.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Cloud Audit Logs</td>
                            <td className="p-3">Actor identity, eventName, requestParameters, roleArn, source IP, userAgent.</td>
                            <td className="p-3 text-[#555555]">Nested JSON objects dropped by log normalizers.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Endpoint Telemetry (EDR)</td>
                            <td className="p-3">Process GUID, command-line arguments, parent process, file hashes.</td>
                            <td className="p-3 text-[#555555]">Command-line arguments truncated by sensor buffer limits.</td>
                          </tr>
                          <tr className="hover:bg-[#FAFAFA]">
                            <td className="p-3 font-bold text-[#111111]">Change Management</td>
                            <td className="p-3">Ticket ID, approved time window, authorized owner, target systems.</td>
                            <td className="p-3 text-[#555555]">ITSM API rate-limited; cannot enrich in real time.</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Pseudocode: Detection Analytic</h3>
                    <div className="bg-[#111111] text-neutral-200 rounded-xl p-4 font-mono text-xs relative">
                      <button
                        onClick={() => handleCopy("pseudo", `IF event_type == "privileged_role_change"\n   AND matching_approved_ticket == FALSE\nTHEN\n   CREATE_ALERT(\n      severity: "High",\n      title: "Unapproved Privileged Role Assignment",\n      enrichment: [actor_id, target_role, source_ip, session_time]\n   )\n   DO NOT declare incident automatically until analyst verifies ticket status.`)}
                        className="absolute top-3 right-3 text-neutral-400 hover:text-white transition cursor-pointer"
                      >
                        {copiedSnippets["pseudo"] ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <pre className="text-xs leading-relaxed">{`IF event_type == "privileged_role_change"
   AND matching_approved_ticket == FALSE
THEN
   CREATE_ALERT(
      severity: "High",
      title: "Unapproved Privileged Role Assignment",
      enrichment: [actor_id, target_role, source_ip, session_time]
   )
   DO NOT declare incident automatically until analyst verifies ticket status.`}</pre>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Alert Quality: True vs. False Outcomes</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50">
                        <span className="font-bold text-emerald-900">True Positive (TP)</span>
                        <p className="text-[#555555] mt-1">Rule correctly fires on the simulated malicious behavior.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#111111]">True Negative (TN)</span>
                        <p className="text-[#555555] mt-1">Benign baseline operations do not trigger false alerts.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/50">
                        <span className="font-bold text-rose-900">False Positive (FP)</span>
                        <p className="text-[#555555] mt-1">Benign routine admin action incorrectly flagged as threat.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/50">
                        <span className="font-bold text-amber-900">False Negative (FN)</span>
                        <p className="text-[#555555] mt-1">Simulated adversary behavior executed completely undetected.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* LESSON 5 */}
              {activeLesson === 5 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 5</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Planning and Running a Purple-Team Exercise
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      The 7-phase exercise lifecycle, 4 primary roles, isolating pipeline failures, and blame-free debriefs.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      A successful purple-team exercise is not a chaotic hackathon. It is a structured, repeatable experiment designed to validate whether defensive controls perform as intended under realistic conditions.
                    </p>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The 7 Exercise Phases</h3>
                    <div className="space-y-2 pt-1">
                      {[
                        { step: 1, name: "Plan", desc: "Define detection hypothesis, authorization, test behavior, expected telemetry, and safety controls." },
                        { step: 2, name: "Baseline", desc: "Verify log ingestion pipeline health and record pre-exercise detection behavior." },
                        { step: 3, name: "Simulate", desc: "Execute the approved benign or synthetic behavior in the controlled test environment." },
                        { step: 4, name: "Observe", desc: "Inspect raw logs, normalized schemas, SIEM correlation alerts, and analyst workflow." },
                        { step: 5, name: "Collaborate", desc: "Jointly compare expected vs. actual outcomes, documenting telemetry or logic gaps." },
                        { step: 6, name: "Improve", desc: "Patch log parsers, update detection queries, or refine the analyst triage playbook." },
                        { step: 7, name: "Retest", desc: "Rerun the identical test scenario and regression baselines to verify improvement." },
                      ].map((p) => (
                        <div key={p.step} className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] flex items-start gap-3 text-xs">
                          <span className="w-6 h-6 rounded-lg bg-[#F4F4F5] text-[#9A3412] font-bold flex items-center justify-center shrink-0">
                            {p.step}
                          </span>
                          <div>
                            <p className="font-bold text-[#111111]">{p.name}</p>
                            <p className="text-[#555555] mt-0.5">{p.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The 8 Stages of Pipeline Failure</h3>
                    <p>
                      When a simulated attack fails to produce an alert, inexperienced teams reflexively blame the detection query. In reality, failure can occur at any point along the 8-stage pipeline:
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5 pl-2 text-[#555555] text-xs">
                      <li><strong>Generation Failure:</strong> The source system failed to emit an audit log for the action.</li>
                      <li><strong>Collection Failure:</strong> Log forwarder crashed or network egress blocked packet delivery.</li>
                      <li><strong>Parsing Failure:</strong> Log collector received raw text but failed to parse JSON structure.</li>
                      <li><strong>Normalization Failure:</strong> Field was parsed as <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">Role_ARN</code> instead of the standardized <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">target_role</code>.</li>
                      <li><strong>Logic Failure:</strong> Query condition did not match (e.g. case sensitivity or syntax bug).</li>
                      <li><strong>Suppression Failure:</strong> SIEM deduplication or rate-limiting suppressed the alert.</li>
                      <li><strong>Delivery Failure:</strong> Alert was created but webhook/email to SOC ticketing failed.</li>
                      <li><strong>Triage Failure:</strong> Alert arrived, but the analyst misunderstood its severity and closed it.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* LESSON 6 */}
              {activeLesson === 6 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 6</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Safe Emulation, Controlled Testing &amp; Cleanup
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      Hierarchy of test intrusiveness, Atomic Red Team safety guidelines, and environment restoration.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      Adversary emulation carries inherent operational risk. An emulation script that alters security configurations, resets credentials, or introduces rogue persistence can cause outages or security incidents. Professional testers always select the <strong>least intrusive useful test</strong>.
                    </p>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The Hierarchy of Test Intrusiveness</h3>
                    <div className="space-y-2 pt-1 text-xs">
                      <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50">
                        <strong className="text-emerald-950 font-bold">1. Synthetic Logs Review (Least Intrusive)</strong>
                        <p className="text-[#555555] mt-0.5">Replay fabricated, harmless JSON log files into parser/SIEM. Zero host risk.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111] font-bold">2. Local Harmless Test Event</strong>
                        <p className="text-[#555555] mt-0.5">Generate benign event on an isolated virtual machine (e.g. <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">whoami</code> or dummy user).</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111] font-bold">3. Dedicated Test Environment</strong>
                        <p className="text-[#555555] mt-0.5">Staging cloud account or replica Active Directory with synthetic identities.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/50">
                        <strong className="text-amber-950 font-bold">4. Controlled Emulation Framework (Atomic Red Team)</strong>
                        <p className="text-[#555555] mt-0.5">Pre-scripted, documented atomic tests with validated prerequisites and cleanup commands.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/50">
                        <strong className="text-rose-950 font-bold">5. Invasive Adversary Emulation (Most Intrusive)</strong>
                        <p className="text-[#555555] mt-0.5">Requires formal executive authorization, 24/7 white-team oversight, and emergency halt procedures.</p>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Cleanup is Mandatory, Not Optional</h3>
                    <p>
                      Every test plan must specify the exact rollback procedure. Leaving artifacts behind (such as temporary test accounts or modified firewall rules) introduces new security vulnerabilities.
                    </p>

                    {/* Interactive Checkpoint */}
                    <div className="mt-6 p-5 rounded-xl border border-[#E5E5E5] bg-[#FFF4EE]/40">
                      <p className="font-bold text-[#111111] text-sm flex items-center gap-2">
                        <AlertOctagon className="w-4 h-4 text-rose-600" />
                        Checkpoint: Unexpected System State Change
                      </p>
                      <p className="text-xs text-[#555555] mt-1">
                        During an Atomic Red Team simulation, an automated script unexpectedly modifies a global security group in staging. What must the operator do?
                      </p>

                      <div className="space-y-2 mt-3">
                        {[
                          { id: "a", label: "Quietly run manual undo commands and hope no one notices." },
                          { id: "b", label: "Immediately pause testing, notify the exercise coordinator, follow documented cleanup/incident procedures, and wait for approval before resuming." },
                          { id: "c", label: "Continue running tests to see if the blue team detects the configuration change." }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => {
                              setCheckpoint2Answer(opt.id);
                              setCheckpoint2Submitted(true);
                            }}
                            className={`w-full text-left p-3 rounded-xl border text-xs transition cursor-pointer flex items-center gap-2 ${
                              checkpoint2Answer === opt.id
                                ? "border-[#C2410C] bg-white font-semibold text-[#111111]"
                                : "border-[#E5E5E5] bg-white hover:bg-white text-[#555555]"
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full border border-[#D4D4D8] flex items-center justify-center font-bold text-[10px]">
                              {opt.id.toUpperCase()}
                            </span>
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>

                      {checkpoint2Submitted && (
                        <div className={`mt-3 p-3 rounded-xl text-xs ${
                          checkpoint2Answer === "b"
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            : "bg-rose-100 text-rose-900 border border-rose-300"
                        }`}>
                          {checkpoint2Answer === "b" ? (
                            <p className="flex items-center gap-1.5 font-medium">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              Correct! Unplanned state changes trigger an immediate halt, coordinator escalation, and structured rollback. Improvising unreviewed fixes creates operational danger.
                            </p>
                          ) : (
                            <p className="flex items-center gap-1.5 font-medium">
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                              Incorrect. Concealing unintended changes or continuing to test violates Rules of Engagement and can cause outages or breaches.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* LESSON 7 */}
              {activeLesson === 7 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 7</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Measuring Detection Coverage &amp; Response Latency
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      Differentiating detection, triage, investigation, and response latencies; before-and-after metrics; and gap taxonomy.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      Counting the sheer number of detection rules in a SIEM does not measure defensive posture. What matters is whether the team can observe, alert on, investigate, and contain adversary behavior before damage occurs.
                    </p>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The Latency Breakdown</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">1. Detection Latency</strong>
                        <p className="text-[#555555] mt-1">Time from simulation execution until the SIEM generates an alert.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">2. Triage Latency</strong>
                        <p className="text-[#555555] mt-1">Time taken for an analyst to acknowledge and begin reviewing the alert.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">3. Investigation Latency</strong>
                        <p className="text-[#555555] mt-1">Time required to correlate evidence, identify blast radius, and determine impact.</p>
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">4. Response Latency</strong>
                        <p className="text-[#555555] mt-1">Time taken to execute containment actions (e.g. revoking credentials, isolating host).</p>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The 7 Gap Classifications</h3>
                    <p>
                      Classifying failures accurately ensures that remediation effort is assigned to the correct engineering discipline:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Visibility Gap:</strong> Event was never logged or collected by central telemetry.
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Data-Quality Gap:</strong> Event existed but required fields were dropped or malformed.
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Detection Gap:</strong> Normalized data existed, but analytic logic did not match.
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Context Gap:</strong> Alert fired, but lacked essential user or resource context.
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Workflow Gap:</strong> Alert reached SIEM, but no clear escalation playbook existed.
                      </div>
                      <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <strong className="text-[#111111]">Response Gap:</strong> Incident confirmed, but team lacked tools/permissions to contain.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* LESSON 8 */}
              {activeLesson === 8 && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
                  <div className="border-b border-[#E5E5E5] pb-4">
                    <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Lesson 8</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                      Purple-Team Governance, Communication &amp; Reporting
                    </h2>
                    <p className="text-sm text-[#6B6B6B] mt-1">
                      Disclosure models, distinguishing test activity from real incidents, and actionable executive reports.
                    </p>
                  </div>

                  <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
                    <p>
                      Clear governance ensures that purple teaming improves security without disrupting real-world operations or creating ambiguity during active incidents.
                    </p>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">The Three Disclosure Models</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                      <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FFF4EE]/50">
                        <span className="font-bold text-[#9A3412]">Fully Informed (Collaborative)</span>
                        <p className="text-[#555555] mt-1">Defenders know exact timing, scenario, and payloads. Best for engineering new detections and debugging parsers.</p>
                      </div>
                      <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#111111]">Partially Informed</span>
                        <p className="text-[#555555] mt-1">Defenders know an exercise will occur within a week, but not the specific hour or technique. Tests triage response.</p>
                      </div>
                      <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                        <span className="font-bold text-[#111111]">Blind (White-Team Coordinated)</span>
                        <p className="text-[#555555] mt-1">Defenders receive no advance warning. White team closely monitors to ensure safety and prevent live incident panic.</p>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] pt-2">Distinguishing Exercises from Real Incidents</h3>
                    <p>
                      If an analyst encounters suspicious activity during an exercise window that does not match the exercise schedule or uses unauthorized IP addresses, they must treat it as a <strong>real live incident</strong> and immediately notify the White Team coordinator.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PRACTICAL LABS & SANDBOXES                                        */}
        {/* ========================================================================= */}
        {activeTab === "labs" && (
          <div className="space-y-8">
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-6">
                <div>
                  <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Interactive Sandboxes</span>
                  <h2 className="text-2xl font-extrabold text-[#111111] mt-1">
                    Hands-On Purple Teaming, Pipeline Debugging &amp; Validation Labs
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6B6B6B] font-medium">Readiness Meter:</span>
                  <div className="w-32 bg-[#F4F4F5] rounded-full h-3 overflow-hidden border border-[#E5E5E5]">
                    <div
                      className="bg-[#C2410C] h-full transition-all duration-300"
                      style={{ width: `${(checklistTotal / 9) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#111111]">{checklistTotal}/9</span>
                </div>
              </div>

              {/* LAB 1: DEFINE TEAM ROLES & EXERCISE CHARTER */}
              <div className="mb-10 p-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-center text-[#C2410C]">
                      <FileSignature className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#111111] text-base">Lab 1: Exercise Charter &amp; Team Role Architect</h3>
                      <p className="text-xs text-[#6B6B6B]">Define measurable objectives, role allocations, authorized environments, and safety boundaries.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setLab1GeneratedCharter(true)}
                    className="px-4 py-2 bg-[#111111] hover:bg-[#C2410C] text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Generate Exercise Charter
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">Exercise Objective:</label>
                    <input
                      type="text"
                      value={lab1Objective}
                      onChange={(e) => setLab1Objective(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D4D4D8] rounded-xl font-mono text-xs text-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">Threat-Informed Scenario:</label>
                    <input
                      type="text"
                      value={lab1Scenario}
                      onChange={(e) => setLab1Scenario(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D4D4D8] rounded-xl font-mono text-xs text-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">Simulation Operator (Red):</label>
                    <input
                      type="text"
                      value={lab1RedLead}
                      onChange={(e) => setLab1RedLead(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D4D4D8] rounded-xl text-xs text-[#111111]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">Detection Analyst (Blue):</label>
                    <input
                      type="text"
                      value={lab1BlueLead}
                      onChange={(e) => setLab1BlueLead(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D4D4D8] rounded-xl text-xs text-[#111111]"
                    />
                  </div>
                </div>

                {lab1GeneratedCharter && (
                  <div className="mt-4 p-4 rounded-xl bg-white border border-[#E5E5E5] text-xs space-y-2">
                    <p className="font-bold text-[#111111] flex items-center justify-between">
                      <span>PURPLE TEAM EXERCISE CHARTER: VALIDATED</span>
                      <span className="text-[10px] text-[#C2410C] bg-[#F4F4F5] px-2 py-0.5 rounded border border-[#E5E5E5]">Charter ID: PT-2026-CH-01</span>
                    </p>
                    <div className="bg-[#111111] text-neutral-200 p-3 rounded-lg font-mono text-[11px] leading-relaxed">
                      [EXERCISE SPECIFICATION]<br/>
                      - Objective: {lab1Objective}<br/>
                      - Behavior Scenario: {lab1Scenario}<br/>
                      - Coordinator / White Team: {lab1PurpleLead}<br/>
                      - Simulation Lead (Red): {lab1RedLead} | Detection Lead (Blue): {lab1BlueLead}<br/>
                      - Stop Condition: {lab1StopCondition}
                    </div>
                  </div>
                )}
              </div>

              {/* LAB 2: ATT&CK-INFORMED DETECTION PLAN ARCHITECT */}
              <div className="mb-10 p-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-center text-[#111111]">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#111111] text-base">Lab 2: ATT&CK v20.0 Detection Plan Architect</h3>
                      <p className="text-xs text-[#6B6B6B]">Translate threat intelligence into structured detection hypotheses and required telemetry.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setLab2GeneratedPlan(true)}
                    className="px-4 py-2 bg-[#262626] hover:bg-[#262626] text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Build Detection Spec
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">Technique Selection:</label>
                    <select
                      value={lab2Technique}
                      onChange={(e) => setLab2Technique(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D4D4D8] rounded-xl"
                    >
                      <option value="T1098">T1098: Account Manipulation (Identity)</option>
                      <option value="T1078">T1078: Valid Accounts (Initial Access)</option>
                      <option value="T1059">T1059: Command and Scripting Interpreter (Execution)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">ATT&CK Version:</label>
                    <input
                      type="text"
                      disabled
                      value={lab2AttackVersion}
                      className="w-full px-3 py-2 bg-[#F4F4F5] border border-[#D4D4D8] rounded-xl font-mono text-[11px] text-[#555555]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#555555] mb-1">Required Telemetry:</label>
                    <select
                      value={lab2DataSource}
                      onChange={(e) => setLab2DataSource(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D4D4D8] rounded-xl"
                    >
                      <option value="cloud-audit">Cloud Audit Logs (AWS CloudTrail / GCP Audit)</option>
                      <option value="endpoint-edr">Endpoint Sensor (Process Creation Event 4688 / Sysmon 1)</option>
                      <option value="idp-audit">Identity Provider (Okta / Entra ID Sign-ins)</option>
                    </select>
                  </div>
                </div>

                {lab2GeneratedPlan && (
                  <div className="mt-4 p-4 rounded-xl bg-white border border-[#E5E5E5] text-xs space-y-2">
                    <p className="font-bold text-[#111111]">DETECTION SPECIFICATION ({lab2Technique}) - {lab2AttackVersion}</p>
                    <div className="p-3 bg-[#FAFAFA] rounded-lg text-[#111111] space-y-1">
                      <p><strong>Detection Hypothesis:</strong> {lab2Hypothesis}</p>
                      <p><strong>Telemetry Dependency:</strong> {lab2DataSource.toUpperCase()} with unmasked identity and target resource parameters.</p>
                      <p><strong>Benign Alternative:</strong> Automated CI/CD provisioning pipelines or scheduled IAM maintenance scripts.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* LAB 3: INVESTIGATE A SIMULATED DETECTION PIPELINE FAILURE */}
              <div className="mb-10 p-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600">
                      <Bug className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#111111] text-base">Lab 3: Pipeline Failure Root-Cause Isolator</h3>
                      <p className="text-xs text-[#6B6B6B]">Diagnose the earliest point of failure in an end-to-end detection pipeline and patch it.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {lab3PipelineStages.map((stg, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                        stg.status === "pass"
                          ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                          : "bg-rose-50/60 border-rose-200 text-rose-950"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {stg.status === "pass" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span className="font-bold">{stg.stage}</span>
                      </div>
                      <span className="text-[11px] font-mono text-[#555555]">{stg.detail}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-white rounded-xl border border-[#E5E5E5] text-xs space-y-3">
                  <p className="font-bold text-[#111111]">Diagnosis &amp; Engineering Fix:</p>
                  <p className="text-[#555555]">
                    Stage 4 failed: the log parser dropped the <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">roleArn</code> field. Which remediation should you apply?
                  </p>

                  <div className="space-y-2">
                    <button
                      onClick={() => { setLab3SelectedFix("parser"); setLab3FixVerified(true); }}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                        lab3SelectedFix === "parser" ? "border-emerald-500 bg-emerald-50 font-bold" : "border-[#E5E5E5] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      A. Update the Logstash / Fluentbit regex parser to extract &quot;requestParameters.roleArn&quot; into normalized field &quot;target_role&quot;.
                    </button>
                    <button
                      onClick={() => { setLab3SelectedFix("threshold"); setLab3FixVerified(false); }}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs cursor-pointer ${
                        lab3SelectedFix === "threshold" ? "border-rose-500 bg-rose-50 font-bold" : "border-[#E5E5E5] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      B. Lower the detection rule severity from High to Informational.
                    </button>
                  </div>

                  {lab3FixVerified && (
                    <div className="p-3 bg-emerald-100 text-emerald-900 rounded-lg text-xs font-medium">
                      ✓ Correct! Updating the parser fixes the data-quality gap. Once &quot;target_role&quot; is populated, Stages 5, 6, and 7 evaluate to True.
                    </div>
                  )}
                </div>
              </div>

              {/* LAB 4: DESIGN A PURPLE-TEAM DETECTION VALIDATION */}
              <div className="mb-10 p-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600">
                      <Workflow className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#111111] text-base">Lab 4: Synthetic Detection Validation Matrix</h3>
                      <p className="text-xs text-[#6B6B6B]">Test detection logic against positive, negative, and edge-case synthetic scenarios.</p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse bg-white rounded-xl overflow-hidden border border-[#E5E5E5]">
                    <thead>
                      <tr className="bg-[#F4F4F5] text-[#111111] border-b border-[#E5E5E5]">
                        <th className="p-3">Scenario Name</th>
                        <th className="p-3">Role Changed</th>
                        <th className="p-3">Valid Ticket</th>
                        <th className="p-3">Expected Alert</th>
                        <th className="p-3">Observed Outcome</th>
                        <th className="p-3">Validation Metric</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {lab4Scenarios.map((sc) => (
                        <tr key={sc.id} className="hover:bg-[#FAFAFA]">
                          <td className="p-3 font-semibold text-[#111111]">{sc.name}</td>
                          <td className="p-3 font-mono">{String(sc.roleChange)}</td>
                          <td className="p-3 font-mono">{String(sc.ticketValid)}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              sc.expectedAlert ? "bg-amber-100 text-amber-800" : "bg-[#F4F4F5] text-[#555555]"
                            }`}>
                              {sc.expectedAlert ? "ALERT" : "SUPPRESS"}
                            </span>
                          </td>
                          <td className="p-3 text-[#555555]">{sc.actualResult}</td>
                          <td className="p-3 font-bold text-[#C2410C]">{sc.classification}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* LAB 5: RUN AN AUTHORIZED, BENIGN CONTROL TEST (ATOMIC RED TEAM) */}
              <div className="mb-10 p-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-600">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#111111] text-base">Lab 5: Atomic Red Team Control Validation Simulator</h3>
                      <p className="text-xs text-[#6B6B6B]">Execute benign atomic tests with pre-execution safety verification and structured cleanup.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-[#E5E5E5] text-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#111111]">Current Phase:</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F4F5] text-[#C2410C] font-bold text-[10px]">
                        Step {lab5Step} of 4
                      </span>
                    </div>
                    <button
                      onClick={() => { setLab5Step(1); setLab5PrereqPassed(false); setLab5TestOutput(null); setLab5CleanupDone(false); }}
                      className="text-[#6B6B6B] hover:text-[#111111] text-[11px] underline cursor-pointer"
                    >
                      Reset Atomic Lab
                    </button>
                  </div>

                  {lab5Step === 1 && (
                    <div className="space-y-3">
                      <p className="font-bold text-[#111111]">Safety Verification &amp; Prerequisite Check:</p>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={lab5PrereqPassed}
                          onChange={(e) => setLab5PrereqPassed(e.target.checked)}
                          className="rounded text-[#C2410C]"
                        />
                        <span>Confirmed: Running on isolated lab endpoint; written authorization obtained; rollback scripts prepared.</span>
                      </label>
                      <button
                        disabled={!lab5PrereqPassed}
                        onClick={() => setLab5Step(2)}
                        className="px-4 py-2 bg-[#111111] hover:bg-[#C2410C] disabled:opacity-50 text-white rounded-xl font-bold cursor-pointer transition"
                      >
                        Proceed to Execution
                      </button>
                    </div>
                  )}

                  {lab5Step === 2 && (
                    <div className="space-y-3">
                      <p className="font-bold text-[#111111]">Execute Benign Atomic Test (T1098.001):</p>
                      <div className="bg-[#111111] text-neutral-200 p-3 rounded-lg font-mono text-[11px]">
                        Invoke-AtomicTest T1098 -TestNumbers 1
                      </div>
                      <button
                        onClick={handleLab5RunTest}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer transition flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Execute Benign Simulation
                      </button>
                    </div>
                  )}

                  {lab5Step === 3 && lab5TestOutput && (
                    <div className="space-y-3">
                      <div className="p-3 bg-[#111111] text-emerald-400 font-mono text-[11px] rounded-lg whitespace-pre-line">
                        {lab5TestOutput.output}
                      </div>
                      <div className="p-3 bg-[#F4F4F5] text-[#9A3412] rounded-lg">
                        <strong>Telemetry Verified:</strong> {lab5TestOutput.telemetry}
                      </div>
                      <button
                        onClick={handleLab5Cleanup}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold cursor-pointer transition flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Execute Atomic Cleanup Commands
                      </button>
                    </div>
                  )}

                  {lab5Step === 4 && lab5CleanupDone && (
                    <div className="p-3 bg-emerald-100 text-emerald-950 rounded-lg space-y-1">
                      <p className="font-bold">✓ Atomic Lifecycle Complete!</p>
                      <p className="text-[11px]">The dummy role was removed, audit logs were retained, and the endpoint was restored to its documented baseline.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* LAB 6: PURPLE-TEAM IMPROVEMENT CYCLE */}
              <div className="p-6 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-center text-[#C2410C]">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[#111111] text-base">Lab 6: Collaborative Improvement &amp; Retest Cycle</h3>
                      <p className="text-xs text-[#6B6B6B]">Measure the transformation from an initial detection failure to a verified, actionable alert.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  <button
                    onClick={() => setLab6CycleStage("baseline")}
                    className={`p-3 rounded-xl border text-xs cursor-pointer text-left transition ${
                      lab6CycleStage === "baseline" ? "border-[#C2410C] bg-[#F4F4F5] font-bold" : "border-[#E5E5E5] bg-white"
                    }`}
                  >
                    1. Initial Baseline (Failure)
                  </button>
                  <button
                    onClick={() => setLab6CycleStage("remediated")}
                    className={`p-3 rounded-xl border text-xs cursor-pointer text-left transition ${
                      lab6CycleStage === "remediated" ? "border-[#C2410C] bg-[#F4F4F5] font-bold" : "border-[#E5E5E5] bg-white"
                    }`}
                  >
                    2. Remediation Applied
                  </button>
                  <button
                    onClick={() => setLab6CycleStage("retested")}
                    className={`p-3 rounded-xl border text-xs cursor-pointer text-left transition ${
                      lab6CycleStage === "retested" ? "border-[#C2410C] bg-[#F4F4F5] font-bold" : "border-[#E5E5E5] bg-white"
                    }`}
                  >
                    3. Retest Validation (Success)
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5] text-xs">
                  {lab6CycleStage === "baseline" && (
                    <div className="space-y-2">
                      <p className="font-bold text-rose-800">Baseline Assessment State:</p>
                      <p className="text-[#555555]">Raw event arrived in syslog, but normalization dropped target role. SIEM generated 0 alerts. SOC triage was blind.</p>
                      <div className="p-2.5 rounded bg-rose-50 text-rose-900 font-mono text-[11px]">
                        Result: 0 Alerts | Detection Latency: ∞ | Triage Status: Gapped
                      </div>
                    </div>
                  )}

                  {lab6CycleStage === "remediated" && (
                    <div className="space-y-2">
                      <p className="font-bold text-[#9A3412]">Remediation Deployed:</p>
                      <p className="text-[#555555]">Parser regex updated in Fluentbit; Sigma rule &apos;IAM-Unapproved-Role-Change&apos; deployed to SIEM with ticket enrichment.</p>
                      <div className="p-2.5 rounded bg-[#F4F4F5] text-[#9A3412] font-mono text-[11px]">
                        Configuration Status: Parser Active | Rule Enabled | ITSM Webhook Connected
                      </div>
                    </div>
                  )}

                  {lab6CycleStage === "retested" && (
                    <div className="space-y-2">
                      <p className="font-bold text-emerald-800">Retest Validation Confirmed:</p>
                      <p className="text-[#555555]">Identical benign simulation executed. Alert fired in 12 seconds with full principal context. SOC analyst received actionable ticket.</p>
                      <div className="p-2.5 rounded bg-emerald-50 text-emerald-900 font-mono text-[11px]">
                        Result: High-Fidelity Alert | Detection Latency: 12s | Triage Latency: 4m 10s | Regression: 0 FPs
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 9-POINT PURPLE-TEAM READINESS CHECKLIST */}
              <div className="mt-8 p-6 rounded-xl border border-[#E5E5E5] bg-white">
                <div className="flex items-center justify-between mb-4 border-b border-[#E5E5E5] pb-3">
                  <div>
                    <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-[#C2410C]" />
                      9-Point Purple-Team Operational Readiness Checklist
                    </h3>
                    <p className="text-xs text-[#6B6B6B] mt-0.5">Verify each requirement before executing collaborative simulations.</p>
                  </div>
                  <button
                    onClick={() => setChecklist({ c1: false, c2: false, c3: false, c4: false, c5: false, c6: false, c7: false, c8: false, c9: false })}
                    className="text-xs text-[#6B6B6B] hover:text-[#111111] underline cursor-pointer"
                  >
                    Reset All
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {[
                    { key: "c1", label: "The exercise objective and success criteria are measurable." },
                    { key: "c2", label: "Written authorization, scope and exclusions are confirmed." },
                    { key: "c3", label: "Coordinator, operator, analyst and response contacts are identified." },
                    { key: "c4", label: "Required log sources and test fields are available." },
                    { key: "c5", label: "Simulation limits, cleanup steps and stop conditions are documented." },
                    { key: "c6", label: "The initial telemetry and detection behavior are recorded." },
                    { key: "c7", label: "Evidence identifiers, timestamps and storage requirements are defined." },
                    { key: "c8", label: "Positive and benign test cases are planned." },
                    { key: "c9", label: "Improvement owners and retest acceptance criteria are agreed." },
                  ].map((item) => (
                    <label
                      key={item.key}
                      onClick={() => toggleChecklist(item.key)}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border transition cursor-pointer ${
                        checklist[item.key]
                          ? "bg-[#F4F4F5] border-[#E5E5E5] text-[#111111]"
                          : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checklist[item.key]}
                        onChange={() => {}}
                        className="mt-0.5 rounded text-[#C2410C] cursor-pointer"
                      />
                      <span className="text-[11px] font-medium leading-snug">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: WALKTHROUGH & REAL-WORLD CASE STUDY                               */}
        {/* ========================================================================= */}
        {activeTab === "case-study" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#E5E5E5] pb-4">
              <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Real-World Case Study</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                Cloud Identity Privilege Escalation &amp; Detection Engineering Walkthrough
              </h2>
              <p className="text-sm text-[#6B6B6B] mt-1">
                How a collaborative purple-team exercise identified a critical CloudTrail ingestion blindspot, remediated the pipeline, and proved 100% detection coverage.
              </p>
            </div>

            <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
              <div className="p-4 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-[#9A3412] text-xs">
                <strong>Exercise Profile:</strong> PrepSpaces Cloud Engineering engaged their internal Blue and Red teams in an authorized purple-team exercise to validate detection of unauthorized IAM role delegations in their staging AWS environment (<code className="bg-[#F4F4F5] px-1 py-0.5 rounded">T1098: Account Manipulation</code>).
              </div>

              <h3 className="text-lg font-bold text-[#111111] pt-2">1. Baseline Execution &amp; The Surprising Failure</h3>
              <p>
                The red-team operator used a dedicated synthetic test user (<code className="bg-[#F4F4F5] px-1 py-0.5 rounded">synthetic-dev-01</code>) to attach an administrative policy (<code className="bg-[#F4F4F5] px-1 py-0.5 rounded">AdministratorAccess</code>) to a test role. The red team confirmed the command succeeded. However, in the SOC console, <strong>zero alerts appeared</strong> over the next 30 minutes.
              </p>

              <h3 className="text-lg font-bold text-[#111111] pt-2">2. Collaborative Pipeline Inspection</h3>
              <p>
                Rather than claiming victory, the red operator joined the SOC detection engineer in a joint debugging session. They traced the event through the telemetry pipeline:
              </p>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-[#555555]">
                <li><strong>AWS CloudTrail:</strong> S3 bucket contained the raw event record for <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">AttachRolePolicy</code>.</li>
                <li><strong>SIEM Collector:</strong> The raw log was ingested, but the field <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">requestParameters.policyArn</code> was nested in an array that the SIEM indexer failed to flatten.</li>
                <li><strong>Detection Rule:</strong> The query <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">where target_policy = &quot;*AdministratorAccess*&quot;</code> returned 0 rows because the field was completely empty in normalized storage.</li>
              </ul>

              <h3 className="text-lg font-bold text-[#111111] pt-2">3. The Engineering Fix</h3>
              <p>
                The detection engineer updated the SIEM ingestion pipeline to automatically unnest CloudTrail <code className="bg-[#F4F4F5] px-1 py-0.5 rounded">requestParameters</code> arrays. Concurrently, the rule logic was broadened to alert on any role assignment where the actor was not part of the approved DevOps automation role group.
              </p>

              <h3 className="text-lg font-bold text-[#111111] pt-2">4. Retest &amp; Measurable Outcome</h3>
              <p>
                The red operator repeated the identical test sequence. Within <strong>14 seconds</strong>, a high-severity alert fired in the SOC queue. The alert automatically displayed the actor, target role, policy ARN, and a link to the approved change window calendar, allowing the analyst to verify and close the case in under 3 minutes.
              </p>

              <h3 className="text-lg font-bold text-[#111111] pt-2">5. Key Takeaways</h3>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-[#555555]">
                <li>Collaborative purple teaming discovered a blindspot that traditional black-box red teaming would have simply reported as a failure.</li>
                <li>Remediating the data pipeline solved coverage for dozens of related IAM techniques simultaneously.</li>
                <li>Retest validation provided undeniable proof to executive leadership that defensive capabilities had tangibly improved.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: KNOWLEDGE ASSESSMENT (QUIZ)                                       */}
        {/* ========================================================================= */}
        {activeTab === "quiz" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
              <div>
                <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Module Assessment</span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                  Red, Blue &amp; Purple Team Operations Exam
                </h2>
                <p className="text-sm text-[#6B6B6B] mt-1">
                  Evaluate your understanding of team roles, ATT&CK v20.0 exercises, pipeline fault isolation, and detection metrics.
                </p>
              </div>

              {quizSubmitted && (
                <div className="flex items-center gap-3 bg-[#FAFAFA] px-4 py-2 rounded-xl border border-[#E5E5E5]">
                  <span className="text-xs font-bold text-[#555555]">Final Score:</span>
                  <span className={`text-base font-black ${
                    calculateQuizScore() >= 5 ? "text-emerald-600" : "text-[#C2410C]"
                  }`}>
                    {calculateQuizScore()} / {quizQuestions.length} ({Math.round((calculateQuizScore() / quizQuestions.length) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {quizQuestions.map((q, idx) => (
                <div key={q.id} className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50 space-y-3">
                  <div className="flex items-start gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] flex items-center justify-center text-xs font-bold text-[#9A3412] shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="font-bold text-[#111111] text-sm leading-snug">{q.question}</h3>
                  </div>

                  <div className="space-y-2 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = quizAnswers[q.id] === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      let btnStyle = "border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-[#555555]";

                      if (quizSubmitted) {
                        if (isCorrect) {
                          btnStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                        } else if (isSelected && !isCorrect) {
                          btnStyle = "border-rose-500 bg-rose-50 text-rose-950 font-semibold";
                        } else {
                          btnStyle = "border-[#E5E5E5] bg-white text-neutral-400";
                        }
                      } else if (isSelected) {
                        btnStyle = "border-[#C2410C] bg-[#FFF4EE] font-semibold text-[#111111]";
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={quizSubmitted}
                          onClick={() => handleSelectQuizAnswer(q.id, optIdx)}
                          className={`w-full text-left p-3 rounded-xl border text-xs transition cursor-pointer flex items-center gap-3 ${btnStyle}`}
                        >
                          <span className="w-5 h-5 rounded-full border border-[#D4D4D8] flex items-center justify-center font-bold text-[10px] shrink-0">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="mt-2 p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs text-[#555555] leading-relaxed">
                      <strong className="text-[#111111]">Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E5E5E5]">
              {!quizSubmitted ? (
                <button
                  onClick={() => setQuizSubmitted(true)}
                  disabled={Object.keys(quizAnswers).length < quizQuestions.length}
                  className="px-6 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] disabled:opacity-50 text-white font-bold text-xs transition cursor-pointer"
                >
                  Submit &amp; Grade Exam
                </button>
              ) : (
                <button
                  onClick={resetQuiz}
                  className="px-6 py-2.5 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-bold text-xs transition cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retake Assessment
                </button>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: PORTFOLIO CAPSTONE PROJECT                                        */}
        {/* ========================================================================= */}
        {activeTab === "capstone" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 md:p-8 space-y-6">
            <div className="border-b border-[#E5E5E5] pb-4">
              <span className="text-xs font-bold text-[#C2410C] tracking-wider uppercase">Portfolio Capstone</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#111111] mt-1">
                Purple-Team Detection Improvement: Detect, Investigate, Improve, Retest
              </h2>
              <p className="text-sm text-[#6B6B6B] mt-1">
                Lead an end-to-end purple-team cycle: define the threat-informed scenario, isolate baseline telemetry failures, engineer detection logic, and document validated retest metrics.
              </p>
            </div>

            <div className="prose prose-stone max-w-none space-y-4 text-[#555555] text-sm leading-relaxed">
              <div className="p-4 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-xs text-[#111111]">
                <p className="font-bold text-[#9A3412]">Capstone Project Scenario:</p>
                <p className="mt-1">
                  PrepSpaces uses a fictional cloud identity service and a centralized SIEM. The organization wants to validate its ability to detect an unapproved privileged-role change. The first test produces an audit event but no actionable alert. The team must determine why the detection failed and demonstrate a measurable improvement.
                </p>
              </div>

              <h3 className="text-lg font-bold text-[#111111] pt-2">Project Deliverables (Deliverables A through G)</h3>
              <div className="space-y-3 pt-1">
                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable A: Exercise Charter</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Define the objective, participants, authorized test environment, permitted behavior, scope, exclusions, emergency contacts, and success criteria.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable B: Threat-Informed Scenario</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Describe the behavior being represented and provide an appropriate ATT&CK mapping with version information (ATT&CK Enterprise v20.0), rationale, and known limitations.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable C: Initial Detection Specification</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Document the required telemetry, detection hypothesis, field mappings, alert conditions, false-positive considerations, and analyst instructions.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable D: Baseline Test Results</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Use a synthetic dataset or approved lab. Record the initial behavior, raw records, parsed fields, detection result, alert delivery, and analyst outcome.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable E: Root-Cause Analysis and Improvement</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Explain the observed failure, identify the earliest confirmed point of failure, and propose the correction. Preserve evidence of the configuration or analytic change.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable F: Retest and Regression Validation</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Repeat the agreed scenario and test at least one benign case. Compare results and explain whether the acceptance criteria have been met.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                  <p className="font-bold text-[#111111] text-xs">Deliverable G: Final Exercise Report</p>
                  <p className="text-xs text-[#555555] mt-1">
                    Include the executive summary, objective, scope, ATT&CK mapping, evidence, measured results, control gaps, remediation, retesting, and outstanding risks.
                  </p>
                </div>
              </div>

              {/* Evaluation Rubric */}
              <h3 className="text-lg font-bold text-[#111111] pt-4">Capstone Evaluation Rubric (100 Points Total)</h3>
              <div className="overflow-x-auto my-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F4F4F5] text-[#111111] border-b border-[#E5E5E5]">
                      <th className="p-3 font-semibold">Evaluation Criterion</th>
                      <th className="p-3 font-semibold">Max Points</th>
                      <th className="p-3 font-semibold">Passing Standard (75+ Total)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    <tr className="hover:bg-[#FAFAFA]">
                      <td className="p-3 font-bold text-[#111111]">Exercise Planning, Authorization &amp; Safety</td>
                      <td className="p-3 font-bold text-[#C2410C]">15 pts</td>
                      <td className="p-3 text-[#555555]">Complete charter, named roles, clear boundaries, and stop triggers.</td>
                    </tr>
                    <tr className="hover:bg-[#FAFAFA]">
                      <td className="p-3 font-bold text-[#111111]">Threat-Informed Scenario &amp; ATT&CK Mapping</td>
                      <td className="p-3 font-bold text-[#C2410C]">15 pts</td>
                      <td className="p-3 text-[#555555]">ATT&CK v20.0 versioned reference, clear rationale, and limitations stated.</td>
                    </tr>
                    <tr className="hover:bg-[#FAFAFA]">
                      <td className="p-3 font-bold text-[#111111]">Telemetry &amp; Detection Engineering</td>
                      <td className="p-3 font-bold text-[#C2410C]">20 pts</td>
                      <td className="p-3 text-[#555555]">Structured hypothesis, required fields identified, Sigma/pseudocode logic provided.</td>
                    </tr>
                    <tr className="hover:bg-[#FAFAFA]">
                      <td className="p-3 font-bold text-[#111111]">Root-Cause Analysis &amp; Evidence Quality</td>
                      <td className="p-3 font-bold text-[#C2410C]">15 pts</td>
                      <td className="p-3 text-[#555555]">Accurately identifies earliest pipeline failure stage with evidence artifacts.</td>
                    </tr>
                    <tr className="hover:bg-[#FAFAFA]">
                      <td className="p-3 font-bold text-[#111111]">Collaborative Blue-Team Validation</td>
                      <td className="p-3 font-bold text-[#C2410C]">15 pts</td>
                      <td className="p-3 text-[#555555]">Evaluates triage workflow, investigation guidance, and actionable context.</td>
                    </tr>
                    <tr className="hover:bg-[#FAFAFA]">
                      <td className="p-3 font-bold text-[#111111]">Improvement, Retest &amp; Report Quality</td>
                      <td className="p-3 font-bold text-[#C2410C]">20 pts</td>
                      <td className="p-3 text-[#555555]">Before-and-after retest verification, regression testing, and prioritized next steps.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* QUICK REVISION & STANDARDS SHEET                                         */}
        {/* ========================================================================= */}
        <div className="mt-8 rounded-xl border border-[#E5E5E5] bg-white/70 p-6 md:p-8">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-[#C2410C]" />
            <h2 className="text-xl font-bold text-[#111111]">Quick Revision: 12 Key Principles of Purple Teaming</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">1. Red Team Role</span>
              <p className="text-[#555555]">Emulate agreed adversary behaviors under authorization to test realistic defense paths.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">2. Blue Team Role</span>
              <p className="text-[#555555]">Monitor, detect, investigate, respond, and continuously harden defensive controls.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">3. Purple Team Mission</span>
              <p className="text-[#555555]">Collaborate to validate telemetry, improve detection logic, and verify fixes through retesting.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">4. White Team Governance</span>
              <p className="text-[#555555]">Coordinate exercise safety, enforce scope boundaries, handle escalations, and decide stop triggers.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">5. ATT&CK v20.0 Alignment</span>
              <p className="text-[#555555]">Use versioned behavioral taxonomies (October 2026 release) to inform test design and analytics.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">6. Hypothesis-Driven Engineering</span>
              <p className="text-[#555555]">Define behavior, confirm telemetry, write logic, test baselines, deploy, and maintain.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">7. Telemetry Pipeline Diagnosis</span>
              <p className="text-[#555555]">Distinguish missing logs, ingestion drops, parsing bugs, rule logic flaws, and workflow gaps.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">8. Safe Adversary Emulation</span>
              <p className="text-[#555555]">Reproduce relevant behavior safely using benign actions rather than copying destructive malware.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">9. Non-Negotiable Safety</span>
              <p className="text-[#555555]">Obtain written authorization, verify scope, configure emergency contacts, and plan cleanup.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">10. Latency Metrics</span>
              <p className="text-[#555555]">Measure evidence-backed detection latency, triage latency, investigation time, and response time.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">11. Actionable Reporting</span>
              <p className="text-[#555555]">Document findings, evidence hashes, known limitations, named owners, and specific remediations.</p>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E5E5E5] bg-white">
              <span className="font-bold text-[#111111] block mb-1">12. Verification via Retesting</span>
              <p className="text-[#555555]">An exercise is complete only when the identical approved scenario is rerun and proves success.</p>
            </div>
          </div>

          {/* Authoritative Resources */}
          <div className="mt-6 pt-4 border-t border-[#E5E5E5]">
            <h3 className="text-xs font-bold text-[#6B6B6B] uppercase tracking-wider mb-2">Authoritative Learning Resources</h3>
            <div className="flex flex-wrap gap-3 text-xs">
              <a
                href="https://attack.mitre.org/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#555555] hover:text-[#C2410C] font-medium"
              >
                <span>MITRE ATT&CK Enterprise v20.0 (Oct 2026)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href="https://attack.mitre.org/resources/adversary-emulation-plans/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#555555] hover:text-[#C2410C] font-medium"
              >
                <span>MITRE Adversary Emulation Plans</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href="https://www.atomicredteam.io/docs/atomic-red-team"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#555555] hover:text-[#C2410C] font-medium"
              >
                <span>Atomic Red Team Documentation</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href="https://csrc.nist.gov/glossary/term/red_team_blue_team_approach"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#555555] hover:text-[#C2410C] font-medium"
              >
                <span>NIST CSRC Red/Blue Team Approach</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-neutral-300">•</span>
              <a
                href="https://sigmahq.io/sigma-specification/specification/sigma-rules-specification.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#555555] hover:text-[#C2410C] font-medium"
              >
                <span>Sigma Detection Rules Specification</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* FOOTER NAVIGATION (PREVIOUS & NEXT MODULE)                                */}
        <CybersecurityPhase8Supplement data={PHASE8_CYBER_MOD_22_DATA} />

        {/* ========================================================================= */}
        <div className="module-footer-nav mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6">
          <button
            onClick={() => navigate("/learning/cybersecurity/pentest-planning")}
            className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-5 py-3 text-xs font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#C2410C] transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous: Module 21 (Pentest Planning, RoE &amp; Evidence)</span>
          </button>

          <button
            onClick={() => navigate("/learning/cybersecurity/pentest-reports")}
            className="flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-xs font-bold text-white hover:bg-[#C2410C] transition cursor-pointer"
          >
            <span>Next: Module 23 (Penetration Testing Reports, Risk Ratings &amp; Retesting)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
