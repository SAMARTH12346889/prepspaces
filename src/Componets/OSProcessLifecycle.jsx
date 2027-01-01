import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  Terminal,
  Shield,
  HardDrive,
  Activity,
  Play,
  RotateCcw,
  Sliders,
  Copy,
  Check,
  Server,
  Network,
  HelpCircle,
  Award,
  AlertTriangle,
  Sparkles,
  Globe,
  Lock,
  Workflow,
  Zap,
  Boxes,
  Compass,
  FileCode,
  ShieldCheck,
  RefreshCw,
  Binary,
  ExternalLink,
  FileText,
  FolderTree,
  GitBranch,
  Timer,
  Clock,
  Eye,
} from "lucide-react";
import ModuleNav, { OS_MODULES } from "./ModuleNav";
import { OSFigure, OSLessonAddition, OSLabFiles, OSPracticeQA, OSReferences } from "./OSPhase1Widgets";
import { useSyncedTopic } from "../utils/navigation";

/* -------------------------------------------------------------------------- */
/* OPERATING SYSTEMS MASTER COURSE: MODULE 5                                   */
/* Processes and Process Lifecycle                                            */
/* OSTEP, MIT 6.1810, CMU 15-213, Linux Kernel task_struct Standard          */
/* -------------------------------------------------------------------------- */

export default function OSProcessLifecycle() {
  const { data: moduleData, loading, error, reload } = useModuleContent("operating-systems", "processes");
  const navigate = useNavigate();

  // Navigation & Workspace State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(28);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'interactive-lab' | 'quiz' | 'checklist'
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Interactive PCB Inspector State (Lesson 1.2)
  const [activePcbField, setActivePcbField] = useState("task_struct");

  // Interactive State Transition Machine (Lesson 2)
  const [activeProcessState, setActiveProcessState] = useState("running");

  // Terminal Simulator State (Capstone ProcTree & Zombie Demo)
  const [terminalHistory, setTerminalHistory] = useState([
    {
      cmd: "python3 proctree.py",
      out: `1 [S (sleeping)] systemd
 ├─ 410 [S (sleeping)] sshd
 │   └─ 525 [S (sleeping)] bash
 │       └─ 840 [R (running)] python3
 ├─ 492 [S (sleeping)] dbus-daemon
 └─ 512 [S (sleeping)] cron`,
      type: "success",
    },
  ]);
  const [customCommand, setCustomCommand] = useState("");

  // Section 10: Capstone Lab Checklist State (7 items)
  const [checklist, setChecklist] = useState({
    explorerRuns: false,
    displaysTree: false,
    handlesRaces: false,
    reproducesZombie: false,
    verifiesReaping: false,
    explainsIsolation: false,
    submitsReport: false,
  });

  const toggleChecklist = (key) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedChecklistCount = Object.values(checklist).filter(Boolean).length;

  // Section 11: Knowledge Assessment State (8 questions matching curriculum)
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = moduleData?.quiz || [];

  const handleSelectQuizAnswer = (questionId, optionIndex) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const quizScore = useMemo(() => {
    let correct = 0;
    quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    return correct;
  }, [quizAnswers]);

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2500);
  };

  // Run simulated commands in interactive terminal
  const executeTerminalCommand = (cmdStr) => {
    const raw = cmdStr.trim();
    if (!raw) return;

    let output = "";
    let type = "info";

    if (raw === "clear") {
      setTerminalHistory([]);
      setCustomCommand("");
      return;
    }

    if (raw === "help") {
      output = `Available simulated commands:
  python3 proctree.py
  ps -eo pid,ppid,stat,comm --forest
  cat /proc/$$/status
  gcc -Wall -Wextra -Wpedantic zombie_demo.c -o zombie_demo && ./zombie_demo
  ps -o pid,ppid,stat,comm -p 5120
  gcc supervisor.c -o supervisor && ./supervisor
  pstree -p
  clear`;
    } else if (raw.includes("proctree.py")) {
      output = `1 [S (sleeping)] systemd
 ├─ 410 [S (sleeping)] sshd
 │   └─ 525 [S (sleeping)] bash
 │       └─ 840 [R (running)] python3
 ├─ 492 [S (sleeping)] dbus-daemon
 ├─ 512 [S (sleeping)] cron
 └─ 5200 [S (sleeping)] zombie_demo
     └─ 5201 [Z (zombie)] zombie_demo <defunct>`;
      type = "success";
    } else if (raw.includes("forest")) {
      output = `    PID    PPID STAT COMMAND
      1       0 Ss   /sbin/init
    410       1 Ss   sshd: /usr/sbin/sshd -D
    525     410 Ss    \\_ -bash
    840     525 R+        \\_ ps -eo pid,ppid,stat,comm --forest
   5200     525 S     \\_ ./zombie_demo
   5201    5200 Z         \\_ [zombie_demo] <defunct>`;
      type = "success";
    } else if (raw.includes("zombie_demo")) {
      output = `Parent PID: 5200
Child PID: 5201
Child has exited. Inspect it now; waiting 20 seconds.
[Child process 5201 is now in state Z (defunct) in kernel task table]
... (20 seconds elapsed) ...
Reaped child; exit code = 42
[Process table slot reclaimed via waitpid()]`;
      type = "warning";
    } else if (raw.includes("5120") || raw.includes("5201")) {
      output = `    PID    PPID STAT COMM
   5201    5200 Z    zombie_demo <defunct>
[State Z: zombie process, terminated but unreaped by parent PID 5200]`;
      type = "error";
    } else if (raw.includes("status")) {
      output = `Name:   bash
Umask:  0022
State:  S (sleeping)
Tgid:   525
Ngid:   0
Pid:    525
PPid:   410
TracerPid:      0
Uid:    1000    1000    1000    1000
Gid:    1000    1000    1000    1000
FDSize: 256
Groups: 1000 4 24 27 30 46 110
VmPeak:    11420 kB
VmSize:    11420 kB
VmLck:         0 kB
VmHWM:      4920 kB
VmRSS:      4920 kB
VmData:     2104 kB
VmStk:       132 kB
VmExe:      1028 kB
VmLib:      2252 kB
VmPTE:        56 kB
VmSwap:        0 kB
Threads:        1`;
      type = "info";
    } else if (raw.includes("supervisor")) {
      output = `Started child PID 5210
... waiting for child completion ...
Child exit code: 0
[Supervisor cleanly managed child lifecycle]`;
      type = "success";
    } else if (raw.includes("pstree")) {
      output = `systemd(1)─┬─cron(512)
           ├─dbus-daemon(492)
           └─sshd(410)───bash(525)───pstree(842)`;
      type = "info";
    } else {
      output = `bash: ${raw}: simulated command complete. Type 'help' to view all runnable commands.`;
      type = "info";
    }

    setTerminalHistory((prev) => [...prev, { cmd: raw, out: output, type }]);
    setCustomCommand("");
  };

    if (loading) {
    return <ModuleLoadingSkeleton track="os" currentModuleId="processes" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="os" currentModuleId="processes" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#FF6B2C] selection:text-white">

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Breadcrumb & Navigation */}
      <ModuleNav
        track="os"
        currentModuleId="processes"
      />

        {/* Module Header Card */}
        <section className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#555555] tracking-wide uppercase">
                  Module 5 · Core OS Internals
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4F4F5] text-[#555555]">
                  PrepSpaces Operating Systems Master Course
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#FAFAFA] text-[#111111]">
                  OSTEP · MIT 6.1810 · CMU CS:APP Standard
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111] tracking-tight">
                Processes and Process Lifecycle
              </h1>
              <p className="text-[#555555] max-w-3xl text-base sm:text-lg leading-relaxed">
                Master the fundamental operating system abstraction: how the kernel represents processes in memory via the Process Control Block (<code className="font-mono text-[#111111]">task_struct</code>), schedules state transitions, enforces memory isolation, reaps terminated children, and navigates the process tree hierarchy.
              </p>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-[#E5E5E5]">
              <div className="text-left md:text-right">
                <div className="text-xs text-[#6B6B6B] uppercase tracking-wider font-semibold">
                  Estimated Time
                </div>
                <div className="text-lg font-bold text-[#111111]">2–3 Hours</div>
              </div>
              <div className="text-left md:text-right">
                <div className="text-xs text-[#6B6B6B] uppercase tracking-wider font-semibold">
                  Capstone Project
                </div>
                <div className="text-sm font-medium text-[#555555]">ProcTree Explorer</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-8 flex items-center gap-2 border-b border-[#E5E5E5] overflow-x-auto pb-px">
            <button
              onClick={() => setActiveTab("theory")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap ${
                activeTab === "theory"
                  ? "border-b-2 border-[#111111] text-[#C2410C] bg-[#F4F4F5]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#FAFAFA]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              1. Curriculum & Theory
            </button>
            <button
              onClick={() => setActiveTab("interactive-lab")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap ${
                activeTab === "interactive-lab"
                  ? "border-b-2 border-[#111111] text-[#C2410C] bg-[#F4F4F5]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#FAFAFA]"
              }`}
            >
              <Terminal className="w-4 h-4" />
              2. ProcTree Sandbox & Lab
            </button>
            <button
              onClick={() => setActiveTab("checklist")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap ${
                activeTab === "checklist"
                  ? "border-b-2 border-[#111111] text-[#C2410C] bg-[#F4F4F5]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#FAFAFA]"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              3. Capstone Checklist ({completedChecklistCount}/7)
            </button>
            <button
              onClick={() => setActiveTab("quiz")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors whitespace-nowrap ${
                activeTab === "quiz"
                  ? "border-b-2 border-[#111111] text-[#C2410C] bg-[#F4F4F5]"
                  : "text-[#555555] hover:text-[#111111] hover:bg-[#FAFAFA]"
              }`}
            >
              <Award className="w-4 h-4" />
              4. Knowledge Assessment
            </button>
          </div>
        </section>

        {/* TAB 1: CURRICULUM & THEORY */}
        {activeTab === "theory" && (
          <div className="space-y-10">
            {/* Roadmap Overview */}
            <div className="bg-[#111111] text-neutral-100 rounded-xl p-6 sm:p-8">
              <h2 className="text-xl font-bold font-serif tracking-tight text-white mb-4 flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#C2410C]" />
                Module Roadmap: Process Internals & Lifecycle
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 1</span>
                  <h4 className="font-semibold text-white mt-1">Process & PCB</h4>
                  <p className="text-xs text-neutral-400 mt-1">Program vs process vs thread, task_struct, saved registers, mm_struct.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 2</span>
                  <h4 className="font-semibold text-white mt-1">States & Transitions</h4>
                  <p className="text-xs text-neutral-400 mt-1">5-state model, Linux states (R, S, D, T, Z), preemptive scheduling.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 3</span>
                  <h4 className="font-semibold text-white mt-1">Creation & Execution</h4>
                  <p className="text-xs text-neutral-400 mt-1">fork() COW, execvp(), _exit(), robust supervisor patterns with waitpid().</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 4</span>
                  <h4 className="font-semibold text-white mt-1">Trees, Orphans & Zombies</h4>
                  <p className="text-xs text-neutral-400 mt-1">pstree, parent-child hierarchy, systemd adoption, zombie_demo.c.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 5</span>
                  <h4 className="font-semibold text-white mt-1">Context Switching</h4>
                  <p className="text-xs text-neutral-400 mt-1">Mode switch vs context switch, CPU register swap, cache and TLB costs.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 6</span>
                  <h4 className="font-semibold text-white mt-1">Lifecycle & Ownership</h4>
                  <p className="text-xs text-neutral-400 mt-1">PID reuse hazards, descriptor reclamation, termination error handling.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 7</span>
                  <h4 className="font-semibold text-white mt-1">ProcTree Explorer</h4>
                  <p className="text-xs text-neutral-400 mt-1">Parsing Linux /proc, building the hierarchy, race conditions, cleanup.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Capstone</span>
                  <h4 className="font-semibold text-white mt-1">ProcTree Lab</h4>
                  <p className="text-xs text-neutral-400 mt-1">Build proctree.py, reproduce and reap zombies, generate verified report.</p>
                </div>
              </div>
            </div>

            {/* LESSON 1: PROCESS ABSTRACTION AND PCB */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 1
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Process Abstraction and the Process Control Block (PCB)
                </h2>
              </div>

              {/* 1.1 Program vs Process */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#F4F4F5] text-[#555555] flex items-center justify-center text-xs font-mono font-bold">1.1</span>
                  Program versus Process
                </h3>
                <p className="text-[#555555] leading-relaxed">
                  A <strong>program</strong> is a passive collection of machine instructions and static data stored on disk (e.g., an ELF executable like <code className="font-mono">/bin/bash</code>). A <strong>process</strong> is an active, executing instance of a program managed by the kernel, equipped with its own virtual address space, execution threads, credentials, and file descriptors.
                </p>

                {/* Process vs Thread Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs text-left border border-[#E5E5E5] rounded-lg">
                    <thead className="bg-[#F4F4F5] text-[#555555] font-semibold">
                      <tr>
                        <th className="py-2.5 px-3 border-b">Property</th>
                        <th className="py-2.5 px-3 border-b">Process</th>
                        <th className="py-2.5 px-3 border-b">Thread</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Address Space</td>
                        <td className="py-2 px-3 text-[#555555]">Isolated virtual address space; separate page tables</td>
                        <td className="py-2 px-3 text-[#555555]">Shared with all threads in the same process</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Stack</td>
                        <td className="py-2 px-3 text-[#555555]">Has dedicated stacks for each of its threads</td>
                        <td className="py-2 px-3 text-[#555555]">Dedicated private stack frame area</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Global Variables</td>
                        <td className="py-2 px-3 text-[#555555]">Private to process (unless explicit shared memory)</td>
                        <td className="py-2 px-3 text-[#555555]">Shared directly; requires synchronization locks</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Fault Isolation</td>
                        <td className="py-2 px-3 text-[#555555]">A crash (SIGSEGV) in one process does not affect others</td>
                        <td className="py-2 px-3 text-[#555555]">A fatal crash usually terminates the entire process</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 1.2 The Linux task_struct (PCB) */}
              <div className="space-y-4 pt-4 border-t border-[#E5E5E5]">
                <h3 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#F4F4F5] text-[#555555] flex items-center justify-center text-xs font-mono font-bold">1.2</span>
                  Inside the Linux Process Control Block (<code className="font-mono text-base">struct task_struct</code>)
                </h3>
                <p className="text-[#555555] leading-relaxed">
                  In Linux, the textbook "PCB" is implemented as <code className="font-mono font-bold text-[#111111]">struct task_struct</code> in <code className="font-mono">include/linux/sched.h</code>. It tracks everything needed to pause and resume execution:
                </p>

                {/* Interactive PCB Inspector */}
                <div className="p-5 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl space-y-4">
                  <div className="text-xs font-bold text-[#111111] uppercase tracking-wide">
                    Interactive Kernel task_struct Field Inspector
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    {[
                      { id: "identity", label: "Identity (pid, ppid)" },
                      { id: "state", label: "Execution State" },
                      { id: "context", label: "CPU thread_struct" },
                      { id: "memory", label: "Memory (mm_struct)" },
                      { id: "files", label: "Files (files_struct)" },
                      { id: "signals", label: "Signals (sighand)" },
                      { id: "sched", label: "Scheduler (sched_entity)" },
                      { id: "links", label: "Tree Pointers (parent, children)" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActivePcbField(tab.id)}
                        className={`p-2.5 rounded-lg border text-left transition ${
                          activePcbField === tab.id
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-white text-[#555555] border-[#E5E5E5] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <div className="font-bold text-[11px]">{tab.label}</div>
                      </button>
                    ))}
                  </div>

                  <div className="bg-[#111111] text-neutral-100 p-4 rounded-xl font-mono text-xs">
                    {activePcbField === "identity" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Process Identity &amp; Credentials</span>
                        <pre className="text-neutral-300 mt-1">{`pid_t pid;                // Process ID
pid_t tgid;               // Thread group ID (matches PID for main thread)
const struct cred *cred;  // Real UID/GID, effective UID/GID, capabilities`}</pre>
                      </div>
                    )}
                    {activePcbField === "state" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Execution State Flags</span>
                        <pre className="text-neutral-300 mt-1">{`unsigned int __state;     // 0 = TASK_RUNNING (R)
                          // 1 = TASK_INTERRUPTIBLE (S)
                          // 2 = TASK_UNINTERRUPTIBLE (D)
int exit_state;           // EXIT_ZOMBIE (Z), EXIT_DEAD`}</pre>
                      </div>
                    )}
                    {activePcbField === "context" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Hardware Execution Context (saved during switch_to)</span>
                        <pre className="text-neutral-300 mt-1">{`struct thread_struct thread; // Saved RSP (stack pointer)
                             // Saved RIP (instruction pointer)
                             // Callee-saved general registers
                             // Floating-point / AVX state`}</pre>
                      </div>
                    )}
                    {activePcbField === "memory" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Virtual Memory Descriptor</span>
                        <pre className="text-neutral-300 mt-1">{`struct mm_struct *mm;     // Pointer to page table root (CR3 on x86)
                          // Memory areas (vm_area_struct: text, heap, stack)
                          // Start/end addresses of text, data, brk`}</pre>
                      </div>
                    )}
                    {activePcbField === "files" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Open File Descriptor Table</span>
                        <pre className="text-neutral-300 mt-1">{`struct files_struct *files; // Array of struct file* indexed by fd (0,1,2..)
struct fs_struct *fs;       // Current working directory (pwd) and root (/)`}</pre>
                      </div>
                    )}
                    {activePcbField === "signals" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Signal Dispositions</span>
                        <pre className="text-neutral-300 mt-1">{`struct sighand_struct *sighand; // Array of sigaction structs (handlers)
sigset_t blocked;               // Mask of currently blocked signals
struct sigpending pending;      // Signals queued for delivery`}</pre>
                      </div>
                    )}
                    {activePcbField === "sched" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Completely Fair Scheduler (CFS) Metadata</span>
                        <pre className="text-neutral-300 mt-1">{`struct sched_entity se;     // Virtual runtime (vruntime)
int prio, static_prio;      // Dynamic and static nice values (-20 to +19)
struct rb_node run_node;    // Position in CFS red-black run-queue`}</pre>
                      </div>
                    )}
                    {activePcbField === "links" && (
                      <div>
                        <span className="text-emerald-400 font-bold">// Process Tree Hierarchy Links</span>
                        <pre className="text-neutral-300 mt-1">{`struct task_struct *real_parent; // True creator parent
struct task_struct *parent;      // Recipient of SIGCHLD (subreaper/tracer)
struct list_head children;       // Linked list of child processes
struct list_head sibling;        // Linked list of sibling processes`}</pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>

            {/* LESSON 2: PROCESS STATES AND TRANSITIONS */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 2
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Process States and Preemptive Scheduling Transitions
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  During its lifecycle, a process transitions through distinct states managed by the kernel scheduler. The standard operating system model consists of 5 conceptual states:
                </p>

                {/* State Machine Visualizer */}
                <div className="p-5 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111111] uppercase tracking-wide">
                      Interactive 5-State Life Cycle Model
                    </span>
                    <span className="text-xs font-mono text-[#C2410C] font-bold">
                      Current State: {activeProcessState.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono text-center">
                    {[
                      { id: "new", name: "1. NEW", desc: "fork() initializing task_struct" },
                      { id: "ready", name: "2. READY", desc: "Runnable; in scheduler run-queue" },
                      { id: "running", name: "3. RUNNING", desc: "Currently executing on a CPU core" },
                      { id: "blocked", name: "4. BLOCKED (S/D)", desc: "Waiting for I/O event or lock" },
                      { id: "terminated", name: "5. TERMINATED (Z)", desc: "Exited; waiting for waitpid()" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setActiveProcessState(st.id)}
                        className={`p-3 rounded-lg border text-left transition ${
                          activeProcessState === st.id
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-white text-[#555555] border-[#E5E5E5] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <div className="font-bold">{st.name}</div>
                        <div className="text-[10px] mt-1 opacity-90">{st.desc}</div>
                      </button>
                    ))}
                  </div>

                  <div className="bg-[#111111] text-neutral-100 p-4 rounded-xl font-mono text-xs space-y-2">
                    {activeProcessState === "new" && (
                      <div>
                        <div className="text-[#C2410C] font-bold">[State: NEW]</div>
                        <p className="text-neutral-300 mt-1">
                          The kernel allocates a new <code className="text-amber-300">task_struct</code> and allocates a unique PID. It copies the parent's memory layout with Copy-On-Write (COW) and sets up kernel stack pages. Once initialization completes, the process is moved to the <strong>READY</strong> run-queue.
                        </p>
                      </div>
                    )}
                    {activeProcessState === "ready" && (
                      <div>
                        <div className="text-emerald-400 font-bold">[State: READY / RUNNABLE — Linux State R]</div>
                        <p className="text-neutral-300 mt-1">
                          The process is completely ready to execute instructions, waiting in the CFS run-queue. It consumes zero CPU cycles while waiting for the scheduler to allocate a timeslice.
                        </p>
                      </div>
                    )}
                    {activeProcessState === "running" && (
                      <div>
                        <div className="text-neutral-300 font-bold">[State: RUNNING — Linux State R]</div>
                        <p className="text-neutral-300 mt-1">
                          The CPU's program counter (RIP) is actively fetching and executing this process's instructions.
                          <br />
                          • <strong>Preemption:</strong> If its timeslice expires (timer interrupt), scheduler moves it back to <strong>READY</strong>.
                          <br />
                          • <strong>I/O Call:</strong> If it requests disk read or lock, it moves to <strong>BLOCKED</strong>.
                        </p>
                      </div>
                    )}
                    {activeProcessState === "blocked" && (
                      <div>
                        <div className="text-amber-400 font-bold">[State: BLOCKED / SLEEPING — Linux State S or D]</div>
                        <p className="text-neutral-300 mt-1">
                          The process cannot run until an external hardware event occurs.
                          <br />
                          • <strong>State S (Interruptible Sleep):</strong> Wakes on hardware event OR signal (SIGINT).
                          <br />
                          • <strong>State D (Uninterruptible Sleep):</strong> Waiting for physical device I/O (cannot be killed with <code className="text-red-400">kill -9</code>!).
                        </p>
                      </div>
                    )}
                    {activeProcessState === "terminated" && (
                      <div>
                        <div className="text-red-400 font-bold">[State: TERMINATED / ZOMBIE — Linux State Z]</div>
                        <p className="text-neutral-300 mt-1">
                          The process called <code className="text-amber-300">exit()</code> or was killed by a signal. Memory mappings, heap, stack, and open descriptors are immediately unmapped. Only the entry in the kernel's process table remains (<code className="text-red-300">&lt;defunct&gt;</code>) until the parent calls <code className="text-amber-300">waitpid()</code>.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>

            <OSLessonAddition kicker="Module 05 • Addition" title="Why a process can finish but still appear in the process table">
              <p>
                A program is instructions and data; a process is an executing instance with resources and an address space. A thread is the entity the OS schedules in common modern implementations. When a runnable thread is selected it executes; if it must wait for an unavailable event, it may block. On event completion it becomes runnable again. A thread can also be preempted from running to runnable.
              </p>
              <p>
                When a Unix-like child exits, most resources can be released while a small exit record remains until its parent (or designated reaper) collects the status. A zombie is an exited, unreaped child, not a task waiting to run or a process retaining its entire memory. After reaping there is no zombie record. An orphan is a still-existing child whose parent exited; on Linux it is reparented to a suitable subreaper or init within the relevant PID namespace. Do not conflate orphan and zombie.
              </p>
              <OSFigure
                src="/os-content/assets/os05-process-states.svg"
                alt="New to runnable, scheduler selects running, I/O wait blocks then returns runnable. Exit leads to exited/unreaped then reaped."
                width={1200}
                height={600}
                caption="Runnable, running and blocked are execution states; exit and reaping are lifecycle events."
              />
              <OSLabFiles
                title="Demonstration — reaping child exit status & /proc status"
                commands={`gcc -std=c11 -Wall -Wextra -pthread lab/systems_labs.c -o systems_labs\n./systems_labs process\npython3 lab/local_labs.py proc`}
                files={[
                  { href: "/os-content/lab/systems_labs.c", label: "systems_labs.c" },
                  { href: "/os-content/lab/local_labs.py", label: "local_labs.py" },
                ]}
                note="The child exits with status 7 and the parent reaps it (parent reaped child: exit=7). The /proc excerpt reads its own status only; PIDs and memory sizes vary."
              />
              <OSFigure
                src="/os-content/assets/terminal-process.svg"
                alt="Parent reads child exit status 7."
                width={1200}
                height={236}
                badge="Verified local transcript · Linux C lab"
                caption="Actual local output from ./systems_labs process."
              />
              <OSFigure
                src="/os-content/assets/terminal-proc.svg"
                alt="Real local process memory and state excerpt; numbers vary each run."
                width={1200}
                height={391}
                badge="Verified local transcript · Linux /proc"
                caption="Actual local output from python3 lab/local_labs.py proc; values vary per run."
              />
              <p>
                <strong>Debug scenario:</strong> A supervisor creates workers repeatedly but never collects their exit status. Over time, exited child entries accumulate. Correct design: explicitly reap children with <code className="font-mono text-xs">wait</code>/<code className="font-mono text-xs">waitpid</code> or use an appropriate runtime supervisor; do not leave zombies on purpose. In a real program, handle wait errors and signals.
              </p>
              <OSPracticeQA
                label="Practice"
                question="A running process blocks on I/O and then the I/O completes. Is it immediately running?"
                answer="Completion normally makes it runnable; the scheduler chooses when it runs."
              />
              <OSPracticeQA
                label="Interview challenge"
                question="What is saved during a context switch?"
                answer="Necessary execution state such as registers, stack and instruction pointer; address-space and architecture-specific state may also change. The kernel's implementation and hardware determine the details."
              />
              <OSReferences items={[{ label: "wait(2)", href: "https://man7.org/linux/man-pages/man2/wait.2.html" }]} />
            </OSLessonAddition>

            {/* LESSON 3: CREATION, EXECUTION AND TERMINATION */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 3
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Creation, Execution, and Robust Supervisor Patterns
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  A production process supervisor or shell must deliberately handle every possible failure point: fork exhaustion (`EAGAIN`), exec failure (`ENOENT`/`EACCES`), and interrupted wait system calls (`EINTR`).
                </p>

                <div className="relative bg-[#111111] text-neutral-100 rounded-xl p-4 font-mono text-xs overflow-x-auto">
                  <div className="flex justify-between items-center text-neutral-400 mb-2 font-sans text-xs">
                    <span>Robust Process Supervisor Pattern (supervisor.c)</span>
                    <button
                      onClick={() => copyToClipboard(`#include <errno.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <sys/types.h>\n#include <sys/wait.h>\n#include <unistd.h>\n\nint main(void) {\n    pid_t pid = fork();\n    if (pid == -1) {\n        perror("fork");\n        return EXIT_FAILURE;\n    }\n    if (pid == 0) {\n        execlp("sleep", "sleep", "2", (char *)NULL);\n        perror("exec");\n        _exit(127); // Crucial: avoid flushing parent's stdio buffers\n    }\n\n    printf("Started child PID %ld\\n", (long)pid);\n    int status;\n    pid_t result;\n    do {\n        result = waitpid(pid, &status, 0);\n    } while (result == -1 && errno == EINTR); // Handle signal interruptions\n\n    if (result == -1) {\n        perror("waitpid");\n        return EXIT_FAILURE;\n    }\n\n    if (WIFEXITED(status)) {\n        printf("Child exit code: %d\\n", WEXITSTATUS(status));\n    } else if (WIFSIGNALED(status)) {\n        printf("Child terminated by signal %d\\n", WTERMSIG(status));\n    }\n    return EXIT_SUCCESS;\n}`, "supervisor-c")}
                      className="flex items-center gap-1 hover:text-white"
                    >
                      {copiedCodeId === "supervisor-c" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Code
                    </button>
                  </div>
                  <pre>{`pid_t pid = fork();
if (pid == -1) { perror("fork"); return EXIT_FAILURE; }
if (pid == 0) {
    execlp("sleep", "sleep", "2", (char *)NULL);
    perror("exec");
    _exit(127); // Must use _exit() to avoid flushing shared stdio buffers!
}

int status;
pid_t result;
do {
    result = waitpid(pid, &status, 0);
} while (result == -1 && errno == EINTR); // Automatically restart if interrupted by signal`}</pre>
                </div>
              </div>
            </article>

            {/* LESSON 4: PROCESS TREES, ORPHANS AND ZOMBIES */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 4
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Process Trees, Orphans, and Zombie Mechanics
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  Every process on a Linux system (except PID 1) has a parent process (<code className="font-mono">PPID</code>), forming a strict tree hierarchy. Understanding how parent termination and child termination interact is fundamental:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                    <div className="font-bold text-amber-900 text-sm flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Zombie Process (State Z / &lt;defunct&gt;)
                    </div>
                    <p className="text-amber-950">
                      <strong>Condition:</strong> Child has terminated, but parent is still running and has NOT called <code className="font-mono">wait()</code> or <code className="font-mono">waitpid()</code>.
                    </p>
                    <p className="text-amber-950">
                      <strong>Consequence:</strong> The child uses 0% CPU and zero RAM pages, but holds an entry in the kernel's process table. Unreaped zombies exhaust available PIDs (<code className="font-mono">/proc/sys/kernel/pid_max</code>).
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                    <div className="font-bold text-[#111111] text-sm flex items-center gap-1.5">
                      <GitBranch className="w-4 h-4 text-[#111111]" />
                      Orphan Process (Reparented to PID 1)
                    </div>
                    <p className="text-[#111111]">
                      <strong>Condition:</strong> Parent process exits while the child is still actively running.
                    </p>
                    <p className="text-[#111111]">
                      <strong>Resolution:</strong> The kernel reparents the orphan to <code className="font-mono">systemd</code> (or an init subreaper configured via <code className="font-mono">prctl(PR_SET_CHILD_SUBREAPER)</code>), which automatically reaps the child when it terminates.
                    </p>
                  </div>
                </div>

                {/* Reproducing Zombies Safely */}
                <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl p-4 space-y-3 text-xs">
                  <div className="font-bold text-[#111111]">Controlled Zombie Demonstration Program (zombie_demo.c):</div>
                  <div className="bg-[#111111] text-neutral-100 p-3 rounded-lg font-mono">
                    pid_t pid = fork();<br />
                    if (pid == 0) &#123; _exit(42); &#125; <span className="text-neutral-400">// Child exits immediately with code 42</span><br />
                    printf("Child PID: %ld\\n", (long)pid);<br />
                    sleep(20); <span className="text-amber-400">// During this 20s window, inspect child with 'ps -p PID' &rarr; state Z!</span><br />
                    waitpid(pid, &amp;status, 0); <span className="text-emerald-400">// Reaped! Zombie entry vanishes immediately</span>
                  </div>
                </div>
              </div>
            </article>

            {/* LESSON 5: CONTEXT SWITCHING AND PROCESS ISOLATION */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 5
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Context Switching and Hardware-Enforced Process Isolation
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  A <strong>context switch</strong> is the core mechanism enabling multitasking. When the scheduler switches from Task A to Task B:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <div className="font-bold text-[#111111] text-sm mb-2 font-sans">Context Switch Steps</div>
                    <ol className="list-decimal pl-4 space-y-1 text-[#555555] font-sans">
                      <li>Save general registers, RSP, RIP into Task A's PCB.</li>
                      <li>Switch CPU page table root register (CR3 on x86-64) to Task B's address space.</li>
                      <li>Restore Task B's registers and stack pointer.</li>
                      <li>Resume execution at Task B's saved RIP.</li>
                    </ol>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                    <div className="font-bold text-[#111111] text-sm mb-2 font-sans">Performance Costs</div>
                    <ul className="list-disc pl-4 space-y-1 text-[#555555] font-sans">
                      <li><strong>Direct Cost:</strong> ~1–2 microseconds of kernel register copying.</li>
                      <li><strong>Indirect Cost:</strong> Cache pollution (L1/L2 data invalidated).</li>
                      <li><strong>TLB Flushes:</strong> Address space switch invalidates translation lookaside buffer (mitigated by PCID).</li>
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs leading-relaxed">
                  <strong>Memory Isolation Guarantee:</strong> Because each process has its own page tables, a pointer value (e.g. <code className="font-mono font-bold">0x7ffd19a24000</code>) in Process A maps to a completely different physical DRAM page than the same address in Process B. One process cannot read or corrupt another process's data without explicit OS permission.
                </div>
              </div>
            </article>

            {/* LESSON 7: PROCTREE EXPLORER DESIGN */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 7
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Building the ProcTree Explorer: Traversing Linux /proc
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  On Linux, <code className="font-mono">/proc</code> is a pseudo-filesystem generated dynamically by the kernel. Each numeric directory corresponds to an active PID. The ProcTree explorer reads <code className="font-mono">/proc/[PID]/status</code>, extracts <code className="font-mono">Pid</code>, <code className="font-mono">PPid</code>, <code className="font-mono">Name</code>, and <code className="font-mono">State</code>, and constructs a tree.
                </p>

                <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl p-4 text-xs space-y-2">
                  <span className="font-bold text-[#111111]">Handling Concurrent Process Disappearance:</span>
                  <p className="text-[#555555]">
                    Because processes terminate concurrently while your tool is traversing <code className="font-mono">os.listdir("/proc")</code>, opening <code className="font-mono">/proc/[PID]/status</code> may raise <code className="font-mono">FileNotFoundError</code> or <code className="font-mono">ProcessLookupError</code>. Robust code must catch these exceptions gracefully rather than crashing.
                  </p>
                </div>
              </div>
            </article>

            {/* UNIVERSITY REFERENCES */}
            <section className="bg-[#F4F4F5] border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-4">
              <h3 className="font-serif font-bold text-[#111111] text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C2410C]" />
                University &amp; Kernel Engineering Standards
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">OSTEP (Remzi &amp; Andrea Arpaci-Dusseau)</h5>
                  <p className="text-[#555555] mt-1">Direct Execution, Limited Direct Execution, and Process Scheduling algorithms.</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">MIT 6.1810 Operating System Engineering</h5>
                  <p className="text-[#555555] mt-1">xv6 process tables (`struct proc`), context switching via `swtch.S`, and sleep/wakeup.</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">The Linux Programming Interface (TLPI)</h5>
                  <p className="text-[#555555] mt-1">Chapters 24–28: Process Creation, Process Termination, Monitoring Children, and Programs Execution.</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">Linux Kernel Documentation (docs.kernel.org)</h5>
                  <p className="text-[#555555] mt-1">Completely Fair Scheduler (CFS) design, vruntime calculation, and process namespaces.</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: PROCTREE SANDBOX & INTERACTIVE LAB */}
        {activeTab === "interactive-lab" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-xl font-bold font-serif text-[#111111] flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-[#C2410C]" />
                    ProcTree &amp; Process Lifecycle Sandbox
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] mt-1">
                    Execute <code className="font-mono">proctree.py</code>, inspect the live process tree from <code className="font-mono">/proc</code>, and run the controlled zombie creation &amp; reaping experiment.
                  </p>
                </div>
                <button
                  onClick={() => executeTerminalCommand("clear")}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] transition"
                >
                  Clear Terminal
                </button>
              </div>

              {/* Command Suggestion Pills */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider">
                  Clickable Commands:
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {[
                    "python3 proctree.py",
                    "ps -eo pid,ppid,stat,comm --forest",
                    "gcc -Wall -Wextra -Wpedantic zombie_demo.c -o zombie_demo && ./zombie_demo",
                    "ps -o pid,ppid,stat,comm -p 5120",
                    "cat /proc/$$/status",
                    "gcc supervisor.c -o supervisor && ./supervisor",
                    "pstree -p",
                  ].map((cmd) => (
                    <button
                      key={cmd}
                      onClick={() => executeTerminalCommand(cmd)}
                      className="px-2.5 py-1 bg-[#F4F4F5] hover:bg-[#F4F4F5] hover:text-[#111111] border border-[#D4D4D8] rounded-md font-mono text-[11px] transition text-[#111111]"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>

              {/* Terminal Screen */}
              <div className="bg-[#111111] text-neutral-100 rounded-xl p-4 sm:p-6 font-mono text-xs min-h-[420px] max-h-[600px] overflow-y-auto space-y-4">
                <div className="text-neutral-400 text-[11px] pb-2 border-b border-[#111111] flex justify-between">
                  <span>engineer@prepspaces:~/module5-processes$</span>
                  <span>Linux 6.8 · /proc pseudo-fs · Python 3.12</span>
                </div>

                {terminalHistory.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center gap-2 text-[#C2410C] font-bold">
                      <span className="text-emerald-400">user@prepspaces:~$</span>
                      <span>{item.cmd}</span>
                    </div>
                    <pre
                      className={`whitespace-pre-wrap text-[11px] leading-relaxed ${
                        item.type === "error"
                          ? "text-red-400 bg-red-950/30 p-2.5 rounded border border-red-900/50"
                          : item.type === "success"
                          ? "text-emerald-300"
                          : item.type === "warning"
                          ? "text-amber-300"
                          : "text-neutral-300"
                      }`}
                    >
                      {item.out}
                    </pre>
                  </div>
                ))}

                {/* Live Command Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    executeTerminalCommand(customCommand);
                  }}
                  className="flex items-center gap-2 pt-2"
                >
                  <span className="text-emerald-400 font-bold">user@prepspaces:~$</span>
                  <input
                    type="text"
                    value={customCommand}
                    onChange={(e) => setCustomCommand(e.target.value)}
                    placeholder="Type command (e.g., 'python3 proctree.py', 'pstree -p', 'help')..."
                    className="flex-1 bg-transparent border-none outline-none text-white font-mono text-xs focus:ring-0 placeholder:text-[#555555]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 bg-[#111111] hover:bg-[#27272A] text-white rounded text-[11px] font-sans font-semibold transition"
                  >
                    Run
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CAPSTONE CHECKLIST */}
        {activeTab === "checklist" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-[#E5E5E5] pb-4">
              <div>
                <h3 className="text-xl font-bold font-serif text-[#111111]">
                  Capstone Lab Completion Checklist
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] mt-1">
                  Complete all 7 practical milestones to verify process tree exploration, zombie reproduction, and lifecycle management.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555]">
                  {completedChecklistCount} of 7 Completed ({Math.round((completedChecklistCount / 7) * 100)}%)
                </span>
                <button
                  onClick={() => {
                    const report = `# PrepSpaces Module 5: Processes & Process Lifecycle
## Lab Completion Report
- [${checklist.explorerRuns ? "x" : " "}] Process-tree explorer runs on Linux / WSL2
- [${checklist.displaysTree ? "x" : " "}] Displays PID, PPID, process name, and state
- [${checklist.handlesRaces ? "x" : " "}] Handles inaccessible or disappearing /proc entries safely
- [${checklist.reproducesZombie ? "x" : " "}] Demonstrates a zombie in a controlled experiment (zombie_demo.c)
- [${checklist.verifiesReaping ? "x" : " "}] Shows that waitpid() reaps the child process table entry
- [${checklist.explainsIsolation ? "x" : " "}] Explains process isolation, virtual address spaces & context switching
- [${checklist.submitsReport ? "x" : " "}] Includes short lab report with command output

Milestones: ${completedChecklistCount}/7 verified.
Timestamp: ${new Date().toISOString()}`;
                    navigator.clipboard.writeText(report);
                    alert("Lab completion report copied to clipboard!");
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-lg transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Report
                </button>
              </div>
            </div>

            {/* Checklist items */}
            <div className="space-y-3">
              {[
                {
                  key: "explorerRuns",
                  title: "1. Process-tree explorer runs on Linux / WSL2",
                  desc: "Implement proctree.py, collect entries from /proc, and execute successfully without syntax errors.",
                },
                {
                  key: "displaysTree",
                  title: "2. Displays PID, PPID, process name, and state",
                  desc: "Parse Pid, PPid, Name, and State from /proc/<PID>/status and display an indented ASCII tree.",
                },
                {
                  key: "handlesRaces",
                  title: "3. Handles inaccessible or disappearing process entries",
                  desc: "Gracefully handle FileNotFoundError and ProcessLookupError when processes terminate mid-scan.",
                },
                {
                  key: "reproducesZombie",
                  title: "4. Demonstrates a zombie in a controlled experiment",
                  desc: "Compile and run zombie_demo.c; verify child state Z in ps output during parent's 20-second sleep.",
                },
                {
                  key: "verifiesReaping",
                  title: "5. Shows that waitpid() reaps the child",
                  desc: "Observe the child process table slot vanish as soon as the parent executes waitpid().",
                },
                {
                  key: "explainsIsolation",
                  title: "6. Explains process isolation and context switching",
                  desc: "Document how MMU page tables isolate address spaces and the difference between mode and context switches.",
                },
                {
                  key: "submitsReport",
                  title: "7. Includes short lab report with command output",
                  desc: "Submit process tree outputs, zombie state snapshots, and explanations for interview review.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => toggleChecklist(item.key)}
                  className={`p-4 rounded-xl border flex items-start gap-3 cursor-pointer transition ${
                    checklist[item.key]
                      ? "bg-emerald-50/60 border-emerald-200"
                      : "bg-[#FAFAFA] border-[#E5E5E5] hover:bg-[#F4F4F5]"
                  }`}
                >
                  <div className="pt-0.5">
                    <input
                      type="checkbox"
                      checked={checklist[item.key]}
                      onChange={() => {}}
                      className="rounded text-[#C2410C] focus:ring-[#111111]/15 w-4 h-4 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className={`text-sm font-semibold ${checklist[item.key] ? "text-emerald-950" : "text-[#111111]"}`}>
                      {item.title}
                    </div>
                    <p className="text-xs text-[#555555] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: KNOWLEDGE ASSESSMENT */}
        {activeTab === "quiz" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-[#E5E5E5] pb-4">
              <div>
                <h3 className="text-xl font-bold font-serif text-[#111111]">
                  Module 5 Knowledge Check (8 Questions)
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] mt-1">
                  Validate your understanding of process control blocks, states, fork/exec semantics, context switching, and zombie processes.
                </p>
              </div>
              {quizSubmitted && (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold font-mono px-3 py-1.5 rounded-full bg-[#F4F4F5] text-[#555555]">
                    Score: {quizScore} / {quizQuestions.length} ({Math.round((quizScore / quizQuestions.length) * 100)}%)
                  </span>
                  <button
                    onClick={handleResetQuiz}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] transition"
                  >
                    Retake Quiz
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {quizQuestions.map((q) => {
                const selectedOpt = quizAnswers[q.id];
                const isAnswered = selectedOpt !== undefined;
                const isCorrect = isAnswered && selectedOpt === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className={`p-5 rounded-xl border transition-all ${
                      quizSubmitted
                        ? isCorrect
                          ? "bg-emerald-50/40 border-emerald-300"
                          : "bg-red-50/40 border-red-300"
                        : "bg-[#FAFAFA] border-[#E5E5E5]"
                    }`}
                  >
                    <div className="font-bold text-sm text-[#111111] mb-3">
                      {q.question}
                    </div>

                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        let btnStyle = "bg-white border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]";

                        if (quizSubmitted) {
                          if (optIdx === q.correctIndex) {
                            btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-950 font-bold";
                          } else if (selectedOpt === optIdx) {
                            btnStyle = "bg-red-100 border-red-400 text-red-950 line-through";
                          } else {
                            btnStyle = "bg-white border-[#E5E5E5] text-neutral-400 opacity-60";
                          }
                        } else if (selectedOpt === optIdx) {
                          btnStyle = "bg-[#F4F4F5] border-[#E5E5E5] text-[#111111] font-bold";
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={quizSubmitted}
                            onClick={() => handleSelectQuizAnswer(q.id, optIdx)}
                            className={`w-full text-left p-2.5 rounded-lg border text-xs transition flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && optIdx === q.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="mt-3 pt-3 border-t border-[#E5E5E5]/60 text-xs text-[#555555] leading-relaxed">
                        <strong className="text-[#111111]">Explanation: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!quizSubmitted ? (
              <div className="pt-4 flex justify-end">
                <button
                  onClick={handleQuizSubmit}
                  disabled={Object.keys(quizAnswers).length < quizQuestions.length}
                  className={`px-6 py-2.5 rounded-xl font-semibold text-xs tracking-wide transition ${
                    Object.keys(quizAnswers).length === quizQuestions.length
                      ? "bg-[#111111] hover:bg-[#27272A] text-white cursor-pointer"
                      : "bg-[#D4D4D8] text-[#6B6B6B] cursor-not-allowed"
                  }`}
                >
                  {Object.keys(quizAnswers).length === quizQuestions.length
                    ? "Check Answers (Submit Quiz)"
                    : `Answer all ${quizQuestions.length} questions to submit (${Object.keys(quizAnswers).length}/${quizQuestions.length})`}
                </button>
              </div>
            ) : null}
          </div>
        )}

        {/* Footer Navigation Bar */}
        <section className="bg-white rounded-xl border border-[#E5E5E5] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/os/syscalls")}
            className="flex items-center gap-2 text-xs font-semibold text-[#555555] hover:text-[#111111] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous: Module 4 (OS Interfaces &amp; Syscalls)
          </button>

          <div className="text-xs text-[#6B6B6B] font-medium">
            Module 5 of {OS_MODULES.length} · PrepSpaces Operating Systems Master Course
          </div>

          <button
            onClick={() => navigate("/learning/os/scheduling")}
            className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] hover:text-[#C2410C] transition"
          >
            Next: Module 6 (CPU Scheduling)
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </main>

    </div>
  );
}
