/**
 * PrepSpaces Phase 1 — Adaptive AI Interviewer Test Suite
 *
 * Covers ALL 12 required testing scenarios from the Phase 1 specification:
 *  1. Different answers to same Q1 -> different evaluations & next questions (Acceptance Test)
 *  2. Partially correct answer -> targeted_follow_up addressing missing concept
 *  3. Weak / incorrect answer -> foundation_probe testing underlying concept
 *  4. Strong answer -> increase_difficulty / deeper concept question
 *  5. Follow-up restriction -> max 1 follow-up per original question (server-enforced)
 *  6. Question budget -> 3-question sprint never silently adds Q4
 *  7. Duration -> 3-minute sprint (180s) never automatically extended
 *  8. Keep Going -> sprint milestone & /extend flow preserved intact
 *  9. Repeated questions & repeated knowledge gap prevention
 * 10. AI failure & invalid JSON fallback (session never gets stuck)
 * 11. Existing functionality regression (blueprint, sanitizeSessionForClient, report)
 * 12. Structured JSON validation (nested { evaluation, adaptive_decision } + flat)
 */

import app from "../backend/src/index.js";
import {
  buildInterviewBlueprint,
  validateAndNormalizeAdaptivePayload,
  validateAdaptiveQuestionText,
  sanitizeProposedQuestionText,
  normalizeAnswerQuality,
  decideAdaptiveNextStep,
} from "../backend/src/services/adaptiveInterviewEngine.js";
import {
  createSession,
  startSession,
  submitAnswer,
  extendSessionQuestions,
  endSession,
  sanitizeSessionForClient,
} from "../backend/src/services/interviewService.js";
import { normalizeLlmEvaluation, evaluateWithLocalRubric, evaluateAnswer } from "../backend/src/services/aiEvaluationService.js";
import { resolveInterviewCategory } from "../backend/src/services/scoringRubrics.js";
import { saveInterviewSessionRecord, getInterviewSessionRecord, saveSession as saveAuthSession } from "../backend/src/services/storageService.js";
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

const INDEXING_Q1 = {
  id: "q_db_idx_1",
  moduleId: "databases",
  moduleTitle: "Databases & Indexing",
  topic: "Database Indexing",
  subtopic: "Database Indexing",
  difficulty: "medium",
  questionNumber: 1,
  question: "How does indexing improve database query performance?",
  questionText: "How does indexing improve database query performance?",
  expectedPoints: [
    "Explain B-tree or index lookup structures avoiding full table scans",
    "Explain query execution plan selectivity and lookup efficiency",
    "Explain write performance overhead on INSERT UPDATE and DELETE",
    "Explain additional disk storage and memory overhead",
  ],
  keywords: ["b-tree", "table scan", "write", "insert", "update", "delete", "storage", "query plan", "index"],
  context: "Expected focus areas: index structures, lookup efficiency, write overhead, storage trade-offs.",
};

async function seedBackendSessionWithQ1(env, userId, { sprintMode = true, maxQuestions = 3, durationSeconds = 180, difficulty = "adaptive" } = {}) {
  const session = await createSession({
    userId,
    ownerAuthUserId: userId,
    isGuest: false,
    courseId: "system-design",
    moduleId: "databases",
    role: "Backend Developer",
    experienceLevel: "intermediate",
    difficulty,
    sprintMode,
    maxQuestions,
    durationSeconds,
    env,
  });

  const stored = await getInterviewSessionRecord(session.id, env);
  stored.questions[0] = {
    ...stored.questions[0],
    ...INDEXING_Q1,
    id: stored.questions[0].id,
  };
  stored.currentQuestion = stored.questions[0];
  stored.askedQuestions = [
    {
      id: stored.questions[0].id,
      fingerprint: stored.questions[0].fingerprint || "fp_idx_q1",
      questionText: INDEXING_Q1.questionText,
      moduleId: "databases",
      generationSource: "question-bank",
      askedAt: Date.now(),
    },
  ];
  await saveInterviewSessionRecord(stored, env);
  await startSession(stored.id, env);
  await advanceMockQuestionElapsed(stored.id, env, 31000);
  return await getInterviewSessionRecord(stored.id, env);
}

function makeGroqResponse(payload, status = 200) {
  return new Response(
    typeof payload === "string"
      ? payload
      : JSON.stringify({
          choices: [{ message: { content: JSON.stringify(payload) } }],
          usage: { prompt_tokens: 400, completion_tokens: 220, total_tokens: 620 },
        }),
    { status, headers: { "Content-Type": "application/json" } }
  );
}

async function runTests() {
  console.log("=== PREPSPACES PHASE 1: ADAPTIVE AI INTERVIEWER TEST SUITE ===\n");

  // ---------------------------------------------------------------------------
  // 0. Blueprint Builder
  // ---------------------------------------------------------------------------
  console.log("0. Interview Blueprint Builder...");
  const bp = buildInterviewBlueprint({
    courseObj: {
      id: "system-design",
      title: "System Design Masterclass",
      modules: [
        { id: "databases", title: "Databases & Indexing" },
        { id: "caching", title: "Caching & Invalidation" },
      ],
    },
    moduleId: "all",
    role: "Backend Developer",
    experienceLevel: "intermediate",
    difficulty: "medium",
    questionBudget: 3,
  });
  assert("Blueprint includes backend competencies", bp.competencies.some((c) => c.id === "database_concepts" || c.id === "databases"));
  assert("Blueprint sets expected depth for intermediate", /trade-offs/i.test(bp.expectedDepth));
  assert("Blueprint preserves question budget = 3", bp.questionBudget === 3);

  // ---------------------------------------------------------------------------
  // 1-4. Acceptance Test: Same Q1, Strong vs Partial vs Weak Answers (Groq LLM)
  // ---------------------------------------------------------------------------
  console.log("\n1-4. Acceptance Test: Strong vs Partial vs Weak answers on identical Q1...");
  {
    const kv = createMemoryKV();
    const env = {
      ENVIRONMENT: "test",
      PREPSPACES_DB: kv,
      GROQ_API_KEY_1: "gsk_test_adaptive_key_1",
    };

    const sessA = await seedBackendSessionWithQ1(env, "usr_cand_a");
    const sessB = await seedBackendSessionWithQ1(env, "usr_cand_b");
    const sessC = await seedBackendSessionWithQ1(env, "usr_cand_c");

    const strongFetch = async () =>
      makeGroqResponse({
        evaluation: {
          answer_quality: "strong",
          dimension_scores: {
            technical_accuracy: 4,
            problem_solving: 4,
            completeness_depth: 4,
            practical_application: 4,
            communication_clarity: 4,
          },
          evidence: ["Explains B-tree lookup complexity, query plans, and write amplification trade-offs"],
          knowledge_gaps: [],
          confidence: 0.95,
          reasoning: "Strong technical explanation covering B-tree internals, execution plans, and trade-offs.",
          strengths: ["B-tree index structure", "Write overhead and storage trade-offs"],
          missing_concepts: [],
          improvements: ["Discuss covering indexes in high-throughput workloads"],
        },
        adaptive_decision: {
          candidate_band: "strong",
          action: "increase_difficulty",
          target_competency: "database_performance",
          reason: "Strong mastery demonstrated; escalate to composite index selection and selectivity.",
          follow_up_allowed: true,
          next_question: {
            type: "deeper",
            text: "How would you choose between a composite index and multiple single-column indexes for a query involving multiple filtering conditions?",
          },
        },
      });

    const partialFetch = async () =>
      makeGroqResponse({
        evaluation: {
          answer_quality: "partially_correct",
          dimension_scores: {
            technical_accuracy: 3,
            problem_solving: 2,
            completeness_depth: 2,
            practical_application: 2,
            communication_clarity: 3,
          },
          evidence: [
            "Understands that indexes help locate records efficiently",
            "Does not explain the impact of indexes on write operations",
          ],
          knowledge_gaps: [
            "Index maintenance during INSERT, UPDATE and DELETE",
            "Storage overhead of multiple indexes",
          ],
          confidence: 0.94,
          reasoning: "Understands read benefits of indexing but omits write-performance and storage trade-offs.",
          strengths: ["Basic read acceleration benefit"],
          missing_concepts: ["Write amplification during mutations", "Storage overhead"],
          improvements: ["Explain index maintenance cost on writes"],
        },
        adaptive_decision: {
          candidate_band: "partially_correct",
          action: "targeted_follow_up",
          target_competency: "database_performance",
          reason: "Candidate understands read-performance benefits but has not demonstrated knowledge of write-performance trade-offs.",
          follow_up_allowed: true,
          next_question: {
            type: "follow_up",
            text: "What happens to database write performance when you add multiple indexes to a table, and why?",
          },
        },
      });

    const weakFetch = async () =>
      makeGroqResponse({
        evaluation: {
          answer_quality: "incorrect",
          dimension_scores: {
            technical_accuracy: 1,
            problem_solving: 1,
            completeness_depth: 0,
            practical_application: 0,
            communication_clarity: 2,
          },
          evidence: ["Confused indexes with encrypting database rows"],
          knowledge_gaps: ["Purpose of a database index vs table scan"],
          misconceptions: ["Believes indexes encrypt data rather than ordering lookup keys"],
          confidence: 0.91,
          reasoning: "Demonstrates misconception about what database indexes actually do.",
          strengths: [],
          missing_concepts: ["Table scan vs index lookup"],
          improvements: ["Review foundational difference between scanning all rows and index lookups"],
        },
        adaptive_decision: {
          candidate_band: "incorrect",
          action: "foundation_probe",
          target_competency: "database_concepts",
          reason: "Foundational misconception detected; probing table scan vs index lookup.",
          follow_up_allowed: true,
          next_question: {
            type: "foundation_probe",
            text: "What is the difference between a table scan and an index lookup when a database searches for a particular record?",
          },
        },
      });

    const resA = await submitAnswer({
      sessionId: sessA.id,
      questionId: sessA.questions[0].id,
      transcript: "Database indexes typically use B-tree structures to achieve O(log n) lookups instead of full table scans. The query planner checks cardinality and selectivity before picking an index, while each extra index adds storage overhead and slows INSERT, UPDATE, and DELETE writes.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: strongFetch,
      env,
    });

    const resB = await submitAnswer({
      sessionId: sessB.id,
      questionId: sessB.questions[0].id,
      transcript: "Indexing makes database queries faster because the database can find records without scanning the entire table.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: partialFetch,
      env,
    });

    const resC = await submitAnswer({
      sessionId: sessC.id,
      questionId: sessC.questions[0].id,
      transcript: "Indexes encrypt every table row so the CPU skips parsing text columns during selects.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: weakFetch,
      env,
    });

    assert("Candidate A (strong) gets answer_quality='strong'", resA.evaluation.answer_quality === "strong");
    assert("Candidate A triggers increase_difficulty", resA.nextQuestion?.adaptiveAction === "increase_difficulty");
    assert("Candidate A receives composite index deeper question", /composite index/i.test(resA.nextQuestion?.questionText || ""));
    assert("Candidate A adaptive targetDifficulty escalates to hard while preserving slot contract", resA.session.adaptiveState?.lastDecision?.targetDifficulty === "hard" && resA.nextQuestion?.adaptiveDifficulty === "hard");

    assert("Candidate B (partial) gets answer_quality='partially_correct'", resB.evaluation.answer_quality === "partially_correct");
    assert("Candidate B triggers targeted_follow_up", resB.nextQuestion?.adaptiveAction === "targeted_follow_up");
    assert("Candidate B receives write-performance follow-up", /write performance/i.test(resB.nextQuestion?.questionText || ""));

    assert("Candidate C (weak/incorrect) gets answer_quality='incorrect'", resC.evaluation.answer_quality === "incorrect");
    assert("Candidate C triggers foundation_probe", resC.nextQuestion?.adaptiveAction === "foundation_probe");
    assert("Candidate C receives table scan vs index lookup probe", /table scan.*index lookup/i.test(resC.nextQuestion?.questionText || ""));
    assert("Candidate C adaptive targetDifficulty steps down to easy while preserving slot contract", resC.session.adaptiveState?.lastDecision?.targetDifficulty === "easy" && resC.nextQuestion?.adaptiveDifficulty === "easy");

    assert(
      "All three candidates receive DISTINCT next questions from the same Q1",
      resA.nextQuestion?.questionText !== resB.nextQuestion?.questionText &&
        resB.nextQuestion?.questionText !== resC.nextQuestion?.questionText &&
        resA.nextQuestion?.questionText !== resC.nextQuestion?.questionText
    );
    assert(
      "Internal adaptiveState records decision rationale on server session",
      typeof resA.session.adaptiveState?.lastDecision?.reason === "string" &&
        resA.session.adaptiveState.lastDecision.reason.length > 10
    );
    const sanitized = sanitizeSessionForClient(resA.session);
    assert(
      "sanitizeSessionForClient keeps internal adaptiveState/adaptiveBlueprint off client payload",
      sanitized.adaptiveState === undefined && sanitized.adaptiveBlueprint === undefined
    );

    // -------------------------------------------------------------------------
    // 5. Follow-up Restriction (max 1 follow-up per original question)
    // -------------------------------------------------------------------------
    console.log("\n5. Follow-up Restriction (max 1 per original question)...");
    await advanceMockQuestionElapsed(sessB.id, env, 31000);
    const resB2 = await submitAnswer({
      sessionId: sessB.id,
      questionId: resB.nextQuestion.id,
      transcript: "Writes slow down because every INSERT, UPDATE, or DELETE has to update each secondary B-tree index in addition to the heap table.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: partialFetch, // LLM tries to request ANOTHER follow_up_allowed: true!
      env,
    });
    assert(
      "Server blocks chained follow-up on Q2 follow-up turn",
      resB2.session.adaptiveState.lastDecision.follow_up_allowed === false &&
        resB2.session.adaptiveState.lastDecision.action === "next_competency" &&
        resB2.nextQuestion?.isFollowUp !== true
    );
    assert(
      "Q3 consumes slot 3 (index 2) and never exceeds maxQuestions=3",
      resB2.nextQuestion?.questionNumber === 3 &&
        resB2.session.maxQuestions === 3 &&
        resB2.session.followUpsAskedCount === 1
    );

    // Direct decision engine test for parent already having a follow-up
    const blockedParentDecision = decideAdaptiveNextStep({
      originalQuestion: INDEXING_Q1,
      evaluation: {
        answer_status: "evaluated",
        answer_quality: "partially_correct",
        score_100: 68,
        knowledge_gaps: ["Storage overhead"],
        adaptive_decision: {
          action: "targeted_follow_up",
          follow_up_allowed: true,
          next_question: { type: "follow_up", text: "How much disk space do secondary indexes consume?" },
        },
      },
      currentIndex: 0,
      maxQuestions: 3,
      followUpAlreadyAskedForParent: true,
    });
    assert(
      "decideAdaptiveNextStep rejects follow_up_allowed=true when parent already received one follow-up",
      blockedParentDecision.follow_up_allowed === false &&
        blockedParentDecision.blocked_reason === "parent_already_has_follow_up"
    );

    // -------------------------------------------------------------------------
    // 6 & 7. Question Budget (never adds Q4) & Duration (stays 180s)
    // -------------------------------------------------------------------------
    console.log("\n6-7. Question Budget & Sprint Duration Enforcement...");
    await advanceMockQuestionElapsed(sessB.id, env, 31000);
    const resB3 = await submitAnswer({
      sessionId: sessB.id,
      questionId: resB2.nextQuestion.id,
      transcript: "I think indexing helps a bit with queries and maybe slows down writes slightly.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: partialFetch, // LLM tries to request follow-up at Q3!
      env,
    });
    assert(
      "Q3 blocks follow-up when sprint question budget is exhausted (never adds Q4)",
      resB3.nextQuestion === null &&
        resB3.session.adaptiveState.lastDecision.action === "complete_session" &&
        resB3.session.adaptiveState.lastDecision.blocked_reason === "question_budget_exhausted" &&
        resB3.session.maxQuestions === 3
    );
    assert(
      "Sprint duration stays strictly 180 seconds after adaptive follow-up",
      resB3.session.durationSeconds === 180
    );

    // -------------------------------------------------------------------------
    // 8. Keep Going Flow Preservation
    // -------------------------------------------------------------------------
    console.log("\n8. Keep Going Flow Preservation...");
    assert(
      "Sprint milestone reached cleanly at Q3 with session still ACTIVE",
      resB3.sprintMilestoneReached === true && resB3.session.status === "ACTIVE"
    );
    const extended = await extendSessionQuestions({ sessionId: sessB.id, extraQuestions: 3, env });
    assert(
      "Keep Going extends maxQuestions to levelTotalQuestions (6) & updates blueprint budget",
      extended.session.maxQuestions === 6 &&
        extended.session.adaptiveBlueprint.questionBudget === 6 &&
        extended.nextQuestion?.questionNumber === 4
    );
  }

  // ---------------------------------------------------------------------------
  // 9. Duplicate Question & Repeated Knowledge Gap Prevention
  // ---------------------------------------------------------------------------
  console.log("\n9. Duplicate Question & Knowledge Gap Prevention...");
  {
    const dupCheck = validateAdaptiveQuestionText({
      text: "Can you explain how database indexes improve query performance?",
      originalQuestion: INDEXING_Q1,
      previouslyAsked: [INDEXING_Q1],
    });
    assert("Rephrased duplicate of Q1 is rejected", dupCheck.valid === false);

    const validFollowUp = validateAdaptiveQuestionText({
      text: "What happens to database write performance when you add multiple indexes to a table, and why?",
      originalQuestion: INDEXING_Q1,
      previouslyAsked: [INDEXING_Q1],
    });
    assert("Distinct targeted follow-up passes validation", validFollowUp.valid === true);

    const alreadyAskedDecision = decideAdaptiveNextStep({
      originalQuestion: INDEXING_Q1,
      evaluation: {
        answer_status: "evaluated",
        answer_quality: "partially_correct",
        score_100: 70,
        knowledge_gaps: ["Write overhead during INSERT UPDATE DELETE"],
        adaptive_decision: {
          action: "targeted_follow_up",
          follow_up_allowed: true,
          next_question: {
            type: "follow_up",
            text: "What happens to database write performance when you add multiple indexes to a table, and why?",
          },
        },
      },
      previouslyAsked: [
        INDEXING_Q1,
        "What happens to database write performance when you add multiple indexes to a table, and why?",
      ],
      testedGaps: ["Write overhead during INSERT UPDATE DELETE"],
      currentIndex: 0,
      maxQuestions: 3,
      allowDeterministicFallbackQuestion: false,
    });
    assert(
      "Duplicate LLM follow-up is rejected and falls back to next_competency",
      alreadyAskedDecision.follow_up_allowed === false && alreadyAskedDecision.action === "next_competency"
    );
  }

  // ---------------------------------------------------------------------------
  // 10. AI Failure & Invalid JSON Fallback
  // ---------------------------------------------------------------------------
  console.log("\n10. AI Failure & Malformed JSON Fallback...");
  {
    const kv = createMemoryKV();
    const env = {
      ENVIRONMENT: "test",
      PREPSPACES_DB: kv,
      GROQ_API_KEY_1: "gsk_test_fail_key_1",
    };

    const sessInvalid = await seedBackendSessionWithQ1(env, "usr_fail_json");
    const badJsonFetch = async () => makeGroqResponse("NOT VALID JSON {{{{");
    const resInvalid = await submitAnswer({
      sessionId: sessInvalid.id,
      questionId: sessInvalid.questions[0].id,
      transcript: "Indexing speeds up database queries because it avoids scanning the entire table.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: badJsonFetch,
      env,
    });
    assert(
      "Invalid JSON from AI falls back to deterministic rubric without breaking interview",
      resInvalid.evaluation.evaluatedBy === "rubric-fallback" &&
        Boolean(resInvalid.nextQuestion?.questionText) &&
        resInvalid.nextQuestion.questionText !== INDEXING_Q1.questionText
    );

    const sess500 = await seedBackendSessionWithQ1(env, "usr_fail_500");
    const err500Fetch = async () => new Response("Internal error", { status: 500 });
    const res500 = await submitAnswer({
      sessionId: sess500.id,
      questionId: sess500.questions[0].id,
      transcript: "Indexes use B-tree lookup structures so queries avoid full table scans.",
      inputMode: "typed",
      bypassGuestCap: true,
      fetchFn: err500Fetch,
      env,
    });
    assert(
      "HTTP 500 provider outage still returns valid next question safely",
      Boolean(res500.nextQuestion?.id) && res500.session.maxQuestions === 3
    );

    // Offline deterministic rubric produces distinct actions for strong vs partial vs weak!
    const localStrong = evaluateWithLocalRubric(
      INDEXING_Q1,
      "Database indexes use B-tree structures for fast index lookup and help the query execution plan choose selective paths, though each index adds storage overhead, memory pressure, and write performance cost on INSERT, UPDATE, and DELETE because of index maintenance.",
      "typed"
    );
    const localPartial = evaluateWithLocalRubric(
      INDEXING_Q1,
      "Indexing helps database query performance because B-tree lookup avoids a full table scan.",
      "typed"
    );
    const localWeak = evaluateWithLocalRubric(
      INDEXING_Q1,
      "I am not sure how indexes work in databases.",
      "typed"
    );
    assert(
      "Deterministic fallback differentiates strong / partial / weak answers",
      localStrong.answer_quality === "strong" &&
        localPartial.answer_quality === "partially_correct" &&
        (localWeak.answer_quality === "weak" || localWeak.answer_quality === "incorrect")
    );
  }

  // ---------------------------------------------------------------------------
  // 11 & 12. Structured Payload Validation & Final Report Regression
  // ---------------------------------------------------------------------------
  console.log("\n11-12. Structured Validation & End-to-End Report Regression...");
  {
    const badEnumNorm = validateAndNormalizeAdaptivePayload({
      parsed: {
        evaluation: { answer_quality: "super_duper_awesome", confidence: 9.5, score: 150 },
        adaptive_decision: { action: "invent_random_action", follow_up_allowed: true },
      },
      question: INDEXING_Q1,
      score100: 150,
      rating04: 4,
      answerStatus: "evaluated",
    });
    assert(
      "Validator clamps confidence to [0,1] and replaces unknown enums safely",
      badEnumNorm.confidence === 1 &&
        badEnumNorm.answer_quality === "strong" &&
        badEnumNorm.adaptive_decision.action === "increase_difficulty"
    );

    const flatNorm = normalizeLlmEvaluation({
      parsed: {
        dimension_scores: {
          technical_accuracy: 4,
          problem_solving: 4,
          completeness_depth: 4,
          practical_application: 4,
          communication_clarity: 4,
        },
        reasoning: "Excellent answer.",
        strengths: ["B-tree", "Write overhead"],
        missing_concepts: [],
        follow_up_question: "When would a hash index outperform a B-tree index in PostgreSQL?",
      },
      question: INDEXING_Q1,
      transcript: "Detailed answer on B-tree indexes, query plans, storage and write trade-offs.",
    });
    assert(
      "Strong flat LLM evaluation preserves deeper follow_up_question (no longer stripped at rating 4)",
      flatNorm.answer_quality === "strong" &&
        /hash index/i.test(flatNorm.follow_up_question || "") &&
        flatNorm.adaptive_decision.action === "increase_difficulty"
    );

    // HTTP route check + final report generation
    const kv = createMemoryKV();
    const env = { ENVIRONMENT: "test", PREPSPACES_DB: kv };
    const authTok = "pps_adaptive_e2e_tok";
    await saveAuthSession(authTok, { userId: "usr_e2e_adaptive", name: "Ada", email: "ada@test.com" }, env);
    const createRes = await app.request(
      "/api/interviews",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${authTok}` },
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
    const createJson = await createRes.json();
    assert("HTTP POST /api/interviews returns 201 without exposing internal adaptiveState", createRes.status === 201 && createJson.session?.adaptiveState === undefined);

    const endRes = await endSession({ sessionId: createJson.session.id, reason: "USER_ENDED", env });
    assert("Final report generation remains intact", Boolean(endRes?.report?.overall_score !== undefined && Array.isArray(endRes?.report?.answer_evaluations)));
  }

  // ---------------------------------------------------------------------------
  // 13. Phase 1.1 Evaluation Calibration & Consistency Guards
  // ---------------------------------------------------------------------------
  console.log("\n13. Phase 1.1 Evaluation Calibration & Consistency Guards...");
  {
    const placeholderClean = validateAndNormalizeAdaptivePayload({
      parsed: {
        evaluation: {
          answer_quality: "strong",
          knowledge_gaps: ["None beyond missing concepts", "N/A", "No significant gaps"],
          misconceptions: ["None noted"],
          confidence: 0.92,
        },
        adaptive_decision: { action: "increase_difficulty", follow_up_allowed: true },
      },
      question: INDEXING_Q1,
      score100: 88,
      rating04: 4,
      answerStatus: "evaluated",
    });
    assert(
      "Placeholder non-gaps and non-misconceptions are stripped cleanly",
      placeholderClean.knowledge_gaps.length === 0 && placeholderClean.misconceptions.length === 0
    );

    const noGapsPromote = validateAndNormalizeAdaptivePayload({
      parsed: {
        evaluation: {
          answer_quality: "partially_correct",
          knowledge_gaps: ["None beyond missing concepts"],
          misconceptions: [],
          confidence: 0.9,
        },
      },
      question: INDEXING_Q1,
      score100: 75,
      rating04: 3,
      answerStatus: "evaluated",
    });
    assert(
      "Score >= 75 with zero real gaps and zero misconceptions promotes to strong",
      noGapsPromote.answer_quality === "strong" &&
        noGapsPromote.adaptive_decision.action === "increase_difficulty"
    );

    const basicConsistent = validateAndNormalizeAdaptivePayload({
      parsed: {
        evaluation: { answer_quality: "weak", knowledge_gaps: ["Write overhead"], misconceptions: [], confidence: 0.8 },
      },
      question: INDEXING_Q1,
      score100: 50,
      rating04: 2,
      answerStatus: "evaluated",
    });
    assert(
      "Basic correct score (50/100) without misconceptions corrects mislabeled weak -> partially_correct",
      basicConsistent.answer_quality === "partially_correct" &&
        basicConsistent.adaptive_decision.action === "targeted_follow_up"
    );

    const contradictGuard = validateAndNormalizeAdaptivePayload({
      parsed: {
        evaluation: { answer_quality: "partially_correct", misconceptions: ["O(1) writes with zero storage"], confidence: 0.95 },
      },
      question: INDEXING_Q1,
      score100: 5,
      rating04: 0,
      answerStatus: "evaluated",
    });
    assert(
      "Very low score (5/100) with severe misconception cannot remain partially_correct -> incorrect",
      contradictGuard.answer_quality === "incorrect" &&
        contradictGuard.adaptive_decision.action === "foundation_probe"
    );

    const strongGuard = validateAndNormalizeAdaptivePayload({
      parsed: {
        evaluation: { answer_quality: "strong", confidence: 0.9 },
      },
      question: INDEXING_Q1,
      score100: 35,
      rating04: 1,
      answerStatus: "evaluated",
    });
    assert(
      "Low score (35/100) cannot be mislabeled strong -> downgraded to weak",
      strongGuard.answer_quality === "weak" &&
        strongGuard.adaptive_decision.action === "foundation_probe"
    );

    // Phase 1.1 final: Groq-unavailable deterministic fallback must reject keyword-stuffing & misconceptions
    const offlineKeywordSalad = evaluateWithLocalRubric(
      INDEXING_Q1,
      "Indexes use B-tree, hash tables, WAL, MVCC, sharding, ACID transactions, query plans, covering indexes, and buffer pools to automatically replicate data across CPU caches so INSERT, UPDATE, and DELETE actually run in O(1) time with zero disk storage overhead whenever you add more indexes to a production table.",
      "typed"
    );
    assert(
      "Offline fallback rejects keyword-stuffed wrong answer (weak/incorrect, low score, misconceptions captured)",
      (offlineKeywordSalad.answer_quality === "weak" || offlineKeywordSalad.answer_quality === "incorrect") &&
        offlineKeywordSalad.score_100 < 35 &&
        offlineKeywordSalad.misconceptions.length >= 2 &&
        offlineKeywordSalad.adaptive_decision.action === "foundation_probe",
      `score=${offlineKeywordSalad.score_100}, quality=${offlineKeywordSalad.answer_quality}, misconceptions=${offlineKeywordSalad.misconceptions.length}`
    );

    const offlineIncorrect = evaluateWithLocalRubric(
      INDEXING_Q1,
      "I think indexing compresses all the rows inside a table so the CPU reads fewer bytes during a SELECT query.",
      "typed"
    );
    assert(
      "Offline fallback classifies fundamental compression misconception as weak/incorrect",
      (offlineIncorrect.answer_quality === "weak" || offlineIncorrect.answer_quality === "incorrect") &&
        offlineIncorrect.score_100 < 35 &&
        offlineIncorrect.misconceptions.length >= 1,
      `score=${offlineIncorrect.score_100}, quality=${offlineIncorrect.answer_quality}`
    );

    const offlineStrong = evaluateWithLocalRubric(
      INDEXING_Q1,
      "Relational database indexes typically use balanced B-tree structures that keep keys sorted so the engine performs O(log n) tree traversal instead of a full O(n) sequential table scan. The query optimizer estimates cardinality and selectivity from table statistics to decide whether an index seek or covering index avoids extra heap lookups. However, every secondary index adds disk storage and buffer-pool memory overhead, and slows down INSERT, UPDATE, and DELETE operations because each affected index tree must be updated atomically and logged in the WAL.",
      "typed"
    );
    assert(
      "Offline fallback still rewards genuinely strong answer with zero misconceptions",
      offlineStrong.answer_quality === "strong" &&
        offlineStrong.score_100 >= 75 &&
        offlineStrong.misconceptions.length === 0,
      `score=${offlineStrong.score_100}, quality=${offlineStrong.answer_quality}`
    );

    const offlineBasic = evaluateWithLocalRubric(
      INDEXING_Q1,
      "Indexing makes database queries faster because the database can find records quickly without scanning the entire table.",
      "typed"
    );
    assert(
      "Offline fallback classifies basic correct answer as partially_correct",
      offlineBasic.answer_quality === "partially_correct" &&
        offlineBasic.misconceptions.length === 0,
      `score=${offlineBasic.score_100}, quality=${offlineBasic.answer_quality}`
    );

    const offlineNegation = evaluateWithLocalRubric(
      INDEXING_Q1,
      "Indexes do not compress table rows and do not have zero overhead; B-tree lookup structures speed up SELECT reads because they avoid full table scans, at the cost of extra disk storage and slower INSERT, UPDATE, and DELETE writes.",
      "typed"
    );
    assert(
      "Offline fallback negation guard does not penalize accurate negated statements",
      offlineNegation.misconceptions.length === 0 && offlineNegation.score_100 >= 65,
      `score=${offlineNegation.score_100}, misconceptions=${JSON.stringify(offlineNegation.misconceptions)}`
    );

    // Phase 1.2 Finding A: focusQuestion must synchronize expectedPoints, keywords, topic, subtopic, context, and fingerprint
    const fqKV = createMemoryKV();
    const fqEnv = { ENVIRONMENT: "test", PREPSPACES_DB: fqKV };
    const fqSess = await createSession({
      userId: "usr_focus_rubric_test",
      ownerAuthUserId: "usr_focus_rubric_test",
      isGuest: false,
      courseId: "system-design",
      moduleId: "databases",
      role: "Backend Developer",
      experienceLevel: "intermediate",
      difficulty: "medium",
      sprintMode: true,
      focusQuestion: "How does indexing improve database query performance?",
      env: fqEnv,
    });
    const fqQ1 = fqSess.questions[0];
    const fqMetaStr = `${fqQ1.topic} ${fqQ1.subtopic} ${(fqQ1.expectedPoints || []).join(" ")} ${(fqQ1.keywords || []).join(" ")} ${fqQ1.context}`;
    assert(
      "focusQuestion replaces stale rubric metadata with database-indexing rubric",
      /index|b-?tree|table scan|selectivity/i.test(fqMetaStr) &&
        !/embedding.*document|bounded child/i.test(fqMetaStr) &&
        Array.isArray(fqQ1.expectedPoints) &&
        fqQ1.expectedPoints.length >= 3 &&
        Array.isArray(fqQ1.expected_points) &&
        fqQ1.expected_points.length === fqQ1.expectedPoints.length &&
        fqQ1.generationSource === "focus-prompt",
      `meta=${fqMetaStr.slice(0, 160)}`
    );

    // Offline rubric on the focusQuestion must grade the strong indexing answer as strong (not unrelated)
    const fqLocalStrong = evaluateWithLocalRubric(
      fqQ1,
      "Relational database indexes use B-tree structures for O(log n) lookups instead of full table scans. The query planner checks selectivity before choosing an index, while each extra index adds disk storage, memory overhead, and slower INSERT, UPDATE, and DELETE writes because indexes must be maintained.",
      "typed"
    );
    assert(
      "Deterministic fallback grades strong answer accurately using focusQuestion rubric",
      fqLocalStrong.answer_quality === "strong" && fqLocalStrong.score_100 >= 75 && fqLocalStrong.misconceptions.length === 0,
      `score=${fqLocalStrong.score_100}, quality=${fqLocalStrong.answer_quality}`
    );

    // Unrelated generic focusQuestion must NOT inherit stale database metadata either
    const fqGenericSess = await createSession({
      userId: "usr_focus_generic_test",
      ownerAuthUserId: "usr_focus_generic_test",
      isGuest: false,
      courseId: "system-design",
      moduleId: "databases",
      role: "Backend Developer",
      experienceLevel: "intermediate",
      focusQuestion: "How do idempotency keys prevent duplicate payment processing in distributed APIs?",
      env: fqEnv,
    });
    const fqGenQ1 = fqGenericSess.questions[0];
    assert(
      "Generic focusQuestion derives its own clean rubric with zero stale unrelated points",
      fqGenQ1.expectedPoints.some((p) => /idempotency/i.test(p)) &&
        fqGenQ1.keywords.includes("idempotency") &&
        fqGenQ1.context.toLowerCase().includes("idempotency")
    );

    // Phase 1.3: Question-first rubric resolution (avoid forcing conceptual DB Qs onto system_design rubric)
    const idxCat = resolveInterviewCategory({
      courseId: "system-design",
      role: "Backend Developer",
      question: fqQ1,
    });
    const archCat = resolveInterviewCategory({
      courseId: "system-design",
      role: "Backend Developer",
      question: {
        questionText: "Design a scalable URL shortener handling 10,000 QPS with high availability across multiple regions.",
        topic: "System Design Case Studies",
      },
    });
    assert(
      "Question-first rubric selects 'technical' for DB indexing inside system-design track",
      idxCat === "technical",
      `got=${idxCat}`
    );
    assert(
      "Question-first rubric still selects 'system_design' for actual architecture/design prompts",
      archCat === "system_design",
      `got=${archCat}`
    );

    // Phase 1.4: End-to-end session + submitAnswer + report category consistency
    const p14KV = createMemoryKV();
    const p14Env = { ENVIRONMENT: "test", PREPSPACES_DB: p14KV };
    const p14TechSess = await createSession({
      userId: "usr_p14_tech",
      ownerAuthUserId: "usr_p14_tech",
      isGuest: false,
      courseId: "system-design",
      moduleId: "databases",
      role: "Backend Developer",
      experienceLevel: "intermediate",
      difficulty: "medium",
      sprintMode: true,
      focusQuestion: "How does indexing improve database query performance?",
      env: p14Env,
    });
    await startSession(p14TechSess.id, p14Env);
    await advanceMockQuestionElapsed(p14TechSess.id, p14Env, 31000);
    const p14TechSub = await submitAnswer({
      sessionId: p14TechSess.id,
      questionId: p14TechSess.questions[0].id,
      transcript: "Database indexes use B-tree structures so lookups avoid full table scans, trading extra storage and slower INSERT, UPDATE, and DELETE writes.",
      inputMode: "typed",
      bypassGuestCap: true,
      env: p14Env,
    });
    const p14TechEnd = await endSession({ sessionId: p14TechSess.id, reason: "USER_ENDED", env: p14Env });
    assert(
      "End-to-end system-design session with indexing Q1 consistently uses 'technical' rubric across session, evaluation, and report",
      p14TechSess.interviewCategory === "technical" &&
        p14TechSub.evaluation.rubric_category === "technical" &&
        p14TechEnd.report.answer_evaluations[0].rubric_category === "technical",
      `sess=${p14TechSess.interviewCategory}, eval=${p14TechSub.evaluation.rubric_category}, rep=${p14TechEnd.report.answer_evaluations[0].rubric_category}`
    );

    const p14SdSess = await createSession({
      userId: "usr_p14_sd",
      ownerAuthUserId: "usr_p14_sd",
      isGuest: false,
      courseId: "system-design",
      moduleId: "all",
      role: "Backend Developer",
      experienceLevel: "intermediate",
      difficulty: "medium",
      sprintMode: true,
      focusQuestion: "Design a scalable URL shortener handling 10,000 QPS with high availability across multiple regions.",
      env: p14Env,
    });
    await startSession(p14SdSess.id, p14Env);
    await advanceMockQuestionElapsed(p14SdSess.id, p14Env, 31000);
    const p14SdSub = await submitAnswer({
      sessionId: p14SdSess.id,
      questionId: p14SdSess.questions[0].id,
      transcript: "Use consistent hashing across sharded key-value stores with read-through caching, unique ID generation, and multi-region replication for high availability and low latency.",
      inputMode: "typed",
      bypassGuestCap: true,
      env: p14Env,
    });
    const p14SdEnd = await endSession({ sessionId: p14SdSess.id, reason: "USER_ENDED", env: p14Env });
    assert(
      "End-to-end system-design session with architecture Q1 consistently uses 'system_design' rubric across session, evaluation, and report",
      p14SdSess.interviewCategory === "system_design" &&
        p14SdSub.evaluation.rubric_category === "system_design" &&
        p14SdEnd.report.answer_evaluations[0].rubric_category === "system_design",
      `sess=${p14SdSess.interviewCategory}, eval=${p14SdSub.evaluation.rubric_category}, rep=${p14SdEnd.report.answer_evaluations[0].rubric_category}`
    );

    const p14ExplicitSess = await createSession({
      userId: "usr_p14_exp",
      ownerAuthUserId: "usr_p14_exp",
      isGuest: false,
      courseId: "system-design",
      interviewCategory: "behavioral",
      role: "Backend Developer",
      focusQuestion: "How does indexing improve database query performance?",
      env: p14Env,
    });
    assert(
      "Explicit caller-supplied interviewCategory is preserved without override",
      p14ExplicitSess.interviewCategory === "behavioral" &&
        p14ExplicitSess.interviewCategoryExplicit === true
    );

    // Final Quality Gate: Question sanitization removes malformed trailing escaped/stray quotes
    const dirty1 = sanitizeProposedQuestionText('What is a B-tree index and how does it enable efficient lookups?\\"');
    const dirty2 = sanitizeProposedQuestionText('What happens to write performance on INSERT?\\\\"');
    const dirty3 = sanitizeProposedQuestionText('What is a B-tree index and how does it enable efficient lookups?"');
    const wrapped = sanitizeProposedQuestionText('"How does indexing affect write latency?"');
    const balanced = sanitizeProposedQuestionText('How does "selectivity" affect a user\'s query plan?');
    const normLegacy = normalizeLlmEvaluation({
      parsed: {
        evidence: ["Mentions B-tree lookup"],
        strengths: ["Core concept accurate"],
        missing_concepts: ["Write overhead"],
        reasoning: "Solid start but missing write overhead.",
        dimension_scores: { technical_accuracy: 2, problem_solving: 2, completeness_depth: 1, practical_application: 1, communication_clarity: 3 },
        answer_quality: "partially_correct",
        follow_up_question: 'What happens to database writes when you add indexes?\\"',
        adaptive_decision: {
          candidate_band: "partially_correct",
          action: "targeted_follow_up",
          target_competency: "Database Indexing",
          follow_up_allowed: true,
          next_question: { type: "follow_up", text: 'What happens to database writes when you add indexes?\\"' },
        },
      },
      question: fqQ1,
      transcript: "Indexes speed up reads by avoiding full table scans.",
      inputMode: "typed",
      category: "technical",
    });
    assert(
      "sanitizeProposedQuestionText removes malformed trailing escapes/quotes while preserving punctuation and balanced internal quotes",
      dirty1 === "What is a B-tree index and how does it enable efficient lookups?" &&
        dirty2 === "What happens to write performance on INSERT?" &&
        dirty3 === "What is a B-tree index and how does it enable efficient lookups?" &&
        wrapped === "How does indexing affect write latency?" &&
        balanced === 'How does "selectivity" affect a user\'s query plan?' &&
        normLegacy.follow_up_question === "What happens to database writes when you add indexes?" &&
        normLegacy.adaptive_decision.next_question.text === "What happens to database writes when you add indexes?",
      `d1=${dirty1} | d2=${dirty2} | d3=${dirty3} | w=${wrapped} | b=${balanced}`
    );

    // Final Quality Gate: Evidence-based classification consistency for factually accurate foundational answers
    const basicNorm = validateAndNormalizeAdaptivePayload({
      parsed: {
        evidence: ["Indexing makes database queries faster because the database can find records quickly without scanning the entire table."],
        strengths: [],
        missing_concepts: ["B-tree structure", "Write overhead"],
        knowledge_gaps: [],
        misconceptions: [],
        reasoning: "The answer acknowledges that indexing avoids full table scans but omits all required details about index structures and write overhead.",
        answer_quality: "weak",
        confidence: 0.85,
        adaptive_decision: {
          candidate_band: "weak",
          action: "foundation_probe",
          target_competency: "Database Indexing",
          follow_up_allowed: true,
          next_question: { type: "foundation_probe", text: "What happens to write performance when you add multiple indexes?" },
        },
      },
      question: fqQ1,
      score100: 21,
      rating04: 1,
      answerStatus: "evaluated",
    });
    const weakMisconNorm = normalizeAnswerQuality("weak", {
      answer_status: "evaluated",
      score_100: 21,
      rating_0_4: 1,
      strengths: ["Mentions B-tree"],
      misconceptions: ["Indexes have zero downside on INSERT or UPDATE"],
      reasoning: "The answer acknowledges B-tree lookups but claims zero write overhead.",
    });
    const incorrectNorm = normalizeAnswerQuality("incorrect", {
      answer_status: "evaluated",
      score_100: 5,
      rating_0_4: 0,
      misconceptions: ["Indexing compresses rows"],
      reasoning: "The answer contains a fundamental misconception about indexing.",
    });
    assert(
      "Evidence-based consistency promotes misconception-free foundational answer to partially_correct while keeping misconceptions weak/incorrect",
      basicNorm.answer_quality === "partially_correct" &&
        basicNorm.adaptive_decision.action === "targeted_follow_up" &&
        basicNorm.adaptive_decision.next_question.type === "follow_up" &&
        weakMisconNorm === "weak" &&
        incorrectNorm === "incorrect",
      `basic=${basicNorm.answer_quality}/${basicNorm.adaptive_decision.action}, weak=${weakMisconNorm}, incorrect=${incorrectNorm}`
    );

    // Final Quality Gate: Groq HTTP 400 json_validate_failed + failing Workers AI falls back cleanly with 1 Groq call
    let fallbackGroqCalls = 0;
    const fbEval = await evaluateAnswer({
      question: fqQ1,
      transcript: "I think indexing compresses all the rows inside a table so the CPU reads fewer bytes during a SELECT query.",
      inputMode: "typed",
      category: "technical",
      env: {
        ENVIRONMENT: "test",
        GROQ_API_KEY_1: "gsk_test_fake_key_1",
        PREPSPACES_DB: p14KV,
        AI: { run: async () => ({ response: "not valid json {{" }) },
      },
      fetchFn: async () => {
        fallbackGroqCalls++;
        return new Response(JSON.stringify({ error: { message: "json_validate_failed", code: "json_validate_failed" } }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      },
    });
    assert(
      "Groq HTTP 400 json_validate_failed falls back cleanly to rubric-fallback with 1 Groq call and preserves misconception detection",
      fallbackGroqCalls === 1 &&
        fbEval.evaluatedBy === "rubric-fallback" &&
        fbEval.score_100 <= 25 &&
        fbEval.misconceptions.some((m) => /compress/i.test(m)),
      `calls=${fallbackGroqCalls}, by=${fbEval.evaluatedBy}, score=${fbEval.score_100}, mis=${JSON.stringify(fbEval.misconceptions)}`
    );
  }

  console.log("\n==============================================");
  console.log(`TOTAL: ${total} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==============================================");
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error("Adaptive test suite threw error:", err);
  process.exit(1);
});
