import { Hono } from "hono";
import {
  getSession as getAuthSession,
  getInterviewReportRecord,
  getUserSessionsIndex,
  migrateGuestToUser,
} from "../services/storageService.js";
import {
  createSession,
  getSession,
  startSession,
  submitAnswer,
  endSession,
  recordViolation,
} from "../services/interviewService.js";
import {
  getPersistedInterviewReport,
  listCandidateReports,
  retryPartialReportSynthesis,
  requestStudioRewrite,
  submitStudioPracticeAttempt,
  verifyCandidateOwnership,
} from "../services/reportService.js";
import {
  isValidCourseId,
  isValidModuleId,
  getCourseById,
} from "../config/courseInterviewConfig.js";
import { getCoordinatorClient } from "../services/rateLimitAndKeyManager.js";

export const interviewRouter = new Hono();

/**
 * Resolves user from Authorization Bearer token or guest fallback
 */
async function resolveInterviewUser(c) {
  const authHeader = c.req.header("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (token) {
    const authSession = await getAuthSession(token, c.env);
    if (authSession?.userId) {
      return {
        userId: authSession.userId,
        user: { name: authSession.name, email: authSession.email },
        isGuest: false,
        explicitGuestHeader: null,
      };
    }
  }

  const explicitGuestHeader = c.req.header("x-guest-session-id") || null;
  const guestId = explicitGuestHeader || `guest_${crypto.randomUUID()}`;
  return {
    userId: guestId,
    user: null,
    isGuest: true,
    explicitGuestHeader,
  };
}

/**
 * System-Wide Metrics & Rate Limit Status Endpoint
 * GET /api/interviews/system-status
 * GET /api/interviews/admin/metrics
 */
const handleSystemStatus = async (c) => {
  try {
    const coordinator = getCoordinatorClient(c.env);
    const metrics = await coordinator.getSystemMetrics();
    return c.json({
      success: true,
      distributedCoordinator: coordinator.isDistributed,
      ...metrics,
    });
  } catch (error) {
    console.error("[InterviewRoutes] System status error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
};

interviewRouter.get("/system-status", handleSystemStatus);
interviewRouter.get("/admin/metrics", handleSystemStatus);

/**
 * List persisted reports owned by the authenticated user or explicit guest session
 * GET /api/interviews/reports
 */
interviewRouter.get("/reports", async (c) => {
  try {
    const requester = await resolveInterviewUser(c);
    if (requester.isGuest && !requester.explicitGuestHeader) {
      return c.json({ success: true, reports: [] });
    }
    const reports = await listCandidateReports({ requester, env: c.env });
    return c.json({ success: true, reports });
  } catch (error) {
    console.error("[InterviewRoutes] List reports error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * List interview sessions owned by authenticated user or explicit guest session
 * GET /api/interviews/sessions
 */
interviewRouter.get("/sessions", async (c) => {
  try {
    const requester = await resolveInterviewUser(c);
    if (requester.isGuest && !requester.explicitGuestHeader) {
      return c.json({ success: true, sessions: [] });
    }
    const ownerKey = !requester.isGuest ? `auth:${requester.userId}` : `guest:${requester.userId}`;
    const sessions = await getUserSessionsIndex(ownerKey, c.env);
    return c.json({ success: true, sessions });
  } catch (error) {
    console.error("[InterviewRoutes] List sessions error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Migrate guest interview sessions, answers, reports, and studio data into authenticated user
 * POST /api/interviews/migrate-guest
 */
interviewRouter.post("/migrate-guest", async (c) => {
  try {
    const requester = await resolveInterviewUser(c);
    if (requester.isGuest || !requester.userId) {
      return c.json({ error: "Unauthorized", message: "Authentication required to migrate interviews." }, 401);
    }
    const body = await c.req.json().catch(() => ({}));
    const guestIds = [
      body.guestSessionId,
      ...(Array.isArray(body.guestIds) ? body.guestIds : []),
      c.req.header("x-guest-session-id"),
    ].filter(Boolean);
    const sessionIds = [
      body.sessionId,
      ...(Array.isArray(body.sessionIds) ? body.sessionIds : []),
    ].filter(Boolean);

    const migration = await migrateGuestToUser(guestIds, requester.userId, c.env, { sessionIds });
    return c.json({
      success: true,
      ...migration,
    });
  } catch (error) {
    console.error("[InterviewRoutes] Migrate guest error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 1. Create a new Interview Session
 * POST /api/interviews
 */
interviewRouter.post("/", async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const {
      courseId = "ai-engineering",
      moduleId = null,
      topicId = null,
      role,
      candidateId,
      interviewCategory = null,
      followUpsEnabled = true,
      maxFollowUpsPerQuestion = 1,
      maxTotalFollowUps = 2,
    } = body;
    const requestedModule = moduleId || topicId || "all";

    if (!isValidCourseId(courseId)) {
      return c.json(
        {
          error: "Bad Request",
          message: `Unsupported interview courseId '${courseId}'.`,
        },
        400
      );
    }

    if (!isValidModuleId(courseId, requestedModule)) {
      return c.json(
        {
          error: "Bad Request",
          message: `Unsupported moduleId '${requestedModule}' for course '${courseId}'.`,
        },
        400
      );
    }

    const courseObj = getCourseById(courseId);
    const userContext = await resolveInterviewUser(c);

    const session = await createSession({
      userId: candidateId || userContext.userId,
      user: userContext.user,
      isGuest: userContext.isGuest,
      ownerAuthUserId: !userContext.isGuest ? userContext.userId : null,
      guestSessionId: userContext.explicitGuestHeader || null,
      courseId: courseObj.id,
      moduleId: requestedModule,
      role: role || `${courseObj.title} Mock Interview`,
      interviewCategory,
      followUpsEnabled,
      maxFollowUpsPerQuestion,
      maxTotalFollowUps,
      env: c.env,
    });

    return c.json(
      {
        success: true,
        session,
        currentQuestion: session.questions[0] || null,
      },
      201
    );
  } catch (error) {
    console.error("[InterviewRoutes] Create session error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 2. Get an existing Interview Session
 * GET /api/interviews/:id
 */
interviewRouter.get("/:id", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const session = await getSession(sessionId, c.env);
    if (!session) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    const requester = await resolveInterviewUser(c);
    const ownCheck = verifyCandidateOwnership(session, requester);
    if (!ownCheck.allowed) {
      return c.json(
        { error: ownCheck.status === 401 ? "Unauthorized" : "Forbidden", message: ownCheck.message },
        ownCheck.status
      );
    }

    if (session.status === "COMPLETED" && !session.report) {
      const persistedReport = await getInterviewReportRecord(sessionId, c.env);
      if (persistedReport) session.report = persistedReport;
    }

    const currentIdx = session.currentQuestionIndex || 0;
    const currentQ = session.activeFollowUp || session.questions[currentIdx] || null;

    return c.json({
      success: true,
      session,
      currentQuestion: currentQ,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Get session '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 3. Start the interview session (Centralized slot allocation & FIFO waiting queue)
 * POST /api/interviews/:id/start
 */
interviewRouter.post("/:id/start", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const session = await getSession(sessionId, c.env);
    if (!session) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    // Request an interview slot through Distributed Coordinator (Durable Object in Cloudflare)
    const coordinator = getCoordinatorClient(c.env);
    const slotResult = await coordinator.requestInterviewSlot({
      sessionId,
      candidateId: session.userId,
      user: session.user,
      courseId: session.courseId,
      moduleId: session.moduleId,
    });

    if (slotResult.status === "QUEUE_FULL") {
      return c.json(
        {
          success: false,
          status: "QUEUE_FULL",
          message: slotResult.message,
          activeCount: slotResult.activeCount,
          queueCount: slotResult.queueCount,
        },
        429
      );
    }

    if (slotResult.status === "QUEUED") {
      return c.json({
        success: true,
        status: "QUEUED",
        queuePosition: slotResult.queuePosition,
        queueTotal: slotResult.queueTotal,
        estimatedWaitSeconds: slotResult.estimatedWaitSeconds,
        message: slotResult.message,
      });
    }

    // slotResult.status === "ADMITTED"
    const started = await startSession(sessionId, c.env, {
      slotId: slotResult.slotId,
      assignedKeyIndex: slotResult.assignedKeyIndex,
    });
    return c.json({
      success: true,
      status: "ADMITTED",
      slotId: slotResult.slotId,
      assignedKeyIndex: slotResult.assignedKeyIndex,
      role: slotResult.role,
      session: started,
      currentQuestion: started.questions[started.currentQuestionIndex || 0],
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Start session '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Check Queue Status & Auto-Admit Polling Endpoint
 * GET /api/interviews/:id/queue-status
 */
interviewRouter.get("/:id/queue-status", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const coordinator = getCoordinatorClient(c.env);
    const queueStatus = await coordinator.getQueueStatus(sessionId);

    if (queueStatus.status === "ADMITTED") {
      const session = await getSession(sessionId, c.env);
      if (session) {
        let activeSession = session;
        if (session.status !== "ACTIVE" || !session.slotId) {
          activeSession = await startSession(sessionId, c.env, {
            slotId: queueStatus.slotId,
            assignedKeyIndex: queueStatus.assignedKeyIndex,
          });
        }
        return c.json({
          success: true,
          status: "ADMITTED",
          slotId: queueStatus.slotId,
          assignedKeyIndex: queueStatus.assignedKeyIndex,
          session: activeSession,
          currentQuestion: activeSession.questions[activeSession.currentQuestionIndex || 0],
        });
      }
    }

    return c.json({
      success: true,
      ...queueStatus,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Queue status error for '${sessionId}':`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Active Candidate / Queue Heartbeat Endpoint (prevents abandonment reaping)
 * POST /api/interviews/:id/heartbeat
 */
interviewRouter.post("/:id/heartbeat", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const coordinator = getCoordinatorClient(c.env);
    const hb = await coordinator.heartbeat({ sessionId });
    return c.json({
      success: true,
      ...hb,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Heartbeat error '${sessionId}':`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Leave Queue / Cancel Waiting
 * POST /api/interviews/:id/leave-queue
 */
interviewRouter.post("/:id/leave-queue", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const coordinator = getCoordinatorClient(c.env);
    const result = await coordinator.releaseInterviewSlot({ sessionId });
    return c.json({
      success: true,
      message: "Session removed from waiting queue.",
      result,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Leave queue error '${sessionId}':`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 4. Submit an answer to the current question
 * POST /api/interviews/:id/answers
 */
interviewRouter.post("/:id/answers", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const existingSession = await getSession(sessionId, c.env);
    if (!existingSession) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    const requester = await resolveInterviewUser(c);
    const ownCheck = verifyCandidateOwnership(existingSession, requester);
    if (!ownCheck.allowed) {
      return c.json(
        { error: ownCheck.status === 401 ? "Unauthorized" : "Forbidden", message: ownCheck.message },
        ownCheck.status
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const {
      questionId,
      transcript,
      inputMode = "voice",
      durationMs,
      slotId,
      assignedKeyIndex,
      allowBackupFallback = false,
      parentQuestionId = null,
      followUpQuestionText = null,
      answerStatus = null,
      technicalFailureReason = null,
      category = null,
      skipFollowUp = false,
      remainingSeconds = null,
    } = body;

    const twoPhaseFallback = c.req.header("x-prepspaces-twophase-fallback") === "1" || Boolean(body.twoPhaseFallback);

    const coordinator = getCoordinatorClient(c.env);
    await coordinator.heartbeat({ sessionId });

    const result = await submitAnswer({
      sessionId,
      questionId,
      transcript: transcript || "",
      inputMode,
      durationMs: Number(durationMs) || 45000,
      slotId,
      assignedKeyIndex,
      twoPhaseFallback,
      allowBackupFallback: Boolean(allowBackupFallback),
      parentQuestionId,
      followUpQuestionText,
      answerStatus,
      technicalFailureReason,
      category,
      skipFollowUp: Boolean(skipFollowUp),
      remainingSeconds,
      env: c.env,
    });

    if (!result) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    if (result.fallbackPending) {
      return c.json(
        {
          success: true,
          fallbackPending: true,
          notificationRequired: true,
          notificationMessage: result.notificationMessage,
          sessionProgressSaved: true,
        },
        202
      );
    }

    return c.json({
      success: true,
      session: result.session,
      nextQuestion: result.nextQuestion,
      evaluation: result.evaluation,
      notificationMessage: result.evaluation?.notificationMessage || null,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Submit answer '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Standalone direct answer evaluation using Groq (llama-3.3-70b-versatile)
 * POST /api/interviews/evaluate
 */
interviewRouter.post("/evaluate", async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const { question, transcript, inputMode = "voice" } = body;
    const { evaluateAnswer } = await import("../services/aiEvaluationService.js");

    const evaluation = await evaluateAnswer({
      question: question || {},
      transcript: transcript || "",
      inputMode,
      env: c.env,
    });

    return c.json({
      success: true,
      evaluation,
    });
  } catch (error) {
    console.error("[InterviewRoutes] Evaluate standalone answer error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 5. End interview session (User ended or 3-minute timer expired)
 * POST /api/interviews/:id/end
 */
interviewRouter.post("/:id/end", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const existingSession = await getSession(sessionId, c.env);
    if (!existingSession) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    const requester = await resolveInterviewUser(c);
    const ownCheck = verifyCandidateOwnership(existingSession, requester);
    if (!ownCheck.allowed) {
      return c.json(
        { error: ownCheck.status === 401 ? "Unauthorized" : "Forbidden", message: ownCheck.message },
        ownCheck.status
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const { reason = "USER_ENDED", answers = [] } = body;

    const result = await endSession({
      sessionId,
      reason,
      clientAnswers: answers,
      env: c.env,
    });

    if (!result) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    // Release active slot and auto-admit next eligible candidate from waiting queue
    let slotReleaseInfo = null;
    try {
      const coordinator = getCoordinatorClient(c.env);
      slotReleaseInfo = await coordinator.releaseInterviewSlot({ sessionId });
    } catch (releaseErr) {
      console.warn(`[InterviewRoutes] Failed to release slot for '${sessionId}':`, releaseErr);
    }

    return c.json({
      success: true,
      session: result.session,
      report: result.report,
      idempotentHit: Boolean(result.idempotentHit),
      slotRelease: slotReleaseInfo,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] End session '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 7. Get persisted Interview Report + Studio history (0 LLM calls)
 * GET /api/interviews/:id/report
 */
interviewRouter.get("/:id/report", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const requester = await resolveInterviewUser(c);
    const res = await getPersistedInterviewReport({
      interviewId: sessionId,
      requester,
      env: c.env,
    });

    if (res.status !== 200) {
      return c.json({ error: res.error || "Error", message: res.message }, res.status);
    }

    return c.json({
      success: true,
      report: res.report,
      studio: res.studio,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Get report '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 8. Retry AI synthesis for a ready_partial / failed report without altering saved evaluations or scores
 * POST /api/interviews/:id/report/retry
 */
interviewRouter.post("/:id/report/retry", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const requester = await resolveInterviewUser(c);
    const res = await retryPartialReportSynthesis({
      interviewId: sessionId,
      requester,
      env: c.env,
    });

    if (res.status >= 400) {
      return c.json({ error: res.error || "Error", message: res.message }, res.status);
    }

    return c.json(
      {
        success: true,
        ...res,
      },
      res.status
    );
  } catch (error) {
    console.error(`[InterviewRoutes] Retry report synthesis '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 9. Get Answer Improvement Studio history for an interview
 * GET /api/interviews/:id/studio
 */
interviewRouter.get("/:id/studio", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const requester = await resolveInterviewUser(c);
    const res = await getPersistedInterviewReport({
      interviewId: sessionId,
      requester,
      env: c.env,
    });

    if (res.status !== 200) {
      return c.json({ error: res.error || "Error", message: res.message }, res.status);
    }

    return c.json({
      success: true,
      studio: res.studio,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Get studio '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 10. Request on-demand AI answer rewrite & comparison (cached, immutable original)
 * POST /api/interviews/:id/studio/rewrite
 */
interviewRouter.post("/:id/studio/rewrite", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const body = await c.req.json().catch(() => ({}));
    const { questionId } = body;
    if (!questionId) {
      return c.json({ error: "Bad Request", message: "questionId is required." }, 400);
    }

    const requester = await resolveInterviewUser(c);
    const res = await requestStudioRewrite({
      interviewId: sessionId,
      questionId,
      requester,
      env: c.env,
    });

    if (res.status !== 200) {
      return c.json(
        {
          error: res.error || "Error",
          message: res.message,
          ...(res.retryAfterSeconds ? { retryAfterSeconds: res.retryAfterSeconds } : {}),
        },
        res.status
      );
    }

    return c.json({
      success: true,
      rewrite: res.rewrite,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Studio rewrite '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 11. Evaluate a new practice attempt against the immutable original rubric
 * POST /api/interviews/:id/studio/retry
 */
interviewRouter.post("/:id/studio/retry", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const body = await c.req.json().catch(() => ({}));
    const { questionId, transcript = "", inputMode = "typed" } = body;
    if (!questionId) {
      return c.json({ error: "Bad Request", message: "questionId is required." }, 400);
    }

    const requester = await resolveInterviewUser(c);
    const res = await submitStudioPracticeAttempt({
      interviewId: sessionId,
      questionId,
      transcript,
      inputMode,
      requester,
      env: c.env,
    });

    if (res.status !== 200) {
      return c.json(
        {
          error: res.error || "Error",
          message: res.message,
          ...(res.retryAfterSeconds ? { retryAfterSeconds: res.retryAfterSeconds } : {}),
        },
        res.status
      );
    }

    return c.json({
      success: true,
      attempt: res.attempt,
      original: res.original,
      allAttemptsForQuestion: res.allAttemptsForQuestion,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Studio retry '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * 6. Record proctoring violation event (fullscreen exit, ESC key, or blur)
 * POST /api/interviews/:id/violation
 */
interviewRouter.post("/:id/violation", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const body = await c.req.json().catch(() => ({}));
    const { type = "unknown" } = body;

    const result = await recordViolation({
      sessionId,
      violationType: type,
      env: c.env,
    });

    return c.json({
      success: true,
      message: "Violation logged",
      violationsCount: result?.violationsCount || 1,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Record violation '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});
