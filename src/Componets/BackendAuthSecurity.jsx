import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Server,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Copy,
  Check,
  Play,
  RefreshCw,
  Activity,
  ShieldCheck,
  Lock,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import BackendAuthSecuritySections from "./BackendAuthSecuritySections";
import { BackendPhase4Supplement } from "./BackendPhase4Widgets";

const PHASE4_BE_MOD_05_DATA = {
  "module": 5,
  "kicker": "Phase 4 Supplement · Module 05",
  "title": "Observe identity, authorization and CSRF independently",
  "blocks": [
    {
      "type": "p",
      "text": "Authentication attaches an identity to a request; authorization checks whether that identity may perform a particular operation on a particular resource. Password hashing verifies knowledge of a password without storing the raw password. A slow salted password hash such as BCrypt or Argon2id raises offline guessing cost. A password hash is not encryption and should not be returned to clients."
    },
    {
      "type": "figure",
      "src": "/backend-content/assets/be05-auth.svg",
      "alt": "Identity, CSRF and role gates",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "Identity is not permission — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Runnable local identity exercise"
    },
    {
      "type": "p",
      "text": "The Learning API uses three disposable, in-memory BCrypt-backed accounts: alice / alice-lab-only, bob / bob-lab-only, and admin / admin-lab-only. This is a **localhost-only HTTP Basic demonstration**, not a production login system. Credentials for this fixture are public and must never be deployed. Use HTTPS and an appropriately designed authentication lifecycle for a real service."
    },
    {
      "type": "p",
      "text": "Import `02-learning-api.postman_collection.json` with Postman's cookie jar enabled. Run requests from the first item in order. GET /api/me without credentials should return 401. With Alice's Basic auth, the principal is alice. Obtain GET /api/csrf with Alice's credentials; the response contains the dynamic headerName and token. The collection stores these variables, and Postman retains the session cookie. Send this token on mutation requests. The cookie and token are bound to the same CSRF context; never paste sample values into a real app. If a legitimate session changes, fetch a fresh token."
    },
    {
      "type": "p",
      "text": "Attempt the admin rename as Alice with a valid token: expect 403. The admin can rename with the corresponding credentials and token. Bob's /api/me/enrollments cannot return Alice's private rows, because the server derives owner identity from the authenticated principal, not a client-chosen student_id."
    },
    {
      "type": "p",
      "text": "The real loopback HTTP run returned 401 for the unauthenticated request, 200 for Alice, and 403 for a denied admin mutation. See the redacted HTTP results in the lab."
    },
    {
      "type": "h3",
      "text": "Sessions and tokens in production"
    },
    {
      "type": "p",
      "text": "A session can be invalidated server-side and should use appropriate cookie attributes, session rotation and CSRF defenses. A JWT is a signed token format, not automatically encrypted. A verifier must check signature, accepted algorithm, issuer, audience, expiration and applicable claims. Short-lived access tokens and securely managed, rotated refresh tokens can limit exposure. Rotation requires atomic replacement and replay handling; deleting a browser token alone does not invalidate every issued token. OAuth 2.0 authorizes delegated access; OpenID Connect adds an identity layer. This lab does not implement JWT issuance, OAuth, registration or refresh rotation."
    },
    {
      "type": "h3",
      "text": "Interview check"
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
      "question": "Is CORS an authorization control?",
      "answer": "No; it controls browser-origin access to responses under specific rules. Authorization must be enforced for every protected action regardless of client type."
    },
    {
      "label": "Check",
      "question": "Why keep CSRF enabled for this Basic-auth example?",
      "answer": "Browsers can automatically attach credentials in certain contexts. The lab does not teach disabling protections merely to make requests succeed."
    }
  ],
  "references": [
    {
      "label": "Spring Security CSRF",
      "href": "https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html"
    },
    {
      "label": "password storage",
      "href": "https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html"
    }
  ]
};

const ROTATION_STEPS = [
  {
    id: 0,
    title: "1. Initial Login",
    status: "ACTIVE",
    detail: "Rahul logs in with email + password (BCrypt verified). Backend issues Access Token A1 (15m) and Refresh Token R1 (stored as hash in family F1).",
    state: "Family F1: [R1: VALID]",
  },
  {
    id: 1,
    title: "2. Normal Refresh",
    status: "ROTATED",
    detail: "A1 expires. Client sends R1 to POST /api/auth/refresh. Backend invalidates R1 and issues A2 + R2 in family F1.",
    state: "Family F1: [R1: USED/REVOKED, R2: VALID]",
  },
  {
    id: 2,
    title: "3. Stolen R1 Replayed",
    status: "REUSE DETECTED",
    detail: "An attacker replays old R1! Backend sees R1 was already rotated -> possible token theft detected.",
    state: "ALERT: R1 reused after rotation!",
  },
  {
    id: 3,
    title: "4. Family F1 Revoked",
    status: "REVOKED",
    detail: "Backend immediately revokes all tokens in Family F1 (including R2) and forces re-authentication.",
    state: "Family F1: [R1: REVOKED, R2: REVOKED]",
  },
];

export default function BackendAuthSecurity() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("rotation");
  const [rotationStep, setRotationStep] = useState(0);
  const [authModel, setAuthModel] = useState("jwt");
  const [copiedSecurity, setCopiedSecurity] = useState(false);

  const securityConfigCode = `@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
      .csrf(csrf -> csrf.disable()) // Only when using Bearer tokens, not cookies
      .sessionManagement(session ->
        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
      )
      .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/auth/**").permitAll()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .requestMatchers("/api/instructor/**").hasAnyRole("INSTRUCTOR", "ADMIN")
        .requestMatchers("/api/student/**").hasAnyRole("STUDENT", "ADMIN")
        .anyRequest().authenticated()
      )
      .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));
    return http.build();
  }
}`;

  const handleCopySecurity = () => {
    navigator.clipboard.writeText(securityConfigCode);
    setCopiedSecurity(true);
    setTimeout(() => setCopiedSecurity(false), 2000);
  };

  const quizQuestions = [
    {
      id: 1,
      question: "1. Why must public registration NEVER trust a role field supplied by the client?",
      options: [
        "Spring Security cannot parse JSON",
        "An attacker could send role=ADMIN during registration to escalate privileges",
        "Roles are stored in localStorage",
        "PostgreSQL rejects strings",
      ],
      correct: 1,
      explanation: "Always assign the default role (STUDENT) server-side during public registration.",
    },
    {
      id: 2,
      question: "2. Why store passwords with Argon2id or BCrypt instead of encryption or plain SHA-256?",
      options: [
        "They are one-way, salted, and computationally expensive to resist brute-force attacks",
        "BCrypt lets the backend decrypt original passwords",
        "SHA-256 fails on long passwords",
        "Encryption is faster",
      ],
      correct: 0,
      explanation: "Password hashing is one-way and salted; Argon2id/BCrypt resist brute-force cracking.",
    },
    {
      id: 3,
      question: "3. Which cookie attributes protect session or refresh-token cookies?",
      options: [
        "Public and Cacheable",
        "HttpOnly, Secure, and SameSite",
        "AllowAll and CrossOrigin",
        "PlainText and Persistent",
      ],
      correct: 1,
      explanation: "HttpOnly blocks JS access, Secure enforces HTTPS, and SameSite mitigates CSRF.",
    },
    {
      id: 4,
      question: "4. What is a critical misconception about a signed JWT?",
      options: [
        "JWTs expire automatically",
        "A signed JWT is Base64URL-encoded and readable by anyone—it is NOT encrypted",
        "JWTs cannot hold a sub claim",
        "JWTs require a DB lookup to decode",
      ],
      correct: 1,
      explanation: "Signing prevents tampering, not reading. Never store secrets or passwords in a signed JWT payload.",
    },
    {
      id: 5,
      question: "5. How does refresh-token rotation with reuse detection mitigate theft?",
      options: [
        "Refresh tokens never expire",
        "Each refresh invalidates R1 and issues R2; replaying R1 triggers family revocation",
        "It embeds the password in the token",
        "It disables access-token expiry",
      ],
      correct: 1,
      explanation: "Single-use rotation detects replay of already-used refresh tokens and revokes the token family.",
    },
    {
      id: 6,
      question: "6. What is the difference between OAuth 2.0 and OpenID Connect (OIDC)?",
      options: [
        "OAuth 2.0 is delegated authorization; OIDC adds user authentication and ID tokens on top of OAuth 2.0",
        "OIDC replaces HTTPS",
        "OAuth 2.0 is for SQL",
        "They are identical",
      ],
      correct: 0,
      explanation: "OAuth 2.0 handles delegated access; OIDC standardizes authentication and identity claims via ID tokens.",
    },
    {
      id: 7,
      question: "7. Why use Authorization Code Flow with PKCE for SPAs and mobile apps?",
      options: [
        "Public clients cannot keep a client secret, and PKCE protects the code exchange from interception",
        "PKCE removes redirect URIs",
        "PKCE encrypts PostgreSQL",
        "It skips user consent",
      ],
      correct: 0,
      explanation: "PKCE binds the authorization code to a client-side verifier so intercepted codes cannot be redeemed.",
    },
    {
      id: 8,
      question: "8. In Spring Security, what does @PreAuthorize(\"hasRole('ADMIN')\") check?",
      options: [
        "CORS headers",
        "Whether the authenticated principal has the ROLE_ADMIN authority",
        "Password length",
        "PostgreSQL connection",
      ],
      correct: 1,
      explanation: "hasRole('ADMIN') checks for the ROLE_ADMIN granted authority.",
    },
    {
      id: 9,
      question: "9. Why is RBAC alone insufficient when an instructor edits a course?",
      options: [
        "Instructors lack user IDs",
        "Role/permission checks don't verify ownership of that specific course (preventing IDOR/BOLA)",
        "RBAC only works with XML",
        "Roles cannot live in PostgreSQL",
      ],
      correct: 1,
      explanation: "Resource-level ownership checks verify the instructor is authorized for that specific course ID.",
    },
    {
      id: 10,
      question: "10. Why does deleting a JWT from the browser on logout not fully revoke it?",
      options: [
        "Browsers refuse to clear localStorage",
        "A copied JWT stays valid until exp unless paired with refresh revocation, a denylist, or token versioning",
        "JWTs live in DNS",
        "HTTPS caches JWTs for 30 days",
      ],
      correct: 1,
      explanation: "Self-contained JWTs remain valid until expiry unless server-side revocation mechanisms are checked.",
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

  const currentRotation = ROTATION_STEPS[rotationStep];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C] selection:text-white pb-24">
      <ModuleNav track="backend-engineering" currentModuleId="auth-security" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 w-full space-y-8">
        {/* Module Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-mono text-[#555555] font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Server size={12} className="text-[#C2410C]" />
              Backend Engineering Track &bull; Module 05
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              SPRING SECURITY &middot; JWT &middot; OAUTH 2.0 / OIDC &middot; RBAC
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 05 &mdash; Authentication and Authorization Engineering
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Build secure backend authentication and access control using Spring Security, Argon2id/BCrypt password hashing, sessions, JWTs, refresh-token rotation, OAuth 2.0 &amp; OpenID Connect (PKCE), RBAC, and resource-level permissions.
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
            <BackendAuthSecuritySections />
            <BackendPhase4Supplement data={PHASE4_BE_MOD_05_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("rotation")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "rotation"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Refresh Token Rotation Simulator
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("models")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "models"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Session vs JWT vs OIDC
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("config")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "config"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Spring SecurityFilterChain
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

            {activeWorkbenchTab === "rotation" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Token Security Simulator
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Refresh Token Rotation &amp; Reuse Detection
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setRotationStep((prev) => (prev + 1) % ROTATION_STEPS.length)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#111111] text-xs font-semibold cursor-pointer"
                    >
                      <Play size={14} />
                      <span>Next Step</span>
                    </button>
                    <button
                      onClick={() => setRotationStep(0)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E5E5] bg-white hover:bg-[#FAFAFA] text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw size={14} />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  {ROTATION_STEPS.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setRotationStep(idx)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        rotationStep === idx
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111] font-bold"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      <div className="text-[11px] font-mono">{s.status}</div>
                      <div className="text-xs mt-1">{s.title}</div>
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <Lock size={16} className="text-[#C2410C]" />
                    <span>{currentRotation.title}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#555555]">{currentRotation.detail}</p>
                  <div className="p-3 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs">
                    {currentRotation.state}
                  </div>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "models" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["jwt", "Stateless JWT Bearer"],
                    ["session", "Server-Side Session Cookie"],
                    ["oidc", "OAuth 2.0 + OIDC (PKCE)"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setAuthModel(id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
                        authModel === id
                          ? "border-[#111111] bg-[#F4F4F5] text-[#111111]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed">
                  {authModel === "jwt"
                    ? `GET /api/student/courses HTTP/1.1
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
// Signed != Encrypted! Verify signature, exp, iss, aud on every request.`
                    : authModel === "session"
                    ? `Set-Cookie: JSESSIONID=abc123example; HttpOnly; Secure; SameSite=Lax
// Server validates session in Redis/store + enforces CSRF protection.`
                    : `1. Browser redirects to Google with code_challenge (PKCE)
2. User consents -> Authorization Code returned
3. Code + code_verifier exchanged for Access Token + OIDC ID Token`}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "config" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Spring Security Configuration
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Stateless JWT SecurityFilterChain + RBAC
                    </h2>
                  </div>

                  <button
                    onClick={handleCopySecurity}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white hover:bg-[#262626] text-xs font-semibold cursor-pointer transition-all"
                  >
                    {copiedSecurity ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedSecurity ? "Copied!" : "Copy SecurityConfig.java"}</span>
                  </button>
                </div>

                <pre className="p-5 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs overflow-x-auto leading-relaxed border border-[#111111]">
                  {securityConfigCode}
                </pre>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C]">
                      Module 05 Knowledge Assessment
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mt-1">
                      Authentication &amp; Authorization Examination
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
            onClick={() => navigate("/learning/backend-engineering/database-persistence")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 4 &mdash; Database Engineering and Backend Persistence</span>
          </button>

          <button
            onClick={() => navigate("/learning/backend-engineering/validation-reliability")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#27272A] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 6 &mdash; API Validation, Error Handling and Reliability</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
