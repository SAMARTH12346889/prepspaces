import assert from "node:assert/strict";
import zlib from "node:zlib";
import { parseUploadedDocument } from "../backend/src/services/documentParserService.js";
import {
  analyzeResumeAndJobDescription,
  extractJobDescriptionDeterministically,
} from "../backend/src/services/resumeJdAnalysisService.js";
import {
  detectGibberishOrCorruptedTranscript,
} from "../backend/src/services/scoringRubrics.js";
import { evaluateAnswer } from "../backend/src/services/aiEvaluationService.js";
import {
  createSession,
  startSession,
  submitAnswer,
  extendSessionQuestions,
  sanitizeSessionForClient,
} from "../backend/src/services/interviewService.js";

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL  ${name}: ${err.message}`);
  }
}

function buildTmSameLinePdf() {
  // Simulates PDFs that emit horizontal positioning via Tm on the same Y coordinate
  const streamText = [
    "BT /F1 12 Tf",
    "1 0 0 1 72 720 Tm (Aarav Mehta) Tj",
    "1 0 0 1 72 700 Tm (Skills) Tj",
    "1 0 0 1 72 684 Tm (Java,) Tj",
    "1 0 0 1 110 684 Tm (Spring Boot,) Tj",
    "1 0 0 1 190 684 Tm (PostgreSQL,) Tj",
    "1 0 0 1 275 684 Tm (Kafka) Tj",
    "1 0 0 1 72 664 Tm (Experience) Tj",
    "1 0 0 1 72 648 Tm (Backend Engineer | FinPay Systems | 2022 - Present) Tj",
    "1 0 0 1 72 632 Tm (- Built payment APIs using Java, Spring Boot, and PostgreSQL handling 2,500 QPS) Tj",
    "ET",
  ].join("\n");
  const compressed = zlib.deflateSync(Buffer.from(streamText, "latin1"));
  return new Uint8Array(
    Buffer.concat([
      Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n2 0 obj\n<< /Filter /FlateDecode /Length " + compressed.length + " >>\nstream\n", "latin1"),
      compressed,
      Buffer.from("\nendstream\nendobj\n%%EOF\n", "latin1"),
    ])
  );
}

const JAVA_RESUME = `Aarav Mehta
Summary
Backend engineer with 4 years of experience building Java and Spring Boot services.
Skills
Java, Spring Boot, Spring Security, Hibernate, PostgreSQL, Redis, Docker, Basic AWS
Experience
Backend Engineer | FinPay Systems | 2022 - Present
- Built payment APIs using Java, Spring Boot, and PostgreSQL handling 2,500 QPS
- Reduced p95 latency by 38% using Redis caching and B-tree indexing
Projects
LedgerSync - Distributed settlement engine built with Java, Spring Boot, and PostgreSQL`;

const REACT_NODE_RESUME = `Maya Nair
Summary
Full-stack engineer with 3 years of experience using React and Node.js.
Skills
JavaScript, TypeScript, React, Next.js, Node.js, Express, MongoDB, Tailwind CSS
Experience
Full-Stack Engineer | PixelCart | 2023 - Present
- Built checkout flows using React, TypeScript, and Node.js APIs
Projects
DesignKit - Accessible React component library with Vite and Vitest`;

const AWS_DEVOPS_RESUME = `Rohan Verma
Summary
Cloud and DevOps engineer with 5 years of experience on AWS and Kubernetes.
Skills
AWS, Docker, Kubernetes, Terraform, CI/CD, GitHub Actions, Prometheus, Grafana, Linux
Experience
DevOps Engineer | CloudGrid | 2021 - Present
- Automated multi-region EKS clusters with Terraform and GitHub Actions CI/CD
- Built Prometheus and Grafana SLO dashboards reducing MTTR by 45%
Projects
PipeOps - Zero-downtime Helm deployment platform on AWS`;

const BACKEND_JD = `Job Title: Senior Backend Engineer
Company: Acme Cloud Payments
Responsibilities
- Design high-availability payment APIs and event-driven services
Required Skills
- 3+ years of experience with Java and Spring Boot
- Strong knowledge of Microservices, PostgreSQL, and AWS
Preferred Skills
- Kafka and Kubernetes`;

const FRONTEND_JD = `Job Title: Senior Frontend Engineer
Company: ShopWave
Responsibilities
- Build fast accessible React interfaces with TypeScript
Required Skills
- React, TypeScript, Next.js, Tailwind CSS, HTML/CSS
Preferred Skills
- Playwright and Vitest`;

const fakeEnv = { ENVIRONMENT: "test", PREPSPACES_DB: null };

await test("PDF Tm horizontal moves stay on one line", async () => {
  const parsed = await parseUploadedDocument({
    bytes: buildTmSameLinePdf(),
    filename: "tm_resume.pdf",
    contentType: "application/pdf",
    label: "resume",
  });
  assert.match(parsed.text, /Java, Spring Boot, PostgreSQL, Kafka/);
});

await test("Short JD snippet 'JAVA' is recognized instead of discarded", async () => {
  const jd = extractJobDescriptionDeterministically("JAVA");
  assert.equal(jd.provided, true);
  assert.ok(jd.requiredSkills.includes("Java"));
});

await test("Gibberish guard catches keyboard smash & spares technical acronyms", async () => {
  const bad = detectGibberishOrCorruptedTranscript("GFCH HGJ JHJVG JH JHVHJ KB JV");
  assert.equal(bad.isGibberish, true);
  const repeated = detectGibberishOrCorruptedTranscript("asdf asdf asdf asdf asdf");
  assert.equal(repeated.isGibberish, true);
  const good = detectGibberishOrCorruptedTranscript("I used SQL with JWT auth and REST APIs over HTTP to optimize PostgreSQL queries");
  assert.equal(good.isGibberish, false);

  let llmCalled = false;
  const evalRes = await evaluateAnswer({
    question: { questionText: "Explain Redis caching.", topic: "Caching", expectedPoints: ["TTL", "eviction"] },
    transcript: "GFCH HGJ JHJVG JH JHVHJ KB JV",
    inputMode: "voice",
    env: fakeEnv,
    fetchFn: async () => {
      llmCalled = true;
      throw new Error("Should not call LLM on gibberish");
    },
  });
  assert.equal(llmCalled, false);
  assert.equal(evalRes.evaluatedBy, "transcript-quality-guard");
  assert.equal(evalRes.score_100, 0);
});

await test("Java + Spring Boot resume generates Java/Spring Boot questions without nested parens", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: BACKEND_JD, env: fakeEnv });
  const qTexts = profile.blueprint.questions.map((q) => q.questionText);
  assert.ok(qTexts.some((t) => /Java|Spring Boot/i.test(t)));
  assert.ok(qTexts.every((t) => !/\([^)]*\([^)]*\)/.test(t)), "Should not contain nested parentheses");
  assert.ok(qTexts.every((t) => !/Reciprocal Rank Fusion/i.test(t)));
});

await test("React + Node.js resume generates React/Node.js questions", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: REACT_NODE_RESUME, jdText: FRONTEND_JD, env: fakeEnv });
  const qTexts = profile.blueprint.questions.map((q) => q.questionText).join(" ");
  assert.match(qTexts, /React/i);
  assert.match(qTexts, /TypeScript|Node\.js/i);
});

await test("AWS + DevOps resume generates Cloud & DevOps questions", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: AWS_DEVOPS_RESUME, jdText: "", env: fakeEnv });
  const qTexts = profile.blueprint.questions.map((q) => q.questionText).join(" ");
  assert.match(qTexts, /AWS|Kubernetes|Terraform|CI\/CD/i);
});

await test("Backend resume + Frontend JD identifies frontend gaps", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: FRONTEND_JD, env: fakeEnv });
  assert.ok(profile.comparison.gaps.includes("React"));
  assert.ok(profile.blueprint.questions.some((q) => q.personalizationContext?.sourceType === "jd_gap" && /React|TypeScript|Next\.js/i.test(q.questionText)));
});

await test("Detailed projects & basic skill mentions handled differently", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: BACKEND_JD, env: fakeEnv });
  assert.ok(profile.blueprint.questions.some((q) => q.personalizationContext?.sourceType === "resume_project" && /LedgerSync/i.test(q.questionText)));
  const awsRow = profile.comparison.rows.find((r) => r.requirement === "AWS");
  assert.equal(awsRow?.assessment, "needs_validation");
});

await test("Different resumes with same JD produce different questions; same resume with different JD changes questions", async () => {
  const pJavaBackend = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: BACKEND_JD, env: fakeEnv });
  const pReactBackend = await analyzeResumeAndJobDescription({ resumeText: REACT_NODE_RESUME, jdText: BACKEND_JD, env: fakeEnv });
  const pJavaFrontend = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: FRONTEND_JD, env: fakeEnv });
  assert.notEqual(pJavaBackend.blueprint.questions[0].questionText, pReactBackend.blueprint.questions[0].questionText);
  const jbSet = pJavaBackend.blueprint.questions.map((q) => q.questionText).join("|");
  const jfSet = pJavaFrontend.blueprint.questions.map((q) => q.questionText).join("|");
  assert.notEqual(jbSet, jfSet);
});

await test("Personalized session + Keep Going prevent duplicates and unrelated RAG course leakage", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: BACKEND_JD, env: fakeEnv });
  const created = await createSession({
    courseId: "ai-engineering",
    moduleId: "all",
    role: "Senior Backend Engineer",
    experienceLevel: "intermediate",
    sprintMode: true,
    personalizationProfile: profile,
    userId: "usr_p2_fix_test",
    env: fakeEnv,
  });
  assert.equal("personalizedPool" in created, false, "sanitizeSessionForClient must strip personalizedPool");
  const sid = created.id;
  await startSession({ sessionId: sid, env: fakeEnv });
  const allTexts = new Set(created.questions.map((q) => q.questionText));
  assert.equal(allTexts.size, created.questions.length, "Initial session questions must be unique");
  assert.ok(created.questions.every((q) => !/Reciprocal Rank Fusion/i.test(q.questionText)), "No unrelated RAG question leakage");

  // Extend via Keep Going
  const ext = await extendSessionQuestions({ sessionId: sid, extraQuestions: 3, env: fakeEnv });
  const extTexts = ext.session.questions.map((q) => q.questionText);
  assert.equal(new Set(extTexts).size, extTexts.length, "Extended session questions must stay unique");
  assert.ok(extTexts.every((t) => !/Reciprocal Rank Fusion/i.test(t)), "Keep Going must not leak RAG course bank");
});

await test("Adaptive follow-up duplicate check rejects identical question", async () => {
  const profile = await analyzeResumeAndJobDescription({ resumeText: JAVA_RESUME, jdText: BACKEND_JD, env: fakeEnv });
  const created = await createSession({
    courseId: "ai-engineering",
    moduleId: "all",
    role: "Senior Backend Engineer",
    experienceLevel: "intermediate",
    sprintMode: true,
    personalizationProfile: profile,
    userId: "usr_p2_dup_test",
    env: fakeEnv,
  });
  const sid = created.id;
  await startSession({ sessionId: sid, env: fakeEnv });
  const q1 = created.currentQuestion;
  const origAns = await submitAnswer({
    sessionId: sid,
    questionId: q1.id,
    transcript: "At FinPay Systems I built payment APIs in Java and Spring Boot using PostgreSQL transactions and Redis caching to keep p95 latency low.",
    inputMode: "voice",
    durationMs: 35000,
    env: fakeEnv,
    fetchFn: async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  rating_0_4: 2,
                  score_100: 55,
                  answer_quality: "partially_correct",
                  dimension_scores: { technical_accuracy: 3, problem_solving: 2, completeness_depth: 2, practical_application: 2, communication_clarity: 3 },
                  evidence: ["Mentioned Java and Spring Boot"],
                  strengths: ["Clear context"],
                  missing_concepts: ["Rejected alternatives"],
                  knowledge_gaps: ["Rejected alternatives"],
                  misconceptions: [],
                  confidence: 0.9,
                  adaptive_decision: {
                    candidate_band: "partially_correct",
                    action: "targeted_follow_up",
                    target_competency: q1.topic,
                    reason: "Duplicate test",
                    follow_up_allowed: true,
                    next_question: { type: "follow_up", text: q1.questionText },
                  },
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      ),
  });
  assert.notEqual(origAns.nextQuestion?.questionText, q1.questionText, "Duplicate follow-up must be rejected");
});

console.log(`\nPhase 2 Fix Verification: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
