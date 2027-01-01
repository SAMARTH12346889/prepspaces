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
  BarChart2,
  Clock,
  Timer,
  GitBranch,
} from "lucide-react";
import ModuleNav, { OS_MODULES } from "./ModuleNav";
import {
  DEFAULT_OS_WORKLOAD,
  scheduleJobs,
  formatBenchmarkReport,
  formatSingleResultReport,
} from "./osSchedulerEngine";
import { OSFigure, OSLessonAddition, OSLabFiles, OSPracticeQA, OSReferences } from "./OSPhase1Widgets";
import { useSyncedTopic } from "../utils/navigation";

/* -------------------------------------------------------------------------- */
/* OPERATING SYSTEMS MASTER COURSE: MODULE 6                                   */
/* CPU Scheduling and Performance                                             */
/* OSTEP, MIT 6.1810, CMU 15-213, Linux EEVDF/CFS Standard                    */
/* -------------------------------------------------------------------------- */

export default function OSScheduling() {
  const { data: moduleData, loading, error, reload } = useModuleContent("operating-systems", "scheduling");
  const navigate = useNavigate();

  // Navigation & Workspace State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(29);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'interactive-lab' | 'quiz' | 'checklist'
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // Interactive Gantt Chart & Algorithm Comparator State (Lesson 2 & 3)
  const [selectedAlgorithm, setSelectedAlgorithm] = useState("FCFS"); // 'FCFS' | 'SJF' | 'SRTF' | 'Priority' | 'RR'
  const [rrQuantum, setRrQuantum] = useState(2);
  const [contextSwitchCost, setContextSwitchCost] = useState(0);

  // Standard Worked Example Dataset (authoritative CPU-only model)
  const sampleProcesses = DEFAULT_OS_WORKLOAD;

  // Dynamic Simulator Engine: Single source of truth for timeline, table, metrics, and terminal output
  const simulationResults = useMemo(() => {
    const res = scheduleJobs(sampleProcesses, selectedAlgorithm, rrQuantum);
    return {
      ...res,
      jobs: res.rows.map((r) => ({ ...r, firstStart: r.start })),
      timeline: res.unitTimeline,
      avgTAT: res.turnaround,
      avgWT: res.waiting,
      avgRT: res.response,
      totalTime: res.total,
      throughput: res.throughput.toFixed(3),
      utilizationPct: (res.utilization * 100).toFixed(1),
    };
  }, [selectedAlgorithm, rrQuantum]);

  // Terminal Simulator State — derived dynamically from the exact same engine
  const [terminalHistory, setTerminalHistory] = useState(() => [
    {
      cmd: "python3 scheduler_sim.py",
      out: [
        formatBenchmarkReport(DEFAULT_OS_WORKLOAD, 2),
        "",
        formatSingleResultReport(scheduleJobs(DEFAULT_OS_WORKLOAD, "srtf", 2)),
        "",
        formatSingleResultReport(scheduleJobs(DEFAULT_OS_WORKLOAD, "rr", 2)),
      ].join("\n"),
      type: "success",
    },
  ]);
  const [customCommand, setCustomCommand] = useState("");

  // Section 10: Capstone Lab Checklist State (7 items)
  const [checklist, setChecklist] = useState({
    simFiveAlgos: false,
    calcMetrics: false,
    ganttTimeline: false,
    sameWorkload: false,
    overheadModel: false,
    starvationAging: false,
    submitReport: false,
  });

  const toggleChecklist = (key) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedChecklistCount = Object.values(checklist).filter(Boolean).length;

  // Section 11: Knowledge Assessment State (6 questions matching curriculum)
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
  python3 scheduler_sim.py
  python3 scheduler_sim.py --quantum 1
  python3 scheduler_sim.py --context-switch 1
  taskset -pc $$
  nproc
  python3 scheduler_sim.py --workload interactive
  clear`;
    } else if (raw.includes("nproc")) {
      output = `8\n[8 logical CPU cores detected on AMD Ryzen / Intel Core architecture]`;
      type = "success";
    } else if (raw.includes("taskset")) {
      output = `pid 4892's current affinity list: 0-7\n[Task permitted to run on any of the 8 logical cores]`;
      type = "info";
    } else if (raw.includes("quantum")) {
      const qMatch = raw.match(/--quantum\s+(-?\d+)/);
      const qVal = qMatch ? Number(qMatch[1]) : 1;
      try {
        const res = scheduleJobs(sampleProcesses, "rr", qVal);
        output = formatSingleResultReport(res);
        type = "success";
      } catch (err) {
        output = `Error: ${err.message}`;
        type = "error";
      }
    } else if (raw.includes("context-switch")) {
      output = `Modeling Context-Switch Overhead (c=1 unit per switch):
  Useful CPU fraction U = q / (q + c) = 2 / (2 + 1) = 66.7%
  (Illustrative formula only; the discrete simulator above models zero switch overhead.)`;
      type = "warning";
    } else if (raw.includes("interactive")) {
      output = formatSingleResultReport(scheduleJobs(sampleProcesses, "srtf", rrQuantum));
      type = "success";
    } else if (raw.includes("scheduler_sim.py")) {
      output = [
        formatBenchmarkReport(sampleProcesses, rrQuantum),
        "",
        formatSingleResultReport(scheduleJobs(sampleProcesses, selectedAlgorithm, rrQuantum)),
      ].join("\n");
      type = "success";
    } else {
      output = `bash: ${raw}: simulated command complete. Type 'help' to view available scheduling lab commands.`;
      type = "info";
    }

    setTerminalHistory((prev) => [...prev, { cmd: raw, out: output, type }]);
    setCustomCommand("");
  };

    if (loading) {
    return <ModuleLoadingSkeleton track="os" currentModuleId="scheduling" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="os" currentModuleId="scheduling" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#FF6B2C] selection:text-white">

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Breadcrumb & Navigation */}
      <ModuleNav
        track="os"
        currentModuleId="scheduling"
      />

        {/* Module Header Card */}
        <section className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#555555] tracking-wide uppercase">
                  Module 6 · Core OS Internals
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F4F4F5] text-[#555555]">
                  PrepSpaces Operating Systems Master Course
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#FAFAFA] text-[#111111]">
                  OSTEP · MIT 6.1810 · Linux EEVDF Standard
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#111111] tracking-tight">
                CPU Scheduling and Performance
              </h1>
              <p className="text-[#555555] max-w-3xl text-base sm:text-lg leading-relaxed">
                When multiple processes are ready to execute, which one receives the CPU next, and for how long? Progress from mathematical models ($TAT, WT, RT$) to implementing an interactive multi-algorithm scheduler simulator, analyzing preemption, context-switch costs, starvation, and Linux multicore load balancing.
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
                  Capstone Lab
                </div>
                <div className="text-sm font-medium text-[#555555]">Python Scheduler Sim</div>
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
              <BarChart2 className="w-4 h-4" />
              2. Interactive Gantt Simulator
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
                Module Roadmap: CPU Scheduling & Performance
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 1</span>
                  <h4 className="font-semibold text-white mt-1">Scheduling Fundamentals</h4>
                  <p className="text-xs text-neutral-400 mt-1">CPU vs I/O bursts, dispatcher, scheduling criteria, preemption triggers.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 2</span>
                  <h4 className="font-semibold text-white mt-1">Scheduling Metrics</h4>
                  <p className="text-xs text-neutral-400 mt-1">Gantt charts, Turnaround (TAT), Waiting (WT), Response Time (RT), Throughput.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 3</span>
                  <h4 className="font-semibold text-white mt-1">FCFS, SJF, SRTF, Priority</h4>
                  <p className="text-xs text-neutral-400 mt-1">Convoy effect, exponential burst prediction, preemption, starvation &amp; aging.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 4</span>
                  <h4 className="font-semibold text-white mt-1">Round Robin &amp; MLFQ</h4>
                  <p className="text-xs text-neutral-400 mt-1">Time quantum tuning, Multilevel Feedback Queues, switching overhead U &asymp; q/(q+c).</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 5</span>
                  <h4 className="font-semibold text-white mt-1">Multicore &amp; Linux EEVDF</h4>
                  <p className="text-xs text-neutral-400 mt-1">Per-CPU runqueues, CPU affinity (taskset), load balancing, CFS to EEVDF.</p>
                </div>
                <div className="p-3.5 bg-[#262626]/80 rounded-xl border border-[#3F3F46]/60">
                  <span className="text-[#C2410C] font-bold font-mono">Lesson 6 &amp; Lab</span>
                  <h4 className="font-semibold text-white mt-1">Simulator Lab</h4>
                  <p className="text-xs text-neutral-400 mt-1">Build scheduler_sim.py, benchmark batch vs interactive workloads.</p>
                </div>
              </div>
            </div>

            {/* LESSON 1: SCHEDULING FUNDAMENTALS */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 1
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  CPU Scheduling Fundamentals &amp; Workload Classification
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  In a multitasking system, multiple processes are in the <strong>READY</strong> state competing for CPU cores. The <strong>scheduler</strong> decides <em>which</em> task should run next, while the <strong>dispatcher</strong> performs the low-level context switch to grant execution control.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                    <div className="font-bold text-[#111111] text-sm flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-[#C2410C]" />
                      CPU-Bound Workloads
                    </div>
                    <p className="text-[#555555] leading-relaxed">
                      Tasks that spend the vast majority of their execution time executing ALU instructions with few I/O operations (e.g. video rendering, cryptography, ML inference). They require long uninterrupted CPU bursts to maintain high throughput.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                    <div className="font-bold text-[#111111] text-sm flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-[#111111]" />
                      I/O-Bound Workloads
                    </div>
                    <p className="text-[#555555] leading-relaxed">
                      Tasks that perform short CPU calculations and frequently block on user input, disk transfers, or network packets (e.g. text editors, web servers, GUIs). They require immediate CPU scheduling upon unblocking to ensure low response latency.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs text-left border border-[#E5E5E5] rounded-lg">
                    <thead className="bg-[#F4F4F5] text-[#555555] font-semibold">
                      <tr>
                        <th className="py-2.5 px-3 border-b">Scheduling Objective</th>
                        <th className="py-2.5 px-3 border-b">Formal Definition</th>
                        <th className="py-2.5 px-3 border-b">Engineering Trade-off</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">CPU Utilization</td>
                        <td className="py-2 px-3 text-[#555555]">Percentage of time CPU executes user/kernel code</td>
                        <td className="py-2 px-3 text-[#555555]">High utilization does not imply fast interactive response</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Throughput</td>
                        <td className="py-2 px-3 text-[#555555]">Number of completed tasks per unit of time</td>
                        <td className="py-2 px-3 text-[#555555]">Prioritizing short jobs boosts throughput at the cost of long jobs</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Turnaround Time (TAT)</td>
                        <td className="py-2 px-3 text-[#555555]">Total elapsed time from arrival to completion</td>
                        <td className="py-2 px-3 text-[#555555]">Heavily penalized by long queues in batch processing</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Waiting Time (WT)</td>
                        <td className="py-2 px-3 text-[#555555]">Total time process spent ready in queue but not running</td>
                        <td className="py-2 px-3 text-[#555555]">Unfair policies allow low-priority jobs to accumulate huge WT</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-[#111111]">Response Time (RT)</td>
                        <td className="py-2 px-3 text-[#555555]">Time from arrival until first CPU execution slice</td>
                        <td className="py-2 px-3 text-[#555555]">Critical for interactive responsiveness; requires preemption</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </article>

            {/* LESSON 2: SCHEDULING METRICS & MATHEMATICAL MODEL */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 2
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Scheduling Metrics and Mathematical Formulation
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  To quantitatively evaluate and compare CPU scheduling algorithms, we model processes with four standard mathematical timestamps:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-lg">
                    <span className="font-bold text-[#111111] font-sans">Arrival Time (AT)</span>
                    <p className="text-[#6B6B6B] font-sans text-[11px] mt-1">When task enters the ready queue.</p>
                  </div>
                  <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-lg">
                    <span className="font-bold text-[#111111] font-sans">Burst Time (BT)</span>
                    <p className="text-[#6B6B6B] font-sans text-[11px] mt-1">Total CPU time required to finish.</p>
                  </div>
                  <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-lg">
                    <span className="font-bold text-[#111111] font-sans">Start Time (ST)</span>
                    <p className="text-[#6B6B6B] font-sans text-[11px] mt-1">Timestamp when task first receives CPU.</p>
                  </div>
                  <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-lg">
                    <span className="font-bold text-[#111111] font-sans">Completion Time (CT)</span>
                    <p className="text-[#6B6B6B] font-sans text-[11px] mt-1">Timestamp when task completely finishes.</p>
                  </div>
                </div>

                <div className="p-4 bg-[#F4F4F5] border border-[#E5E5E5] rounded-xl text-xs space-y-2 text-[#111111] font-mono">
                  <div className="font-bold text-[#111111] font-sans text-sm">Fundamental Scheduling Formulas:</div>
                  <div>• Turnaround Time: <span className="font-bold">TAT = CT - AT</span> (Total latency in the system)</div>
                  <div>• Waiting Time:    <span className="font-bold">WT = TAT - BT</span> (Time spent waiting in ready queue)</div>
                  <div>• Response Time:   <span className="font-bold">RT = ST - AT</span> (Delay until first interactive execution)</div>
                  <div>• Throughput:      <span className="font-bold">Throughput = Completed Jobs / Elapsed Time</span></div>
                </div>
              </div>
            </article>

            <OSLessonAddition kicker="Module 06 • Verified Worked Example" title="Derive every metric from one timeline">
              <p>
                For a single CPU, positive burst lengths, zero context-switch cost and no I/O waits, use: turnaround = completion − arrival; waiting = turnaround − CPU burst; response = first start − arrival. Throughput is completed jobs divided by the elapsed observation interval; CPU utilization is busy time divided by elapsed time. This is a discrete teaching model, not Linux EEVDF.
              </p>
              <p>
                Workload: <strong>P1(0, 6, 2), P2(1, 2, 1), P3(2, 4, 3), P4(4, 1, 2)</strong> — lower priority numbers mean higher priority, with ties broken by arrival time then input order.
              </p>
              <div>
                <h4 className="font-bold text-[#111111]">Corrected SRTF worked example</h4>
                <p className="mt-1">
                  At t=1 P2 arrives and preempts P1. P2 completes at t=3. P3 has 4 remaining units while P1 has 5, so P3 runs from 3 to 4. P4 arrives at 4 with burst 1, runs until 5, then P3 finishes at 8 and P1 at 13. No idle slot exists at 3–4. Total 13 units; throughput 4/13 ≈ 0.308 jobs/unit; utilization 100%.
                </p>
                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full border border-[#E5E5E5] text-left text-xs font-mono">
                    <thead className="bg-[#F4F4F5] font-sans font-semibold text-[#555555]">
                      <tr>
                        <th className="border-b px-3 py-2">Process</th>
                        <th className="border-b px-3 py-2 text-right">Start</th>
                        <th className="border-b px-3 py-2 text-right">Complete</th>
                        <th className="border-b px-3 py-2 text-right">Turnaround</th>
                        <th className="border-b px-3 py-2 text-right">Waiting</th>
                        <th className="border-b px-3 py-2 text-right">Response</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      <tr><td className="px-3 py-1.5 font-bold text-[#111111]">P1</td><td className="px-3 py-1.5 text-right">0</td><td className="px-3 py-1.5 text-right">13</td><td className="px-3 py-1.5 text-right">13</td><td className="px-3 py-1.5 text-right">7</td><td className="px-3 py-1.5 text-right">0</td></tr>
                      <tr><td className="px-3 py-1.5 font-bold text-[#111111]">P2</td><td className="px-3 py-1.5 text-right">1</td><td className="px-3 py-1.5 text-right">3</td><td className="px-3 py-1.5 text-right">2</td><td className="px-3 py-1.5 text-right">0</td><td className="px-3 py-1.5 text-right">0</td></tr>
                      <tr><td className="px-3 py-1.5 font-bold text-[#111111]">P3</td><td className="px-3 py-1.5 text-right">3</td><td className="px-3 py-1.5 text-right">8</td><td className="px-3 py-1.5 text-right">6</td><td className="px-3 py-1.5 text-right">2</td><td className="px-3 py-1.5 text-right">1</td></tr>
                      <tr><td className="px-3 py-1.5 font-bold text-[#111111]">P4</td><td className="px-3 py-1.5 text-right">4</td><td className="px-3 py-1.5 text-right">5</td><td className="px-3 py-1.5 text-right">1</td><td className="px-3 py-1.5 text-right">0</td><td className="px-3 py-1.5 text-right">0</td></tr>
                      <tr className="bg-[#F4F4F5]/80 font-bold text-[#111111]"><td className="px-3 py-1.5 font-sans">Mean</td><td className="px-3 py-1.5 text-right">—</td><td className="px-3 py-1.5 text-right">—</td><td className="px-3 py-1.5 text-right text-[#C2410C]">5.50</td><td className="px-3 py-1.5 text-right">2.25</td><td className="px-3 py-1.5 text-right text-emerald-700">0.25</td></tr>
                    </tbody>
                  </table>
                </div>
                <OSFigure
                  src="/os-content/assets/os06-srtf-gantt.svg"
                  alt="Exact verified scheduling timeline: P1 0–1, P2 1–3, P3 3–4, P4 4–5, P3 5–8, P1 8–13. Mean turnaround 5.50 | mean waiting 2.25 | mean response 0.25"
                  width={1200}
                  height={600}
                  caption="Verified SRTF timeline (zero context-switch cost; no idle interval at 3–4)."
                />
              </div>
              <div>
                <h4 className="font-bold text-[#111111]">Corrected Round Robin worked example (quantum = 2)</h4>
                <p className="mt-1">
                  Arrivals at a quantum boundary are admitted before requeueing the unfinished job. Timeline: P1 0–2, P2 2–4, P3 4–6, P1 6–8, P4 8–9, P3 9–11, P1 11–13. Completions: 13, 4, 11, 9. Turnarounds: 13, 3, 9, 5. Waiting: 7, 1, 5, 4. Responses: 0, 1, 2, 4. Mean turnaround <strong>7.50</strong>, waiting <strong>4.25</strong>, response <strong>1.75</strong>.
                </p>
                <OSFigure
                  src="/os-content/assets/os06-rr-gantt.svg"
                  alt="Exact verified scheduling timeline: P1 0–2, P2 2–4, P3 4–6, P1 6–8, P4 8–9, P3 9–11, P1 11–13. Mean turnaround 7.50 | mean waiting 4.25 | mean response 1.75"
                  width={1200}
                  height={600}
                  caption="Verified Round Robin (q = 2) timeline with boundary arrival admission before requeue."
                />
              </div>
              <OSLabFiles
                title="Verified teaching model — os_workbench.py"
                commands={`python3 lab/os_workbench.py test\npython3 lab/os_workbench.py schedule --algorithm srtf\npython3 lab/os_workbench.py schedule --algorithm rr --quantum 2`}
                files={[
                  { href: "/os-content/lab/os_workbench.py", label: "os_workbench.py" },
                  { href: "/os-content/lab/test_workbench.py", label: "test_workbench.py" },
                ]}
                note="The interactive simulator in Tab 2 computes its Gantt timeline, table, metrics, and terminal output from this exact single specification (discrete teaching model, not Linux EEVDF)."
              />
              <OSPracticeQA
                label="Practice"
                question="One job arrives at t=3, burst 2. Is the elapsed time 2 or 5 when observing from t=0?"
                answer="5; idle 0–3 and busy 3–5. Utilization is 2/5 = 40%."
              />
              <OSPracticeQA
                label="Interview challenge"
                question="Why can a smaller RR quantum hurt throughput?"
                answer="More switches can incur scheduler, register, cache and memory-related cost. The zero-overhead model above omits those costs. Compare several quantum values before choosing a policy."
              />
              <OSReferences items={[{ label: "OSTEP scheduling chapters", href: "https://pages.cs.wisc.edu/~remzi/OSTEP/" }]} />
            </OSLessonAddition>

            {/* LESSON 3: CLASSICAL SCHEDULING ALGORITHMS */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 3
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  FCFS, SJF, SRTF, and Priority Scheduling
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                  <div className="font-bold text-[#111111] text-sm">1. First-Come, First-Served (FCFS)</div>
                  <p className="text-[#555555] leading-relaxed">
                    <strong>Type:</strong> Non-preemptive. Executes processes strictly in order of arrival.
                  </p>
                  <p className="text-red-700 bg-red-50 p-2 rounded border border-red-200">
                    <strong>Convoy Effect:</strong> If a 30ms CPU-heavy task arrives at $t=0$, followed by ten 1ms interactive tasks, all ten short tasks are delayed by 30ms, causing high average waiting time.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                  <div className="font-bold text-[#111111] text-sm">2. Shortest Job First (SJF)</div>
                  <p className="text-[#555555] leading-relaxed">
                    <strong>Type:</strong> Non-preemptive. Provably optimal for minimizing average waiting time under known bursts.
                  </p>
                  <p className="text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                    <strong>Predicting Bursts:</strong> Real kernels cannot know future bursts in advance; they estimate via exponential smoothing: &tau;<sub>n+1</sub> = &alpha;t<sub>n</sub> + (1 - &alpha;)&tau;<sub>n</sub>.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                  <div className="font-bold text-[#111111] text-sm">3. Shortest Remaining Time First (SRTF)</div>
                  <p className="text-[#555555] leading-relaxed">
                    <strong>Type:</strong> Preemptive variant of SJF. If a newly arrived process needs less time than the running process has left, it preempts immediately.
                  </p>
                  <p className="text-[#555555]">
                    Minimizes average turnaround time, but causes frequent context switching and starves long jobs if short jobs continually arrive.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                  <div className="font-bold text-[#111111] text-sm">4. Priority Scheduling &amp; Aging</div>
                  <p className="text-[#555555] leading-relaxed">
                    <strong>Type:</strong> Preemptive or Non-preemptive. Dispatches the process with highest priority (lower numeric value).
                  </p>
                  <p className="text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-200">
                    <strong>Aging Mitigation:</strong> To prevent starvation of low-priority tasks, the kernel periodically increments the priority of waiting tasks until they execute.
                  </p>
                </div>
              </div>
            </article>

            {/* LESSON 4: ROUND ROBIN & MLFQ */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 4
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Round Robin, Time Quantum Tuning, and MLFQ
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  <strong>Round Robin (RR)</strong> is designed specifically for time-sharing systems. Each ready process is assigned a fixed time slice called a <strong>quantum ($q$)</strong>. If the process does not complete within its quantum, it is preempted and returned to the tail of the ready queue.
                </p>

                {/* Quantum Tuning Tradeoff */}
                <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl space-y-3 text-xs">
                  <div className="font-bold text-[#111111] text-sm">The Time Quantum ($q$) Dilemma:</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-white border border-[#E5E5E5] rounded-lg">
                      <span className="font-bold text-red-600">Quantum Too Large ($q \to \infty$)</span>
                      <p className="text-[#555555] mt-1">Degenerates into FCFS. Interactive responsiveness plummets; typing in a terminal lags behind batch compute.</p>
                    </div>
                    <div className="p-3 bg-white border border-[#E5E5E5] rounded-lg">
                      <span className="font-bold text-red-600">Quantum Too Small ($q \to 0$)</span>
                      <p className="text-[#555555] mt-1">
                        High responsiveness, but <strong>context-switch overhead ($c$)</strong> dominates.
                        Useful CPU fraction: <span className="font-mono font-bold">U &asymp; q / (q + c)</span>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* MLFQ Section */}
                <div className="p-4 bg-[#F4F4F5] border border-[#E5E5E5] rounded-xl space-y-2 text-xs text-[#9A3412]">
                  <div className="font-bold text-[#9A3412] text-sm">Multilevel Feedback Queue (MLFQ)</div>
                  <p className="leading-relaxed">
                    MLFQ solves the problem of not knowing process burst times in advance by observing execution history:
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Queue 0 (Highest Priority, small quantum):</strong> New processes start here. Interactive I/O tasks remain here.</li>
                    <li><strong>Queue 1 &amp; 2 (Lower Priority, larger quantum):</strong> Tasks that consume their full quantum are demoted to lower queues.</li>
                    <li><strong>Periodic Priority Boost:</strong> Periodically, all tasks are boosted to Queue 0 to prevent starvation of CPU-heavy batch jobs.</li>
                  </ul>
                </div>
              </div>
            </article>

            {/* LESSON 5: MULTICORE SCHEDULING & LINUX EEVDF */}
            <article className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4">
                <span className="text-xs font-bold text-[#C2410C] uppercase tracking-widest font-mono">
                  Lesson 5
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#111111] mt-1">
                  Multicore Scheduling, CPU Affinity, and Linux EEVDF
                </h2>
              </div>

              <div className="space-y-4">
                <p className="text-[#555555] leading-relaxed">
                  Modern servers feature tens or hundreds of CPU cores arranged in Non-Uniform Memory Access (NUMA) nodes. Multicore scheduling must decide not only <em>when</em> to run, but on <em>which core</em> to execute:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                    <div className="font-bold text-[#111111] text-sm flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-[#C2410C]" />
                      Per-CPU Runqueues vs Global Queues
                    </div>
                    <p className="text-[#555555] leading-relaxed">
                      Global queues suffer catastrophic lock contention when 128 cores compete for the ready lock. Modern operating systems (Linux, FreeBSD) assign a private run-queue per CPU core, with periodic <strong>work stealing</strong> to balance loads.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] space-y-2">
                    <div className="font-bold text-[#111111] text-sm flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-emerald-600" />
                      CPU Affinity &amp; Cache Warmth
                    </div>
                    <p className="text-[#555555] leading-relaxed">
                      Migrating a thread between cores flushes private L1/L2 caches. Linux supports soft and hard affinity (<code className="font-mono">taskset -c 0,1 ./app</code>) to pin critical tasks to specific cores and optimize L3 cache hit rates.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#111111] text-neutral-100 space-y-2 text-xs font-mono">
                  <div className="text-[#C2410C] font-bold font-sans">Linux Kernel Evolution: CFS to EEVDF (Linux 6.6+)</div>
                  <p className="text-neutral-300 font-sans leading-relaxed">
                    The historical <strong>Completely Fair Scheduler (CFS)</strong> tracked virtual runtime (<code className="font-mono text-amber-300">vruntime</code>) on a red-black tree to ensure equitable CPU time distribution. Starting in Linux 6.6, Linux adopted <strong>EEVDF (Earliest Eligible Virtual Deadline First)</strong>, which pairs fairness with <em>latency deadlines</em>, granting immediate slices to latency-sensitive audio and UI threads without requiring heuristic latency hacks.
                  </p>
                </div>
              </div>
            </article>

            {/* UNIVERSITY REFERENCES */}
            <section className="bg-[#F4F4F5] border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-4">
              <h3 className="font-serif font-bold text-[#111111] text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C2410C]" />
                University &amp; Kernel Research Standards
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">OSTEP (Three Easy Pieces) — Chapters 7–10</h5>
                  <p className="text-[#555555] mt-1">Scheduling: Introduction, Multi-Level Feedback Queue, and Multiprocessor Scheduling.</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">MIT 6.1810 Operating System Engineering</h5>
                  <p className="text-[#555555] mt-1">xv6 round-robin scheduler implementation, swtch context restore, and scheduler locks.</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">Linux Kernel Scheduler Documentation</h5>
                  <p className="text-[#555555] mt-1">Official documentation for SCHED_NORMAL, EEVDF latency weights, and scheduling domains.</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5E5E5]">
                  <h5 className="font-bold text-[#111111]">Peter Zijlstra's EEVDF Kernel RFC</h5>
                  <p className="text-[#555555] mt-1">The mathematical foundation of lag and virtual deadline scheduling in modern Linux.</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: INTERACTIVE GANTT SIMULATOR & WORKBENCH */}
        {activeTab === "interactive-lab" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                <div>
                  <h3 className="text-xl font-bold font-serif text-[#111111] flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-[#C2410C]" />
                    Interactive CPU Scheduling Simulator &amp; Gantt Visualizer
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] mt-1">
                    Select an algorithm to dynamically generate Gantt timelines, compute turnaround ($TAT$), waiting ($WT$), and response times ($RT$) for the 4-process workload (discrete single-core teaching model; zero context-switch cost; lower priority value first; not Linux EEVDF).
                  </p>
                </div>
              </div>

              {/* Algorithm Selector Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[#555555] uppercase tracking-wide mr-2">Algorithm:</span>
                {[
                  { id: "FCFS", label: "FCFS (First-Come First-Served)" },
                  { id: "SJF", label: "SJF (Shortest Job First)" },
                  { id: "SRTF", label: "SRTF (Preemptive SJF)" },
                  { id: "Priority", label: "Priority (Preemptive)" },
                  { id: "RR", label: "Round Robin" },
                ].map((algo) => (
                  <button
                    key={algo.id}
                    onClick={() => setSelectedAlgorithm(algo.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                      selectedAlgorithm === algo.id
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#FAFAFA] hover:bg-[#F4F4F5] text-[#555555] border-[#E5E5E5]"
                    }`}
                  >
                    {algo.label}
                  </button>
                ))}
              </div>

              {/* Round Robin Controls */}
              {selectedAlgorithm === "RR" && (
                <div className="p-4 bg-[#F4F4F5] border border-[#E5E5E5] rounded-xl flex items-center gap-4 text-xs">
                  <div className="font-bold text-[#111111] flex items-center gap-1.5">
                    <Timer className="w-4 h-4 text-[#C2410C]" />
                    Round Robin Time Quantum ($q$):
                  </div>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4].map((q) => (
                      <button
                        key={q}
                        onClick={() => setRrQuantum(q)}
                        className={`px-3 py-1 rounded font-mono font-bold text-xs transition border ${
                          rrQuantum === q
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-white text-[#555555] border-[#D4D4D8] hover:bg-[#FAFAFA]"
                        }`}
                      >
                        q = {q}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-[#6B6B6B] italic">
                    (Notice how $q=1$ minimizes initial response time, while larger $q$ reduces switching frequency)
                  </span>
                </div>
              )}

              {/* Dynamic Gantt Chart Timeline */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#555555] uppercase tracking-wide flex justify-between">
                  <span>Gantt Execution Timeline (Total Duration: {simulationResults.totalTime} Time Units)</span>
                  <span className="font-mono text-[#C2410C]">
                    Throughput: {simulationResults.throughput} jobs/unit · Util: {simulationResults.utilizationPct}%
                  </span>
                </div>

                <div className="overflow-x-auto p-1 bg-[#F4F4F5] rounded-xl border border-[#D4D4D8]">
                  <div className="flex items-stretch min-w-[640px] h-12 rounded-lg overflow-hidden border border-[#6B6B6B] font-mono text-xs">
                    {simulationResults.timeline.map((block, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 flex flex-col items-center justify-center border-r border-[#3F3F46]/20 font-bold transition-all ${block.color}`}
                        title={`Time ${block.time} -> ${block.time + 1}: ${block.process}`}
                      >
                        <span className="text-[11px]">{block.process}</span>
                        <span className="text-[9px] opacity-75">{block.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between text-[11px] text-[#6B6B6B] px-1 font-mono">
                  <span>t = 0</span>
                  <span>t = {simulationResults.totalTime} (Completion)</span>
                </div>
              </div>

              {/* Calculated Metrics Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs text-left border border-[#E5E5E5] rounded-lg">
                  <thead className="bg-[#F4F4F5] text-[#555555] font-semibold">
                    <tr>
                      <th className="py-2.5 px-3 border-b">Process</th>
                      <th className="py-2.5 px-3 border-b">Arrival (AT)</th>
                      <th className="py-2.5 px-3 border-b">Burst (BT)</th>
                      <th className="py-2.5 px-3 border-b">Priority</th>
                      <th className="py-2.5 px-3 border-b">Start (ST)</th>
                      <th className="py-2.5 px-3 border-b">Completion (CT)</th>
                      <th className="py-2.5 px-3 border-b">Turnaround (TAT)</th>
                      <th className="py-2.5 px-3 border-b">Waiting (WT)</th>
                      <th className="py-2.5 px-3 border-b">Response (RT)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] font-mono">
                    {simulationResults.jobs.map((j) => (
                      <tr key={j.name} className="hover:bg-[#FAFAFA]">
                        <td className="py-2 px-3 font-bold text-[#111111] flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${j.color.split(" ")[0]}`}></span>
                          {j.name}
                        </td>
                        <td className="py-2 px-3">{j.arrival}</td>
                        <td className="py-2 px-3">{j.burst}</td>
                        <td className="py-2 px-3">{j.priority}</td>
                        <td className="py-2 px-3 text-[#111111]">{j.firstStart ?? "—"}</td>
                        <td className="py-2 px-3 font-bold text-[#111111]">{j.completion ?? "—"}</td>
                        <td className="py-2 px-3 font-bold text-[#C2410C]">{j.turnaround}</td>
                        <td className="py-2 px-3">{j.waiting}</td>
                        <td className="py-2 px-3 text-emerald-700 font-bold">{j.response}</td>
                      </tr>
                    ))}
                    {/* Averages Row */}
                    <tr className="bg-[#F4F4F5]/80 font-bold text-[#111111] font-sans">
                      <td colSpan={6} className="py-2.5 px-3 text-right">Workload Averages:</td>
                      <td className="py-2.5 px-3 font-mono text-[#C2410C]">{simulationResults.avgTAT.toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-mono text-[#111111]">{simulationResults.avgWT.toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-700">{simulationResults.avgRT.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Terminal Sandbox Screen */}
              <div className="pt-4 border-t border-[#E5E5E5] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#111111] uppercase tracking-wide flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#C2410C]" />
                    Simulated Python CLI Execution (<code className="font-mono">scheduler_sim.py</code>)
                  </div>
                  <button
                    onClick={() => executeTerminalCommand("clear")}
                    className="px-2.5 py-1 text-xs font-semibold rounded bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] transition"
                  >
                    Clear CLI
                  </button>
                </div>

                <div className="bg-[#111111] text-neutral-100 rounded-xl p-4 sm:p-6 font-mono text-xs min-h-[280px] max-h-[440px] overflow-y-auto space-y-4">
                  <div className="text-neutral-400 text-[11px] pb-2 border-b border-[#111111] flex justify-between">
                    <span>engineer@prepspaces:~/cpu-scheduling-lab$</span>
                    <span>Python 3.12 · scheduler_sim.py</span>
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

                  {/* Live Input */}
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
                      placeholder="Type command ('python3 scheduler_sim.py', 'taskset -pc $$', 'help')..."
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
          </div>
        )}

        {/* TAB 3: CAPSTONE CHECKLIST */}
        {activeTab === "checklist" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-[#E5E5E5] pb-4">
              <div>
                <h3 className="text-xl font-bold font-serif text-[#111111]">
                  CPU Scheduling Simulator Capstone Checklist
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] mt-1">
                  Track your mastery across all 7 implementation and quantitative analysis milestones.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555]">
                  {completedChecklistCount} of 7 Completed ({Math.round((completedChecklistCount / 7) * 100)}%)
                </span>
                <button
                  onClick={() => {
                    const report = `# PrepSpaces Module 6: CPU Scheduling and Performance
## Lab Completion Report
- [${checklist.simFiveAlgos ? "x" : " "}] Simulate FCFS, SJF, SRTF, Priority, and Round Robin in scheduler_sim.py
- [${checklist.calcMetrics ? "x" : " "}] Accurately calculate Turnaround, Waiting, and Response times per process
- [${checklist.ganttTimeline ? "x" : " "}] Generate Gantt chart timelines for all algorithms
- [${checklist.sameWorkload ? "x" : " "}] Benchmark all algorithms against identical standard workloads
- [${checklist.overheadModel ? "x" : " "}] Model context switch overhead U = q / (q + c)
- [${checklist.starvationAging ? "x" : " "}] Analyze priority starvation and implement aging mechanism
- [${checklist.submitReport ? "x" : " "}] Submit comparative performance analysis report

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
                  key: "simFiveAlgos",
                  title: "1. Simulate five classical algorithms in scheduler_sim.py",
                  desc: "Implement FCFS, Shortest Job First, Shortest Remaining Time First, Priority Scheduling, and Round Robin.",
                },
                {
                  key: "calcMetrics",
                  title: "2. Accurately calculate Turnaround, Waiting, and Response Times",
                  desc: "Implement TAT = CT - AT, WT = TAT - BT, and RT = ST - AT with per-process and average metrics.",
                },
                {
                  key: "ganttTimeline",
                  title: "3. Generate and verify Gantt chart timelines",
                  desc: "Output step-by-step CPU execution intervals to verify tie-breaking, preemption, and quantum slicing.",
                },
                {
                  key: "sameWorkload",
                  title: "4. Benchmark all algorithms against identical workloads",
                  desc: "Ensure fair comparisons by feeding the exact same arrival/burst distributions to every algorithm.",
                },
                {
                  key: "overheadModel",
                  title: "5. Model context switch overhead and quantum trade-offs",
                  desc: "Analyze how useful CPU fraction U = q / (q + c) degrades as quantum size shrinks.",
                },
                {
                  key: "starvationAging",
                  title: "6. Demonstrate starvation and mitigation via aging",
                  desc: "Show how a continuous stream of high-priority tasks stalls low-priority jobs, and verify aging recovery.",
                },
                {
                  key: "submitReport",
                  title: "7. Submit comparative performance analysis report",
                  desc: "Answer the 6 core research questions and explain the architectural transition to Linux EEVDF.",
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
                  Module 6 Knowledge Check (6 Questions)
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] mt-1">
                  Validate your understanding of CPU scheduling metrics, preemption, the convoy effect, quantum tuning, and CPU affinity.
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
            onClick={() => navigate("/learning/os/processes")}
            className="flex items-center gap-2 text-xs font-semibold text-[#555555] hover:text-[#111111] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous: Module 5 (Processes &amp; Lifecycle)
          </button>

          <div className="text-xs text-[#6B6B6B] font-medium">
            Module 6 of {OS_MODULES.length} · PrepSpaces Operating Systems Master Course
          </div>

          <button
            onClick={() => navigate("/learning/os/threads")}
            className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] hover:text-[#C2410C] transition"
          >
            Next: Module 7 (Threads &amp; Multithreading)
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </main>

    </div>
  );
}
