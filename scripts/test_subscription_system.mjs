/**
 * PrepSpaces Phase 1 Subscription System Comprehensive Test Suite
 *
 * Covers all 13 mandatory test scenarios plus security, provider-independence,
 * webhook deduplication, queue-admit enforcement, legacy KV reconciliation,
 * and merge-guest bypass prevention.
 *
 * Run with: node scripts/test_subscription_system.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import app from "../backend/src/index.js";
import {
  saveSession as saveAuthSession,
  saveInterviewSessionRecord,
  saveInterviewReportRecord,
  upsertUserSessionsIndex,
} from "../backend/src/services/storageService.js";
import {
  getUserEntitlements,
  grantDevTestPremium,
  revokeDevTestPremium,
  reserveInterviewStart,
  confirmInterviewStartConsumed,
  releaseInterviewStartReservation,
  adjustUserInterviewCredits,
  isCourseAllowedForEntitlements,
  reconcileAbandonedReservations,
  applyReportEntitlements,
  RESERVATION_TTL_MS,
} from "../backend/src/services/entitlementService.js";
import {
  resetMemorySubscriptionStore,
  recordPaymentTransaction,
  listUserPaymentTransactions,
  getUsageEventBySession,
} from "../backend/src/services/subscriptionRepository.js";
import { registerPaymentProvider } from "../backend/src/services/payments/paymentProviderInterface.js";
import { processPaymentWebhook } from "../backend/src/services/payments/webhookHandler.js";
import { InterviewCoordinatorDO } from "../backend/src/durableObjects/InterviewCoordinatorDO.js";
import { getCoordinatorClient } from "../backend/src/services/rateLimitAndKeyManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

let total = 0;
let passed = 0;
let failed = 0;

function check(desc, cond, detail = "") {
  total++;
  if (cond) {
    passed++;
    console.log(`  [PASS] ${desc}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${desc}${detail ? ` -> ${detail}` : ""}`);
  }
}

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

function createSimulatedDO(env = {}) {
  const storageMap = new Map();
  let alarmAt = null;
  const ctx = {
    blockConcurrencyWhile: async (fn) => await fn(),
    storage: {
      get: async (k) => storageMap.get(k) ?? null,
      put: async (k, v) => storageMap.set(k, v),
      getAlarm: async () => alarmAt,
      setAlarm: async (ts) => {
        alarmAt = ts;
      },
    },
  };
  const instance = new InterviewCoordinatorDO(ctx, env);
  return {
    idFromName: (n) => n,
    get: () => ({
      fetch: async (url, init) => await instance.fetch(new Request(url, init)),
    }),
  };
}

function createMockExecutionContext() {
  const pending = [];
  return {
    waitUntil(promise) {
      pending.push(Promise.resolve(promise).catch(() => {}));
    },
    passThroughOnException() {},
    async flush() {
      await Promise.all(pending);
    },
  };
}

async function run() {
  console.log("=============================================================");
  console.log("   PREPSPACES PHASE 1 SUBSCRIPTION SYSTEM TEST SUITE         ");
  console.log("=============================================================\n");

  const kv = createMemoryKV();
  const env = {
    ENVIRONMENT: "test",
    ADMIN_API_KEY: "test_admin_secret_key_1234567890",
    PREPSPACES_DB: kv,
  };
  env.INTERVIEW_COORDINATOR = createSimulatedDO(env);
  resetMemorySubscriptionStore(env);

  // ------------------------------------------------------------------
  // 0. D1 Migration Schema Checks
  // ------------------------------------------------------------------
  console.log("0. D1 Migration Schema Integrity");
  const migrationPath = path.join(projectRoot, "backend/migrations/0002_subscription_system.sql");
  const migrationSql = fs.readFileSync(migrationPath, "utf8");
  for (const tbl of [
    "subscription_plans",
    "plan_prices",
    "user_subscriptions",
    "payment_transactions",
    "interview_usage_events",
    "interview_credit_adjustments",
    "webhook_events",
  ]) {
    check(`Migration defines table ${tbl}`, migrationSql.includes(`CREATE TABLE IF NOT EXISTS ${tbl}`));
  }
  check("Migration seeds basic & premium plans", migrationSql.includes("'basic'") && migrationSql.includes("'premium'"));
  check("Migration seeds INR ₹299/₹1,999 and USD $9.99/$79.99", migrationSql.includes("29900") && migrationSql.includes("199900") && migrationSql.includes("999") && migrationSql.includes("7999"));
  check("Migration enforces UNIQUE(session_id) on interview_usage_events", migrationSql.includes("session_id TEXT NOT NULL UNIQUE"));
  check("Migration has no card columns (pan/cvv/card_number)", !/\b(card_number|cvv|cvc|pan)\b/i.test(migrationSql));

  // ------------------------------------------------------------------
  // 1. New user receives Basic automatically
  // ------------------------------------------------------------------
  console.log("\n1. New User Default Basic Entitlement");
  const newUserTok = "tok_sub_new_user";
  const newUserId = "usr_sub_new_001";
  await saveAuthSession(newUserTok, { userId: newUserId, email: "new@test.com", name: "New User" }, env);

  const meRes = await app.request(
    "/api/subscriptions/me",
    { headers: { Authorization: `Bearer ${newUserTok}` } },
    env
  );
  const meData = await meRes.json();
  check("GET /api/subscriptions/me returns 200", meRes.status === 200);
  check("New user plan is basic", meData.entitlements?.plan === "basic");
  check("New user allowance is 5/month, 1/day", meData.entitlements?.monthlyInterviewAllowance === 5 && meData.entitlements?.dailyInterviewLimit === 1);
  check("New user only allowed beginner", JSON.stringify(meData.entitlements?.allowedExperienceLevels) === '["beginner"]');
  check("New user has basic feedback & history, no studio", meData.entitlements?.reportPermissions?.basicFeedback === true && meData.entitlements?.reportPermissions?.answerImprovementStudio === false);
  check("Course access honestly reflects Phase 1 open access (scope=all)", meData.entitlements?.coursePermissions?.scope === "all" && meData.entitlements?.coursePermissions?.allCoursesAllowed === true);

  // Realistic ExecutionContext catalog check
  const execCtx = createMockExecutionContext();
  const catalogRes = await app.request("/api/interviews/catalog", {}, env, execCtx);
  await execCtx.flush();
  check("GET /api/interviews/catalog returns 200 with realistic ExecutionContext", catalogRes.status === 200);
  const catalogNoCtxRes = await app.request("/api/interviews/catalog", {}, env);
  check("GET /api/interviews/catalog returns 200 without ExecutionContext", catalogNoCtxRes.status === 200);

  // Unauthenticated /me rejected
  const unauthMe = await app.request("/api/subscriptions/me", {}, env);
  check("Unauthenticated /api/subscriptions/me returns 401", unauthMe.status === 401);

  // Public pricing endpoint
  const pricingRes = await app.request("/api/subscriptions/pricing", {}, env);
  const pricingData = await pricingRes.json();
  check("GET /api/subscriptions/pricing returns both plans", pricingRes.status === 200 && pricingData.plans?.length === 2);
  check("Checkout is disabled (not simulated)", pricingData.checkoutEnabled === false);

  // ------------------------------------------------------------------
  // 2. Existing users retain account & history + legacy reconciliation
  // ------------------------------------------------------------------
  console.log("\n2. Existing User Legacy History & Reconciliation");
  const legacyTok = "tok_sub_legacy";
  const legacyUserId = "usr_sub_legacy_001";
  await saveAuthSession(legacyTok, { userId: legacyUserId, email: "legacy@test.com", name: "Legacy User" }, env);

  const nowMs = Date.now();
  const startedSessId = "int_legacy_started_1";
  const pendingSessId = "int_legacy_pending_1";
  await saveInterviewSessionRecord(
    {
      id: startedSessId,
      ownerType: "authenticated",
      ownerAuthUserId: legacyUserId,
      status: "COMPLETED",
      experienceLevel: "beginner",
      startedAt: nowMs - 3600 * 1000,
      createdAt: nowMs - 3600 * 1000,
    },
    env
  );
  await saveInterviewSessionRecord(
    {
      id: pendingSessId,
      ownerType: "authenticated",
      ownerAuthUserId: legacyUserId,
      status: "PENDING",
      experienceLevel: "beginner",
      startedAt: null,
      createdAt: nowMs - 1800 * 1000,
    },
    env
  );
  await upsertUserSessionsIndex(`auth:${legacyUserId}`, { id: startedSessId, status: "COMPLETED", createdAt: nowMs - 3600 * 1000 }, env);
  await upsertUserSessionsIndex(`auth:${legacyUserId}`, { id: pendingSessId, status: "PENDING", createdAt: nowMs - 1800 * 1000 }, env);

  const legacyEnt = await getUserEntitlements(legacyUserId, env, { nowMs });
  check("Legacy user defaults to Basic", legacyEnt.plan === "basic");
  check("Legacy started session reconciled (used=1)", legacyEnt.usedInterviewCount === 1);
  check("Legacy PENDING preview session NOT counted", (await getUsageEventBySession(pendingSessId, env)) === null);

  // ------------------------------------------------------------------
  // 3. Basic user can start Beginner (and previews do NOT deduct)
  // ------------------------------------------------------------------
  console.log("\n3. Basic User Can Start Beginner (Previews Free)");
  const createBeg1 = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ courseId: "ai-engineering", experienceLevel: "beginner" }),
    },
    env
  );
  const beg1Json = await createBeg1.json();
  check("Basic user can create Beginner preview (201)", createBeg1.status === 201);
  const entAfterPreview = await getUserEntitlements(newUserId, env);
  check("Creating preview does NOT deduct interview quota", entAfterPreview.usedInterviewCount === 0);

  const startBeg1 = await app.request(
    `/api/interviews/${beg1Json.session.id}/start`,
    { method: "POST", headers: { Authorization: `Bearer ${newUserTok}` } },
    env
  );
  check("Basic user can start Beginner (200)", startBeg1.status === 200);
  const entAfterStart = await getUserEntitlements(newUserId, env);
  check("Starting Beginner deducts 1 credit", entAfterStart.usedInterviewCount === 1 && entAfterStart.dailyUsedCount === 1);

  // ------------------------------------------------------------------
  // 4. Basic user cannot start paid levels (create, start, or merge-guest)
  // ------------------------------------------------------------------
  console.log("\n4. Basic User Blocked from Paid Levels");
  for (const paidLevel of ["intermediate", "advanced", "expert"]) {
    const blockedCreate = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
        body: JSON.stringify({ courseId: "system-design", experienceLevel: paidLevel }),
      },
      env
    );
    const blockedJson = await blockedCreate.json();
    check(`Basic blocked from ${paidLevel} (403 LEVEL_LOCKED)`, blockedCreate.status === 403 && blockedJson.code === "LEVEL_LOCKED");
  }

  // Attempt bypass: create guest Expert session should be blocked directly (403 LEVEL_LOCKED)
  const guestExpCreate = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: "system-design", experienceLevel: "expert" }),
    },
    env
  );
  const guestExpCreateJson = await guestExpCreate.json();
  check("Guest blocked from creating Expert session (403 LEVEL_LOCKED)", guestExpCreate.status === 403 && guestExpCreateJson.code === "LEVEL_LOCKED");

  // Also test defense-in-depth: pre-existing PENDING guest Expert session blocked at start, evaluate, voice, and merge-guest
  const seededGuestToken = "gst_expert_bypass_test_token";
  const seededGuestHash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(seededGuestToken)))
  ).map((b) => b.toString(16).padStart(2, "0")).join("");
  const seededGuestExpId = "int_guest_exp_seeded";
  await saveInterviewSessionRecord(
    {
      id: seededGuestExpId,
      ownerType: "guest",
      isGuest: true,
      ownerAuthUserId: null,
      guestSessionId: "g_exp_1",
      guestTokenHash: seededGuestHash,
      status: "PENDING",
      courseId: "system-design",
      level: "expert",
      experienceLevel: "expert",
      questions: [{ id: "q1", questionText: "Design a global KV store" }],
      answers: [],
      createdAt: Date.now(),
    },
    env
  );
  const guestStartBypass = await app.request(
    `/api/interviews/${seededGuestExpId}/start`,
    { method: "POST", headers: { "x-guest-session-token": seededGuestToken } },
    env
  );
  check("Guest blocked from starting seeded Expert PENDING session (403 LEVEL_LOCKED)", guestStartBypass.status === 403);

  const guestVoiceBypass = await app.request(
    "/api/voice/tts",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-guest-session-token": seededGuestToken },
      body: JSON.stringify({ text: "Hello", sessionId: seededGuestExpId }),
    },
    env
  );
  check("Guest blocked from voice TTS on Expert PENDING session (403 LEVEL_LOCKED)", guestVoiceBypass.status === 403);

  const guestEvalBypass = await app.request(
    "/api/interviews/evaluate",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-guest-session-token": seededGuestToken },
      body: JSON.stringify({
        sessionId: seededGuestExpId,
        question: { id: "q1", questionText: "Design a global KV store" },
        transcript: "Use consistent hashing and quorum replication.",
      }),
    },
    env
  );
  check("Guest blocked from evaluate on Expert PENDING session (403 LEVEL_LOCKED)", guestEvalBypass.status === 403);

  const bypassMergeRes = await app.request(
    "/api/interviews/merge-guest",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${newUserTok}`,
        "x-guest-session-token": seededGuestToken,
      },
      body: JSON.stringify({ sessionId: seededGuestExpId }),
    },
    env
  );
  check("Guest->Basic merge-guest blocked for Expert session (403)", bypassMergeRes.status === 403);

  // Omitted level defaults to beginner (not mid/intermediate)
  const omittedLevelRes = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ courseId: "ai-engineering" }),
    },
    env
  );
  const omittedLevelJson = await omittedLevelRes.json();
  check("Omitted level defaults to beginner (201, beginner)", omittedLevelRes.status === 201 && omittedLevelJson.session?.experienceLevel === "beginner");

  // Extend PENDING session rejected (409 SESSION_NOT_ACTIVE)
  const extendPendingRes = await app.request(
    `/api/interviews/${omittedLevelJson.session.id}/extend`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ extraQuestions: 2 }),
    },
    env
  );
  const extendPendingJson = await extendPendingRes.json();
  check("Extending PENDING session rejected (409 SESSION_NOT_ACTIVE)", extendPendingRes.status === 409 && extendPendingJson.code === "SESSION_NOT_ACTIVE");

  // ------------------------------------------------------------------
  // 5. Daily interview restriction (Basic: max 1/day)
  // ------------------------------------------------------------------
  console.log("\n5. Basic Daily Limit Enforcement (1/day)");
  const createBeg2 = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ courseId: "ai-engineering", experienceLevel: "beginner" }),
    },
    env
  );
  const beg2Json = await createBeg2.json();
  const startBeg2 = await app.request(
    `/api/interviews/${beg2Json.session.id}/start`,
    { method: "POST", headers: { Authorization: `Bearer ${newUserTok}` } },
    env
  );
  const startBeg2Json = await startBeg2.json();
  check("2nd interview same day blocked with 429 DAILY_LIMIT_REACHED", startBeg2.status === 429 && startBeg2Json.code === "DAILY_LIMIT_REACHED");

  // ------------------------------------------------------------------
  // 6. Monthly interview restriction (Basic: max 5/calendar month)
  // ------------------------------------------------------------------
  console.log("\n6. Basic Monthly Limit Enforcement (5/calendar month)");
  const monthlyUser = "usr_sub_monthly_001";
  const baseDay = Date.parse("2026-06-01T10:00:00.000Z");
  for (let d = 0; d < 5; d++) {
    const dayTs = baseDay + d * 86400 * 1000;
    const r = await reserveInterviewStart({
      userId: monthlyUser,
      sessionId: `int_m_${d}`,
      experienceLevel: "beginner",
      env,
      nowMs: dayTs,
    });
    if (r.allowed) {
      await confirmInterviewStartConsumed({ sessionId: `int_m_${d}`, env, nowMs: dayTs + 1000 });
    }
    check(`Basic day ${d + 1}/5 allowed`, r.allowed === true);
  }
  const sixth = await reserveInterviewStart({
    userId: monthlyUser,
    sessionId: "int_m_6",
    experienceLevel: "beginner",
    env,
    nowMs: baseDay + 5 * 86400 * 1000,
  });
  check("Basic 6th interview in same calendar month blocked (MONTHLY_LIMIT_REACHED)", sixth.allowed === false && sixth.code === "MONTHLY_LIMIT_REACHED");

  // Next calendar month resets cleanly
  const nextMonth = await reserveInterviewStart({
    userId: monthlyUser,
    sessionId: "int_m_next_month",
    experienceLevel: "beginner",
    env,
    nowMs: Date.parse("2026-07-01T10:00:00.000Z"),
  });
  check("Basic quota resets on next calendar month", nextMonth.allowed === true);

  // ------------------------------------------------------------------
  // 7 & 8. Premium unlocks all 4 levels + 10 TOTAL per billing period
  // ------------------------------------------------------------------
  console.log("\n7 & 8. Premium Access All Levels & 10 Total Quota");
  const premTok = "tok_sub_premium";
  const premUser = "usr_sub_prem_001";
  await saveAuthSession(premTok, { userId: premUser, email: "prem@test.com", name: "Prem User" }, env);

  // Verify production environment hard-blocks dev/test grants
  const prodGrantRes = await app.request(
    "/api/subscriptions/dev/grant-premium",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-key": env.ADMIN_API_KEY },
      body: JSON.stringify({ userId: premUser }),
    },
    { ...env, ENVIRONMENT: "production" }
  );
  check("Dev test grant strictly blocked in production (403)", prodGrantRes.status === 403);

  // Grant via controlled dev/test endpoint
  const grantRes = await app.request(
    "/api/subscriptions/dev/grant-premium",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-key": env.ADMIN_API_KEY },
      body: JSON.stringify({ userId: premUser, billingInterval: "monthly", region: "IN" }),
    },
    env
  );
  check("Dev test grant succeeds in test env with admin key", grantRes.status === 200);

  const premLevels = ["beginner", "intermediate", "advanced", "expert"];
  let premAllowedCount = 0;
  for (let i = 0; i < 10; i++) {
    const lvl = premLevels[i % 4];
    const r = await reserveInterviewStart({
      userId: premUser,
      sessionId: `int_prem_${i}`,
      experienceLevel: lvl,
      env,
    });
    if (r.allowed) premAllowedCount++;
  }
  check("Premium allows 10 total interviews across all 4 levels", premAllowedCount === 10);

  const prem11 = await reserveInterviewStart({
    userId: premUser,
    sessionId: "int_prem_11",
    experienceLevel: "beginner",
    env,
  });
  check("Premium 11th interview blocked (MONTHLY_LIMIT_REACHED)", prem11.allowed === false && prem11.code === "MONTHLY_LIMIT_REACHED");

  // Course access: Phase 1 honestly grants open read access to published courses for both plans
  const premEnt = await getUserEntitlements(premUser, env);
  const basicEnt = await getUserEntitlements(newUserId, env);
  check("Premium accesses all published courses", isCourseAllowedForEntitlements("blockchain", premEnt) && isCourseAllowedForEntitlements("data-science", premEnt));
  check("Basic matches Phase 1 open published course access (no false Premium lock)", basicEnt.coursePermissions?.scope === "all" && isCourseAllowedForEntitlements("blockchain", basicEnt));

  // Studio feature locks for Basic (rewrite, retry on session; GET /studio checked on completed report below)
  const studioBasic = await app.request(
    `/api/interviews/${beg1Json.session.id}/studio/rewrite`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ questionId: "q1" }),
    },
    env
  );
  check("Basic user blocked from Answer Improvement Studio rewrite (403 FEATURE_LOCKED)", studioBasic.status === 403);

  const studioRetryBasic = await app.request(
    `/api/interviews/${beg1Json.session.id}/studio/retry`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ questionId: "q1", transcript: "Retry answer" }),
    },
    env
  );
  check("Basic user blocked from Answer Improvement Studio retry (403 FEATURE_LOCKED)", studioRetryBasic.status === 403);

  // Strict Basic report allowlist across GET /:id and GET /:id/report
  const leakSessionId = "int_report_leak_check";
  const secretReport = {
    report_id: "rep_secret_1",
    interview_id: leakSessionId,
    course_id: "ai-engineering",
    overall_score: 78,
    grade: "B+",
    performance_summary: "Good foundational understanding.",
    strengths: ["Clear structure"],
    improvement_areas: ["Deeper metrics"],
    skill_scores: { architecture: 99 },
    rubric_snapshot: { secret: "RUBRIC_SECRET" },
    integrity_summary: { secret: "INTEGRITY_SECRET" },
    model_used: "secret-model-v9",
    token_usage: { total: 4200 },
    answer_evaluations: [
      {
        questionId: "q1",
        score_100: 78,
        reference_answer: "REFERENCE_ANSWER_SECRET",
        missing_concepts: ["MISSING_CONCEPT_SECRET"],
      },
    ],
    concept_analysis: { knowledge_gaps: ["GAP_SECRET"] },
    improvement_plan: { summary: "PLAN_SECRET", recommended_modules: ["M1"] },
  };
  await saveInterviewSessionRecord(
    {
      id: leakSessionId,
      ownerType: "authenticated",
      ownerAuthUserId: newUserId,
      status: "COMPLETED",
      experienceLevel: "beginner",
      questions: [{ id: "q1", questionText: "What is RAG?" }],
      answers: [
        {
          questionId: "q1",
          score_100: 78,
          reference_answer: "REFERENCE_ANSWER_SECRET",
          missing_concepts: ["MISSING_CONCEPT_SECRET"],
        },
      ],
      report: secretReport,
      createdAt: Date.now(),
    },
    env
  );
  await saveInterviewReportRecord(secretReport, env);

  const studioGetBasic = await app.request(
    `/api/interviews/${leakSessionId}/studio`,
    { method: "GET", headers: { Authorization: `Bearer ${newUserTok}` } },
    env
  );
  check("Basic user blocked from GET /studio (403 FEATURE_LOCKED)", studioGetBasic.status === 403);

  const leakGetSessText = await (await app.request(`/api/interviews/${leakSessionId}`, { headers: { Authorization: `Bearer ${newUserTok}` } }, env)).text();
  const leakGetReportText = await (await app.request(`/api/interviews/${leakSessionId}/report`, { headers: { Authorization: `Bearer ${newUserTok}` } }, env)).text();
  const secretMarkers = ["RUBRIC_SECRET", "INTEGRITY_SECRET", "secret-model-v9", "REFERENCE_ANSWER_SECRET", "MISSING_CONCEPT_SECRET", "GAP_SECRET", "PLAN_SECRET", "skill_scores", "token_usage"];
  check("GET /api/interviews/:id strips ALL Premium report/answer fields for Basic", secretMarkers.every((m) => !leakGetSessText.includes(m)));
  check("GET /api/interviews/:id/report strips ALL Premium fields for Basic", secretMarkers.every((m) => !leakGetReportText.includes(m)));
  const projectedBasic = applyReportEntitlements(secretReport, basicEnt);
  check("applyReportEntitlements allows summary score & basic arrays only", projectedBasic.overall_score === 78 && projectedBasic.answer_evaluations.length === 0 && projectedBasic.concept_analysis.locked === true);

  // ------------------------------------------------------------------
  // 9. Duplicate starts do NOT deduct twice
  // ------------------------------------------------------------------
  console.log("\n9. Duplicate Start Idempotency");
  const dupUser = "usr_sub_dup_001";
  const dup1 = await reserveInterviewStart({ userId: dupUser, sessionId: "int_dup_same", experienceLevel: "beginner", env });
  const dup2 = await reserveInterviewStart({ userId: dupUser, sessionId: "int_dup_same", experienceLevel: "beginner", env });
  const dupEnt = await getUserEntitlements(dupUser, env);
  check("Duplicate start returns alreadyCharged=true", dup1.allowed && dup2.allowed && dup2.alreadyCharged === true);
  check("Duplicate start deducts only once (used=1)", dupEnt.usedInterviewCount === 1);

  // ------------------------------------------------------------------
  // 10. Concurrent requests cannot exceed quotas
  // ------------------------------------------------------------------
  console.log("\n10. Concurrency Safety (Burst Promise.all)");
  const concBasicUser = "usr_sub_conc_basic";
  const basicBurst = await Promise.all(
    Array.from({ length: 8 }, (_, idx) =>
      reserveInterviewStart({
        userId: concBasicUser,
        sessionId: `int_conc_b_${idx}`,
        experienceLevel: "beginner",
        env,
      })
    )
  );
  const basicWins = basicBurst.filter((r) => r.allowed).length;
  check("Basic concurrent burst allows strictly 1 (daily cap)", basicWins === 1, `got ${basicWins}`);

  const concPremUser = "usr_sub_conc_prem";
  await grantDevTestPremium({ userId: concPremUser, env });
  const premBurst = await Promise.all(
    Array.from({ length: 15 }, (_, idx) =>
      reserveInterviewStart({
        userId: concPremUser,
        sessionId: `int_conc_p_${idx}`,
        experienceLevel: premLevels[idx % 4],
        env,
      })
    )
  );
  const premWins = premBurst.filter((r) => r.allowed).length;
  check("Premium concurrent burst allows strictly 10", premWins === 10, `got ${premWins}`);

  // ------------------------------------------------------------------
  // 11. Failed technical start releases reservation (no lost credit)
  // ------------------------------------------------------------------
  console.log("\n11. Failed Technical Start Refunds Credit");
  const failUser = "usr_sub_fail_001";
  const rFail = await reserveInterviewStart({ userId: failUser, sessionId: "int_fail_1", experienceLevel: "beginner", env });
  check("Initial reservation succeeds", rFail.allowed === true);
  await releaseInterviewStartReservation({ sessionId: "int_fail_1", reason: "provider_outage", env });
  const entAfterRelease = await getUserEntitlements(failUser, env);
  check("Released reservation restores usedCount to 0", entAfterRelease.usedInterviewCount === 0 && entAfterRelease.dailyUsedCount === 0);
  const retryAfterRelease = await reserveInterviewStart({ userId: failUser, sessionId: "int_fail_2", experienceLevel: "beginner", env });
  check("User can immediately start another interview after failed start", retryAfterRelease.allowed === true);

  // 11b. Abandoned reservation recovery (Worker crash TTL)
  const crashUser = "usr_sub_crash_001";
  const tCrash = Date.now() - RESERVATION_TTL_MS - 10_000;
  await reserveInterviewStart({ userId: crashUser, sessionId: "int_crash_pending", experienceLevel: "beginner", env, nowMs: tCrash });
  await saveInterviewSessionRecord(
    { id: "int_crash_pending", ownerType: "authenticated", ownerAuthUserId: crashUser, status: "PENDING", startedAt: null },
    env
  );
  const recPending = await reconcileAbandonedReservations(crashUser, env, Date.now());
  const crashEntAfterRelease = await getUserEntitlements(crashUser, env, { skipReconcile: true });
  check("Stale PENDING reservation auto-released & credit restored", recPending.released === 1 && crashEntAfterRelease.usedInterviewCount === 0);

  await reserveInterviewStart({ userId: crashUser, sessionId: "int_crash_active", experienceLevel: "beginner", env, nowMs: tCrash });
  await saveInterviewSessionRecord(
    { id: "int_crash_active", ownerType: "authenticated", ownerAuthUserId: crashUser, status: "ACTIVE", startedAt: tCrash + 1000 },
    env
  );
  const recActive = await reconcileAbandonedReservations(crashUser, env, Date.now());
  const activeUsageEv = await getUsageEventBySession("int_crash_active", env);
  check("Stale ACTIVE reservation auto-promoted to consumed", recActive.promoted === 1 && activeUsageEv?.status === "consumed");

  // 11c. Fail-closed storage check (missing SUBSCRIPTIONS_DB in production/staging/unset ENVIRONMENT)
  for (const label of ["production", "staging", undefined]) {
    const noD1Env = { PREPSPACES_DB: kv, ...(label ? { ENVIRONMENT: label } : {}) };
    const failMe = await app.request("/api/subscriptions/me", { headers: { Authorization: `Bearer ${newUserTok}` } }, noD1Env);
    const failMeJson = await failMe.json();
    check(`Missing D1 fails closed with 503 when ENVIRONMENT=${label ?? "unset"}`, failMe.status === 503 && failMeJson.code === "SUBSCRIPTION_STORAGE_UNAVAILABLE");
  }
  const failUsage = await app.request("/api/subscriptions/usage", { headers: { Authorization: `Bearer ${newUserTok}` } }, { PREPSPACES_DB: kv, ENVIRONMENT: "staging" });
  check("GET /api/subscriptions/usage fails closed (503) in staging without D1", failUsage.status === 503);
  const failTx = await app.request("/api/subscriptions/transactions", { headers: { Authorization: `Bearer ${newUserTok}` } }, { PREPSPACES_DB: kv, ENVIRONMENT: "production" });
  check("GET /api/subscriptions/transactions fails closed (503) in production without D1", failTx.status === 503);

  // 11d. Queue admission after 2-minute reservation TTL & legitimate queued user credit preservation
  console.log("\n11d. Queue Admission After 2-Minute TTL & Re-Claim Safety");
  const qtUser = "usr_sub_queue_ttl";
  const qtTok = "tok_sub_queue_ttl";
  await saveAuthSession(qtTok, { userId: qtUser, email: "qttl@test.com", name: "Queue TTL User" }, env);
  const qtCreateRes = await app.request(
    "/api/interviews",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${qtTok}` },
      body: JSON.stringify({ courseId: "ai-engineering", experienceLevel: "beginner" }),
    },
    env
  );
  const qtCreateJson = await qtCreateRes.json();
  const qtSessId = qtCreateJson.session.id;

  // Simulate queued state (no credit reserved while waiting)
  const qtCoord = getCoordinatorClient(env);
  await qtCoord.requestInterviewSlot({
    sessionId: qtSessId,
    candidateId: qtUser,
    courseId: "ai-engineering",
    moduleId: "all",
  });
  // Even >2 minutes after entering queue, reconciliation must NOT create or forfeit credits
  const futureAfterTtl = Date.now() + RESERVATION_TTL_MS + 30_000;
  const qtEntWaiting = await getUserEntitlements(qtUser, env, { nowMs: futureAfterTtl });
  check("Queued user has 0 credits deducted before admission", qtEntWaiting.usedInterviewCount === 0);

  // Simulate admission after >2 minutes via GET /queue-status
  const qtAdmit1 = await app.request(
    `/api/interviews/${qtSessId}/queue-status`,
    { headers: { Authorization: `Bearer ${qtTok}` } },
    env
  );
  const qtAdmit1Json = await qtAdmit1.json();
  const qtUsageAfterAdmit = await getUsageEventBySession(qtSessId, env);
  check(
    "Queue admission after >2 min TTL transitions to ACTIVE and consumes 1 credit",
    qtAdmit1.status === 200 &&
      qtAdmit1Json.status === "ADMITTED" &&
      qtAdmit1Json.session?.status === "ACTIVE" &&
      qtUsageAfterAdmit?.status === "consumed"
  );

  // Re-polling queue-status after admission must NOT double-charge
  await app.request(`/api/interviews/${qtSessId}/queue-status`, { headers: { Authorization: `Bearer ${qtTok}` } }, env);
  const qtEntFinal = await getUserEntitlements(qtUser, env);
  check("Re-polling admitted queue-status does not double-charge (used=1)", qtEntFinal.usedInterviewCount === 1);

  // Re-claim safety: released reservation for same sessionId can be re-reserved once later
  const reclaimUser = "usr_sub_reclaim";
  const rc1 = await reserveInterviewStart({ userId: reclaimUser, sessionId: "int_reclaim_1", experienceLevel: "beginner", env });
  await releaseInterviewStartReservation({ sessionId: "int_reclaim_1", reason: "transient_error", env });
  const entAfterRcRelease = await getUserEntitlements(reclaimUser, env);
  const rc2 = await reserveInterviewStart({ userId: reclaimUser, sessionId: "int_reclaim_1", experienceLevel: "beginner", env });
  const entAfterRc2 = await getUserEntitlements(reclaimUser, env);
  check(
    "Released reservation can be cleanly re-claimed once with total used=1",
    rc1.allowed &&
      entAfterRcRelease.usedInterviewCount === 0 &&
      rc2.allowed &&
      rc2.alreadyCharged === false &&
      entAfterRc2.usedInterviewCount === 1
  );

  // ------------------------------------------------------------------
  // 12. Subscription expiry returns user to Basic
  // ------------------------------------------------------------------
  console.log("\n12. Subscription Expiry Reverts User to Basic");
  const expUser = "usr_sub_exp_001";
  const tStart = Date.parse("2026-01-01T00:00:00.000Z");
  const tEnd = Date.parse("2026-01-31T00:00:00.000Z");
  await grantDevTestPremium({
    userId: expUser,
    periodStartIso: new Date(tStart).toISOString(),
    periodEndIso: new Date(tEnd).toISOString(),
    env,
    nowMs: tStart,
  });
  const activeEnt = await getUserEntitlements(expUser, env, { nowMs: tStart + 86400 * 1000 });
  const expiredEnt = await getUserEntitlements(expUser, env, { nowMs: tEnd + 1000 });
  check("Active before expiry returns Premium", activeEnt.plan === "premium");
  check("After expiry automatically reverts to Basic", expiredEnt.plan === "basic" && expiredEnt.subscriptionStatus === "expired");
  check("Expired user cannot access Expert level", JSON.stringify(expiredEnt.allowedExperienceLevels) === '["beginner"]');

  // ------------------------------------------------------------------
  // 13. Provider Abstraction, Webhook Dedup, Credit Adjustments & Sanitization
  // ------------------------------------------------------------------
  console.log("\n13. Provider Abstraction, Webhooks & Card-Data Safety");
  const checkoutRes = await app.request(
    "/api/subscriptions/checkout",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${newUserTok}` },
      body: JSON.stringify({ region: "IN", billingInterval: "monthly" }),
    },
    env
  );
  check("Checkout returns 501 PROVIDER_NOT_CONFIGURED (never fakes payment)", checkoutRes.status === 501);

  const uncfgWh = await app.request(
    "/api/subscriptions/webhooks/razorpay",
    { method: "POST", body: JSON.stringify({ id: "evt_1" }) },
    env
  );
  check("Unconfigured provider webhook fails closed (501)", uncfgWh.status === 501);

  // Register mock test provider to verify signature guard + deduplication
  registerPaymentProvider("mock_test_gw", {
    isConfigured: true,
    async createCheckoutSession() {
      return { ok: false, status: 501 };
    },
    async verifyWebhookSignature({ headers }) {
      return { valid: headers["x-sig"] === "valid_sig" };
    },
    parseWebhookEvent(raw) {
      const d = JSON.parse(raw);
      return { eventId: d.id, type: d.type };
    },
    async cancelSubscription() {
      return { ok: true };
    },
    async getSubscriptionStatus() {
      return { ok: true };
    },
  });

  let handledCalls = 0;
  const badSig = await processPaymentWebhook({
    providerName: "mock_test_gw",
    rawBody: JSON.stringify({ id: "evt_bad", type: "payment.succeeded" }),
    headers: { "x-sig": "forged" },
    env,
    onEvent: async () => {
      handledCalls++;
    },
  });
  check("Invalid webhook signature rejected (401)", badSig.status === 401 && handledCalls === 0);

  const firstWh = await processPaymentWebhook({
    providerName: "mock_test_gw",
    rawBody: JSON.stringify({ id: "evt_dup_1", type: "payment.succeeded" }),
    headers: { "x-sig": "valid_sig" },
    env,
    onEvent: async () => {
      handledCalls++;
    },
  });
  const secondWh = await processPaymentWebhook({
    providerName: "mock_test_gw",
    rawBody: JSON.stringify({ id: "evt_dup_1", type: "payment.succeeded" }),
    headers: { "x-sig": "valid_sig" },
    env,
    onEvent: async () => {
      handledCalls++;
    },
  });
  check("Webhook processed once and deduplicated on replay", firstWh.ok && !firstWh.duplicate && secondWh.duplicate && handledCalls === 1);

  // Card detail stripping
  await recordPaymentTransaction(
    {
      user_id: premUser,
      provider: "dev_test",
      provider_payment_id: "pay_safe_1",
      plan_code: "premium",
      billing_interval: "monthly",
      region: "IN",
      currency: "INR",
      amount_minor: 29900,
      status: "pending",
      metadata: { card_number: "4111111111111111", cvv: "123", note: "safe" },
    },
    env
  );
  const txs = await listUserPaymentTransactions(premUser, env);
  check("Card details stripped from transaction metadata", !String(txs[0]?.metadata_json || "").includes("4111111111111111") && !String(txs[0]?.metadata_json || "").includes("123"));

  // Credit adjustment idempotency
  const adj1 = await adjustUserInterviewCredits({ userId: premUser, delta: 2, reason: "compensation", referenceId: "ref_1", env });
  const adj2 = await adjustUserInterviewCredits({ userId: premUser, delta: 2, reason: "compensation", referenceId: "ref_1", env });
  check("Credit adjustment deduplicated by referenceId", adj1.created === true && adj2.created === false && adj2.entitlements.effectiveInterviewAllowance === 12);

  // Revoke dev test premium
  const rev = await revokeDevTestPremium({ userId: premUser, env });
  check("Revoking test Premium returns user to Basic", rev.entitlements.plan === "basic");

  console.log("\n=============================================================");
  console.log(`TOTAL: ${total} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("=============================================================");
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error("Fatal test error:", err);
  process.exit(1);
});
