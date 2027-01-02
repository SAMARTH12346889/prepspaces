import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Code2,
  HelpCircle,
  Layers,
  ListChecks,
  Rocket,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendCapstoneSections from "./BackendCapstoneSections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_11_DATA = {
  "module": 11,
  "kicker": "Phase 4 Supplement · Module 11",
  "title": "Capstone: build and demonstrate a learning enrollment backend",
  "blocks": [
    {
      "type": "p",
      "text": "Combine the preceding exercises into a reproducible local capstone with the supplied Learning API. The original long-form course capstone remains the target for a more comprehensive production system. This implementation is intentionally smaller: public course reads, fixed local identities, role-protected rename, transactional enrollment with replay keys, title caching, local notification outbox, owner-scoped reads, health and test evidence. It does not implement registration, JWT, PostgreSQL/Flyway deployment, actual broker integration, external email, full progress tracking, or a distributed production platform."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be11-capstone.svg",
      "alt": "End-to-end learning API acceptance workflow",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Prove an end-to-end enrollment workflow — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Deliver a demonstration"
    },
    {
      "type": "ol",
      "items": [
        "Run tests for both projects. Record the actual test runner summary (including any failures).",
        "Start both on loopback and import the two Postman collections. Run them against fresh processes, or run the supplied Python HTTP smoke client instead. Record actual statuses.",
        "Choose Alice and enroll in the one-seat course 2, then repeat the same request with the same key. Verify the returned event identity and that seats remain zero. Re-use the key on another course and explain the conflict.",
        "Authenticate as Bob and prove Alice's data is not visible. Authenticate as admin and update the public title; verify cache invalidation.",
        "Drain the outbox twice; expect one new local receipt then zero. Read Alice's own notification. Explain why an external email system would require additional deduplication.",
        "Execute the independent SQLite workbench and include its rollback evidence. This is SQLite evidence, not Spring/H2 or PostgreSQL evidence.",
        "Read the health status and collect a redacted request ID; keep no real user data or secret tokens in any screenshot."
      ]
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be-spring-tests.svg",
      "alt": "Verified local test and HTTP results",
      "width": 1200,
      "height": 600,
      "badge": "Observed Local Evidence Rendering (Not a GUI Screenshot)",
      "caption": "Executed tests and HTTP acceptance — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Rubric (100 points)"
    },
    {
      "type": "table",
      "headers": [
        "Criterion",
        "Points"
      ],
      "rows": [
        [
          "Repeatable startup and HTTP contract",
          "15"
        ],
        [
          "Correct SQL constraints and atomicity",
          "20"
        ],
        [
          "Ownership, roles, validation and CSRF",
          "20"
        ],
        [
          "Idempotency and last-seat race",
          "15"
        ],
        [
          "Cache and outbox correctness",
          "15"
        ],
        [
          "Automated tests and real evidence",
          "15"
        ]
      ]
    },
    {
      "type": "p",
      "text": "A failing rollback, owner-isolation or duplicate-reservation test is a blocking issue regardless of total. For extension credit, implement persistent PostgreSQL with versioned migrations, production-worthy identity management and a bounded worker. Run and document actual integration tests before claiming completion. Do not paste local demo credentials into a deployed system."
    },
    {
      "type": "h3",
      "text": "Interview review"
    },
    {
      "type": "p",
      "text": "Download the complete learner bundle from the existing lab/project section. All files are designed for local learning; the website integration should serve downloadable static files, never run learner Java or SQL on the PrepSpaces backend."
    }
  ],
  "downloads": [
    {
      "href": "/backend-content/fixtures/backend-learner-lab.zip",
      "label": "backend-learner-lab.zip"
    },
    {
      "href": "/backend-content/lab/README.md",
      "label": "lab/README.md"
    },
    {
      "href": "/backend-content/lab/spring_smoke.py",
      "label": "lab/spring_smoke.py"
    },
    {
      "href": "/backend-content/lab/postman/02-learning-api.postman_collection.json",
      "label": "lab/postman/02-learning-api.postman_collection.json"
    },
    {
      "href": "/backend-content/qa/sql-results.json",
      "label": "qa/sql-results.json"
    },
    {
      "href": "/backend-content/qa/spring-http-results.jsonl",
      "label": "qa/spring-http-results.jsonl"
    },
    {
      "href": "/backend-content/qa/spring-test-results.json",
      "label": "qa/spring-test-results.json"
    },
    {
      "href": "/backend-content/qa/postman-newman-results.json",
      "label": "qa/postman-newman-results.json"
    }
  ],
  "downloadNote": "Extract backend-learner-lab.zip locally to run the Spring Boot 3.5.16 / Java 21 projects, Postman v2.1 collections, and independent SQLite/Python scripts on loopback (127.0.0.1) only — never point lab scripts at PrepSpaces staging or production. These companion fixtures use H2 in-memory JDBC, fixed local demo accounts with Basic auth + CSRF, local title cache, and a local outbox table (not JWT, PostgreSQL, Redis, Kafka/RabbitMQ, or external email).",
  "qa": [
    {
      "label": "Check",
      "question": "Why choose a modular monolith here?",
      "answer": "A clear module boundary and single transaction manager make this learning problem straightforward; service extraction adds remote failure, data ownership, coordination and observability costs. Extract only once evidence supports independent scaling or release needs."
    },
    {
      "label": "Check",
      "question": "Does passing the exercise prove production readiness?",
      "answer": "No. It proves a limited fixture and environment; production requires deployment isolation, secure credentials, operational metrics, capacity testing, recovery drills and review."
    }
  ],
  "references": []
};

const ARCHITECTURE_LAYERS = [
  {
    id: "api",
    title: "Modular Monolith API (Java 21 + Spring Boot)",
    summary: "Single deployable backend with separated domain modules (Auth, Users, Courses, Enrollment, Progress, Notifications).",
    responsibilities: [
      "Validates DTOs with Jakarta Bean Validation and returns RFC ProblemDetail errors.",
      "Enforces JWT Resource Server auth, RBAC (@PreAuthorize), and object ownership checks.",
      "Coordinates @Transactional workflows across PostgreSQL, Redis, and the Outbox.",
    ],
  },
  {
    id: "postgres",
    title: "PostgreSQL + Flyway (Source of Truth)",
    summary: "Authoritative relational database with strict constraints, foreign keys, and versioned SQL migrations.",
    responsibilities: [
      "Enforces UNIQUE (student_id, course_id) on enrollments and UNIQUE (enrollment_id, lesson_id) on progress.",
      "Stores outbox_events in the same ACID transaction as enrollment writes.",
      "Manages schema evolution safely via Flyway V1..V7 migration scripts.",
    ],
  },
  {
    id: "redis",
    title: "Redis (Cache-Aside & Rate Limiting)",
    summary: "In-memory cache for hot course reads and shared distributed rate-limit counters across backend instances.",
    responsibilities: [
      "Caches published course details & public listings via @Cacheable with explicit TTLs.",
      "Evicts affected course & listing entries via @CacheEvict on admin updates.",
      "Enforces distributed 429 Too Many Requests limits on login, registration, and search.",
    ],
  },
  {
    id: "rabbitmq",
    title: "RabbitMQ + Outbox Worker (Async Messaging)",
    summary: "Decouples user-facing enrollment latency from email and in-app notification delivery.",
    responsibilities: [
      "Outbox publisher forwards committed outbox_events using RabbitMQ publisher confirms.",
      "Idempotent notification consumer tracks processed eventIds for at-least-once safety.",
      "Bounded retries and Dead-Letter Queue (DLQ) protect against transient provider outages.",
    ],
  },
];

const ROADMAP_PHASES = [
  { id: "p1", label: "Phase 1-2: Spring Boot project foundation + PostgreSQL + Flyway V1..V7 migrations" },
  { id: "p2", label: "Phase 3: Registration (BCrypt/Argon2id), JWT AuthN, STUDENT/ADMIN RBAC & ownership checks" },
  { id: "p3", label: "Phase 4-5: Course DTO lifecycle, transactional enrollment (409 on conflict) & progress tracking" },
  { id: "p4", label: "Phase 6: Pagination, filtering, full-text search & ProblemDetail @RestControllerAdvice" },
  { id: "p5", label: "Phase 7: Redis cache-aside + eviction, distributed rate limiting, RabbitMQ Outbox & DLQ" },
  { id: "p6", label: "Phase 8-10: JUnit/Testcontainers suite, OpenAPI Swagger UI, Docker Compose & Observability" },
];

const OUTBOX_SNIPPET = `@Service
public class EnrollmentService {

  private final CourseRepository courseRepository;
  private final EnrollmentRepository enrollmentRepository;
  private final OutboxEventRepository outboxEventRepository;

  @Transactional
  public EnrollmentResponse enroll(Long studentId, Long courseId) {
    Course course = courseRepository
        .findByIdAndPublishedTrue(courseId)
        .orElseThrow(CourseNotFoundException::new);

    if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
      throw new DuplicateEnrollmentException();
    }

    Enrollment enrollment = enrollmentRepository.save(new Enrollment(studentId, course.getId()));
    outboxEventRepository.save(OutboxEvent.studentEnrolled(enrollment.getId(), studentId, courseId));

    return EnrollmentResponse.from(enrollment);
  }
}`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Why is a modular monolith recommended over 10 separate microservices for the initial Learning Platform Capstone?",
    options: [
      "Spring Boot cannot connect to PostgreSQL from microservices",
      "It provides clearly separated business modules inside one deployable service, demonstrating transactions, security, caching, and async messaging without premature distributed-system complexity",
      "Microservices do not support JWT authentication",
      "Docker only runs a single container",
    ],
    correctIndex: 1,
    explanation: "A modular monolith keeps strong module boundaries while avoiding unnecessary network hops, distributed transactions, and operational overhead early on.",
  },
  {
    id: 2,
    question: "Why must the backend ignore any role field sent by the client during public student registration?",
    options: [
      "Because PostgreSQL cannot store ENUM values",
      "To prevent privilege escalation where an attacker registers themselves as an ADMIN; the server must always assign the default STUDENT role",
      "Because Spring Security disables POST requests with roles",
      "To reduce JSON payload size",
    ],
    correctIndex: 1,
    explanation: "Public registration endpoints must enforce the default STUDENT role server-side so clients cannot self-provision administrative access.",
  },
  {
    id: 3,
    question: "Why is a PostgreSQL UNIQUE (student_id, course_id) constraint still required on enrollments even when existsByStudentIdAndCourseId(...) is checked first?",
    options: [
      "Spring Data JPA ignores existsBy queries",
      "Two concurrent HTTP requests can both pass the initial check before either commits; the DB constraint guarantees no duplicate enrollment is persisted",
      "Unique constraints speed up password hashing",
      "PostgreSQL requires unique constraints on every foreign key",
    ],
    correctIndex: 1,
    explanation: "Application-level existence checks are vulnerable to race conditions under concurrency; a database unique constraint enforces data integrity atomically.",
  },
  {
    id: 4,
    question: "How does the Transactional Outbox Pattern solve the dual-write problem between PostgreSQL and RabbitMQ during enrollment?",
    options: [
      "It stores enrollments inside RabbitMQ instead of PostgreSQL",
      "It saves the enrollment and the outbox_events row in the same PostgreSQL transaction, and a background publisher reliably forwards committed events to RabbitMQ",
      "It disables database transactions when RabbitMQ is enabled",
      "It retries HTTP requests from the browser",
    ],
    correctIndex: 1,
    explanation: "Because both writes share one ACID transaction, either both commit or both roll back, eliminating lost events or phantom notifications.",
  },
  {
    id: 5,
    question: "Why should the notification consumer in RabbitMQ track processed event IDs and operate idempotently?",
    options: [
      "RabbitMQ guarantees at-least-once delivery, meaning a message can be delivered more than once (e.g., if an acknowledgement is lost)",
      "RabbitMQ deletes messages before consumers read them",
      "PostgreSQL cannot generate UUIDs",
      "Idempotency disables dead-letter queues",
    ],
    correctIndex: 0,
    explanation: "At-least-once messaging requires duplicate-safe consumers so redelivered events do not send duplicate notifications.",
  },
  {
    id: 6,
    question: "Which data is a good candidate for Redis cache-aside caching, and what must happen when an admin updates a course?",
    options: [
      "Cache raw passwords and JWT secrets in Redis; never evict them",
      "Cache published course details and public listings in Redis, and explicitly evict affected course and listing cache entries on admin updates",
      "Cache every user's private progress indefinitely without TTL",
      "Use Redis as the sole database without PostgreSQL",
    ],
    correctIndex: 1,
    explanation: "Read-heavy public course metadata benefits from Redis caching, while explicit eviction and TTLs prevent stale data after admin edits.",
  },
  {
    id: 7,
    question: "Why should rate limiting for login and public endpoints be backed by Redis instead of an in-memory map inside each Spring Boot instance?",
    options: [
      "Java HashMaps cannot store integers",
      "When multiple backend instances run behind a load balancer, Redis provides shared, consistent rate-limit counters across all instances",
      "In-memory maps bypass HTTPS",
      "Redis automatically hashes BCrypt passwords",
    ],
    correctIndex: 1,
    explanation: "Distributed deployments need shared state in Redis so attackers cannot multiply their allowed request quota across instances.",
  },
  {
    id: 8,
    question: "How should the Learning Platform API prevent BOLA (Broken Object Level Authorization) on student progress and enrollment endpoints?",
    options: [
      "Use sequential integer IDs in URLs",
      "Derive the current user ID from the authenticated principal and verify resource ownership (or ADMIN authorization) before returning or modifying records",
      "Hide endpoints from Swagger UI",
      "Validate ownership only in the React frontend",
    ],
    correctIndex: 1,
    explanation: "Deriving identity from the verified token/principal and enforcing server-side ownership checks stops users from accessing another student's records.",
  },
  {
    id: 9,
    question: "What is the purpose of using Spring ProblemDetail with @RestControllerAdvice across the capstone API?",
    options: [
      "To return raw Java stack traces and SQL queries to clients",
      "To provide a consistent, standardized HTTP error response format across all endpoints without duplicating try/catch logic or leaking internals",
      "To replace PostgreSQL foreign keys",
      "To disable Jakarta Bean Validation",
    ],
    correctIndex: 1,
    explanation: "Centralized exception handling with ProblemDetail gives clients predictable error payloads while protecting internal details.",
  },
  {
    id: 10,
    question: "In the recommended 10-phase capstone roadmap, why should automated tests and OpenAPI documentation be written alongside each feature phase?",
    options: [
      "Because Maven refuses to compile without Swagger UI",
      "Building tests and API contracts per feature verifies correctness, security, and schema integrity incrementally before dependent modules are layered on top",
      "Because Flyway only runs once per project",
      "Because Docker cannot run unit tests",
    ],
    correctIndex: 1,
    explanation: "Incremental verification ensures authentication, permissions, and database constraints work reliably before subsequent modules build on them.",
  },
];

export default function BackendCapstone() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("architecture");
  const [selectedLayer, setSelectedLayer] = useState("api");
  const [checkedPhases, setCheckedPhases] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const togglePhase = (id) => {
    setCheckedPhases((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedPhases = ROADMAP_PHASES.filter((item) => checkedPhases[item.id]).length;

  const handleSelectAnswer = (qId, optionIdx) => {
    if (showResults) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setShowResults(false);
  };

  const scoreCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const activeLayer = ARCHITECTURE_LAYERS.find((l) => l.id === selectedLayer) || ARCHITECTURE_LAYERS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav courseId="backend-engineering" currentModuleId="capstone-project" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#555555]">
              Module 11 &middot; Final Capstone
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              MODULAR MONOLITH &middot; SPRING BOOT &middot; POSTGRES &middot; REDIS &middot; RABBITMQ
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 11 &mdash; Capstone: Production-Ready Learning Platform API
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Combine every skill from Modules 01&ndash;10 into one complete, tested, secured, containerized, and observable Learning Platform Backend API with JWT auth, RBAC, transactional enrollment, Redis caching, RabbitMQ outbox notifications, OpenAPI docs, and Testcontainers verification.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E5E5E5] pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <Rocket size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <>
            <BackendCapstoneSections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_11_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("architecture")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "architecture"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Architecture Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("roadmap")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "roadmap"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. 10-Phase Roadmap Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("outbox")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "outbox"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Transactional Outbox Pattern
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "architecture" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Capstone Component Responsibilities
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {ARCHITECTURE_LAYERS.map((layer) => (
                    <button
                      key={layer.id}
                      onClick={() => setSelectedLayer(layer.id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedLayer === layer.id
                          ? "border-[#111111] bg-[#F4F4F5]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">{layer.title}</div>
                      <div className="text-xs text-[#555555] mt-1">{layer.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activeLayer.title} &mdash; Key Engineering Guarantees
                  </div>
                  <ul className="space-y-2">
                    {activeLayer.responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#555555]">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "roadmap" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      Capstone Implementation Milestones
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedPhases} / {ROADMAP_PHASES.length} Milestones Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {ROADMAP_PHASES.map((item) => {
                    const checked = Boolean(checkedPhases[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => togglePhase(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-neutral-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-[#555555]"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "outbox" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <Code2 className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Atomic Enrollment + Transactional Outbox Pattern
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#555555]">
                  Persisting the enrollment record and the <code>outbox_events</code> row inside the same PostgreSQL transaction eliminates the dual-write problem before RabbitMQ delivery.
                </p>
                <div className="rounded-xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre-wrap leading-relaxed">{OUTBOX_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      Module 11 Knowledge Assessment
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Submit Assessment ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="rounded-xl border border-[#E5E5E5] p-5 space-y-3 bg-[#FAFAFA]/50">
                        <div className="font-bold text-sm sm:text-base text-[#111111]">
                          {idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle = "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (selected && optIdx !== q.correctIndex) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle = "border-[#FF6B2C] bg-[#F4F4F5] text-[#111111] font-semibold";
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectAnswer(q.id, optIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${btnStyle}`}
                              >
                                {showResults && optIdx === q.correctIndex && (
                                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                )}
                                {showResults && selected && optIdx !== q.correctIndex && (
                                  <XCircle size={16} className="text-rose-500 shrink-0" />
                                )}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                : "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"
                            }`}
                          >
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom Nav */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/backend-engineering/production-observability")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 10 &mdash; Production Backend, Deployment and Observability</span>
          </button>

          <button
            onClick={() => navigate("/learning")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <Sparkles size={16} />
            <span>Return to Curriculum Hub</span>
          </button>
        </div>
      </main>
    </div>
  );
}
