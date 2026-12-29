/**
 * Comprehensive Automated Verification Suite for PrepSpaces AI Interview Report System
 * Tests:
 * 1. Category-specific weighted rubrics, 0-4 scale, follow-up folding, and technical failure exclusion
 * 2. Backend deterministic overall score & skill score calculation
 * 3. Groq API rate limits, org-wide shared quota across keys, 429/5xx/daily exhaustion, Workers AI fallback
 * 4. Partial reports (`ready_partial`), safe synthesis retry cooldown, zero evaluation loss
 * 5. Persistence, refresh = 0 LLM calls, concurrent completion idempotency, ownership auth (401/403)
 * 6. Answer Improvement Studio (on-demand rewrite + caching + practice retry deltas + original immutability)
 * 7. Personal Improvement Plan real PrepSpaces catalog links verified against src/App.jsx routes
 * 8. UI component verification: 5 approved sections order & PrepSpaces theme compliance (no purple/indigo/blue)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

import app from "../backend/src/index.js";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer as createViteServer } from "vite";
import { MemoryRouter } from "react-router-dom";
import { InterviewCoordinatorDO } from "../backend/src/durableObjects/InterviewCoordinatorDO.js";
import {
  saveSession as saveAuthSession,
  migrateGuestToUser,
  getInterviewSessionRecord,
  saveInterviewSessionRecord,
  getInterviewReportRecord,
  saveInterviewReportRecord,
  upsertUserReportsIndex,
  getStudioRecord,
} from "../backend/src/services/storageService.js";
import { grantDevTestPremium } from "../backend/src/services/entitlementService.js";
import {
  ANSWER_STATUS,
  getRubricConfig,
  computeInterviewAggregateScores,
  detectQuestionEchoSubmission,
} from "../backend/src/services/scoringRubrics.js";
import {
  evaluateAnswer,
  evaluateWithLocalRubric,
  aggregateQuestionWithFollowUps,
} from "../backend/src/services/aiEvaluationService.js";
import { evaluateAnswerWithRubric } from "../src/services/questionBankService.js";
import { buildCatalogImprovementPlan } from "../backend/src/services/courseCatalogMapper.js";
import {
  createSession,
  startSession,
  submitAnswer,
  endSession,
} from "../backend/src/services/interviewService.js";
import { CentralizedRateLimitAndQueueManager } from "../backend/src/services/rateLimitAndKeyManager.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

let passed = 0;
let failed = 0;

function assert(cond, msg) {
  if (cond) {
    console.log(`  ✓ ${msg}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${msg}`);
    failed++;
  }
}

function createMemoryKV() {
  const map = new Map();
  return {
    async get(key, opt) {
      const val = map.get(key);
      if (val === undefined) return null;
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
    idFromName: (name) => name,
    get: () => ({
      fetch: async (url, init) => {
        return await coordinatorDo.fetch(new Request(url, init));
      },
    }),
  };
}

console.log("\n========================================================");
console.log(" PREPSPACES AI INTERVIEW REPORT SYSTEM VERIFICATION");
console.log("========================================================\n");

// ------------------------------------------------------------------
// SUITE 1: Category Rubrics, Evaluation Quality, Follow-Ups & Failures
// ------------------------------------------------------------------
console.log("1. Scoring Rubrics, 0-4 Scale, Follow-Ups & Technical Failure Handling...");

const categories = ["technical", "coding", "system_design", "behavioral", "hr", "general"];
for (const cat of categories) {
  const cfg = getRubricConfig(cat);
  const weightSum = cfg.dimensions.reduce((s, d) => s + d.weight, 0);
  assert(
    cfg.category === cat && Math.abs(weightSum - 1.0) < 0.001,
    `Rubric '${cat}' configured cleanly (weights sum=${weightSum.toFixed(2)}, version=${cfg.version})`
  );
}

const sampleTechQ = {
  id: "q_rag_1",
  questionNumber: 1,
  topic: "RAG Chunking & Vector Search",
  moduleId: "rag-systems",
  questionText: "How do chunk size, overlap, and hybrid BM25 + dense retrieval affect RAG accuracy and latency?",
  expectedPoints: [
    "Chunk size balances context completeness vs retrieval precision",
    "Chunk overlap prevents boundary sentence splitting",
    "Hybrid search combines lexical BM25 exact match with semantic vector embeddings via RRF",
    "Reranking improves top-k precision at higher latency cost",
  ],
  keywords: ["chunk", "overlap", "hybrid", "bm25", "vector", "rerank", "precision", "latency"],
};

const excellentEval = await evaluateAnswer({
  question: sampleTechQ,
  transcript:
    "Smaller chunk sizes tighten embedding precision while overlap preserves continuity across paragraph boundaries so key entities are not severed. Combining lexical BM25 with dense vector retrieval using Reciprocal Rank Fusion handles both exact identifiers and semantic phrasing. Adding a cross-encoder reranker raises top-k precision substantially while trading off tens of milliseconds in latency.",
  category: "technical",
  env: {},
});
assert(excellentEval.rating_0_4 >= 3 && excellentEval.score_100 >= 75, `Excellent answer scored strongly (${excellentEval.score_100}/100, ${excellentEval.rating_0_4}/4)`);
assert(Boolean(excellentEval.reference_answer) && Boolean(excellentEval.why_reference_is_stronger), "Evaluation includes reference benchmark & comparison rationale");

const partialEval = await evaluateAnswer({
  question: sampleTechQ,
  transcript: "Chunk size determines how big each piece of text is before storing vectors, and smaller chunks usually retrieve more focused text.",
  category: "technical",
  env: {},
});
assert(partialEval.score_100 > 20 && partialEval.score_100 < excellentEval.score_100, `Partially correct answer scored mid-band (${partialEval.score_100}/100 < ${excellentEval.score_100})`);

const incorrectEval = await evaluateAnswer({
  question: sampleTechQ,
  transcript: "I like making pasta on weekends with fresh basil and olive oil while watching football.",
  category: "technical",
  env: {},
});
assert(incorrectEval.rating_0_4 <= 1 && incorrectEval.score_100 <= 30, `Off-topic/incorrect answer scored low (${incorrectEval.score_100}/100)`);

const emptyEval = await evaluateAnswer({
  question: sampleTechQ,
  transcript: "",
  category: "technical",
  env: {},
});
assert(emptyEval.answer_status === ANSWER_STATUS.UNANSWERED && emptyEval.score_100 === 0, "Empty response marked UNANSWERED with score 0");

for (const failStatus of [
  ANSWER_STATUS.RECORDING_FAILURE,
  ANSWER_STATUS.TRANSCRIPTION_FAILURE,
  ANSWER_STATUS.EVALUATION_FAILURE,
]) {
  const failEval = await evaluateAnswer({
    question: sampleTechQ,
    transcript: "",
    answerStatus: failStatus,
    technicalFailureReason: `Simulated ${failStatus}`,
    env: {},
  });
  assert(
    failEval.excluded_from_score === true && failEval.score_100 === null && failEval.rating_0_4 === null,
    `${failStatus} is excluded from score penalty (never assigned false 0)`
  );
}

// Verify backend deterministic overall score excludes technical failure
const techFailExcluded = await evaluateAnswer({
  question: { ...sampleTechQ, questionNumber: 2 },
  transcript: "",
  answerStatus: ANSWER_STATUS.TRANSCRIPTION_FAILURE,
  env: {},
});
const aggregateWithFailure = computeInterviewAggregateScores(
  [excellentEval, techFailExcluded],
  getRubricConfig("technical")
);
assert(
  aggregateWithFailure.overall_score === excellentEval.score_100 &&
    aggregateWithFailure.technical_failure_count === 1 &&
    aggregateWithFailure.evaluated_questions_count === 1,
  `Backend aggregate excluded technical failure cleanly (overall=${aggregateWithFailure.overall_score} == Q1=${excellentEval.score_100})`
);

// Verify Follow-up folding aggregates into parent question without creating extra top-level questions
const parentEval = {
  ...partialEval,
  questionId: "q_parent_1",
  questionNumber: 1,
  topic: "RAG Retrieval",
};
const followUpCombined = aggregateQuestionWithFollowUps(parentEval, [
  {
    questionText: "How would you tune RRF vs cross-encoder reranking?",
    transcript: "RRF merges sparse and dense ranks without score calibration, and a cross-encoder reranks top 20 candidates for higher precision at low tail latency.",
    evaluation: excellentEval,
  },
]);
assert(
  followUpCombined.follow_ups.length === 1 && followUpCombined.score_100 > partialEval.score_100,
  `Follow-up answer rolled into parent question (before=${partialEval.score_100}, combined=${followUpCombined.score_100})`
);

// Verify Behavioral / HR category scoring (ignores coding syntax)
const hrEval = await evaluateAnswer({
  question: {
    questionNumber: 1,
    topic: "Conflict Resolution",
    questionText: "Tell me about a time you navigated a technical disagreement on a deadline.",
    expectedPoints: ["Situation", "Task", "Action taken to align teammates", "Measurable Result"],
  },
  transcript:
    "In our last release, my teammate wanted a microservices rewrite while I feared missing launch. I benchmarked both options in two hours, showed data on deployment risk, and we shipped a modular monolith on schedule with zero downtime.",
  category: "behavioral",
  env: {},
});
assert(
  hrEval.rubric_category === "behavioral" &&
    hrEval.dimension_breakdown.some((d) => d.key === "ownership_impact" || d.key === "reflection_learning"),
  `Behavioral interview uses behavioral rubric dimensions (${hrEval.dimension_breakdown.map((d) => d.key).join(", ")})`
);

// ------------------------------------------------------------------
// SUITE 2: Org-Wide Groq Quotas, 429/5xx, Workers AI Fallback & Partial Reports
// ------------------------------------------------------------------
console.log("\n2. Rate-Limit Coordinator, Org-Wide Sharing, Fallbacks & Partial Reports...");

const kv1 = createMemoryKV();
const mgrOrg = new CentralizedRateLimitAndQueueManager();
mgrOrg.syncEnvironmentMetadata({
  GROQ_API_KEY_1: "k1",
  GROQ_API_KEY_2: "k2",
  GROQ_API_KEY_5: "k5",
  GROQ_ORG_ID_1: "org_shared_1",
  GROQ_ORG_ID_2: "org_shared_1",
  GROQ_ORG_ID_5: "org_shared_1",
});
await mgrOrg.reserveQuota({ keyIndex: 1, model: "llama-3.3-70b-versatile", estimatedTokens: 500 });
mgrOrg.recordProviderResponse({
  keyIndex: 1,
  status: 429,
  headers: { "retry-after": "30" },
  errorBodyText: "Organization level rate limit exceeded",
  serviceType: "llm",
  model: "llama-3.3-70b-versatile",
});
const sameOrgPlan = await mgrOrg.reserveQuota({
  keyIndex: 2,
  model: "llama-3.3-70b-versatile",
  estimatedTokens: 500,
  priority: "report_synthesis",
});
assert(
  sameOrgPlan.allowed === false && sameOrgPlan.skipGroqRotation === true,
  "Same-organization keys share provider quota limits (rotation skipped when org limit active)"
);

// Scenario A: Groq 429 during end-of-interview synthesis + no AI fallback -> ready_partial with evaluations preserved!
const env429NoAiBase = {
  GROQ_API_KEY_1: "test_key_429_1",
  GROQ_ORG_ID_1: "org_primary",
};
const env429NoAi = {
  ENVIRONMENT: "test",
  PREPSPACES_DB: kv1,
  INTERVIEW_COORDINATOR: createSimulatedDO(env429NoAiBase),
  ...env429NoAiBase,
};
const sess429 = await createSession({
  userId: "usr_alice",
  ownerAuthUserId: "usr_alice",
  isGuest: false,
  courseId: "ai-engineering",
  moduleId: "rag-systems",
  env: env429NoAi,
});
await startSession(sess429.id, env429NoAi, { assignedKeyIndex: 1 });
await advanceMockQuestionElapsed(sess429.id, env429NoAi, 31000);
const evalOkFetch = async () =>
  new Response(
    JSON.stringify({
      choices: [
        {
          message: {
            content: JSON.stringify({
              answer_status: "evaluated",
              dimension_scores: {
                technical_accuracy: 4,
                problem_solving: 3,
                completeness_depth: 3,
                practical_application: 4,
                communication_clarity: 4,
              },
              reasoning: "Accurate RAG chunking and hybrid retrieval explanation.",
              evidence: ["Mentioned BM25 + dense vector hybrid search"],
              strengths: ["Clear trade-off discussion"],
              missing_concepts: ["Cross-encoder reranking latency"],
              improvements: ["Mention reranking top-k precision trade-off."],
              reference_answer: "Combine chunk overlap, BM25 + dense hybrid search with RRF, and top-k cross-encoder reranking.",
              why_reference_is_stronger: "Covers reranking stage explicitly.",
              concept_tags: [{ tag: "Hybrid Retrieval", status: "strong" }, { tag: "Reranking", status: "gap" }],
            }),
          },
        },
      ],
      usage: { prompt_tokens: 410, completion_tokens: 210, total_tokens: 620 },
    }),
    { status: 200 }
  );

await submitAnswer({
  sessionId: sess429.id,
  questionId: sess429.questions[0].id,
  transcript: "We combine dense embeddings with BM25 lexical search using reciprocal rank fusion and tune chunk overlap.",
  assignedKeyIndex: 1,
  env: env429NoAi,
  fetchFn: evalOkFetch,
});

const fetch429 = async () =>
  new Response(JSON.stringify({ error: { message: "Daily organization limit exceeded" } }), {
    status: 429,
    headers: { "retry-after": "120" },
  });

const partialResult = await endSession({
  sessionId: sess429.id,
  reason: "USER_ENDED",
  env: env429NoAi,
  fetchFn: fetch429,
});
assert(
  partialResult.report.report_status === "ready_partial",
  `Groq 429 on synthesis produces 'ready_partial' report instead of crashing (status=${partialResult.report.report_status})`
);
assert(
  partialResult.report.answer_evaluations.length === 1 && partialResult.report.overall_score > 0,
  `Evaluations & backend score preserved under 429 failure (overall_score=${partialResult.report.overall_score})`
);
assert(
  partialResult.report.status_detail?.retry_after_seconds >= 1,
  "Partial report records cooldown retry window"
);

// Verify newly generated partial report IS persisted in KV with TTL so evaluations survive refresh
const storedPartial = await kv1.get(`interview:report:${sess429.id}`, "json");
assert(
  storedPartial?.report_status === "ready_partial" && Boolean(storedPartial?.expires_at),
  "Newly generated partial report IS stored in KV with TTL"
);

// Verify safe cooldown deferral & recovery via POST /api/interviews/:id/report/retry using session reportSnapshot
const aliceRetryToken = "tok_retry_alice";
await saveAuthSession(aliceRetryToken, { userId: "usr_alice", email: "alice429@test.com", name: "Alice" }, env429NoAi);

const deferredRetryRes = await app.request(
  `/api/interviews/${sess429.id}/report/retry`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${aliceRetryToken}` },
    body: JSON.stringify({ reportSnapshot: partialResult.report }),
  },
  env429NoAi
);
assert(
  deferredRetryRes.status === 202,
  `POST /report/retry respects active cooldown window (HTTP ${deferredRetryRes.status} deferred)`
);

// Simulate server-side cooldown window elapsed & provider AI recovered on session retry metadata
const retrySessRec = await getInterviewSessionRecord(sess429.id, env429NoAi);
if (retrySessRec?.reportRetryMeta?.status_detail) {
  retrySessRec.reportRetryMeta.status_detail.next_retry_at = new Date(Date.now() - 5000).toISOString();
  await saveInterviewSessionRecord(retrySessRec, env429NoAi);
}
const retryPersistedRpt = await getInterviewReportRecord(sess429.id, env429NoAi);
if (retryPersistedRpt?.status_detail) {
  retryPersistedRpt.status_detail.next_retry_at = new Date(Date.now() - 5000).toISOString();
  await saveInterviewReportRecord(retryPersistedRpt, env429NoAi);
}

const recoveredEnv = {
  ...env429NoAi,
  GROQ_API_KEY_1: undefined,
  AI: {
    run: async () => ({
      response: JSON.stringify({
        performance_summary: "Recovered summary after cooldown: strong RAG retrieval fundamentals.",
        key_strengths: ["Q1: Explained hybrid search cleanly."],
        key_weaknesses: ["Q1: Expand on cross-encoder reranking latency."],
        concept_synthesis_notes: null,
        module_rationales: {},
      }),
    }),
  },
};
const recoveredRetryRes = await app.request(
  `/api/interviews/${sess429.id}/report/retry`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${aliceRetryToken}` },
    body: JSON.stringify({}),
  },
  recoveredEnv
);
const recoveredRetryData = await recoveredRetryRes.json();
assert(
  recoveredRetryRes.status === 200 &&
    recoveredRetryData.report?.report_status === "ready" &&
    recoveredRetryData.report?.overall_score === partialResult.report.overall_score,
  `POST /report/retry upgrades partial snapshot to 'ready' (${recoveredRetryData.report?.overall_score})`
);

// Scenario B: Both Groq 5xx + Cloudflare Workers AI fallback returns identical compatible schema!
const kv2 = createMemoryKV();
let workersAiCalled = false;
const envWithWorkersAiBase = {
  GROQ_API_KEY_1: "test_key_503",
};
const envWithWorkersAi = {
  PREPSPACES_DB: kv2,
  INTERVIEW_COORDINATOR: createSimulatedDO(envWithWorkersAiBase),
  ...envWithWorkersAiBase,
  AI: {
    run: async (model, opts) => {
      workersAiCalled = true;
      const isSynth = String(opts?.messages?.[0]?.content || "").includes("performance_summary");
      if (isSynth) {
        return {
          response: JSON.stringify({
            performance_summary: "Workers AI synthesis: Q1 showed strong grasp of chunking while needing deeper attention to cross-encoder reranking.",
            key_strengths: ["Q1: Explained hybrid retrieval foundations cleanly."],
            key_weaknesses: ["Q1: Expand on cross-encoder latency vs accuracy trade-offs."],
            concept_synthesis_notes: "Evaluated on 1 core RAG question.",
            module_rationales: {},
          }),
        };
      }
      return { response: "{}" };
    },
  },
};

const sessFallback = await createSession({
  userId: "usr_bob",
  ownerAuthUserId: "usr_bob",
  isGuest: false,
  courseId: "ai-engineering",
  moduleId: "rag-systems",
  env: envWithWorkersAi,
});
await advanceMockQuestionElapsed(sessFallback.id, envWithWorkersAi, 31000);
await submitAnswer({
  sessionId: sessFallback.id,
  questionId: sessFallback.questions[0].id,
  transcript: "Chunking splits documents before vector indexing so retrieval matches focused passages cleanly.",
  env: envWithWorkersAi,
  fetchFn: evalOkFetch,
});
const fetch503 = async () => new Response("Upstream Service Unavailable", { status: 503 });
const workersReport = await endSession({
  sessionId: sessFallback.id,
  reason: "USER_ENDED",
  env: envWithWorkersAi,
  fetchFn: fetch503,
});
assert(
  workersAiCalled === true &&
    workersReport.report.report_status === "ready" &&
    workersReport.report.model_used?.synthesis_provider === "cloudflare-workers-ai",
  "5xx Groq failure cleanly fell back to Cloudflare Workers AI with compatible schema & status='ready'"
);

// Scenario C: Workers AI throws + Groq unavailable -> graceful deterministic fallback & ready_partial
const envBothFailBase = {
  GROQ_API_KEY_1: "test_key_down",
};
const envBothFail = {
  PREPSPACES_DB: createMemoryKV(),
  INTERVIEW_COORDINATOR: createSimulatedDO(envBothFailBase),
  ...envBothFailBase,
  AI: {
    run: async () => {
      throw new Error("Workers AI unreachable");
    },
  },
};
const sessBothFail = await createSession({
  userId: "usr_carol",
  ownerAuthUserId: "usr_carol",
  isGuest: false,
  courseId: "system-design",
  moduleId: "all",
  env: envBothFail,
});
await advanceMockQuestionElapsed(sessBothFail.id, envBothFail, 31000);
await submitAnswer({
  sessionId: sessBothFail.id,
  questionId: sessBothFail.questions[0].id,
  transcript: "Consistent hashing maps nodes onto a ring so adding or removing servers only remaps a fraction of keys.",
  env: envBothFail,
  fetchFn: async () => {
    throw new Error("Network ECONNRESET");
  },
});
const bothFailReport = await endSession({
  sessionId: sessBothFail.id,
  reason: "USER_ENDED",
  env: envBothFail,
  fetchFn: async () => {
    throw new Error("Network ECONNRESET");
  },
});
assert(
  bothFailReport.report.report_status === "ready_partial" &&
    bothFailReport.report.overall_score > 0 &&
    Boolean(bothFailReport.report.performance_summary),
  "Both Groq & Workers AI failing still saves evaluated score + deterministic partial report"
);

// ------------------------------------------------------------------
// SUITE 3: Report Persistence, Refresh = 0 LLM Calls, Studio & Ownership Security
// ------------------------------------------------------------------
console.log("\n3. Report Persistence, Ownership Auth, Concurrency Idempotency & Studio...");

const routeKV = createMemoryKV();
const authAliceToken = "tok_alice_report_test";
const authBobToken = "tok_bob_report_test";

await saveAuthSession(authAliceToken, { userId: "usr_alice_api", email: "alice@test.com", name: "Alice" }, { PREPSPACES_DB: routeKV });
await saveAuthSession(authBobToken, { userId: "usr_bob_api", email: "bob@test.com", name: "Bob" }, { PREPSPACES_DB: routeKV });
await grantDevTestPremium({ userId: "usr_alice_api", env: { ENVIRONMENT: "test", PREPSPACES_DB: routeKV } });

let externalCallsCount = 0;
const instrumentedEnv = {
  ENVIRONMENT: "test",
  PREPSPACES_DB: routeKV,
  AI: {
    run: async () => {
      externalCallsCount++;
      return {
        response: JSON.stringify({
          performance_summary: "Alice performed strongly on distributed caching.",
          key_strengths: ["Q1: Explained TTL eviction clearly."],
          key_weaknesses: ["Q1: Add stampede mitigation via request coalescing."],
          concept_synthesis_notes: null,
          module_rationales: {},
        }),
      };
    },
  },
};

const hApp = {
  request: (url, init = {}) =>
    app.request(url, init, instrumentedEnv),
};

// Create interview as Alice
const createRes = await hApp.request("/api/interviews", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${authAliceToken}`,
  },
  body: JSON.stringify({ courseId: "ai-engineering", moduleId: "all" }),
});
const created = await createRes.json();
const aliceSessionId = created.session.id;
await advanceMockQuestionElapsed(aliceSessionId, instrumentedEnv, 31000);

// Submit Q1 answer
await hApp.request(`/api/interviews/${aliceSessionId}/answers`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${authAliceToken}`,
  },
  body: JSON.stringify({
    questionId: created.currentQuestion.id,
    transcript: "AI uses statistical ML models and neural networks in deep learning, while generative AI synthesizes new outputs.",
  }),
});

// Concurrent duplicate POST /end events!
const [endA, endB] = await Promise.all([
  hApp.request(`/api/interviews/${aliceSessionId}/end`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
    body: JSON.stringify({ reason: "USER_ENDED" }),
  }),
  hApp.request(`/api/interviews/${aliceSessionId}/end`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
    body: JSON.stringify({ reason: "USER_ENDED" }),
  }),
]);
const endAData = await endA.json();
const endBData = await endB.json();
assert(
  endA.status === 200 && endB.status === 200 && endAData.report.report_id === endBData.report.report_id,
  "Concurrent completion events return single report ID cleanly"
);

const origScoreSnapshot = endAData.report.overall_score;
const origQ1ScoreSnapshot = endAData.report.answer_evaluations[0].score_100;
const origQ1TranscriptSnapshot = endAData.report.answer_evaluations[0].student_answer;

// Verify newly generated report IS persisted in KV and user report index (with bounded TTL, not duplicated in session)
const storedNewReport = await routeKV.get(`interview:report:${aliceSessionId}`, "json");
const storedNewSess = await routeKV.get(`interview:session:${aliceSessionId}`, "json");
const storedReportsIdx = await routeKV.get("interview:reports:user:auth:usr_alice_api", "json");
assert(
  storedNewReport?.report_id === endAData.report.report_id &&
    Boolean(storedNewReport?.expires_at) &&
    !storedNewSess?.report &&
    Array.isArray(storedReportsIdx) &&
    storedReportsIdx.some((r) => r.interview_id === aliceSessionId),
  "Newly completed interview report IS persisted in KV with TTL & indexed, without duplicating full report inside session"
);

// Verify Studio works on newly generated non-persisted report without writing to KV
const newRewriteRes = await hApp.request(`/api/interviews/${aliceSessionId}/studio/rewrite`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
  body: JSON.stringify({
    questionId: created.currentQuestion.id,
    reportSnapshot: endAData.report,
  }),
});
const newRewriteData = await newRewriteRes.json();
const newStudioRetryRes = await hApp.request(`/api/interviews/${aliceSessionId}/studio/retry`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
  body: JSON.stringify({
    questionId: created.currentQuestion.id,
    transcript:
      "Artificial intelligence covers intelligent systems, ML learns statistical patterns, deep learning uses multi-layer neural networks, and generative AI creates novel outputs.",
    inputMode: "typed",
    reportSnapshot: endAData.report,
  }),
});
assert(
  newRewriteRes.status === 200 &&
    Boolean(newRewriteData.rewrite?.improved_answer) &&
    newStudioRetryRes.status === 200,
  "Studio rewrite and practice retry work on newly persisted reports"
);

// Historical report preservation & ownership tests (pre-existing KV report remains readable)
const historicalId = "int_historical_alice_1";
await saveInterviewReportRecord(
  {
    ...endAData.report,
    report_id: `rpt_${historicalId}`,
    interview_id: historicalId,
    owner_type: "authenticated",
    owner_user_id: "usr_alice_api",
    candidate_id: "usr_alice_api",
  },
  instrumentedEnv
);
await upsertUserReportsIndex(
  "auth:usr_alice_api",
  {
    report_id: `rpt_${historicalId}`,
    interview_id: historicalId,
    course_id: endAData.report.course_id,
    course_title: endAData.report.course_title,
    module_name: endAData.report.module_name,
    overall_score: origScoreSnapshot,
    grade: endAData.report.grade,
    report_status: "ready",
    evaluated_questions_count: 1,
    interview_date: endAData.report.interview_date,
  },
  instrumentedEnv
);

// Page Refresh on historical report: GET /:id/report multiple times -> 0 LLM calls!
const callsBeforeRefresh = externalCallsCount;
const refresh1 = await hApp.request(`/api/interviews/${historicalId}/report`, {
  headers: { Authorization: `Bearer ${authAliceToken}` },
});
const refresh2 = await hApp.request(`/api/interviews/${historicalId}/report`, {
  headers: { Authorization: `Bearer ${authAliceToken}` },
});
assert(
  refresh1.status === 200 && refresh2.status === 200 && externalCallsCount === callsBeforeRefresh,
  `Historical report refresh triggers ZERO additional LLM calls (calls=${externalCallsCount - callsBeforeRefresh})`
);

// Past reports list endpoint lists both historical and newly completed persisted reports
const listRes = await hApp.request("/api/interviews/reports", {
  headers: { Authorization: `Bearer ${authAliceToken}` },
});
const listData = await listRes.json();
assert(
  listRes.status === 200 &&
    listData.reports.some((r) => r.interview_id === historicalId) &&
    listData.reports.some((r) => r.interview_id === aliceSessionId),
  "GET /api/interviews/reports lists both historical and newly persisted reports"
);

// Ownership Security Tests (401 unauthenticated, 403 cross-user)
const unauthReportRes = await hApp.request(`/api/interviews/${historicalId}/report`);
assert(unauthReportRes.status === 401, `Unauthenticated access to Alice's report blocked with HTTP ${unauthReportRes.status}`);

const bobReportRes = await hApp.request(`/api/interviews/${historicalId}/report`, {
  headers: { Authorization: `Bearer ${authBobToken}` },
});
assert(bobReportRes.status === 403, `Different user (Bob) accessing Alice's report blocked with HTTP ${bobReportRes.status}`);

const bobRetryRes = await hApp.request(`/api/interviews/${aliceSessionId}/studio/retry`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${authBobToken}` },
  body: JSON.stringify({ questionId: created.currentQuestion.id, transcript: "Malicious attempt" }),
});
assert(bobRetryRes.status === 403, `Cross-user Studio mutation blocked with HTTP ${bobRetryRes.status}`);

// Historical Studio Rewrite: On-demand generation + Cache Hit
const rewrite1Res = await hApp.request(`/api/interviews/${historicalId}/studio/rewrite`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
  body: JSON.stringify({ questionId: created.currentQuestion.id }),
});
const rewrite1Data = await rewrite1Res.json();
const rewrite2Res = await hApp.request(`/api/interviews/${historicalId}/studio/rewrite`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
  body: JSON.stringify({ questionId: created.currentQuestion.id }),
});
const rewrite2Data = await rewrite2Res.json();
assert(
  rewrite1Res.status === 200 &&
    Boolean(rewrite1Data.rewrite?.improved_answer) &&
    rewrite1Data.rewrite?.cached === false &&
    rewrite2Data.rewrite?.cached === true,
  "Historical Answer Improvement Studio generates rewrite on demand and serves cached repeat with 0 extra calls"
);

// Historical Studio Practice Retry: separate persistence + deltas + ZERO alteration to original report!
const retryRes = await hApp.request(`/api/interviews/${historicalId}/studio/retry`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${authAliceToken}` },
  body: JSON.stringify({
    questionId: created.currentQuestion.id,
    transcript:
      "Artificial intelligence encompasses rule-based and statistical automation. Machine learning learns parameters from data, deep learning composes multi-layer neural representations, and generative AI learns distributions to synthesize novel text or images while balancing hallucination and latency trade-offs in production.",
    inputMode: "typed",
  }),
});
const retryData = await retryRes.json();
assert(
  retryRes.status === 200 &&
    typeof retryData.attempt?.score_delta_100 === "number" &&
    Array.isArray(retryData.attempt?.dimension_deltas),
  `Studio practice attempt re-evaluated against same rubric (practice=${retryData.attempt?.score_100}/100, delta=${retryData.attempt?.score_delta_100})`
);

const afterStudioReportRes = await hApp.request(`/api/interviews/${historicalId}/report`, {
  headers: { Authorization: `Bearer ${authAliceToken}` },
});
const afterStudioReport = await afterStudioReportRes.json();
assert(
  afterStudioReport.report.overall_score === origScoreSnapshot &&
    afterStudioReport.report.answer_evaluations[0].score_100 === origQ1ScoreSnapshot &&
    afterStudioReport.report.answer_evaluations[0].student_answer === origQ1TranscriptSnapshot &&
    afterStudioReport.studio?.retries?.[created.currentQuestion.id]?.length === 1,
  "Historical interview score and answer stayed 100% immutable after practice retry; retry saved separately"
);

// ------------------------------------------------------------------
// SUITE 4: Catalog Route Integrity & UI Component Structure + Theme Audit
// ------------------------------------------------------------------
console.log("\n4. Personal Plan Catalog Link Verification & Five-Section UI Audit...");

const appJsx = fs.readFileSync(path.join(rootDir, "src/App.jsx"), "utf8");
const plan = buildCatalogImprovementPlan({
  courseId: "system-design",
  moduleId: "all",
  answerEvaluations: [
    {
      questionNumber: 1,
      topic: "Consistent Hashing & Sharding",
      score_100: 35,
      rating_0_4: 1,
      answer_status: "evaluated",
      missing_concepts: ["Virtual nodes", "Hot key mitigation"],
    },
  ],
  conceptAnalysis: {
    strong_concepts: [],
    partially_understood_concepts: [],
    knowledge_gaps: [
      {
        concept: "Consistent Hashing",
        severity: "high",
        missing_detail: "Virtual nodes omitted",
        question_numbers: [1],
      },
    ],
  },
});

assert(plan.recommended_modules.length > 0 && plan.priority_topics.length > 0, "Personal Improvement Plan generated real module & priority topic recommendations");
for (const mod of plan.recommended_modules) {
  assert(
    appJsx.includes(`path="${mod.moduleRoute}"`) || appJsx.includes(`path='${mod.moduleRoute}'`),
    `Verified real App.jsx route exists for recommended module '${mod.moduleRoute}'`
  );
  assert(
    mod.practiceInterviewRoute.startsWith("/interview?courseId="),
    `Valid next-practice interview deep link generated (${mod.practiceInterviewRoute})`
  );
}

// Check 5 approved section headings & theme compliance across src/Componets/report/*
const reportDir = path.join(rootDir, "src/Componets/report");
const reportFiles = fs.readdirSync(reportDir);
const shellSrc = fs.readFileSync(path.join(reportDir, "InterviewReportShell.jsx"), "utf8");

const orderedIdx = [
  shellSrc.indexOf("<SectionOverallPerformance"),
  shellSrc.indexOf("<SectionQuestionAnalysis"),
  shellSrc.indexOf("<SectionSkillGapAnalysis"),
  shellSrc.indexOf("<SectionImprovementStudio"),
  shellSrc.indexOf("<SectionPersonalPlan"),
];
assert(
  orderedIdx.every((v, i) => v > -1 && (i === 0 || v > orderedIdx[i - 1])),
  "All 5 approved sections rendered in strict exact order inside InterviewReportShell"
);

const forbiddenThemeRegex = /\b(?:purple|indigo|violet|blue)-\d{2,3}\b|bg-(?:purple|indigo|violet|blue)\b/;
let themeViolations = [];
for (const fname of reportFiles) {
  const txt = fs.readFileSync(path.join(reportDir, fname), "utf8");
  if (forbiddenThemeRegex.test(txt)) themeViolations.push(fname);
}
assert(
  themeViolations.length === 0,
  "All report UI components strictly preserve PrepSpaces orange/white/black palette (zero purple/indigo/violet/blue)"
);

assert(
  fs.existsSync(path.join(rootDir, "src/Pages/InterviewRoom.jsx")) &&
    appJsx.includes('path="/interview/results/:id"'),
  "App.jsx includes /interview/results/:id route for persisted report links & refresh safety"
);

// ------------------------------------------------------------------
// SUITE 5: Real React Render Verification (Desktop/Mobile Classes, Code Answers, Long Text, Partial/Empty/Error/Studio)
// ------------------------------------------------------------------
console.log("\n5. React Component Render Verification (5 Sections, Code/Long Answers, Partial/Empty/Error, Studio)...");

const vite = await createViteServer({
  root: rootDir,
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});

try {
  const { default: InterviewReportShell } = await vite.ssrLoadModule("/src/Componets/report/InterviewReportShell.jsx");
  const { default: SectionImprovementStudio } = await vite.ssrLoadModule("/src/Componets/report/SectionImprovementStudio.jsx");

  const longQuestionText =
    "In a high-throughput distributed vector search platform handling multi-tenant traffic at 50k QPS with strict p99 latency budgets under 40ms, " +
    "explain how you design shard placement, replication factor, quantized HNSW index memory residency, and write-ahead updates without causing tail-latency spikes during segment merges? " +
    "Include operational failure modes, split-brain prevention, and backpressure controls across ingestion workers.";

  const longProseAndCodeAnswer =
    "First, we partition collections using consistent hashing with virtual nodes so each shard fits in page-cache RAM alongside scalar-quantized int8 HNSW graphs. " +
    "Incoming queries scatter with bounded fan-out and hedged reads past p95, while writes flow through a partitioned WAL with asynchronous immutable segment compaction.\n\n" +
    "```python\n" +
    "def route_shard(tenant_id: str, doc_id: str, shard_count: int) -> int:\n" +
    "    key = f\"{tenant_id}:{doc_id}\".encode(\"utf-8\")\n" +
    "    return int.from_bytes(hashlib.blake2b(key, digest_size=8).digest(), \"big\") % shard_count\n" +
    "```";

  const mockFullReport = {
    report_id: "rpt_ui_test_1",
    interview_id: "int_ui_test_1",
    candidate_name: "Alice Candidate",
    course_id: "system-design",
    course_title: "System Design & Architecture",
    module_name: "System Design Mock Interview",
    interview_category: "system_design",
    rubric_version: "2026.1",
    interview_date: new Date().toISOString(),
    duration_seconds: 175,
    overall_score: 78,
    overallScore: 78,
    overall_rating: 7.8,
    overall_rating_0_4: 3.12,
    grade: "B",
    performance_band: { label: "Good", tone: "orange" },
    evaluated_questions_count: 2,
    unanswered_questions_count: 1,
    technical_failure_count: 1,
    total_questions_count: 4,
    performance_summary: "Alice demonstrated clear distributed hashing intuition on Q1 while needing stronger backpressure rigor on Q2.",
    skill_scores: [
      { key: "scalability_architecture", label: "Architecture & Scalability", weight: 0.3, score04: 3.2, score100: 80 },
      { key: "reliability_tradeoffs", label: "Reliability & Trade-offs", weight: 0.25, score04: 3.0, score100: 75 },
    ],
    strengths: ["Q1: Designed clean consistent hashing + WAL pipeline with working Python shard router."],
    improvement_areas: ["Q2: Specify token-bucket backpressure thresholds during compaction storms."],
    answer_evaluations: [
      {
        questionId: "q_1",
        questionNumber: 1,
        topic: "Distributed Indexing",
        questionText: longQuestionText,
        student_answer: longProseAndCodeAnswer,
        score_100: 88,
        rating_0_4: 4,
        rating_label: "Strong, accurate and complete",
        answer_status: "evaluated",
        reasoning: "Strong system decomposition with working Python routing example and memory-budget awareness.",
        evidence: ["partition collections using consistent hashing with virtual nodes"],
        strengths: ["Provided clean Python shard routing code"],
        missing_concepts: ["Cross-DC quorum fencing"],
        improvements: ["Explain split-brain fencing tokens"],
        reference_answer: "Combine virtual-node consistent hashing, hedged scatter-gather reads, int8 HNSW, and fenced quorum writes.",
        why_reference_is_stronger: "Explicitly covers split-brain fencing tokens.",
        dimension_breakdown: [
          { key: "scalability_architecture", label: "Architecture & Scalability", score100: 90, score04: 4 },
        ],
        follow_ups: [
          {
            questionText: "How do you mitigate hot tenant keys?",
            transcript: "Salt high-QPS tenant shards and cache hot postings locally.",
            score_100: 84,
            reasoning: "Accurate salted key sharding.",
          },
        ],
      },
      {
        questionId: "q_2",
        questionNumber: 2,
        topic: "Capture Interrupted Topic",
        questionText: "Explain CAP theorem trade-offs during network partitions.",
        student_answer: "No answer provided.",
        score_100: null,
        rating_0_4: null,
        answer_status: "transcription_failure",
        excluded_from_score: true,
        technical_failure_reason: "Whisper STT timeout",
        reference_answer: "Choose CP vs AP per operation invariant.",
        why_reference_is_stronger: "Clarifies Linearizability vs Availability under partition.",
      },
    ],
    concept_analysis: {
      strong_concepts: [{ concept: "Consistent Hashing", evidence: "Used virtual nodes in Q1", question_numbers: [1], competencies: ["Scalability"] }],
      partially_understood_concepts: [{ concept: "Backpressure", evidence: "High-level WAL mention", missing_detail: "Queue watermarks", question_numbers: [1] }],
      knowledge_gaps: [{ concept: "Fencing Tokens", severity: "high", missing_detail: "Omitted split-brain lease fencing", recommended_topic: "Distributed Consensus", question_numbers: [1] }],
      unverified_concepts: [{ concept: "CAP Theorem", reason: "Transcription interruption", question_numbers: [2] }],
    },
    improvement_plan: plan,
    report_status: "ready_partial",
    status_detail: {
      message: "All evaluations saved. Retry AI synthesis after cooldown.",
      retry_after_seconds: 45,
    },
  };

  const mockStudio = {
    rewrites: {
      q_1: {
        improved_answer: "Updated benchmark answer adding fencing epochs and split-brain lease checks.",
        structure_guide: ["Step 1: Define invariant", "Step 2: Detail shard placement", "Step 3: Add fencing tokens"],
        key_improvements: ["Added epoch fencing tokens"],
        addressed_concepts: ["Cross-DC quorum fencing"],
        why_stronger: "Closes distributed consensus safety hole.",
        cached: true,
      },
    },
    retries: {
      q_1: [
        {
          attempt_id: "att_ui_1",
          transcript: "Practiced answer with fencing tokens.",
          score_100: 94,
          rating_0_4: 4,
          score_delta_100: 6,
          reasoning: "Strong practice improvement covering fencing tokens.",
          newly_addressed_concepts: ["Cross-DC quorum fencing"],
          dimension_deltas: [{ key: "scalability_architecture", label: "Architecture", practiceScore100: 95, delta100: 5 }],
          improvements: [],
        },
      ],
    },
  };

  const renderShell = (props) =>
    renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(InterviewReportShell, props)
      )
    );

  const htmlFull = renderShell({
    report: mockFullReport,
    studio: mockStudio,
    pastReports: [
      { interview_id: "int_ui_test_1", course_title: "System Design", overall_score: 78, interview_date: mockFullReport.interview_date },
      { interview_id: "int_ui_test_0", course_title: "AI Engineering", overall_score: 72, interview_date: mockFullReport.interview_date },
    ],
    loading: false,
    error: null,
    isAuthenticated: true,
    onRetrySynthesis: () => {},
    onLogout: () => {},
  });

  const htmlStudioCompare = renderToStaticMarkup(
    React.createElement(SectionImprovementStudio, {
      questions: mockFullReport.answer_evaluations,
      studio: mockStudio,
      selectedQuestionId: "q_1",
      initialTab: "compare",
    })
  );

  const htmlStudioRetry = renderToStaticMarkup(
    React.createElement(SectionImprovementStudio, {
      questions: mockFullReport.answer_evaluations,
      studio: mockStudio,
      selectedQuestionId: "q_1",
      initialTab: "retry",
    })
  );

  const idx01 = htmlFull.indexOf("01 — OVERALL PERFORMANCE");
  const idx02 = htmlFull.indexOf("02 — QUESTION ANALYSIS");
  const idx03 = htmlFull.indexOf("03 — SKILL GAP ANALYSIS");
  const idx04 = htmlFull.indexOf("04 — ANSWER IMPROVEMENT STUDIO");
  const idx05 = htmlFull.indexOf("05 — PERSONAL IMPROVEMENT PLAN");
  assert(
    idx01 > -1 && idx02 > idx01 && idx03 > idx02 && idx04 > idx03 && idx05 > idx04 && !htmlFull.includes("06 —"),
    "Rendered DOM contains all 5 approved sections in exact order with no 6th section"
  );
  assert(
    htmlFull.includes("<pre role=\"region\"") && htmlFull.includes("def route_shard"),
    "Code answer rendered safely inside scrollable <pre role=\"region\"><code> container"
  );
  assert(
    htmlFull.includes("Transcription Issue (Excluded from Penalty)") && htmlFull.includes("Retry AI Summary"),
    "Partial report banner, technical failure exclusion, and Retry AI Summary button render properly"
  );
  assert(
    htmlFull.includes("AI-Assisted Upgraded Answer") &&
      htmlFull.includes("Cached") &&
      htmlStudioCompare.includes("Improved AI Rewrite") &&
      htmlStudioCompare.includes("Added epoch fencing tokens") &&
      htmlStudioRetry.includes("Original vs Practice Comparison") &&
      htmlStudioRetry.includes("+6"),
    "Answer Improvement Studio renders rewrite, cached badge, side-by-side compare, and immutable practice score delta"
  );
  assert(
    htmlFull.includes("Logout") && htmlFull.includes("md:hidden") && htmlFull.includes("sm:grid-cols-4") && !forbiddenThemeRegex.test(htmlFull),
    "Rendered report preserves responsive breakpoints, Logout control, and strict PrepSpaces theme"
  );

  const htmlLoading = renderShell({ report: null, loading: true });
  const htmlEmpty = renderShell({ report: null, loading: false, pastReports: [] });
  const htmlError = renderShell({ report: null, loading: false, error: "Forbidden: access denied" });
  assert(
    htmlLoading.toLowerCase().includes("loading your saved interview report") &&
      htmlEmpty.toLowerCase().includes("no completed interview report found") &&
      !htmlEmpty.includes("8.0") &&
      htmlError.includes("Forbidden: access denied"),
    "Loading, empty (no fake demo fallback), and error states render cleanly"
  );
} finally {
  await vite.close();
}

// ------------------------------------------------------------------
// SUITE 6: Question-Echo Scoring Bug Guard (Voice, Typed, Backend Authority)
// ------------------------------------------------------------------
console.log("\n6. Question-Echo Detection Guard (Frontend, Local Rubric, Backend LLM Override)...");

const echoQ = {
  id: "M04-001",
  questionText: "Explain how hybrid retrieval combines BM25 sparse search and dense vector embeddings with reciprocal rank fusion.",
  topic: "RAG & Hybrid Retrieval",
  expectedPoints: [
    "BM25 keyword lexical scoring",
    "Dense vector semantic similarity",
    "Reciprocal rank fusion rank merging",
    "Optional cross-encoder reranking",
  ],
  keywords: ["bm25", "dense", "vector", "reciprocal", "rank", "fusion", "reranking"],
};

const echoInputs = [
  { label: "exact repeat (voice)", mode: "voice", text: echoQ.questionText },
  { label: "lowercase & no punctuation", mode: "typed", text: "explain how hybrid retrieval combines bm25 sparse search and dense vector embeddings with reciprocal rank fusion" },
  { label: "wrapper + minor paraphrase", mode: "voice", text: "Can you explain how hybrid retrieval can combine BM25 sparse search with dense vector embeddings using reciprocal rank fusion?" },
  { label: "partial stem echo", mode: "typed", text: "Explain how hybrid retrieval combines BM25 sparse search and dense vector embeddings" },
];

for (const c of echoInputs) {
  const det = detectQuestionEchoSubmission(c.text, echoQ.questionText);
  const fe = evaluateAnswerWithRubric(echoQ, c.text, c.mode);
  const beLocal = evaluateWithLocalRubric(echoQ, c.text);
  // Even if an external LLM erroneously tries to score high, evaluateAnswer MUST override to 0/4 & 0/100!
  const beAuth = await evaluateAnswer({
    question: echoQ,
    transcript: c.text,
    category: "technical",
    inputMode: c.mode,
    env: { GROQ_API_KEY_1: "mock_key" },
    fetchFn: async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ dimensions: { technical_accuracy: 4, problem_solving: 4, completeness_depth: 4, practical_application: 4, communication_clarity: 4 }, rating_0_4: 4, evaluation_reasoning: "Incorrect positive echo!" }) } }],
        }),
        { status: 200 }
      ),
  });
  assert(
    det.isEcho === true &&
      fe.rating_0_4 === 0 &&
      fe.score_100 === 0 &&
      fe.isQuestionEcho === true &&
      beLocal.rating_0_4 === 0 &&
      beLocal.score_100 === 0 &&
      beAuth.rating_0_4 === 0 &&
      beAuth.score_100 === 0 &&
      beAuth.is_question_echo === true &&
      /repeat|paraphrase|without providing/i.test(beAuth.evaluation_reasoning),
    `Echo guard enforced 0/4 & 0/100 across frontend + local + backend for ${c.label}`
  );
}

// Legitimate substantive answer reusing prompt vocabulary must NOT be falsely rejected!
const legitimateEchoWordsAns =
  "Hybrid retrieval combines BM25 sparse lexical matching with dense vector embeddings because BM25 catches exact rare identifiers and acronyms while dense vectors capture semantic meaning. Reciprocal rank fusion then merges both ranked lists cleanly without needing score calibration, and a cross-encoder reranks the top 20 passages.";
const legitDet = detectQuestionEchoSubmission(legitimateEchoWordsAns, echoQ.questionText);
const legitFe = evaluateAnswerWithRubric(echoQ, legitimateEchoWordsAns, "voice");
const legitBe = evaluateWithLocalRubric(echoQ, legitimateEchoWordsAns);
assert(
  legitDet.isEcho === false &&
    legitFe.isQuestionEcho === false &&
    legitFe.rating_0_4 >= 3 &&
    legitBe.is_question_echo !== true &&
    legitBe.rating_0_4 >= 3,
  `Legitimate technical answer using question words was NOT falsely flagged (fe=${legitFe.rating_0_4}/4, be=${legitBe.rating_0_4}/4)`
);

// ------------------------------------------------------------------
// SUITE 7: Anonymous-to-Authenticated Interview Migration & Ownership
// ------------------------------------------------------------------
console.log("\n7. Guest-to-Authenticated Migration, Idempotency & Cross-User Isolation...");

const migKV = createMemoryKV();
const migEnv = { ENVIRONMENT: "test", PREPSPACES_DB: migKV };
const guestA = "guest_mig_alpha_123456";
const guestB = "guest_mig_beta_987654";

// Guest A creates active session (after Q1) and a completed session + Studio rewrite
const gActiveRes = await app.request(
  "/api/interviews",
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestA },
    body: JSON.stringify({ courseId: "ai-engineering", moduleId: "all", followUpsEnabled: false }),
  },
  migEnv
);
const gActiveJson = await gActiveRes.json();
const gActiveId = gActiveJson.session.id;
const gActiveToken = gActiveJson.guestToken;
const gActiveStart = await app.request(
  `/api/interviews/${gActiveId}/start`,
  { method: "POST", headers: { "x-guest-session-id": guestA, "x-guest-session-token": gActiveToken } },
  migEnv
);
assert(gActiveStart.status === 200, "Guest A started interview session without pre-login wall");

await advanceMockQuestionElapsed(gActiveId, migEnv, 31000);
await app.request(
  `/api/interviews/${gActiveId}/answers`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestA, "x-guest-session-token": gActiveToken },
    body: JSON.stringify({
      questionId: (await (await app.request(`/api/interviews/${gActiveId}`, { headers: { "x-guest-session-id": guestA, "x-guest-session-token": gActiveToken } }, migEnv)).json()).currentQuestion.id,
      transcript: "Artificial intelligence covers broad intelligent behavior while machine learning learns patterns statistically from data and generative AI produces novel outputs.",
      skipFollowUp: true,
    }),
  },
  migEnv
);

// Completed session + studio by Guest A
const gCompRes = await app.request(
  "/api/interviews",
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestA },
    body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", followUpsEnabled: false, guestMode: "trial" }),
  },
  migEnv
);
const gCompJson = await gCompRes.json();
const gCompId = gCompJson.session.id;
const gCompToken = gCompJson.guestToken;
await advanceMockQuestionElapsed(gCompId, migEnv, 31000);
await app.request(
  `/api/interviews/${gCompId}/answers`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestA, "x-guest-session-token": gCompToken },
    body: JSON.stringify({
      questionId: gCompJson.currentQuestion.id,
      transcript: "Deep learning uses multi-layer neural representations whereas traditional ML relies more on manual feature engineering.",
      skipFollowUp: true,
    }),
  },
  migEnv
);
await app.request(
  `/api/interviews/${gCompId}/end`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestA, "x-guest-session-token": gCompToken },
    body: JSON.stringify({ reason: "USER_ENDED" }),
  },
  migEnv
);
await app.request(
  `/api/interviews/${gCompId}/studio/rewrite`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestA, "x-guest-session-token": gCompToken },
    body: JSON.stringify({ questionId: gCompJson.currentQuestion.id }),
  },
  migEnv
);

// Guest B creates separate session that MUST NOT hijack when Alice migrates
const gBRes = await app.request(
  "/api/interviews",
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-guest-session-id": guestB },
    body: JSON.stringify({ courseId: "ai-engineering", moduleId: "all" }),
  },
  migEnv
);
const gBId = (await gBRes.json()).session.id;

// First migration run (includes unowned-by-A session id gBId to verify ownership rejection!)
const { hashIdentifier } = await import("../backend/src/services/storageService.js");
const guestTokenHashes = await Promise.all([hashIdentifier(gActiveToken), hashIdentifier(gCompToken)]);
const mig1 = await migrateGuestToUser([guestA], "usr_alice_mig", migEnv, {
  sessionIds: [gActiveId, gCompId, gBId],
  guestTokenHashes,
});
assert(
  mig1.success === true && mig1.migratedSessions >= 2 && mig1.migratedReports === 0 && mig1.migratedStudioRecords === 0,
  `Migrated guest active/completed sessions without persisting or migrating new reports (sessions=${mig1.migratedSessions}, reports=${mig1.migratedReports})`
);

// Second idempotent migration run (simulating retry after network blip) -> no duplicates!
const mig2 = await migrateGuestToUser([guestA], "usr_alice_mig", migEnv, {
  sessionIds: [gActiveId, gCompId],
});
assert(mig2.success === true, "Repeated migration runs cleanly and idempotently");

const migratedActive = await getInterviewSessionRecord(gActiveId, migEnv);
const migratedCompReport = await getInterviewReportRecord(gCompId, migEnv);
const migratedStudio = await getStudioRecord(gCompId, migEnv);
const untouchedGuestB = await getInterviewSessionRecord(gBId, migEnv);

assert(
  migratedActive.id === gActiveId &&
    migratedActive.ownerAuthUserId === "usr_alice_mig" &&
    migratedActive.ownerType === "authenticated" &&
    migratedActive.answers.length === 1 &&
    migratedActive.currentQuestionIndex === 1,
  "Active guest interview preserved ID, Q1 answer, index=1, and bound ownership to Alice"
);
assert(
  migratedCompReport === null &&
    Object.keys(migratedStudio?.rewrites || {}).length === 0,
  "Completed guest interview report & studio rewrite were NOT persisted to KV during migration"
);
assert(
  !untouchedGuestB.ownerAuthUserId && untouchedGuestB.guestSessionId === guestB,
  "Cross-user guest session hijacking strictly prevented during migration"
);

// Bare guest header can no longer view Alice's migrated private session without Alice's bearer token!
const staleGuestAccess = await app.request(
  `/api/interviews/${gCompId}`,
  { headers: { "x-guest-session-id": guestA } },
  migEnv
);
assert(staleGuestAccess.status === 401 || staleGuestAccess.status === 403, `Anonymous header blocked from migrated private session (status=${staleGuestAccess.status})`);

// ------------------------------------------------------------------
// SUITE 8: Live Dynamic Follow-Up Questions & Folding Lifecycle
// ------------------------------------------------------------------
console.log("\n8. Live Follow-Up Questions, Parent Aggregation & Cap Guards...");

const fuKV = createMemoryKV();
const fuEnv = { PREPSPACES_DB: fuKV };
const fuUserTok = "tok_followup_user";
await saveAuthSession(fuUserTok, { userId: "usr_fu_1", email: "fu@test.com", name: "FollowUpTester" }, fuEnv);

const fuSession = await createSession({
  userId: "usr_fu_1",
  courseId: "ai-engineering",
  moduleId: "all",
  followUpsEnabled: true,
  maxFollowUpsPerQuestion: 1,
  maxTotalFollowUps: 2,
  env: fuEnv,
});
await startSession(fuSession.id, fuEnv);
await advanceMockQuestionElapsed(fuSession.id, fuEnv, 31000);
const fuRootQ1 = fuSession.questions[0];
const fuSlot2OriginalDiff = fuSession.questions[1]?.difficulty;
const fuRootQ3 = fuSession.questions[2];
const fuRootQ4 = fuSession.questions[3];

// Partial Q1 answer triggers slotted follow-up linked via parentQuestionId, consuming Q2 slot with own 60s window
const step1FollowUp = await submitAnswer({
  sessionId: fuSession.id,
  questionId: fuRootQ1.id,
  transcript: "Neural networks learn representations through multiple layers from data.",
  remainingSeconds: 40,
  env: fuEnv,
});
assert(
  step1FollowUp.nextQuestion?.isFollowUp === true &&
    step1FollowUp.nextQuestion?.isSlottedFollowUp === true &&
    step1FollowUp.nextQuestion?.parentQuestionId === fuRootQ1.id &&
    step1FollowUp.nextQuestion?.timeLimitSec === 60 &&
    step1FollowUp.nextQuestion?.difficulty === fuSlot2OriginalDiff &&
    step1FollowUp.session.currentQuestionIndex === 1,
  `Partial Q1 answer generated slotted follow-up consuming Q2 (parent=${fuRootQ1.id}, slot=${step1FollowUp.nextQuestion?.id}, diff=${step1FollowUp.nextQuestion?.difficulty})`
);

// Answering slotted follow-up evaluates independently, prevents follow-up loops, and advances to Q3!
await advanceMockQuestionElapsed(fuSession.id, fuEnv, 31000);
const step2Advance = await submitAnswer({
  sessionId: fuSession.id,
  questionId: step1FollowUp.nextQuestion.id,
  parentQuestionId: fuRootQ1.id,
  followUpQuestionText: step1FollowUp.nextQuestion.questionText,
  transcript: "Specifically, machine learning fits models with structured features whereas deep learning stacks neural layers for end-to-end hierarchical extraction, and generative AI learns token distributions to synthesize novel content.",
  remainingSeconds: 35,
  env: fuEnv,
});
assert(
  Boolean(step2Advance.nextQuestion?.id) &&
    !step2Advance.nextQuestion?.isFollowUp &&
    step2Advance.nextQuestion?.difficulty === fuRootQ3.difficulty &&
    step2Advance.session.currentQuestionIndex === 2 &&
    step2Advance.session.activeFollowUp === null,
  "Slotted follow-up answer advanced cleanly to Q3 without follow-up loops"
);

// Low timer (<15s) skips follow-up cleanly even for partial answers while preserving slot difficulty
await advanceMockQuestionElapsed(fuSession.id, fuEnv, 31000);
const step3LowTimer = await submitAnswer({
  sessionId: fuSession.id,
  questionId: step2Advance.nextQuestion.id,
  transcript: "Contiguous arrays help CPU cache.",
  remainingSeconds: 10,
  env: fuEnv,
});
assert(
  Boolean(step3LowTimer.nextQuestion?.id) &&
    !step3LowTimer.nextQuestion?.isFollowUp &&
    step3LowTimer.session.currentQuestionIndex === 3 &&
    step3LowTimer.nextQuestion?.difficulty === fuRootQ4.difficulty,
  "Low remaining timer gracefully skipped follow-up generation"
);

// End session and verify slotted follow-up is counted cleanly in Q1..Q3 sequential report rows
const fuEnded = await endSession({ sessionId: fuSession.id, reason: "USER_ENDED", env: fuEnv });
const fuReportQ2 = fuEnded.report.answer_evaluations[1];
assert(
  fuEnded.report.answer_evaluations.length === 3 &&
    fuReportQ2?.isFollowUp === true &&
    fuReportQ2?.isSlottedFollowUp === true &&
    fuReportQ2?.parentQuestionId === fuRootQ1.id,
  `Final report counted slotted follow-up in 3 sequential rows with parent link preserved (count=${fuEnded.report.answer_evaluations.length}, q2Parent=${fuReportQ2?.parentQuestionId})`
);

// ------------------------------------------------------------------
// SUITE 9: Rate-Limit Priority Reserve & Legacy Read Compatibility
// ------------------------------------------------------------------
console.log("\n9. Live Headroom Protection & Legacy 0-10 Read Compatibility...");

const headroomMgr = new CentralizedRateLimitAndQueueManager();
// Simulate near-exhausted minute tokens remaining across primary pool Keys 1..4 (2400 tokens left)
for (const idx of [1, 2, 3, 4]) {
  const kState = headroomMgr.keyStates.get(idx);
  kState.providerLimits.remainingRequests = 4;
  kState.providerLimits.remainingTokens = 2400;
}

const bgDenied = await headroomMgr.reserveQuota({
  serviceType: "llm",
  estimatedTokens: 1200,
  priority: "report_synthesis",
  operationType: "report_synthesis",
});
const liveAllowed = await headroomMgr.reserveQuota({
  serviceType: "llm",
  estimatedTokens: 1200,
  priority: "live_evaluation",
  operationType: "live_evaluation",
});
assert(
  bgDenied.allowed === false && liveAllowed.allowed === true,
  "Background report synthesis yielded remaining token headroom (2400 < 1200+2000) while live evaluation succeeded"
);

// Verify legacy 0-10 persisted report adapts cleanly on GET /:id/report
const legacySession = await createSession({ userId: "usr_alice_mig", courseId: "ai-engineering", env: migEnv });
await saveInterviewReportRecord(
  {
    report_id: `rep_${legacySession.id}`,
    interview_id: legacySession.id,
    owner_type: "authenticated",
    owner_user_id: "usr_alice_mig",
    overall_score: 75,
    overallScore: 75,
    overall_rating: 7.5,
    report_status: "ready",
    answer_evaluations: [
      { questionId: "q_1", questionNumber: 1, question: "Test Q", student_answer: "Test A", rating: 8, score_100: 80 },
    ],
  },
  migEnv
);
await saveAuthSession("tok_alice_mig", { userId: "usr_alice_mig", email: "alice@mig.com", name: "Alice" }, migEnv);
await grantDevTestPremium({ userId: "usr_alice_mig", env: migEnv });
const legRes = await app.request(
  `/api/interviews/${legacySession.id}/report`,
  { headers: { Authorization: "Bearer tok_alice_mig" } },
  migEnv
);
const legData = await legRes.json();
assert(
  legRes.status === 200 &&
    legData.report?.overall_rating_0_4 === 3 &&
    legData.report?.answer_evaluations?.[0]?.rating_0_4 === 3 &&
    legData.report?.answer_evaluations?.[0]?.rating === undefined,
  "Legacy 0-10 archived report cleanly normalized onto 0-4 scale on read without mutation"
);

console.log("\n========================================================");
console.log(`TOTAL REPORT SYSTEM TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("========================================================\n");

if (failed > 0) process.exit(1);
