import useModuleContent from "../hooks/useModuleContent";
import AccordionPanel from "./AccordionPanel";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Database,
  Layers,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap,
  ShieldAlert,
  Activity,
  Cpu,
  Server,
  Network,
  Lock,
  ArrowRight,
  ArrowLeft,
  GitBranch,
  Timer,
  Scale,
  RefreshCw,
  Globe,
  Sliders,
  HelpCircle,
  FolderTree,
  ShieldCheck,
  ExternalLink,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import {
  ConsistencyHierarchyDiagram,
  QuorumIntersectionDiagram,
  ReadRepairLifecycleDiagram,
  ConcurrentWritesCasDiagram,
  VisualDiagramComponentModule10,
} from "./SystemDesignConsistencyDiagrams";
import { SDPhase3Supplement } from "./SystemDesignPhase3Widgets";

const PHASE3_MOD_10_DATA = {
  "module": 10,
  "kicker": "Phase 3 Supplement · Module 10",
  "title": "Intersection is not a complete consistency proof",
  "blocks": [
    {
      "type": "h3",
      "text": "Lesson addition — Identify the guarantee the caller needs"
    },
    {
      "type": "p",
      "text": "An account balance must not be presented as if a just-confirmed debit never happened when the contract requires immediate freshness. A feed may tolerate short delays. State operations and observable semantics before selecting a consistency model. Linearizability requires operations appear to take effect atomically at a point between invocation and response, respecting real-time order of nonoverlapping operations. Sequential consistency preserves per-process ordering but need not honor external real-time ordering. Eventual consistency typically promises convergence given no new updates and appropriate delivery/repair assumptions; it does not specify a deadline by itself. Session guarantees such as read-your-writes have narrower scope than global ordering."
    },
    {
      "type": "p",
      "text": "For N=5 fixed replicas, W=3 acknowledgements and R=3 read responses, any read set and write set intersect in at least R+W−N = 1 replica. Enumeration in our model verifies a minimum intersection of one. For R=2 and W=3 the sets can be disjoint. These are set properties. In systems with sloppy quorums, concurrent writes, version reconciliation, failed or stale replicas, reconfiguration or weaker read protocols, intersection does not alone establish linearizability. Protocol correctness determines what the intersecting replica can return and how conflicts are resolved. Likewise CAP is about consistency and availability under a network partition, not a generic pick-two-of-three menu."
    },
    {
      "type": "h3",
      "text": "Worked selection"
    },
    {
      "type": "p",
      "text": "A catalog tolerates stale previews but a permission change must be enforced before serving protected content. Choose separate read paths: cached previews as allowed, authoritative authorization checks for restricted access. Clearly define what happens if the authorization dependency is unreachable (deny or safe restricted mode)."
    },
    {
      "type": "p",
      "text": "**Lab:** Run `python3 lab/design_workbench.py quorum`. Modify N/R/W in a disposable copy and enumerate a disjoint pair, then write a protocol requirement beyond arithmetic."
    }
  ],
  "visuals": [
    {
      "src": "/system-design-content/assets/sd10-quorum.svg",
      "alt": "Write set A B C and read set C D E overlap at C; intersection does not ensure linearizability.",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Quorum overlap: a set property — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "src": "/system-design-content/assets/terminal-quorum.svg",
      "alt": "Quorum minimum overlap one and stale fencing token rejected.",
      "width": 1200,
      "height": 332,
      "badge": "Reference Output / Local Model Rendering",
      "caption": "Quorum and fencing models — Compact rendering of actual local model/test output; source files and full JSON in QA folder; not a UI screenshot."
    }
  ],
  "downloads": [
    {
      "href": "/system-design-content/fixtures/system-design-learner-lab.zip",
      "label": "system-design-learner-lab.zip"
    },
    {
      "href": "/system-design-content/lab/design_workbench.py",
      "label": "lab/design_workbench.py"
    },
    {
      "href": "/system-design-content/qa/model-reference.json",
      "label": "qa/model-reference.json"
    }
  ],
  "downloadNote": "Extract system-design-learner-lab.zip locally to run the standard-library Python scripts and SQLite checks offline (127.0.0.1 only). These fixtures are educational teaching models, not live PrepSpaces production services.",
  "qa": [
    {
      "label": "Practice",
      "question": "Does R+W>N mean every read sees the most recent committed value?",
      "answer": "Not without assumptions about fixed replica sets, version/ordering, acknowledgement semantics, concurrent writes and the read protocol."
    },
    {
      "label": "Interview",
      "question": "How would you test read-your-writes?",
      "answer": "Complete a write in a defined client session, issue reads through all supported routes, and verify the promised version remains observable under failover."
    }
  ],
  "references": [
    {
      "label": "Gilbert & Lynch CAP",
      "href": "https://users.ece.cmu.edu/~adrian/731-sp04/readings/GL-cap.pdf"
    },
    {
      "label": "Jepsen consistency models",
      "href": "https://jepsen.io/consistency"
    }
  ]
};

export default function SystemDesignConsistency() {
  const { data: moduleData, loading, error, reload } = useModuleContent("system-design", "consistency");
  const navigate = useNavigate();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState("curriculum"); // "curriculum" | "calculators" | "qa" | "project" | "assessment" | "reading"
  const [activeWeek, setActiveWeek] = useState(1); // 1 | 2 | 3
  const [activeLesson, setActiveLesson] = useState("10.1");

  // Expanded Q&A accordion states
  const [expandedQA, setExpandedQA] = useState({ "qa-1": true });
  const toggleQA = (id) => {
    setExpandedQA((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ---------------------------------------------------------------------------
  // INTERACTIVE TOOL 1: QUORUM OVERLAP & FAULT TOLERANCE CALCULATOR
  // ---------------------------------------------------------------------------
  const [calcN, setCalcN] = useState(3);
  const [calcW, setCalcW] = useState(2);
  const [calcR, setCalcR] = useState(2);

  const quorumSummary = useMemo(() => {
    const minIntersection = Math.max(0, calcR + calcW - calcN);
    const hasOverlap = calcR + calcW > calcN;
    const writeFailureTolerance = calcN - calcW;
    const readFailureTolerance = calcN - calcR;

    let consistencyClassification = "Eventual Consistency (Weak Quorum)";
    if (hasOverlap) {
      if (calcW === calcN) {
        consistencyClassification = "Pessimistic Writes (R=1, W=N Strong)";
      } else if (calcR === calcN) {
        consistencyClassification = "Fast Writes, Pessimistic Reads (R=N, W=1)";
      } else {
        consistencyClassification = "Balanced Strict Quorum (R + W > N)";
      }
    }

    return {
      minIntersection,
      hasOverlap,
      writeFailureTolerance,
      readFailureTolerance,
      consistencyClassification,
    };
  }, [calcN, calcW, calcR]);

  // ---------------------------------------------------------------------------
  // INTERACTIVE TOOL 2: PREPSPACES CONSISTENCY DECISION MATRIX FILTER
  // ---------------------------------------------------------------------------
  const [selectedWorkflow, setSelectedWorkflow] = useState("all");

  const workflowItems = [
    {
      id: "popularity",
      name: "Public Course Popularity Views",
      recommended: "Eventual Consistency (AP)",
      rationale:
        "Small temporary differences cause zero harm; write throughput must remain high without synchronous cross-replica locking.",
      category: "Catalog",
    },
    {
      id: "description",
      name: "Course Catalog Metadata",
      recommended: "Bounded Staleness / HTTP Caching",
      rationale:
        "Course titles and lesson lists change infrequently. Bounded staleness (e.g. 60 seconds) allows edge CDN caching while preventing stale descriptions after edits.",
      category: "Catalog",
    },
    {
      id: "progress",
      name: "Student Learning Progress",
      recommended: "Session Consistency (Read-Your-Writes)",
      rationale:
        "A student must immediately observe their own video progress checkpoints on subsequent page reloads, while other students do not need instant visibility.",
      category: "Learning",
    },
    {
      id: "grades",
      name: "Official Exam Grades",
      recommended: "Linearizability / Strict Serializable",
      rationale:
        "Conflicting grade submissions between instructors or stale GPA audits can result in incorrect degree certifications. Must use Optimistic CAS or 2PC.",
      category: "Assessment",
    },
    {
      id: "access",
      name: "User Access-Control & Role Changes",
      recommended: "Strong Consistency (CP)",
      rationale:
        "Revoking an instructor's permission must take effect immediately across all cluster nodes to prevent unauthorized access.",
      category: "Security",
    },
    {
      id: "analytics",
      name: "Analytics & Completion Reports",
      recommended: "Bounded Staleness (5 minutes)",
      rationale:
        "Aggregating millions of events can run against asynchronous read replicas or analytical projections without blocking transactional writes.",
      category: "Reporting",
    },
    {
      id: "ai-eval",
      name: "AI Evaluation Job State",
      recommended: "Idempotent Transactional Consistency",
      rationale:
        "Job transitions (QUEUED -> RUNNING -> COMPLETED) must be committed atomically to prevent duplicate evaluations.",
      category: "Learning",
    },
  ];

  const filteredWorkflows =
    selectedWorkflow === "all"
      ? workflowItems
      : workflowItems.filter((item) => item.category.toLowerCase() === selectedWorkflow.toLowerCase());

  // ---------------------------------------------------------------------------
  // INTERACTIVE TOOL 3: 3-REPLICA READ REPAIR SIMULATOR
  // ---------------------------------------------------------------------------
  const [replicasState, setReplicasState] = useState({
    A: { version: 8, title: "Advanced System Design", online: true },
    B: { version: 8, title: "Advanced System Design", online: true },
    C: { version: 7, title: "System Design", online: true },
  });
  const [simLog, setSimLog] = useState("Cluster initialized. Replica C holds stale version 7.");

  const toggleNodePower = (node) => {
    setReplicasState((prev) => ({
      ...prev,
      [node]: { ...prev[node], online: !prev[node].online },
    }));
  };

  const executeQuorumRead = () => {
    const onlineNodes = Object.entries(replicasState).filter(([_, s]) => s.online);
    if (onlineNodes.length < 2) {
      setSimLog("ERROR: Read Quorum (R=2) FAILED! Only " + onlineNodes.length + " node(s) available.");
      return;
    }

    // Pick 2 online nodes
    const sampled = onlineNodes.slice(0, 2);
    const highestVer = Math.max(...sampled.map(([_, s]) => s.version));
    const returnedRecord = sampled.find(([_, s]) => s.version === highestVer)[1];

    // Check if any sampled node is stale
    const staleNodes = sampled.filter(([_, s]) => s.version < highestVer);

    if (staleNodes.length > 0) {
      const repaired = { ...replicasState };
      staleNodes.forEach(([node]) => {
        repaired[node] = { ...repaired[node], version: highestVer, title: returnedRecord.title };
      });
      setReplicasState(repaired);
      setSimLog(
        `SUCCESS: Read Quorum queried [${sampled.map(([k]) => k).join(", ")}]. Highest version v${highestVer} returned to user. READ REPAIR triggered: Repaired Node ${staleNodes.map(([k]) => k).join(", ")} to v${highestVer}!`
      );
    } else {
      setSimLog(
        `SUCCESS: Read Quorum queried [${sampled.map(([k]) => k).join(", ")}]. All sampled nodes consistent at v${highestVer}. Returned "${returnedRecord.title}".`
      );
    }
  };

  // ---------------------------------------------------------------------------
  // 9-QUESTION ASSESSMENT QUIZ STATE
  // ---------------------------------------------------------------------------
  const quizQuestions = moduleData?.quiz || [];

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const handleSelectAnswer = (qId, optionIdx) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const calculateScore = () => {
    let count = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct) count += 1;
    });
    return count;
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  // ---------------------------------------------------------------------------
  // PRACTICAL PROJECT PROGRESS TRACKING (8 DELIVERABLES)
  // ---------------------------------------------------------------------------
  const [projectChecklist, setProjectChecklist] = useState({
    deliv1: false,
    deliv2: false,
    deliv3: false,
    deliv4: false,
    deliv5: false,
    deliv6: false,
    deliv7: false,
    deliv8: false,
  });

  const toggleChecklist = (key) => {
    setProjectChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = Object.values(projectChecklist).filter(Boolean).length;

  // ---------------------------------------------------------------------------
  // SENIOR SYSTEMS ENGINEERING Q&A (6 DEEP PRODUCTION SCENARIOS)
  // ---------------------------------------------------------------------------
  const qaScenarios = [
    {
      id: "qa-1",
      title: "Why does the mathematical condition R + W > N NOT automatically guarantee Linearizability?",
      context:
        "An architect assumes that configuring N=3, R=2, W=2 in a leaderless datastore produces strong linearizability.",
      answer:
        "R + W > N guarantees that the read set and write set intersect on at least one replica. However, linearizability requires real-time global ordering: if client 1 finishes a write before client 2 begins a read, client 2 must see client 1's write. In leaderless quorum systems without consensus, a concurrent read can observe an in-progress write on 1 node, and a subsequent read by another client can hit 2 replicas that haven't received the write yet, causing time to appear to move backward! True linearizability requires consensus (Raft/Paxos) or synchronous read-repair write-back before responding.",
    },
    {
      id: "qa-2",
      title: "Why is Last-Write-Wins (LWW) considered dangerous for banking and grading, and how does CAS solve it?",
      context:
        "Apache Cassandra uses client-side timestamps to resolve concurrent writes by default.",
      answer:
        "LWW compares timestamps. If Instructor A grades an exam at 12:00:00.100 and Instructor B grades at 12:00:00.105 (due to clock skew), B's write silently overwrites A's write without warning. For financial ledgers or exam grades, Compare-and-Set (CAS) / Optimistic Concurrency Control must be used: `UPDATE grades SET score = 92, version = 2 WHERE id = 10 AND version = 1`. If version has advanced, the update aborts, forcing the application to handle the conflict explicitly.",
    },
    {
      id: "qa-3",
      title: "How do Session Tokens in Azure Cosmos DB implement Read-Your-Writes consistency efficiently?",
      context:
        "A user updates their avatar or password and refreshes their browser.",
      answer:
        "Cosmos DB passes a lightweight Session Token in the HTTP response header of every write. This token encodes the partition key and the Log Sequence Number (LSN) of the committed mutation. When the client makes subsequent reads, the SDK passes the session token to the replica. If the replica's local LSN is behind the token, the replica pauses until it catches up with the WAL stream before returning data, guaranteeing read-your-writes without routing all traffic to the primary.",
    },
    {
      id: "qa-4",
      title: "How does Google Cloud Spanner achieve external consistency without high-latency 2PC read locks?",
      context:
        "Executing distributed read-only queries across multiple geographical datacenters.",
      answer:
        "Spanner uses TrueTime (atomic clocks and GPS receivers) which exposes a bounded uncertainty window $\\epsilon \\le 7\\text{ms}$. When a read-write transaction commits, Spanner waits out the uncertainty interval before releasing locks ('commit wait'). Because timestamps are strictly aligned with physical real-world time, read-only transactions can execute at a past timestamp without taking any database locks or communicating with Paxos leaders, guaranteeing linearizable historical snapshots with zero lock contention.",
    },
    {
      id: "qa-5",
      title: "Why does the Redis WAIT command NOT make Redis a strongly consistent database?",
      context:
        "An engineer executes `SET key val` followed by `WAIT 2 1000` to wait for 2 replica acknowledgements.",
      answer:
        "The official Redis documentation explicitly states that WAIT increases write durability confidence, but does not provide strong consistency. Redis replication is asynchronous. If a master crashes right after acknowledging a write to the client, but before replicas persist the write to disk (or if an asynchronous failover promotes an out-of-sync replica), the acknowledged write can be permanently lost. Redis lacks quorum consensus and synchronous multi-replica commit protocols.",
    },
    {
      id: "qa-6",
      title: "What is the difference between Read Repair and Anti-Entropy Repair in Cassandra?",
      context:
        "Maintaining consistency across replicas that drift apart due to network drops or node maintenance.",
      answer:
        "Read Repair is opportunistic and reactive: it only occurs when an application reads a key with a quorum level (e.g. QUORUM) and detects divergent versions between the queried replicas. If a key is written once and never read again, it will remain permanently out of sync. Anti-Entropy Repair (nodetool repair) is proactive: background processes build Merkle trees (cryptographic hash trees of partition ranges) and compare them between replicas to synchronize all drifted data.",
    },
  ];

  // ---------------------------------------------------------------------------
  // 13 LESSONS CURRICULUM DATA
  // ---------------------------------------------------------------------------
  const lessons = [
    // WEEK 1
    {
      id: "10.1",
      week: 1,
      title: "What Does Consistency Mean?",
      summary:
        "Consistency in replicated data vs. transaction isolation vs. durability. The course version 7 to 8 replication lag example.",
      diagram: "consistency-hierarchy",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            In distributed databases, <strong>Consistency</strong> defines the formal rules governing what values a read operation may return and how concurrent operations appear to be ordered across multiple copies of data.
          </p>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4] p-4 text-xs font-mono space-y-1">
            <span className="text-[#6B6B6B] font-bold block">The Fundamental Distinctions:</span>
            <div>1. <strong>Replication Consistency:</strong> What can a client observe across multiple physical replicas?</div>
            <div>2. <strong>Transaction Isolation (ACID &apos;I&apos;):</strong> What can concurrent transactions observe while executing?</div>
            <div>3. <strong>Durability (ACID &apos;D&apos;):</strong> Are committed writes preserved across node power failures?</div>
          </div>
          <h4 className="font-bold text-[#111111] text-base mt-3">The Course Version 7 &rarr; 8 Example</h4>
          <p className="text-xs text-[#555555]">
            An instructor updates a course title to &quot;Advanced System Design&quot; (version 8). Replica A applies the update immediately. Replica B and C still hold version 7 due to network latency. The write was committed and successful. The system is online. Yet a subsequent reader may observe version 7. Consistency models define whether that stale read is legally permitted by the database contract.
          </p>
        </div>
      ),
    },
    {
      id: "10.2",
      week: 1,
      title: "The Hierarchy of Consistency Models",
      summary:
        "Eventual, Causal, Sequential, Linearizability, Serializability, Session Guarantees, and Bounded Staleness.",
      diagram: "consistency-hierarchy",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            Consistency models are not a single binary toggle. They represent a spectrum of guarantees with distinct latency, availability, and ordering semantics:
          </p>
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">1. Linearizability (Strong Consistency)</strong>
              <p className="text-[#555555] mt-1">
                Every read returns the most recent globally committed write in real physical time. Operations appear instantaneous on a single global object. Highest coordination cost.
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">2. Sequential Consistency</strong>
              <p className="text-[#555555] mt-1">
                Operations execute in some single total order that preserves the program order of each individual process, but may not respect real-world wall-clock precedence.
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">3. Causal Consistency</strong>
              <p className="text-[#555555] mt-1">
                Causally related operations are observed in the same order by all nodes. Independent concurrent operations can be observed in different orders.
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">4. Session Consistency &amp; Bounded Staleness</strong>
              <p className="text-[#555555] mt-1">
                Session guarantees enforce Read-Your-Writes and Monotonic Reads for a single user. Bounded Staleness places a hard ceiling on lag (e.g. max 5 seconds or 100 versions).
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">5. Eventual Consistency</strong>
              <p className="text-[#555555] mt-1">
                Replicas converge after updates cease, but readers may observe stale data for an unbounded period. Maximum availability and lowest latency.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "10.3",
      week: 1,
      title: "Consistency Models in Real Applications",
      summary:
        "Analyzing real-world scenarios: course popularity counters, progress tracking, conflicting grades, and comment trees.",
      diagram: "consistency-hierarchy",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            Consistency should be chosen <strong>per business operation</strong>, not globally per database:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#555555]">
            <li><strong>Public Popularity Counters:</strong> Eventual consistency is ideal. An approximate count of 1,002 vs 1,001 views causes zero harm.</li>
            <li><strong>Student Progress Tracking:</strong> Requires Read-Your-Writes session consistency. A student who saves progress at 80% must never see 65% on page refresh.</li>
            <li><strong>Instructor Grading:</strong> Requires Strong Consistency / Optimistic Locking. Two instructors updating grades concurrently must not silently overwrite each other.</li>
            <li><strong>Discussion Forum Threads:</strong> Requires Causal Consistency. Replies must never appear before the question they reference.</li>
          </ul>
        </div>
      ),
    },

    // WEEK 2
    {
      id: "10.4",
      week: 2,
      title: "Replication Topologies & Consistency",
      summary:
        "Leader-based primary/standby architectures vs. Leaderless multi-writer replication and replication factor N.",
      diagram: "quorum-intersection",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            The physical replication topology determines how writes are coordinated across nodes:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">Leader-Based Replication</strong>
              <p className="text-[#555555] mt-1">
                All writes go to one authoritative Primary node (e.g. PostgreSQL, MySQL). Primary determines global transaction order. Read replicas lag asynchronously.
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">Leaderless (Multi-Writer) Replication</strong>
              <p className="text-[#555555] mt-1">
                Clients write to any coordinator node, which broadcasts to $N$ replicas (e.g. Cassandra, Dynamo). Writes require $W$ acknowledgements; reads require $R$ responses.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "10.5",
      week: 2,
      title: "Understanding N, R, and W",
      summary:
        "Deriving the quorum intersection condition R + W > N, pigeonhole math, and majority quorum configurations.",
      diagram: "quorum-intersection",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            In quorum replication, let $N$ be the replication factor, $W$ be write acknowledgements, and $R$ be read responses:
          </p>
          <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#faf8f4] text-xs font-mono">
            <code>Minimum Intersection = max(0, R + W - N)</code><br />
            <code>Guaranteed Overlap Condition: R + W &gt; N</code>
          </div>
          <p className="text-xs text-[#555555]">
            For $N=3, R=2, W=2$, we have $2 + 2 = 4 &gt; 3$. By the pigeonhole principle, every read quorum is guaranteed to include at least 1 replica that acknowledged the latest write!
          </p>
        </div>
      ),
    },
    {
      id: "10.6",
      week: 2,
      title: "How Quorum Writes Work",
      summary:
        "Coordinator write path, acknowledgement semantics, write availability trade-offs, and concurrent write conflicts.",
      diagram: "read-repair",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            During a quorum write, the coordinator broadcasts the mutation to all $N$ replicas in parallel. As soon as $W$ replicas respond with successful disk commits, the coordinator returns success to the client.
          </p>
          <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/70 text-xs text-amber-900">
            <strong>Important Reality:</strong> A write confirmed at $W=2$ does not mean all 3 nodes have the data. The third replica may be partitioned or slow. The system depends on Quorum Reads ($R=2$) and Read Repair to ensure clients observe the latest data.
          </div>
        </div>
      ),
    },
    {
      id: "10.7",
      week: 2,
      title: "How Quorum Reads Work",
      summary:
        "Read path, comparing version metadata, opportunistic read repair, and background anti-entropy synchronization.",
      diagram: "read-repair",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            When a client issues a quorum read ($R=2$), the coordinator queries 2 replicas. If Node B returns version 8 and Node C returns version 7, the coordinator returns version 8 to the user.
          </p>
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded border border-[#E5E5E5] bg-white">
              <strong>Read Repair:</strong> The coordinator asynchronously sends version 8 to Node C in the background to bring it up to date.
            </div>
            <div className="p-2.5 rounded border border-[#E5E5E5] bg-white">
              <strong>Anti-Entropy Repair:</strong> Background workers build Merkle trees across all replicas to fix stale records that are never read.
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "10.8",
      week: 2,
      title: "Tunable Consistency with Apache Cassandra",
      summary:
        "ONE, TWO, QUORUM, ALL, LOCAL_QUORUM, and Paxos-based lightweight transactions (LWT).",
      diagram: "quorum-intersection",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            Apache Cassandra allows developers to configure consistency per query in CQL:
          </p>
          <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4] p-3 text-xs font-mono">
            CONSISTENCY QUORUM;<br />
            INSERT INTO grades (student_id, course_id, score) VALUES (101, 55, 92);
          </div>
          <p className="text-xs text-[#555555]">
            For conditional mutations like <code>IF score = 85</code>, Cassandra uses Paxos-based Lightweight Transactions (LWT) which execute 4 network round trips across replicas to guarantee linearizable serial execution.
          </p>
        </div>
      ),
    },
    {
      id: "10.9",
      week: 2,
      title: "Product-Specific Consistency Models",
      summary:
        "Amazon DynamoDB, Azure Cosmos DB (5 levels), Redis WAIT limitations, and Google Cloud Spanner TrueTime.",
      diagram: "consistency-hierarchy",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            Major cloud database engines implement consistency differently:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#555555]">
            <li><strong>Amazon DynamoDB:</strong> Supports Eventually Consistent Reads (default) and Strongly Consistent Reads ($2\times$ read units).</li>
            <li><strong>Azure Cosmos DB:</strong> Offers 5 well-defined levels: Strong, Bounded Staleness, Session, Consistent Prefix, and Eventual.</li>
            <li><strong>Google Cloud Spanner:</strong> Uses TrueTime atomic clocks (ε ≤ 7ms) to guarantee externally consistent strict serializability across regions without read locks.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "10.10",
      week: 2,
      title: "Failure Scenarios & Quorum Availability",
      summary:
        "Calculating availability when replicas fail, network partition split-brain isolation, and W=1 trade-offs.",
      diagram: "quorum-intersection",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            In a cluster with $N=3, R=2, W=2$, operations can proceed if at least 2 nodes are online:
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs font-mono text-center">
            <div className="p-2 rounded bg-emerald-50 border border-emerald-300">3 Online: OK</div>
            <div className="p-2 rounded bg-emerald-50 border border-emerald-300">2 Online: OK (1 dead tolerated)</div>
            <div className="p-2 rounded bg-red-50 border border-red-300 text-red-700">1 Online: Read &amp; Write FAILS</div>
          </div>
          <p className="text-xs text-[#555555] mt-2">
            During a network split (Group A: 2 nodes, Group B: 1 node), Group A satisfies the quorum requirement ($W=2$) while Group B rejects writes, strictly preventing split-brain divergence.
          </p>
        </div>
      ),
    },
    {
      id: "10.11",
      week: 2,
      title: "Concurrent Writes, Version Conflicts & Repair",
      summary:
        "Last-Write-Wins (LWW) clock skew hazards vs. Compare-and-Set (CAS) and Conflict-Free Replicated Data Types (CRDTs).",
      diagram: "concurrent-writes",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            When two clients write to the same key simultaneously without coordination:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">Last-Write-Wins (LWW)</strong>
              <p className="text-[#555555] mt-1">
                Highest physical timestamp wins. Subject to clock drift; can silently delete valid updates without error notification.
              </p>
            </div>
            <div className="p-3 rounded-lg border border-[#E5E5E5] bg-white">
              <strong className="text-[#111111] block">Compare-and-Set (CAS)</strong>
              <p className="text-[#555555] mt-1">
                Requires <code>WHERE version = expected</code>. Rejects concurrent writes with conflict exceptions, preserving human intent.
              </p>
            </div>
          </div>
        </div>
      ),
    },

    // WEEK 3
    {
      id: "10.12",
      week: 3,
      title: "Matching Consistency to PrepSpaces Requirements",
      summary:
        "Production decision matrix across course catalog, lesson progress, exam grading, access control, and analytics.",
      diagram: "consistency-hierarchy",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            Production architectures never apply a single consistency model across the entire platform. The optimal engineering strategy is to choose the <strong>weakest consistency guarantee that safely preserves business invariants</strong>.
          </p>
          <p className="text-xs text-[#555555]">
            Explore the filterable PrepSpaces Consistency Decision Matrix in Tab 2 to inspect the exact requirements and rationales for every core platform workflow.
          </p>
        </div>
      ),
    },
    {
      id: "10.13",
      week: 3,
      title: "Common Quorum & Consistency Design Mistakes",
      summary:
        "The 10 critical anti-patterns: assuming R+W>N guarantees linearizability, treating replicas as backups, and ignoring clock drift.",
      diagram: "concurrent-writes",
      content: (
        <div className="space-y-4 text-[#555555] leading-relaxed text-sm">
          <p>
            Avoid these common architectural mistakes in distributed database engineering:
          </p>
          <div className="space-y-2 text-xs">
            <div className="p-2.5 rounded border border-red-200 bg-red-50/50 text-red-900">
              <strong>Mistake 1:</strong> Assuming $R + W &gt; N$ guarantees linearizability. (Intersection does not guarantee real-time ordering).
            </div>
            <div className="p-2.5 rounded border border-red-200 bg-red-50/50 text-red-900">
              <strong>Mistake 2:</strong> Assuming a successful write reached all replicas. (Acknowledgement thresholds vary by consistency level).
            </div>
            <div className="p-2.5 rounded border border-red-200 bg-red-50/50 text-red-900">
              <strong>Mistake 3:</strong> Treating a replica as a backup. (Accidental table drops replicate instantly).
            </div>
            <div className="p-2.5 rounded border border-red-200 bg-red-50/50 text-red-900">
              <strong>Mistake 4:</strong> Relying on physical timestamps to determine causality. (Clock skew makes timestamp ordering inaccurate).
            </div>
          </div>
        </div>
      ),
    },
  ];

  const currentLessonData = lessons.find((l) => l.id === activeLesson) || lessons[0];

    if (loading) {
    return <ModuleLoadingSkeleton track="system-design" currentModuleId="consistency" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="system-design" currentModuleId="consistency" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] px-4 py-8 sm:px-8 md:px-12 antialiased selection:bg-[#FF6B2C] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl w-full">
        {/* Navigation Bar */}
        <ModuleNav
          track="system-design"
          currentModuleId="consistency"
        />

        {/* Hero Section */}
        <div className="mb-8 rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#555555]">
              <Scale size={12} className="text-[#FF6B2C]" />
              System Design Masterclass · Module 10
            </span>
            <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 text-[11px] font-mono text-[#555555]">
              Distributed Databases · Correctness, Coordination &amp; Data Visibility
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
            Consistency Models, Replication, Quorum Reads, and Writes
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#555555] max-w-3xl leading-relaxed">
            Master distributed correctness: linearizability, sequential consistency, causal ordering, session guarantees,
            quorum intersection mathematics (\(R + W &gt; N\)), read repair, anti-entropy Merkle trees, and compare-and-set concurrency.
          </p>

          {/* Metadata Grid */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[#E5E5E5] pt-5">
            <div className="rounded-xl bg-[#faf8f4] p-3 border border-[#E5E5E5]">
              <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Duration</span>
              <span className="text-xs sm:text-sm font-bold text-[#111111]">3 weeks</span>
              <span className="text-[10px] text-[#6B6B6B] block">40–50 study hours</span>
            </div>
            <div className="rounded-xl bg-[#faf8f4] p-3 border border-[#E5E5E5]">
              <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Prerequisites</span>
              <span className="text-xs sm:text-sm font-bold text-[#111111]">Modules 7 &amp; 9</span>
              <span className="text-[10px] text-[#6B6B6B] block">Replication &amp; Failures</span>
            </div>
            <div className="rounded-xl bg-[#faf8f4] p-3 border border-[#E5E5E5]">
              <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Core Engines</span>
              <span className="text-xs sm:text-sm font-bold text-[#111111]">Cassandra, DynamoDB</span>
              <span className="text-[10px] text-[#6B6B6B] block">Cosmos DB &amp; Spanner</span>
            </div>
            <div className="rounded-xl bg-[#faf8f4] p-3 border border-[#E5E5E5]">
              <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">Final Project</span>
              <span className="text-xs sm:text-sm font-bold text-[#111111]">Replicated Store</span>
              <span className="text-[10px] text-[#C2410C] font-bold block">Simulate Reads, Writes &amp; Failures</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#E5E5E5] mb-8 overflow-x-auto no-scrollbar gap-2">
          {[
            { id: "curriculum", label: "Curriculum & Lessons", count: "13 Lessons", icon: BookOpen },
            { id: "calculators", label: "Quorum & Decision Tools", count: "3 Simulators", icon: Sliders },
            { id: "qa", label: "Production Q&A", count: "6 Scenarios", icon: HelpCircle },
            { id: "project", label: "Capstone Project", count: "5 Phases", icon: FolderTree },
            { id: "assessment", label: "Module 10 Quiz", count: "9 Questions", icon: ShieldCheck },
            { id: "reading", label: "Reading & Research", count: "9 Citations", icon: ExternalLink },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "border-[#111111] text-[#C2410C] bg-[#F4F4F5] rounded-t-xl"
                    : "border-transparent text-[#6B6B6B] hover:text-[#111111] hover:border-[#D4D4D8]"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
                <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-mono text-[#555555]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: CURRICULUM & 13 LESSONS                                     */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "curriculum" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Lesson Selector */}
            <div className="lg:col-span-4 space-y-4">
              {/* Week Selector */}
              <div className="flex rounded-xl border border-[#E5E5E5] bg-white p-1">
                {[
                  { num: 1, label: "Week 1: Models & Semantics" },
                  { num: 2, label: "Week 2: Quorums & Repair" },
                  { num: 3, label: "Week 3: Production Design" },
                ].map((wk) => (
                  <button
                    key={wk.num}
                    type="button"
                    onClick={() => {
                      setActiveWeek(wk.num);
                      const firstLessonOfWeek = lessons.find((l) => l.week === wk.num);
                      if (firstLessonOfWeek) setActiveLesson(firstLessonOfWeek.id);
                    }}
                    className={`flex-1 py-1.5 px-2 text-center text-[11px] font-bold rounded-lg transition cursor-pointer ${
                      activeWeek === wk.num
                        ? "bg-[#111111] text-white"
                        : "text-[#555555] hover:text-[#111111]"
                    }`}
                  >
                    W{wk.num}
                  </button>
                ))}
              </div>

              {/* Lesson List */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase text-neutral-400 font-bold block px-1">
                  Week {activeWeek} Lessons
                </span>
                {lessons
                  .filter((l) => l.week === activeWeek)
                  .map((l) => {
                    const isSelected = activeLesson === l.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setActiveLesson(l.id)}
                        className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                          isSelected
                            ? "border-[#E5E5E5] bg-white ring-1 ring-[#111111]/15"
                            : "border-[#E5E5E5]/80 bg-white/70 hover:bg-white hover:border-[#D4D4D8]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold text-[#C2410C]">
                              Lesson {l.id}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-[#111111] mt-0.5">{l.title}</h4>
                          <p className="text-[11px] text-[#6B6B6B] mt-1 line-clamp-2">
                            {l.summary}
                          </p>
                        </div>
                        <ArrowRight
                          size={14}
                          className={`mt-1 shrink-0 ${
                            isSelected ? "text-[#C2410C]" : "text-neutral-300"
                          }`}
                        />
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Right Column: Detailed Lesson Viewer */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-4 mb-6">
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase text-[#C2410C]">
                      Module 10 · Week {currentLessonData.week} · Lesson {currentLessonData.id}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#111111] mt-0.5">
                      {currentLessonData.title}
                    </h3>
                  </div>
                </div>

                {/* Lesson Body Content */}
                {currentLessonData.content}

                {/* Interactive Architectural Diagram for this Lesson */}
                <div className="mt-8 pt-6 border-t border-[#E5E5E5]">
                  <VisualDiagramComponentModule10 diagramType={currentLessonData.diagram} />
                </div>
              </div>
            </div>
            <SDPhase3Supplement data={PHASE3_MOD_10_DATA} />
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: INTERACTIVE QUORUM & DECISION MATRIX TOOLS                  */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "calculators" && (
          <div className="space-y-8">
            {/* Tool 1: Quorum Overlap & Failure Calculator */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
              <div className="border-b border-[#E5E5E5] pb-3 mb-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                  Interactive Consistency Tool 1
                </span>
                <h3 className="text-lg font-bold text-[#111111]">
                  Quorum Intersection &amp; Fault Tolerance Calculator
                </h3>
                <p className="text-xs text-[#6B6B6B] mt-0.5">
                  Calculate guaranteed intersection \(\max(0, R + W - N)\) and determine whether the cluster guarantees strong consistency under node failures.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4] p-3 text-xs">
                  <div className="flex justify-between font-bold mb-1">
                    <span>Replication Factor (N)</span>
                    <span className="text-[#C2410C] font-mono">{calcN} Nodes</span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="7"
                    step="2"
                    value={calcN}
                    onChange={(e) => {
                      const newN = Number(e.target.value);
                      setCalcN(newN);
                      setCalcW(Math.min(calcW, newN));
                      setCalcR(Math.min(calcR, newN));
                    }}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                  <span className="text-[10px] text-neutral-400">Total data replicas</span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4] p-3 text-xs">
                  <div className="flex justify-between font-bold mb-1">
                    <span>Write Quorum (W)</span>
                    <span className="text-[#C2410C] font-mono">{calcW} ACKs</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max={calcN}
                    value={calcW}
                    onChange={(e) => setCalcW(Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                  <span className="text-[10px] text-neutral-400">Replicas acknowledging write</span>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4] p-3 text-xs">
                  <div className="flex justify-between font-bold mb-1">
                    <span>Read Quorum (R)</span>
                    <span className="text-[#C2410C] font-mono">{calcR} Responses</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max={calcN}
                    value={calcR}
                    onChange={(e) => setCalcR(Number(e.target.value))}
                    className="w-full accent-[#111111] cursor-pointer"
                  />
                  <span className="text-[10px] text-neutral-400">Replicas queried on read</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className={`p-4 rounded-xl border ${
                    quorumSummary.hasOverlap ? "border-emerald-300 bg-emerald-50/50" : "border-red-300 bg-red-50/50"
                  }`}
                >
                  <span className="text-[10px] font-mono font-bold uppercase block text-[#555555]">
                    Overlap Status
                  </span>
                  <span
                    className={`text-sm font-extrabold mt-1 block ${
                      quorumSummary.hasOverlap ? "text-emerald-700" : "text-red-700"
                    }`}
                  >
                    {quorumSummary.hasOverlap
                      ? `${quorumSummary.minIntersection} Node Guaranteed Intersection`
                      : "Zero Overlap (Stale Read Risk!)"}
                  </span>
                  <span className="text-[10px] text-[#6B6B6B] mt-1 block font-mono">
                    R ({calcR}) + W ({calcW}) = {calcR + calcW} {quorumSummary.hasOverlap ? ">" : "<="} N ({calcN})
                  </span>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-white">
                  <span className="text-[10px] font-mono font-bold uppercase block text-[#6B6B6B]">
                    Write Fault Tolerance
                  </span>
                  <span className="text-lg font-bold text-[#111111] mt-1 block">
                    Can survive {quorumSummary.writeFailureTolerance} dead node(s)
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    Requires {calcW} healthy node(s) to accept writes
                  </span>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-white">
                  <span className="text-[10px] font-mono font-bold uppercase block text-[#6B6B6B]">
                    Read Fault Tolerance
                  </span>
                  <span className="text-lg font-bold text-[#111111] mt-1 block">
                    Can survive {quorumSummary.readFailureTolerance} dead node(s)
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    Requires {calcR} healthy node(s) to respond to reads
                  </span>
                </div>
              </div>
            </div>

            {/* Tool 2: PrepSpaces Consistency Decision Matrix */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3 mb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                    Interactive Consistency Tool 2
                  </span>
                  <h3 className="text-lg font-bold text-[#111111]">
                    PrepSpaces Consistency Decision Matrix
                  </h3>
                </div>
                <div className="flex gap-1 bg-[#F4F4F5] p-0.5 rounded-lg text-xs font-semibold">
                  {["all", "catalog", "learning", "assessment", "security", "reporting"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedWorkflow(cat)}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer capitalize ${
                        selectedWorkflow === cat
                          ? "bg-white text-[#C2410C] font-bold"
                          : "text-[#555555] hover:text-[#111111]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border border-[#E5E5E5] rounded-xl">
                  <thead className="bg-[#faf8f4] text-[#555555] font-bold border-b border-[#E5E5E5]">
                    <tr>
                      <th className="p-3">Platform Capability</th>
                      <th className="p-3">Recommended Consistency</th>
                      <th className="p-3">Engineering Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {filteredWorkflows.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F4F4F5]">
                        <td className="p-3 font-bold text-[#111111]">{item.name}</td>
                        <td className="p-3 font-mono font-bold text-[#C2410C]">{item.recommended}</td>
                        <td className="p-3 text-[#555555] leading-relaxed">{item.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tool 3: 3-Replica Read Repair Simulator */}
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3 mb-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                    Interactive Consistency Tool 3
                  </span>
                  <h3 className="text-lg font-bold text-[#111111]">
                    Three-Replica Read Repair Simulator (Phase 2 &amp; 3 Lab)
                  </h3>
                  <p className="text-xs text-[#6B6B6B] mt-0.5">
                    Toggle replica power states, execute quorum reads, and observe automatic version reconciliation and read repair.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={executeQuorumRead}
                  className="px-4 py-2 bg-[#111111] text-white rounded-xl text-xs font-bold hover:bg-[#27272A] transition cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw size={13} />
                  <span>Execute Quorum Read (R=2)</span>
                </button>
              </div>

              {/* Replica Nodes Status Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                {Object.entries(replicasState).map(([nodeKey, nodeData]) => (
                  <div
                    key={nodeKey}
                    className={`p-4 rounded-xl border transition ${
                      nodeData.online
                        ? nodeData.version === 8
                          ? "border-emerald-300 bg-white"
                          : "border-amber-300 bg-amber-50/40"
                        : "border-red-300 bg-red-50/40 opacity-50"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-xs text-[#111111]">Replica {nodeKey}</span>
                      <button
                        type="button"
                        onClick={() => toggleNodePower(nodeKey)}
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded cursor-pointer ${
                          nodeData.online ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {nodeData.online ? "ONLINE" : "OFFLINE"}
                      </button>
                    </div>
                    <div className="space-y-1 font-mono text-[11px]">
                      <div>Version: <strong className="text-[#111111]">v{nodeData.version}</strong></div>
                      <div className="truncate text-[#555555]">Title: &quot;{nodeData.title}&quot;</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Simulation Log */}
              <div className="p-3 rounded-xl border border-[#E5E5E5] bg-[#faf8f4] text-xs font-mono text-[#111111]">
                <span className="text-neutral-400 font-bold block mb-1">Coordinator Telemetry Log:</span>
                {simLog}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: PRODUCTION SYSTEMS ENGINEERING Q&A                          */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "qa" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-5 mb-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                Engineering Interview Scenarios
              </span>
              <h3 className="text-lg font-bold text-[#111111]">
                Senior Systems Engineering Q&amp;A: Consistency &amp; Quorums
              </h3>
              <p className="text-xs text-[#6B6B6B] mt-1">
                Deep architectural trade-offs between linearizability, quorum intersection, Cassandra LWW hazards, and Spanner TrueTime discussed in staff-level interviews.
              </p>
            </div>

            {qaScenarios.map((qa) => {
              const isExpanded = expandedQA[qa.id];
              return (
                <div
                  key={qa.id}
                  className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => toggleQA(qa.id)}
                    className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-[#FAFAFA]/50 transition cursor-pointer"
                  >
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#C2410C] uppercase tracking-wider">
                        Scenario {qa.id.replace("qa-", "")}
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-[#111111] mt-0.5">
                        {qa.title}
                      </h4>
                      <p className="text-xs text-[#6B6B6B] mt-1">{qa.context}</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp size={18} className="text-neutral-400 shrink-0 mt-1" />
                    ) : (
                      <ChevronDown size={18} className="text-neutral-400 shrink-0 mt-1" />
                    )}
                  </button>

                  <AccordionPanel isOpen={Boolean(isExpanded)}>
                    <div className="px-4 pb-5 sm:px-5 border-t border-[#E5E5E5] bg-[#faf8f4] text-xs sm:text-sm text-[#555555] leading-relaxed pt-3">
                      <div className="font-semibold text-[#111111] mb-1 flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        <span>Production Solution &amp; Architectural Rationale</span>
                      </div>
                      <p className="mt-1">{qa.answer}</p>
                    </div>
                  </AccordionPanel>
                </div>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 4: PRACTICAL CAPSTONE PROJECT                                  */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "project" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-6">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                    Capstone Project Specification
                  </span>
                  <h3 className="text-xl font-extrabold text-[#111111]">
                    Build a Replicated Key-Value Consistency Simulator
                  </h3>
                  <p className="text-xs text-[#6B6B6B] mt-1">
                    Simulate quorum reads, writes, version conflicts, node failures, and read repair across 5 rigorous phases.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-mono text-[#6B6B6B] block">Deliverables Completed</span>
                  <span className="text-xl font-black text-[#C2410C]">
                    {completedCount} / 8
                  </span>
                </div>
              </div>

              {/* 5 Implementation Phases */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#faf8f4]">
                  <span className="text-xs font-mono font-bold text-[#C2410C] block">Phase 1</span>
                  <h4 className="font-bold text-[#111111] text-sm mt-0.5">Implement Quorum Calculation</h4>
                  <p className="text-xs text-[#555555] mt-1">
                    Write automated tests for minimum intersection formula \(\max(0, R + W - N)\). Verify configurations: \(N=3, R=2, W=2\) (overlap 1) and \(N=3, R=1, W=2\) (overlap 0).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#faf8f4]">
                  <span className="text-xs font-mono font-bold text-[#C2410C] block">Phase 2</span>
                  <h4 className="font-bold text-[#111111] text-sm mt-0.5">Simulate Reads &amp; Writes</h4>
                  <p className="text-xs text-[#555555] mt-1">
                    Start with v1 on all 3 replicas. Write v2 to A and B (\(W=2\)). Leave C at v1. Execute read with \(R=2\) against B and C. Verify correct version resolution.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#faf8f4]">
                  <span className="text-xs font-mono font-bold text-[#C2410C] block">Phase 3</span>
                  <h4 className="font-bold text-[#111111] text-sm mt-0.5">Simulate Node Failures</h4>
                  <p className="text-xs text-[#555555] mt-1">
                    Mark 1 replica unavailable and verify quorum succeeds. Mark 2 replicas unavailable and verify that reads and writes throw quorum failure exceptions rather than returning stale data.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#faf8f4]">
                  <span className="text-xs font-mono font-bold text-[#C2410C] block">Phase 4</span>
                  <h4 className="font-bold text-[#111111] text-sm mt-0.5">Compare LWW vs. CAS</h4>
                  <p className="text-xs text-[#555555] mt-1">
                    Simulate two concurrent writers. Compare Last-Write-Wins (which silently overwrites updates) with Compare-and-Set optimistic locking (which detects conflicts and aborts).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E5E5] bg-[#faf8f4] md:col-span-2">
                  <span className="text-xs font-mono font-bold text-[#C2410C] block">Phase 5</span>
                  <h4 className="font-bold text-[#111111] text-sm mt-0.5">Validate Against Cassandra / DynamoDB</h4>
                  <p className="text-xs text-[#555555] mt-1">
                    Author an Architecture Decision Record (ADR) comparing your simulator&apos;s mathematical abstraction against production documentation: Cassandra Paxos LWT and DynamoDB Strong Consistency.
                  </p>
                </div>
              </div>

              {/* 8 Deliverables Checklist */}
              <div className="border-t border-[#E5E5E5] pt-6">
                <h4 className="font-bold text-[#111111] text-sm mb-3">
                  Consistency Engineering Portfolio Checklist (8 Deliverables)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { key: "deliv1", label: "Formal written definitions and examples for all 5 consistency models" },
                    { key: "deliv2", label: "Quorum intersection calculator with automated test assertions" },
                    { key: "deliv3", label: "Three-replica read and write simulator implementation" },
                    { key: "deliv4", label: "Failure injection and stale-read test scenarios documented" },
                    { key: "deliv5", label: "Concurrent-write and conflict-resolution comparison (LWW vs CAS)" },
                    { key: "deliv6", label: "Consistency requirements matrix for 7 PrepSpaces platform workflows" },
                    { key: "deliv7", label: "Documented comparison against Apache Cassandra and Amazon DynamoDB" },
                    { key: "deliv8", label: "Architecture decision record explaining trade-offs and known limitations" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2.5 p-3 rounded-xl border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] cursor-pointer transition select-none"
                    >
                      <input
                        type="checkbox"
                        checked={projectChecklist[item.key]}
                        onChange={() => toggleChecklist(item.key)}
                        className="accent-[#111111] h-4 w-4 rounded"
                      />
                      <span className={projectChecklist[item.key] ? "line-through text-neutral-400" : "text-[#111111]"}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 5: MODULE 10 ASSESSMENT QUIZ                                   */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "assessment" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4 mb-6">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                    Knowledge Verification
                  </span>
                  <h3 className="text-xl font-extrabold text-[#111111]">
                    Module 10 Assessment: Consistency Models &amp; Quorums
                  </h3>
                  <p className="text-xs text-[#6B6B6B] mt-1">
                    9 questions verifying linearizability, quorum intersection math, session tokens, read repair, and conflict resolution.
                  </p>
                </div>
                {quizSubmitted && (
                  <div className="text-right">
                    <span className="text-xs text-[#6B6B6B] block">Assessment Score</span>
                    <span className="text-2xl font-black text-[#C2410C]">
                      {calculateScore()} / {quizQuestions.length}
                    </span>
                  </div>
                )}
              </div>

              {/* Questions List */}
              <div className="space-y-6">
                {quizQuestions.map((q, idx) => {
                  const userAnswer = selectedAnswers[q.id];
                  const isCorrect = userAnswer === q.correct;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4] p-5 text-xs sm:text-sm"
                    >
                      <span className="text-[10px] font-mono font-bold text-[#C2410C] block mb-1">
                        Question {idx + 1} of {quizQuestions.length}
                      </span>
                      <h4 className="font-bold text-[#111111] mb-3">{q.question}</h4>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          let optStyle = "border-[#E5E5E5] bg-white hover:border-[#D4D4D8]";
                          if (userAnswer === oIdx) {
                            optStyle = "border-[#111111] bg-[#F4F4F5] font-semibold";
                          }
                          if (quizSubmitted) {
                            if (oIdx === q.correct) {
                              optStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                            } else if (userAnswer === oIdx && !isCorrect) {
                              optStyle = "border-red-400 bg-red-50 text-red-900";
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleSelectAnswer(q.id, oIdx)}
                              className={`w-full text-left p-3 rounded-xl border transition cursor-pointer text-xs flex items-center justify-between ${optStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && oIdx === q.correct && (
                                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 ml-2" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="mt-3 p-3 rounded-xl bg-white border border-[#E5E5E5] text-xs text-[#555555] leading-relaxed">
                          <strong className="text-[#111111] block mb-0.5">Explanation:</strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Quiz Submit & Reset buttons */}
              <div className="mt-8 pt-4 border-t border-[#E5E5E5] flex items-center justify-between">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(selectedAnswers).length < quizQuestions.length}
                    className="px-5 py-2.5 bg-[#111111] text-white rounded-xl text-xs font-bold hover:bg-[#C2410C] transition cursor-pointer disabled:opacity-50"
                  >
                    Submit Assessment
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resetQuiz}
                    className="flex items-center gap-2 px-4 py-2 border border-[#D4D4D8] bg-white rounded-xl text-xs font-bold text-[#555555] hover:bg-[#FAFAFA] transition cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset Quiz</span>
                  </button>
                )}
                <span className="text-xs text-neutral-400">
                  {Object.keys(selectedAnswers).length} of {quizQuestions.length} answered
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 6: RESEARCH & READING LIST                                     */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "reading" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="border-b border-[#E5E5E5] pb-4 mb-6">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#C2410C] font-bold block">
                  Primary References &amp; Academic Papers
                </span>
                <h3 className="text-xl font-extrabold text-[#111111]">
                  Module 10: Research and Reading List
                </h3>
                <p className="text-xs text-[#6B6B6B] mt-1">
                  Foundational research papers and official cloud database documentation exploring consistency guarantees, quorum arithmetic, and repair mechanisms.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    id: 1,
                    title: "Carnegie Mellon University — Database Systems",
                    focus:
                      "Transactions, concurrency control, distributed databases, replication, and the relationship between database implementation and observable behavior.",
                    url: "https://15445.courses.cs.cmu.edu/",
                    linkText: "CMU Database Systems Courses",
                  },
                  {
                    id: 2,
                    title: "Jepsen — Consistency Models Reference",
                    focus:
                      "A comprehensive reference covering linearizability, sequential consistency, causal consistency, and relationships among formal models.",
                    url: "https://jepsen.io/consistency/models",
                    linkText: "Jepsen Consistency Reference",
                  },
                  {
                    id: 3,
                    title: "Amazon Dynamo — Highly Available Key-Value Store (2007)",
                    focus:
                      "The original paper exploring tunable quorums, vector clocks, hinted handoff, and anti-entropy repair with Merkle trees.",
                    url: "https://www.amazon.science/publications/dynamo-amazons-highly-available-key-value-store",
                    linkText: "Original Amazon Dynamo Paper",
                  },
                  {
                    id: 4,
                    title: "Apache Cassandra — Replication & Tunable Consistency",
                    focus:
                      "Token-ring partitioning, replica placement, consistency levels (ONE, QUORUM, LOCAL_QUORUM), and lightweight transactions.",
                    url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html",
                    linkText: "Cassandra Architecture Guide",
                  },
                  {
                    id: 5,
                    title: "Amazon DynamoDB — Read Consistency",
                    focus:
                      "Strongly consistent vs. eventually consistent reads, read capacity unit costs, and multi-region global table consistency modes.",
                    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html",
                    linkText: "AWS DynamoDB Consistency Docs",
                  },
                  {
                    id: 6,
                    title: "Azure Cosmos DB — Five Consistency Levels",
                    focus:
                      "Strong, Bounded Staleness, Session (Read-Your-Writes), Consistent Prefix, and Eventual consistency trade-offs.",
                    url: "https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels",
                    linkText: "Microsoft Azure Cosmos DB Docs",
                  },
                  {
                    id: 7,
                    title: "Google Cloud Spanner — Transactions and External Consistency",
                    focus:
                      "Strict serializability, Paxos replication, TrueTime atomic clocks, and lock-free historical snapshot reads.",
                    url: "https://docs.cloud.google.com/spanner/docs/transactions",
                    linkText: "Google Cloud Spanner Docs",
                  },
                  {
                    id: 8,
                    title: "etcd — API Guarantees & Linearizability",
                    focus:
                      "Linearizable reads and writes, strict serializability, Raft consensus-backed state, and lease management.",
                    url: "https://etcd.io/docs/v3.4/learning/api_guarantees/",
                    linkText: "etcd API Guarantees Documentation",
                  },
                  {
                    id: 9,
                    title: "Redis — Replication Consistency & WAIT Command",
                    focus:
                      "Asynchronous replication, replica acknowledgement caveats, and why WAIT does not create a strongly consistent database.",
                    url: "https://redis.io/docs/latest/operate/oss_and_stack/management/replication/",
                    linkText: "Official Redis Replication Docs",
                  },
                ].map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-4 rounded-xl border border-[#E5E5E5] bg-white hover:border-[#E5E5E5] transition block group cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#C2410C] mb-1">
                        <span>Resource {item.id}</span>
                      </div>
                      <h4 className="font-bold text-[#111111] text-xs sm:text-sm group-hover:text-[#C2410C] transition">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#555555] mt-2 leading-relaxed">{item.focus}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#E5E5E5]/60 flex items-center justify-between text-xs font-bold text-[#C2410C]">
                      <span>{item.linkText}</span>
                      <ExternalLink size={13} />
                    </div>
                  </a>
                ))}
              </div>

              {/* What Comes Next Banner */}
              <div className="mt-8 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C2410C] block">
                    What You Mastered in Module 10
                  </span>
                  <span className="text-sm font-bold text-[#111111] block mt-0.5">
                    Distributed Consistency Models, Replication Quorums &amp; Data Correctness
                  </span>
                  <span className="text-xs text-[#555555] block mt-0.5">
                    You can now engineer distributed storage systems with strict quorum intersection (\(R + W &gt; N\)), optimistic CAS concurrency, read repair, and session guarantees.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate("/learning/system-design/distributed-systems")}
                    className="flex items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-bold text-[#555555] hover:bg-[#F4F4F5] transition cursor-pointer"
                  >
                    <span>Back to Module 9</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/learning/system-design/consensus")}
                    className="flex items-center gap-1.5 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#C2410C] transition cursor-pointer"
                  >
                    <span>Start Module 11 (Consensus &amp; Coordination)</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
