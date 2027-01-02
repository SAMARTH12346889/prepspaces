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
  Layers,
  Gauge,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendTestingQualitySections from "./BackendTestingQualitySections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_08_DATA = {
  "module": 8,
  "kicker": "Phase 4 Supplement · Module 08",
  "title": "Test observable behavior, not only successful response codes",
  "blocks": [
    {
      "type": "p",
      "text": "A unit test verifies isolated behavior; a web integration test exercises request mapping, validation and filter chains; a database integration test verifies actual transaction behavior and constraints; an end-to-end test sends HTTP through a running process. Mocking the repository cannot prove SQL rollback. Running one happy path cannot establish multi-user correctness."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be08-tests.svg",
      "alt": "Test layers and required assertions",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Test different failure boundaries — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Execute the supplied suites"
    },
    {
      "type": "p",
      "text": "Run `mvn test` independently in the two projects. Project A's four MockMvc tests assert a seed response, 404, 201 with Location, and validation failure. Project B's fifteen tests cover public/authorized access, invalid credentials context, role restriction, missing CSRF, invalid key, replay conflict, owner isolation, capacity, rollback, competing last-seat requests, outbox deduplication, cache invalidation, rejected unknown field and health. The suites use the real Spring container and H2 database where applicable; they are not PostgreSQL Testcontainers tests."
    },
    {
      "type": "p",
      "text": "For the real HTTP check, start both fresh servers in separate terminals, then run `python spring_smoke.py` from the lab directory. The runner uses a cookie jar, Basic fixture credentials and CSRF tokens, and checks status, replay, cache invalidation and notification count. Run against only the declared loopback ports. It prints redacted request records without Authorization or CSRF token values. Restart the second process before re-running because enrollment and idempotency state are retained during that process lifetime."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be-spring-tests.svg",
      "alt": "Actual test result summary",
      "width": 1200,
      "height": 600,
      "badge": "Observed Local Evidence Rendering (Not a GUI Screenshot)",
      "caption": "Executed tests and HTTP acceptance — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "p",
      "text": "Both Postman collections were additionally run through Newman: all 29 assertions passed across 21 requests."
    },
    {
      "type": "h3",
      "text": "Read the failing-transaction test"
    },
    {
      "type": "p",
      "text": "The test pre-creates a conflicting outbox event, attempts an enrollment, and expects a data-integrity exception. It then asserts the seat count is unchanged and no enrollment/idempotency row persisted. This deliberately induces failure after an earlier write. A test that only checks the error would miss a partially committed transaction."
    },
    {
      "type": "p",
      "text": "The concurrent last-seat test invokes service operations for two students on separate worker threads, waits for both results, and expects exactly one successful reservation. It demonstrates this fixture, not general proof of every isolation or scheduling combination."
    },
    {
      "type": "h3",
      "text": "Assignment"
    },
    {
      "type": "p",
      "text": "Add tests for:"
    },
    {
      "type": "ul",
      "items": [
        "A duplicate enrollment with a new key must return 409 and leave seat count unchanged.",
        "A successful admin rename preserves the course ID.",
        "A course not present produces no outbox event."
      ]
    },
    {
      "type": "p",
      "text": "For each test write Arrange / Act / Assert and describe which layer it verifies. An assertion that only checks 2xx is inadequate."
    },
    {
      "type": "p",
      "text": "For production PostgreSQL, run migrations and actual engine integration tests, potentially with Testcontainers when a local Docker runtime is available. Never run performance or failure injection against production without approval. No paid CI or cloud runner is needed to execute these local tests."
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
      "href": "/backend-content/qa/sql-tests.txt",
      "label": "qa/sql-tests.txt"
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
      "label": "Spring Boot testing",
      "href": "https://docs.spring.io/spring-boot/3.5/reference/testing/spring-boot-applications.html"
    }
  ]
};

const TEST_SLICES = [
  {
    id: "unit",
    name: "Unit Tests (JUnit 5 + Mockito)",
    speed: "Milliseconds",
    scope: "Isolated service/domain methods; mocks repositories & external clients.",
    annotation: "@ExtendWith(MockitoExtension.class)",
  },
  {
    id: "mvc",
    name: "Controller / API Tests (MockMvc)",
    speed: "Fast (~1s)",
    scope: "HTTP routing, JSON serialization, @Valid, status codes, @RestControllerAdvice, security.",
    annotation: "@WebMvcTest(CourseController.class)",
  },
  {
    id: "jpa",
    name: "PostgreSQL Integration (Testcontainers)",
    speed: "Seconds",
    scope: "Real PostgreSQL SQL, entity mappings, foreign keys, unique constraints, transactions.",
    annotation: "@Testcontainers + @DataJpaTest",
  },
  {
    id: "load",
    name: "Load & Performance (k6)",
    speed: "Minutes",
    scope: "p50/p95/p99 latency, throughput, error rate, DB pool & CPU saturation.",
    annotation: "k6 run course-load-test.js",
  },
];

export default function BackendTestingQuality() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("pyramid");
  const [selectedSlice, setSelectedSlice] = useState(TEST_SLICES[0]);
  const [doubleType, setDoubleType] = useState("stub");
  const [copiedTest, setCopiedTest] = useState(false);

  const testcontainersCode = `@Testcontainers
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class CourseRepositoryTest {

  @Container
  static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
      .withDatabaseName("course_test")
      .withUsername("test")
      .withPassword("test");

  @DynamicPropertySource
  static void configureProperties(DynamicPropertyRegistry registry) {
    registry.add("spring.datasource.url", postgres::getJdbcUrl);
    registry.add("spring.datasource.username", postgres::getUsername);
    registry.add("spring.datasource.password", postgres::getPassword);
  }

  @Autowired
  private CourseRepository courseRepository;

  @Test
  void shouldSaveAndRetrieveCourse() {
    Course course = new Course();
    course.setTitle("Backend Engineering");
    Course saved = courseRepository.save(course);
    assertNotNull(saved.getId());
  }
}`;

  const handleCopyTest = () => {
    navigator.clipboard.writeText(testcontainersCode);
    setCopiedTest(true);
    setTimeout(() => setCopiedTest(false), 2000);
  };

  const quizQuestions = [
    {
      id: 1,
      question: "1. What do the three stages of Arrange-Act-Assert (AAA) represent?",
      options: [
        "Authenticate, Authorize, Audit",
        "Arrange (setup), Act (execute method), Assert (verify outcome)",
        "Add, Alter, Archive",
        "API, Application, Architecture",
      ],
      correct: 1,
      explanation: "AAA cleanly separates test setup, execution, and assertions.",
    },
    {
      id: 2,
      question: "2. Which Spring Boot annotation tests Spring MVC controllers with MockMvc without loading the full context?",
      options: ["@DataJpaTest", "@WebMvcTest", "@JsonTest", "@Testcontainers"],
      correct: 1,
      explanation: "@WebMvcTest slices to the Spring MVC web layer.",
    },
    {
      id: 3,
      question: "3. Why is Testcontainers PostgreSQL preferred over relying exclusively on H2?",
      options: [
        "H2 cannot run in Java 21",
        "H2 differs from PostgreSQL in SQL dialects, constraints, and locking, which can hide production bugs",
        "Testcontainers needs no Docker",
        "PostgreSQL is slower to write SQL for",
      ],
      correct: 1,
      explanation: "Testing against real PostgreSQL catches dialect, constraint, and transaction issues.",
    },
    {
      id: 4,
      question: "4. What is the difference between a Stub and a Mock?",
      options: [
        "A Stub returns predefined values; a Mock also verifies method interactions (verify(...))",
        "A Stub connects to PostgreSQL",
        "They are identical",
        "Mocks cannot throw exceptions",
      ],
      correct: 0,
      explanation: "Stubs return canned data; Mocks also assert interactions.",
    },
    {
      id: 5,
      question: "5. What does consumer-driven contract testing (e.g., Pact) verify?",
      options: [
        "CPU stays under 50%",
        "The backend provider satisfies the exact request/response interactions expected by consumers",
        "Passwords use BCrypt",
        "100% line coverage",
      ],
      correct: 1,
      explanation: "Contract testing catches breaking API changes before deployment.",
    },
    {
      id: 6,
      question: "6. Why is @WithMockUser alone insufficient to prove JWT authentication works?",
      options: [
        "It only works with H2",
        "It simulates an already-authenticated SecurityContext and skips real JWT parsing, signature, and expiry checks",
        "It disables MockMvc",
        "Spring Security ignores it",
      ],
      correct: 1,
      explanation: "Dedicated JWT tests must verify real token signing, parsing, and expiration.",
    },
    {
      id: 7,
      question: "7. Why monitor p95 and p99 percentiles instead of only average response time?",
      options: [
        "Averages cannot be computed in Java",
        "Averages hide tail latency experienced by slower outlier requests",
        "p99 measures CPU temperature",
        "p50 is always higher than p99",
      ],
      correct: 1,
      explanation: "Percentiles expose tail latency issues that averages mask.",
    },
    {
      id: 8,
      question: "8. What is the difference between Spike Testing and Soak Testing?",
      options: [
        "Spike tests sudden traffic bursts; Soak runs sustained load for hours to find memory/connection leaks",
        "Spike tests SQL; Soak tests CSS",
        "They are identical",
        "Soak runs for 1 second",
      ],
      correct: 0,
      explanation: "Spike tests sudden surges; Soak uncovers gradual resource leaks.",
    },
    {
      id: 9,
      question: "9. Why does 100% JaCoCo line coverage NOT guarantee bug-free software?",
      options: [
        "JaCoCo only scans HTML",
        "Coverage measures execution, not whether assertions verify business rules and boundaries",
        "Line coverage ignores controllers",
        "JaCoCo requires k6",
      ],
      correct: 1,
      explanation: "High coverage without strong assertions (or mutation testing) can still miss bugs.",
    },
    {
      id: 10,
      question: "10. What does the Testing Pyramid recommend?",
      options: [
        "Only write E2E browser tests",
        "Many fast unit tests, substantial integration/API tests, and fewer E2E workflow tests",
        "No unit tests if you have k6",
        "Mock every repository in integration tests",
      ],
      correct: 1,
      explanation: "The testing pyramid balances fast unit feedback with realistic integration and targeted E2E tests.",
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
      <ModuleNav track="backend-engineering" currentModuleId="testing-quality" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server size={12} className="text-[#C2410C]" />
              Backend Engineering Track &bull; Module 08
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              JUNIT 5 &middot; MOCKITO &middot; TESTCONTAINERS &middot; PACT &middot; K6 &middot; JACOCO
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 08 &mdash; Backend Testing and API Quality Engineering
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Prove backend correctness, security, and scalability with automated JUnit 5 unit tests, Mockito test doubles, MockMvc API tests, Testcontainers PostgreSQL integration tests, Pact contract testing, k6 load testing, and JaCoCo coverage.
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
            <BackendTestingQualitySections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_08_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("pyramid")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "pyramid"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Testing Pyramid &amp; Slices
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("doubles")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "doubles"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Test Doubles &amp; Percentiles
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("testcontainers")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "testcontainers"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Testcontainers PostgreSQL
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

            {activeWorkbenchTab === "pyramid" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {TEST_SLICES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedSlice(s)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedSlice.id === s.id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      <div className="text-[11px] font-mono text-[#C2410C]">{s.speed}</div>
                      <div className="text-sm font-bold mt-1">{s.name}</div>
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <Layers size={16} className="text-[#C2410C]" />
                    <span>{selectedSlice.name}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#555555]">{selectedSlice.scope}</p>
                  <div className="p-3 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs">
                    {selectedSlice.annotation}
                  </div>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "doubles" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["stub", "Stub (Predefined Return)"],
                    ["mock", "Mock (Interaction Verify)"],
                    ["percentiles", "p50 / p95 / p99 Latency"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setDoubleType(id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                        doubleType === id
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
                    <Gauge size={16} className="text-[#C2410C]" />
                    <span>
                      {doubleType === "stub"
                        ? "Stub supplies canned test data"
                        : doubleType === "mock"
                        ? "Mock verifies expected calls (or never called)"
                        : "Tail Percentiles Expose Slow Outliers"}
                    </span>
                  </div>
                  <pre className="p-4 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto">
                    {doubleType === "stub"
                      ? `when(courseRepository.findById(10L)).thenReturn(Optional.of(course));`
                      : doubleType === "mock"
                      ? `assertThrows(DuplicateEnrollmentException.class, () -> service.enroll(7L, 10L));\nverify(enrollmentRepository, never()).save(any());`
                      : `p50 = 100 ms | p90 = 250 ms | p95 = 400 ms | p99 = 1,200 ms\n// k6 threshold: http_req_duration: ['p(95)<500']`}
                  </pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "testcontainers" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Real Database Integration
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Testcontainers + @DataJpaTest (PostgreSQL 16)
                    </h2>
                  </div>

                  <button
                    onClick={handleCopyTest}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedTest ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedTest ? "Copied!" : "Copy Test Class"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
                  {testcontainersCode}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 08 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Backend Testing &amp; Quality Engineering Examination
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
            onClick={() => navigate("/learning/backend-engineering/caching-async-messaging")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 7 &mdash; Caching, Asynchronous Processing and Messaging</span>
          </button>

          <button
            onClick={() => navigate("/learning/backend-engineering/api-security")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 9 &mdash; API Security Engineering</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
