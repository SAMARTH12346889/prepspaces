/**
 * Comprehensive Verification Suite: Dynamic Course AI Question Generation,
 * Semantic Deduplication, Adaptive Follow-ups, and Groq Failure Fallbacks.
 */

import app from "../backend/src/index.js";
import {
  createSession,
  submitAnswer,
  extendSessionQuestions,
  endSession,
} from "../backend/src/services/interviewService.js";
import {
  normalizeQuestionText,
  isQuestionDuplicateOrSimilar,
  generateCourseSpecificFallbackQuestions,
  generateQuestionWithGroq,
} from "../backend/src/services/aiQuestionGenerator.js";
import { saveSession } from "../backend/src/services/storageService.js";
import { buildDynamicCourseDescriptor } from "../backend/src/config/courseInterviewConfig.js";
import {
  allocateInterviewQuestions,
  generateDynamicFollowUp,
} from "../src/services/questionBankService.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

let passed = 0;
let failed = 0;

function assert(desc, condition, detail = "") {
  if (condition) {
    passed++;
    console.log(`  ✓ ${desc}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${desc}${detail ? ` -> ${detail}` : ""}`);
  }
}

function makeKVStore() {
  const map = new Map();
  return {
    async get(k, opts) {
      const val = map.get(k);
      if (val === undefined) return null;
      if (opts?.type === "json" || opts === "json") {
        try {
          return typeof val === "string" ? JSON.parse(val) : val;
        } catch {
          return null;
        }
      }
      return typeof val === "string" ? val : JSON.stringify(val);
    },
    async put(k, v) {
      map.set(k, typeof v === "string" ? v : JSON.stringify(v));
    },
    async delete(k) {
      map.delete(k);
    },
  };
}

function makeAssetsEnv(coursesList = []) {
  return {
    ENVIRONMENT: "test",
    PREPSPACES_DB: makeKVStore(),
    GROQ_API_KEY_1: "gsk_live_test_mock_key_001",
    ASSETS: {
      async fetch(url) {
        const href = String(url?.url || url || "");
        if (href.includes("courses-manifest.json") || href.endsWith("/courses.json") || href.includes("/courses.json")) {
          return new Response(JSON.stringify(coursesList), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        for (const c of coursesList) {
          if (href.includes(`/${c.id}/course.json`)) {
            return new Response(JSON.stringify(c), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }
          if (href.includes(`/${c.id}/modules.json`)) {
            return new Response(JSON.stringify(c.modules || []), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }
        }
        return new Response("Not Found", { status: 404 });
      },
    },
  };
}

function createGroqResponse(payloadObj, status = 200) {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content: JSON.stringify(payloadObj) } }],
    }),
    { status, headers: { "Content-Type": "application/json" } }
  );
}

function createEvalResponse(score = 7) {
  return createGroqResponse({
    scores: {
      relevance: score,
      technical_correctness: score,
      depth: score,
      clarity: score + 1,
      communication: score + 1,
    },
    feedback: "Solid reasoning with room to dive deeper into edge cases.",
    coveredPoints: ["Core architecture"],
    missedPoints: ["Failure recovery tradeoffs"],
  });
}

async function run() {
  console.log("=== DYNAMIC COURSE AI GENERATION & DEDUP TEST SUITE ===\n");

  // -------------------------------------------------------------------------
  // 1. Semantic & Normalized Duplicate Prevention Unit Checks
  // -------------------------------------------------------------------------
  console.log("1. Normalized & Semantic Duplicate Detection...");
  assert(
    "normalizeQuestionText strips punctuation and normalizes casing",
    normalizeQuestionText("  What is Comptime Execution in Zig?! ") === "what is comptime execution in zig"
  );
  assert(
    "isQuestionDuplicateOrSimilar detects exact normalized duplicate",
    isQuestionDuplicateOrSimilar(
      "What is Comptime Execution in Zig?!",
      ["what is comptime execution in zig"]
    )
  );
  assert(
    "isQuestionDuplicateOrSimilar catches reworded paraphrase",
    isQuestionDuplicateOrSimilar(
      "In Zig systems, how do arena allocators avoid memory leaks under failure?",
      ["How do arena allocators prevent memory leaks during failure in Zig systems?"]
    )
  );
  assert(
    "isQuestionDuplicateOrSimilar allows genuinely distinct question",
    !isQuestionDuplicateOrSimilar(
      "How does C ABI struct alignment differ between packed and extern structs in Zig?",
      ["How do arena allocators prevent memory leaks during failure in Zig systems?"]
    )
  );

  // -------------------------------------------------------------------------
  // 2. Dynamically Added Course via Worker ASSETS & Custom Metadata HTTP Flow
  // -------------------------------------------------------------------------
  console.log("\n2. Newly Added Courses via Worker ASSETS & HTTP API...");
  const dynamicAssetsCourse = {
    id: "zig-systems-2026",
    title: "Zig Systems Programming",
    description: "Comptime metaprogramming, explicit memory allocators, and zero-overhead C ABI interop",
    modules: [
      { id: "M01", title: "Comptime Metaprogramming", subtopics: [{ id: "st1", title: "Compile-Time Type Reflection" }] },
      { id: "M02", title: "Explicit Allocators", subtopics: [{ id: "st2", title: "Arena vs FixedBufferAllocator" }] },
      { id: "M03", title: "C ABI Interop", subtopics: [{ id: "st3", title: "Extern Structs & Sentinels" }] },
    ],
  };
  const assetsEnvNoKeys = {
    ...makeAssetsEnv([dynamicAssetsCourse]),
    GROQ_API_KEY_1: undefined,
  };

  // Scenario 8 guard: bare invalid courseId without metadata must still 400
  const invalidRes = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: "non-existent-course" }),
    },
    assetsEnvNoKeys
  );
  assert("Bare invalid courseId still returns HTTP 400", invalidRes.status === 400, `got ${invalidRes.status}`);

  // Worker ASSETS newly added course succeeds without any static bank entry
  const assetsCreateRes = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: "zig-systems-2026",
        experienceLevel: "senior",
        difficulty: "hard",
        interviewRound: "system-design",
      }),
    },
    assetsEnvNoKeys
  );
  const assetsCreateData = await assetsCreateRes.json();
  const assetsQs = assetsCreateData?.session?.questions || [];
  assert("ASSETS-loaded new course returns HTTP 201", assetsCreateRes.status === 201, `got ${assetsCreateRes.status}`);
  assert("ASSETS-loaded course allocates 7 questions", assetsQs.length === 7, `got ${assetsQs.length}`);

  const assetsUniqueNorms = new Set(assetsQs.map((q) => normalizeQuestionText(q.questionText)));
  assert("ASSETS course all 7 questions are distinct", assetsUniqueNorms.size === 7, `unique=${assetsUniqueNorms.size}`);

  const mentionsZigCourse = assetsQs.every((q) => {
    const t = `${q.questionText} ${q.topic} ${q.moduleTitle}`.toLowerCase();
    return t.includes("zig") || t.includes("comptime") || t.includes("allocator") || t.includes("abi");
  });
  assert("ASSETS course questions are genuinely tailored to Zig course/modules", mentionsZigCourse);

  // Also test inline custom course creation + authenticated multi-turn + extend via HTTP
  const authToken = "tok_dynamic_test_user";
  await saveSession(
    authToken,
    { userId: "usr_dynamic_test", name: "Test Candidate", email: "candidate@prepspaces.test" },
    assetsEnvNoKeys
  );
  const customCreateRes = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        courseId: "quantum-comp-101",
        courseTitle: "Quantum Computing Fundamentals",
        courseDescription: "Qubits, quantum gates, entanglement, and stabilizer error correction",
        modules: [
          { id: "Q01", title: "Qubits & Bloch Sphere" },
          { id: "Q02", title: "Quantum Gates & Circuits" },
          { id: "Q03", title: "Stabilizer Error Correction" },
        ],
        experienceLevel: "intermediate",
        difficulty: "medium",
        interviewRound: "technical",
        maxQuestions: 5,
      }),
    },
    assetsEnvNoKeys
  );
  const customData = await customCreateRes.json();
  const customId = customData?.session?.id;
  assert("Inline custom course creates session (HTTP 201)", customCreateRes.status === 201 && Boolean(customId));

  // Start, submit answers, extend session, and confirm zero repeats across whole conversation
  await app.request(`/api/interviews/${customId}/start`, {
    method: "POST",
    headers: { Authorization: `Bearer ${authToken}` },
  }, assetsEnvNoKeys);
  const observedHttpQuestions = [customData.session.questions[0].questionText];

  for (let i = 0; i < 4; i++) {
    await advanceMockQuestionElapsed(customId, assetsEnvNoKeys, 31000);
    const sesRes = await app.request(`/api/interviews/${customId}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${authToken}` },
    }, assetsEnvNoKeys);
    const sesJson = await sesRes.json();
    const currentQ = sesJson.session.questions[sesJson.session.currentQuestionIndex];
    const ansRes = await app.request(
      `/api/interviews/${customId}/answers`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          questionId: currentQ.id,
          transcript: `For ${currentQ.topic}, coherent superposition degrades due to decoherence, requiring stabilizer syndrome measurements and fault-tolerant gate decomposition.`,
          inputMode: "voice",
        }),
      },
      assetsEnvNoKeys
    );
    const ansJson = await ansRes.json();
    assert(`Custom course HTTP answer turn ${i + 1} succeeds`, ansRes.status === 200);
    if (ansJson.nextQuestion?.questionText) {
      observedHttpQuestions.push(ansJson.nextQuestion.questionText);
    }
  }

  const extendRes = await app.request(
    `/api/interviews/${customId}/extend`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ extraQuestions: 2 }),
    },
    assetsEnvNoKeys
  );
  const extendJson = await extendRes.json();
  const extendedSlots = extendJson?.addedQuestions?.length ? extendJson.addedQuestions : extendJson?.unlockedQuestions || [];
  assert(
    "Extended custom course session expands maxQuestions to 7 with 2 fresh slots",
    extendRes.status === 200 && extendJson?.session?.maxQuestions === 7 && extendedSlots.length === 2,
    `status=${extendRes.status}, max=${extendJson?.session?.maxQuestions}, slots=${extendedSlots.length}`
  );
  for (const aq of extendedSlots) {
    observedHttpQuestions.push(aq.questionText);
  }
  const uniqueHttpNorms = new Set(observedHttpQuestions.map(normalizeQuestionText));
  assert(
    "Zero duplicate questions across initial, multi-turn answers, and extended slots",
    uniqueHttpNorms.size === observedHttpQuestions.length,
    `${uniqueHttpNorms.size}/${observedHttpQuestions.length}`
  );

  // -------------------------------------------------------------------------
  // 3. New Session Freshness Across Consecutive Sessions (Scenario 4)
  // -------------------------------------------------------------------------
  console.log("\n3. Cross-Session Question Freshness...");
  const s1Res = await createSession({
    userId: "candidate-freshness-check",
    courseObj: dynamicAssetsCourse,
    courseId: dynamicAssetsCourse.id,
    maxQuestions: 5,
    env: assetsEnvNoKeys,
  });
  // Complete Q1 so session history stores asked fingerprints/texts on end or answer
  await advanceMockQuestionElapsed(s1Res.id, assetsEnvNoKeys, 31000);
  await submitAnswer({
    sessionId: s1Res.id,
    questionId: s1Res.questions[0].id,
    transcript: "Comptime lets Zig evaluate types and bounds at compile time without preprocessor macros.",
    env: assetsEnvNoKeys,
    bypassGuestCap: true,
  });
  await endSession({ sessionId: s1Res.id, env: assetsEnvNoKeys });

  const s2Res = await createSession({
    userId: "candidate-freshness-check",
    courseObj: dynamicAssetsCourse,
    courseId: dynamicAssetsCourse.id,
    maxQuestions: 5,
    env: assetsEnvNoKeys,
  });
  const s1Texts = new Set(s1Res.questions.map((q) => normalizeQuestionText(q.questionText)));
  const s2Texts = s2Res.questions.map((q) => normalizeQuestionText(q.questionText));
  const crossOverlap = s2Texts.filter((t) => s1Texts.has(t)).length;
  assert(
    "Second session for same user generates full fresh 7-question set",
    s2Res.questions.length === 7 &&
      crossOverlap === 0 &&
      s2Res.questions[0].questionText !== s1Res.questions[0].questionText,
    `len=${s2Res.questions.length}, overlap=${crossOverlap}`
  );

  // -------------------------------------------------------------------------
  // 4. Live Groq AI Generation, Context Propagation & Follow-Ups (Scenarios 5 & 6)
  // -------------------------------------------------------------------------
  console.log("\n4. Live Groq Generation, Prompt Context, Difficulty/Round & Follow-ups...");
  const capturedPayloads = [];
  let groqCallCounter = 0;

  const liveGroqFetch = async (_url, init) => {
    groqCallCounter += 1;
    const body = JSON.parse(init.body);
    const sys = body.messages?.[0]?.content || "";
    const userPayload = JSON.parse(body.messages?.[1]?.content || "{}");
    capturedPayloads.push({ sys, userPayload });

    // Evaluation calls come from aiEvaluationService
    if (sys.includes("scoring") || sys.includes("rubric") || userPayload.transcript !== undefined || String(init.body).includes("Candidate Transcript")) {
      return createEvalResponse(7);
    }

    // Question generation calls come from aiQuestionGenerator
    const qNum = userPayload.question_number || groqCallCounter;
    if (userPayload.is_follow_up) {
      return createGroqResponse({
        topic: "Allocator Alignment Under Memory Pressure",
        subtopic: "PageAllocator vs ArenaAllocator",
        difficulty: userPayload.difficulty || "hard",
        questionType: "follow-up",
        question: `Building on your answer about comptime and allocators, how does Zig's ArenaAllocator reset strategy avoid fragmentation during burst requests?`,
        expectedPoints: ["Explain retain_capacity vs free_all", "Discuss fragmentation under burst allocation"],
        keywords: ["arena", "fragmentation", "reset", "allocator"],
        context: "Deep follow-up probing memory lifetime bounds.",
      });
    }

    return createGroqResponse({
      topic: `Dynamic Zig Concept #${qNum}`,
      subtopic: `Zig Runtime #${qNum}`,
      difficulty: userPayload.difficulty || "hard",
      questionType: "system-design",
      question: `In ${userPayload.course_title}, how would you design a zero-copy parser using comptime reflection and explicit allocator passing for ${userPayload.difficulty} ${userPayload.interview_round} workloads (step ${qNum})?`,
      expectedPoints: ["Pass std.mem.Allocator explicitly", "Use @typeInfo at comptime", "Avoid hidden allocations"],
      keywords: ["zig", "comptime", "allocator", "zero-copy"],
      context: "Assesses Zig memory ownership and comptime design.",
    });
  };

  const groqEnv = {
    ENVIRONMENT: "test",
    PREPSPACES_DB: null,
    GROQ_API_KEY_1: "gsk_live_test_mock_key_001",
  };

  const groqSessionRes = await createSession({
    userId: "groq-candidate-1",
    courseObj: dynamicAssetsCourse,
    courseId: dynamicAssetsCourse.id,
    experienceLevel: "staff",
    difficulty: "expert",
    interviewRound: "coding",
    role: "Systems Architect",
    maxQuestions: 4,
    fetchFn: liveGroqFetch,
    env: groqEnv,
  });

  const qGenCallsInit = capturedPayloads.filter((p) => p.userPayload?.course_title);
  assert(
    "createSession invokes Groq to generate fresh AI Q1 for custom course",
    qGenCallsInit.length >= 1 && groqSessionRes.questions[0].generationSource === "groq-ai"
  );
  assert(
    "Groq prompt carries course_title, difficulty, experience_level & interview_round",
    qGenCallsInit[0].userPayload.course_title === "Zig Systems Programming" &&
      qGenCallsInit[0].userPayload.difficulty === "expert" &&
      qGenCallsInit[0].userPayload.experience_level === "expert" &&
      qGenCallsInit[0].userPayload.interview_round === "coding"
  );

  // Submit detailed technical answer triggering follow-up or next adaptive Groq question
  await advanceMockQuestionElapsed(groqSessionRes.id, groqEnv, 31000);
  const turn2Res = await submitAnswer({
    sessionId: groqSessionRes.id,
    questionId: groqSessionRes.questions[0].id,
    transcript:
      "In Zig, passing std.mem.Allocator as an explicit parameter lets callers choose ArenaAllocator for request-scoped lifetimes or FixedBufferAllocator for hard real-time budgets, while @typeInfo lets us validate struct layouts cleanly at comptime.",
    fetchFn: liveGroqFetch,
    env: groqEnv,
    bypassGuestCap: true,
  });

  const qGenCallTurn2 = capturedPayloads.filter((p) => p.userPayload?.candidate_last_answer);
  assert(
    "submitAnswer passes candidate_last_answer and previous_questions_do_not_repeat to Groq",
    qGenCallTurn2.length >= 1 &&
      Array.isArray(qGenCallTurn2[0].userPayload.previous_questions_do_not_repeat) &&
      qGenCallTurn2[0].userPayload.previous_questions_do_not_repeat.length >= 1
  );
  assert(
    "Turn 2 generated live groq-ai follow-up/next question without repeating Q1",
    turn2Res.nextQuestion?.generationSource === "groq-ai" &&
      normalizeQuestionText(turn2Res.nextQuestion.questionText) !==
        normalizeQuestionText(groqSessionRes.questions[0].questionText)
  );

  // -------------------------------------------------------------------------
  // 5. Duplicate Rejection & Retry Logic inside generateQuestionWithGroq
  // -------------------------------------------------------------------------
  console.log("\n5. Groq Duplicate Rejection + Retry & All-Duplicate Fallback...");
  const priorQ = "How does Zig handle explicit error unions with catch and try blocks?";
  let retryAttempt = 0;
  const dupRetryFetch = async () => {
    retryAttempt += 1;
    if (retryAttempt === 1) {
      // Exact duplicate of priorQ
      return createGroqResponse({
        topic: "Error Handling",
        question: "How does Zig handle explicit error unions with catch and try blocks?",
      });
    }
    if (retryAttempt === 2) {
      // Paraphrased semantic duplicate of priorQ
      return createGroqResponse({
        topic: "Error Unions",
        question: "In Zig, how do explicit error unions work when using try and catch blocks?",
      });
    }
    // Fresh non-duplicate question on attempt 3
    return createGroqResponse({
      topic: "Errdefer Cleanup",
      question: "Why does Zig provide errdefer alongside defer for transactional resource cleanup?",
      expectedPoints: ["Runs only on error return path"],
      keywords: ["errdefer", "defer", "cleanup"],
    });
  };

  const retryOut = await generateQuestionWithGroq({
    course: dynamicAssetsCourse,
    previousQuestions: [priorQ],
    fetchFn: dupRetryFetch,
    env: groqEnv,
    maxRetries: 2,
  });
  assert(
    "Duplicate & paraphrase rejected on attempts 1-2; fresh Q accepted on attempt 3",
    retryOut.ok === true && retryOut.attempts === 3 && retryOut.question.questionText.includes("errdefer"),
    `ok=${retryOut.ok}, attempts=${retryOut.attempts}`
  );

  const alwaysDupFetch = async () =>
    createGroqResponse({
      topic: "Error Handling",
      question: "How does Zig handle explicit error unions with catch and try blocks?",
    });
  const alwaysDupOut = await generateQuestionWithGroq({
    course: dynamicAssetsCourse,
    previousQuestions: [priorQ],
    fetchFn: alwaysDupFetch,
    env: groqEnv,
    maxRetries: 1,
  });
  assert(
    "When all retries return duplicates, generateQuestionWithGroq rejects safely",
    alwaysDupOut.ok === false && alwaysDupOut.reason === "duplicate-after-retries",
    `reason=${alwaysDupOut.reason}`
  );

  // -------------------------------------------------------------------------
  // 6. Simulated Groq Failures (500, 429, Empty, Malformed JSON, Timeout) (Scenario 7)
  // -------------------------------------------------------------------------
  console.log("\n6. Simulated Groq Failure Resilience & Course Fallback...");
  const failureModes = [
    {
      name: "HTTP 500 server error",
      fetchFn: async () => new Response("Internal Server Error", { status: 500 }),
    },
    {
      name: "HTTP 429 rate limit",
      fetchFn: async () => new Response(JSON.stringify({ error: { message: "Rate limit exceeded" } }), { status: 429 }),
    },
    {
      name: "Empty completion string",
      fetchFn: async () => new Response(JSON.stringify({ choices: [{ message: { content: "" } }] }), { status: 200 }),
    },
    {
      name: "Malformed non-JSON completion",
      fetchFn: async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: "Here is a non-json prose sentence." } }] }), {
          status: 200,
        }),
    },
    {
      name: "Network timeout / AbortError",
      fetchFn: async () => {
        const err = new Error("Aborted due to timeout");
        err.name = "AbortError";
        throw err;
      },
    },
  ];

  for (const mode of failureModes) {
    const failedRes = await generateQuestionWithGroq({
      course: dynamicAssetsCourse,
      previousQuestions: [priorQ],
      fetchFn: mode.fetchFn,
      env: groqEnv,
      maxRetries: 0,
    });
    assert(`generateQuestionWithGroq fails cleanly on ${mode.name}`, failedRes.ok === false);

    // End-to-end session answer under failure mode recovers without repeating Q1
    const resilientSession = await createSession({
      userId: `fail-test-${mode.name}`,
      courseObj: dynamicAssetsCourse,
      courseId: dynamicAssetsCourse.id,
      maxQuestions: 3,
      fetchFn: mode.fetchFn,
      env: groqEnv,
    });
    assert(
      `createSession falls back cleanly to course-specific bank on ${mode.name}`,
      resilientSession.questions.length === 7 &&
        resilientSession.maxQuestions === 3 &&
        resilientSession.questions[0].generationSource === "course-dynamic-fallback"
    );

    await advanceMockQuestionElapsed(resilientSession.id, groqEnv, 31000);
    const turnRes = await submitAnswer({
      sessionId: resilientSession.id,
      questionId: resilientSession.questions[0].id,
      transcript: "We pass allocators explicitly in Zig so memory ownership boundaries stay deterministic.",
      fetchFn: mode.fetchFn,
      env: groqEnv,
      bypassGuestCap: true,
    });
    assert(
      `submitAnswer never repeats Q1 when Groq encounters ${mode.name}`,
      Boolean(turnRes.nextQuestion?.questionText) &&
        normalizeQuestionText(turnRes.nextQuestion.questionText) !==
          normalizeQuestionText(resilientSession.questions[0].questionText)
    );
  }

  // -------------------------------------------------------------------------
  // 7. Client Offline Question Bank Service + Existing Courses Regression
  // -------------------------------------------------------------------------
  console.log("\n7. Client-Side Offline Allocator & Existing Courses Verification...");
  const clientRustQs = allocateInterviewQuestions({
    count: 10,
    courseId: "rust-programming",
    moduleId: "all",
    allowReuse: true,
  });
  const clientUnique = new Set(clientRustQs.map((q) => normalizeQuestionText(q.questionText)));
  assert(
    "Client allocateInterviewQuestions yields 10 unique questions for rust-programming",
    clientRustQs.length === 10 && clientUnique.size === 10,
    `${clientUnique.size}/10`
  );

  const followUp1 = generateDynamicFollowUp(clientRustQs[0], "I borrow values using references and lifetimes.", []);
  const followUp2 = generateDynamicFollowUp(clientRustQs[0], "Still tracking lifetime bounds.", [followUp1]);
  assert(
    "generateDynamicFollowUp produces distinct follow-ups without repeating previous question",
    normalizeQuestionText(followUp1) !== normalizeQuestionText(clientRustQs[0].questionText) &&
      normalizeQuestionText(followUp2) !== normalizeQuestionText(followUp1)
  );

  // Verify buildDynamicCourseDescriptor preserves title and builds usable modules
  const bareCustom = buildDynamicCourseDescriptor({
    courseId: "robotics-ros2",
    courseTitle: "ROS2 Robotics Middleware",
  });
  const fallbackForBare = generateCourseSpecificFallbackQuestions({ course: bareCustom, count: 5 });
  assert(
    "Fallback generator builds 5 unique course-specific Qs even from minimal title-only course",
    fallbackForBare.length === 5 &&
      new Set(fallbackForBare.map((q) => normalizeQuestionText(q.questionText))).size === 5 &&
      fallbackForBare.every((q) => q.questionText.includes("ROS2 Robotics Middleware"))
  );

  // Scenario 8: Existing courses & company simulations regression check
  for (const existingCourse of ["ai-engineering", "react-js", "google"]) {
    const extRes = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: existingCourse, maxQuestions: 5 }),
      },
      assetsEnvNoKeys
    );
    const extJson = await extRes.json();
    const qs = extJson?.session?.questions || [];
    const uniq = new Set(qs.map((q) => normalizeQuestionText(q.questionText)));
    assert(
      `Existing course '${existingCourse}' allocates 7 unique questions with maxQuestions=5`,
      extRes.status === 201 &&
        qs.length === 7 &&
        uniq.size === 7 &&
        extJson?.session?.maxQuestions === 5,
      `status=${extRes.status}, len=${qs.length}, uniq=${uniq.size}, max=${extJson?.session?.maxQuestions}`
    );
  }

  // Summary
  console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error("FATAL TEST ERROR:", err);
  process.exit(1);
});
