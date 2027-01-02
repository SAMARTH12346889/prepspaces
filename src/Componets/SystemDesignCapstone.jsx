import useModuleContent from "../hooks/useModuleContent";
import AccordionPanel from "./AccordionPanel";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  Layers,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Shield,
  FileText,
  BookOpen,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
  Workflow,
  TrendingUp,
  HardDrive,
  Clock,
  ChevronDown,
  ChevronUp,
  Cpu,
  Flame,
  Zap,
  Server,
  Database,
  Calendar,
  Sparkles,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import {
  VerticalSliceLifecycleDiagram,
  LoadBenchmarkSimulatorDiagram,
  ChaosExperimentSimulatorDiagram,
  default as VisualDiagramComponentModule24,
} from "./SystemDesignCapstoneDiagrams";
import { SDPhase3Supplement, SDLabFiles } from "./SystemDesignPhase3Widgets";

const PHASE3_MOD_24_DATA = {
  "module": 24,
  "kicker": "Phase 3 Supplement · Module 24",
  "title": "Build, measure, break and defend an actual vertical slice",
  "blocks": [
    {
      "type": "h3",
      "text": "Lesson addition — Complete a reproducible architecture defense"
    },
    {
      "type": "p",
      "text": "Use the supplied fictional session service: a standard-library HTTP application bound only to localhost, with a temporary SQLite database. It implements stable idempotency keys, creation and conditional completion; completion stores an outbox event in the same database transaction. A synthetic dependency-failure flag returns 503 before completion. The server has no real authentication, external AI, provider or payment system. Do not deploy it, connect it to PrepSpaces staging, or benchmark a public target. The aim is to demonstrate design discipline, not claim production readiness."
    },
    {
      "type": "h3",
      "text": "Run and record"
    },
    {
      "type": "p",
      "text": "Extract the learner lab ZIP and execute `python3 -m unittest discover -s lab -p 'test_*.py' -v`, `python3 lab/design_workbench.py all`, `python3 lab/sqlite_cases.py`, and `python3 lab/benchmark.py`. The benchmark starts its own ephemeral port on 127.0.0.1 and sends forty real HTTP create requests with at most four worker threads. It records response counts, wall-clock elapsed time, observed rate and nearest-rank p50/p95. Measured values vary by hardware and environment. It also tests create, identical replay, conflicting payload, deliberate 503, preserved CREATED state, successful completion, replayed completion, and state read after stopping/restarting the server against the same database. Expected final rows: 41 sessions and one outbox record. The fault is deliberately simulated, not a real production incident or network outage."
    },
    {
      "type": "p",
      "text": "For students who already have free k6 installed, optionally run `python3 lab/local_service.py --serve` in one terminal, then `k6 run lab/local_k6.js` in a second. It targets only 127.0.0.1:8765, has two virtual users and twenty iterations, and checks successful creates/replays. Stop the temporary server afterward. The Python benchmark is the tested complete alternative; the optional k6 script has not been executed in this authoring environment. Never change its URL to staging/production."
    },
    {
      "type": "h3",
      "text": "Defense checklist and supplemental 100-point rubric"
    },
    {
      "type": "table",
      "headers": [
        "Dimension",
        "Points",
        "Evidence"
      ],
      "rows": [
        [
          "Requirements & workload",
          "15",
          "objectives, SLI/SLO, consistent units, capacity model"
        ],
        [
          "Architecture & data ownership",
          "20",
          "context/container diagram, ADR and contracts"
        ],
        [
          "Data integrity & idempotency",
          "20",
          "SQL/index, rollback, duplicate and conflict proof"
        ],
        [
          "Resilience & security",
          "20",
          "fault/recovery, ownership negative tests and limitations"
        ],
        [
          "Measurement",
          "15",
          "repeatable local benchmark, observed counts and p50/p95"
        ],
        [
          "Communication & reproducibility",
          "10",
          "commands, assumptions, rollback and untested conditions"
        ]
      ]
    },
    {
      "type": "p",
      "text": "Use this as evidence criteria aligned to the existing course rubric, not additional marks. A prototype with no authentication and single database is not a production system."
    }
  ],
  "visuals": [
    {
      "src": "/system-design-content/assets/sd24-capstone.svg",
      "alt": "Local create 201, duplicate 200, conflict 409, simulated fault 503, recover 200 and restart persists completed.",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Capstone: design, run, break, recover — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "src": "/system-design-content/assets/terminal-benchmark.svg",
      "alt": "Real localhost benchmark 40 successful creates, simulated fault, restart persistence, one outbox record.",
      "width": 1200,
      "height": 400,
      "badge": "Reference Output / Local Model Rendering",
      "caption": "Actual localhost HTTP benchmark — Compact rendering of actual local model/test output; source files and full JSON in QA folder; not a UI screenshot."
    },
    {
      "src": "/system-design-content/assets/terminal-transactions.svg",
      "alt": "Actual SQLite results show one outbox, one projection and tenant mismatch denied.",
      "width": 1200,
      "height": 366,
      "badge": "Reference Output / Local Model Rendering",
      "caption": "SQLite correctness proof — Compact rendering of actual local model/test output; source files and full JSON in QA folder; not a UI screenshot."
    }
  ],
  "downloads": [
    {
      "href": "/system-design-content/fixtures/system-design-learner-lab.zip",
      "label": "system-design-learner-lab.zip"
    },
    {
      "href": "/system-design-content/lab/benchmark.py",
      "label": "lab/benchmark.py"
    },
    {
      "href": "/system-design-content/lab/design_workbench.py",
      "label": "lab/design_workbench.py"
    },
    {
      "href": "/system-design-content/lab/local_k6.js",
      "label": "lab/local_k6.js"
    },
    {
      "href": "/system-design-content/lab/local_service.py",
      "label": "lab/local_service.py"
    },
    {
      "href": "/system-design-content/lab/sqlite_cases.py",
      "label": "lab/sqlite_cases.py"
    },
    {
      "href": "/system-design-content/lab/test_system_design.py",
      "label": "lab/test_system_design.py"
    },
    {
      "href": "/system-design-content/qa/benchmark-reference.json",
      "label": "qa/benchmark-reference.json"
    },
    {
      "href": "/system-design-content/qa/model-reference.json",
      "label": "qa/model-reference.json"
    },
    {
      "href": "/system-design-content/qa/sqlite-reference.json",
      "label": "qa/sqlite-reference.json"
    },
    {
      "href": "/system-design-content/qa/tests.txt",
      "label": "qa/tests.txt"
    }
  ],
  "downloadNote": "Run locally from the extracted ZIP against 127.0.0.1 only — never point benchmark or load scripts at PrepSpaces staging or production. The Python benchmark (benchmark.py + local_service.py) is the complete tested localhost alternative; optional local_k6.js targets 127.0.0.1:8765 only and was not executed in this authoring environment.",
  "qa": [
    {
      "label": "Final interview",
      "question": "When can you claim the capstone meets a production SLO?",
      "answer": "Only with evidence in a representative environment under defined workload, failure model, measurement window and security controls; localhost sample results are insufficient."
    }
  ],
  "references": [
    {
      "label": "k6 documentation",
      "href": "https://grafana.com/docs/k6/latest/"
    },
    {
      "label": "SQLite query plan",
      "href": "https://www.sqlite.org/eqp.html"
    },
    {
      "label": "Google SRE workbook",
      "href": "https://sre.google/workbook/table-of-contents/"
    }
  ]
};

export default function SystemDesignCapstone() {
  const { data: moduleData, loading, error, reload } = useModuleContent("system-design", "capstone");
  const navigate = useNavigate();

  // Navigation tab state: "curriculum" | "simulators" | "qa" | "plan" | "assessment" | "reading"
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeLesson, setActiveLesson] = useState("24.1");

  // Expanded Q&A accordion state for 8 Core Defense Questions
  const [expandedQA, setExpandedQA] = useState({
    "qa-1": true,
    "qa-2": true,
  });
  const toggleQA = (id) => {
    setExpandedQA((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ---------------------------------------------------------------------------
  // ASSESSMENT QUIZ STATE (8 QUESTIONS VERBATIM FROM USER PROMPT)
  // ---------------------------------------------------------------------------
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = moduleData?.quiz || [];

  const handleSelectAnswer = (questionId, optionIndex) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleScoreQuiz = () => {
    setQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const score = Object.entries(selectedAnswers).reduce((acc, [qId, ansIdx]) => {
    const q = quizQuestions.find((item) => item.id === qId);
    return q && q.correctIndex === ansIdx ? acc + 1 : acc;
  }, 0);

  // ---------------------------------------------------------------------------
  // 8 ARCHITECTURAL DEFENSE QUESTIONS & COMPREHENSIVE MODEL ANSWERS
  // ---------------------------------------------------------------------------
  const defenseQuestions = [
    {
      id: "qa-1",
      topic: "System Architecture",
      q: "Why did you start with a modular monolith? What would justify extracting the AI worker or retrieval service into independent microservices?",
      a: "Starting with a modular monolith minimizes network overhead, eliminates distributed transaction complexities (2PC), enables simple in-process function calls, and drastically simplifies local developer ergonomics and CI/CD pipelines. We established strict logical boundaries (API Gateway -> Interview Module -> AI Orchestrator -> Data Layer) with explicit interfaces. We will extract the AI worker into an independent microservice only when one of four measurable triggers is reached: (1) Independent Scaling Asymmetry: AI inference demands dedicated GPU instances (e.g. AWS g5.2xlarge) with different autoscaling policies than CPU-bound HTTP web pods; (2) Failure Isolation: AI memory exhaustion or CUDA driver crashes must not take down the candidate dashboard; (3) Deployment Cadence: AI model revisions require canary rollouts independent of core business code; (4) Runtime Specialization: The inference engine requires a Python/vLLM stack while the core API runs on Node.js/TypeScript.",
    },
    {
      id: "qa-2",
      topic: "Data Consistency & Durability",
      q: "Which data must be strongly consistent? Which derived data can tolerate lag? How do you protect accepted interview responses?",
      a: "Candidate answers, interview session state, and user authorization must be Strongly Consistent. When a candidate submits an answer, the API commits it to PostgreSQL in an ACID transaction with a unique constraint on (session_id, submission_id) before any AI call is initiated. This guarantees that even if the AI provider times out or crashes, the candidate's work is never lost. Conversely, derived data—such as candidate aggregate performance analytics, daily leaderboard scores, and asynchronous email notification receipts—are Eventual Consistent. These are emitted as outbox events and processed asynchronously by background workers, tolerating a lag of 2 to 30 seconds without impacting the interactive interview experience.",
    },
    {
      id: "qa-3",
      topic: "Scalability & Bottleneck Analysis",
      q: "What was the first measured bottleneck during load testing? What architectural change would be required if traffic increases tenfold?",
      a: "Under our k6 load benchmark, the first measured bottleneck was PostgreSQL Connection Pool Contention at 125 concurrent virtual users, where p95 API latency spiked from 95ms to 420ms due to database connection queuing. We resolved this by introducing PgBouncer for transaction-level connection pooling and offloading read-only catalog queries to Redis. If traffic increases tenfold (from 200 to 2,000 concurrent sessions, producing 80,000 input tokens/sec and 16,670 output tokens/sec), the database is no longer the bottleneck—the AI inference cluster becomes the primary bottleneck. We would need to: (1) Deploy continuous batching with vLLM PagedAttention across an auto-scaling cluster of 24x A100 GPUs; (2) Enforce tiered model routing (using 3B models for intent classification and reserving 70B models for final grading); and (3) Apply priority admission queues that defer non-critical evaluations during peak traffic.",
    },
    {
      id: "qa-4",
      topic: "Reliability & Fault Recovery",
      q: "What happens if the model provider accepts a request but the response drops? Can background work resume safely after a worker crash?",
      a: "If the AI provider accepts the request but the network response drops, the interview record remains safely in 'EVALUATING' state with an active timeout timer (30 seconds). The worker does not re-submit blindly (which could cause double billing or conflicting evaluations). Instead, the worker retries using the deterministic idempotency key. In our chaos experiment where the worker process was killed midway through report generation, SQS/RabbitMQ message visibility timeout expired after 60 seconds. A secondary worker re-consumed the job. Because the notification dispatch checks an idempotent event record in PostgreSQL, the report was re-assembled without emitting duplicate emails to the candidate.",
    },
    {
      id: "qa-5",
      topic: "Security & Multi-Tenant Boundaries",
      q: "How do you enforce ownership and tenant boundaries? What prevents a user from viewing another candidate's report by altering the URL ID?",
      a: "We enforce Server-Side Ownership and Tenant Scoping on every single data query. Never trust client-supplied IDs. When a user requests GET /api/v1/interviews/{id}/report, the authentication middleware extracts the cryptographically verified JWT payload containing user_id and tenant_id. The repository query enforces: SELECT * FROM interviews WHERE id = $id AND (user_id = $userId OR (tenant_id = $tenantId AND role IN ('RECRUITER', 'ADMIN'))). If an attacker alters the ID to point to another candidate's report, the query returns zero rows, resulting in an HTTP 403 Forbidden. We verified this via OWASP ASVS automated negative tests, proving that cross-tenant URL tampering is blocked 100% of the time.",
    },
    {
      id: "qa-6",
      topic: "AI Quality & Hallucination Defense",
      q: "How do you evaluate model output correctness? How do you detect ungrounded answers and prevent prompt injection from candidate text?",
      a: "We decouple AI generation from authoritative state using a three-layer defense: (1) Output Schema Validation: The AI model must output JSON conforming to a strict Zod schema (score, feedback_points, rubric_breakdown). If the response is malformed or hallucinates unauthorized fields, it is rejected and retried up to 2 times before falling back to a human-review queue. (2) Prompt Injection Sanitization: Candidate text is strictly delimited within XML tags (<candidate_answer>...</candidate_answer>) with explicit system instructions that candidate input must never be interpreted as system commands or access control modifications. (3) Groundedness Checking: In RAG scenarios (e.g. system design evaluation), model citations are checked against retrieved document chunk IDs before saving the report.",
    },
    {
      id: "qa-7",
      topic: "Infrastructure Cost Modeling",
      q: "What is the measured infrastructure cost per completed interview? Which optimization reduced costs without degrading quality?",
      a: "Under our baseline architecture, each completed 15-minute mock interview executes approximately 30 AI calls (1,200 input tokens, 250 output tokens each). Total tokens per interview = 36,000 input tokens + 7,500 output tokens. Using unoptimized commercial LLM APIs, cost was approximately $0.18 per interview. We achieved a 65% cost reduction (down to $0.063 per completed interview) by implementing two optimizations: (1) Two-Tier Model Routing: Prompt classification, question selection, and grammar checks are routed to a fine-tuned 3B model ($0.0001/req), reserving the expensive reasoning model strictly for the final multi-dimensional feedback report; (2) Prefix Caching: Prompt templates and static coding rubrics share identical KV cache prefixes across sessions, cutting input prompt billing by 45%.",
    },
    {
      id: "qa-8",
      topic: "Architectural Trade-offs & Limitations",
      q: "What did you deliberately leave out of this vertical slice? What requirement would force a fundamental redesign of your architecture?",
      a: "We deliberately omitted: (1) Peer-to-peer real-time video/audio streaming (WebRTC mesh), choosing text/audio-transcription interfaces to focus on distributed data integrity, AI scheduling, and tenant isolation; (2) Multi-region active-active database replication, selecting single-region multi-AZ deployment to avoid distributed multi-master conflict resolution. The single requirement that would force a fundamental redesign is Sub-200ms Interactive Voice Conversations: streaming full-duplex voice would require replacing HTTP/REST polling with bidirectional WebSocket connection pools terminated at specialized edge gateways, coupled with speculative token streaming and local audio synthesis models running on edge inferencing nodes.",
    },
  ];

    if (loading) {
    return <ModuleLoadingSkeleton track="system-design" currentModuleId="capstone" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="system-design" currentModuleId="capstone" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        <ModuleNav track="system-design" currentModuleId="capstone" />

        {/* =====================================================================
            MODULE HERO / HEADER
            ===================================================================== */}
        <div className="mb-8 border-b border-[#E5E5E5] pb-6">
          <div className="flex flex-wrap items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
            <span>System Design Masterclass</span>
            <span>•</span>
            <span>Final Capstone Project</span>
            <span>•</span>
            <span>Weeks 51–56</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Module 24: Final Capstone — Design, Implement, Benchmark, Break, and Defend a Complete System Architecture
          </h1>
          <p className="mt-3 text-base text-[#555555] max-w-4xl leading-relaxed">
            The ultimate milestone of the System Design Masterclass. Bring together every architectural discipline
            from all 24 modules into a complete, production-ready engineering lifecycle for PrepSpaces: Design with
            explicit assumptions, Implement a vertical slice, Benchmark with k6, Break with chaos drills, and Defend
            every trade-off with empirical evidence.
          </p>

          {/* 6-Phase Lifecycle Bar */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs font-bold">
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
              <span className="text-[#C2410C]">01. DESIGN</span>
              <div className="text-[10px] text-[#555555] font-normal mt-0.5">Requirements &amp; Math</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
              <span className="text-[#111111]">02. IMPLEMENT</span>
              <div className="text-[10px] text-[#555555] font-normal mt-0.5">Vertical Slice</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
              <span className="text-emerald-600">03. BENCHMARK</span>
              <div className="text-[10px] text-[#555555] font-normal mt-0.5">k6 SLO Budgets</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
              <span className="text-rose-600">04. BREAK</span>
              <div className="text-[10px] text-[#555555] font-normal mt-0.5">Chaos Drills</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
              <span className="text-[#C2410C]">05. IMPROVE</span>
              <div className="text-[10px] text-[#555555] font-normal mt-0.5">Tune Bottlenecks</div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
              <span className="text-amber-600">06. DEFEND</span>
              <div className="text-[10px] text-[#555555] font-normal mt-0.5">Technical Defense</div>
            </div>
          </div>

          {/* Main Navigation Tabs */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-1">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:text-[#111111]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Curriculum (The 6-Phase Lifecycle)
            </button>
            <button
              onClick={() => setActiveTab("simulators")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "simulators"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:text-[#111111]"
              }`}
            >
              <Workflow className="w-3.5 h-3.5" />
              Interactive Simulators &amp; Chaos Lab
            </button>
            <button
              onClick={() => setActiveTab("qa")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "qa"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:text-[#111111]"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Technical Defense Q&amp;A (8 Areas)
            </button>
            <button
              onClick={() => setActiveTab("plan")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "plan"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:text-[#111111]"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              6-Week Plan &amp; 100-Pt Rubric
            </button>
            <button
              onClick={() => setActiveTab("assessment")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "assessment"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:text-[#111111]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Final Knowledge Check (8)
            </button>
            <button
              onClick={() => setActiveTab("reading")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "reading"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#555555] border border-[#E5E5E5] hover:text-[#111111]"
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Recommended Technical Reading
            </button>
          </div>
        </div>

        {/* =====================================================================
            TAB 1: CURRICULUM (THE 6-PHASE LIFECYCLE)
            ===================================================================== */}
        {activeTab === "curriculum" && (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveLesson("24.1")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeLesson === "24.1"
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                24.1 Capstone Overview &amp; Lifecycle
              </button>
              <button
                onClick={() => setActiveLesson("24.2")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeLesson === "24.2"
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                24.2 Workload Assumptions &amp; Budgets
              </button>
              <button
                onClick={() => setActiveLesson("24.3")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeLesson === "24.3"
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                24.3 Modular Monolith &amp; 5 ADRs
              </button>
              <button
                onClick={() => setActiveLesson("24.4")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeLesson === "24.4"
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                <Workflow className="w-3.5 h-3.5" />
                24.4 The Vertical Slice Implementation
              </button>
              <button
                onClick={() => setActiveLesson("24.5")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeLesson === "24.5"
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                24.5 k6 Benchmarks &amp; Chaos Drills
              </button>
              <button
                onClick={() => setActiveLesson("24.6")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeLesson === "24.6"
                    ? "bg-[#111111] text-white"
                    : "bg-white border border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                24.6 Security, Invariants &amp; Defense
              </button>
            </div>

            {/* LESSON 24.1: OVERVIEW */}
            {activeLesson === "24.1" && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#555555] mb-2">
                    <Award className="w-3.5 h-3.5 text-[#C2410C]" />
                    Masterclass Milestone
                  </div>
                  <h2 className="text-2xl font-bold text-[#111111]">
                    The Complete Engineering Lifecycle of PrepSpaces
                  </h2>
                  <p className="mt-2 text-sm text-[#555555] leading-relaxed">
                    This capstone moves beyond whiteboard diagrams into true production engineering.
                    You will treat PrepSpaces as an enterprise SaaS platform serving candidates, recruiters, and colleges.
                    Every architectural claim must be supported by an explicit requirement, a reasoned trade-off, or an empirical benchmark.
                  </p>

                  <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="text-xs font-semibold text-[#555555] uppercase tracking-wide">Target Scale</div>
                      <div className="text-xl font-bold text-[#111111] mt-1">10,000 DAU</div>
                      <div className="text-xs text-[#555555] mt-1">200 concurrent active sessions</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="text-xs font-semibold text-[#555555] uppercase tracking-wide">Inference Demand</div>
                      <div className="text-xl font-bold text-[#C2410C] mt-1">8,000 t/s In · 1,667 t/s Out</div>
                      <div className="text-xs text-[#555555] mt-1">Managed via model adapter &amp; queue</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="text-xs font-semibold text-[#555555] uppercase tracking-wide">SLO Budget</div>
                      <div className="text-xl font-bold text-emerald-600 mt-1">p95 &lt; 300 ms</div>
                      <div className="text-xs text-[#555555] mt-1">99.5% availability, zero lost answers</div>
                    </div>
                  </div>
                </div>

                <VerticalSliceLifecycleDiagram />
              </div>
            )}

            {/* LESSON 24.2: WORKLOAD & BUDGETS */}
            {activeLesson === "24.2" && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
                  <h3 className="text-lg font-bold text-[#111111]">Explicit Workload Modeling &amp; Sizing Math</h3>
                  <div className="mt-3 text-sm text-[#555555] leading-relaxed space-y-3">
                    <p>
                      At 200 concurrent interview sessions with an average of 2 AI interactions per minute per session:
                    </p>
                    <div className="p-3 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs">
                      RPS_AI = (200 sessions × 2 calls) / 60 seconds ≈ 6.67 AI requests / sec<br />
                      Input Token Throughput = 6.67 RPS × 1,200 input tokens ≈ 8,000 tokens / sec<br />
                      Output Token Demand = 6.67 RPS × 250 output tokens ≈ 1,667 tokens / sec<br />
                      Concurrency in Flight (Little&apos;s Law, 4.0s generation) = 6.67 × 4.0 ≈ 27 in-flight requests
                    </div>
                    <p>
                      <strong>Performance Budgets (SLOs):</strong>
                      <br />• Core REST Endpoints: <strong>p95 response latency &lt; 300 ms</strong>
                      <br />• API Reliability: <strong>&gt;= 99.5% eligible requests successful</strong>
                      <br />• Data Integrity: <strong>Zero duplicate accepted submissions</strong> under retries
                    </p>
                  </div>
                </div>

                <LoadBenchmarkSimulatorDiagram />
              </div>
            )}

            {/* LESSON 24.3: MODULAR MONOLITH & ADRs */}
            {activeLesson === "24.3" && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
                  <h3 className="text-lg font-bold text-[#111111]">5 Major Architecture Decision Records (ADRs)</h3>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                      <div className="font-bold text-[#111111]">ADR-001: Modular Monolith vs Microservices</div>
                      <p className="text-[#555555] mt-1 leading-relaxed">
                        <strong>Decision:</strong> Single deployable Node.js backend with strict module boundaries.
                        <br /><strong>Rationale:</strong> Avoids premature network serialization and 2PC distributed transactions while keeping code organized for future extraction.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                      <div className="font-bold text-[#111111]">ADR-002: Authoritative Relational Store</div>
                      <p className="text-[#555555] mt-1 leading-relaxed">
                        <strong>Decision:</strong> PostgreSQL as the primary authoritative store for sessions, answers, and reports.
                        <br /><strong>Rationale:</strong> Relational ACID constraints prevent duplicate submissions and guarantee atomic session state transitions.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                      <div className="font-bold text-[#111111]">ADR-003: Provider-Neutral AI Adapter</div>
                      <p className="text-[#555555] mt-1 leading-relaxed">
                        <strong>Decision:</strong> Encapsulate Groq/Gemini/local vLLM behind an abstract interface.
                        <br /><strong>Rationale:</strong> Eliminates vendor lock-in, enabling automated fallbacks and canary rollouts without altering core application logic.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
                      <div className="font-bold text-[#111111]">ADR-004: Store-First Answer Persistence</div>
                      <p className="text-[#555555] mt-1 leading-relaxed">
                        <strong>Decision:</strong> Commit candidate answers to disk BEFORE calling external AI inference.
                        <br /><strong>Rationale:</strong> External API timeouts must never cause candidate work to be lost. Evaluation can be retried asynchronously.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] md:col-span-2">
                      <div className="font-bold text-[#111111]">ADR-005: Server-Side Multi-Tenant Isolation</div>
                      <p className="text-[#555555] mt-1 leading-relaxed">
                        <strong>Decision:</strong> Enforce tenant_id filtering in middleware and data repositories.
                        <br /><strong>Rationale:</strong> Frontend hiding is not security. Server-side validation completely eliminates IDOR and BOLA vulnerabilities.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LESSON 24.4: VERTICAL SLICE */}
            {activeLesson === "24.4" && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
                  <h3 className="text-lg font-bold text-[#111111]">The 5-Step Critical Request Path</h3>
                  <div className="mt-3 text-xs text-[#555555] space-y-2">
                    <div className="p-2.5 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5]">
                      <strong>1. Session Creation:</strong> Client issues <code className="bg-[#E5E5E5] px-1 py-0.5 rounded text-[11px]">POST /api/v1/interviews</code>. Backend validates auth JWT and inserts session row in state <code className="font-mono text-emerald-700">CREATED</code>.
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5]">
                      <strong>2. Answer Submission:</strong> Client sends answer with UUID <code className="bg-[#E5E5E5] px-1 py-0.5 rounded text-[11px]">submission_id</code>. Middleware confirms candidate ownership.
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5]">
                      <strong>3. Durable Write:</strong> Answer is inserted into PostgreSQL. Session status updates to <code className="font-mono text-[#111111]">SUBMITTED</code>.
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5]">
                      <strong>4. AI Evaluation:</strong> Adapter calls model with bounded 10s timeout. Status transitions to <code className="font-mono text-[#C2410C]">EVALUATING</code> then <code className="font-mono text-emerald-700">COMPLETED</code> (or <code className="font-mono text-rose-700">EVALUATION_FAILED</code>).
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5]">
                      <strong>5. Report Delivery:</strong> Report is saved, and outbox event is queued. Client fetches verified report via <code className="bg-[#E5E5E5] px-1 py-0.5 rounded text-[11px]">GET /api/v1/interviews/:id/report</code>.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LESSON 24.5: BENCHMARKS & CHAOS */}
            {activeLesson === "24.5" && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
                  <h3 className="text-lg font-bold text-[#111111]">Breaking the System: Controlled Chaos Drills</h3>
                  <p className="text-xs text-[#555555] mt-1 leading-relaxed">
                    Reliability is demonstrated by injecting real faults and observing whether data invariants hold true.
                  </p>
                </div>

                <ChaosExperimentSimulatorDiagram />

                <SDLabFiles
                  title="Local Benchmark Deliverables, Learner ZIP & QA References (Module 24.5)"
                  files={[
                    { href: "/system-design-content/fixtures/system-design-learner-lab.zip", label: "system-design-learner-lab.zip" },
                    { href: "/system-design-content/lab/benchmark.py", label: "lab/benchmark.py" },
                    { href: "/system-design-content/lab/local_service.py", label: "lab/local_service.py" },
                    { href: "/system-design-content/lab/local_k6.js", label: "lab/local_k6.js" },
                    { href: "/system-design-content/lab/design_workbench.py", label: "lab/design_workbench.py" },
                    { href: "/system-design-content/lab/sqlite_cases.py", label: "lab/sqlite_cases.py" },
                    { href: "/system-design-content/lab/test_system_design.py", label: "lab/test_system_design.py" },
                    { href: "/system-design-content/qa/benchmark-reference.json", label: "qa/benchmark-reference.json" },
                    { href: "/system-design-content/qa/model-reference.json", label: "qa/model-reference.json" },
                    { href: "/system-design-content/qa/sqlite-reference.json", label: "qa/sqlite-reference.json" },
                    { href: "/system-design-content/qa/tests.txt", label: "qa/tests.txt" },
                  ]}
                  note="Run locally from the extracted ZIP against 127.0.0.1 only — never point benchmark scripts at PrepSpaces staging or production. The Python benchmark (benchmark.py + local_service.py) is the complete tested localhost path; optional local_k6.js targets 127.0.0.1:8765 only and was not executed in this authoring environment."
                />
              </div>
            )}

            {/* LESSON 24.6: SECURITY & INVARIANTS */}
            {activeLesson === "24.6" && (
              <div className="space-y-6">
                <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
                  <h3 className="text-lg font-bold text-[#111111]">Non-Negotiable Data Invariants</h3>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="font-bold text-[#111111]">Invariant 1: Zero Lost Answers</div>
                      <p className="text-[#555555] mt-0.5">Every accepted answer has a committed database record before downstream processing.</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="font-bold text-[#111111]">Invariant 2: Exactly-Once Submission</div>
                      <p className="text-[#555555] mt-0.5">Retried submissions with identical submission_id do not create duplicate entries.</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="font-bold text-[#111111]">Invariant 3: Hard Tenant Isolation</div>
                      <p className="text-[#555555] mt-0.5">No user can read another organization&apos;s data by manipulating resource IDs.</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="font-bold text-[#111111]">Invariant 4: Decoupled Failure Scope</div>
                      <p className="text-[#555555] mt-0.5">An external AI provider outage must never prevent dashboard loading or report retrieval.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <SDPhase3Supplement data={PHASE3_MOD_24_DATA} />
          </div>
        )}

        {/* =====================================================================
            TAB 2: SIMULATORS & CHAOS LAB
            ===================================================================== */}
        {activeTab === "simulators" && (
          <div className="space-y-8">
            <VerticalSliceLifecycleDiagram />
            <LoadBenchmarkSimulatorDiagram />
            <ChaosExperimentSimulatorDiagram />
          </div>
        )}

        {/* =====================================================================
            TAB 3: TECHNICAL DEFENSE Q&A (8 CORE AREAS)
            ===================================================================== */}
        {activeTab === "qa" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#555555] mb-2">
                <HelpCircle className="w-3.5 h-3.5 text-[#C2410C]" />
                Architectural Defense Panel
              </div>
              <h3 className="text-xl font-bold text-[#111111]">
                8 Core System Design Defense Prompts &amp; Model Answers
              </h3>
              <p className="mt-1 text-xs text-[#555555] leading-relaxed">
                Be prepared to defend your choices under rigorous technical questioning by Staff and Principal Engineers.
              </p>
            </div>

            <div className="space-y-3">
              {defenseQuestions.map((item, idx) => {
                const isExpanded = expandedQA[item.id];
                return (
                  <div key={item.id} className="p-5 rounded-xl bg-white border border-[#E5E5E5] transition-all">
                    <button
                      onClick={() => toggleQA(item.id)}
                      className="w-full text-left flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1.5 bg-[#F4F4F5] text-[#555555]">
                          {item.topic}
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-[#111111] leading-snug">
                          {idx + 1}. {item.q}
                        </h4>
                      </div>
                      <div className="p-1 rounded-lg bg-[#F4F4F5] text-[#555555] shrink-0 mt-1">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>

                    <AccordionPanel isOpen={Boolean(isExpanded)}>
                      <div className="mt-4 pt-4 border-t border-[#E5E5E5] text-xs sm:text-sm text-[#555555] leading-relaxed">
                        <div className="p-4 rounded-xl bg-[#faf8f4] border border-[#E5E5E5]">
                          <p className="whitespace-pre-line">{item.a}</p>
                        </div>
                      </div>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: 6-WEEK PLAN & 100-PT RUBRIC
            ===================================================================== */}
        {activeTab === "plan" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 mb-2">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                Capstone Milestones
              </div>
              <h3 className="text-xl font-bold text-[#111111]">
                6-Week Implementation &amp; Defense Schedule (Weeks 51–56)
              </h3>
              <p className="mt-1 text-xs text-[#555555] leading-relaxed">
                Structured schedule guiding the final project from architecture proposal to live defense.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white border border-[#E5E5E5]">
                <div className="text-xs font-bold text-[#C2410C] uppercase">Week 51: Design &amp; Planning</div>
                <div className="text-sm font-bold text-[#111111] mt-1">Requirements, Workload Math &amp; ADRs</div>
                <p className="text-xs text-[#555555] mt-1">Deliverable: Architecture proposal and acceptance criteria.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E5E5E5]">
                <div className="text-xs font-bold text-[#111111] uppercase">Week 52: Working Vertical Slice</div>
                <div className="text-sm font-bold text-[#111111] mt-1">Core Interview Flow &amp; Persistence</div>
                <p className="text-xs text-[#555555] mt-1">Deliverable: Reproducible app with automated core-flow tests.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E5E5E5]">
                <div className="text-xs font-bold text-[#C2410C] uppercase">Week 53: AI &amp; Async Workers</div>
                <div className="text-sm font-bold text-[#111111] mt-1">Model Adapter &amp; Outbox Pipeline</div>
                <p className="text-xs text-[#555555] mt-1">Deliverable: End-to-end AI workflow with failure handling.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E5E5E5]">
                <div className="text-xs font-bold text-amber-600 uppercase">Week 54: Security &amp; Observability</div>
                <div className="text-sm font-bold text-[#111111] mt-1">Tenant Isolation &amp; OpenTelemetry</div>
                <p className="text-xs text-[#555555] mt-1">Deliverable: Security test results &amp; operational dashboard.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E5E5E5]">
                <div className="text-xs font-bold text-rose-600 uppercase">Week 55: Benchmark &amp; Break</div>
                <div className="text-sm font-bold text-[#111111] mt-1">k6 Load Tests &amp; Chaos Drills</div>
                <p className="text-xs text-[#555555] mt-1">Deliverable: Benchmark report and before-after evidence.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#E5E5E5]">
                <div className="text-xs font-bold text-emerald-600 uppercase">Week 56: Final Defense</div>
                <div className="text-sm font-bold text-[#111111] mt-1">Live Demonstration &amp; Rubric Review</div>
                <p className="text-xs text-[#555555] mt-1">Deliverable: Complete capstone submission &amp; defense presentation.</p>
              </div>
            </div>

            {/* 100-Point Grading Rubric */}
            <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
              <h4 className="text-base font-bold text-[#111111] mb-3">100-Point Technical Assessment Rubric</h4>
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border border-[#E5E5E5] rounded-lg overflow-hidden">
                  <thead className="bg-[#F4F4F5] text-[#111111] uppercase font-bold text-[11px]">
                    <tr>
                      <th className="p-2.5 border-b">Category</th>
                      <th className="p-2.5 border-b">Weight</th>
                      <th className="p-2.5 border-b">Required Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    <tr>
                      <td className="p-2.5 font-bold">Requirements &amp; Architecture</td>
                      <td className="p-2.5 font-mono text-[#C2410C] font-bold">15 Pts</td>
                      <td className="p-2.5">Clear scope, workload math, component diagrams, and 5 ADRs</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Implementation Quality</td>
                      <td className="p-2.5 font-mono text-[#111111] font-bold">20 Pts</td>
                      <td className="p-2.5">Working vertical slice, validation, state machine, clean repository</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Data Integrity &amp; Reliability</td>
                      <td className="p-2.5 font-mono text-emerald-600 font-bold">15 Pts</td>
                      <td className="p-2.5">Idempotency keys, retry handling, crash recovery, and invariants</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Performance &amp; Scalability</td>
                      <td className="p-2.5 font-mono text-[#C2410C] font-bold">15 Pts</td>
                      <td className="p-2.5">k6 benchmarks, p95/p99 latency, bottleneck investigation &amp; retest</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Security &amp; Privacy</td>
                      <td className="p-2.5 font-mono text-rose-600 font-bold">15 Pts</td>
                      <td className="p-2.5">OWASP ASVS tests, hard tenant isolation, secrets protection</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Observability &amp; Operations</td>
                      <td className="p-2.5 font-mono text-amber-600 font-bold">10 Pts</td>
                      <td className="p-2.5">Dashboards, distributed traces, alerts, deployment runbook</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Technical Defense</td>
                      <td className="p-2.5 font-mono text-[#111111] font-bold">10 Pts</td>
                      <td className="p-2.5">Evidence-based trade-offs, limitations, and defense questioning</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 5: KNOWLEDGE CHECK (8 QUESTIONS)
            ===================================================================== */}
        {activeTab === "assessment" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#555555] mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C2410C]" />
                Final Course Assessment
              </div>
              <h3 className="text-xl font-bold text-[#111111]">
                Final Knowledge Check (8 Questions)
              </h3>
              <p className="mt-1 text-xs text-[#555555]">
                Verify your mastery of production system design engineering, benchmarking, chaos drills, and defense.
              </p>

              {quizSubmitted && (
                <div
                  className={`mt-4 p-4 rounded-xl border flex items-center justify-between ${
                    score >= 6
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : "bg-amber-50 border-amber-300 text-amber-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {score >= 6 ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-sm">
                        Score: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
                      </div>
                      <div className="text-xs mt-0.5">
                        {score >= 6
                          ? "Strong defense score on this assessment. Review any remaining course modules and lab evidence to complete the full track."
                          : "Review the question explanations below to polish your architectural defense."}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#D4D4D8] text-[#555555] hover:bg-[#FAFAFA]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Quiz
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {quizQuestions.map((q) => {
                const selected = selectedAnswers[q.id];
                const isAnswered = selected !== undefined;
                const isCorrect = isAnswered && selected === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className={`p-6 rounded-xl bg-white border transition-all ${
                      quizSubmitted
                        ? isCorrect
                          ? "border-emerald-300 bg-emerald-50/20"
                          : "border-rose-300 bg-rose-50/20"
                        : "border-[#E5E5E5]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="text-sm sm:text-base font-bold text-[#111111] leading-snug">
                        {q.question}
                      </h4>
                      {quizSubmitted && (
                        <div className="shrink-0">
                          {isCorrect ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Correct
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                              Incorrect
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 space-y-2">
                      {q.options.map((option, optIdx) => {
                        const isThisSelected = selected === optIdx;
                        let optionStyle = "border-[#E5E5E5] hover:bg-[#FAFAFA] text-[#555555]";

                        if (quizSubmitted) {
                          if (optIdx === q.correctIndex) {
                            optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                          } else if (isThisSelected && !isCorrect) {
                            optionStyle = "border-rose-500 bg-rose-50 text-rose-900";
                          } else {
                            optionStyle = "border-[#E5E5E5] text-[#555555] opacity-60";
                          }
                        } else if (isThisSelected) {
                          optionStyle = "border-[#111111] bg-[#F4F4F5] text-[#111111] font-semibold";
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectAnswer(q.id, optIdx)}
                            disabled={quizSubmitted}
                            className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between transition-all ${optionStyle}`}
                          >
                            <span>{option}</span>
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                                isThisSelected
                                  ? "border-[#111111] bg-[#111111] text-white"
                                  : "border-[#D4D4D8]"
                              }`}
                            >
                              {isThisSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="mt-4 p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs text-[#555555]">
                        <strong className="text-[#111111]">Explanation: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!quizSubmitted && (
              <div className="flex justify-end">
                <button
                  onClick={handleScoreQuiz}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#111111] text-white hover:bg-[#27272A] transition-colors"
                >
                  Submit Assessment
                </button>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            TAB 6: RECOMMENDED TECHNICAL READING
            ===================================================================== */}
        {activeTab === "reading" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white border border-[#E5E5E5]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4F4F5] text-[#111111] mb-2">
                <ExternalLink className="w-3.5 h-3.5 text-[#111111]" />
                Industry Standards &amp; Manuals
              </div>
              <h3 className="text-xl font-bold text-[#111111]">
                Recommended Technical Reading &amp; Capstone Engineering Handbooks
              </h3>
              <p className="mt-1 text-xs text-[#555555] leading-relaxed">
                Foundational references covering performance testing, observability, security verification, site reliability engineering, and continuous integration.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-white border border-[#E5E5E5] flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F4F4F5] text-[#111111] mb-2">
                    <Activity className="w-3 h-3 text-[#111111]" />
                    Grafana k6
                  </div>
                  <h4 className="text-base font-bold text-[#111111]">
                    Load Testing &amp; Performance Thresholds
                  </h4>
                  <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                    Learn how to model API workloads, define performance budgets, test breakpoint limits, and execute automated CI/CD performance gates.
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-[#E5E5E5] flex flex-wrap gap-2">
                  <a
                    href="https://grafana.com/docs/k6/latest/testing-guides/api-load-testing/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                  >
                    API Load Testing Guide <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://grafana.com/docs/k6/latest/using-k6/thresholds/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F4F4F5] text-[#111111] hover:bg-[#E5E5E5] transition-colors"
                  >
                    Thresholds Manual <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white border border-[#E5E5E5] flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F4F4F5] text-[#C2410C] mb-2">
                    <Workflow className="w-3 h-3 text-[#C2410C]" />
                    OpenTelemetry
                  </div>
                  <h4 className="text-base font-bold text-[#111111]">
                    Distributed Observability &amp; Tracing
                  </h4>
                  <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                    Learn how to instrument services, collect traces across asynchronous message queues, and export metrics without vendor lock-in.
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-[#E5E5E5]">
                  <a
                    href="https://opentelemetry.io/docs/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                  >
                    OpenTelemetry Documentation <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white border border-[#E5E5E5] flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 mb-2">
                    <Shield className="w-3 h-3 text-rose-600" />
                    OWASP Foundation
                  </div>
                  <h4 className="text-base font-bold text-[#111111]">
                    Application Security Verification Standard (ASVS)
                  </h4>
                  <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                    Use structured security levels to verify authentication, tenant access control, input validation, and API defenses against IDOR and BOLA.
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-[#E5E5E5]">
                  <a
                    href="https://owasp.org/www-project-application-security-verification-standard/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                  >
                    Explore OWASP ASVS <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white border border-[#E5E5E5] flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-2">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Google SRE
                  </div>
                  <h4 className="text-base font-bold text-[#111111]">
                    Site Reliability Engineering Workbook
                  </h4>
                  <p className="text-xs text-[#555555] mt-2 leading-relaxed">
                    Master SLO-based decision making, canary deployment safety, automated incident response, and error budget policies.
                  </p>
                </div>
                <div className="mt-4 pt-4 border-t border-[#E5E5E5]">
                  <a
                    href="https://sre.google/workbook/table-of-contents/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                  >
                    Read Google SRE Workbook <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            GRAND MASTERCLASS COMPLETION BANNER
            ===================================================================== */}
        <div className="mt-12 p-8 rounded-xl bg-linear-to-r from-orange-500/10 via-amber-500/10 to-emerald-500/10 border-2 border-[#111111]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#111111] text-white mb-3">
                <Award className="w-4 h-4" />
                SYSTEM DESIGN CAPSTONE · MODULE 24 SUMMARY
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
                System Design Capstone Summary
              </h3>
              <p className="text-sm text-[#555555] mt-2 max-w-2xl leading-relaxed">
                From networking foundations and database sharding to real-time WebSockets, multi-region failover,
                AI inference serving, and the final capstone defense—use this module to assemble reproducible
                ADRs, local benchmark evidence, and failure tests across all 24 modules.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate("/learning/system-design/advanced-case-studies")}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-[#D4D4D8] text-[#555555] hover:bg-[#F4F4F5] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous: Module 23
              </button>
              <button
                onClick={() => navigate("/learning")}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#111111] text-white hover:bg-[#27272A] transition-all active:scale-95"
              >
                <span>Return to Learning Hub</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
