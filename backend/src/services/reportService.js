/**
 * PrepSpaces Report Generation, Persistence & Answer Improvement Studio Service
 *
 * Architectural Guarantees:
 * - Backend computes all scores deterministically from saved question-level evaluations.
 * - One persistent report record per completed interview; opening/refreshing triggers ZERO LLM calls.
 * - Concurrent completion events guarded by coordinator report generation lock + idempotency.
 * - Graceful partial reports (`ready_partial` / `processing` / `ready` / `failed`):
 *   never discards interview evaluations if summary synthesis hits 429 or outage.
 * - Answer Improvement Studio rewrites and practice attempts are cached and stored separately,
 *   keeping original interview answers, evaluations, and overall scores immutable.
 */

import {
  ANSWER_STATUS,
  REPORT_VERSION,
  RUBRIC_VERSION,
  PROMPT_VERSION,
  isTechnicalFailureStatus,
  resolveInterviewCategory,
  getRubricConfig,
  computeInterviewAggregateScores,
} from "./scoringRubrics.js";
import {
  evaluateAnswer,
  aggregateQuestionWithFollowUps,
  generateReportSynthesis,
  buildDeterministicSynthesis,
  generateStudioRewrite,
} from "./aiEvaluationService.js";
import { buildCatalogImprovementPlan } from "./courseCatalogMapper.js";
import {
  getInterviewSessionRecord,
  saveInterviewSessionRecord,
  getInterviewReportRecord,
  saveInterviewReportRecord,
  getUserReportsIndex,
  upsertUserReportsIndex,
  resolveReportRetentionTtlSeconds,
  getStudioRecord,
  saveStudioRecord,
  getCachedStudioOperation,
  saveCachedStudioOperation,
  timingSafeEqual,
} from "./storageService.js";
import { getCoordinatorClient } from "./rateLimitAndKeyManager.js";
import { buildIntegritySummary } from "./integrityService.js";

// Isolate-level deduplication for concurrent completion calls
const inFlightReportPromises = new Map();

function hashText(str = "") {
  let h = 2166136261;
  const s = String(str).trim().toLowerCase();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/**
 * Resolves the canonical ownership key for indexing reports per candidate.
 */
export function resolveOwnerKey(sessionOrUser) {
  if (sessionOrUser?.ownerAuthUserId) return `auth:${sessionOrUser.ownerAuthUserId}`;
  if (sessionOrUser?.owner_user_id) return `auth:${sessionOrUser.owner_user_id}`;
  if (sessionOrUser?.isGuest === false && sessionOrUser?.userId) return `auth:${sessionOrUser.userId}`;
  if (sessionOrUser?.guestSessionId) return `guest:${sessionOrUser.guestSessionId}`;
  if (sessionOrUser?.guest_session_id) return `guest:${sessionOrUser.guest_session_id}`;
  if (sessionOrUser?.candidateId) return `cand:${sessionOrUser.candidateId}`;
  return null;
}

/**
 * Verifies requester ownership of an interview session or persisted report.
 * Returns { allowed: true } or { allowed: false, status: 401|403, message }.
 */
export function verifyCandidateOwnership(record, requester) {
  if (!record) {
    return { allowed: false, status: 404, message: "Interview or report not found." };
  }

  const ownerType = record.ownerType || record.owner_type || "anonymous";
  const ownerAuthId = record.ownerAuthUserId || record.owner_user_id || null;
  const ownerGuestId = record.guestSessionId || record.guest_session_id || null;

  if (ownerType === "authenticated" && ownerAuthId) {
    if (!requester || requester.isGuest || !requester.userId) {
      return {
        allowed: false,
        status: 401,
        message: "Authentication required to access this interview report.",
      };
    }
    if (requester.userId !== ownerAuthId) {
      return {
        allowed: false,
        status: 403,
        message: "Forbidden: you do not own this interview report.",
      };
    }
    return { allowed: true };
  }

  // Guest-owned session MUST be bound to a valid, non-expired cryptographic guest token hash
  if (ownerType === "guest" || record.ownerGuestTokenHash || ownerGuestId) {
    if (!record.ownerGuestTokenHash) {
      return {
        allowed: false,
        status: 403,
        message: "Forbidden: invalid guest session credential binding.",
      };
    }
    if (record.guestTokenExpiresAt && Date.now() > Number(record.guestTokenExpiresAt)) {
      return {
        allowed: false,
        status: 401,
        message: "Guest session credential expired. Please start a new session or sign in.",
      };
    }
    if (!requester?.guestTokenHash) {
      return {
        allowed: false,
        status: 401,
        message: "Guest session credential is required.",
      };
    }
    if (!timingSafeEqual(requester.guestTokenHash, record.ownerGuestTokenHash)) {
      return {
        allowed: false,
        status: 403,
        message: "Forbidden: guest session credential mismatch.",
      };
    }
    if (ownerGuestId && requester?.explicitGuestHeader && requester.explicitGuestHeader !== ownerGuestId) {
      return {
        allowed: false,
        status: 403,
        message: "Forbidden: guest session mismatch for this interview report.",
      };
    }
    return { allowed: true };
  }

  // Fail closed: deny access to legacy or unbound records with missing ownership
  return {
    allowed: false,
    status: 403,
    message: "Forbidden: interview session ownership could not be verified.",
  };
}

/**
 * Deterministically builds evidence-backed Skill Gap Analysis (Section 03)
 * without overclaiming from a single insufficient answer.
 */
export function buildConceptAnalysis(answerEvaluations = []) {
  const strongMap = new Map();
  const partialMap = new Map();
  const gapMap = new Map();
  const unverifiedMap = new Map();

  let evaluatedCount = 0;
  let failureCount = 0;

  for (const item of answerEvaluations) {
    const qNum = item.questionNumber || 1;
    const status = item.answer_status || ANSWER_STATUS.EVALUATED;
    const topic = item.topic || item.competency || `Topic Q${qNum}`;
    const evidenceSnippet = (item.evidence || [])[0] || (item.student_answer && item.student_answer !== "No answer provided." ? item.student_answer.slice(0, 140) : null);

    if (isTechnicalFailureStatus(status)) {
      failureCount++;
      unverifiedMap.set(topic, {
        concept: topic,
        reason: item.technical_failure_reason || "Technical failure prevented reliable capture or evaluation.",
        question_numbers: [qNum],
      });
      continue;
    }

    if (status === ANSWER_STATUS.UNANSWERED) {
      const missingList = (item.missing_concepts || []).length > 0 ? item.missing_concepts : [topic];
      for (const mc of missingList.slice(0, 2)) {
        const key = mc.toLowerCase();
        const existing = gapMap.get(key) || {
          concept: mc,
          category: "gap",
          severity: "high",
          evidence: `Question Q${qNum} was left unanswered.`,
          missing_detail: `No explanation was provided for ${mc} in Q${qNum}.`,
          recommended_topic: topic,
          question_numbers: [],
          competencies: new Set(),
        };
        if (!existing.question_numbers.includes(qNum)) existing.question_numbers.push(qNum);
        existing.competencies.add(topic);
        gapMap.set(key, existing);
      }
      continue;
    }

    evaluatedCount++;
    const score100 = item.score_100 ?? 0;
    const rating04 = item.rating_0_4 ?? 0;
    const tags = Array.isArray(item.concept_tags) && item.concept_tags.length > 0
      ? item.concept_tags
      : [{ tag: topic, status: rating04 >= 3 ? "strong" : rating04 >= 2 ? "partial" : "gap" }];

    // Primary topic categorization
    if (rating04 >= 3 || score100 >= 75) {
      const key = topic.toLowerCase();
      const entry = strongMap.get(key) || {
        concept: topic,
        evidence: evidenceSnippet || (item.strengths || [])[0] || `Accurate coverage in Q${qNum}.`,
        question_numbers: [],
        competencies: new Set(),
      };
      if (!entry.question_numbers.includes(qNum)) entry.question_numbers.push(qNum);
      for (const s of (item.strengths || []).slice(0, 2)) entry.competencies.add(s);
      strongMap.set(key, entry);
    } else if (rating04 === 2 || (score100 >= 45 && score100 < 75)) {
      const key = topic.toLowerCase();
      const entry = partialMap.get(key) || {
        concept: topic,
        evidence: evidenceSnippet || `Partial coverage observed in Q${qNum}.`,
        missing_detail: (item.missing_concepts || []).slice(0, 2).join("; ") || "Needs deeper mechanism and trade-off explanation.",
        question_numbers: [],
        competencies: new Set(),
      };
      if (!entry.question_numbers.includes(qNum)) entry.question_numbers.push(qNum);
      entry.competencies.add(topic);
      partialMap.set(key, entry);
    } else {
      const key = topic.toLowerCase();
      const entry = gapMap.get(key) || {
        concept: topic,
        category: "gap",
        severity: "high",
        evidence: evidenceSnippet || `Low conceptual coverage in Q${qNum} (${score100}/100).`,
        missing_detail: (item.missing_concepts || []).slice(0, 2).join("; ") || "Core fundamentals and reasoning were missing or inaccurate.",
        recommended_topic: topic,
        question_numbers: [],
        competencies: new Set(),
      };
      if (!entry.question_numbers.includes(qNum)) entry.question_numbers.push(qNum);
      entry.competencies.add(topic);
      gapMap.set(key, entry);
    }

    // Secondary concept tags from evaluation
    for (const tagObj of tags.slice(1, 4)) {
      const tName = String(tagObj.tag || "").trim();
      if (!tName) continue;
      const tKey = tName.toLowerCase();
      if (tagObj.status === "strong" && !strongMap.has(tKey) && !partialMap.has(tKey) && !gapMap.has(tKey)) {
        strongMap.set(tKey, {
          concept: tName,
          evidence: evidenceSnippet || `Demonstrated in Q${qNum}.`,
          question_numbers: [qNum],
          competencies: new Set([topic]),
        });
      } else if (tagObj.status === "partial" && !partialMap.has(tKey) && !strongMap.has(tKey)) {
        partialMap.set(tKey, {
          concept: tName,
          evidence: evidenceSnippet || `Partially addressed in Q${qNum}.`,
          missing_detail: (item.missing_concepts || [])[0] || "Expand practical depth.",
          question_numbers: [qNum],
          competencies: new Set([topic]),
        });
      } else if (tagObj.status === "gap" && !gapMap.has(tKey) && !strongMap.has(tKey)) {
        gapMap.set(tKey, {
          concept: tName,
          category: "gap",
          severity: "medium",
          evidence: `Missed or incomplete in Q${qNum}.`,
          missing_detail: `Not clearly explained in Q${qNum}.`,
          recommended_topic: topic,
          question_numbers: [qNum],
          competencies: new Set([topic]),
        });
      }
    }
  }

  const finalize = (map) =>
    Array.from(map.values()).map((item) => ({
      ...item,
      competencies: item.competencies instanceof Set ? Array.from(item.competencies) : item.competencies || [],
    }));

  // Guardrail against overclaiming on sparse evidence
  let insufficientEvidenceNotice = null;
  if (evaluatedCount === 0 && failureCount > 0) {
    insufficientEvidenceNotice =
      "No questions could be reliably evaluated due to technical capture/transcription interruptions. Practice in the Answer Improvement Studio to assess your true skill level.";
  } else if (evaluatedCount <= 1) {
    insufficientEvidenceNotice =
      "Limited evidence: only 1 evaluated response was available. Concept tags reflect that specific question and do not indicate a broad deficiency across the full track.";
  }

  return {
    strong_concepts: finalize(strongMap).slice(0, 8),
    partially_understood_concepts: finalize(partialMap).slice(0, 8),
    knowledge_gaps: finalize(gapMap).slice(0, 8),
    unverified_concepts: Array.from(unverifiedMap.values()),
    insufficient_evidence_notice: insufficientEvidenceNotice,
  };
}

/**
 * Merges session questions, submitted server answers, parent/follow-up links,
 * and any unsynced clientAnswers into normalized per-question evaluations.
 */
async function collectAndNormalizeEvaluations({ session, clientAnswers = [], env = null, fetchFn = null }) {
  const sessionQuestions = Array.isArray(session.questions) ? session.questions : [];
  const rawAnswers = Array.isArray(session.answers) ? [...session.answers] : [];

  // Recover any pendingDraft not yet finalized
  if (session.pendingDraft?.transcript) {
    const draftQId = session.pendingDraft.questionId;
    const alreadyExists = rawAnswers.some((a) => a.questionId === draftQId);
    if (!alreadyExists) {
      const qObj = sessionQuestions.find((q) => q.id === draftQId) || {};
      rawAnswers.push({
        questionId: draftQId,
        questionNumber: qObj.questionNumber,
        questionText: qObj.questionText || qObj.question,
        topic: qObj.topic,
        moduleId: qObj.moduleId,
        context: qObj.context,
        expectedPoints: qObj.expectedPoints,
        transcript: session.pendingDraft.transcript,
        inputMode: session.pendingDraft.inputMode || "voice",
        submittedAt: session.pendingDraft.savedAt || Date.now(),
      });
    }
  }

  // Merge clientAnswers without overwriting server-evaluated answers or duplicating follow-ups
  const existingIds = new Set(rawAnswers.map((a) => a.questionId).filter(Boolean));
  const existingNums = new Set(
    rawAnswers
      .filter((a) => !a.parentQuestionId)
      .map((a) => a.questionNumber)
      .filter((n) => typeof n === "number")
  );
  const existingFollowUpKeys = new Set(
    rawAnswers
      .filter((a) => a.parentQuestionId)
      .map((a) => `${a.parentQuestionId}::${a.followUpQuestionText || a.questionId || ""}`)
  );

  for (const ca of Array.isArray(clientAnswers) ? clientAnswers : []) {
    const caId = ca.questionId || ca.id;
    if (ca.parentQuestionId) {
      const fuKey = `${ca.parentQuestionId}::${ca.followUpQuestionText || caId || ""}`;
      if (!(caId && existingIds.has(caId)) && !existingFollowUpKeys.has(fuKey)) {
        rawAnswers.push(ca);
        if (caId) existingIds.add(caId);
        existingFollowUpKeys.add(fuKey);
      }
      continue;
    }
    const hasId = caId && existingIds.has(caId);
    const hasNum = typeof ca.questionNumber === "number" && existingNums.has(ca.questionNumber);
    if (!hasId && !hasNum) {
      rawAnswers.push(ca);
      if (caId) existingIds.add(caId);
      if (typeof ca.questionNumber === "number") existingNums.add(ca.questionNumber);
    }
  }

  // Separate parent/slotted questions from legacy unslotted follow-up answers
  const parentAnswers = [];
  const followUpsByParent = new Map();

  for (const ans of rawAnswers) {
    if (ans.parentQuestionId && !ans.isSlottedFollowUp) {
      const list = followUpsByParent.get(ans.parentQuestionId) || [];
      list.push(ans);
      followUpsByParent.set(ans.parentQuestionId, list);
    } else {
      parentAnswers.push(ans);
    }
  }

  parentAnswers.sort((a, b) => (a.questionNumber || 999) - (b.questionNumber || 999));

  // Cap to session.maxQuestions if exceeded
  const cappedParents =
    session.maxQuestions && parentAnswers.length > session.maxQuestions
      ? parentAnswers.slice(0, session.maxQuestions)
      : parentAnswers;

  const category = resolveInterviewCategory({
    category: session.interviewCategoryExplicit ? session.interviewCategory : null,
    role: session.role,
    courseId: session.courseId,
    question: sessionQuestions[0] || parentAnswers[0] || null,
  });

  const normalizedEvaluations = [];

  for (let idx = 0; idx < cappedParents.length; idx++) {
    const a = cappedParents[idx];
    const qId = a.questionId || a.id || `q_${idx + 1}`;
    const qMeta = sessionQuestions.find((sq) => sq.id === qId) || {};
    const qObj = {
      ...qMeta,
      ...a,
      id: qId,
      questionNumber: a.questionNumber || qMeta.questionNumber || idx + 1,
      questionText: a.questionText || a.question || qMeta.questionText || qMeta.question || `Question ${idx + 1}`,
      topic: a.topic || qMeta.topic || a.competency || qMeta.moduleTitle || session.courseTitle,
      moduleId: a.moduleId || qMeta.moduleId || session.moduleId,
      moduleTitle: a.moduleTitle || qMeta.moduleTitle || session.role,
      expectedPoints: a.expectedPoints || a.expected_points || qMeta.expectedPoints || qMeta.expected_points || [],
      keywords: a.keywords || qMeta.keywords || [],
      context: a.context || qMeta.context || "",
      courseId: session.courseId,
      courseTitle: session.courseTitle,
    };

    const transcriptText = (a.candidateTranscript || a.transcript || a.student_answer || "").trim();
    const words = transcriptText && transcriptText !== "No answer provided." ? transcriptText.split(/\s+/).filter(Boolean) : [];
    const ansStatus = a.answerStatus || a.answer_status || null;

    // Evaluate only if missing structured evaluation (e.g. client draft that arrived on /end)
    let evalData = null;
    const hasServerStructuredEval =
      a.score_100 !== undefined &&
      a.rating_0_4 !== undefined &&
      a.reference_answer &&
      a.evaluatedBy !== "dynamic-rubric";

    const qCategory = session.interviewCategoryExplicit
      ? category
      : (a.rubric_category ||
          resolveInterviewCategory({
            role: session.role,
            courseId: session.courseId,
            question: qObj,
          }));
    if (hasServerStructuredEval) {
      evalData = a;
    } else if (ansStatus === ANSWER_STATUS.TIMED_OUT && words.length < 3) {
      evalData = await evaluateAnswer({
        question: qObj,
        transcript: transcriptText,
        inputMode: a.inputMode || "voice",
        env: null,
        category: qCategory,
        role: session.role,
        courseId: session.courseId,
        answerStatus: ANSWER_STATUS.TIMED_OUT,
      });
    } else if (
      a.evaluatedBy &&
      (a.evaluatedBy.startsWith("groq") ||
        a.evaluatedBy === "cloudflare-workers-ai" ||
        a.evaluatedBy === "skipped-filter" ||
        a.evaluatedBy === "timer-expired-filter" ||
        a.evaluatedBy === "question-echo-guard" ||
        isTechnicalFailureStatus(a.answer_status))
    ) {
      // Upgrade legacy fields cleanly without extra LLM call if already server-evaluated
      evalData =
        a.score_100 !== undefined
          ? a
          : await evaluateAnswer({
              question: qObj,
              transcript: transcriptText,
              inputMode: a.inputMode || "voice",
              env: null, // deterministic normalize if already had server rating
              category: qCategory,
              role: session.role,
              courseId: session.courseId,
              answerStatus: ansStatus,
              technicalFailureReason: a.technicalFailureReason || a.technical_failure_reason,
            });
    } else if (ansStatus && isTechnicalFailureStatus(ansStatus)) {
      evalData = await evaluateAnswer({
        question: qObj,
        transcript: transcriptText,
        inputMode: a.inputMode || "voice",
        env,
        category: qCategory,
        role: session.role,
        courseId: session.courseId,
        answerStatus: ansStatus,
        technicalFailureReason: a.technicalFailureReason || a.technical_failure_reason,
      });
    } else if (words.length < 3) {
      evalData = await evaluateAnswer({
        question: qObj,
        transcript: "",
        inputMode: a.inputMode || "voice",
        env,
        category: qCategory,
        role: session.role,
        courseId: session.courseId,
      });
    } else {
      // Un-evaluated client draft (>= 3 words) -> run evaluateAnswer once
      evalData = await evaluateAnswer({
        question: qObj,
        transcript: transcriptText,
        inputMode: a.inputMode || "voice",
        env,
        sessionId: session.id,
        slotId: session.slotId || null,
        assignedKeyIndex: session.assignedKeyIndex || null,
        engine: session.engine || "groq_legacy",
        fetchFn,
        category: qCategory,
        role: session.role,
        courseId: session.courseId,
      });
    }

    let finalQuestionEval = {
      questionId: qId,
      questionNumber: qObj.questionNumber,
      topic: qObj.topic,
      moduleId: qObj.moduleId,
      moduleTitle: qObj.moduleTitle,
      difficulty: qObj.difficulty || "medium",
      question: qObj.questionText,
      questionText: qObj.questionText,
      student_answer: transcriptText || "No answer provided.",
      candidateTranscript: transcriptText || "No answer provided.",
      expected_answer: evalData.reference_answer || a.expected_answer || a.expectedAnswer || "",
      reference_answer: evalData.reference_answer || a.expected_answer || a.expectedAnswer || "",
      why_reference_is_stronger: evalData.why_reference_is_stronger || "",
      input_mode: a.inputMode || "voice",
      duration_ms: a.durationMs || 45000,
      submitted_at: a.submittedAt || Date.now(),
      ...evalData,
      isFollowUp: Boolean(a.isFollowUp || qObj.isFollowUp),
      isSlottedFollowUp: Boolean(a.isSlottedFollowUp || qObj.isSlottedFollowUp),
      parentQuestionId: a.parentQuestionId || qObj.parentQuestionId || null,
      parentQuestionNumber: a.parentQuestionNumber || qObj.parentQuestionNumber || null,
      questionExpiresAt: qObj.questionExpiresAt || a.questionExpiresAt || null,
      expectedPoints: qObj.expectedPoints,
      keywords: qObj.keywords,
      context: qObj.context,
    };

    // Fold any follow-ups belonging to this parent question
    const childFollowUps = followUpsByParent.get(qId) || [];
    if (childFollowUps.length > 0) {
      const evaluatedFollowUps = [];
      for (const fu of childFollowUps) {
        const fuTranscript = (fu.candidateTranscript || fu.transcript || "").trim();
        const fuEval = fu.rating_0_4 !== undefined
          ? fu
          : await evaluateAnswer({
              question: {
                ...qObj,
                questionText: fu.followUpQuestionText || qObj.followUp || `Follow-up on ${qObj.topic}`,
              },
              transcript: fuTranscript,
              inputMode: fu.inputMode || "voice",
              env,
              sessionId: session.id,
              slotId: session.slotId || null,
              assignedKeyIndex: session.assignedKeyIndex || null,
              engine: session.engine || "groq_legacy",
              fetchFn,
              category: qCategory,
              role: session.role,
              courseId: session.courseId,
              answerStatus: fu.answerStatus || fu.answer_status,
            });
        evaluatedFollowUps.push({
          questionText: fu.followUpQuestionText || qObj.followUp || `Follow-up on ${qObj.topic}`,
          transcript: fuTranscript || "No answer provided.",
          inputMode: fu.inputMode || "voice",
          submittedAt: fu.submittedAt || Date.now(),
          evaluation: fuEval,
        });
      }
      finalQuestionEval = aggregateQuestionWithFollowUps(finalQuestionEval, evaluatedFollowUps);
    }

    normalizedEvaluations.push(finalQuestionEval);
  }

  return { category, normalizedEvaluations };
}

/**
 * Generates (or returns idempotently) the complete persisted Interview Report.
 */
export async function finalizeAndGenerateReport({
  session,
  clientAnswers = [],
  forceUpdate = false,
  env = null,
  fetchFn = null,
}) {
  if (!session?.id) throw new Error("Session is required to generate report.");

  const interviewId = session.id;

  // 1. Idempotency: if already persisted & ready for this report version (and no new answers arrived), return immediately (0 LLM calls!)
  const existingReport = await getInterviewReportRecord(interviewId, env);
  const existingEvalIds = new Set((existingReport?.answer_evaluations || []).map((ae) => ae.questionId));
  const sessionHasMissingEvals = (session.answers || []).some(
    (sa) => sa?.questionId && !existingEvalIds.has(sa.questionId)
  );
  const hasNewClientAnswers =
    forceUpdate ||
    sessionHasMissingEvals ||
    (Array.isArray(clientAnswers) &&
      clientAnswers.some(
        (ca) =>
          ca &&
          !existingEvalIds.has(ca.questionId || ca.id)
      ));

  if (
    existingReport &&
    existingReport.report_status === "ready" &&
    existingReport.report_version === REPORT_VERSION &&
    !hasNewClientAnswers
  ) {
    const safeExisting = { ...existingReport, persisted: true };
    delete safeExisting.ownerGuestTokenHash;
    return { report: safeExisting, idempotentHit: true, persisted: true, persistenceError: null };
  }

  // 2. Isolate-level concurrent deduplication
  if (inFlightReportPromises.has(interviewId)) {
    return await inFlightReportPromises.get(interviewId);
  }

  const runPromise = (async () => {
    const coordinator = getCoordinatorClient(env);
    let lockAcquired = false;

    try {
      const lockRes = await coordinator
        .acquireReportGenerationLock({ interviewId, lockOwner: env?.WORKER_ISOLATE || "worker" })
        .catch(() => ({ acquired: true }));
      lockAcquired = Boolean(lockRes?.acquired);

      if (!lockAcquired) {
        // Another worker is currently synthesizing this report; return latest persisted snapshot
        const current = await getInterviewReportRecord(interviewId, env);
        if (current) {
          return { report: current, idempotentHit: true, concurrentWait: true };
        }
      }

      // Re-check persisted ready report inside lock
      const recheck = await getInterviewReportRecord(interviewId, env);
      if (recheck && recheck.report_status === "ready" && !hasNewClientAnswers) {
        return { report: recheck, idempotentHit: true };
      }

      // Step 2: Collect & normalize all per-question evaluations (including follow-ups)
      const { category, normalizedEvaluations } = await collectAndNormalizeEvaluations({
        session,
        clientAnswers,
        env,
        fetchFn,
      });

      const rubricConfig = getRubricConfig(category);

      // Step 3: Deterministic Backend Calculations
      const aggregateScores = computeInterviewAggregateScores(normalizedEvaluations, rubricConfig);
      const conceptAnalysis = buildConceptAnalysis(normalizedEvaluations);
      const improvementPlan = buildCatalogImprovementPlan({
        courseId: session.courseId,
        moduleId: session.moduleId,
        answerEvaluations: normalizedEvaluations,
        conceptAnalysis,
      });

      const nowIso = new Date().toISOString();
      const startedAtMs = session.startedAt || session.createdAt || Date.now();
      const completedAtMs = session.completedAt || Date.now();
      const actualDurationSec = Math.max(
        1,
        Math.min(
          session.durationSeconds || 180,
          Math.round((completedAtMs - startedAtMs) / 1000) || session.durationSeconds || 180
        )
      );

      // Compute token usage accumulated during per-answer evaluation
      const evalInputTokens = normalizedEvaluations.reduce((s, q) => s + (q.token_usage?.input_tokens || 0), 0);
      const evalOutputTokens = normalizedEvaluations.reduce((s, q) => s + (q.token_usage?.output_tokens || 0), 0);
      const evalModels = Array.from(new Set(normalizedEvaluations.map((q) => q.model_used || q.evaluatedBy).filter(Boolean)));

      // Persist baseline partial report IMMEDIATELY BEFORE synthesis call so evaluations can never be lost
      const fallbackSynth = buildDeterministicSynthesis({
        session,
        answerEvaluations: normalizedEvaluations,
        aggregateScores,
        conceptAnalysis,
        improvementPlan,
      });

      const baseReport = {
        report_id: existingReport?.report_id || `rpt_${interviewId}`,
        interview_id: interviewId,
        candidate_id: session.candidateId,
        candidate_name: session.candidateName || "Candidate",
        owner_type: session.ownerType || (String(session.candidateId || "").startsWith("usr_") ? "authenticated" : "anonymous"),
        owner_user_id: session.ownerAuthUserId || (String(session.candidateId || "").startsWith("usr_") ? session.candidateId : null),
        guest_session_id: session.guestSessionId || null,
        // Critical security binding for guest report retrieval via verifyCandidateOwnership()
        ownerGuestTokenHash: session.ownerGuestTokenHash || existingReport?.ownerGuestTokenHash || null,
        guestTokenExpiresAt: session.guestTokenExpiresAt || existingReport?.guestTokenExpiresAt || null,
        report_version: REPORT_VERSION,
        rubric_version: RUBRIC_VERSION,
        prompt_version: PROMPT_VERSION,
        engine: session.engine || "groq_legacy",
        interview_category: category,
        rubric_snapshot: rubricConfig,
        course_id: session.courseId,
        course_title: session.courseTitle || "AI Engineering & Generative AI",
        module_id: session.moduleId || "all",
        module_name: session.role || session.courseTitle || "Mock Interview",
        interview_date: new Date(completedAtMs).toISOString(),
        duration_seconds: actualDurationSec,

        // Section 01
        ...aggregateScores,
        planned_questions_count: session.levelTotalQuestions || session.maxQuestions || normalizedEvaluations.length,
        experience_level: session.experienceLevel || "intermediate",
        completion_status:
          normalizedEvaluations.length >= (session.levelTotalQuestions || session.maxQuestions || normalizedEvaluations.length)
            ? "completed"
            : session.sprintMilestoneReached || (!session.extended && session.sprintMode && normalizedEvaluations.length === 3)
            ? "sprint_completed"
            : "ended_early",
        performance_summary: fallbackSynth.performance_summary,
        strengths: fallbackSynth.key_strengths,
        improvement_areas: fallbackSynth.key_weaknesses,

        // Section 02
        answer_evaluations: normalizedEvaluations,
        questions: normalizedEvaluations,
        answers: normalizedEvaluations,
        questionBreakdown: normalizedEvaluations,

        // Section 03
        concept_analysis: conceptAnalysis,

        // Section 05
        improvement_plan: improvementPlan,

        // Session Integrity Summary & Phase 3 Aggregation (strongly consistent from DO with KV fallback)
        integrity_summary: await (async () => {
          const doInt = await coordinator.getIntegrityStateAtomic(interviewId).catch(() => null);
          const violations =
            Array.isArray(doInt?.violations) && doInt.violations.length >= (session.violations?.length || 0)
              ? doInt.violations
              : (session.violations || []);
          const counters = doInt?.counters || session.integrityCounters || null;
          const consent = doInt?.consent || session.integrityConsent || null;
          const policy = doInt?.proctoringPolicy || session.proctoringPolicy || null;
          return buildIntegritySummary(violations, consent, counters, policy);
        })(),

        // Persistence & Lifecycle Metadata
        report_status: "processing",
        status_detail: {
          message: "Evaluations saved. Generating personalized synthesis...",
          partial_ready: true,
          next_retry_at: null,
        },
        model_used: {
          evaluation_models: evalModels,
          synthesis_provider: null,
          synthesis_model: null,
        },
        token_usage: {
          evaluation_input_tokens: evalInputTokens,
          evaluation_output_tokens: evalOutputTokens,
          synthesis_input_tokens: 0,
          synthesis_output_tokens: 0,
          total_tokens: evalInputTokens + evalOutputTokens,
        },
        retry_count: existingReport?.retry_count || 0,
        last_error: null,
        created_at: existingReport?.created_at || nowIso,
        updated_at: nowIso,
      };

      // Step 4: ONE compact synthesis call (kept in memory/response, never written to KV)
      const synthResult = await generateReportSynthesis({
        session,
        answerEvaluations: normalizedEvaluations,
        aggregateScores,
        conceptAnalysis,
        improvementPlan,
        engine: session.engine || "groq_legacy",
        env,
        fetchFn,
      });

      const synth = synthResult.synthesis || fallbackSynth;
      const mergedModules = (improvementPlan.recommended_modules || []).map((mod) => ({
        ...mod,
        rationale: synth.module_rationales?.[mod.moduleId] || mod.rationale,
      }));

      const hasProvisionalAnswers =
        (Array.isArray(session.answers) && session.answers.some((a) => a?.provisional === true)) ||
        normalizedEvaluations.some(
          (q) => q?.model_used === "provisional-deterministic-rubric" || q?.evaluatedBy === "rubric-provisional"
        );
      const isPartial = synthResult.status === "partial_fallback" || hasProvisionalAnswers;
      const finalStatus = isPartial ? "ready_partial" : "ready";
      const nextRetryAt = isPartial
        ? new Date(Date.now() + ((synthResult.errorInfo?.retryAfterSeconds || 60) * 1000)).toISOString()
        : null;

      const synthIn = synthResult.tokenUsage?.input_tokens || 0;
      const synthOut = synthResult.tokenUsage?.output_tokens || 0;

      const finalReport = {
        ...baseReport,
        performance_summary: synth.performance_summary || fallbackSynth.performance_summary,
        strengths: synth.key_strengths || fallbackSynth.key_strengths,
        improvement_areas: synth.key_weaknesses || fallbackSynth.key_weaknesses,
        concept_analysis: {
          ...conceptAnalysis,
          synthesis_notes: synth.concept_synthesis_notes || conceptAnalysis.insufficient_evidence_notice || null,
        },
        improvement_plan: {
          ...improvementPlan,
          recommended_modules: mergedModules,
        },
        report_status: finalStatus,
        status_detail: isPartial
          ? {
              message: "All scores and question evaluations are ready. AI executive synthesis is temporarily deferred due to provider capacity and can be retried after cooldown.",
              partial_ready: true,
              next_retry_at: nextRetryAt,
              retry_after_seconds: synthResult.errorInfo?.retryAfterSeconds || 60,
            }
          : {
              message: "Complete report ready.",
              partial_ready: false,
              next_retry_at: null,
            },
        model_used: {
          evaluation_models: evalModels,
          synthesis_provider: synthResult.provider,
          synthesis_model: synthResult.modelUsed,
        },
        token_usage: {
          evaluation_input_tokens: evalInputTokens,
          evaluation_output_tokens: evalOutputTokens,
          synthesis_input_tokens: synthIn,
          synthesis_output_tokens: synthOut,
          total_tokens: evalInputTokens + evalOutputTokens + synthIn + synthOut,
        },
        last_error: synthResult.errorInfo?.message || null,
        updated_at: new Date().toISOString(),
      };

      // Persist final evaluated report to KV exactly once with bounded TTL (14d default, 30d max).
      // Never swallow KV errors silently — surface persisted=false and persistenceError cleanly.
      const ttlSeconds = resolveReportRetentionTtlSeconds(env);
      const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();
      const reportToPersist = {
        ...finalReport,
        expires_at: expiresAt,
        retention_ttl_seconds: ttlSeconds,
      };

      let persistedReport = reportToPersist;
      let persisted = false;
      let persistenceError = null;
      try {
        persistedReport = await saveInterviewReportRecord(reportToPersist, env, { ttlSeconds });
        persisted = true;

        const ownerKey =
          persistedReport.owner_type === "authenticated" && persistedReport.owner_user_id
            ? `auth:${persistedReport.owner_user_id}`
            : persistedReport.owner_type === "guest" && persistedReport.guest_session_id
            ? `guest:${persistedReport.guest_session_id}`
            : null;
        if (ownerKey) {
          await upsertUserReportsIndex(
            ownerKey,
            {
              report_id: persistedReport.report_id,
              interview_id: persistedReport.interview_id,
              course_id: persistedReport.course_id,
              course_title: persistedReport.course_title,
              module_name: persistedReport.module_name,
              overall_score: persistedReport.overall_score,
              overall_rating_0_4: persistedReport.overall_rating_0_4,
              grade: persistedReport.grade,
              report_status: persistedReport.report_status,
              evaluated_questions_count:
                persistedReport.evaluated_questions_count ??
                (Array.isArray(persistedReport.answer_evaluations) ? persistedReport.answer_evaluations.length : 0),
              interview_date: persistedReport.interview_date,
              expires_at: persistedReport.expires_at,
            },
            env,
            { ttlSeconds }
          );
        }
      } catch (persistErr) {
        persistenceError = persistErr?.message || "Failed to persist interview report to KV.";
        console.error(`[ReportService] KV persistence failed for '${interviewId}':`, persistErr);
      }

      const publicReport = {
        ...persistedReport,
        persisted,
        ...(persistenceError ? { persistence_error: persistenceError } : {}),
      };
      // Never expose internal token hash in API responses
      delete publicReport.ownerGuestTokenHash;

      return { report: publicReport, idempotentHit: false, persisted, persistenceError };
    } finally {
      if (lockAcquired) {
        await coordinator.releaseReportGenerationLock({ interviewId }).catch(() => {});
      }
      inFlightReportPromises.delete(interviewId);
    }
  })();

  inFlightReportPromises.set(interviewId, runPromise);
  return await runPromise;
}

function normalizeLegacyReportOnRead(report) {
  if (!report || typeof report !== "object") return report;
  const rawQuestions = Array.isArray(report.answer_evaluations)
    ? report.answer_evaluations
    : Array.isArray(report.questions)
    ? report.questions
    : [];

  const normalizedQs = rawQuestions.map((q) => {
    const cleanQ = { ...q };
    delete cleanQ.rating;
    delete cleanQ.rating10;
    delete cleanQ.score;
    delete cleanQ.overallScore;
    if (cleanQ.excluded_from_score || isTechnicalFailureStatus(cleanQ.answer_status)) {
      return { ...cleanQ, score_100: null, rating_0_4: null, excluded_from_score: true };
    }
    if (cleanQ.score_100 !== undefined && cleanQ.rating_0_4 !== undefined) return cleanQ;
    const leg = Number(q.rating ?? q.score ?? q.overallScore ?? 0);
    const s100 = cleanQ.score_100 !== undefined ? Number(cleanQ.score_100) : Math.max(0, Math.min(100, Math.round((leg / 10) * 100)));
    const r04 = cleanQ.rating_0_4 !== undefined ? Number(cleanQ.rating_0_4) : Math.max(0, Math.min(4, Math.round(s100 / 25)));
    return { ...cleanQ, score_100: s100, rating_0_4: r04 };
  });

  let overallScore = report.overall_score;
  if (overallScore === undefined || overallScore === null) {
    if (report.overallScore !== undefined && report.overallScore !== null) {
      overallScore = Number(report.overallScore);
    } else if (report.overall_rating !== undefined && report.overall_rating !== null) {
      overallScore = Math.round((Number(report.overall_rating) / 10) * 100);
    } else {
      overallScore = 0;
    }
  }
  const overallRating04 =
    report.overall_rating_0_4 !== undefined && report.overall_rating_0_4 !== null
      ? Number(report.overall_rating_0_4)
      : Number(((overallScore / 100) * 4).toFixed(2));

  const cleanReport = { ...report };
  delete cleanReport.overall_rating;
  delete cleanReport.overallScore;
  delete cleanReport.ownerGuestTokenHash;

  return {
    ...cleanReport,
    overall_score: overallScore,
    overall_rating_0_4: overallRating04,
    answer_evaluations: normalizedQs,
    questions: normalizedQs,
  };
}

/**
 * Fetches an existing persisted report + studio history WITHOUT triggering any LLM calls.
 */
export async function getPersistedInterviewReport({ interviewId, requester = null, env = null }) {
  const report = await getInterviewReportRecord(interviewId, env);
  if (!report) {
    // Check if session exists and has an embedded report or completed state
    const session = await getInterviewSessionRecord(interviewId, env);
    if (!session) {
      return { status: 404, error: "Not Found", message: "Interview report not found." };
    }
    const ownCheck = verifyCandidateOwnership(session, requester);
    if (!ownCheck.allowed) {
      return { status: ownCheck.status, error: "Forbidden", message: ownCheck.message };
    }
    if (session.report?.report_id) {
      const studio = await getStudioRecord(interviewId, env);
      return { status: 200, report: normalizeLegacyReportOnRead(session.report), studio };
    }
    return { status: 404, error: "Not Found", message: "Report has not been generated for this interview yet." };
  }

  const ownCheck = verifyCandidateOwnership(report, requester);
  if (!ownCheck.allowed) {
    return { status: ownCheck.status, error: "Forbidden", message: ownCheck.message };
  }

  const studio = await getStudioRecord(interviewId, env);
  const normalized = normalizeLegacyReportOnRead(report);
  if (!normalized?.integrity_summary) {
    const session = await getInterviewSessionRecord(interviewId, env).catch(() => null);
    if (session) {
      normalized.integrity_summary = buildIntegritySummary(
        session.violations || [],
        session.integrityConsent || null,
        session.integrityCounters || null,
        session.proctoringPolicy || null
      );
    }
  }
  return { status: 200, report: normalized, studio };
}

/**
 * Lists persisted reports owned by the authenticated user or guest.
 */
export async function listCandidateReports({ requester = null, env = null }) {
  if (!requester) return [];
  const keys = [];
  if (!requester.isGuest && requester.userId) {
    keys.push(`auth:${requester.userId}`, `cand:${requester.userId}`);
  } else if (requester.userId) {
    keys.push(`guest:${requester.userId}`, `cand:${requester.userId}`);
  }
  const merged = [];
  const seen = new Set();
  for (const k of keys) {
    const list = await getUserReportsIndex(k, env);
    for (const item of list) {
      if (!seen.has(item.interview_id)) {
        seen.add(item.interview_id);
        merged.push(item);
      }
    }
  }
  merged.sort((a, b) => new Date(b.interview_date).getTime() - new Date(a.interview_date).getTime());
  return merged;
}

/**
 * Resolves a report from historical KV storage or, for non-persisted session-only reports,
 * verifies ownership against the session record and uses the provided snapshot or session answers.
 */
async function resolveReportForOperation({
  interviewId,
  requester = null,
  requireSnapshot = false,
  env = null,
  fetchFn = null,
}) {
  const persistedReport = await getInterviewReportRecord(interviewId, env);
  if (persistedReport) {
    const ownCheck = verifyCandidateOwnership(persistedReport, requester);
    if (!ownCheck.allowed) {
      return { errorRes: { status: ownCheck.status, error: "Forbidden", message: ownCheck.message } };
    }
    return { report: persistedReport, isPersistedHistorical: true };
  }

  const session = await getInterviewSessionRecord(interviewId, env);
  if (!session) {
    return { errorRes: { status: 404, error: "Not Found", message: "Report not found." } };
  }
  const ownCheck = verifyCandidateOwnership(session, requester);
  if (!ownCheck.allowed) {
    return { errorRes: { status: ownCheck.status, error: "Forbidden", message: ownCheck.message } };
  }

  // Never trust arbitrary client-supplied reportSnapshot payloads (F-12); reconstruct from authoritative KV session data.
  if (session.report && typeof session.report === "object") {
    return { report: session.report, isPersistedHistorical: false };
  }
  if (requireSnapshot && (!Array.isArray(session.answers) || session.answers.length === 0)) {
    return { errorRes: { status: 404, error: "Not Found", message: "Authoritative interview report data not found." } };
  }

  const { category, normalizedEvaluations } = await collectAndNormalizeEvaluations({
    session,
    env,
    fetchFn,
  });
  const rubricConfig = getRubricConfig(category);
  const aggregateScores = computeInterviewAggregateScores(normalizedEvaluations, rubricConfig);
  const conceptAnalysis = buildConceptAnalysis(normalizedEvaluations);
  const improvementPlan = buildCatalogImprovementPlan({
    courseId: session.courseId,
    moduleId: session.moduleId,
    answerEvaluations: normalizedEvaluations,
    conceptAnalysis,
  });
  return {
    report: {
      interview_id: interviewId,
      rubric_version: RUBRIC_VERSION,
      engine: session.engine || "groq_legacy",
      interview_category: category,
      course_id: session.courseId,
      course_title: session.courseTitle || "AI Engineering & Generative AI",
      module_name: session.role || session.courseTitle || "Mock Interview",
      answer_evaluations: normalizedEvaluations,
      ...aggregateScores,
      concept_analysis: conceptAnalysis,
      improvement_plan: improvementPlan,
      report_status: session.reportStatus || (session.status === "COMPLETED" ? "ready" : "processing"),
      status_detail: session.reportRetryMeta?.status_detail || null,
      retry_count: session.reportRetryMeta?.retry_count || 0,
    },
    isPersistedHistorical: false,
  };
}

/**
 * Safely retries ONLY the synthesis step for a `ready_partial` or `failed` report,
 * respecting cooldown windows and concurrency locks without modifying immutable evaluations or scores.
 */
export async function retryPartialReportSynthesis({
  interviewId,
  requester = null,
  reportSnapshot = null,
  env = null,
  fetchFn = null,
}) {
  const resolved = await resolveReportForOperation({
    interviewId,
    requester,
    reportSnapshot,
    requireSnapshot: true,
    env,
    fetchFn,
  });
  if (resolved.errorRes) return resolved.errorRes;
  const report = resolved.report;

  if (report.report_status === "ready") {
    return { status: 200, report, alreadyReady: true };
  }

  const nextRetry = report.status_detail?.next_retry_at ? new Date(report.status_detail.next_retry_at).getTime() : 0;
  if (nextRetry && Date.now() < nextRetry) {
    const waitSec = Math.ceil((nextRetry - Date.now()) / 1000);
    return {
      status: 202,
      report,
      deferred: true,
      retryAfterSeconds: waitSec,
      message: `Provider cooldown active. Synthesis retry eligible in ${waitSec}s.`,
    };
  }

  const coordinator = getCoordinatorClient(env);
  const lock = await coordinator.acquireReportGenerationLock({ interviewId }).catch(() => ({ acquired: true }));
  if (!lock.acquired) {
    return { status: 202, report, concurrentWait: true };
  }

  try {
    const synthResult = await generateReportSynthesis({
      session: {
        id: interviewId,
        engine: report.engine || "groq_legacy",
        courseTitle: report.course_title,
        role: report.module_name,
      },
      answerEvaluations: report.answer_evaluations || [],
      aggregateScores: {
        overall_score: report.overall_score,
        evaluated_questions_count: report.evaluated_questions_count,
        unanswered_questions_count: report.unanswered_questions_count,
        technical_failure_count: report.technical_failure_count,
        skill_scores: report.skill_scores,
      },
      conceptAnalysis: report.concept_analysis || {},
      improvementPlan: report.improvement_plan || {},
      engine: report.engine || "groq_legacy",
      env,
      fetchFn,
    });

    const isPartial = synthResult.status === "partial_fallback";
    const retryCount = (report.retry_count || 0) + 1;
    const nextRetryAt = isPartial
      ? new Date(Date.now() + ((synthResult.errorInfo?.retryAfterSeconds || 60) * 1000)).toISOString()
      : null;

    const synth = synthResult.synthesis;
    const updatedReport = {
      ...report,
      performance_summary: synth.performance_summary || report.performance_summary,
      strengths: synth.key_strengths || report.strengths,
      improvement_areas: synth.key_weaknesses || report.improvement_areas,
      improvement_plan: {
        ...(report.improvement_plan || {}),
        recommended_modules: (report.improvement_plan?.recommended_modules || []).map((m) => ({
          ...m,
          rationale: synth.module_rationales?.[m.moduleId] || m.rationale,
        })),
      },
      report_status: isPartial ? (retryCount >= 4 ? "failed" : "ready_partial") : "ready",
      status_detail: isPartial
        ? {
            message: "Synthesis retry deferred due to provider availability. Question scores remain intact.",
            partial_ready: true,
            next_retry_at: nextRetryAt,
            retry_after_seconds: synthResult.errorInfo?.retryAfterSeconds || 60,
          }
        : {
            message: "Complete report ready.",
            partial_ready: false,
            next_retry_at: null,
          },
      model_used: {
        ...(report.model_used || {}),
        synthesis_provider: synthResult.provider,
        synthesis_model: synthResult.modelUsed,
      },
      token_usage: {
        ...(report.token_usage || {}),
        synthesis_input_tokens: (report.token_usage?.synthesis_input_tokens || 0) + (synthResult.tokenUsage?.input_tokens || 0),
        synthesis_output_tokens: (report.token_usage?.synthesis_output_tokens || 0) + (synthResult.tokenUsage?.output_tokens || 0),
        total_tokens: (report.token_usage?.total_tokens || 0) + (synthResult.tokenUsage?.total_tokens || 0),
      },
      retry_count: retryCount,
      last_error: synthResult.errorInfo?.message || null,
      updated_at: new Date().toISOString(),
    };

    if (resolved.isPersistedHistorical) {
      await saveInterviewReportRecord(updatedReport, env, {
        ttlSeconds: updatedReport.retention_ttl_seconds || resolveReportRetentionTtlSeconds(env),
      }).catch((err) => {
        console.warn(`[ReportService] Failed to persist retried report '${interviewId}':`, err?.message);
      });
    }
    const sessRec = await getInterviewSessionRecord(interviewId, env);
    if (sessRec) {
      sessRec.reportStatus = updatedReport.report_status;
      sessRec.reportRetryMeta = {
        retry_count: updatedReport.retry_count,
        status_detail: updatedReport.status_detail,
        overall_score: updatedReport.overall_score ?? null,
      };
      await saveInterviewSessionRecord(sessRec, env);
    }

    const publicUpdated = { ...updatedReport };
    delete publicUpdated.ownerGuestTokenHash;
    return { status: 200, report: publicUpdated };
  } finally {
    await coordinator.releaseReportGenerationLock({ interviewId }).catch(() => {});
  }
}

/**
 * Answer Improvement Studio A & B: On-demand AI Rewrite + Comparison (cached only for historical KV reports).
 */
export async function requestStudioRewrite({
  interviewId,
  questionId,
  requester = null,
  reportSnapshot = null,
  env = null,
  fetchFn = null,
}) {
  const resolved = await resolveReportForOperation({
    interviewId,
    requester,
    reportSnapshot,
    env,
    fetchFn,
  });
  if (resolved.errorRes) return resolved.errorRes;
  const { report, isPersistedHistorical } = resolved;

  const targetEval = (report.answer_evaluations || []).find((q) => q.questionId === questionId);
  if (!targetEval) {
    return { status: 404, error: "Not Found", message: `Question '${questionId}' not found in report.` };
  }

  // 1. Check persistent cache only for historical KV reports
  const cacheKey = `rewrite:${interviewId}:${questionId}:${report.rubric_version}:${hashText(targetEval.student_answer)}`;
  if (isPersistedHistorical) {
    const cached = await getCachedStudioOperation(cacheKey, env);
    if (cached) {
      return {
        status: 200,
        rewrite: { ...cached, cached: true },
      };
    }
  }

  // 2. Enforce Studio hourly rate limit
  const coordinator = getCoordinatorClient(env);
  const rl = await coordinator.checkAndRecordStudioRateLimit({ interviewId }).catch(() => ({ allowed: true }));
  if (!rl.allowed) {
    return {
      status: 429,
      error: "Too Many Requests",
      message: `Studio request quota reached. Try again in ${rl.retryAfterSeconds || 60}s.`,
      retryAfterSeconds: rl.retryAfterSeconds || 60,
    };
  }

  const rewrite = await generateStudioRewrite({
    question: targetEval,
    originalAnswer: targetEval.student_answer,
    evaluation: targetEval,
    category: targetEval.rubric_category || report.interview_category || "technical",
    engine: report.engine || "groq_legacy",
    env,
    fetchFn,
  });

  const savedRewrite = {
    questionId,
    original_answer: targetEval.student_answer,
    ...rewrite,
    generated_at: new Date().toISOString(),
  };

  if (isPersistedHistorical) {
    await saveCachedStudioOperation(cacheKey, savedRewrite, env);

    const studio = await getStudioRecord(interviewId, env);
    studio.rewrites = studio.rewrites || {};
    studio.rewrites[questionId] = savedRewrite;
    await saveStudioRecord(interviewId, studio, env);
  }

  return {
    status: 200,
    rewrite: { ...savedRewrite, cached: false },
  };
}

/**
 * Answer Improvement Studio C: Evaluate a new practice attempt against the exact original rubric,
 * and return score/concept delta without altering original report records or writing new reports to KV.
 */
export async function submitStudioPracticeAttempt({
  interviewId,
  questionId,
  transcript = "",
  inputMode = "typed",
  requester = null,
  reportSnapshot = null,
  env = null,
  fetchFn = null,
}) {
  const resolved = await resolveReportForOperation({
    interviewId,
    requester,
    reportSnapshot,
    env,
    fetchFn,
  });
  if (resolved.errorRes) return resolved.errorRes;
  const { report, isPersistedHistorical } = resolved;

  const targetEval = (report.answer_evaluations || []).find((q) => q.questionId === questionId);
  if (!targetEval) {
    return { status: 404, error: "Not Found", message: `Question '${questionId}' not found in report.` };
  }

  const cleanAnswer = String(transcript || "").trim();
  if (!cleanAnswer) {
    return { status: 400, error: "Bad Request", message: "Please provide an answer before evaluating." };
  }

  // Check cache only for historical KV reports
  const retryCacheKey = `retry:${interviewId}:${questionId}:${report.rubric_version}:${hashText(cleanAnswer)}`;
  let practiceEval = isPersistedHistorical ? await getCachedStudioOperation(retryCacheKey, env) : null;
  let fromCache = Boolean(practiceEval);

  if (!practiceEval) {
    const coordinator = getCoordinatorClient(env);
    const rl = await coordinator.checkAndRecordStudioRateLimit({ interviewId }).catch(() => ({ allowed: true }));
    if (!rl.allowed) {
      return {
        status: 429,
        error: "Too Many Requests",
        message: `Studio evaluation quota reached. Try again in ${rl.retryAfterSeconds || 60}s.`,
        retryAfterSeconds: rl.retryAfterSeconds || 60,
      };
    }

    practiceEval = await evaluateAnswer({
      question: {
        ...targetEval,
        courseId: report.course_id,
        courseTitle: report.course_title,
      },
      transcript: cleanAnswer,
      inputMode,
      engine: report.engine || "groq_legacy",
      env,
      fetchFn,
      category: targetEval.rubric_category || report.interview_category || "technical",
      role: report.module_name,
      courseId: report.course_id,
      priority: "studio_improvement",
    });

    if (isPersistedHistorical) {
      await saveCachedStudioOperation(retryCacheKey, practiceEval, env);
    }
  }

  const origScore = targetEval.score_100 ?? 0;
  const newScore = practiceEval.score_100 ?? 0;
  const origRating04 = targetEval.rating_0_4 ?? 0;
  const newRating04 = practiceEval.rating_0_4 ?? 0;

  const origMissing = targetEval.missing_concepts || [];
  const newMissingLower = new Set((practiceEval.missing_concepts || []).map((m) => m.toLowerCase()));
  const newlyAddressedConcepts = origMissing.filter((m) => !newMissingLower.has(m.toLowerCase()));

  const dimensionDeltas = (practiceEval.dimension_breakdown || []).map((nd) => {
    const od = (targetEval.dimension_breakdown || []).find((d) => d.key === nd.key);
    return {
      key: nd.key,
      label: nd.label,
      originalScore100: od?.score100 ?? 0,
      practiceScore100: nd.score100 ?? 0,
      delta100: (nd.score100 ?? 0) - (od?.score100 ?? 0),
    };
  });

  const attemptRecord = {
    attempt_id: `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    questionId,
    transcript: cleanAnswer,
    inputMode,
    rubric_version: report.rubric_version,
    score_100: newScore,
    rating_0_4: newRating04,
    rating_label: practiceEval.rating_label,
    score_delta_100: newScore - origScore,
    rating_delta_0_4: newRating04 - origRating04,
    dimension_deltas: dimensionDeltas,
    reasoning: practiceEval.reasoning,
    strengths: practiceEval.strengths || [],
    missing_concepts: practiceEval.missing_concepts || [],
    newly_addressed_concepts: newlyAddressedConcepts,
    improvements: practiceEval.improvements || [],
    model_used: practiceEval.model_used,
    cached: fromCache,
    created_at: new Date().toISOString(),
  };

  let allAttempts = [attemptRecord];
  if (isPersistedHistorical) {
    // Persist separately under studio record only for existing historical KV reports
    const studio = await getStudioRecord(interviewId, env);
    studio.retries = studio.retries || {};
    const list = Array.isArray(studio.retries[questionId]) ? studio.retries[questionId] : [];
    list.unshift(attemptRecord);
    studio.retries[questionId] = list.slice(0, 15);
    await saveStudioRecord(interviewId, studio, env);
    allAttempts = studio.retries[questionId];
  }

  return {
    status: 200,
    attempt: attemptRecord,
    original: {
      student_answer: targetEval.student_answer,
      score_100: origScore,
      rating_0_4: origRating04,
      excluded_from_score: Boolean(targetEval.excluded_from_score),
    },
    allAttemptsForQuestion: allAttempts,
  };
}
