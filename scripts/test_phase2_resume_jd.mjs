/**
 * PrepSpaces Phase 2 — Resume + Job Description Interviews Test Suite
 *
 * Tests PDF/DOCX/TXT extraction (including real compressed PDF & DOCX),
 * malicious/invalid uploads, non-fabricating provenance, Resume-to-JD comparison,
 * blueprint sensitivity (resume swap & JD swap), end-to-end Hono API privacy,
 * cross-user isolation, sprint/Keep Going/report compatibility, and deletion.
 */

import zlib from "node:zlib";
import app from "../backend/src/index.js";
import {
  parseUploadedDocument,
  DocumentParseError,
  MAX_UPLOAD_BYTES,
} from "../backend/src/services/documentParserService.js";
import {
  extractResumeDeterministically,
  extractJobDescriptionDeterministically,
  compareResumeToJobDescription,
  buildPersonalizedInterviewBlueprint,
  analyzeResumeAndJobDescription,
  COMPANY_PRACTICE_DISCLAIMER,
} from "../backend/src/services/resumeJdAnalysisService.js";
import {
  saveSession as saveAuthSession,
  getResumeProfileRecord,
} from "../backend/src/services/storageService.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

let total = 0;
let passed = 0;
let failed = 0;

function assert(desc, condition, detail = "") {
  total++;
  if (condition) {
    passed++;
    console.log(`  PASS: ${desc}`);
  } else {
    failed++;
    console.error(`  FAIL: ${desc}${detail ? ` -> ${detail}` : ""}`);
  }
}

async function expectParseError(desc, fn, expectedCode) {
  try {
    await fn();
    assert(desc, false, "Expected DocumentParseError but succeeded");
  } catch (err) {
    const ok = err instanceof DocumentParseError && (!expectedCode || err.code === expectedCode);
    assert(desc, ok, `got ${err?.name}:${err?.code} (${err?.message})`);
  }
}

function createMemoryKV() {
  const map = new Map();
  return {
    _map: map,
    async get(key, opts) {
      const val = map.get(key) ?? null;
      if (val === null) return null;
      if (opts === "json" || opts?.type === "json") {
        try { return JSON.parse(val); } catch { return null; }
      }
      return val;
    },
    async put(key, val) {
      map.set(key, typeof val === "string" ? val : JSON.stringify(val));
    },
    async delete(key) {
      map.delete(key);
    },
  };
}

/**
 * Builds a minimal real PDF containing a FlateDecode-compressed text stream.
 */
function buildTestPdf(lines = [], { encrypted = false, compress = true } = {}) {
  const escapedLines = lines.map((l) =>
    l.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
  );
  const contentStr = [
    "BT",
    "/F1 12 Tf",
    "72 720 Td",
    "14 TL",
    ...escapedLines.map((l) => `(${l}) Tj T*`),
    "ET",
  ].join("\n");

  const streamData = compress
    ? zlib.deflateSync(Buffer.from(contentStr, "latin1"))
    : Buffer.from(contentStr, "latin1");
  const filter = compress ? "/Filter /FlateDecode " : "";
  const encryptTag = encrypted ? "/Encrypt 5 0 R " : "";

  const header = Buffer.from("%PDF-1.4\n", "latin1");
  const obj1 = Buffer.from(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R ${encryptTag}>>\nendobj\n`, "latin1");
  const obj2 = Buffer.from("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n", "latin1");
  const obj3 = Buffer.from("3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>\nendobj\n", "latin1");
  const obj4Start = Buffer.from(`4 0 obj\n<< ${filter}/Length ${streamData.length} >>\nstream\n`, "latin1");
  const obj4End = Buffer.from("\nendstream\nendobj\n%%EOF\n", "latin1");
  return new Uint8Array(Buffer.concat([header, obj1, obj2, obj3, obj4Start, streamData, obj4End]));
}

/**
 * Builds a minimal real ZIP/DOCX buffer with Central Directory & EOCD.
 */
function buildTestZip(files = []) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const f of files) {
    const nameBuf = Buffer.from(f.name, "utf8");
    const rawBuf = Buffer.from(f.content, "utf8");
    const method = f.compress ? 8 : 0;
    const dataBuf = f.compress ? zlib.deflateRawSync(rawBuf) : rawBuf;

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(method, 8);
    lh.writeUInt32LE(dataBuf.length, 18);
    lh.writeUInt32LE(rawBuf.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    localParts.push(lh, nameBuf, dataBuf);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(method, 10);
    cd.writeUInt32LE(dataBuf.length, 20);
    cd.writeUInt32LE(rawBuf.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt32LE(offset, 42);

    cdParts.push(cd, nameBuf);
    offset += lh.length + nameBuf.length + dataBuf.length;
  }

  const cdSize = cdParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);

  return new Uint8Array(Buffer.concat([...localParts, ...cdParts, eocd]));
}

function buildDocxFromLines(lines = [], { compress = true, includeMacros = false } = {}) {
  const paragraphs = lines
    .map((l) => `<w:p><w:r><w:t>${l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</w:t></w:r></w:p>`)
    .join("");
  const docXml = `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paragraphs}</w:body></w:document>`;
  const files = [{ name: "word/document.xml", content: docXml, compress }];
  if (includeMacros) files.push({ name: "word/vbaProject.bin", content: "macro", compress: false });
  return buildTestZip(files);
}

const JAVA_RESUME_TEXT = `Aarav Mehta
Summary
Backend engineer with 4 years of experience building scalable Java and Spring Boot services.

Skills
Java, Spring Boot, PostgreSQL, Redis, Docker, Basic knowledge of AWS, Kubernetes

Experience
Backend Engineer | FinPay Systems | 2022 - Present
- Built payment processing APIs using Java, Spring Boot, and PostgreSQL handling 2,500 QPS
- Reduced p95 checkout latency by 38% using Redis caching and database indexing

Projects
LedgerSync - Distributed reconciliation engine built with Java, Spring Boot, and PostgreSQL
- Processed 500k daily settlement records with idempotent retries

Education
B.Tech in Computer Science, 2021

Certifications
Oracle Certified Java Programmer`;

const FRONTEND_RESUME_TEXT = `Maya Nair
Summary
Frontend engineer with 3 years of experience crafting React and TypeScript web applications.

Skills
JavaScript, TypeScript, React, Next.js, Tailwind CSS, Testing, Accessibility

Experience
Frontend Engineer | PixelCart | 2023 - Present
- Built responsive checkout flows using React, TypeScript, and Next.js
- Improved LCP by 42% through code splitting and image optimization

Projects
DesignKit - Accessible React component library in TypeScript with Playwright visual tests

Education
B.S. in Software Engineering, 2022`;

const BACKEND_JD_TEXT = `Job Title: Senior Backend Engineer
Company: Acme Cloud Payments

Responsibilities
- Design and operate high-availability payment APIs and event-driven services
- Optimize database queries, caching strategies, and production observability

Required Skills
- 3+ years of experience with Java and Spring Boot
- Strong knowledge of Microservices, PostgreSQL, and AWS
- Experience with System Design and REST APIs

Preferred Skills
- Kafka and Kubernetes
- Terraform`;

const AI_JD_TEXT = `Job Title: AI Platform Engineer
Company: NeuralGrid Labs

Responsibilities
- Build retrieval-augmented generation pipelines and evaluation harnesses
- Serve LLMs reliably with latency and cost guardrails

Required Skills
- Python, FastAPI, LLMs, RAG, Docker, PostgreSQL
- 2+ years building production ML or AI systems

Preferred Skills
- Kubernetes and Observability`;

async function runTests() {
  console.log("=== PrepSpaces Phase 2: Resume + JD Test Suite ===\n");

  // 1. Real PDF (FlateDecode) extraction
  const pdfBytes = buildTestPdf(JAVA_RESUME_TEXT.split("\n"), { compress: true });
  const parsedPdf = await parseUploadedDocument({
    bytes: pdfBytes,
    filename: "aarav_resume.pdf",
    contentType: "application/pdf",
    label: "resume",
  });
  assert(
    "FlateDecode PDF resume parses accurately in pure JS",
    parsedPdf.format === "pdf" &&
      parsedPdf.text.includes("Aarav Mehta") &&
      parsedPdf.text.includes("Spring Boot") &&
      parsedPdf.text.includes("LedgerSync"),
    `chars=${parsedPdf.charCount}, sample=${parsedPdf.text.slice(0, 100)}`
  );

  // 2. Real DOCX (DEFLATE) extraction
  const docxBytes = buildDocxFromLines(FRONTEND_RESUME_TEXT.split("\n"), { compress: true });
  const parsedDocx = await parseUploadedDocument({
    bytes: docxBytes,
    filename: "maya_resume.docx",
    contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    label: "resume",
  });
  assert(
    "DEFLATE DOCX resume parses accurately in pure JS",
    parsedDocx.format === "docx" &&
      parsedDocx.text.includes("Maya Nair") &&
      parsedDocx.text.includes("React") &&
      parsedDocx.text.includes("DesignKit"),
    `chars=${parsedDocx.charCount}`
  );

  // 3. TXT extraction
  const txtBytes = new TextEncoder().encode(BACKEND_JD_TEXT);
  const parsedTxt = await parseUploadedDocument({
    bytes: txtBytes,
    filename: "backend_jd.txt",
    contentType: "text/plain",
    label: "job description",
  });
  assert(
    "TXT job description parses accurately",
    parsedTxt.format === "txt" && parsedTxt.text.includes("Senior Backend Engineer")
  );

  // 4. Malicious / invalid uploads rejected
  await expectParseError(
    "Empty file rejected",
    () => parseUploadedDocument({ bytes: new Uint8Array(0), filename: "empty.pdf", label: "resume" }),
    "EMPTY_FILE"
  );
  await expectParseError(
    "Oversized (>5 MB) file rejected with 413",
    () => parseUploadedDocument({ bytes: new Uint8Array(MAX_UPLOAD_BYTES + 10), filename: "huge.pdf", label: "resume" }),
    "FILE_TOO_LARGE"
  );
  await expectParseError(
    "Spoofed .pdf containing plain text rejected",
    () => parseUploadedDocument({ bytes: new TextEncoder().encode("not actually a pdf"), filename: "fake.pdf", label: "resume" }),
    "FORMAT_MISMATCH"
  );
  await expectParseError(
    "Executable MZ magic disguised as .txt rejected",
    () => parseUploadedDocument({ bytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03]), filename: "evil.txt", label: "resume" }),
    "UNSUPPORTED_FORMAT"
  );
  await expectParseError(
    "Macro-enabled DOCX (vbaProject.bin) rejected",
    () => parseUploadedDocument({ bytes: buildDocxFromLines(["Hello world macro doc"], { includeMacros: true }), filename: "macros.docx", label: "resume" }),
    "MACROS_NOT_ALLOWED"
  );
  await expectParseError(
    "Encrypted PDF rejected cleanly",
    () => parseUploadedDocument({ bytes: buildTestPdf(["Secret Resume Text Line"], { encrypted: true }), filename: "locked.pdf", label: "resume" }),
    "ENCRYPTED_PDF"
  );
  await expectParseError(
    "Scanned/image-only PDF rejected cleanly",
    () => parseUploadedDocument({ bytes: new TextEncoder().encode("%PDF-1.4\n1 0 obj << /Type /Page >> endobj\n%%EOF"), filename: "scan.pdf", label: "resume" }),
    "SCANNED_OR_EMPTY_PDF"
  );
  await expectParseError(
    "Legacy binary .doc OLE2 rejected cleanly",
    () => parseUploadedDocument({ bytes: new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]), filename: "old.doc", label: "resume" }),
    "LEGACY_DOC_UNSUPPORTED"
  );
  await expectParseError(
    "Unsupported extension (.html) rejected cleanly",
    () => parseUploadedDocument({ bytes: new TextEncoder().encode("<html>hi</html>"), filename: "page.html", label: "resume" }),
    "UNSUPPORTED_FORMAT"
  );

  // 5. Extraction provenance & incomplete resume handling (no fabrication!)
  const javaResume = extractResumeDeterministically(JAVA_RESUME_TEXT);
  assert(
    "Resume extraction captures name, skills, explicit years, work experience, projects, education, and certs",
    javaResume.name === "Aarav Mehta" &&
      javaResume.yearsOfExperience.value === 4 &&
      javaResume.yearsOfExperience.source === "explicit" &&
      javaResume.workExperience.length >= 1 &&
      javaResume.projects.some((p) => p.name.includes("LedgerSync")) &&
      javaResume.education.length >= 1 &&
      javaResume.certifications.length >= 1,
    `name=${javaResume.name}, years=${JSON.stringify(javaResume.yearsOfExperience)}`
  );

  const sparseResume = extractResumeDeterministically("Used Python and SQL for data scripts.");
  assert(
    "Incomplete resume does NOT invent name, years, company, education, or certifications",
    sparseResume.name === null &&
      sparseResume.yearsOfExperience.value === null &&
      sparseResume.yearsOfExperience.source === "unknown" &&
      sparseResume.workExperience.length === 0 &&
      sparseResume.projects.length === 0 &&
      sparseResume.education.length === 0 &&
      sparseResume.certifications.length === 0 &&
      sparseResume.warnings.length >= 2
  );

  // 6. JD extraction & missing/unclear JD graceful handling
  const backendJd = extractJobDescriptionDeterministically(BACKEND_JD_TEXT);
  assert(
    "JD extraction splits required vs preferred skills, seniority, experience, company, and responsibilities",
    backendJd.jobTitle === "Senior Backend Engineer" &&
      backendJd.companyName === "Acme Cloud Payments" &&
      backendJd.companySource === "candidate_supplied" &&
      backendJd.seniorityLevel === "senior" &&
      backendJd.experienceRequirements.minYears === 3 &&
      backendJd.requiredSkills.includes("Java") &&
      backendJd.requiredSkills.includes("Microservices") &&
      backendJd.preferredSkills.includes("Kafka") &&
      backendJd.responsibilities.length >= 2,
    JSON.stringify({ title: backendJd.jobTitle, req: backendJd.requiredSkills, pref: backendJd.preferredSkills })
  );

  const missingJd = extractJobDescriptionDeterministically("");
  const unclearJd = extractJobDescriptionDeterministically("Looking for a rockstar teammate.");
  assert(
    "Missing and unclear JDs are handled gracefully with warnings",
    missingJd.provided === false &&
      missingJd.warnings.length >= 1 &&
      unclearJd.isIncomplete === true &&
      unclearJd.warnings.length >= 1
  );

  // 7. Resume-to-JD comparison (never treats keyword mention as expertise!)
  const cmp = compareResumeToJobDescription(javaResume, backendJd);
  const findRow = (req) => cmp.rows.find((r) => r.requirement.toLowerCase() === req.toLowerCase());
  assert(
    "Comparison distinguishes evidence_found, needs_validation (basic/listed-only), and gap accurately",
    findRow("Java")?.assessment === "evidence_found" &&
      findRow("Spring Boot")?.assessment === "evidence_found" &&
      findRow("Microservices")?.assessment === "gap" &&
      findRow("AWS")?.assessment === "needs_validation" &&
      findRow("Kubernetes")?.assessment === "needs_validation" &&
      findRow("Kafka")?.assessment === "gap",
    JSON.stringify(cmp.rows.map((r) => `${r.requirement}:${r.assessment}`))
  );

  // 8. Blueprint sensitivity: changing RESUME changes blueprint; changing JD changes blueprint
  const bpJavaBackend = await analyzeResumeAndJobDescription({
    resumeText: JAVA_RESUME_TEXT,
    jdText: BACKEND_JD_TEXT,
  });
  const bpReactBackend = await analyzeResumeAndJobDescription({
    resumeText: FRONTEND_RESUME_TEXT,
    jdText: BACKEND_JD_TEXT,
  });
  const bpJavaAi = await analyzeResumeAndJobDescription({
    resumeText: JAVA_RESUME_TEXT,
    jdText: AI_JD_TEXT,
  });

  const qSig = (bp) => bp.blueprint.questions.map((q) => q.questionText).join(" || ");
  assert(
    "Changing the RESUME meaningfully changes the personalized blueprint & questions",
    qSig(bpJavaBackend) !== qSig(bpReactBackend) &&
      qSig(bpJavaBackend).includes("LedgerSync") &&
      qSig(bpReactBackend).includes("DesignKit") &&
      bpJavaBackend.comparison.alignmentSummary.evidenceFoundCount > bpReactBackend.comparison.alignmentSummary.evidenceFoundCount
  );
  assert(
    "Changing the JOB DESCRIPTION meaningfully changes the personalized blueprint & questions",
    qSig(bpJavaBackend) !== qSig(bpJavaAi) &&
      qSig(bpJavaBackend).includes("Microservices") &&
      (qSig(bpJavaAi).includes("Python") || qSig(bpJavaAi).includes("FastAPI") || qSig(bpJavaAi).includes("LLMs")) &&
      bpJavaBackend.blueprint.companyDisclaimer === COMPANY_PRACTICE_DISCLAIMER
  );
  assert(
    "Blueprint questions validate actual experience/gaps rather than repeating raw keyword lists",
    bpJavaBackend.blueprint.questions.every((q) => q.questionText.length >= 40 && q.personalizationContext?.validationGoal)
  );

  // 9. End-to-end Hono API tests: upload, privacy, cross-user isolation, sprint, Keep Going, report, delete
  const kv = createMemoryKV();
  const env = { ENVIRONMENT: "test", PREPSPACES_DB: kv };

  await saveAuthSession("tok_user_a", { userId: "usr_p2_a", name: "Aarav", email: "aarav@example.com" }, env);
  await saveAuthSession("tok_user_b", { userId: "usr_p2_b", name: "Maya", email: "maya@example.com" }, env);

  // Multipart PDF upload + pasted JD by User A
  const formA = new FormData();
  formA.append("resume", new File([pdfBytes], "aarav_resume.pdf", { type: "application/pdf" }));
  formA.append("jobDescriptionText", BACKEND_JD_TEXT);
  const upResA = await app.request(
    "http://localhost/api/interviews/personalization/analyze",
    {
      method: "POST",
      headers: { Authorization: "Bearer tok_user_a" },
      body: formA,
    },
    env
  );
  const upBodyA = await upResA.json();
  assert(
    "Multipart PDF resume + JD paste succeeds with no-store header and never stores raw bytes",
    upResA.status === 200 &&
      upResA.headers.get("cache-control")?.includes("no-store") &&
      upBodyA.success === true &&
      upBodyA.profile?.sourceMeta?.rawFilesStored === false &&
      upBodyA.profile?.sourceMeta?.resumeFormat === "pdf" &&
      !JSON.stringify(upBodyA.profile).includes("%PDF-1.4") &&
      upBodyA.profile?.ownerTokenHash === undefined,
    `status=${upResA.status}`
  );

  // Cross-user isolation: User B must NOT see User A's profile
  const getB = await app.request(
    "http://localhost/api/interviews/personalization",
    { headers: { Authorization: "Bearer tok_user_b" } },
    env
  );
  const bodyB = await getB.json();
  assert(
    "Cross-user privacy: User B cannot read User A's resume profile",
    getB.status === 200 && bodyB.exists === false && bodyB.profile === null
  );

  // Guest isolation: Guest A uploads via DOCX, Guest B (guessing Guest A's header without token) gets 403
  const formGuest = new FormData();
  formGuest.append("resume", new File([docxBytes], "maya_resume.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
  const upGuest = await app.request(
    "http://localhost/api/interviews/personalization/analyze",
    {
      method: "POST",
      headers: { "x-guest-session-id": "guest_p2_owner" },
      body: formGuest,
    },
    env
  );
  const guestData = await upGuest.json();
  const stealAttempt = await app.request(
    "http://localhost/api/interviews/personalization",
    { headers: { "x-guest-session-id": "guest_p2_owner" } }, // no secret token!
    env
  );
  const legitGuestGet = await app.request(
    "http://localhost/api/interviews/personalization",
    {
      headers: {
        "x-guest-session-id": "guest_p2_owner",
        "x-personalization-token": guestData.personalizationToken,
      },
    },
    env
  );
  assert(
    "Guest resume profile requires secret token (unauthorized guess blocked with 403)",
    upGuest.status === 200 &&
      Boolean(guestData.personalizationToken) &&
      stealAttempt.status === 403 &&
      legitGuestGet.status === 200 &&
      (await legitGuestGet.json()).exists === true,
    `up=${upGuest.status}, steal=${stealAttempt.status}, legit=${legitGuestGet.status}`
  );

  // Create personalized 3Q/3-min sprint interview for User A
  const createPers = await app.request(
    "http://localhost/api/interviews",
    {
      method: "POST",
      headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: "system-design",
        moduleId: "all",
        role: "Senior Backend Engineer",
        experienceLevel: "intermediate",
        difficulty: "medium",
        sprintMode: true,
        usePersonalization: true,
      }),
    },
    env
  );
  const persSessJson = await createPers.json();
  const persSid = persSessJson.session?.id;
  assert(
    "Personalized interview uses grounded blueprint questions while preserving 3Q/180s sprint and hiding internal state",
    createPers.status === 201 &&
      persSessJson.session.maxQuestions === 3 &&
      persSessJson.session.durationSeconds === 180 &&
      persSessJson.session.personalizationMeta?.active === true &&
      persSessJson.session.adaptiveBlueprint === undefined &&
      persSessJson.session.adaptiveState === undefined &&
      persSessJson.currentQuestion?.generationSource === "personalized-blueprint" &&
      /FinPay|LedgerSync|Java|Spring Boot/i.test(persSessJson.currentQuestion?.questionText || ""),
    `q1=${persSessJson.currentQuestion?.questionText?.slice(0, 120)}`
  );

  // Complete personalized Q1 -> Q2 -> Q3 (milestone) -> Keep Going -> Final Report
  await app.request(`http://localhost/api/interviews/${persSid}/start`, {
    method: "POST",
    headers: { Authorization: "Bearer tok_user_a" },
  }, env);
  await advanceMockQuestionElapsed(persSid, env, 31000);
  const q1Sub = await app.request(`http://localhost/api/interviews/${persSid}/answers`, {
    method: "POST",
    headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
    body: JSON.stringify({
      questionId: persSessJson.currentQuestion.id,
      transcript: "At FinPay I owned the Java and Spring Boot payment retry path using PostgreSQL idempotency keys and Redis caching, balancing latency against consistency trade-offs.",
      inputMode: "typed",
      remainingSeconds: 45,
    }),
  }, env);
  const q1Json = await q1Sub.json();
  await advanceMockQuestionElapsed(persSid, env, 31000);
  const q2Sub = await app.request(`http://localhost/api/interviews/${persSid}/answers`, {
    method: "POST",
    headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
    body: JSON.stringify({
      questionId: q1Json.nextQuestion.id,
      transcript: "We evaluate production trade-offs using observability metrics, clear rollback plans, and failure isolation.",
      inputMode: "typed",
      remainingSeconds: 40,
    }),
  }, env);
  const q2Json = await q2Sub.json();
  await advanceMockQuestionElapsed(persSid, env, 31000);
  const q3Sub = await app.request(`http://localhost/api/interviews/${persSid}/answers`, {
    method: "POST",
    headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
    body: JSON.stringify({
      questionId: q2Json.nextQuestion.id,
      transcript: "Microservices solve independent scaling and fault isolation; I would ramp up incrementally using clear service boundaries.",
      inputMode: "typed",
      remainingSeconds: 35,
    }),
  }, env);
  const q3Json = await q3Sub.json();
  const extRes = await app.request(`http://localhost/api/interviews/${persSid}/extend`, {
    method: "POST",
    headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
    body: JSON.stringify({ extraQuestions: 3 }),
  }, env);
  const extJson = await extRes.json();
  const endRes = await app.request(`http://localhost/api/interviews/${persSid}/end`, {
    method: "POST",
    headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
    body: JSON.stringify({ reason: "USER_ENDED" }),
  }, env);
  const endJson = await endRes.json();

  assert(
    "Personalized session preserves Q1-Q3 sprint milestone, Keep Going (/extend -> 6Q/360s), and final report compatibility",
    q1Sub.status === 200 &&
      q2Sub.status === 200 &&
      q3Sub.status === 200 &&
      q3Json.sprintMilestoneReached === true &&
      q3Json.nextQuestion === null &&
      extRes.status === 200 &&
      extJson.session.maxQuestions === 6 &&
      extJson.session.durationSeconds === 360 &&
      endRes.status === 200 &&
      typeof endJson.report?.overall_score === "number" &&
      endJson.report?.answer_evaluations?.length === 3,
    `q3Mile=${q3Json.sprintMilestoneReached}, extMax=${extJson.session?.maxQuestions}, repScore=${endJson.report?.overall_score}`
  );

  // General interview (without personalization) continues working identically
  const createGeneral = await app.request(
    "http://localhost/api/interviews",
    {
      method: "POST",
      headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: "system-design",
        moduleId: "databases",
        role: "Backend Developer",
        experienceLevel: "intermediate",
        sprintMode: true,
      }),
    },
    env
  );
  const genJson = await createGeneral.json();
  assert(
    "General interview without usePersonalization remains completely unchanged",
    createGeneral.status === 201 &&
      genJson.session.personalizationMeta === null &&
      genJson.currentQuestion?.generationSource !== "personalized-blueprint"
  );

  // DELETE permanently removes User A's stored resume profile
  const delRes = await app.request(
    "http://localhost/api/interviews/personalization",
    { method: "DELETE", headers: { Authorization: "Bearer tok_user_a" } },
    env
  );
  const afterDelGet = await app.request(
    "http://localhost/api/interviews/personalization",
    { headers: { Authorization: "Bearer tok_user_a" } },
    env
  );
  const afterDelKv = await getResumeProfileRecord("usr_p2_a", env);
  assert(
    "DELETE /api/interviews/personalization permanently deletes extracted resume & JD data",
    delRes.status === 200 &&
      (await delRes.json()).deleted === true &&
      (await afterDelGet.json()).exists === false &&
      afterDelKv === null
  );

  // 10. Security: >64KB JSON rejected with 413, CORS preflight allows x-personalization-token, Groq failure falls back cleanly
  const bigJsonRes = await app.request(
    "http://localhost/api/interviews/personalization/analyze",
    {
      method: "POST",
      headers: { Authorization: "Bearer tok_user_a", "Content-Type": "application/json" },
      body: JSON.stringify({ jobDescriptionText: "a".repeat(70 * 1024) }),
    },
    env
  );
  const preflightRes = await app.request(
    "http://localhost/api/interviews/personalization",
    {
      method: "OPTIONS",
      headers: {
        Origin: "https://prepspaces.pages.dev",
        "Access-Control-Request-Method": "DELETE",
        "Access-Control-Request-Headers": "x-personalization-token",
      },
    },
    env
  );
  const csrfBlockedRes = await app.request(
    "http://localhost/api/interviews/personalization",
    {
      method: "DELETE",
      headers: {
        Cookie: `prepspaces_pers_tok=${guestData.personalizationToken}`,
        Origin: "https://evil-site.example",
      },
    },
    env
  );
  let groqAnalyzeCalls = 0;
  const fallbackAnalysis = await analyzeResumeAndJobDescription({
    resumeText: JAVA_RESUME_TEXT,
    jdText: BACKEND_JD_TEXT,
    env: { ...env, GROQ_API_KEY_1: "gsk_fake_test_key" },
    fetchFn: async () => {
      groqAnalyzeCalls++;
      return new Response(JSON.stringify({ error: { message: "rate_limit" } }), { status: 429 });
    },
  });
  assert(
    "Security hardening: >64KB JSON 413, CORS preflight, CSRF on cookie mutations, and Groq 429 deterministic fallback",
    bigJsonRes.status === 413 &&
      preflightRes.status === 204 &&
      String(preflightRes.headers.get("access-control-allow-headers") || "").toLowerCase().includes("x-personalization-token") &&
      csrfBlockedRes.status === 403 &&
      groqAnalyzeCalls >= 1 &&
      fallbackAnalysis.sourceMeta.extractionEngine === "deterministic" &&
      fallbackAnalysis.blueprint.questions.length >= 3,
    `big=${bigJsonRes.status}, opt=${preflightRes.status}, csrf=${csrfBlockedRes.status}, groqCalls=${groqAnalyzeCalls}, eng=${fallbackAnalysis.sourceMeta.extractionEngine}`
  );

  console.log("\n==============================================");
  console.log(`PHASE 2 TOTAL: ${total} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==============================================");
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error("Phase 2 test suite threw error:", err);
  process.exit(1);
});
