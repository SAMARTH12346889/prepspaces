import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Server,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Copy,
  Check,
  Activity,
  ShieldCheck,
  Zap,
  Layers,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendCachingAsyncSections from "./BackendCachingAsyncSections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_07_DATA = {
  "module": 7,
  "kicker": "Phase 4 Supplement · Module 07",
  "title": "Cache public data and keep durable work in the transaction",
  "blocks": [
    {
      "type": "p",
      "text": "A cache stores a derivative, not authoritative business state. Cache-aside checks the cache, reads the database on miss and places the result in the cache. Stale data can be acceptable for a public course title but dangerous for capacity or authorization. The lab caches only title values for 30 seconds, never available seats or private enrollment rows. A synchronized single-process read/rename path prevents a stale fill from racing the explicit invalidation within this one service instance. This is not a distributed Redis protocol."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be07-cache-outbox.svg",
      "alt": "Cache invalidation and local outbox",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Separate cache and durable work — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Inspect a concrete cache workflow"
    },
    {
      "type": "p",
      "text": "As admin, GET /api/admin/cache/1. Expected title: Backend Basics. PUT /api/admin/courses/1 with {\"title\":\"New Title\"} and a valid CSRF token. The JDBC update commits under autocommit and the method removes the cached entry. GET the cache route again: expected New Title. The next ordinary course read returns the current DB record. Try explaining why a TTL without invalidation allows stale display for the TTL interval."
    },
    {
      "type": "p",
      "text": "A real multi-instance system must address concurrent stale fills, versioned keys or other coordinated invalidation, bounded cache size, cache outages, and stampedes. Never treat a successful cache write as proof that durable state changed."
    },
    {
      "type": "h3",
      "text": "From enrollment to notification"
    },
    {
      "type": "p",
      "text": "The learning API writes an outbox event in the same transaction as the enrollment. An admin-only POST /api/admin/outbox/run processes pending entries with a transaction, writes local notification receipts keyed by event ID, then marks the outbox delivered. First run after one enrollment should report delivered 1; second run should report delivered 0. The student reads their notification via /api/me/notifications. This is a real persistence pattern demonstration when Spring runs; it does **not** send emails or contact Kafka/RabbitMQ."
    },
    {
      "type": "p",
      "text": "For real external delivery, a worker might publish an outbox record then crash before acknowledging it. Redelivery is possible, so the consumer needs a unique message ID and idempotent handler. A database transaction across local receipt and delivered flag is not an atomic transaction with an external broker. Use bounded retry, observability and an explicit dead-letter/reconciliation policy; do not hide failed work."
    },
    {
      "type": "h3",
      "text": "Practice and answers"
    },
    {
      "type": "ul",
      "items": [
        "First warm the cache; rename; observe the new title. Which consistency guarantee is scoped only to this JVM? The synchronized sequence.",
        "Try processing the outbox before any enrollment. Expected delivered 0.",
        "Explain why sending an email before a transaction commits can notify a student about a failed enrollment.",
        "Name one reason to use Kafka instead of a work queue: replayable ordered event history within partitions. A queue can be more natural for one-time task distribution; brokers have distinct tradeoffs and configuration."
      ]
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
      "href": "/backend-content/lab/postman/02-learning-api.postman_collection.json",
      "label": "lab/postman/02-learning-api.postman_collection.json"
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
  "qa": [],
  "references": [
    {
      "label": "Spring Cache abstraction",
      "href": "https://docs.spring.io/spring-framework/reference/integration/cache.html"
    },
    {
      "label": "Spring transactions",
      "href": "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html"
    }
  ]
};

export default function BackendCachingAsync() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("cache");
  const [cacheMode, setCacheMode] = useState("hit");
  const [brokerTab, setBrokerTab] = useState("rabbitmq");
  const [copiedCode, setCopiedCode] = useState(false);

  const springAsyncCacheCode = `// 1. Redis Cache-Aside + Eviction
@Cacheable(cacheNames = "courses", key = "#courseId")
public CourseResponse getCourse(Long courseId) {
  return repository.findById(courseId)
      .map(CourseResponse::from)
      .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
}

@CacheEvict(cacheNames = "courses", key = "#courseId")
public void updateCourse(Long courseId, CourseRequest request) {
  // Update PostgreSQL; evict Redis key post-commit
}

// 2. RabbitMQ Idempotent Consumer
@RabbitListener(queues = "enrollment.notifications")
@Transactional
public void processNotification(EnrollmentEvent event) {
  // Insert into processed_events with unique constraint (event_id, consumer_name)
  // Send email & persist notification status
}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(springAsyncCacheCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const quizQuestions = [
    {
      id: 1,
      question: "1. What does HTTP 202 Accepted indicate when an API starts a background job?",
      options: [
        "The job is already finished",
        "The request was accepted for asynchronous processing and has not necessarily completed yet",
        "Validation failed",
        "Server is shutting down",
      ],
      correct: 1,
      explanation: "202 Accepted tells the client the job was queued/accepted and can be polled via jobId.",
    },
    {
      id: 2,
      question: "2. How do you prevent a @Scheduled task from running 5 times across 5 backend instances?",
      options: [
        "Remove @Scheduled",
        "Use distributed lock/scheduler coordination like ShedLock or Quartz",
        "Set corePoolSize=1",
        "Use FetchType.LAZY",
      ],
      correct: 1,
      explanation: "ShedLock or Quartz ensures only one instance executes a global scheduled task.",
    },
    {
      id: 3,
      question: "3. What is the key architectural difference between RabbitMQ and Apache Kafka?",
      options: [
        "RabbitMQ is a database; Kafka is a web server",
        "RabbitMQ routes messages to task queues (typically removed on ACK); Kafka is a distributed event log supporting retention and replay",
        "Kafka deletes messages immediately",
        "RabbitMQ has no exchanges",
      ],
      correct: 1,
      explanation: "RabbitMQ excels at task queues/routing; Kafka excels at durable partitioned event logs with replay.",
    },
    {
      id: 4,
      question: "4. In Cache-Aside, what happens on a cache miss?",
      options: [
        "API returns 404",
        "Application queries PostgreSQL, populates Redis with a TTL, and returns the data",
        "Redis queries PostgreSQL automatically",
        "Backend flushes Redis",
      ],
      correct: 1,
      explanation: "In Cache-Aside, the app checks Redis first, falls back to PostgreSQL on a miss, and caches the result.",
    },
    {
      id: 5,
      question: "5. Why should Write-Behind caching NOT be used casually for critical enrolments or payments?",
      options: [
        "Redis cannot store numbers",
        "Delayed persistence risks losing pending writes if the cache fails before flushing to PostgreSQL",
        "Write-Behind is slower than SQL joins",
        "It requires HTTP/1.0",
      ],
      correct: 1,
      explanation: "Write-Behind buffers writes in cache before DB persistence, risking data loss on failure.",
    },
    {
      id: 6,
      question: "6. What is a cache stampede (thundering herd)?",
      options: [
        "Redis running out of disk",
        "A hot key expires and thousands of concurrent requests miss Redis and hit PostgreSQL simultaneously",
        "Logging out twice",
        "RabbitMQ delivering once",
      ],
      correct: 1,
      explanation: "Mitigate stampedes with jittered TTLs, single-flight/coalescing, distributed locks, or stale-while-revalidate.",
    },
    {
      id: 7,
      question: "7. What is the purpose of a Dead-Letter Queue (DLQ)?",
      options: [
        "Store passwords",
        "Isolate poison or repeatedly failing messages after max retries without blocking valid messages",
        "Cache course descriptions",
        "Replace PostgreSQL backups",
      ],
      correct: 1,
      explanation: "DLQs capture unrecoverable messages after retry exhaustion for inspection and safe replay.",
    },
    {
      id: 8,
      question: "8. Why must message consumers be idempotent?",
      options: [
        "Brokers use at-least-once delivery, so crashes or retries can redeliver the same event",
        "Idempotent consumers need no DB",
        "RabbitMQ duplicates every message 10x",
        "Redis requires it",
      ],
      correct: 0,
      explanation: "Tracking processed event IDs with a unique DB constraint prevents duplicate business side effects.",
    },
    {
      id: 9,
      question: "9. What is the dual-write problem between PostgreSQL and Redis/RabbitMQ?",
      options: [
        "Writing to two SQL tables",
        "Two separate non-atomic writes where one succeeds and the other fails, causing inconsistent state",
        "Using @Cacheable and @CacheEvict",
        "Running two apps on port 8080",
      ],
      correct: 1,
      explanation: "Use post-commit invalidation, TTLs, or the Transactional Outbox Pattern to avoid dual-write inconsistency.",
    },
    {
      id: 10,
      question: "10. Why is backpressure important when 50,000 events arrive for a rate-limited email provider?",
      options: [
        "To delete 49,900 events",
        "To bound worker concurrency, prefetch, and batching so providers and workers are not overwhelmed",
        "To disable Redis",
        "To force synchronous HTTP calls",
      ],
      correct: 1,
      explanation: "Bounded concurrency and prefetch protect downstream providers from throttling and overload.",
    },
  ];

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const score = useMemo(() => {
    let s = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct) s++;
    });
    return s;
  }, [selectedAnswers]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C] selection:text-white pb-24">
      <ModuleNav track="backend-engineering" currentModuleId="caching-async-messaging" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server size={12} className="text-[#C2410C]" />
              Backend Engineering Track &bull; Module 07
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              REDIS &middot; RABBITMQ &middot; KAFKA &middot; EVENT-DRIVEN
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 07 &mdash; Caching, Asynchronous Processing and Messaging
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Scale backend responsiveness and throughput using Redis caching (Cache-Aside, TTL, invalidation), Spring <code className="font-mono">@Async</code> &amp; <code className="font-mono">@Scheduled</code> workers, RabbitMQ &amp; Kafka event-driven messaging, Retry/DLQs, and idempotent consumers.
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
              <Activity size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        {activeTab === "curriculum" ? (
          <>
            <BackendCachingAsyncSections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_07_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("cache")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "cache"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Cache-Aside Simulator
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("broker")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "broker"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. RabbitMQ vs Kafka &amp; DLQ
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("code")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "code"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Spring Cache &amp; AMQP
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Qs)
              </button>
            </div>

            {activeWorkbenchTab === "cache" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["hit", "Cache Hit (Redis)"],
                    ["miss", "Cache Miss -> PostgreSQL"],
                    ["evict", "Course Update -> Invalidate"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setCacheMode(id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                        cacheMode === id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <Zap size={16} className="text-[#C2410C]" />
                    <span>
                      {cacheMode === "hit"
                        ? "GET course:101 -> Served directly from Redis (~1-2 ms)"
                        : cacheMode === "miss"
                        ? "GET course:101 -> Miss -> Query PostgreSQL -> SET course:101 EX 300"
                        : "PUT /api/courses/101 -> Commit PostgreSQL -> Evict course:101"}
                    </span>
                  </div>
                  <pre className="p-4 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto">
                    {cacheMode === "hit"
                      ? `GET course:101\n-> HIT: {"id":101,"title":"Backend Engineering"}`
                      : cacheMode === "miss"
                      ? `GET course:101 -> (nil)\nSELECT * FROM courses WHERE id = 101;\nSET course:101 "{...}" EX 300`
                      : `UPDATE courses SET title = 'Advanced Backend' WHERE id = 101;\nCOMMIT;\nDEL course:101`}
                  </pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "broker" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["rabbitmq", "RabbitMQ Task Queue + DLQ"],
                    ["kafka", "Apache Kafka Event Stream"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setBrokerTab(id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                        brokerTab === id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <Layers size={16} className="text-[#C2410C]" />
                    <span>{brokerTab === "rabbitmq" ? "RabbitMQ Exchange -> Queue -> Retry -> DLQ" : "Kafka Topic -> Partitions -> Consumer Groups"}</span>
                  </div>
                  <pre className="p-4 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto">
                    {brokerTab === "rabbitmq"
                      ? `notification.exchange (routingKey: enrollment.confirmed)
  -> enrollment.notifications (Main Queue)
  -> Retry Queue (10s / 30s / 2m backoff)
  -> enrollment.notifications.dlq (Dead-Letter Queue after max retries)`
                      : `Topic: student-events (3 Partitions)
  -> Consumer Group: notification-service
  -> Consumer Group: analytics-service (independent offset + replay)`}
                  </pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "code" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Spring Boot Implementation
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Redis Cache-Aside &amp; Spring AMQP Consumer
                    </h2>
                  </div>

                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedCode ? "Copied!" : "Copy Snippet"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
                  {springAsyncCacheCode}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 07 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Caching, Async &amp; Messaging Examination
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    {showResults && (
                      <div className="px-4 py-1.5 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-bold font-mono">
                        Score: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
                      </div>
                    )}
                    <button
                      onClick={() => setShowResults(!showResults)}
                      className="px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#111111] text-xs font-semibold cursor-pointer transition-all"
                    >
                      {showResults ? "Hide Explanations" : "Check Answers"}
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q) => {
                    const selected = selectedAnswers[q.id];
                    const isCorrect = selected === q.correct;

                    return (
                      <div key={q.id} className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/40 space-y-3">
                        <div className="font-bold text-[#111111] text-sm">{q.question}</div>
                        <div className="space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isChosen = selected === oIdx;
                            let btnStyle = "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]";

                            if (showResults) {
                              if (oIdx === q.correct) {
                                btnStyle = "border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (isChosen && !isCorrect) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (isChosen) {
                              btnStyle = "border-[#FF6B2C] bg-[#F4F4F5] text-[#111111] font-semibold";
                            }

                            return (
                              <button
                                key={oIdx}
                                onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div className={`p-3 rounded-xl text-xs ${isCorrect ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"}`}>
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
            onClick={() => navigate("/learning/backend-engineering/validation-reliability")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 6 &mdash; API Validation, Error Handling and Reliability</span>
          </button>

          <button
            onClick={() => navigate("/learning/backend-engineering/testing-quality")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 8 &mdash; Backend Testing and API Quality Engineering</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
