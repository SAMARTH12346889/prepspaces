/**
 * PrepSpaces AI Interview System API Test Suite
 * Tests backend endpoints:
 * 1. POST /api/interviews (Create Session)
 * 2. GET /api/interviews/:id (Fetch Session)
 * 3. POST /api/interviews/:id/start (Start Timer)
 * 4. POST /api/interviews/:id/violation (Proctoring Violation)
 * 5. POST /api/interviews/:id/answers (Answer & Rubric Evaluation)
 * 6. POST /api/interviews/:id/end (Generate Final Report)
 * 7. POST /api/voice/transcribe (Voice STT Validation)
 */

import app from "../backend/src/index.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(desc, condition) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ ${desc}`);
  } else {
    failedTests++;
    console.error(`  ✗ FAIL: ${desc}`);
  }
}

async function runInterviewApiTests() {
  console.log("=== PREPSPACES AI INTERVIEW API TEST SUITE ===\n");

  const mockEnv = {
    ENVIRONMENT: "test",
    PREPSPACES_DB: null, // triggers in-memory KV fallback in storageService
  };

  const testUserId = `test_candidate_${Date.now()}`;
  let sessionId = null;
  let sessionGuestToken = null;
  let firstQuestionId = null;

  // 1. Create Interview Session
  console.log("1. Testing Session Creation (POST /api/interviews)...");
  {
    const res = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: testUserId,
          candidateName: "Test Candidate",
          courseId: "ai-engineering",
          topicId: "all",
          durationSeconds: 180,
        }),
      },
      mockEnv
    );

    assert("Creation returns HTTP 201", res.status === 201);
    const data = await res.json();
    assert("Session payload contains id", !!data.session?.id);
    assert("Session status is PENDING", data.session?.status === "PENDING");
    assert("Duration is 180 seconds", data.session?.durationSeconds === 180);
    assert("First question is allocated", !!data.session?.currentQuestion?.question);
    assert("Current question has expected points", Array.isArray(data.session?.currentQuestion?.expected_points));
    assert("Server issues cryptographic guestToken for unauthenticated session", typeof data.guestToken === "string" && data.guestToken.startsWith("gst_"));

    sessionId = data.session?.id;
    sessionGuestToken = data.guestToken;
    firstQuestionId = data.session?.currentQuestion?.id;
  }

  // 1b. Module-Specific Question Allocation Validation
  console.log("\n1b. Testing Module-Specific Question Allocation (M08 & M11)...");
  {
    // Test M08
    const resM08 = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: `cand_m08_${Date.now()}`,
          courseId: "ai-engineering",
          moduleId: "M08",
        }),
      },
      mockEnv
    );
    assert("M08 session creation returns HTTP 201", resM08.status === 201);
    const dataM08 = await resM08.json();
    const questionsM08 = dataM08.session?.questions || [];
    assert("M08 session allocates questions", questionsM08.length > 0);
    const allAreM08 = questionsM08.every(
      (q) => q.moduleId === "M08" || q.id.startsWith("M08")
    );
    assert("All questions in M08 session belong strictly to Module 08", allAreM08);

    // Test M11
    const resM11 = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: `cand_m11_${Date.now()}`,
          courseId: "ai-engineering",
          moduleId: "M11",
        }),
      },
      mockEnv
    );
    assert("M11 session creation returns HTTP 201", resM11.status === 201);
    const dataM11 = await resM11.json();
    const questionsM11 = dataM11.session?.questions || [];
    assert("M11 session allocates questions", questionsM11.length > 0);
    const allAreM11 = questionsM11.every(
      (q) => q.moduleId === "M11" || q.id.startsWith("M11")
    );
    assert("All questions in M11 session belong strictly to Module 11", allAreM11);
  }

  // 2. Fetch Interview Session
  console.log("\n2. Testing Fetch Session (GET /api/interviews/:id)...");
  {
    const unauthRes = await app.request(`/api/interviews/${sessionId}`, { method: "GET" }, mockEnv);
    assert("Unauthenticated fetch without guestToken is rejected (401)", unauthRes.status === 401);

    const res = await app.request(
      `/api/interviews/${sessionId}`,
      { method: "GET", headers: { "x-guest-session-token": sessionGuestToken } },
      mockEnv
    );
    assert("Fetch returns HTTP 200", res.status === 200);
    const data = await res.json();
    assert("Fetched session ID matches", data.session?.id === sessionId);
    assert("Fetched session ignores untrusted body.candidateId spoofing", data.session?.candidateId !== testUserId && String(data.session?.candidateId || "").startsWith("guest_"));
  }

  // 3. Start Interview
  console.log("\n3. Testing Start Session (POST /api/interviews/:id/start)...");
  {
    const res = await app.request(
      `/api/interviews/${sessionId}/start`,
      { method: "POST", headers: { "x-guest-session-token": sessionGuestToken } },
      mockEnv
    );
    assert("Start returns HTTP 200", res.status === 200);
    const data = await res.json();
    assert("Session status changed to ACTIVE", data.session?.status === "ACTIVE");
    assert("startedAt timestamp is set", !!data.session?.startedAt);
    assert("expiresAt timestamp is set to startedAt + 180s", 
      data.session?.expiresAt === data.session?.startedAt + 180000
    );
  }

  // 4. Record Proctoring Violation
  console.log("\n4. Testing Proctoring Violation (POST /api/interviews/:id/violation)...");
  {
    const res = await app.request(
      `/api/interviews/${sessionId}/violation`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-guest-session-token": sessionGuestToken },
        body: JSON.stringify({
          type: "FULLSCREEN_EXIT",
          details: "Candidate pressed ESC",
        }),
      },
      mockEnv
    );
    assert("Violation returns HTTP 200", res.status === 200);
    const data = await res.json();
    assert("Violation was recorded", data.violationsCount >= 1);
  }

  // 5. Submit Answer & Evaluation (verify 30s min lock first, then unlock at 31s)
  console.log("\n5. Testing Submit Answer & Rubric Evaluation (POST /api/interviews/:id/answers)...");
  {
    const earlyRes = await app.request(
      `/api/interviews/${sessionId}/answers`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-guest-session-token": sessionGuestToken },
        body: JSON.stringify({
          questionId: firstQuestionId,
          transcript: "Attempting early answer submission before 30 seconds elapsed.",
        }),
      },
      mockEnv
    );
    const earlyJson = await earlyRes.json();
    assert("Submit answer <30s blocked with HTTP 400 MIN_RESPONSE_TIME_NOT_MET", earlyRes.status === 400 && earlyJson.error === "MIN_RESPONSE_TIME_NOT_MET");

    await advanceMockQuestionElapsed(sessionId, mockEnv, 31000);
    const res = await app.request(
      `/api/interviews/${sessionId}/answers`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-guest-session-token": sessionGuestToken },
        body: JSON.stringify({
          questionId: firstQuestionId,
          transcript: "Budget alert thresholds and model tier routing differ in practical use because budget alerts trigger notifications when spending limits are reached, whereas model tier routing dynamically directs requests to lighter or larger models based on complexity and cost constraints to optimize latency and resource utilization.",
          durationSeconds: 35,
        }),
      },
      mockEnv
    );
    assert("Submit answer returns HTTP 200", res.status === 200);
    const data = await res.json();
    assert(
      "Evaluation contains rating_0_4 between 0 and 4 and score_100 between 0 and 100",
      typeof data.evaluation?.rating_0_4 === "number" &&
        data.evaluation.rating_0_4 >= 0 &&
        data.evaluation.rating_0_4 <= 4 &&
        typeof data.evaluation?.score_100 === "number" &&
        data.evaluation.score_100 >= 0 &&
        data.evaluation.score_100 <= 100
    );
    assert("Evaluation contains evaluation_reasoning / feedback string", typeof (data.evaluation?.evaluation_reasoning || data.evaluation?.feedback) === "string");
    assert("Next question is returned for uncapped flow", !!data.nextQuestion?.id);
    assert("Next question is different from first question", data.nextQuestion?.id !== firstQuestionId);
  }

  // 6. Complete / End Interview and Generate Final Report
  console.log("\n6. Testing End Session & Report Generation (POST /api/interviews/:id/end)...");
  {
    const res = await app.request(
      `/api/interviews/${sessionId}/end`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-guest-session-token": sessionGuestToken },
        body: JSON.stringify({ reason: "TIME_EXPIRED" }),
      },
      mockEnv
    );
    assert("End session returns HTTP 200", res.status === 200);
    const data = await res.json();
    assert("Session status changed to COMPLETED", data.session?.status === "COMPLETED");
    assert("Final report is generated", !!data.report);
    assert("Report contains overall_score (0-100) and overall_rating_0_4 (0-4)", typeof data.report?.overall_score === "number" && typeof data.report?.overall_rating_0_4 === "number");
    assert("Report contains grade badge (A/B/C/D)", !!data.report?.grade);
    assert("Report includes answer_evaluations / questions breakdown", Array.isArray(data.report?.answer_evaluations) && data.report.answer_evaluations.length >= 1);
  }

  // 7. Voice Transcribe Endpoint Guard & Validation
  console.log("\n7. Testing Voice Transcribe Route Guard (POST /api/voice/transcribe & POST /api/transcribe)...");
  {
    const unauthVoice = await app.request(
      "/api/voice/transcribe",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      },
      mockEnv
    );
    assert("Unauthenticated request without owned session returns HTTP 401", unauthVoice.status === 401);

    const res = await app.request(
      "/api/voice/transcribe",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId,
          "x-guest-session-token": sessionGuestToken,
        },
        body: JSON.stringify({}),
      },
      mockEnv
    );
    assert("Empty audio payload returns HTTP 400 on /api/voice/transcribe", res.status === 400);
    const data = await res.json();
    assert("Returns error message for missing audio", !!data.error);

    // Direct proxy route /api/transcribe test
    const res2 = await app.request(
      "/api/transcribe",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId,
          "x-guest-session-token": sessionGuestToken,
        },
        body: JSON.stringify({}),
      },
      mockEnv
    );
    assert("Direct proxy /api/transcribe accepts requests and validates payload", res2.status === 400);
  }

  // 8. Guest Interview Trial: 1-Question Server Cap, IP/Device Rate Limit & Account Merge
  console.log("\n8. Testing Guest Trial Rate Limit, 1-Question Cap & Guest Merge...");
  {
    const guestId = `guest_trial_${Date.now()}`;
    const deviceId = `dev_trial_${Date.now()}`;
    // Paid levels must be blocked for guests (prevents Premium bypass)
    const gSeniorBlocked = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-guest-session-id": guestId,
          "x-device-id": deviceId,
          "cf-connecting-ip": "203.0.113.77",
        },
        body: JSON.stringify({
          courseId: "system-design",
          moduleId: "caching",
          level: "senior",
          maxQuestions: 3,
          durationSeconds: 180,
          guestMode: "trial",
        }),
      },
      mockEnv
    );
    assert("Guest trial blocks paid level=senior (HTTP 403 LEVEL_LOCKED)", gSeniorBlocked.status === 403);

    const gCreate = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-guest-session-id": guestId,
          "x-device-id": deviceId,
          "cf-connecting-ip": "203.0.113.77",
        },
        body: JSON.stringify({
          courseId: "system-design",
          moduleId: "caching",
          level: "beginner",
          maxQuestions: 3,
          durationSeconds: 180,
          guestMode: "trial",
        }),
      },
      mockEnv
    );
    assert("Guest trial session creation returns HTTP 201", gCreate.status === 201);
    const gData = await gCreate.json();
    assert("Guest trial marks session.isGuest === true", gData.session?.isGuest === true);
    assert("Guest trial respects maxQuestions=3 & level=beginner", gData.session?.maxQuestions === 3 && gData.session?.experienceLevel === "beginner");

    await advanceMockQuestionElapsed(gData.session.id, mockEnv, 31000);
    const gAns1 = await app.request(
      `/api/interviews/${gData.session.id}/answers`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-guest-session-id": guestId,
          "x-guest-session-token": gData.guestToken,
        },
        body: JSON.stringify({
          questionId: gData.currentQuestion.id,
          transcript: "Cache-aside populates on read misses while write-through updates cache synchronously on writes; use jittered TTLs and request coalescing to stop stampedes.",
          inputMode: "typed",
        }),
      },
      mockEnv
    );
    assert("Guest Question 1 submit returns HTTP 200", gAns1.status === 200);
    const gAns1Data = await gAns1.json();
    assert("Guest Q1 triggers guestAuthRequired without returning Q2", gAns1Data.guestAuthRequired === true && gAns1Data.nextQuestion === null);

    // Attempt Q2 without logging in -> HTTP 403 AUTH_REQUIRED_TO_CONTINUE
    const gAns2 = await app.request(
      `/api/interviews/${gData.session.id}/answers`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-guest-session-id": guestId,
          "x-guest-session-token": gData.guestToken,
        },
        body: JSON.stringify({
          questionId: gData.session.questions[1].id,
          transcript: "Trying to bypass guest Q1 cap.",
          inputMode: "typed",
        }),
      },
      mockEnv
    );
    assert("Guest Question 2 blocked server-side with HTTP 403", gAns2.status === 403);

    // Enforce IP hourly limit (3 allowed per IP per hour -> 4th returns 429)
    for (let i = 0; i < 2; i++) {
      await app.request(
        "/api/interviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-guest-session-id": `guest_burst_${i}_${Date.now()}`,
            "x-device-id": `dev_burst_${i}_${Date.now()}`,
            "cf-connecting-ip": "203.0.113.77",
          },
          body: JSON.stringify({ courseId: "ai-engineering", guestMode: "trial" }),
        },
        mockEnv
      );
    }
    const gRateLimited = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-guest-session-id": `guest_burst_limit_${Date.now()}`,
          "x-device-id": `dev_burst_limit_${Date.now()}`,
          "cf-connecting-ip": "203.0.113.77",
        },
        body: JSON.stringify({ courseId: "ai-engineering", guestMode: "trial" }),
      },
      mockEnv
    );
    assert("Guest rate limit enforces HTTP 429 on 4th session from same IP/hr", gRateLimited.status === 429);

    // Register user & merge guest interview session seamlessly
    const regRes = await app.request(
      "/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Merged Candidate",
          email: `merged_${Date.now()}@prepspaces.com`,
          password: "SecurePassword123!",
          emailConsent: true,
        }),
      },
      mockEnv
    );
    const regJson = await regRes.json();
    assert("User registration succeeds cleanly", regRes.ok && Boolean(regJson.token));

    const mergeRes = await app.request(
      "/api/interviews/merge-guest",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${regJson.token}`,
          "x-guest-session-id": guestId,
          "x-guest-session-token": gData.guestToken,
        },
        body: JSON.stringify({
          sessionId: gData.session.id,
          guestId,
          guestToken: gData.guestToken,
          targetMaxQuestions: 3,
        }),
      },
      mockEnv
    );
    const mergeJson = await mergeRes.json();
    assert("Merge guest session returns HTTP 200 & unlocks Question 2", mergeRes.status === 200 && mergeJson.session?.isGuest === false && Boolean(mergeJson.nextQuestion?.id));
  }

  console.log("\n==============================================");
  console.log(`TOTAL: ${totalTests} | PASSED: ${passedTests} | FAILED: ${failedTests}`);
  console.log("==============================================");

  if (failedTests > 0) {
    process.exit(1);
  }
}

runInterviewApiTests().catch((err) => {
  console.error("Test failed with exception:", err);
  process.exit(1);
});
