/**
 * Phase 1 Basic Interview Security Verification Suite
 *
 * Tests:
 * 1. Candidate consent recording & frontend consent gating
 * 2. Ownership / authorization enforcement on /violation, /integrity/consent, /integrity
 * 3. All 9 structured event types persisted with server timestamps & sanitized metadata
 * 4. Duplicate-event protection (clientEventId + burst window) & rate limiting (429)
 * 5. Duplicate-session prevention (409 SESSION_CONFLICT), same-tab refresh recovery, clean release
 * 6. Initial integrity summary in GET /:id/integrity and final report (technical vs navigation split)
 * 7. Completed session rejects new integrity events & consent updates (409)
 */

import app from "../backend/src/index.js";
import {
  buildIntegritySummary,
  categorizeIntegrityEvent,
  sanitizeIntegrityMetadata,
  normalizeClientInstanceId,
} from "../backend/src/services/integrityService.js";
import {
  createIntegrityReporter,
  getOrCreateClientInstanceId,
  mapIntegrityEventType,
} from "../src/services/integrityService.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";
import { saveSession } from "../backend/src/services/storageService.js";

function createMockKvNamespace() {
  const map = new Map();
  return {
    async get(key, typeOrOpts) {
      if (!map.has(key)) return null;
      const val = map.get(key);
      const type = typeof typeOrOpts === "string" ? typeOrOpts : typeOrOpts?.type || "text";
      if (type === "json") return typeof val === "string" ? JSON.parse(val) : val;
      return typeof val === "string" ? val : JSON.stringify(val);
    },
    async put(key, value) {
      map.set(key, typeof value === "string" ? value : JSON.stringify(value));
    },
    async delete(key) {
      map.delete(key);
    },
    async list({ prefix = "" } = {}) {
      const keys = [];
      for (const k of map.keys()) {
        if (k.startsWith(prefix)) keys.push({ name: k });
      }
      return { keys, list_complete: true };
    },
  };
}

async function seedMockAuthUser(env, { id, email, name }) {
  const token = `pps_${id}_tok_phase1`;
  await saveSession(token, { userId: id, email, name }, env);
  return token;
}

let passed = 0;
let failed = 0;

function assert(name, condition, detail = "") {
  if (condition) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${name}${detail ? ` (${detail})` : ""}`);
    failed++;
  }
}

async function main() {
  console.log("=== PrepSpaces Phase 1: Basic Interview Security Tests ===\n");

  const env = {
    ENVIRONMENT: "test",
    PREPSPACES_DB: createMockKvNamespace(),
    MAX_QUEUE_CAPACITY: "20",
  };

  // Seed two separate authenticated candidates
  const tokA = await seedMockAuthUser(env, { id: "usr_phase1_alice", email: "alice@test.com", name: "Alice" });
  const tokB = await seedMockAuthUser(env, { id: "usr_phase1_bob", email: "bob@test.com", name: "Bob" });
  const headersA = { "Content-Type": "application/json", Authorization: `Bearer ${tokA}` };
  const headersB = { "Content-Type": "application/json", Authorization: `Bearer ${tokB}` };

  // ------------------------------------------------------------------
  // 1. Pure Helpers & Frontend Consent Gating
  // ------------------------------------------------------------------
  console.log("1. Testing pure integrity helpers & frontend consent gating...");
  {
    assert("Categorizes CAMERA_INTERRUPTED as technical", categorizeIntegrityEvent("CAMERA_INTERRUPTED") === "technical");
    assert("Categorizes MICROPHONE_RESTORED as technical", categorizeIntegrityEvent("MICROPHONE_RESTORED") === "technical");
    assert("Categorizes TAB_SWITCH as navigation", categorizeIntegrityEvent("TAB_SWITCH") === "navigation");
    assert("Categorizes FULLSCREEN_EXIT as navigation", categorizeIntegrityEvent("FULLSCREEN_EXIT") === "navigation");
    assert("Categorizes SESSION_CONFLICT as session_conflict", categorizeIntegrityEvent("SESSION_CONFLICT") === "session_conflict");

    const sanitized = sanitizeIntegrityMetadata({
      reason: "track_ended",
      nested: { secret: "drop" },
      password: "drop",
      durationMs: 1234.6,
    });
    assert("Sanitizes allowed metadata keys only", sanitized.reason === "track_ended" && sanitized.durationMs === 1235 && !sanitized.nested && !sanitized.password);
    assert("Rejects invalid clientInstanceId", normalizeClientInstanceId("bad id!!") === null);
    assert("Accepts valid clientInstanceId", normalizeClientInstanceId("tab_abc123456") === "tab_abc123456");

    assert("Maps lowercase event names to canonical enums", mapIntegrityEventType("tab_switch") === "TAB_SWITCH" && mapIntegrityEventType("camera_interrupted") === "CAMERA_INTERRUPTED");

    const inst1 = getOrCreateClientInstanceId("sess_unit_1");
    const inst2 = getOrCreateClientInstanceId("sess_unit_1");
    const instOther = getOrCreateClientInstanceId("sess_unit_2");
    assert("Client instance ID stable for same session", Boolean(inst1) && inst1 === inst2);
    assert("Client instance ID distinct across sessions", inst1 !== instOther);

    let consented = false;
    const unconsentedReporter = createIntegrityReporter({
      apiUrl: "http://localhost",
      sessionId: "sess_unit_1",
      hasConsent: () => consented,
    });
    const blockedRes = await unconsentedReporter.report("TAB_SWITCH");
    assert("Frontend reporter refuses to send before consent", blockedRes.sent === false && blockedRes.reason === "no_consent");

    // Neutral technical-only summary check
    const techSummary = buildIntegritySummary(
      [{ type: "CAMERA_INTERRUPTED", timestamp: Date.now() }, { type: "CAMERA_RESTORED", timestamp: Date.now() }],
      { granted: true, timestamp: Date.now(), version: "1.0" }
    );
    assert("Technical-only status stays neutral", techSummary.overall_status === "technical_interruptions_only" && !/cheat/i.test(techSummary.status_label));
  }

  // ------------------------------------------------------------------
  // 2. Create Session & Test Consent + Duplicate-Session Prevention
  // ------------------------------------------------------------------
  console.log("\n2. Testing consent API & duplicate-session prevention...");
  let sessionId = null;
  let firstQId = null;
  const tabAId = "tab_alice_primary_001";
  const tabBId = "tab_alice_second_002";

  {
    const createRes = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 3 }),
      },
      env
    );
    assert("Create session returns 201", createRes.status === 201);
    const created = await createRes.json();
    sessionId = created.session.id;
    firstQId = created.currentQuestion.id;

    // Record consent
    const consentRes = await app.request(
      `/api/interviews/${sessionId}/integrity/consent`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ granted: true, mode: "voice", version: "1.0" }),
      },
      env
    );
    assert("Consent endpoint returns 200", consentRes.status === 200);
    const consentData = await consentRes.json();
    assert("Consent saved with timestamp", consentData.consent?.granted === true && Number(consentData.consent?.timestamp) > 0);

    // Tab A starts session
    const startA = await app.request(
      `/api/interviews/${sessionId}/start`,
      {
        method: "POST",
        headers: { ...headersA, "x-client-instance-id": tabAId },
        body: JSON.stringify({ mode: "voice", clientInstanceId: tabAId, integrityConsent: { granted: true, version: "1.0" } }),
      },
      env
    );
    assert("Tab A start admitted (200)", startA.status === 200);

    // Tab A refreshes (same clientInstanceId) -> must succeed without lockout
    const refreshA = await app.request(
      `/api/interviews/${sessionId}/start`,
      {
        method: "POST",
        headers: { ...headersA, "x-client-instance-id": tabAId },
        body: JSON.stringify({ mode: "voice", clientInstanceId: tabAId }),
      },
      env
    );
    assert("Same tab refresh reclaims session cleanly (200)", refreshA.status === 200);

    // Tab A heartbeat -> 200
    const hbA = await app.request(
      `/api/interviews/${sessionId}/heartbeat`,
      {
        method: "POST",
        headers: { ...headersA, "x-client-instance-id": tabAId },
      },
      env
    );
    assert("Tab A heartbeat succeeds (200)", hbA.status === 200);

    // Tab B tries to start same session concurrently -> 409 SESSION_CONFLICT
    const startB = await app.request(
      `/api/interviews/${sessionId}/start`,
      {
        method: "POST",
        headers: { ...headersA, "x-client-instance-id": tabBId },
        body: JSON.stringify({ mode: "voice", clientInstanceId: tabBId }),
      },
      env
    );
    const startBJson = await startB.json();
    assert("Concurrent Tab B start blocked (409 SESSION_CONFLICT)", startB.status === 409 && startBJson.conflict === true);

    // Tab B tries heartbeat -> 409 SESSION_CONFLICT
    const hbB = await app.request(
      `/api/interviews/${sessionId}/heartbeat`,
      {
        method: "POST",
        headers: { ...headersA, "x-client-instance-id": tabBId },
      },
      env
    );
    assert("Concurrent Tab B heartbeat blocked (409)", hbB.status === 409);

    // Unauthorized Candidate B blocked from reading/writing Alice's integrity endpoints
    const bobConsent = await app.request(
      `/api/interviews/${sessionId}/integrity/consent`,
      { method: "POST", headers: headersB, body: JSON.stringify({ granted: false }) },
      env
    );
    const bobSummary = await app.request(`/api/interviews/${sessionId}/integrity`, { headers: headersB }, env);
    const bobViol = await app.request(
      `/api/interviews/${sessionId}/violation`,
      { method: "POST", headers: headersB, body: JSON.stringify({ type: "TAB_SWITCH" }) },
      env
    );
    assert("Candidate B blocked from consent endpoint (403)", bobConsent.status === 403);
    assert("Candidate B blocked from integrity summary (403)", bobSummary.status === 403);
    assert("Candidate B blocked from violation endpoint (403)", bobViol.status === 403);
  }

  // ------------------------------------------------------------------
  // 3. Structured Events, Deduplication & Sanitization
  // ------------------------------------------------------------------
  console.log("\n3. Testing structured integrity events & deduplication...");
  {
    const eventTypes = [
      "TAB_SWITCH",
      "TAB_RETURN",
      "FULLSCREEN_EXIT",
      "FULLSCREEN_ENTER",
      "CAMERA_INTERRUPTED",
      "CAMERA_RESTORED",
      "MICROPHONE_INTERRUPTED",
      "MICROPHONE_RESTORED",
    ];
    for (const type of eventTypes) {
      const res = await app.request(
        `/api/interviews/${sessionId}/violation`,
        {
          method: "POST",
          headers: headersA,
          body: JSON.stringify({
            type,
            questionIndex: 0,
            clientEventId: `evt_test_${type.toLowerCase()}`,
            metadata: { reason: "unit_test", forbiddenNested: { bad: true } },
          }),
        },
        env
      );
      const data = await res.json();
      assert(`Records ${type} (200)`, res.status === 200 && data.success === true && !data.deduplicated);
    }

    // Immediate duplicate with same clientEventId should be deduplicated
    const dupRes = await app.request(
      `/api/interviews/${sessionId}/violation`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({
          type: "TAB_SWITCH",
          clientEventId: "evt_test_tab_switch",
        }),
      },
      env
    );
    const dupData = await dupRes.json();
    assert("Deduplicates identical clientEventId", dupRes.status === 200 && dupData.deduplicated === true);

    // Burst duplicate of same event type within 3s should be deduplicated
    const burstRes = await app.request(
      `/api/interviews/${sessionId}/violation`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({
          type: "TAB_SWITCH",
          clientEventId: "evt_test_tab_switch_burst",
        }),
      },
      env
    );
    const burstData = await burstRes.json();
    assert("Deduplicates rapid same-type burst", burstRes.status === 200 && burstData.deduplicated === true);

    // Summary endpoint reflects counts cleanly
    const sumRes = await app.request(`/api/interviews/${sessionId}/integrity`, { headers: headersA }, env);
    assert("GET /integrity returns 200", sumRes.status === 200);
    const sumData = await sumRes.json();
    const s = sumData.integrity_summary;
    assert("Summary includes tab_switches === 1", s.tab_switches === 1, `got ${s.tab_switches}`);
    assert("Summary includes fullscreen_exits === 1", s.fullscreen_exits === 1, `got ${s.fullscreen_exits}`);
    assert("Summary includes camera_interruptions === 1", s.camera_interruptions === 1, `got ${s.camera_interruptions}`);
    assert("Summary includes microphone_interruptions === 1", s.microphone_interruptions === 1, `got ${s.microphone_interruptions}`);
    assert("Summary includes session_conflicts >= 1", s.session_conflicts >= 1, `got ${s.session_conflicts}`);
    assert("Summary separates technical_interruptions_count === 2", s.technical_interruptions_count === 2, `got ${s.technical_interruptions_count}`);
    assert("Summary records consent_granted === true", s.consent_granted === true);
    assert("Summary events contain server isoTimestamp", s.events.every((e) => Boolean(e.isoTimestamp)));
    assert("Metadata strips forbiddenNested", s.events.every((e) => !e.metadata?.forbiddenNested));
  }

  // ------------------------------------------------------------------
  // 4. Clean Release Lets New Tab Resume
  // ------------------------------------------------------------------
  console.log("\n4. Testing clean instance release & legitimate new-tab resume...");
  {
    // Conflicting tab CANNOT release Tab A's lease
    await app.request(
      `/api/interviews/${sessionId}/leave-queue`,
      {
        method: "POST",
        headers: { ...headersA, "x-release-instance": "1", "x-client-instance-id": tabBId },
      },
      env
    );
    const stillBlocked = await app.request(
      `/api/interviews/${sessionId}/heartbeat`,
      { method: "POST", headers: { ...headersA, "x-client-instance-id": tabBId } },
      env
    );
    assert("Conflicting tab cannot release primary tab lease (409)", stillBlocked.status === 409);

    // Primary Tab A releases cleanly
    await app.request(
      `/api/interviews/${sessionId}/leave-queue`,
      {
        method: "POST",
        headers: { ...headersA, "x-release-instance": "1", "x-client-instance-id": tabAId },
      },
      env
    );
    const nowAllowed = await app.request(
      `/api/interviews/${sessionId}/heartbeat`,
      { method: "POST", headers: { ...headersA, "x-client-instance-id": tabBId } },
      env
    );
    assert("New tab can claim session after clean release (200)", nowAllowed.status === 200);
  }

  // ------------------------------------------------------------------
  // 5. Complete Session -> Report Includes Integrity Summary & Locks Writes
  // ------------------------------------------------------------------
  console.log("\n5. Testing report integrity_summary & post-completion lock...");
  {
    await advanceMockQuestionElapsed(sessionId, env, 31000);
    const ansRes = await app.request(
      `/api/interviews/${sessionId}/answers`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({
          questionId: firstQId,
          transcript: "AI is the broad field of intelligent systems, machine learning learns patterns from data, deep learning uses multi-layer neural networks, and generative AI creates new content.",
        }),
      },
      env
    );
    assert("Answer submission still works (200)", ansRes.status === 200);

    const endRes = await app.request(
      `/api/interviews/${sessionId}/end`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ reason: "USER_ENDED" }),
      },
      env
    );
    assert("End interview returns 200", endRes.status === 200);
    const endJson = await endRes.json();
    const rpt = endJson.report;
    assert("Report includes integrity_summary", Boolean(rpt?.integrity_summary));
    assert("Report integrity_summary preserves counts", rpt?.integrity_summary?.tab_switches === 1 && rpt?.integrity_summary?.camera_interruptions === 1 && rpt?.integrity_summary?.session_conflicts >= 1);
    assert("Report preserves existing overall_score & answer_evaluations", typeof rpt?.overall_score === "number" && Array.isArray(rpt?.answer_evaluations));

    const postViol = await app.request(
      `/api/interviews/${sessionId}/violation`,
      { method: "POST", headers: headersA, body: JSON.stringify({ type: "TAB_SWITCH" }) },
      env
    );
    const postConsent = await app.request(
      `/api/interviews/${sessionId}/integrity/consent`,
      { method: "POST", headers: headersA, body: JSON.stringify({ granted: false }) },
      env
    );
    assert("Completed session rejects new violations (409)", postViol.status === 409);
    assert("Completed session rejects consent updates (409)", postConsent.status === 409);
  }

  // ------------------------------------------------------------------
  // 6. Rate Limiting Check (separate session so clean bucket)
  // ------------------------------------------------------------------
  console.log("\n6. Testing integrity event rate limiting...");
  {
    const createRes2 = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 3 }),
      },
      env
    );
    const sess2 = (await createRes2.json()).session;
    let saw429 = false;
    for (let i = 0; i < 65; i++) {
      const r = await app.request(
        `/api/interviews/${sess2.id}/violation`,
        {
          method: "POST",
          headers: headersA,
          body: JSON.stringify({ type: "unknown", clientEventId: `evt_rl_${i.toString().padStart(3, "0")}` }),
        },
        env
      );
      if (r.status === 429) {
        saw429 = true;
        break;
      }
    }
    assert("Rate limit enforced with HTTP 429 after 60 events/min", saw429);
  }

  // ------------------------------------------------------------------
  // 7. Backend Consent Enforcement & Simultaneous Multi-Device Atomic Race
  // ------------------------------------------------------------------
  console.log("\n7. Testing backend consent enforcement & atomic DO multi-device race...");
  {
    const createVoice = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 3 }),
      },
      env
    );
    const voiceSess = (await createVoice.json()).session;

    // Unconsented Voice/Video start -> MUST return 403 CONSENT_REQUIRED
    const noConsentRes = await app.request(
      `/api/interviews/${voiceSess.id}/start`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ mode: "voice", clientInstanceId: "tab_noconsent_001" }),
      },
      env
    );
    const noConsentJson = await noConsentRes.json();
    assert("Direct Voice/Video start without consent rejected (403 CONSENT_REQUIRED)", noConsentRes.status === 403 && noConsentJson.error === "CONSENT_REQUIRED");

    // Explicit consent refusal -> MUST return 403 CONSENT_REQUIRED
    const refuseRes = await app.request(
      `/api/interviews/${voiceSess.id}/start`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ mode: "voice", integrityConsent: { granted: false } }),
      },
      env
    );
    assert("Explicit consent refusal rejected (403 CONSENT_REQUIRED)", refuseRes.status === 403);

    // Text-Only mode without consent -> MUST remain allowed (200)
    const createText = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 3 }),
      },
      env
    );
    const textSess = (await createText.json()).session;
    const textStartRes = await app.request(
      `/api/interviews/${textSess.id}/start`,
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ mode: "text" }),
      },
      env
    );
    assert("Text-Only mode start allowed without consent (200)", textStartRes.status === 200);

    // Simultaneous multi-device race: 10 distinct devices hit /start at once -> EXACTLY 1 wins (200), 9 get 409!
    const raceCreate = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: headersA,
        body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 3 }),
      },
      env
    );
    const raceSess = (await raceCreate.json()).session;
    const raceResults = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        app.request(
          `/api/interviews/${raceSess.id}/start`,
          {
            method: "POST",
            headers: headersA,
            body: JSON.stringify({
              mode: "voice",
              clientInstanceId: `device_race_${idx.toString().padStart(2, "0")}_xyz`,
              integrityConsent: { granted: true, version: "1.0" },
            }),
          },
          env
        )
      )
    );
    const raceOk = raceResults.filter((r) => r.status === 200).length;
    const raceConflict = raceResults.filter((r) => r.status === 409).length;
    assert("Atomic simultaneous multi-device race: exactly 1 wins (200) and 9 rejected (409)", raceOk === 1 && raceConflict === 9, `ok=${raceOk}, conflict=${raceConflict}`);

    // Crash / stale lease recovery via coordinator direct claim
    const { rateLimitManager } = await import("../backend/src/services/rateLimitAndKeyManager.js");
    const staleEntry = rateLimitManager.activeClientInstances.get(raceSess.id);
    if (staleEntry) staleEntry.lastSeenAt = Date.now() - 60000;
    const reclaimed = await app.request(
      `/api/interviews/${raceSess.id}/heartbeat`,
      {
        method: "POST",
        headers: { ...headersA, "x-client-instance-id": "device_after_crash_999" },
      },
      env
    );
    assert("Stale lease reclaimed cleanly after simulated crash (>45s)", reclaimed.status === 200);
  }

  console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
