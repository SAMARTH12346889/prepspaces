/**
 * PrepSpaces DSA Arena — Online Judge & Submission Orchestration Service.
 *
 * Security & correctness invariants:
 * - Never trusts client-supplied time limits, memory limits, or user IDs.
 * - Enforces source code size, custom stdin size, and per-user rate limits.
 * - Idempotency key support prevents duplicate submissions.
 * - Hidden test inputs, expected outputs, and stdout are NEVER persisted into
 *   client-visible submission result fields.
 * - Infrastructure/provider errors produce `internal_execution_error`, NEVER `wrong_answer`.
 * - A submission is `accepted` ONLY when every official test case passes.
 * - Progress (`solved`) is updated ONLY from genuine `accepted` submit verdicts.
 */

import {
  findProblemIdBySlugOrId,
  getProblemForExecution,
  createSubmission,
  findSubmissionByIdempotency,
  claimExecutionJob,
  completeExecutionJob,
  updateSubmissionStatus,
  replaceSubmissionResults,
  getSubmissionForUser,
  countRecentUserSubmissions,
  recordSubmissionProgress,
} from "../../repositories/dsaRepository.js";
import { dispatchExecutionJob, recoverStaleExecutionJobs } from "./dsaQueueService.js";
import {
  DSA_LIMITS,
  VERDICTS,
  byteLength,
  generateId,
  isValidLanguage,
  normalizeLanguage,
  sanitizeOutputText,
} from "./dsaConstants.js";
import { resolveCodeExecutionProvider } from "./codeExecutionProvider.js";
import { assembleExecutableSource, compareOutputs } from "./harnessService.js";

export async function executeSubmissionJob(env, { submissionId, userId, problemId, language, mode, sourceCode, customStdin }) {
  const workerToken = generateId("wrk");
  const claimed = await claimExecutionJob(env, submissionId, workerToken);
  if (!claimed) {
    // Already claimed or completed (duplicate delivery guard)
    return null;
  }

  const provider = resolveCodeExecutionProvider(env);
  await updateSubmissionStatus(env, submissionId, {
    status: VERDICTS.PROCESSING,
    providerName: provider.name,
    isTerminal: false,
  });

  try {
    const isSubmit = mode === "submit";
    const ctx = await getProblemForExecution(env, problemId, language, { includeHidden: isSubmit });
    if (!ctx || !ctx.languageConfig) {
      await updateSubmissionStatus(env, submissionId, {
        status: VERDICTS.INTERNAL_EXECUTION_ERROR,
        errorSummary: "Execution contract missing for this problem/language.",
        providerName: provider.name,
        isTerminal: true,
      });
      await completeExecutionJob(env, submissionId, "failed", "missing_contract");
      return await getSubmissionForUser(env, submissionId, userId);
    }

    const executableSource = assembleExecutableSource(
      language,
      sourceCode,
      ctx.languageConfig.trustedDriver
    );

    // Build test case plan:
    // - submit mode: ALL official test cases (public + hidden)
    // - run mode + customStdin: single custom run (no verdict comparison against hidden tests)
    // - run mode (default): public sample test cases only
    const hasCustomInput = !isSubmit && customStdin !== null && customStdin !== undefined && String(customStdin).length > 0;
    const plan = hasCustomInput
      ? [{ id: null, order: 1, isHidden: false, input: String(customStdin), expectedOutput: null, isCustom: true }]
      : ctx.testCases;

    if (!plan.length) {
      await updateSubmissionStatus(env, submissionId, {
        status: VERDICTS.INTERNAL_EXECUTION_ERROR,
        errorSummary: "No test cases are configured for this problem.",
        providerName: provider.name,
        isTerminal: true,
      });
      await completeExecutionJob(env, submissionId, "failed", "no_test_cases");
      return await getSubmissionForUser(env, submissionId, userId);
    }

    const results = [];
    let passedCount = 0;
    let maxRuntimeMs = 0;
    let maxMemoryKb = 0;
    let aggregateVerdict = VERDICTS.ACCEPTED;
    let errorSummary = null;
    let lastJobId = null;

    for (let i = 0; i < plan.length; i++) {
      const tc = plan[i];
      const exec = await provider.execute({
        language,
        sourceCode: executableSource,
        stdin: tc.input,
        expectedOutput: tc.isCustom ? null : tc.expectedOutput,
        timeLimitMs: ctx.timeLimitMs,
        memoryLimitKb: ctx.memoryLimitKb,
      });

      if (exec.providerJobId) lastJobId = exec.providerJobId;
      if (exec.runtimeMs !== null && exec.runtimeMs > maxRuntimeMs) maxRuntimeMs = exec.runtimeMs;
      if (exec.memoryKb !== null && exec.memoryKb > maxMemoryKb) maxMemoryKb = exec.memoryKb;

      let caseVerdict = exec.verdict;
      if (caseVerdict === VERDICTS.ACCEPTED && !tc.isCustom) {
        const matches = compareOutputs(exec.stdout, tc.expectedOutput, ctx.comparisonMode, ctx.numericTolerance);
        caseVerdict = matches ? VERDICTS.ACCEPTED : VERDICTS.WRONG_ANSWER;
      }

      if (caseVerdict === VERDICTS.ACCEPTED) {
        passedCount++;
      } else if (aggregateVerdict === VERDICTS.ACCEPTED) {
        aggregateVerdict = caseVerdict;
        if (caseVerdict === VERDICTS.COMPILATION_ERROR) {
          errorSummary = sanitizeOutputText(exec.compileOutput || exec.stderr || "Compilation failed.", 2048);
        } else if (caseVerdict === VERDICTS.RUNTIME_ERROR) {
          errorSummary = sanitizeOutputText(exec.stderr || "Runtime error occurred.", 2048);
        } else if (caseVerdict === VERDICTS.INTERNAL_EXECUTION_ERROR) {
          errorSummary = sanitizeOutputText(exec.errorMessage || "Execution service unavailable.", 1024);
        } else if (caseVerdict === VERDICTS.TIME_LIMIT_EXCEEDED) {
          errorSummary = `Exceeded time limit (${ctx.timeLimitMs} ms).`;
        } else if (caseVerdict === VERDICTS.MEMORY_LIMIT_EXCEEDED) {
          errorSummary = `Exceeded memory limit (${Math.round(ctx.memoryLimitKb / 1024)} MB).`;
        }
      }

      const stderrSafe =
        caseVerdict === VERDICTS.COMPILATION_ERROR
          ? sanitizeOutputText(exec.compileOutput || exec.stderr || "", 2048)
          : tc.isHidden
            ? null
            : sanitizeOutputText(exec.stderr || "", 2048);

      results.push({
        testCaseId: tc.id,
        order: i + 1,
        isHidden: Boolean(tc.isHidden),
        verdict: caseVerdict,
        runtimeMs: exec.runtimeMs,
        memoryKb: exec.memoryKb,
        // STRICT HIDDEN TEST ISOLATION:
        inputPreview: tc.isHidden ? null : sanitizeOutputText(tc.input, 1024),
        stdoutSanitized: tc.isHidden ? null : sanitizeOutputText(exec.stdout || "", 2048),
        expectedSanitized: tc.isHidden || tc.isCustom ? null : sanitizeOutputText(tc.expectedOutput || "", 2048),
        stderrSanitized: stderrSafe,
      });

      // Short-circuit on compilation error, infrastructure failure, OR first hidden test failure in submit mode
      // (saves runner capacity & Worker wall-time while never leaking hidden test details).
      if (
        caseVerdict === VERDICTS.COMPILATION_ERROR ||
        caseVerdict === VERDICTS.INTERNAL_EXECUTION_ERROR ||
        (isSubmit && tc.isHidden && caseVerdict !== VERDICTS.ACCEPTED)
      ) {
        break;
      }
    }

    // Strict acceptance rule: Accepted ONLY when every official test case passed
    if (isSubmit && aggregateVerdict === VERDICTS.ACCEPTED && passedCount !== plan.length) {
      aggregateVerdict = VERDICTS.WRONG_ANSWER;
    }

    await replaceSubmissionResults(env, submissionId, results);
    await updateSubmissionStatus(env, submissionId, {
      status: aggregateVerdict,
      passedCount,
      totalCount: plan.length,
      runtimeMs: maxRuntimeMs || null,
      memoryKb: maxMemoryKb || null,
      errorSummary,
      providerName: provider.name,
      providerJobId: lastJobId,
      isTerminal: true,
    });

    if (isSubmit) {
      await recordSubmissionProgress(env, userId, problemId, language, aggregateVerdict, maxRuntimeMs || null, maxMemoryKb || null);
    }

    await completeExecutionJob(
      env,
      submissionId,
      aggregateVerdict === VERDICTS.INTERNAL_EXECUTION_ERROR ? "failed" : "completed",
      aggregateVerdict === VERDICTS.INTERNAL_EXECUTION_ERROR ? errorSummary : null
    );
    return await getSubmissionForUser(env, submissionId, userId);
  } catch (err) {
    console.error("[JudgeService] Execution job error:", err);
    await updateSubmissionStatus(env, submissionId, {
      status: VERDICTS.INTERNAL_EXECUTION_ERROR,
      errorSummary: "Internal judge failure. Please retry shortly.",
      providerName: provider.name,
      isTerminal: true,
    }).catch(() => {});
    await completeExecutionJob(env, submissionId, "failed", err?.message || "unexpected_error").catch(() => {});
    return await getSubmissionForUser(env, submissionId, userId);
  }
}

export async function submitAndJudgeCode(env, input) {
  const userId = input.userId;
  const problemIdOrSlug = String(input.problemId || "").trim();
  const language = normalizeLanguage(input.language);
  const mode = input.mode === "run" ? "run" : "submit";
  const sourceCode = typeof input.sourceCode === "string" ? input.sourceCode : "";
  const customStdin =
    typeof input.customStdin === "string" ? input.customStdin : null;
  const idempotencyKey =
    typeof input.idempotencyKey === "string" && input.idempotencyKey.trim()
      ? input.idempotencyKey.trim().slice(0, 120)
      : null;

  if (!userId) {
    return { ok: false, status: 401, error: "Unauthorized", message: "Authentication required." };
  }

  // Explicit execution feature flag (e.g. DSA_EXECUTION_ENABLED=false in staging while Judge0 is offline).
  // Returns 503 BEFORE creating any submission record or enqueueing any execution job.
  const execFlag = String(env?.DSA_EXECUTION_ENABLED ?? "").trim().toLowerCase();
  const isProdOrStaging = ["production", "staging"].includes(String(env?.ENVIRONMENT || "").toLowerCase());
  if (execFlag === "false" || (isProdOrStaging && execFlag !== "true")) {
    return {
      ok: false,
      status: 503,
      error: "Service Unavailable",
      code: "DSA_EXECUTION_DISABLED",
      message:
        "Code execution is not yet enabled in staging. You can still browse problems, switch languages, edit code, and save drafts.",
    };
  }
  if (!problemIdOrSlug) {
    return { ok: false, status: 400, error: "Bad Request", message: "problemId is required." };
  }
  if (!isValidLanguage(language)) {
    return { ok: false, status: 400, error: "Bad Request", message: "Unsupported language. Allowed: java, python, cpp, javascript." };
  }
  if (!sourceCode.trim()) {
    return { ok: false, status: 400, error: "Bad Request", message: "Source code cannot be empty." };
  }
  if (byteLength(sourceCode) > DSA_LIMITS.MAX_SOURCE_BYTES) {
    return {
      ok: false,
      status: 413,
      error: "Payload Too Large",
      message: `Source code exceeds ${Math.round(DSA_LIMITS.MAX_SOURCE_BYTES / 1024)} KB limit.`,
    };
  }
  if (customStdin !== null && byteLength(customStdin) > DSA_LIMITS.MAX_CUSTOM_STDIN_BYTES) {
    return {
      ok: false,
      status: 413,
      error: "Payload Too Large",
      message: `Custom input exceeds ${Math.round(DSA_LIMITS.MAX_CUSTOM_STDIN_BYTES / 1024)} KB limit.`,
    };
  }

  const problemRef = await findProblemIdBySlugOrId(env, problemIdOrSlug);
  if (!problemRef || problemRef.status !== "published") {
    return { ok: false, status: 404, error: "Not Found", message: "Published problem not found." };
  }

  // Idempotency protection against double clicks / retried network requests
  if (idempotencyKey) {
    const existing = await findSubmissionByIdempotency(env, userId, idempotencyKey);
    if (existing) {
      const sub = await getSubmissionForUser(env, existing.id, userId);
      return { ok: true, status: 200, submission: sub };
    }
  }

  // Rate limit per authenticated student
  const sinceIso = new Date(Date.now() - 60_000).toISOString();
  const recentCount = await countRecentUserSubmissions(env, userId, sinceIso);
  if (recentCount >= DSA_LIMITS.SUBMISSIONS_PER_MINUTE_LIMIT) {
    return {
      ok: false,
      status: 429,
      error: "Too Many Requests",
      code: "RATE_LIMITED",
      message: `Submission rate limit reached (${DSA_LIMITS.SUBMISSIONS_PER_MINUTE_LIMIT}/min). Please wait a moment.`,
    };
  }

  const provider = resolveCodeExecutionProvider(env);
  const submissionId = await createSubmission(env, {
    userId,
    problemId: problemRef.id,
    language,
    mode,
    sourceCode,
    customStdin,
    providerName: provider.name,
    idempotencyKey,
  });
  const dispatch = await dispatchExecutionJob(env, {
    submissionId,
    userId,
    problemId: problemRef.id,
    language,
    mode,
  });

  // Durable path: when Cloudflare Queue binding is present, return 202 immediately.
  // The Queue consumer processes the job durably with retries and DLQ handling.
  if (dispatch.dispatched === "queue") {
    const queued = await getSubmissionForUser(env, submissionId, userId);
    return { ok: true, status: 202, submission: queued, dispatch: "queue" };
  }

  // Local dev / unit-test path (no Queue binding): execute inline deterministically.
  const completed = await executeSubmissionJob(env, {
    submissionId,
    userId,
    problemId: problemRef.id,
    language,
    mode,
    sourceCode,
    customStdin,
  });
  return { ok: true, status: 200, submission: completed, dispatch: "inline_fallback" };
}

export async function runStaleJobRecovery(env, opts = {}) {
  return await recoverStaleExecutionJobs(env, { ...opts, executorFn: executeSubmissionJob });
}
