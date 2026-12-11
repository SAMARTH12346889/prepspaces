import {
  getInterviewSessionRecord,
  saveInterviewSessionRecord,
} from "../backend/src/services/storageService.js";

/**
 * Advances stored question presentation timestamps inside test KV so automated
 * Node suites can verify >=30s minimum response unlock without real-time 30s waits,
 * while production backend routes continue strictly enforcing Date.now() - presentedAt >= 30000.
 */
export async function advanceMockQuestionElapsed(sessionId, env, elapsedMs = 31000) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;
  const pastTs = Date.now() - elapsedMs;
  if (session.status === "PENDING") session.status = "ACTIVE";
  if (!session.startedAt) session.startedAt = pastTs;
  session.questionStartedAt = pastTs;
  if (Array.isArray(session.questions)) {
    const idx = Math.max(0, Math.min(session.currentQuestionIndex || 0, session.questions.length - 1));
    if (session.questions[idx]) {
      session.questions[idx].presentedAt = pastTs;
    }
  }
  if (session.activeFollowUp) {
    session.activeFollowUp.presentedAt = pastTs;
  }
  await saveInterviewSessionRecord(session, env);
  return session;
}
