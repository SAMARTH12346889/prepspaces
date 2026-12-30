/**
 * PrepSpaces DSA Arena — Cloudflare Queues Abstraction & Consumer Handler.
 *
 * Cloudflare Queues Free Plan Alignment:
 * - 10,000 operations/day across the account (read + write + delete ≈ 3 ops/msg → ~3,333 msgs/day).
 * - Fixed 24-hour message retention on Free plan.
 * - Dead Letter Queue (DLQ) persists exhausted messages for 4 days.
 *
 * Architecture:
 * - D1 (`dsa_submissions` + `dsa_execution_jobs`) is the authoritative source of truth.
 * - Queue messages carry ONLY lightweight IDs (`submissionId`, `enqueuedAt`, `attemptType`),
 *   keeping every message far below the 64 KB billing boundary (1 op/write).
 * - Consumer performs idempotent job claiming, retries transient failures, routes exhausted
 *   messages to the DLQ handler, and never relies solely on `ctx.waitUntil()`.
 */

import {
  enqueueExecutionJob,
  completeExecutionJob,
  updateSubmissionStatus,
  getSubmissionForUser,
  requireD1,
} from "../../repositories/dsaRepository.js";
import { VERDICTS, DSA_LIMITS } from "./dsaConstants.js";

export const DSA_EXEC_QUEUE_NAME = "prepspaces-dsa-exec";
export const DSA_DLQ_NAME = "prepspaces-dsa-dlq";

function hasQueueBinding(env) {
  return Boolean(env?.DSA_EXECUTION_QUEUE && typeof env.DSA_EXECUTION_QUEUE.send === "function");
}

/**
 * Persists job row in D1 first (authoritative), then publishes lightweight ID message
 * to Cloudflare Queue when bound. Returns dispatch mode cleanly.
 */
export async function dispatchExecutionJob(env, { submissionId, userId, problemId, language, mode }) {
  // 1. Authoritative D1 record (survives queue outage or 24h retention expiration)
  await enqueueExecutionJob(env, submissionId);

  // 2. Durable async dispatch via Cloudflare Queue when bound
  if (hasQueueBinding(env)) {
    const message = {
      type: "dsa_execute",
      submissionId,
      enqueuedAt: Date.now(),
      version: 1,
    };
    await env.DSA_EXECUTION_QUEUE.send(message, { contentType: "json" });
    return { dispatched: "queue", queueName: DSA_EXEC_QUEUE_NAME };
  }

  // Local Node tests / dev without Queue binding
  return { dispatched: "inline_fallback", queueName: null };
}

/**
 * Recovers stale `pending` or expired-lock `claimed` execution jobs from D1.
 * Safe to call from a scheduled Cron Trigger or admin recovery endpoint.
 */
export async function recoverStaleExecutionJobs(env, { staleAfterMs = DSA_LIMITS.QUEUE_STALE_LOCK_MS, limit = 25, executorFn = null } = {}) {
  const db = requireD1(env);
  const cutoffIso = new Date(Date.now() - Math.max(10_000, staleAfterMs)).toISOString();
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 25));

  const res = await db
    .prepare(
      `SELECT j.submission_id, j.status, j.attempts, j.max_attempts,
              s.user_id, s.problem_id, s.language, s.mode, s.source_code, s.custom_stdin
       FROM dsa_execution_jobs j
       INNER JOIN dsa_submissions s ON s.id = j.submission_id
       WHERE (
         (j.status = 'pending' AND j.updated_at <= ?1)
         OR (j.status = 'claimed' AND j.locked_until IS NOT NULL AND j.locked_until <= ?2)
       )
       ORDER BY j.created_at ASC
       LIMIT ?3`
    )
    .bind(cutoffIso, new Date().toISOString(), safeLimit)
    .all();

  const rows = res?.results || [];
  let requeued = 0;
  let failed = 0;
  let executedInline = 0;

  for (const row of rows) {
    if (Number(row.attempts) >= Number(row.max_attempts)) {
      await markSubmissionExhausted(env, row.submission_id, "Max execution retry attempts exceeded.");
      failed++;
      continue;
    }

    // Reset expired claim to pending so it can be cleanly re-claimed
    await db
      .prepare(`UPDATE dsa_execution_jobs SET status = 'pending', locked_until = NULL, updated_at = ?2 WHERE submission_id = ?1`)
      .bind(row.submission_id, new Date().toISOString())
      .run();

    if (hasQueueBinding(env)) {
      await env.DSA_EXECUTION_QUEUE.send(
        { type: "dsa_execute", submissionId: row.submission_id, enqueuedAt: Date.now(), recovery: true, version: 1 },
        { contentType: "json" }
      );
      requeued++;
    } else if (typeof executorFn === "function") {
      await executorFn(env, {
        submissionId: row.submission_id,
        userId: row.user_id,
        problemId: row.problem_id,
        language: row.language,
        mode: row.mode,
        sourceCode: row.source_code,
        customStdin: row.custom_stdin,
      });
      executedInline++;
    }
  }

  return { scanned: rows.length, requeued, executedInline, failed };
}

async function markSubmissionExhausted(env, submissionId, reason) {
  await updateSubmissionStatus(env, submissionId, {
    status: VERDICTS.INTERNAL_EXECUTION_ERROR,
    errorSummary: reason || "Execution job exhausted retries. Please resubmit.",
    isTerminal: true,
  });
  await completeExecutionJob(env, submissionId, "failed", reason || "retries_exhausted");
}

/**
 * Loads submission context from D1 for queue consumer execution.
 */
async function loadSubmissionForQueueExecution(env, submissionId) {
  const db = requireD1(env);
  return await db
    .prepare(
      `SELECT id AS submissionId, user_id AS userId, problem_id AS problemId,
              language, mode, source_code AS sourceCode, custom_stdin AS customStdin, status
       FROM dsa_submissions
       WHERE id = ?1`
    )
    .bind(submissionId)
    .first();
}

/**
 * Cloudflare Queues Consumer Handler.
 * Routes both primary execution queue and Dead Letter Queue (DLQ) batches.
 */
export async function handleDsaQueueBatch(batch, env, executorFn) {
  const queueName = String(batch?.queue || "");
  const isDlq = queueName.includes("dlq") || queueName === DSA_DLQ_NAME;

  for (const msg of batch?.messages || []) {
    const submissionId = String(msg?.body?.submissionId || "").trim();
    if (!submissionId) {
      msg.ack?.();
      continue;
    }

    if (isDlq) {
      try {
        console.error(JSON.stringify({ event: "dsa_dlq_message", queue: queueName, submissionId, attempts: msg.attempts ?? null }));
        await markSubmissionExhausted(env, submissionId, "Execution temporarily unavailable (DLQ). No submission was marked wrong.");
      } catch (err) {
        console.error(JSON.stringify({ event: "dsa_dlq_error", submissionId, error: err?.message || String(err) }));
      }
      msg.ack?.();
      continue;
    }

    try {
      const sub = await loadSubmissionForQueueExecution(env, submissionId);
      if (!sub) {
        // Submission deleted or nonexistent — ack to avoid poison loop
        msg.ack?.();
        continue;
      }
      // Idempotency: skip if already in a terminal verdict
      if (sub.status !== VERDICTS.QUEUED && sub.status !== VERDICTS.PROCESSING) {
        msg.ack?.();
        continue;
      }

      const result = await executorFn(env, sub);
      if (result && result.status === VERDICTS.INTERNAL_EXECUTION_ERROR && Number(msg.attempts || 1) < DSA_LIMITS.QUEUE_MAX_RETRIES) {
        // Transient execution outage — let Queue retry with backoff
        msg.retry?.();
      } else {
        msg.ack?.();
      }
    } catch (err) {
      console.error(JSON.stringify({ event: "dsa_queue_consumer_error", submissionId, error: err?.message || String(err) }));
      if (Number(msg.attempts || 1) >= DSA_LIMITS.QUEUE_MAX_RETRIES) {
        await markSubmissionExhausted(env, submissionId, "Execution failed after maximum retries.").catch(() => {});
        msg.ack?.();
      } else {
        msg.retry?.();
      }
    }
  }
}

export async function getSubmissionStatusSafe(env, submissionId, userId) {
  return await getSubmissionForUser(env, submissionId, userId);
}
