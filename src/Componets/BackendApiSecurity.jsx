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
  ShieldAlert,
  FileWarning,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendApiSecuritySections from "./BackendApiSecuritySections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_09_DATA = {
  "module": 9,
  "kicker": "Phase 4 Supplement · Module 09",
  "title": "Test authorization boundaries defensively",
  "blocks": [
    {
      "type": "p",
      "text": "A frontend can hide an administrator button, but a backend must independently enforce access control. Role-level authorization answers whether a principal can enter a privileged endpoint; object-level authorization checks permission for the specific entity. Treat unknown fields, arbitrary IDs and untrusted input as normal defensive test cases, not as trust signals."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be09-ownership.svg",
      "alt": "Ownership and DTO boundary",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Enforce owner scope on the server — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Authorized local test matrix"
    },
    {
      "type": "p",
      "text": "Use only the disposable Learning API. Send GET /api/me/enrollments as Alice after enrollment, then as Bob. The response for Bob is his own set (empty in the fresh fixture). The API never accepts a client-provided owner ID at this endpoint. The server obtains owner identity from Principal and uses it in its parameterized SQL query."
    },
    {
      "type": "table",
      "headers": [
        "Request",
        "Expected"
      ],
      "rows": [
        [
          "GET /api/me without credentials",
          "401"
        ],
        [
          "GET /api/me with Alice",
          "200"
        ],
        [
          "PUT /api/admin/courses/1 as Alice with valid CSRF",
          "403"
        ],
        [
          "PUT as admin with valid CSRF and a valid title",
          "200"
        ],
        [
          "PUT as admin with unsupported role field",
          "400"
        ],
        [
          "POST enrollment without CSRF token",
          "403"
        ]
      ]
    },
    {
      "type": "p",
      "text": "The rename request DTO accepts only title. The project configures Jackson to fail on unknown fields, rather than letting client-supplied fields mutate internal roles or ownership. SQL parameters are bound with JdbcTemplate, not assembled by string concatenation. The application denies unlisted routes by default. These controls are not an exhaustive security program."
    },
    {
      "type": "h3",
      "text": "Defensive design practice"
    },
    {
      "type": "p",
      "text": "A production application should establish tenant/owner predicates on reads and writes and review their consistency across list, export and update endpoints. A common trap is enforcing ownership in GetById but omitting the restriction in a list query. Add negative tests for cross-owner reads and writes. Keep credentials out of logs and error responses; avoid including raw request bodies in diagnostic output. Return only necessary data, and treat CORS as separate from server-side authentication and authorization."
    },
    {
      "type": "p",
      "text": "A real API may return either 403 or deliberately concealed 404 for an inaccessible object according to a consistent policy; neither status substitutes for an access check. Do not make real calls to other users' records to validate the lesson."
    },
    {
      "type": "h3",
      "text": "Interview answer"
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
  "qa": [
    {
      "label": "Check",
      "question": "What is an insecure direct object reference?",
      "answer": "A resource identifier is used without a correct ownership or permission check. Random identifiers make guessing harder, but they do not establish authorization. Use the identity from the validated security context, enforce the resource relationship server-side, and test denied requests on synthetic records."
    }
  ],
  "references": [
    {
      "label": "OWASP API Security project",
      "href": "https://owasp.org/API-Security/"
    },
    {
      "label": "Spring Security authorization",
      "href": "https://docs.spring.io/spring-security/reference/servlet/authorization/index.html"
    }
  ]
};

const OWASP_RISKS = [
  {
    id: "bola",
    title: "API1: BOLA (Broken Object Level Authorization)",
    stride: "Information Disclosure / Tampering",
    problem: "GET /api/students/102/progress returns Student 102's data to Student 101 without checking ownership.",
    fix: "Derive userId from @AuthenticationPrincipal or query findByIdAndStudentId(progressId, currentStudentId).",
  },
  {
    id: "bfla",
    title: "API5: BFLA (Broken Function Level Authorization)",
    stride: "Elevation of Privilege",
    problem: "UI hides Admin buttons, but POST /api/admin/courses has no @PreAuthorize role check on the backend.",
    fix: "Enable @EnableMethodSecurity and enforce @PreAuthorize(\"hasRole('ADMIN')\") on privileged endpoints.",
  },
  {
    id: "bopla",
    title: "API3: Mass Assignment & Data Exposure",
    stride: "Tampering / Elevation of Privilege",
    problem: "Binding @RequestBody directly to JPA @Entity User lets clients send {\"role\": \"ADMIN\"}.",
    fix: "Use explicit UpdateProfileRequest and UserResponse DTOs excluding role, passwordHash, and internal flags.",
  },
  {
    id: "sqli",
    title: "SQL Injection & Dynamic Sorting",
    stride: "Tampering / Information Disclosure",
    problem: "Concatenating user input into SQL strings or ORDER BY clauses lets attackers alter query structure.",
    fix: "Use PreparedStatement / JPA @Param for values and a strict ALLOWED_SORT_FIELDS allowlist for sorting.",
  },
];

export default function BackendApiSecurity() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("owasp");
  const [selectedRisk, setSelectedRisk] = useState(OWASP_RISKS[0]);
  const [codeMode, setCodeMode] = useState("secure");
  const [copiedHardening, setCopiedHardening] = useState(false);

  const hardeningSnippet = `// Explicit CORS Allowlist (Before Spring Security Auth)
@Bean
public CorsConfigurationSource corsConfigurationSource() {
  CorsConfiguration config = new CorsConfiguration();
  config.setAllowedOrigins(List.of("https://frontend.example.com"));
  config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
  config.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Request-Id"));
  config.setAllowCredentials(false);
  UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
  source.registerCorsConfiguration("/api/**", config);
  return source;
}

// Dynamic Sort Allowlist
private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("title", "createdAt", "level");
public Sort createSort(String sortBy, String direction) {
  if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {
    throw new IllegalArgumentException("Invalid sort field");
  }
  return Sort.by(Sort.Direction.fromString(direction), sortBy);
}`;

  const handleCopyHardening = () => {
    navigator.clipboard.writeText(hardeningSnippet);
    setCopiedHardening(true);
    setTimeout(() => setCopiedHardening(false), 2000);
  };

  const quizQuestions = [
    {
      id: 1,
      question: "1. What is the key difference between BOLA and BFLA?",
      options: [
        "BOLA accesses an unauthorized object/record; BFLA executes an unauthorized function/operation",
        "BOLA is for PostgreSQL; BFLA is for Redis",
        "They are identical",
        "BFLA only applies to GET requests",
      ],
      correct: 0,
      explanation: "BOLA fails object-level ownership checks; BFLA fails function/role-level permission checks.",
    },
    {
      id: 2,
      question: "2. Why do random UUIDs NOT solve BOLA by themselves?",
      options: [
        "UUIDs cannot be stored in PostgreSQL",
        "If an attacker obtains a valid UUID, the backend must still verify ownership and permissions",
        "UUIDs disable HTTPS",
        "UUIDs break JSON",
      ],
      correct: 1,
      explanation: "Unpredictable IDs only hinder guessing; explicit authorization checks are always required.",
    },
    {
      id: 3,
      question: "3. How should SQL values and dynamic ORDER BY columns be secured?",
      options: [
        "Delete special characters; concatenate sort columns",
        "Use parameterized queries for values and a strict allowlist for dynamic sort fields/directions",
        "Base64-encode SQL strings",
        "Use frontend regex only",
      ],
      correct: 1,
      explanation: "Parameterization protects values, while allowlists protect structural SQL elements like column names.",
    },
    {
      id: 4,
      question: "4. How do you prevent Mass Assignment in Spring Boot?",
      options: [
        "Bind @RequestBody directly to JPA @Entity",
        "Use explicit request DTOs with only client-editable fields and never bind role/status from the request",
        "Use Access-Control-Allow-Origin: *",
        "Disable Bean Validation",
      ],
      correct: 1,
      explanation: "Explicit DTOs prevent attackers from modifying internal fields like role or accountEnabled.",
    },
    {
      id: 5,
      question: "5. What is a common misconception about CORS?",
      options: [
        "CORS uses HTTP headers",
        "Thinking CORS replaces backend authentication/authorization—non-browser clients ignore CORS",
        "CORS checks scheme, host, and port",
        "OPTIONS preflight is part of CORS",
      ],
      correct: 1,
      explanation: "CORS only restricts browser JS response reading; servers must always authenticate and authorize requests.",
    },
    {
      id: 6,
      question: "6. Why is checking only filename extension and Content-Type insufficient for file uploads?",
      options: [
        "Browsers cannot send Content-Type",
        "Both are client-supplied and spoofable; inspect actual file signatures, size, malware scan, and generate UUID storage keys",
        "PostgreSQL rejects PDFs",
        "Spring Boot disables MultipartFile",
      ],
      correct: 1,
      explanation: "Validate actual file content/signatures, enforce size limits, scan for malware, and store privately with server-generated keys.",
    },
    {
      id: 7,
      question: "7. In STRIDE, what is 'Elevation of Privilege'?",
      options: [
        "Pretending to be another user",
        "Gaining permissions beyond an authorized role (e.g., submitting role: ADMIN)",
        "Flooding an endpoint",
        "Denying an action",
      ],
      correct: 1,
      explanation: "Elevation of privilege occurs when a user gains higher privileges without authorization.",
    },
    {
      id: 8,
      question: "8. If a production API key is committed to Git, what must you do first?",
      options: [
        "Delete the line in a new commit",
        "Immediately revoke the exposed key, issue a replacement, update runtime secrets, and audit usage",
        "Add to .gitignore without revoking",
        "Base64-encode it",
      ],
      correct: 1,
      explanation: "Git history preserves old commits, so any exposed secret must be immediately revoked and rotated.",
    },
    {
      id: 9,
      question: "9. Which items should NEVER be logged directly?",
      options: [
        "Request IDs and HTTP status codes",
        "Passwords, access/refresh tokens, session IDs, API keys, and full Authorization headers",
        "Timestamps and actor IDs",
        "Course IDs",
      ],
      correct: 1,
      explanation: "Never log credentials or full auth headers, and sanitize untrusted text to prevent log injection.",
    },
    {
      id: 10,
      question: "10. What is the difference between SAST and DAST?",
      options: [
        "SAST inspects source code statically (Semgrep); DAST tests a running app via HTTP (OWASP ZAP)",
        "DAST reads Java files offline",
        "They are identical",
        "SAST requires PostgreSQL",
      ],
      correct: 0,
      explanation: "SAST analyzes source code statically; DAST probes a running test server dynamically.",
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
      <ModuleNav track="backend-engineering" currentModuleId="api-security" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server size={12} className="text-[#C2410C]" />
              Backend Engineering Track &bull; Module 09
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              OWASP API TOP 10 &middot; STRIDE &middot; BOLA/BFLA &middot; HARDENING
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 09 &mdash; API Security Engineering
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Identify, prevent, and remediate backend vulnerabilities using STRIDE threat modeling, OWASP API Top 10 defenses (BOLA, BFLA, Mass Assignment, SQL Injection), strict CORS, secure file uploads, Vault/Secret Manager credential hygiene, safe logging, and SAST/DAST hardening.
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
            <BackendApiSecuritySections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_09_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("owasp")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "owasp"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. OWASP &amp; STRIDE Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("vulnfix")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "vulnfix"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Vulnerable vs Secure Code
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("hardening")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "hardening"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. CORS &amp; Sort Allowlist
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

            {activeWorkbenchTab === "owasp" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {OWASP_RISKS.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRisk(r)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedRisk.id === r.id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      <div className="text-[11px] font-mono text-[#C2410C]">{r.stride}</div>
                      <div className="text-xs font-bold mt-1">{r.title}</div>
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <ShieldAlert size={16} className="text-[#C2410C]" />
                    <span>{selectedRisk.title}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-rose-900 bg-rose-50 border border-rose-200 p-3 rounded-xl">
                    <strong>Vulnerability:</strong> {selectedRisk.problem}
                  </p>
                  <p className="text-xs sm:text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                    <strong>Remediation:</strong> {selectedRisk.fix}
                  </p>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "vulnfix" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex gap-2">
                  <button
                    onClick={() => setCodeMode("vulnerable")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      codeMode === "vulnerable" ? "bg-rose-600 text-white" : "bg-[#F4F4F5] text-[#555555]"
                    }`}
                  >
                    Vulnerable Code (BOLA + SQLi + Mass Assignment)
                  </button>
                  <button
                    onClick={() => setCodeMode("secure")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      codeMode === "secure" ? "bg-emerald-600 text-white" : "bg-[#F4F4F5] text-[#555555]"
                    }`}
                  >
                    Secure Remediation
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed">
                  {codeMode === "vulnerable"
                    ? `// VULNERABLE: No ownership check, raw SQL concat, entity binding
@GetMapping("/students/{id}/progress")
public Progress getProgress(@PathVariable Long id) {
  return progressRepository.findByStudentId(id); // BOLA!
}
String sql = "SELECT * FROM courses WHERE title = '" + title + "'"; // SQLi!
@PutMapping("/users/{id}")
public User update(@PathVariable Long id, @RequestBody User user) { ... } // Mass Assignment!`
                    : `// SECURE: Principal-scoped lookup, parameterized query, explicit DTO
@GetMapping("/me/progress")
public Progress getMyProgress(@AuthenticationPrincipal AppUserPrincipal principal) {
  return progressService.getProgress(principal.getUserId());
}
@Query("SELECT c FROM Course c WHERE c.title = :title")
List<Course> findCoursesByTitle(@Param("title") String title);
@PutMapping("/profile")
public UserResponse updateProfile(@Valid @RequestBody UpdateProfileRequest req,
                                  @AuthenticationPrincipal AppUserPrincipal principal) { ... }`}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "hardening" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Spring Security Hardening
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Strict CORS Allowlist &amp; Dynamic Sort Allowlist
                    </h2>
                  </div>

                  <button
                    onClick={handleCopyHardening}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedHardening ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedHardening ? "Copied!" : "Copy Snippet"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
                  {hardeningSnippet}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 09 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      API Security Engineering Examination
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
            onClick={() => navigate("/learning/backend-engineering/testing-quality")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 8 &mdash; Backend Testing and API Quality Engineering</span>
          </button>

          <button
            onClick={() => navigate("/learning/backend-engineering/production-observability")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 10 &mdash; Production Backend, Deployment and Observability</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
