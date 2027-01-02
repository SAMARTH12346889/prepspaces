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
  CheckSquare,
  Square,
  Rocket,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendProductionObservabilitySections from "./BackendProductionObservabilitySections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_10_DATA = {
  "module": 10,
  "kicker": "Phase 4 Supplement · Module 10",
  "title": "Read health, correlated logs and incident evidence",
  "blocks": [
    {
      "type": "p",
      "text": "A production backend is judged by the outcomes of real requests, not simply by a running process. A liveness probe asks whether the process is capable of continuing; a readiness check asks whether it should receive traffic. A dependency outage should not automatically force every instance to restart; design probes with their operational semantics. A general health endpoint is not a complete readiness/liveness design."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be10-observability.svg",
      "alt": "Request correlation and incident triage",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Connect request evidence to action — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Running application evidence"
    },
    {
      "type": "p",
      "text": "Start the learning API and request `curl -i http://127.0.0.1:8082/actuator/health`. Expected body includes status UP; detailed health data and other actuator endpoints are not exposed by this profile. Request a course and inspect X-Request-Id in the response and the corresponding log record. The filter generates an ID and logs method, status and elapsed milliseconds; it intentionally omits account names, raw query strings, paths, credentials and request bodies. Requests rejected before the filter by Spring Security may not have that same identifier; production systems should place tracing consistently and log appropriate redacted security events. This sample is not distributed OpenTelemetry."
    },
    {
      "type": "h3",
      "text": "Worked incident exercise"
    },
    {
      "type": "p",
      "text": "Suppose an endpoint receives 10,000 requests over a chosen interval; 9,930 are successful by its service-level definition. The success ratio is 99.3%, and the error ratio is 0.7%. If the objective for that measurement window is 99.9%, the allowed error count is 10 and 70 observed errors consume seven times that allowance. Confirm definitions and measurement window before comparing. Do not average p95 latency values from different instances; aggregate comparable histogram observations first."
    },
    {
      "type": "p",
      "text": "For a hypothetical increase in enrollment 409 responses, inspect whether capacity or duplicate intent explains the result before treating all 409s as infrastructure failures. Correlate error rate with latency, connection-pool exhaustion, transaction locks and deployment changes; distinguish evidence from hypotheses."
    },
    {
      "type": "h3",
      "text": "Release checklist"
    },
    {
      "type": "ul",
      "items": [
        "Build reproducibly; run tests and smoke requests against a fresh fixture.",
        "Use environment-separated credentials and database migrations. A compatible expand-contract migration must allow old and new versions to coexist during rollout.",
        "Shut down gracefully and avoid accepting new work after removal from readiness.",
        "Record a rollback target and check data compatibility before rolling back.",
        "Do not deploy these local labs into PrepSpaces: they use synthetic credentials and in-memory storage."
      ]
    },
    {
      "type": "p",
      "text": "**Exercise:** Explain why CPU at 30% and slow requests can coexist. A system could be waiting on database locks, remote I/O, a connection pool or queue rather than using CPU. Inspect evidence rather than scaling blindly."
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
      "href": "/backend-content/qa/spring-http-results.jsonl",
      "label": "qa/spring-http-results.jsonl"
    },
    {
      "href": "/backend-content/qa/spring-test-results.json",
      "label": "qa/spring-test-results.json"
    },
    {
      "href": "/backend-content/qa/request-log-evidence.txt",
      "label": "qa/request-log-evidence.txt"
    }
  ],
  "downloadNote": "Extract backend-learner-lab.zip locally to run the Spring Boot 3.5.16 / Java 21 projects, Postman v2.1 collections, and independent SQLite/Python scripts on loopback (127.0.0.1) only — never point lab scripts at PrepSpaces staging or production. These companion fixtures use H2 in-memory JDBC, fixed local demo accounts with Basic auth + CSRF, local title cache, and a local outbox table (not JWT, PostgreSQL, Redis, Kafka/RabbitMQ, or external email).",
  "qa": [],
  "references": [
    {
      "label": "Spring Boot Actuator endpoints",
      "href": "https://docs.spring.io/spring-boot/3.5/reference/actuator/endpoints.html"
    },
    {
      "label": "OpenTelemetry concepts",
      "href": "https://opentelemetry.io/docs/concepts/"
    }
  ]
};

const DEPLOY_STRATEGIES = [
  {
    id: "rolling",
    name: "Rolling Deployment",
    benefit: "Gradual zero-downtime replacement of instances",
    watchout: "Old and new app versions run simultaneously; DB schemas must remain backward-compatible (Expand-and-Contract).",
  },
  {
    id: "blue-green",
    name: "Blue-Green Deployment",
    benefit: "Test Green environment fully, then switch traffic; fast rollback to Blue",
    watchout: "Requires duplicate environment capacity and compatible shared database changes.",
  },
  {
    id: "canary",
    name: "Canary Deployment",
    benefit: "Route 5% traffic to new version first, monitor error rate & p95 latency before 100% rollout",
    watchout: "Needs traffic-splitting routing and strong real-time metrics/alerts.",
  },
];

const READINESS_CHECKLIST = [
  "Separate dev/staging/prod config & injected secrets",
  "Multi-stage non-root Dockerfile & versioned image",
  "Flyway migrations validated (ddl-auto: validate) + tested DB backups",
  "Actuator startup/liveness/readiness probes + graceful shutdown",
  "Structured JSON logging (no secrets) + Prometheus/Grafana + OpenTelemetry",
  "Tested rollback procedure, incident playbooks & alert ownership",
];

export default function BackendProductionObservability() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("deploy");
  const [selectedDeploy, setSelectedDeploy] = useState(DEPLOY_STRATEGIES[0]);
  const [checkedItems, setCheckedItems] = useState({});
  const [copiedDocker, setCopiedDocker] = useState(false);

  const dockerAndProdSnippet = `# Multi-stage Non-Root Dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN groupadd --system appgroup && useradd --system --gid appgroup --no-create-home appuser
COPY --from=build --chown=appuser:appgroup /app/target/course-management-api.jar app.jar
USER appuser
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`;

  const handleCopyDocker = () => {
    navigator.clipboard.writeText(dockerAndProdSnippet);
    setCopiedDocker(true);
    setTimeout(() => setCopiedDocker(false), 2000);
  };

  const toggleChecklist = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedChecklistCount = Object.values(checkedItems).filter(Boolean).length;

  const quizQuestions = [
    {
      id: 1,
      question: "1. Why should the exact same image digest verified in staging be promoted to production?",
      options: [
        "Docker images cannot be rebuilt",
        "It eliminates differences between what was tested in staging and what runs in production",
        "Maven skips tests in staging",
        "PostgreSQL requires identical timestamps",
      ],
      correct: 1,
      explanation: "Artifact promotion ensures the exact tested binary/image is deployed to production.",
    },
    {
      id: 2,
      question: "2. What are the two key benefits of a multi-stage Docker build with USER appuser?",
      options: [
        "Enables root SSH",
        "Removes build tools (Maven/JDK) from the runtime image and enforces non-root least privilege",
        "Replaces Flyway",
        "Scales PostgreSQL automatically",
      ],
      correct: 1,
      explanation: "Multi-stage builds shrink images and non-root USER limits container compromise impact.",
    },
    {
      id: 3,
      question: "3. Why should a Kubernetes liveness probe NOT fail just because PostgreSQL blips?",
      options: [
        "Liveness cannot use HTTP",
        "Failing liveness restarts every backend pod continuously, worsening recovery; dependency checks belong in readiness",
        "Readiness restarts pods",
        "Actuator disables liveness",
      ],
      correct: 1,
      explanation: "Liveness checks process health; readiness stops routing traffic when dependencies are unready.",
    },
    {
      id: 4,
      question: "4. What does server.shutdown: graceful do in Spring Boot?",
      options: [
        "Kills all threads immediately",
        "Stops accepting new requests and lets in-flight requests finish within the shutdown timeout",
        "Deletes H2 tables",
        "Disables Actuator",
      ],
      correct: 1,
      explanation: "Graceful shutdown protects active HTTP requests and DB transactions during rollouts.",
    },
    {
      id: 5,
      question: "5. Why must applied Flyway migrations NEVER be edited in shared environments?",
      options: [
        "SQL files are read-only",
        "Flyway validates checksums in its schema history table; edits cause checksum mismatches",
        "Hibernate ignores V1",
        "Docker caches SQL",
      ],
      correct: 1,
      explanation: "Always author a new versioned migration script for subsequent schema changes.",
    },
    {
      id: 6,
      question: "6. How does Expand-and-Contract enable zero-downtime column renames?",
      options: [
        "Drop the old column immediately",
        "Add new column alongside old (Expand), migrate/sync data, deploy compatible code, then drop old column later (Contract)",
        "Use ddl-auto=create-drop",
        "Pause traffic for 2 hours",
      ],
      correct: 1,
      explanation: "Old and new app instances coexist safely during rolling updates when both columns exist during transition.",
    },
    {
      id: 7,
      question: "7. If 6 Spring Boot instances each have HikariCP maximum-pool-size=20 against a DB with 80 max connections, what happens?",
      options: [
        "PostgreSQL doubles RAM",
        "6 x 20 = 120 potential connections exceed the 80-connection DB budget, causing connection exhaustion",
        "HikariCP disables SQL",
        "Latency drops to 0 ms",
      ],
      correct: 1,
      explanation: "Size connection pools across all instances to fit within PostgreSQL's connection budget.",
    },
    {
      id: 8,
      question: "8. How do Logs, Metrics, and Traces complement each other?",
      options: [
        "They store identical JSON",
        "Logs record discrete events, Metrics track numerical trends/rates, and Traces show end-to-end request spans across services",
        "Traces replace backups",
        "Metrics only measure disk",
      ],
      correct: 1,
      explanation: "Metrics alert on trends, traces isolate slow spans, and logs reveal error details.",
    },
    {
      id: 9,
      question: "9. What is the difference between RPO and RTO?",
      options: [
        "RPO is acceptable data loss in time (e.g. 15m); RTO is target time to restore service (e.g. 1h)",
        "RPO is CPU; RTO is heap",
        "They are identical",
        "RTO measures p99 latency",
      ],
      correct: 0,
      explanation: "RPO bounds tolerable data loss; RTO bounds tolerable recovery duration.",
    },
    {
      id: 10,
      question: "10. During DB connection pool exhaustion (20/20), why NOT blindly increase maximum-pool-size?",
      options: [
        "HikariCP ignores config",
        "It can exceed PostgreSQL's connection capacity and worsen contention without fixing root causes like slow queries or long transactions",
        "Prometheus blocks pools > 20",
        "Docker limits pools to 5",
      ],
      correct: 1,
      explanation: "Investigate root cause (slow queries, external calls inside @Transactional, leaks) instead of oversizing pools.",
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
      <ModuleNav track="backend-engineering" currentModuleId="production-observability" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server size={12} className="text-[#C2410C]" />
              Backend Engineering Track &bull; Module 10
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              DOCKER &middot; FLYWAY &middot; ACTUATOR &middot; PROMETHEUS &middot; OPENTELEMETRY
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 10 &mdash; Production Backend, Deployment and Observability
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Operate backends as production services: environment isolation, multi-stage non-root Docker images, Flyway expand-and-contract migrations, Kubernetes probes &amp; graceful shutdown, structured JSON logging, Prometheus/Grafana metrics, OpenTelemetry tracing, and incident response.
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
            <BackendProductionObservabilitySections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_10_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("deploy")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "deploy"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Deployment Strategies
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("checklist")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "checklist"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Production Readiness Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("docker")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "docker"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Multi-Stage Non-Root Dockerfile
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

            {activeWorkbenchTab === "deploy" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {DEPLOY_STRATEGIES.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDeploy(d)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedDeploy.id === d.id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      <div className="text-sm font-bold">{d.name}</div>
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <Rocket size={16} className="text-[#C2410C]" />
                    <span>{selectedDeploy.name}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                    <strong>Benefit:</strong> {selectedDeploy.benefit}
                  </p>
                  <p className="text-xs sm:text-sm text-amber-900 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                    <strong>Watch-out:</strong> {selectedDeploy.watchout}
                  </p>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "checklist" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Production Readiness Gate ({completedChecklistCount} / {READINESS_CHECKLIST.length})
                  </h2>
                </div>
                <div className="space-y-2">
                  {READINESS_CHECKLIST.map((item, idx) => (
                    <button
                      key={item}
                      onClick={() => toggleChecklist(idx)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-left text-xs sm:text-sm cursor-pointer"
                    >
                      {checkedItems[idx] ? (
                        <CheckSquare size={18} className="text-emerald-600 shrink-0" />
                      ) : (
                        <Square size={18} className="text-neutral-400 shrink-0" />
                      )}
                      <span className={checkedItems[idx] ? "line-through text-[#6B6B6B]" : "text-[#111111] font-medium"}>
                        {item}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "docker" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Hardened Container Build
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Multi-Stage Non-Root Spring Boot Dockerfile
                    </h2>
                  </div>

                  <button
                    onClick={handleCopyDocker}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedDocker ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedDocker ? "Copied!" : "Copy Dockerfile"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
                  {dockerAndProdSnippet}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 10 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Production Backend &amp; Observability Examination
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
            onClick={() => navigate("/learning/backend-engineering/api-security")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 9 &mdash; API Security Engineering</span>
          </button>

          <button
            onClick={() => navigate("/learning/backend-engineering/capstone-project")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 11 &mdash; Capstone Project</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
