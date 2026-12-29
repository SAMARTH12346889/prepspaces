import app from "../backend/src/index.js";
import { InterviewCoordinatorDO } from "../backend/src/durableObjects/InterviewCoordinatorDO.js";
import { saveSession as saveAuthSession } from "../backend/src/services/storageService.js";
import { grantDevTestPremium } from "../backend/src/services/entitlementService.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

function createMemoryKV() {
  const map = new Map();
  return {
    async get(key, opt) {
      const val = map.get(key) ?? null;
      if (val === null) return null;
      if (opt === "json" || opt?.type === "json") {
        try {
          return JSON.parse(val);
        } catch {
          return null;
        }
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
import {
  EXPERIENCE_LEVELS,
  QUESTION_TIME_LIMIT_SECONDS,
  DEFAULT_SPRINT_QUESTIONS,
  MAX_LEVEL_QUESTIONS,
  getExperienceBlueprint,
  mapDifficultyToTier,
} from "../backend/src/config/interviewTaxonomy.js";
import {
  createSession,
  startSession,
  submitAnswer,
  extendSessionQuestions,
  endSession,
} from "../backend/src/services/interviewService.js";
import {
  CentralizedRateLimitAndQueueManager,
} from "../backend/src/services/rateLimitAndKeyManager.js";

let passed = 0;
let failed = 0;

function assert(cond, msg, detail = "") {
  if (cond) {
    passed++;
    console.log(`  ✓ ${msg}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${msg}${detail ? ` -> ${detail}` : ""}`);
  }
}

function countDifficulties(questions = []) {
  const counts = { easy: 0, medium: 0, hard: 0 };
  for (const q of questions) {
    const tier = mapDifficultyToTier(q?.difficulty || "medium");
    counts[tier] = (counts[tier] || 0) + 1;
  }
  return counts;
}

function createSimulatedDO(env = {}) {
  const storageMap = new Map();
  let alarmAt = null;
  const ctx = {
    blockConcurrencyWhile: async (fn) => await fn(),
    storage: {
      get: async (k) => storageMap.get(k) ?? null,
      put: async (k, v) => {
        storageMap.set(k, v);
      },
      getAlarm: async () => alarmAt,
      setAlarm: async (ts) => {
        alarmAt = ts;
      },
    },
  };
  const coordinatorDo = new InterviewCoordinatorDO(ctx, env);
  return {
    mgr: coordinatorDo.manager,
    idFromName: (name) => name,
    get: () => ({
      fetch: async (url, init) => await coordinatorDo.fetch(new Request(url, init)),
    }),
  };
}

function createGroqAndWorkersAIMockEnv(kv, { groqFailMode = null, workersAiHealthy = true } = {}) {
  const tokenMeter = { groqRequests: 0, inputTokens: 0, outputTokens: 0, totalTokens: 0, workersAiRequests: 0 };
  const env = {
    ENVIRONMENT: "test",
    PREPSPACES_DB: kv,
    GROQ_API_KEY_1: "gsk_test_slot_1_000001",
    GROQ_API_KEY_2: "gsk_test_slot_2_000002",
    GROQ_API_KEY_3: "gsk_test_slot_3_000003",
    GROQ_API_KEY_4: "gsk_test_slot_4_000004",
    GROQ_API_KEY_5: "gsk_test_backup_5_000005",
    AI: {
      run: async () => {
        tokenMeter.workersAiRequests++;
        if (!workersAiHealthy) throw new Error("Workers AI down");
        return {
          response: JSON.stringify({
            rating_0_4: 3,
            score_100: 78,
            rating_label: "Strong",
            dimension_scores: {
              technical_accuracy: 3,
              problem_solving: 3,
              completeness_depth: 3,
              practical_application: 3,
              architecture_scalability: 3,
              tradeoffs_reasoning: 3,
              correctness_edge_cases: 3,
              complexity_efficiency: 3,
              code_clarity: 3,
              conceptual_depth: 3,
              practical_reasoning: 3,
              completeness: 3,
              communication_clarity: 4,
            },
            strengths: ["Workers AI evaluated core architectural concepts cleanly."],
            missing_concepts: ["Quantify tail-latency budget under peak failover."],
            improvements: ["Add p99 SLA metrics to support the chosen architecture."],
            feedback: "Solid structured technical answer evaluated via Workers AI fallback.",
            reasoning: "Accurate reasoning across primary technical concepts.",
            evidence: ["Named key architecture components cleanly"],
            reference_answer: "A complete response details architecture, trade-offs, and quantitative SLO checks.",
            why_reference_is_stronger: "Connects mechanism with explicit metrics and failure bounds.",
            concept_tags: ["Architecture", "Trade-offs"],
            performance_summary: "Consistent technical performance via fallback synthesis.",
            key_strengths: ["Clear systems decomposition"],
            key_weaknesses: ["Deepen failure-mode metrics"],
            executive_verdict: "Ready for next tier with deeper edge-case framing.",
          }),
        };
      },
    },
  };
  const coordinatorBinding = createSimulatedDO(env);
  env.INTERVIEW_COORDINATOR = coordinatorBinding;

  const mockFetch = async (url, init = {}) => {
    const urlStr = String(url);
    if (!urlStr.includes("api.groq.com")) {
      return new Response("Not Found", { status: 404 });
    }
    if (groqFailMode === "429_org") {
      return new Response(
        JSON.stringify({ error: { message: "Organization rate limit exceeded (TPM/TPD)." } }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "retry-after": "60",
            "groq-organization": "org_shared_prepspaces",
          },
        }
      );
    }
    tokenMeter.groqRequests++;
    const bodyObj = init?.body ? JSON.parse(init.body) : {};
    const sysLen = bodyObj.messages?.[0]?.content?.length || 0;
    const usrLen = bodyObj.messages?.[1]?.content?.length || 0;
    const estIn = Math.ceil((sysLen + usrLen) / 4);
    const isSynth = (bodyObj.messages?.[0]?.content || "").includes("coaching synthesizer");
    const estOut = isSynth ? 240 : 210;
    tokenMeter.inputTokens += estIn;
    tokenMeter.outputTokens += estOut;
    tokenMeter.totalTokens += estIn + estOut;

    const payload = isSynth
      ? {
          performance_summary: "Strong multi-level mastery across core engineering and architecture fundamentals.",
          key_strengths: ["Articulates trade-offs clearly", "Connects architecture to scalability"],
          key_weaknesses: ["Quantify tail latency and failure blast radius more tightly"],
          executive_verdict: "Demonstrates dependable technical fluency across difficulty tiers.",
          module_rationales: {},
        }
      : {
          rating_0_4: 3,
          rating_label: "Strong",
          dimension_scores: {
            technical_accuracy: 3,
            problem_solving: 3,
            completeness_depth: 3,
            practical_application: 3,
            architecture_scalability: 3,
            tradeoffs_reasoning: 3,
            correctness_edge_cases: 3,
            complexity_efficiency: 3,
            code_clarity: 3,
            conceptual_depth: 3,
            practical_reasoning: 3,
            completeness: 3,
            communication_clarity: 4,
          },
          strengths: ["Accurately explains mechanism and practical trade-offs"],
          missing_concepts: ["Explicitly state p99 latency and bounded backoff behavior"],
          improvements: ["Support design choices with measurable production numbers"],
          feedback: "Strong explanation covering core mechanism and practical trade-offs.",
          evidence: ["Identified core architecture mechanisms cleanly"],
          reference_answer: "Strong production answers detail core mechanism, edge-case bounds, and measurable SLO impact.",
          why_reference_is_stronger: "Explicitly ties technical choices to production constraints.",
          concept_tags: ["Systems Architecture", "Reliability"],
          follow_up_question: null,
        };

    return new Response(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify(payload) } }],
        usage: { prompt_tokens: estIn, completion_tokens: estOut, total_tokens: estIn + estOut },
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "groq-organization": "org_shared_prepspaces",
          "x-ratelimit-limit-requests": "1000",
          "x-ratelimit-remaining-requests": String(Math.max(0, 999 - tokenMeter.groqRequests)),
          "x-ratelimit-limit-tokens": "12000",
          "x-ratelimit-remaining-tokens": "10500",
        },
      }
    );
  };

  return { env, mockFetch, tokenMeter, coord: coordinatorBinding };
}

async function runTests() {
  console.log("=== FOUR-LEVEL PREPSPACES AI INTERVIEW SYSTEM VERIFICATION ===");

  // -------------------------------------------------------------------------
  // 1. Blueprint Constants & Experience Level Difficulty Allocation
  // -------------------------------------------------------------------------
  console.log("\n1. Approved Four Experience-Level Blueprints & Difficulty Distributions...");
  assert(QUESTION_TIME_LIMIT_SECONDS === 60, "QUESTION_TIME_LIMIT_SECONDS is 60");
  assert(DEFAULT_SPRINT_QUESTIONS === 3, "DEFAULT_SPRINT_QUESTIONS is 3");
  assert(MAX_LEVEL_QUESTIONS === 8, "MAX_LEVEL_QUESTIONS is 8");

  const expectedLevels = [
    { id: "beginner", total: 5, keepGoing: 2, dur: 300, dist: { easy: 3, medium: 2, hard: 0 } },
    { id: "intermediate", total: 6, keepGoing: 3, dur: 360, dist: { easy: 2, medium: 3, hard: 1 } },
    { id: "advanced", total: 7, keepGoing: 4, dur: 420, dist: { easy: 1, medium: 3, hard: 3 } },
    { id: "expert", total: 8, keepGoing: 5, dur: 480, dist: { easy: 1, medium: 2, hard: 5 } },
  ];

  for (const spec of expectedLevels) {
    const bp = getExperienceBlueprint(spec.id);
    assert(
      bp.totalQuestions === spec.total &&
        bp.keepGoingQuestions === spec.keepGoing &&
        bp.durationSeconds === spec.dur &&
        bp.difficultyDistribution.easy === spec.dist.easy &&
        bp.difficultyDistribution.medium === spec.dist.medium &&
        bp.difficultyDistribution.hard === spec.dist.hard &&
        bp.slotDifficultySequence.length === spec.total,
      `Blueprint '${spec.id}': ${spec.total}Q (${spec.dist.easy}E/${spec.dist.medium}M/${spec.dist.hard}H), Keep Going=+${spec.keepGoing}, ${spec.dur}s`
    );
  }

  // Verify single-module sessions also maintain exact distribution across all 4 levels
  const modKV = createMemoryKV();
  for (const spec of expectedLevels) {
    const s = await createSession({
      userId: `usr_mod_${spec.id}`,
      courseId: "ai-engineering",
      moduleId: "M04",
      experienceLevel: spec.id,
      sprintMode: true,
      env: { PREPSPACES_DB: modKV },
    });
    const dist = countDifficulties(s.questions);
    const uniq = new Set(s.questions.map((q) => q.questionText.toLowerCase()));
    assert(
      s.questions.length === spec.total &&
        s.maxQuestions === 3 &&
        s.levelTotalQuestions === spec.total &&
        dist.easy === spec.dist.easy &&
        dist.medium === spec.dist.medium &&
        dist.hard === spec.dist.hard &&
        uniq.size === spec.total,
      `Single-module M04 '${spec.id}' allocates ${spec.total} unique Qs matching exact (${dist.easy}E/${dist.medium}M/${dist.hard}H)`
    );
  }

  // -------------------------------------------------------------------------
  // 2. Full E2E All-4-Level Flows + Groq Token & Request Measurements
  // -------------------------------------------------------------------------
  console.log("\n2. E2E Initial 3Q Sprint -> Keep Going -> Report + Token Measurements per Level...");
  const measuredConsumption = {};

  for (const spec of expectedLevels) {
    const kv = createMemoryKV();
    const { env, tokenMeter, mockFetch } = createGroqAndWorkersAIMockEnv(kv);
    const prevFetch = globalThis.fetch;
    globalThis.fetch = mockFetch;

    try {
      const userTok = `tok_${spec.id}`;
      await saveAuthSession(userTok, { userId: `usr_${spec.id}`, email: `${spec.id}@test.com`, name: spec.id }, env);
      if (spec.id !== "beginner") {
        await grantDevTestPremium({ userId: `usr_${spec.id}`, env });
      }

      // Step A: Create sprint session
      const createRes = await app.request(
        "/api/interviews",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${userTok}` },
          body: JSON.stringify({
            courseId: "system-design",
            moduleId: "all",
            experienceLevel: spec.id,
            sprintMode: true,
          }),
        },
        env
      );
      const createJson = await createRes.json();
      const s = createJson.session;
      const dist = countDifficulties(s.questions);

      assert(
        createRes.status === 201 &&
          s.levelTotalQuestions === spec.total &&
          s.maxQuestions === 3 &&
          s.durationSeconds === 180 &&
          s.plannedDurationSeconds === spec.dur &&
          s.questions.length === spec.total &&
          dist.easy === spec.dist.easy &&
          dist.medium === spec.dist.medium &&
          dist.hard === spec.dist.hard,
        `${spec.id}: Created sprint session (${s.questions.length} pre-allocated [${dist.easy}E/${dist.medium}M/${dist.hard}H], sprint max=3)`
      );

      // Step B: Start session -> check Q1 60s window
      const startRes = await app.request(
        `/api/interviews/${s.id}/start`,
        { method: "POST", headers: { Authorization: `Bearer ${userTok}` } },
        env
      );
      const startJson = await startRes.json();
      assert(
        startRes.status === 200 &&
          startJson.session.questionExpiresAt > Date.now() &&
          startJson.session.questionExpiresAt <= Date.now() + 65000 &&
          startJson.session.questions[0].status === "presented",
        `${spec.id}: Started with Q1 60s questionExpiresAt & PRESENTED status`
      );

      // Step C: Complete initial 3Q sprint (verify 30s lock blocks early submit on Q1 first)
      let currentSession = startJson.session;
      const earlyBlockRes = await app.request(
        `/api/interviews/${s.id}/answers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${userTok}` },
          body: JSON.stringify({
            questionId: currentSession.questions[0].id,
            transcript: "Early answer before 30 seconds elapsed.",
            inputMode: "typed",
          }),
        },
        env
      );
      const earlyBlockJson = await earlyBlockRes.json();
      assert(
        earlyBlockRes.status === 400 &&
          earlyBlockJson.error === "MIN_RESPONSE_TIME_NOT_MET" &&
          earlyBlockJson.message === "Please spend at least 30 seconds answering this question before submitting.",
        `${spec.id}: Q1 blocks API submission <30s with HTTP 400 MIN_RESPONSE_TIME_NOT_MET`
      );

      for (let idx = 0; idx < 3; idx++) {
        await advanceMockQuestionElapsed(s.id, env, 31000);
        const q = currentSession.questions[idx];
        const subRes = await app.request(
          `/api/interviews/${s.id}/answers`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${userTok}` },
            body: JSON.stringify({
              questionId: q.id,
              transcript: `In production systems for ${q.topic}, bounded queues, backpressure, circuit breakers, and idempotency keys maintain reliable p99 latencies and prevent cascading failure.`,
              inputMode: "typed",
              remainingSeconds: 45,
              skipFollowUp: true,
              submissionIdempotencyKey: `idem_${spec.id}_${idx}`,
            }),
          },
          env
        );
        const subJson = await subRes.json();
        currentSession = subJson.session;
        if (idx === 2) {
          assert(
            subRes.status === 200 &&
              subJson.sprintMilestoneReached === true &&
              currentSession.status === "ACTIVE" &&
              !currentSession.report,
            `${spec.id}: Q3 sprint milestone holds ACTIVE cleanly for Keep Going choice`
          );
        } else {
          assert(
            subRes.status === 200 &&
              subJson.nextQuestion?.timeLimitSec === 60 &&
              subJson.nextQuestion?.questionExpiresAt > Date.now(),
            `${spec.id}: Q${idx + 1} -> Q${idx + 2} issues fresh 60s window (no Groq QGen waste)`
          );
        }
      }

      // Step D: Click Keep Going -> unlock remaining N-3 questions & extend time by (N-3)*60s
      const extRes = await app.request(
        `/api/interviews/${s.id}/extend`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${userTok}` },
          body: JSON.stringify({ extraQuestions: spec.keepGoing }),
        },
        env
      );
      const extJson = await extRes.json();
      currentSession = extJson.session;
      assert(
        extRes.status === 200 &&
          currentSession.maxQuestions === spec.total &&
          currentSession.durationSeconds === spec.dur &&
          (extJson.unlockedQuestions?.length || 0) === spec.keepGoing &&
          extJson.nextQuestion?.id === currentSession.questions[3].id &&
          extJson.nextQuestion?.questionExpiresAt > Date.now(),
        `${spec.id}: Keep Going unlocked +${spec.keepGoing} Qs (max=${currentSession.maxQuestions}, dur=${currentSession.durationSeconds}s)`
      );

      // Step E: Answer remaining Keep Going questions (Q4..QN)
      for (let idx = 3; idx < spec.total; idx++) {
        await advanceMockQuestionElapsed(s.id, env, 31000);
        const q = currentSession.questions[idx];
        const subRes = await app.request(
          `/api/interviews/${s.id}/answers`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${userTok}` },
            body: JSON.stringify({
              questionId: q.id,
              transcript: `Detailed architectural answer for ${q.topic}: partitioning strategies, consistent hashing, quorum reads, and replication lag trade-offs govern consistency and tail-latency SLAs.`,
              inputMode: "voice",
              remainingSeconds: 40,
              skipFollowUp: true,
              submissionIdempotencyKey: `idem_${spec.id}_${idx}`,
            }),
          },
          env
        );
        const subJson = await subRes.json();
        currentSession = subJson.session;
        assert(subRes.status === 200, `${spec.id}: Q${idx + 1}/${spec.total} submitted cleanly`);
      }

      const endRes = await app.request(
        `/api/interviews/${s.id}/end`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${userTok}` },
          body: JSON.stringify({ reason: "MAX_QUESTIONS_REACHED" }),
        },
        env
      );
      const endJson = await endRes.json();
      const rep = endJson.report;
      if (spec.id === "beginner") {
        assert(
          endRes.status === 200 &&
            rep?.access_tier === "basic" &&
            rep?.answer_evaluations?.length === 0 &&
            rep?.evaluated_questions_count === spec.total &&
            rep?.planned_questions_count === spec.total &&
            rep?.completion_status === "completed" &&
            rep?.overall_score > 0 &&
            rep?.concept_analysis?.locked === true &&
            rep?.improvement_plan?.locked === true,
          `${spec.id}: Basic report protects Premium details while returning summary score (${rep?.overall_score}, evals=${rep?.evaluated_questions_count})`
        );
      } else {
        assert(
          endRes.status === 200 &&
            rep?.answer_evaluations?.length === spec.total &&
            rep?.planned_questions_count === spec.total &&
            rep?.completion_status === "completed" &&
            rep?.overall_score > 0 &&
            Boolean(rep?.concept_analysis) &&
            Boolean(rep?.improvement_plan),
          `${spec.id}: Final 5-section report includes all ${spec.total} evaluated answers (score=${rep?.overall_score}, status=${rep?.completion_status})`
        );
      }

      measuredConsumption[spec.id] = { ...tokenMeter };
      assert(
        tokenMeter.groqRequests === spec.total + 1 ||
          (tokenMeter.groqRequests === spec.total && tokenMeter.workersAiRequests >= 1),
        `${spec.id}: Request count = ${tokenMeter.groqRequests} Groq (${tokenMeter.workersAiRequests} Workers AI headroom handoff) | ${tokenMeter.totalTokens} tokens`
      );
    } finally {
      globalThis.fetch = prevFetch;
    }
  }

  // -------------------------------------------------------------------------
  // 3. Partial Completion at Q3 Sprint Milestone + Timeout Exclusion + Idempotency
  // -------------------------------------------------------------------------
  console.log("\n3. Partial Completion, 60s Unanswered Timeout Tracking & Idempotency...");
  {
    const kv = createMemoryKV();
    const { env, mockFetch, tokenMeter } = createGroqAndWorkersAIMockEnv(kv);
    const prevFetch = globalThis.fetch;
    globalThis.fetch = mockFetch;

    try {
      const tok = "tok_partial_timeout";
      await saveAuthSession(tok, { userId: "usr_pt_1", email: "pt@test.com", name: "PT" }, env);
      const cs = await createSession({
        userId: "usr_pt_1",
        courseId: "ai-engineering",
        experienceLevel: "expert",
        sprintMode: true,
        env,
      });
      await startSession(cs.id, env);

      // Direct POST /end bypass attempt with un-submitted <30s transcript MUST NOT credit bypass answer!
      const bypassEnd = await endSession({
        sessionId: cs.id,
        reason: "USER_ENDED",
        clientAnswers: [
          {
            questionId: cs.questions[0].id,
            questionNumber: 1,
            transcript: "Trying to bypass the 30-second minimum response lock by injecting an evaluated answer directly into /end.",
            inputMode: "typed",
          },
        ],
        env,
      });
      assert(
        (bypassEnd.report?.answered_questions_count || 0) === 0,
        "POST /end rejects un-submitted <30s clientAnswers bypass attempt"
      );

      // Re-open session clean state for remaining partial/timeout checks (start a fresh session for pt)
      const cs2 = await createSession({
        userId: "usr_pt_1",
        courseId: "ai-engineering",
        experienceLevel: "expert",
        sprintMode: true,
        env,
      });
      await startSession(cs2.id, env);
      cs.id = cs2.id;
      cs.questions = cs2.questions;

      // Q1: verify spoofed timedOut <30s is rejected, then answer after 30s
      const spoofTimeoutRes = await app.request(
        `/api/interviews/${cs.id}/answers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${tok}` },
          body: JSON.stringify({
            questionId: cs.questions[0].id,
            transcript: "",
            timedOut: true,
          }),
        },
        env
      );
      const spoofTimeoutJson = await spoofTimeoutRes.json();
      assert(
        spoofTimeoutRes.status === 400 && spoofTimeoutJson.error === "MIN_RESPONSE_TIME_NOT_MET",
        "Backend blocks spoofed timedOut=true bypass before 30s with HTTP 400 MIN_RESPONSE_TIME_NOT_MET"
      );

      await advanceMockQuestionElapsed(cs.id, env, 31000);
      await submitAnswer({
        sessionId: cs.id,
        questionId: cs.questions[0].id,
        transcript: "Transformers use scaled dot-product multi-head self-attention with residual normalization for parallel token context.",
        skipFollowUp: true,
        submissionIdempotencyKey: "k_pt_1",
        env,
      });

      // Q2: also test 29s (<30s) rejection, then advance to >=30s and test <3-word SKIP_NOT_ALLOWED
      await advanceMockQuestionElapsed(cs.id, env, 29000);
      const under30Res = await app.request(
        `/api/interviews/${cs.id}/answers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${tok}` },
          body: JSON.stringify({
            questionId: cs.questions[1].id,
            transcript: "Complete answer attempted at 29 seconds.",
            submissionIdempotencyKey: "k_pt_29s_attempt",
          }),
        },
        env
      );
      const under30Json = await under30Res.json();
      assert(
        under30Res.status === 400 && under30Json.error === "MIN_RESPONSE_TIME_NOT_MET" && under30Json.remainingMinSeconds >= 1,
        `Backend blocks 29s submission with HTTP 400 MIN_RESPONSE_TIME_NOT_MET (rem=${under30Json.remainingMinSeconds}s)`
      );

      await advanceMockQuestionElapsed(cs.id, env, 31000);

      // Q2 manual skip (< 3 words with timedOut=false) MUST be rejected with 400 SKIP_NOT_ALLOWED!
      const skipRes = await app.request(
        `/api/interviews/${cs.id}/answers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${tok}` },
          body: JSON.stringify({
            questionId: cs.questions[1].id,
            transcript: "ok",
            timedOut: false,
            submissionIdempotencyKey: "k_pt_skip_attempt",
          }),
        },
        env
      );
      const skipJson = await skipRes.json();
      assert(
        skipRes.status === 400 && skipJson.error === "SKIP_NOT_ALLOWED",
        `Backend blocks <3-word manual skip with HTTP ${skipRes.status} (${skipJson.error})`
      );

      // Q2: compulsory 60s timeout (blank/under-3-word) -> 0 Groq calls!
      const reqBeforeTimeout = tokenMeter.groqRequests;
      const q2Timeout = await submitAnswer({
        sessionId: cs.id,
        questionId: cs.questions[1].id,
        transcript: "",
        timedOut: true,
        remainingSeconds: 0,
        submissionIdempotencyKey: "k_pt_2",
        env,
      });
      assert(
        q2Timeout.evaluation.answer_status === "timed_out" &&
          q2Timeout.evaluation.excluded_from_score === false &&
          q2Timeout.evaluation.score_basis === "timed_out_unanswered" &&
          q2Timeout.evaluation.evaluatedBy === "timer-expired-filter" &&
          tokenMeter.groqRequests === reqBeforeTimeout,
        "Unanswered 60s timeout records TIMED_OUT (excluded from answered count, 0 Groq requests)"
      );

      // Duplicate idempotency retry for Q2 does not duplicate answer or burn quota
      const reqBeforeDup = tokenMeter.groqRequests;
      const dupTimeout = await submitAnswer({
        sessionId: cs.id,
        questionId: cs.questions[1].id,
        transcript: "",
        timedOut: true,
        remainingSeconds: 0,
        submissionIdempotencyKey: "k_pt_2",
        env,
      });
      assert(
        dupTimeout.idempotentHit === true &&
          dupTimeout.session.answers.length === 2 &&
          tokenMeter.groqRequests === reqBeforeDup,
        "Duplicate submissionIdempotencyKey returns cached result with 0 extra answers/calls"
      );

      // Q3: answered, then ends at Q3 sprint without Keep Going
      await advanceMockQuestionElapsed(cs.id, env, 31000);
      await submitAnswer({
        sessionId: cs.id,
        questionId: cs.questions[2].id,
        transcript: "RAG pipelines embed queries against dense vector indexes, re-rank passages, and cite grounded context chunks.",
        skipFollowUp: true,
        submissionIdempotencyKey: "k_pt_3",
        env,
      });
      const partialEnd = await endSession({ sessionId: cs.id, reason: "USER_ENDED", env });
      const rep = partialEnd.report;
      assert(
        rep.completion_status === "sprint_completed" &&
          rep.planned_questions_count === 8 &&
          rep.answered_questions_count === 2 &&
          rep.timed_out_questions_count === 1 &&
          rep.answered_only_average >= 60 &&
          rep.answer_evaluations.length === 3,
        `Partial sprint end (Q1..Q3 of 8) separates 2 answered (avg=${rep.answered_only_average}) vs 1 timed_out (overall=${rep.overall_score})`
      );
    } finally {
      globalThis.fetch = prevFetch;
    }
  }

  // -------------------------------------------------------------------------
  // 4. Guest Q1 Preview, Immediate Slot Release & Auth Merge
  // -------------------------------------------------------------------------
  console.log("\n4. Guest Q1 Preview, Instant DO Slot Release & Sign-In Merge...");
  {
    const kv = createMemoryKV();
    const { env, mockFetch, coord } = createGroqAndWorkersAIMockEnv(kv);
    const prevFetch = globalThis.fetch;
    globalThis.fetch = mockFetch;

    try {
      const gCreate = await app.request(
        "/api/interviews",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-guest-session-id": "guest_4lvl_1" },
          body: JSON.stringify({
            courseId: "ai-engineering",
            experienceLevel: "beginner",
            sprintMode: true,
            guestMode: "trial",
          }),
        },
        env
      );
      const gCreateJson = await gCreate.json();
      const gs = gCreateJson.session;
      const gTok = gCreateJson.guestToken;
      await app.request(
        `/api/interviews/${gs.id}/start`,
        {
          method: "POST",
          headers: {
            "x-guest-session-id": "guest_4lvl_1",
            "x-guest-session-token": gTok,
          },
        },
        env
      );
      const activeCount1 = Array.from(coord.mgr.activeSlots.values()).filter(Boolean).length;
      assert(activeCount1 === 1, "Guest Q1 holds 1 active DO slot during Q1");

      await advanceMockQuestionElapsed(gs.id, env, 31000);
      const gSub1 = await app.request(
        `/api/interviews/${gs.id}/answers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-guest-session-id": "guest_4lvl_1",
            "x-guest-session-token": gTok,
          },
          body: JSON.stringify({
            questionId: gs.questions[0].id,
            transcript: "Self-attention weights query-key similarities with softmax scaling so transformers contextualize tokens simultaneously.",
            inputMode: "typed",
          }),
        },
        env
      );
      const gSub1Json = await gSub1.json();
      const activeCountAfterG1 = Array.from(coord.mgr.activeSlots.values()).filter(Boolean).length;
      assert(
        gSub1.status === 200 &&
          gSub1Json.guestAuthRequired === true &&
          activeCountAfterG1 === 0,
        "Guest Q1 preview succeeded AND released DO slot immediately upon reaching auth gate"
      );

      // Sign-in merge preserves Q1 evaluation and continues Q2..Q5 cleanly
      const mergeTok = "tok_merged_guest";
      await saveAuthSession(mergeTok, { userId: "usr_merged_1", email: "merged@test.com", name: "Merged" }, env);
      const mRes = await app.request(
        "/api/interviews/merge-guest",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mergeTok}`,
            "X-Guest-Session-Id": "guest_4lvl_1",
            "x-guest-session-token": gTok,
          },
          body: JSON.stringify({ sessionId: gs.id, guestId: "guest_4lvl_1", targetMaxQuestions: 3 }),
        },
        env
      );
      const mJson = await mRes.json();
      const activeCountAfterMerge = Array.from(coord.mgr.activeSlots.values()).filter(Boolean).length;
      assert(
        mRes.status === 200 &&
          mJson.session.answers.length === 1 &&
          mJson.session.currentQuestionIndex === 1 &&
          mJson.nextQuestion?.timeLimitSec === 60 &&
          activeCountAfterMerge === 1,
        "Guest merge re-acquired DO slot, preserved Q1 eval, and issued 60s Q2 timer"
      );
    } finally {
      globalThis.fetch = prevFetch;
    }
  }

  // -------------------------------------------------------------------------
  // 5. Dynamic Concurrency, 8m Lease Survival, Whisper Quotas & Fallback Chains
  // -------------------------------------------------------------------------
  console.log("\n5. Dynamic Concurrency, >5m Lease Survival, Whisper Quota & Fallback Chains...");
  {
    const mgr = new CentralizedRateLimitAndQueueManager();
    // Same-org pool: simulate tight TPM leaving ~2800 safe TPM -> dynamic cap should drop below 4!
    for (const idx of [1, 2, 3, 4]) {
      const ks = mgr.keyStates.get(idx);
      ks.configured = true;
      ks.organizationId = "org_same";
      ks.status = "HEALTHY";
      ks.providerLimits.remainingTokens = 2800;
      ks.providerLimits.remainingRequests = 25;
    }
    const tightCap = mgr.computeDynamicActiveCapacity({ workersAiAvailable: false });
    assert(
      tightCap.safeActiveCap >= 1 && tightCap.safeActiveCap < 4,
      `Dynamic capacity throttled safely below 4 under 2800 TPM pressure (cap=${tightCap.safeActiveCap}, reason=${tightCap.constrainingDimension})`
    );

    // Exhaust Groq TPD via usageLogs -> Workers AI healthy should open fallback lane instead of hard deadlocking!
    mgr.keyStates.get(1).usageLogs.push({ timestamp: Date.now(), tokens: 100000, model: "llama-3.3-70b-versatile" });
    for (const idx of [1, 2, 3, 4]) {
      mgr.keyStates.get(idx).providerLimits.remainingRequests = 0;
    }
    const fallbackCap = mgr.computeDynamicActiveCapacity({ workersAiAvailable: true });
    assert(
      fallbackCap.safeActiveCap === 2 && fallbackCap.constrainingDimension === "workers_ai_daily_fallback",
      `Exhausted Groq daily quota shifted cleanly to Workers AI lane (cap=${fallbackCap.safeActiveCap}, reason=${fallbackCap.constrainingDimension})`
    );

    // Test 8-minute (480s) Expert interview survival (>5 min old 300s cap)
    let mockNow = 1_700_000_000_000;
    const cleanMgr = new CentralizedRateLimitAndQueueManager({ nowFn: () => mockNow });
    for (const idx of [1, 2, 3, 4]) {
      const ks = cleanMgr.keyStates.get(idx);
      ks.configured = true;
      ks.status = "HEALTHY";
      ks.providerLimits.remainingTokens = 10500;
      ks.providerLimits.remainingRequests = 28;
    }
    const slotReq = await cleanMgr.requestInterviewSlot({
      sessionId: "sess_expert_8m",
      maxLeaseMs: 660000,
    });
    assert(slotReq.status === "ADMITTED", "Expert interview admitted with 660s (11m) lease");
    const slotObj = cleanMgr.activeSlots.get(slotReq.slotId);
    mockNow += 360000; // Advance 6 minutes (beyond old 300s cap!)
    slotObj.lastActivityAt = mockNow - 5000; // Heartbeat still healthy at minute 6
    cleanMgr.reapStaleSessions();
    assert(
      Boolean(cleanMgr.activeSlots.get(slotReq.slotId)),
      "Active 8-minute Expert interview NOT prematurely reaped at minute 6 (360s > legacy 300s)"
    );

    // Test concurrent FIFO queue + dynamic admission across 5 candidates (4 active + 1 queued)
    const concMgr = new CentralizedRateLimitAndQueueManager();
    for (const idx of [1, 2, 3, 4]) {
      const ks = concMgr.keyStates.get(idx);
      ks.configured = true;
      ks.status = "HEALTHY";
    }
    const admissions = [];
    for (let c = 1; c <= 5; c++) {
      admissions.push(await concMgr.requestInterviewSlot({ sessionId: `conc_s_${c}`, maxLeaseMs: 660000 }));
    }
    const admittedFour = admissions.slice(0, 4).every((r) => r.status === "ADMITTED");
    const queuedFifth = admissions[4].status === "QUEUED" && admissions[4].queuePosition === 1;
    assert(admittedFour && queuedFifth, "5 concurrent candidates: 4 admitted cleanly + 5th FIFO queued (pos=1)");
    await concMgr.releaseInterviewSlot({ sessionId: "conc_s_1" });
    const qPromoted = await concMgr.getQueueStatus("conc_s_5");
    assert(qPromoted.status === "ADMITTED", "Releasing active slot automatically promotes queued candidate #5");

    // Queue continuation beyond 5: fill 4 Groq active + >5 waiting -> continues cleanly in FIFO order
    const satAdmissions = [];
    for (let c = 6; c <= 11; c++) {
      satAdmissions.push(await concMgr.requestInterviewSlot({ sessionId: `conc_s_${c}`, candidateId: `conc_u_${c}`, maxLeaseMs: 660000 }));
    }
    const lastSat = satAdmissions[satAdmissions.length - 1];
    assert(
      lastSat.status === "QUEUED" && lastSat.queuePosition === 6,
      `10th concurrent candidate cleanly enters FIFO queue at position #6 beyond legacy 5-cap (pos=${lastSat.queuePosition})`
    );

    // Dual Groq + Workers AI failure gracefully falls back to deterministic local rubric without losing answers
    const kvDual = createMemoryKV();
    const { env: envDual, mockFetch: fetchDual } = createGroqAndWorkersAIMockEnv(kvDual, {
      groqFailMode: "429_org",
      workersAiHealthy: false,
    });
    const prevFetchDual = globalThis.fetch;
    globalThis.fetch = fetchDual;
    try {
      const ds = await createSession({
        userId: "usr_dual_fail",
        courseId: "ai-engineering",
        experienceLevel: "beginner",
        sprintMode: true,
        env: envDual,
      });
      await startSession(ds.id, envDual);
      await advanceMockQuestionElapsed(ds.id, envDual, 31000);
      const dTurn = await submitAnswer({
        sessionId: ds.id,
        questionId: ds.questions[0].id,
        transcript: "Self-attention with multi-head query-key dot-product scaling, positional encoding, vector embeddings, and residual layer normalization enables parallel sequence contextualization and low-latency semantic retrieval.",
        skipFollowUp: true,
        env: envDual,
      });
      const dEnd = await endSession({ sessionId: ds.id, reason: "USER_ENDED", env: envDual });
      assert(
        dTurn.evaluation.evaluatedBy === "rubric-fallback" &&
          dTurn.evaluation.score_100 >= 25 &&
          dEnd.report.answer_evaluations.length === 1 &&
          dEnd.report.report_status === "ready_partial",
        `Dual Groq+WorkersAI failure preserves answer & deterministic report cleanly (eval=${dTurn.evaluation.evaluatedBy}, score=${dTurn.evaluation.score_100}, status=${dEnd.report.report_status})`
      );
    } finally {
      globalThis.fetch = prevFetchDual;
    }

    // Test Whisper ASH/ASD pre-flight quota check in reserveQuota
    const wMgr = new CentralizedRateLimitAndQueueManager();
    for (const idx of [1, 2, 3, 4, 5]) {
      wMgr.keyStates.get(idx).configured = idx === 1;
    }
    wMgr.keyStates.get(1).usageLogs.push({ timestamp: Date.now(), service: "whisper", audioSeconds: 7200, model: "whisper-large-v3-turbo" });
    const wReserve = await wMgr.reserveQuota({
      priority: "live_evaluation",
      serviceType: "whisper",
      model: "whisper-large-v3-turbo",
      audioDurationSec: 30,
    });
    assert(
      wReserve.allowed === false,
      "Whisper STT ASH ceiling (7200s) enforced pre-flight inside reserveQuota"
    );

    // End-to-end 429 org exhaustion falls back to Workers AI cleanly
    const kv429 = createMemoryKV();
    const { env: env429, mockFetch: fetch429, tokenMeter: meter429 } = createGroqAndWorkersAIMockEnv(kv429, {
      groqFailMode: "429_org",
      workersAiHealthy: true,
    });
    const prevFetch = globalThis.fetch;
    globalThis.fetch = fetch429;
    try {
      const fbSession = await createSession({
        userId: "usr_429",
        courseId: "ai-engineering",
        experienceLevel: "beginner",
        sprintMode: true,
        env: env429,
      });
      await startSession(fbSession.id, env429);
      await advanceMockQuestionElapsed(fbSession.id, env429, 31000);
      const fbTurn = await submitAnswer({
        sessionId: fbSession.id,
        questionId: fbSession.questions[0].id,
        transcript: "Self-attention scales inner products by square root of head dimension to stabilize gradients during backpropagation.",
        skipFollowUp: true,
        env: env429,
      });
      assert(
        fbTurn.evaluation.evaluatedBy === "cloudflare-workers-ai" &&
          fbTurn.evaluation.score_100 === 78 &&
          meter429.workersAiRequests >= 1,
        `Groq org 429 automatically fell back to Cloudflare Workers AI (evaluatedBy=${fbTurn.evaluation.evaluatedBy}, score=${fbTurn.evaluation.score_100})`
      );
    } finally {
      globalThis.fetch = prevFetch;
    }
  }

  console.log("\n--- MEASURED MOCK GROQ CONSUMPTION PER LEVEL ---");
  for (const [lvl, m] of Object.entries(measuredConsumption)) {
    console.log(
      `  ${lvl.padEnd(13)} | reqs=${String(m.groqRequests).padEnd(2)} | in=${String(m.inputTokens).padEnd(5)} | out=${String(m.outputTokens).padEnd(5)} | total=${m.totalTokens}`
    );
  }
  console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error("FATAL TEST ERROR:", err);
  process.exit(1);
});
