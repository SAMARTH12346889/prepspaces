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
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendHttpApiDesignSections from "./BackendHttpApiDesignSections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_02_DATA = {
  "module": 2,
  "kicker": "Phase 4 Supplement · Module 02",
  "title": "Execute and inspect an HTTP contract",
  "blocks": [
    {
      "type": "p",
      "text": "An API contract defines more than endpoint names: methods, request fields, media types, statuses, response schemas and retry behavior are observable commitments. A GET should not initiate an intended state mutation; a POST may create or perform an action. PUT represents replacement of a resource or a defined representation; PATCH describes a partial update. Idempotence is about intended effect, not identical status codes. Retrying DELETE may return 404 after an initial success without violating its idempotent semantics."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be02-http.svg",
      "alt": "HTTP response decision map",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Inspect the request and response contract — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Import and run the Postman collection"
    },
    {
      "type": "p",
      "text": "Start the `foundations-api` Spring project on 127.0.0.1:8081. Open Postman, choose Import, select `postman/01-foundations.postman_collection.json`. The four requests already include method, URL, JSON body, and status assertions. No paid workspace or cloud runner is required for the lesson; the equivalent curl and Python reference work without Postman. Do not change the target to PrepSpaces production."
    },
    {
      "type": "table",
      "headers": [
        "Operation",
        "Expected status",
        "Inspect"
      ],
      "rows": [
        [
          "GET /api/courses/1",
          "200",
          "JSON id and title"
        ],
        [
          "POST /api/courses with title Practice",
          "201",
          "Location header and created record"
        ],
        [
          "POST with blank title",
          "400",
          "Error response"
        ],
        [
          "GET /api/courses/999",
          "404",
          "No such course"
        ]
      ]
    },
    {
      "type": "code",
      "lang": "bash",
      "text": "curl -i -H 'Content-Type: application/json' \\\n  -d '{\"title\":\"Practice\"}' http://127.0.0.1:8081/api/courses"
    },
    {
      "type": "p",
      "text": "The first creation on a fresh process has ID 3; after further creations the ID increases. The recorded Python reference response shows 201 and Location /api/courses/3, but the independent Spring implementation must be tested separately. The evidence diagram is not a screenshot of Postman."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be-http-evidence.svg",
      "alt": "Observed 201, 400, 404 and 200 HTTP evidence",
      "width": 1200,
      "height": 670,
      "badge": "Observed Local Evidence Rendering (Not a GUI Screenshot)",
      "caption": "Actual local HTTP request and response evidence — Compact rendering of actual local model/test output; source files and full JSON in QA folder; not a UI screenshot."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be-spring-http.svg",
      "alt": "Actual Spring enrollment/replay HTTP capture",
      "width": 1200,
      "height": 650,
      "badge": "Observed Local Evidence Rendering (Not a GUI Screenshot)",
      "caption": "Observed Spring Boot enrollment and replay — Compact rendering of actual local model/test output; source files and full JSON in QA folder; not a UI screenshot."
    },
    {
      "type": "p",
      "text": "The second project provides separately executed Spring HTTP evidence; its full redacted response sequence is linked in the lab."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be-postman-results.svg",
      "alt": "Actual Postman collection runner test results",
      "width": 1200,
      "height": 600,
      "badge": "Observed Local Evidence Rendering (Not a GUI Screenshot)",
      "caption": "Postman collections: observed runner results — Compact rendering of actual local model/test output; source files and full JSON in QA folder; not a UI screenshot."
    },
    {
      "type": "p",
      "text": "The supplied collections were executed through Newman against the packaged local Spring applications: 21 requests, 29 assertions, zero failures. The GUI itself was not used; the runner verifies collection behavior."
    },
    {
      "type": "h3",
      "text": "Contracts and pagination"
    },
    {
      "type": "p",
      "text": "For a production collection, specify a stable order, maximum page size, allowed filters and the shape of the next cursor. A cursor can encode the last observed (created_at,id) pair; when sorting by timestamp only, ties could skip or repeat records. Offset pagination is simple but changes to earlier rows can shift results. A version change must preserve established clients or introduce a documented migration."
    },
    {
      "type": "h3",
      "text": "Practice and answer"
    },
    {
      "type": "p",
      "text": "Change the request body to an unknown field and no title. The Spring project rejects the unsupported property or invalid body with 400. A missing ID is not 400: the URI was valid but the resource was absent. A 401 indicates missing or invalid authentication; a 403 indicates a forbidden operation, including CSRF policy failures. A 409 is appropriate for an application-defined state conflict."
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
      "href": "/backend-content/lab/postman/01-foundations.postman_collection.json",
      "label": "lab/postman/01-foundations.postman_collection.json"
    },
    {
      "href": "/backend-content/qa/http-reference.json",
      "label": "qa/http-reference.json"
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
      "label": "Postman collections",
      "href": "https://learning.postman.com/docs/getting-started/basics/postman-elements"
    },
    {
      "label": "RFC 9110",
      "href": "https://www.rfc-editor.org/rfc/rfc9110.html"
    }
  ]
};

const METHOD_SCENARIOS = [
  {
    method: "GET",
    endpoint: "/api/v1/courses?status=published&page=1&pageSize=20",
    safe: "Yes",
    idempotent: "Yes",
    status: "200 OK",
    requestBody: "// No request body for GET",
    responseBody: `{
  "success": true,
  "data": [{ "id": "course-101", "title": "Backend Engineering", "status": "published" }],
  "meta": { "page": 1, "pageSize": 20, "totalItems": 1, "totalPages": 1 }
}`,
  },
  {
    method: "POST",
    endpoint: "/api/v1/me/enrollments",
    safe: "No",
    idempotent: "With Idempotency-Key",
    status: "201 Created / 409 Conflict",
    requestBody: `Headers: Idempotency-Key: enroll-attempt-101
{
  "courseId": "course-101"
}`,
    responseBody: `{
  "success": true,
  "data": { "id": "enrollment-501", "courseId": "course-101", "status": "active" }
}`,
  },
  {
    method: "PUT",
    endpoint: "/api/v1/courses/course-101",
    safe: "No",
    idempotent: "Yes",
    status: "200 OK",
    requestBody: `{
  "title": "Advanced Backend Engineering",
  "description": "Complete backend program",
  "status": "published"
}`,
    responseBody: `{
  "success": true,
  "data": { "id": "course-101", "title": "Advanced Backend Engineering", "status": "published" }
}`,
  },
  {
    method: "PATCH",
    endpoint: "/api/v1/courses/course-101",
    safe: "No",
    idempotent: "Depends on operation",
    status: "200 OK",
    requestBody: `Content-Type: application/merge-patch+json
{
  "status": "published"
}`,
    responseBody: `{
  "success": true,
  "data": { "id": "course-101", "title": "Backend Engineering", "status": "published" }
}`,
  },
  {
    method: "DELETE",
    endpoint: "/api/v1/courses/course-101",
    safe: "No",
    idempotent: "Yes",
    status: "204 No Content",
    requestBody: "// No request body required",
    responseBody: "// 204 No Content (or archived soft-delete per API contract)",
  },
];

const PROTOCOL_OPTIONS = [
  {
    id: "rest",
    name: "REST (HTTP + JSON)",
    bestFor: "Public course catalog, web & mobile CRUD APIs",
    tradeoff: "Simple caching & OpenAPI docs; complex screens may need multiple calls.",
    snippet: `GET /api/v1/courses/course-101 HTTP/1.1
Accept: application/json`,
  },
  {
    id: "graphql",
    name: "GraphQL (Typed Schema)",
    bestFor: "Complex student dashboards needing exact nested fields",
    tradeoff: "Eliminates over/under-fetching; requires query depth/complexity limits & N+1 care.",
    snippet: `query StudentDashboard {
  student(id: "stu-101") {
    name
    courses { id title progress { percentage } }
  }
}`,
  },
  {
    id: "grpc",
    name: "gRPC (HTTP/2 + Protobuf)",
    bestFor: "High-throughput internal service-to-service calls & streaming",
    tradeoff: "Strongly typed binary contracts & native streaming; browsers need gRPC-Web/proxy.",
    snippet: `service CourseService {
  rpc GetCourse(GetCourseRequest) returns (GetCourseResponse);
}`,
  },
];

export default function BackendHttpApiDesign() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("methods");
  const [selectedMethod, setSelectedMethod] = useState(METHOD_SCENARIOS[0]);
  const [selectedProtocol, setSelectedProtocol] = useState(PROTOCOL_OPTIONS[0]);
  const [copiedOpenApi, setCopiedOpenApi] = useState(false);

  const openApiSample = `openapi: 3.2.1
info:
  title: Course Management API
  version: 1.0.0
  description: API for managing courses, enrollments, and learning progress
servers:
  - url: https://api.example.com/api/v1
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    Course:
      type: object
      required: [id, title, status]
      properties:
        id: { type: string }
        title: { type: string, minLength: 3 }
        status: { type: string, enum: [draft, published, archived] }
paths:
  /courses:
    get:
      summary: List published courses
      responses:
        "200":
          description: Courses retrieved successfully
    post:
      summary: Create a course
      security:
        - bearerAuth: []
      responses:
        "201":
          description: Course created
        "403":
          description: Insufficient permissions`;

  const handleCopyOpenApi = () => {
    navigator.clipboard.writeText(openApiSample);
    setCopiedOpenApi(true);
    setTimeout(() => setCopiedOpenApi(false), 2000);
  };

  const quizQuestions = [
    {
      id: 1,
      question: "1. What is the key difference between Content-Type and Accept headers?",
      options: [
        "Content-Type specifies the request body format sent; Accept specifies the response media type wanted",
        "Accept specifies the request body format; Content-Type is only for responses",
        "Both carry JWT tokens",
        "They are identical aliases",
      ],
      correct: 0,
      explanation: "Content-Type describes the format of the body being sent, while Accept tells the server which response media type the client wants.",
    },
    {
      id: 2,
      question: "2. Which HTTP method is BOTH safe and idempotent according to RFC 9110?",
      options: ["POST", "PUT", "GET", "PATCH"],
      correct: 2,
      explanation: "GET is safe (read-only semantics) and idempotent (repeating it produces the same intended effect).",
    },
    {
      id: 3,
      question: "3. Why use an Idempotency-Key header on sensitive POST requests like payments?",
      options: [
        "To compress JSON over HTTP/2",
        "To ensure retrying a timed-out request does not create duplicate charges or records",
        "To bypass authentication",
        "To convert POST into GET",
      ],
      correct: 1,
      explanation: "An Idempotency-Key lets the server recognize retried submissions and avoid duplicate side effects.",
    },
    {
      id: 4,
      question: "4. How do ETag and If-Match headers prevent lost updates?",
      options: [
        "They lock the browser UI",
        "The server rejects outdated edits with 412 Precondition Failed if If-Match does not match the current ETag",
        "They auto-merge JSON",
        "They disable caching",
      ],
      correct: 1,
      explanation: "Sending If-Match with an old ETag causes the server to return 412 Precondition Failed instead of overwriting newer changes.",
    },
    {
      id: 5,
      question: "5. When should you use path parameters versus query parameters?",
      options: [
        "Path parameters identify a resource; query parameters filter, sort, search, or paginate",
        "Query parameters identify resources; path parameters are for auth",
        "Path parameters are only for POST",
        "They are interchangeable",
      ],
      correct: 0,
      explanation: "Path parameters identify the target resource (/courses/course-101), while query parameters refine retrieval (?page=2).",
    },
    {
      id: 6,
      question: "6. What problem does GraphQL primarily solve compared to fixed-shape REST endpoints?",
      options: [
        "Eliminates the database",
        "Lets clients request exact fields in one query, reducing over-fetching and under-fetching",
        "Replaces TLS",
        "Prevents N+1 queries automatically",
      ],
      correct: 1,
      explanation: "GraphQL lets clients specify exact fields via a typed schema, reducing over-fetching and under-fetching.",
    },
    {
      id: 7,
      question: "7. What transport and serialization format does gRPC typically use?",
      options: ["HTTP/1.1 and XML", "HTTP/2 and Protocol Buffers", "WebSockets and CSV", "SMTP and JSON"],
      correct: 1,
      explanation: "gRPC commonly uses HTTP/2 and Protocol Buffers for strongly typed service contracts.",
    },
    {
      id: 8,
      question: "8. Why is cursor pagination often preferred over offset pagination for large, changing datasets?",
      options: [
        "Cursor pagination needs no index",
        "Offset pagination can skip/duplicate items on concurrent inserts and slows down at large offsets",
        "Cursor pagination jumps directly to page 500",
        "Offset pagination cannot return JSON",
      ],
      correct: 1,
      explanation: "Cursor pagination anchors to a stable key, avoiding large row-skipping scans and shifting page boundaries.",
    },
    {
      id: 9,
      question: "9. Which change is generally a BREAKING change requiring a new major API version?",
      options: [
        "Adding a new optional endpoint",
        "Adding an optional response field",
        "Renaming or removing an existing response field clients depend on",
        "Improving DB query speed",
      ],
      correct: 2,
      explanation: "Renaming or removing existing response fields breaks existing clients expecting the original contract.",
    },
    {
      id: 10,
      question: "10. What is the relationship between OpenAPI and Swagger?",
      options: [
        "Swagger is the spec and OpenAPI is a database",
        "OpenAPI is the API description specification; Swagger is the tooling ecosystem (Editor, UI, Codegen)",
        "They are incompatible competitors",
        "OpenAPI only works for GraphQL",
      ],
      correct: 1,
      explanation: "OpenAPI defines the YAML/JSON specification format; Swagger refers to the tools that work with OpenAPI documents.",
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
      <ModuleNav track="backend-engineering" currentModuleId="http-api-design" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server size={12} className="text-[#C2410C]" />
              Backend Engineering Track &bull; Module 02
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              12 LESSONS &middot; API LAB &middot; CONTRACT ASSIGNMENT
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 02 &mdash; HTTP Protocol and API Design
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Master HTTP semantics (RFC 9110), methods, status codes, headers, REST vs GraphQL vs gRPC, pagination/filtering/sorting, API versioning, OpenAPI 3.2.1, and contract-first API design.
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

        {/* Content Area */}
        {activeTab === "curriculum" ? (
          <>
            <BackendHttpApiDesignSections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_02_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("methods")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "methods"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. HTTP Methods &amp; Idempotency
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("protocols")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "protocols"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. REST vs GraphQL vs gRPC
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("openapi")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "openapi"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. OpenAPI 3.2.1 Starter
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

            {activeWorkbenchTab === "methods" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                    HTTP Semantics Simulator
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                    Inspect GET, POST, PUT, PATCH &amp; DELETE Contracts
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  {METHOD_SCENARIOS.map((m) => (
                    <button
                      key={m.method}
                      onClick={() => setSelectedMethod(m)}
                      className={`px-4 py-2 rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer ${
                        selectedMethod.method === m.method
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      {m.method}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded bg-[#111111] text-white font-bold">{selectedMethod.method}</span>
                    <span className="text-[#111111] font-semibold">{selectedMethod.endpoint}</span>
                    <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold">{selectedMethod.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-[#555555]">
                    <span><strong>Safe:</strong> {selectedMethod.safe}</span>
                    <span><strong>Idempotent:</strong> {selectedMethod.idempotent}</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <pre className="p-4 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto">{selectedMethod.requestBody}</pre>
                    <pre className="p-4 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto">{selectedMethod.responseBody}</pre>
                  </div>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "protocols" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                    Architecture Selector
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                    REST vs GraphQL vs gRPC Trade-Off Explorer
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PROTOCOL_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProtocol(p)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedProtocol.id === p.id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="text-sm font-bold">{p.name}</div>
                      <div className="text-xs text-[#555555] font-normal mt-1">{p.bestFor}</div>
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <Layers size={16} className="text-[#C2410C]" />
                    <span>{selectedProtocol.name}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#555555]">{selectedProtocol.tradeoff}</p>
                  <pre className="p-4 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto">
                    {selectedProtocol.snippet}
                  </pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "openapi" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Contract-First Template
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      OpenAPI 3.2.1 Specification Starter (openapi.yaml)
                    </h2>
                  </div>

                  <button
                    onClick={handleCopyOpenApi}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedOpenApi ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedOpenApi ? "Copied!" : "Copy openapi.yaml"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
                  {openApiSample}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 02 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      HTTP Protocol &amp; API Design Examination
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
            onClick={() => navigate("/learning/backend-engineering/foundations")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 1 &mdash; Backend Engineering Foundations</span>
          </button>

          <button
            onClick={() => navigate("/learning/backend-engineering/spring-boot")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 3 &mdash; Java Backend Development with Spring Boot</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
