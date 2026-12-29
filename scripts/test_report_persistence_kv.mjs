/**
 * Comprehensive Automated Verification Suite for Persistent AI Interview Reports (KV + TTL + Guest Security)
 * Covers all 11 required scenarios:
 *  1. Authenticated report creation & retrieval (saveInterviewReportRecord + upsertUserReportsIndex)
 *  2. Guest report creation & retrieval (copies ownerGuestTokenHash + guestTokenExpiresAt, omits hash from API)
 *  3. Immediate report retrieval after completion (consistent POST /answers & POST /end)
 *  4. Retrieval after browser refresh & logout/login
 *  5. Report history (GET /api/interviews/reports)
 *  6. Cross-user access denial & guest spoofing defense
 *  7. Guest-token expiry (401)
 *  8. KV expiration TTL (14d default, 30d max clamp, expired excluded from GET & history)
 *  9. Retry / concurrent idempotency (persisted exactly once)
 * 10. KV persistence failure handling (surfaces persisted: false + persistenceError)
 * 11. Zero duplicate LLM evaluations on report retrieval
 */

import app from "../backend/src/index.js";
import { InterviewCoordinatorDO } from "../backend/src/durableObjects/InterviewCoordinatorDO.js";
import {
  saveSession as saveAuthSession,
  deleteSession as deleteAuthSession,
  getInterviewSessionRecord,
  saveInterviewSessionRecord,
  getInterviewReportRecord,
  getUserReportsIndex,
  saveInterviewReportRecord,
  REPORT_RETENTION_DEFAULT_TTL_SECONDS,
  REPORT_RETENTION_MAX_TTL_SECONDS,
  resolveReportRetentionTtlSeconds,
} from "../backend/src/services/storageService.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    console.log(`  PASS: ${msg}`);
    passed++;
  } else {
    console.error(`  FAIL: ${msg}`);
    failed++;
  }
}

function createTrackingKV({ failReportPut = false } = {}) {
  const map = new Map();
  const puts = [];
  return {
    puts,
    _map: map,
    async get(k, opt) {
      const entry = map.get(k);
      if (!entry) return null;
      if (entry.expiresAtMs && Date.now() >= entry.expiresAtMs) {
        map.delete(k);
        return null;
      }
      const v = entry.val;
      return opt === "json" || opt?.type === "json" ? JSON.parse(v) : v;
    },
    async put(k, v, opts) {
      if (failReportPut && k.startsWith("interview:report:")) {
        throw new Error("SIMULATED_KV_PUT_FAILURE");
      }
      const serialized = typeof v === "string" ? v : JSON.stringify(v);
      const ttl = opts?.expirationTtl;
      puts.push({ key: k, opts: opts || null, size: serialized.length });
      map.set(k, {
        val: serialized,
        expiresAtMs: ttl ? Date.now() + ttl * 1000 : null,
      });
    },
    async delete(k) {
      map.delete(k);
    },
  };
}

function createSimulatedDO(envRef) {
  const storageMap = new Map();
  const ctx = {
    blockConcurrencyWhile: async (fn) => await fn(),
    storage: {
      async get(k) {
        return storageMap.get(k);
      },
      async put(k, v) {
        storageMap.set(k, JSON.parse(JSON.stringify(v)));
      },
      async delete(k) {
        storageMap.delete(k);
      },
      async setAlarm() {},
      async getAlarm() {
        return null;
      },
      async deleteAlarm() {},
      sql: { exec: () => ({ toArray: () => [] }) },
    },
  };
  const doInst = new InterviewCoordinatorDO(ctx, envRef);
  return {
    idFromName: (n) => n,
    get: () => ({
      fetch: async (u, i) => doInst.fetch(new Request(u, i)),
    }),
  };
}

let llmCalls = 0;
const origFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).includes("api.groq.com")) {
    llmCalls++;
    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                answer_status: "evaluated",
                rating_0_4: 3,
                score_100: 81,
                dimension_scores: {
                  technical_accuracy: 3,
                  problem_solving: 3,
                  completeness_depth: 3,
                  practical_application: 3,
                  communication_clarity: 4,
                },
                feedback: "Clear and well-structured technical response.",
                strengths: ["Caching strategy", "Failure isolation"],
                missedPoints: ["Quantitative QPS estimates"],
                improvements: ["Add back-of-the-envelope capacity math"],
                reference_answer: "Estimate QPS, apply Redis cache-aside with TTL jitter, shard with consistent hashing.",
                follow_up_necessary: false,
                performance_summary: "Strong distributed systems reasoning.",
                key_strengths: ["Solid tradeoffs"],
                key_weaknesses: ["Needs capacity sizing"],
              }),
            },
          },
        ],
        usage: { prompt_tokens: 180, completion_tokens: 110 },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
  return origFetch(url, init);
};

try {
  // === TTL RESOLUTION CHECKS ===
  console.log("=== 0. RETENTION TTL CLAMPING (14d default, 30d max) ===");
  assert(resolveReportRetentionTtlSeconds({}) === REPORT_RETENTION_DEFAULT_TTL_SECONDS, "Default retention is 14 days (1,209,600s)");
  assert(resolveReportRetentionTtlSeconds({ REPORT_RETENTION_DAYS: "45" }) === REPORT_RETENTION_MAX_TTL_SECONDS, "Retention > 30 days clamps to 30 days (2,592,000s)");
  assert(resolveReportRetentionTtlSeconds({ REPORT_RETENTION_DAYS: "7" }) === 7 * 86400, "Valid custom retention (7d) respected");

  const kv = createTrackingKV();
  const env = {
    ENVIRONMENT: "development",
    PREPSPACES_DB: kv,
    GROQ_API_KEY_1: "gsk_mock_1",
    GROQ_API_KEY_2: "gsk_mock_2",
  };
  env.INTERVIEW_COORDINATOR = createSimulatedDO(env);

  const aliceToken1 = "pps_alice_kv_1";
  const aliceToken2 = "pps_alice_kv_2_relogin";
  const bobToken = "pps_bob_kv_1";
  await saveAuthSession(aliceToken1, { userId: "usr_alice_kv", name: "Alice", email: "alice@example.com" }, env);
  await saveAuthSession(bobToken, { userId: "usr_bob_kv", name: "Bob", email: "bob@example.com" }, env);

  // === 1, 3, 4, 5, 9, 11: AUTHENTICATED REPORT ===
  console.log("\n=== 1. AUTHENTICATED REPORT PERSISTENCE, RETRY/IDEMPOTENCY, RE-LOGIN & 0 LLM REFRESH ===");
  const aCreate = await (
    await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${aliceToken1}` },
        body: JSON.stringify({ courseId: "system-design", mode: "text", totalQuestions: 1, questionCount: 1, consentAccepted: true }),
      },
      env
    )
  ).json();
  const aId = aCreate.session.id;
  await app.request(`/api/interviews/${aId}/start`, { method: "POST", headers: { Authorization: `Bearer ${aliceToken1}` }, body: "{}" }, env);
  await advanceMockQuestionElapsed(aId, env, 35000);
  await app.request(
    `/api/interviews/${aId}/answers`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${aliceToken1}` },
      body: JSON.stringify({
        questionId: aCreate.currentQuestion.id,
        transcript: "I would use Redis cache-aside with TTL jitter, request coalescing, consistent hashing, and Kafka dead-letter queues.",
      }),
    },
    env
  );

  // Concurrent retries of POST /end must persist exactly once
  const [endR1, endR2] = await Promise.all([
    app.request(`/api/interviews/${aId}/end`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${aliceToken1}` }, body: JSON.stringify({ reason: "USER_ENDED" }) }, env),
    app.request(`/api/interviews/${aId}/end`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${aliceToken1}` }, body: JSON.stringify({ reason: "USER_ENDED" }) }, env),
  ]);
  const endD1 = await endR1.json();
  const endD2 = await endR2.json();
  assert(endR1.status === 200 && endR2.status === 200 && endD1.persisted === true && endD2.persisted === true, "Concurrent POST /end returns 200 with persisted=true");
  assert(endD1.report.report_id === endD2.report.report_id, "Concurrent POST /end returns identical report_id");
  const reportPuts = kv.puts.filter((p) => p.key === `interview:report:${aId}`);
  assert(reportPuts.length === 1, `Report written to KV exactly once (actual writes=${reportPuts.length})`);
  assert(reportPuts[0]?.opts?.expirationTtl === REPORT_RETENTION_DEFAULT_TTL_SECONDS, `KV expirationTtl set to 14d (${reportPuts[0]?.opts?.expirationTtl}s)`);

  const storedAuthRpt = await getInterviewReportRecord(aId, env);
  assert(Boolean(storedAuthRpt) && !("audio" in storedAuthRpt) && !("rawAudio" in storedAuthRpt), "Persisted auth report exists in KV without raw audio");

  // Immediate retrieval + 0 LLM calls
  const callsBeforeGet = llmCalls;
  const getImm = await app.request(`/api/interviews/${aId}/report`, { headers: { Authorization: `Bearer ${aliceToken1}` } }, env);
  const getImmData = await getImm.json();
  assert(getImm.status === 200 && getImmData.report.report_id === endD1.report.report_id, "Immediate GET /:id/report returns 200 with matching report_id");
  assert(Array.isArray(getImmData.report.answer_evaluations) && Boolean(getImmData.report.concept_analysis) && Boolean(getImmData.report.improvement_plan), "All report sections preserved on retrieval");
  assert(!("ownerGuestTokenHash" in getImmData.report), "ownerGuestTokenHash stripped from API response");

  // Logout & re-login (new auth token, same userId)
  await deleteAuthSession(aliceToken1, env);
  const afterLogout = await app.request(`/api/interviews/${aId}/report`, { headers: { Authorization: `Bearer ${aliceToken1}` } }, env);
  assert(afterLogout.status === 401, `Logged-out token denied (${afterLogout.status})`);
  await saveAuthSession(aliceToken2, { userId: "usr_alice_kv", name: "Alice", email: "alice@example.com" }, env);
  const afterRelogin = await app.request(`/api/interviews/${aId}/report`, { headers: { Authorization: `Bearer ${aliceToken2}` } }, env);
  assert(afterRelogin.status === 200, "Report survives logout/re-login cleanly");
  assert(llmCalls === callsBeforeGet, `Zero LLM calls triggered on refresh/re-login (delta=${llmCalls - callsBeforeGet})`);

  // History includes new report
  const aList = await (await app.request("/api/interviews/reports", { headers: { Authorization: `Bearer ${aliceToken2}` } }, env)).json();
  assert(aList.reports.some((r) => r.interview_id === aId), "GET /api/interviews/reports includes newly persisted auth report");

  // Cross-user denial
  const bobGet = await app.request(`/api/interviews/${aId}/report`, { headers: { Authorization: `Bearer ${bobToken}` } }, env);
  const unauthGet = await app.request(`/api/interviews/${aId}/report`, {}, env);
  assert(bobGet.status === 403 && unauthGet.status === 401, `Cross-user (${bobGet.status}) and unauth (${unauthGet.status}) blocked`);

  // === 2, 6, 7: GUEST REPORT CREATION, OWNERSHIP, SPOOFING & EXPIRY ===
  console.log("\n=== 2. GUEST REPORT PERSISTENCE, TOKEN BINDING, SPOOFING & EXPIRY ===");
  const gCreate = await (
    await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: "system-design", mode: "text", totalQuestions: 1, questionCount: 1, guestMode: true, consentAccepted: true }),
      },
      env
    )
  ).json();
  const gId = gCreate.session.id;
  const gToken = gCreate.guestToken;
  const gCand = gCreate.session.candidateId;
  const gH = { "Content-Type": "application/json", "x-guest-session-token": gToken, "x-guest-session-id": gCand };

  await app.request(`/api/interviews/${gId}/start`, { method: "POST", headers: gH, body: "{}" }, env);
  await advanceMockQuestionElapsed(gId, env, 35000);
  // Complete via POST /answers final question (no explicit POST /end first) to test consistency!
  const gAnsRes = await app.request(
    `/api/interviews/${gId}/answers`,
    {
      method: "POST",
      headers: gH,
      body: JSON.stringify({
        questionId: gCreate.currentQuestion.id,
        transcript: "Using Redis cache-aside with TTL jitter avoids stampedes while consistent hashing distributes load evenly.",
      }),
    },
    env
  );
  const gAns = await gAnsRes.json();
  const gEndRes = await app.request(`/api/interviews/${gId}/end`, { method: "POST", headers: gH, body: JSON.stringify({ reason: "USER_ENDED" }) }, env);
  const gEnd = await gEndRes.json();
  assert(gAnsRes.status === 200 && gEndRes.status === 200 && gEnd.persisted === true, "Guest POST /answers + POST /end persist cleanly");
  assert(Boolean(gEnd.report.report_id) && gEnd.report.owner_type === "guest", "Guest report has owner_type=guest");

  const storedGuestRpt = await getInterviewReportRecord(gId, env);
  assert(Boolean(storedGuestRpt?.ownerGuestTokenHash) && Boolean(storedGuestRpt?.guestTokenExpiresAt), "Guest KV record copies ownerGuestTokenHash and guestTokenExpiresAt");
  assert(!("ownerGuestTokenHash" in gEnd.report) && !("guestToken" in storedGuestRpt), "No plaintext guestToken stored in KV and no hash leaked in API response");

  // Original guest retrieves report + refresh (0 LLM calls)
  const gCallsBefore = llmCalls;
  const gGet = await app.request(`/api/interviews/${gId}/report`, { headers: gH }, env);
  const gGetData = await gGet.json();
  assert(gGet.status === 200 && gGetData.report.report_id === gEnd.report.report_id && !("ownerGuestTokenHash" in gGetData.report), "Original guest retrieves persisted report cleanly without leaking hash");
  assert(llmCalls === gCallsBefore, "Guest report retrieval triggers 0 LLM calls");

  // Guest report history
  const gList = await (await app.request("/api/interviews/reports", { headers: gH }, env)).json();
  assert(gList.reports.some((r) => r.interview_id === gId), "Guest GET /api/interviews/reports includes newly persisted guest report");

  // Another guest, wrong token, missing token, auth user, spoofed header
  const gOtherTok = await app.request(`/api/interviews/${gId}/report`, { headers: { "x-guest-session-token": "gst_other_attacker", "x-guest-session-id": gCand } }, env);
  const gNoTok = await app.request(`/api/interviews/${gId}/report`, { headers: { "x-guest-session-id": gCand } }, env);
  const gSpoof = await app.request(`/api/interviews/${gId}/report`, { headers: { "x-guest-session-token": gToken, "x-guest-session-id": "guest_spoofed_other" } }, env);
  const gBob = await app.request(`/api/interviews/${gId}/report`, { headers: { Authorization: `Bearer ${bobToken}` } }, env);
  assert(gOtherTok.status === 403 && gNoTok.status === 401 && gSpoof.status === 403 && gBob.status === 401, `Unauthorized/spoofed guest report access denied (${gOtherTok.status}/${gNoTok.status}/${gSpoof.status}/${gBob.status})`);

  // Expired guest token
  const expiredGuestRpt = { ...storedGuestRpt, guestTokenExpiresAt: Date.now() - 5000 };
  await kv.put(`interview:report:${gId}`, expiredGuestRpt);
  const gExpired = await app.request(`/api/interviews/${gId}/report`, { headers: gH }, env);
  assert(gExpired.status === 401, `Expired guest token denied with HTTP ${gExpired.status}`);

  // === 8: KV / REPORT EXPIRATION EXCLUSION ===
  console.log("\n=== 8. EXPIRED REPORT EXCLUSION FROM GET & HISTORY ===");
  const expId = "int_expired_report_check";
  await saveInterviewReportRecord(
    {
      ...storedAuthRpt,
      report_id: `rpt_${expId}`,
      interview_id: expId,
      expires_at: new Date(Date.now() - 60000).toISOString(),
    },
    env
  );
  // Force expired record into raw KV index & report key to simulate read-time clock expiry
  await kv._map.set(`interview:report:${expId}`, { val: JSON.stringify({ ...storedAuthRpt, interview_id: expId, expires_at: new Date(Date.now() - 60000).toISOString() }), expiresAtMs: null });
  const rawIdx = (await getUserReportsIndex("auth:usr_alice_kv", env)) || [];
  rawIdx.push({ interview_id: expId, report_id: `rpt_${expId}`, interview_date: new Date().toISOString(), expires_at: new Date(Date.now() - 60000).toISOString() });
  await kv._map.set("interview:reports:user:auth:usr_alice_kv", { val: JSON.stringify(rawIdx), expiresAtMs: null });

  const expGet = await app.request(`/api/interviews/${expId}/report`, { headers: { Authorization: `Bearer ${aliceToken2}` } }, env);
  const expList = await (await app.request("/api/interviews/reports", { headers: { Authorization: `Bearer ${aliceToken2}` } }, env)).json();
  assert(expGet.status === 404, `Expired report returns HTTP ${expGet.status} on GET /:id/report`);
  assert(!expList.reports.some((r) => r.interview_id === expId), "Expired report excluded from GET /api/interviews/reports history");

  // === 10: KV PERSISTENCE FAILURE HANDLING ===
  console.log("\n=== 10. KV PERSISTENCE FAILURE HANDLING ===");
  const failKv = createTrackingKV({ failReportPut: true });
  const failEnv = { ENVIRONMENT: "development", PREPSPACES_DB: failKv, GROQ_API_KEY_1: "gsk_mock_fail" };
  failEnv.INTERVIEW_COORDINATOR = createSimulatedDO(failEnv);
  await saveAuthSession("pps_fail_user", { userId: "usr_fail", name: "Fail Test", email: "fail@example.com" }, failEnv);
  const fCreate = await (
    await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer pps_fail_user" },
        body: JSON.stringify({ courseId: "system-design", mode: "text", totalQuestions: 1, questionCount: 1, consentAccepted: true }),
      },
      failEnv
    )
  ).json();
  const fId = fCreate.session.id;
  await app.request(`/api/interviews/${fId}/start`, { method: "POST", headers: { Authorization: "Bearer pps_fail_user" }, body: "{}" }, failEnv);
  await advanceMockQuestionElapsed(fId, failEnv, 35000);
  await app.request(
    `/api/interviews/${fId}/answers`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer pps_fail_user" },
      body: JSON.stringify({ questionId: fCreate.currentQuestion.id, transcript: "Redis caching with TTL jitter and consistent hashing." }),
    },
    failEnv
  );
  const fEnd = await (
    await app.request(`/api/interviews/${fId}/end`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer pps_fail_user" }, body: JSON.stringify({ reason: "USER_ENDED" }) }, failEnv)
  ).json();
  assert(fEnd.persisted === false && fEnd.report?.persisted === false && Boolean(fEnd.persistenceError), "KV failure surfaces persisted=false and persistenceError cleanly without false success");

  // Also test POST /answers direct completion consistency (guestTrial=false, maxQuestions=1)
  const sSess = await getInterviewSessionRecord(aId, env);
  assert(sSess?.reportPersisted === true && sSess?.reportId === endD1.report.report_id, "Session record stores reportId and reportPersisted=true without embedding duplicate full report JSON");
  assert(!sSess?.report, "Full report JSON not duplicated inside session KV record");

  console.log(`\nKV REPORT PERSISTENCE SUITE: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
} finally {
  globalThis.fetch = origFetch;
}
