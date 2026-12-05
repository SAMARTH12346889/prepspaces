import { Hono } from "hono";
import {
  getSession as getAuthSession,
  hashIdentifier,
  checkAndIncrementGuestInterviewQuota,
  getUserInterviewReports,
} from "../services/storageService.js";
import {
  createSession,
  getSession,
  startSession,
  submitAnswer,
  endSession,
  recordViolation,
  extendSessionQuestions,
  mergeGuestInterviewSession,
  selectDiverseQuestions,
} from "../services/interviewService.js";
import { markFirstInterviewStartedForReengagement } from "../services/reengagementService.js";
import {
  isValidCourseId,
  isValidModuleId,
  findExactCourseById,
  buildDynamicCourseDescriptor,
  getCourseById,
  getCompanyProfileById,
  getCatalogSummary,
  getRolesForConfig,
  getRoundsForConfig,
  COMPANY_PROFILES,
} from "../config/courseInterviewConfig.js";
import { getCoursesCatalog, getCourseMetadata, getCourseModules } from "../services/courseContentService.js";
import { getExpandedBankStats } from "../data/expandedInterviewBank.js";
import { getCoordinatorClient } from "../services/rateLimitAndKeyManager.js";
import { getInterviewSeoManifest, getInterviewSeoPage } from "../seo/seoContentBuilder.js";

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
      };
    }
  }

  const guestId = c.req.header("x-guest-session-id") || `guest_${crypto.randomUUID()}`;
  return {
    userId: guestId,
    user: null,
    isGuest: true,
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
 * Authenticated Candidate Report History
 * GET /api/interviews/my/reports
 */
interviewRouter.get("/my/reports", async (c) => {
  const userContext = await resolveInterviewUser(c);
  if (userContext.isGuest || !userContext.userId) {
    return c.json({ error: "Unauthorized", message: "Sign in required to view saved reports." }, 401);
  }
  const reports = await getUserInterviewReports(userContext.userId, c.env);
  return c.json({ success: true, reports });
});

/**
 * Merge Guest Trial Interview Session into Signed-In Account
 * POST /api/interviews/merge-guest
 */
interviewRouter.post("/merge-guest", async (c) => {
  const userContext = await resolveInterviewUser(c);
  if (userContext.isGuest || !userContext.userId) {
    return c.json({ error: "Unauthorized", message: "Authentication required to merge session." }, 401);
  }
  try {
    const body = await c.req.json().catch(() => ({}));
    const {
      sessionId,
      guestId = c.req.header("x-guest-session-id") || null,
      clientAnswers = [],
      targetMaxQuestions = 3,
    } = body;

    if (!sessionId) {
      return c.json({ error: "Bad Request", message: "sessionId is required." }, 400);
    }

    const merged = await mergeGuestInterviewSession({
      sessionId,
      guestId,
      userId: userContext.userId,
      user: userContext.user,
      clientAnswers,
      targetMaxQuestions,
      env: c.env,
    });

    if (!merged) {
      return c.json({ error: "Not Found", message: "Guest interview session not found." }, 404);
    }
    if (merged.forbidden) {
      return c.json({ error: "Forbidden", message: "Session belongs to another account." }, 403);
    }

    return c.json({
      success: true,
      session: merged.session,
      nextQuestion: merged.nextQuestion,
    });
  } catch (error) {
    console.error("[InterviewRoutes] Merge guest error:", error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Catalog & Expanded Discovery Endpoints (must sit BEFORE /:id)
 * GET /api/interviews/catalog
 * GET /api/interviews/categories/:categoryId
 * GET /api/interviews/companies
 * GET /api/interviews/questions
 */
interviewRouter.get("/catalog", (c) => {
  const catalog = getCatalogSummary();
  const bankStats = getExpandedBankStats();
  return c.json({
    success: true,
    ...catalog,
    bankStats,
  });
});

interviewRouter.get("/companies", (c) => {
  const group = String(c.req.query("group") || "").trim().toLowerCase();
  const role = String(c.req.query("role") || "").trim();
  const companies = COMPANY_PROFILES.filter((comp) => {
    if (group && comp.group.toLowerCase() !== group) return false;
    if (role && !(comp.supportedRoles || []).includes(role)) return false;
    return true;
  }).map((comp) => ({
    id: comp.id,
    name: comp.name,
    title: comp.title,
    group: comp.group,
    hiringFocus: comp.hiringFocus,
    simulationDisclaimer: comp.simulationDisclaimer,
    supportedRoles: comp.supportedRoles,
    roleRounds: comp.roleRounds,
    modules: comp.modules,
  }));

  return c.json({
    success: true,
    total: companies.length,
    disclaimer:
      "Independent company-specific interview practice simulations. PrepSpaces is not affiliated with any listed company.",
    companies,
  });
});

interviewRouter.get("/categories/:categoryId", (c) => {
  const categoryId = c.req.param("categoryId");
  const companyId = c.req.query("companyId") || null;
  const role = c.req.query("role") || null;

  if (!isValidCourseId(categoryId, companyId)) {
    return c.json(
      { error: "Not Found", message: `Unknown interview category '${categoryId}'.` },
      404
    );
  }
  const category = getCourseById(categoryId, companyId);
  return c.json({
    success: true,
    category,
    roles: getRolesForConfig(category.id, companyId),
    rounds: getRoundsForConfig(category.id, companyId, role),
  });
});

interviewRouter.get("/questions", (c) => {
  const categoryId = c.req.query("categoryId") || c.req.query("courseId") || "ai-engineering";
  const companyId = c.req.query("companyId") || null;
  const moduleId = c.req.query("moduleId") || "all";
  const subtopicId = c.req.query("subtopicId") || null;
  const difficulty = c.req.query("difficulty") || null;
  const experienceLevel = c.req.query("experienceLevel") || c.req.query("level") || null;
  const interviewRound = c.req.query("interviewRound") || c.req.query("round") || null;
  const role = c.req.query("role") || null;
  const count = Math.max(1, Math.min(20, Number(c.req.query("count")) || 8));

  if (!isValidCourseId(categoryId, companyId)) {
    return c.json(
      { error: "Bad Request", message: `Unsupported interview category '${categoryId}'.` },
      400
    );
  }
  if (!isValidModuleId(categoryId, moduleId, companyId)) {
    return c.json(
      { error: "Bad Request", message: `Unsupported moduleId '${moduleId}' for '${categoryId}'.` },
      400
    );
  }

  const questions = selectDiverseQuestions({
    courseId: categoryId,
    companyId,
    moduleId,
    subtopicId,
    difficulty,
    experienceLevel,
    interviewRound,
    role,
    count,
  });

  return c.json({
    success: true,
    count: questions.length,
    categoryId,
    companyId: companyId || (getCompanyProfileById(categoryId)?.id || null),
    moduleId,
    questions,
  });
});

/**
 * Public SEO / AEO / GEO Directory Manifest
 * GET /api/interviews/seo/manifest
 */
interviewRouter.get("/seo/manifest", (c) => {
  c.header("Cache-Control", "public, max-age=3600");
  return c.json({
    success: true,
    ...getInterviewSeoManifest(),
  });
});

/**
 * Public SEO / AEO / GEO Structured Page Content
 * GET /api/interviews/seo/page?path=/ai-interview/programming/java
 */
interviewRouter.get("/seo/page", (c) => {
  const targetPath = (c.req.query("path") || "").trim();
  if (!targetPath) {
    return c.json({ success: false, error: "Query parameter 'path' is required." }, 400);
  }
  const resolved = getInterviewSeoPage(targetPath);
  if (!resolved) {
    return c.json({ success: false, error: "Interview SEO page not found.", path: targetPath }, 404);
  }
  if (resolved.isRedirectAlias) {
    c.header("Cache-Control", "public, max-age=3600");
    return c.json({
      success: true,
      isRedirectAlias: true,
      redirectTo: resolved.redirectTo,
      page: null,
    });
  }
  if (!resolved.page) {
    return c.json({ success: false, error: "Interview SEO page not found.", path: targetPath }, 404);
  }
  c.header("Cache-Control", "public, max-age=3600");
  return c.json({
    success: true,
    isRedirectAlias: false,
    redirectTo: null,
    page: resolved.page,
  });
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
      categoryId = null,
      courseName = null,
      courseTitle = null,
      courseDescription = null,
      category = null,
      modules = null,
      companyId = null,
      moduleId = null,
      topicId = null,
      subtopicId = null,
      role,
      candidateId,
      level = "mid",
      experienceLevel = null,
      difficulty = null,
      interviewRound = null,
      maxQuestions = 7,
      durationSeconds = 180,
      focusQuestion = null,
      guestMode = null,
    } = body;
    const requestedCategory = categoryId || courseId || "ai-engineering";
    const requestedModule = moduleId || topicId || "all";

    let dynamicCourseObj = null;
    const isKnownStatic = isValidCourseId(requestedCategory, companyId);

    if (!isKnownStatic) {
      // Check Cloudflare Worker ASSETS dynamic course catalog (/api/courses/:courseId) if available
      let assetsMeta = null;
      let assetsModules = null;
      if (c.env?.ASSETS) {
        try {
          assetsMeta = await getCourseMetadata(requestedCategory, c.env, c.req.url);
          if (!assetsMeta) {
            const catalog = await getCoursesCatalog(c.env, c.req.url).catch(() => null);
            const list = Array.isArray(catalog) ? catalog : catalog?.courses || [];
            assetsMeta = list.find((item) => item && item.id === requestedCategory) || null;
          }
          if (assetsMeta) {
            assetsModules =
              (await getCourseModules(requestedCategory, c.env, c.req.url).catch(() => null)) ||
              assetsMeta.modules ||
              null;
          }
        } catch {}
      }

      if (assetsMeta) {
        dynamicCourseObj = buildDynamicCourseDescriptor({
          courseId: requestedCategory,
          courseTitle: assetsMeta.title || assetsMeta.name || courseTitle || courseName,
          courseDescription: assetsMeta.description || courseDescription,
          category: assetsMeta.category || category,
          modules: assetsModules || modules,
          role,
        });
      } else if (courseName || courseTitle || (Array.isArray(modules) && modules.length > 0)) {
        dynamicCourseObj = buildDynamicCourseDescriptor({
          courseId: requestedCategory,
          courseName,
          courseTitle,
          courseDescription,
          category,
          modules,
          role,
        });
      } else {
        return c.json(
          {
            error: "Bad Request",
            message: `Unsupported interview courseId '${requestedCategory}'.`,
          },
          400
        );
      }
    }

    if (!dynamicCourseObj && !isValidModuleId(requestedCategory, requestedModule, companyId)) {
      return c.json(
        {
          error: "Bad Request",
          message: `Unsupported moduleId '${requestedModule}' for course '${requestedCategory}'.`,
        },
        400
      );
    }

    const courseObj = dynamicCourseObj || findExactCourseById(requestedCategory, companyId) || getCourseById(requestedCategory, companyId);
    const resolvedCompanyId = courseObj.companyId || companyId || null;
    const userContext = await resolveInterviewUser(c);
    const deviceId = String(c.req.header("x-device-id") || body.deviceId || "").trim().slice(0, 64) || null;
    const rawIp =
      c.req.header("cf-connecting-ip") ||
      (c.req.header("x-forwarded-for") || "").split(",")[0].trim() ||
      "unknown";
    const ipHash = await hashIdentifier(`${rawIp}`);
    const enforceGuestGate = userContext.isGuest && (c.env?.ENVIRONMENT !== "test" || guestMode === "trial");

    if (enforceGuestGate) {
      const quota = await checkAndIncrementGuestInterviewQuota({ ipHash, deviceId }, c.env);
      if (!quota.allowed) {
        return c.json(
          {
            error: "Too Many Requests",
            requiresAuth: true,
            reason: quota.reason,
            retryAfterSeconds: quota.retryAfterSeconds,
            message: quota.message,
          },
          429
        );
      }
    }

    const session = await createSession({
      userId: candidateId || userContext.userId,
      user: userContext.user,
      courseId: courseObj.id,
      courseObj: dynamicCourseObj,
      companyId: resolvedCompanyId,
      moduleId: requestedModule,
      subtopicId,
      role: role || (courseObj.companyName ? `${courseObj.companyName} Mock Interview` : `${courseObj.title} Mock Interview`),
      level,
      experienceLevel,
      difficulty,
      interviewRound,
      maxQuestions,
      durationSeconds,
      isGuest: enforceGuestGate,
      deviceId,
      ipHash,
      focusQuestion,
      env: c.env,
    });

    if (!userContext.isGuest && userContext.userId) {
      markFirstInterviewStartedForReengagement(userContext.userId, c.env).catch(() => {});
    }

    return c.json(
      {
        success: true,
        session,
        currentQuestion: session.questions[0] || null,
        isGuest: Boolean(session.isGuest),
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

    const currentIdx = session.currentQuestionIndex || 0;
    const currentQ = session.questions[currentIdx] || null;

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
    const body = await c.req.json().catch(() => ({}));
    const {
      questionId,
      transcript,
      inputMode = "voice",
      durationMs,
      slotId,
      assignedKeyIndex,
      allowBackupFallback = false,
    } = body;

    const twoPhaseFallback = c.req.header("x-prepspaces-twophase-fallback") === "1" || Boolean(body.twoPhaseFallback);
    const userContext = await resolveInterviewUser(c);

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
      bypassGuestCap: !userContext.isGuest,
      env: c.env,
    });

    if (!result) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    if (result.authRequired) {
      return c.json(
        {
          success: false,
          error: "AUTH_REQUIRED_TO_CONTINUE",
          requiresAuth: true,
          message: result.message || "Sign in with Google to save the full report and continue.",
        },
        403
      );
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
      guestAuthRequired: Boolean(result.guestAuthRequired),
      notificationMessage: result.evaluation?.notificationMessage || null,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Submit answer '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: error.message }, 500);
  }
});

/**
 * Extend session capacity ("Keep going" after Question 3 sprint)
 * POST /api/interviews/:id/extend
 */
interviewRouter.post("/:id/extend", async (c) => {
  const sessionId = c.req.param("id");
  const userContext = await resolveInterviewUser(c);
  if (userContext.isGuest) {
    return c.json(
      {
        error: "Unauthorized",
        requiresAuth: true,
        message: "Sign in with Google to save the full report and continue.",
      },
      401
    );
  }
  const body = await c.req.json().catch(() => ({}));
  const extended = await extendSessionQuestions({
    sessionId,
    extraQuestions: body.extraQuestions || body.addQuestions || 2,
    env: c.env,
  });
  if (!extended) {
    return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
  }
  return c.json({
    success: true,
    session: extended.session,
    nextQuestion: extended.nextQuestion,
    addedQuestions: extended.addedQuestions || [],
    unlockedQuestions: extended.unlockedQuestions || [],
  });
});

/**
 * Standalone direct answer evaluation using Groq (llama-3.3-70b-versatile)
 * POST /api/interviews/evaluate
 */
interviewRouter.post("/evaluate", async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const { question, transcript, inputMode = "voice", interviewContext = null } = body;
    const { evaluateAnswer } = await import("../services/aiEvaluationService.js");

    const evaluation = await evaluateAnswer({
      question: question || {},
      transcript: transcript || "",
      inputMode,
      interviewContext,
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
      slotRelease: slotReleaseInfo,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] End session '${sessionId}' error:`, error);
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
