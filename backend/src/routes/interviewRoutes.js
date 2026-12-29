import { Hono } from "hono";
import {
  getSession as getAuthSession,
  getInterviewReportRecord,
  getUserSessionsIndex,
  migrateGuestToUser,
  hashIdentifier,
  timingSafeEqual,
  checkAndIncrementRateLimit,
  checkAndIncrementGuestInterviewQuota,
  getUserInterviewReports,
  saveResumeProfileRecord,
  getResumeProfileRecord,
  deleteResumeProfileRecord,
  getInterviewSessionRecord,
  saveInterviewSessionRecord,
} from "../services/storageService.js";
import {
  DocumentParseError,
  MAX_JD_TEXT_CHARS,
  MAX_RESUME_TEXT_CHARS,
  MAX_UPLOAD_BYTES,
  parseUploadedDocument,
  sanitizeDocumentText,
} from "../services/documentParserService.js";
import {
  analyzeResumeAndJobDescription,
  compareResumeToJobDescription,
  buildPersonalizedInterviewBlueprint,
  extractJobDescriptionDeterministically,
} from "../services/resumeJdAnalysisService.js";
import {
  GUEST_COOKIE_NAME,
  buildCookieHeader,
  buildClearCookieHeader,
  extractAuthToken,
  extractGuestCredentials,
} from "../middlewares/security.js";
import {
  createSession,
  getSession,
  startSession,
  submitAnswer,
  endSession,
  recordViolation,
  recordIntegrityEvent,
  recordIntegrityConsent,
  setSessionProctoringPolicy,
  updateSessionEventReview,
  purgeSessionProctoringEvidence,
  validateAndClaimClientInstance,
  releaseClientInstance,
  buildIntegritySummary,
  extendSessionQuestions,
  mergeGuestInterviewSession,
  selectDiverseQuestions,
  sanitizeSessionForClient,
} from "../services/interviewService.js";
import {
  INTEGRITY_CONSENT_VERSION,
  normalizeIntegrityEventType,
  normalizeClientInstanceId,
} from "../services/integrityService.js";
import {
  ALLOWED_CAPTURE_SURFACES,
  ALLOWED_REVIEW_STATUSES,
  MONITOR_CHECK_ACTIONS,
  SCREEN_SHARE_ENFORCE_ACTIONS,
  SCREEN_SHARE_MODES,
  cloneDefaultProctoringPolicy,
  normalizeProctoringPolicy,
  sanitizePolicyForClient,
} from "../services/proctoringPolicyService.js";
import { markFirstInterviewStartedForReengagement } from "../services/reengagementService.js";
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
import { normalizeExperienceLevel } from "../config/interviewTaxonomy.js";
import {
  getUserEntitlements,
  checkExperienceLevelAccess,
  reserveInterviewStart,
  confirmInterviewStartConsumed,
  releaseInterviewStartReservation,
  applyReportEntitlements,
  sanitizeEvaluationForBasic,
  sanitizeSessionForEntitlements,
  SubscriptionStorageError,
} from "../services/entitlementService.js";

export const interviewRouter = new Hono();

function isSubscriptionStorageError(err) {
  return (
    err instanceof SubscriptionStorageError ||
    err?.code === "SUBSCRIPTION_STORAGE_UNAVAILABLE" ||
    err?.name === "SubscriptionStorageError"
  );
}

function subscriptionStorageUnavailableResponse(c) {
  return c.json(
    {
      error: "Service Unavailable",
      code: "SUBSCRIPTION_STORAGE_UNAVAILABLE",
      message: "Subscription service is temporarily unavailable. Please try again shortly.",
    },
    503
  );
}

/**
 * Resolves user from Authorization Bearer / HttpOnly cookie or server-issued guest credentials
 */
async function resolveInterviewUser(c, targetSessionId = null) {
  const effectiveTargetId = targetSessionId || c.req?.param?.("id") || null;
  const { token } = extractAuthToken(c);

  if (token) {
    const authSession = await getAuthSession(token, c.env);
    if (authSession?.userId) {
      return {
        userId: authSession.userId,
        user: { name: authSession.name, email: authSession.email },
        isGuest: false,
        explicitGuestHeader: null,
        guestToken: null,
        guestTokenHash: null,
      };
    }
  }

  const { explicitGuestHeader, guestToken } = extractGuestCredentials(c, effectiveTargetId);
  const guestTokenHash = guestToken ? await hashIdentifier(guestToken) : null;
  const guestId = explicitGuestHeader || `guest_${crypto.randomUUID()}`;

  return {
    userId: guestId,
    user: null,
    isGuest: true,
    explicitGuestHeader,
    guestToken,
    guestTokenHash,
  };
}

/**
 * Shared ownership helper for interview session routes (F-04 / F-05).
 */
async function loadOwnedSession(c, sessionId, { requireAuth = false } = {}) {
  const session = await getSession(sessionId, c.env);
  if (!session) {
    return { errorResponse: c.json({ error: "Not Found", message: "Interview session not found" }, 404) };
  }
  const requester = await resolveInterviewUser(c, sessionId);
  if (requireAuth && (requester.isGuest || !requester.userId)) {
    return {
      errorResponse: c.json(
        {
          error: "Unauthorized",
          requiresAuth: true,
          message: "Sign in with Google to access or extend this interview.",
        },
        401
      ),
    };
  }
  const ownCheck = verifyCandidateOwnership(session, requester);
  if (!ownCheck.allowed) {
    return {
      errorResponse: c.json(
        { error: ownCheck.status === 401 ? "Unauthorized" : "Forbidden", message: ownCheck.message },
        ownCheck.status
      ),
    };
  }
  return { session, requester };
}

/**
 * Constant-time administrator authentication guard for operational telemetry (F-01).
 */
async function requireAdminAuth(c, next) {
  const expectedSecret = c.env?.ADMIN_API_KEY;
  if (!expectedSecret || typeof expectedSecret !== "string" || expectedSecret.length < 12) {
    return c.json(
      { error: "Service Unavailable", message: "Administrator telemetry access is not configured." },
      503
    );
  }
  const headerKey = (c.req.header("x-admin-key") || "").trim();
  const authHeader = (c.req.header("Authorization") || "").trim();
  const bearerAdmin = /^Admin\s+/i.test(authHeader) ? authHeader.replace(/^Admin\s+/i, "").trim() : "";
  const providedKey = headerKey || bearerAdmin;

  if (!providedKey) {
    return c.json({ error: "Unauthorized", message: "Administrator credentials required." }, 401);
  }
  if (!timingSafeEqual(providedKey, expectedSecret)) {
    return c.json({ error: "Forbidden", message: "Invalid administrator credentials." }, 403);
  }
  await next();
}

/**
 * System-Wide Metrics & Rate Limit Status Endpoint (Admin Only)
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
    return c.json({ error: "Internal Server Error", message: "Failed to retrieve system metrics." }, 500);
  }
};

interviewRouter.get("/system-status", requireAdminAuth, handleSystemStatus);
interviewRouter.get("/admin/metrics", requireAdminAuth, handleSystemStatus);

/**
 * Admin-only Gemini Route & Egress Location Diagnostic (never exposes secrets)
 * GET /api/interviews/admin/gemini-route-diagnostic
 */
interviewRouter.get("/admin/gemini-route-diagnostic", requireAdminAuth, async (c) => {
  try {
    const { resolveGeminiCredentialConfigs, getNewArchitectureConfig } = await import(
      "../services/multiProviderRegistry.js"
    );
    const cfg = getNewArchitectureConfig(c.env);
    const creds = resolveGeminiCredentialConfigs(c.env);
    const model = cfg.gemini.model || "gemini-3.5-flash-lite";
    const traceText = await fetch("https://cloudflare.com/cdn-cgi/trace")
      .then((r) => (r.ok ? r.text() : ""))
      .catch(() => "");
    const outboundColo = traceText.match(/colo=([^\r\n]+)/)?.[1] || null;
    const outboundLoc = traceText.match(/loc=([^\r\n]+)/)?.[1] || null;

    const results = [];
    for (const cred of creds) {
      const t0 = Date.now();
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": cred.key,
            },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: 'Return JSON: {"ok":true}' }] }],
              generationConfig: { responseMimeType: "application/json", maxOutputTokens: 32, temperature: 0 },
            }),
          }
        );
        const body = res.ok ? null : await res.text().catch(() => "");
        results.push({
          slotName: cred.slotName,
          projectId: cred.projectId,
          model,
          status: res.status,
          ok: res.ok,
          latencyMs: Date.now() - t0,
          geoBlocked: res.status === 400 && /location is not supported|failed_precondition/i.test(body || ""),
          errorSnippet: res.ok ? null : String(body).slice(0, 180),
        });
      } catch (err) {
        results.push({
          slotName: cred.slotName,
          projectId: cred.projectId,
          model,
          status: 0,
          ok: false,
          latencyMs: Date.now() - t0,
          geoBlocked: false,
          errorSnippet: err?.message || "network_error",
        });
      }
    }

    return c.json({
      success: true,
      environment: c.env?.ENVIRONMENT || "unknown",
      workerCfColo: c.req.raw?.cf?.colo || null,
      workerCfCountry: c.req.raw?.cf?.country || null,
      outboundTraceColo: outboundColo,
      outboundTraceLoc: outboundLoc,
      results,
    });
  } catch (error) {
    console.error("[InterviewRoutes] Gemini route diagnostic error:", error);
    return c.json({ error: "Internal Server Error", message: "Route diagnostic failed." }, 500);
  }
});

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
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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
    const rawTokens = [
      c.req.header("x-guest-session-token"),
      body.guestToken,
      ...(Array.isArray(body.guestTokens) ? body.guestTokens : []),
    ].filter((t) => typeof t === "string" && t.trim().startsWith("gst_"));
    const guestTokenHashes = await Promise.all(rawTokens.map((t) => hashIdentifier(t.trim())));

    const migration = await migrateGuestToUser(guestIds, requester.userId, c.env, {
      sessionIds,
      guestTokenHashes,
    });
    return c.json({
      success: true,
      ...migration,
    });
  } catch (error) {
    console.error("[InterviewRoutes] Migrate guest error:", error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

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
      guestToken: bodyGuestToken = null,
      clientAnswers = [],
      targetMaxQuestions = null,
    } = body;

    if (!sessionId) {
      return c.json({ error: "Bad Request", message: "sessionId is required." }, 400);
    }

    const { guestToken: cookieGuestTok } = extractGuestCredentials(c, sessionId);
    const rawGuestToken =
      (c.req.header("x-guest-session-token") || "").trim() ||
      (typeof bodyGuestToken === "string" ? bodyGuestToken.trim() : "") ||
      cookieGuestTok ||
      "";
    const guestTokenHash = rawGuestToken.startsWith("gst_") ? await hashIdentifier(rawGuestToken) : null;

    // Inspect target session before merging to enforce subscription level/quota rules
    // (prevents bypassing Basic plan level restrictions by starting as guest and merging).
    const preMergeSession = await getSession(sessionId, c.env);
    if (!preMergeSession) {
      return c.json({ error: "Not Found", message: "Guest interview session not found." }, 404);
    }
    const preMergeIsCompleted = preMergeSession.status === "COMPLETED";
    if (!preMergeIsCompleted) {
      const targetLevel = normalizeExperienceLevel(preMergeSession.experienceLevel || preMergeSession.level || "beginner");
      const levelCheck = await checkExperienceLevelAccess({
        userId: userContext.userId,
        experienceLevel: targetLevel,
        env: c.env,
      });
      if (!levelCheck.allowed) {
        return c.json(
          {
            success: false,
            error: levelCheck.code,
            code: levelCheck.code,
            requiredPlan: levelCheck.requiredPlan,
            upgradeRequired: true,
            experienceLevel: levelCheck.experienceLevel,
            message: levelCheck.message,
          },
          levelCheck.status
        );
      }

      const mergeQuota = await reserveInterviewStart({
        userId: userContext.userId,
        sessionId,
        experienceLevel: targetLevel,
        env: c.env,
      });
      if (!mergeQuota.allowed) {
        return c.json(
          {
            success: false,
            error: mergeQuota.code,
            code: mergeQuota.code,
            requiredPlan: mergeQuota.requiredPlan,
            upgradeRequired: Boolean(mergeQuota.upgradeRequired),
            message: mergeQuota.message,
            entitlements: mergeQuota.entitlements,
          },
          mergeQuota.status
        );
      }
    }

    const merged = await mergeGuestInterviewSession({
      sessionId,
      guestId,
      guestTokenHash,
      userId: userContext.userId,
      user: userContext.user,
      clientAnswers,
      targetMaxQuestions,
      env: c.env,
    });

    if (!merged) {
      if (!preMergeIsCompleted) {
        await releaseInterviewStartReservation({ sessionId, reason: "merge_not_found", env: c.env }).catch(() => {});
      }
      return c.json({ error: "Not Found", message: "Guest interview session not found." }, 404);
    }
    if (merged.forbidden) {
      if (!preMergeIsCompleted) {
        await releaseInterviewStartReservation({ sessionId, reason: "merge_forbidden", env: c.env }).catch(() => {});
      }
      return c.json(
        {
          error: merged.expired ? "Unauthorized" : "Forbidden",
          message: merged.expired
            ? "Guest session credential expired."
            : "Valid guest session proof is required to merge this session.",
        },
        merged.expired ? 401 : 403
      );
    }
    if (!preMergeIsCompleted) {
      await confirmInterviewStartConsumed({ sessionId, env: c.env }).catch(() => {});
    }

    // Consume/clear HttpOnly guest credential cookie upon successful merge
    c.header(
      "Set-Cookie",
      buildClearCookieHeader(GUEST_COOKIE_NAME, { reqUrl: c.req.url, path: "/api", env: c.env })
    );

    // Re-acquire an active DO slot cleanly for Q2+ continuation (never migrate engines)
    let slotResult = null;
    try {
      const coordinator = getCoordinatorClient(c.env);
      slotResult = await coordinator.requestInterviewSlot({
        sessionId: merged.session.id,
        candidateId: merged.session.candidateId || userContext.userId,
        user: userContext.user,
        courseId: merged.session.courseId,
        moduleId: merged.session.moduleId,
        maxLeaseMs: Math.max(660000, ((merged.session.plannedDurationSeconds || 480) * 1000) + 180000),
        workersAiAvailable: Boolean(c.env?.AI),
        requiredEngine: merged.session.engine || null,
      });
      if (slotResult?.status === "ADMITTED") {
        merged.session.engine = merged.session.engine || slotResult.engine || "groq_legacy";
        merged.session.slotId = slotResult.slotId;
        merged.session.assignedKeyIndex = slotResult.assignedKeyIndex ?? null;
        merged.session.sessionLease = slotResult.sessionLease || null;
      }
    } catch (_) {}

    let mergedSessionPayload = merged.session;
    if (preMergeIsCompleted && mergedSessionPayload?.report) {
      const mergeEntitlements = await getUserEntitlements(userContext.userId, c.env, { skipReconcile: true });
      mergedSessionPayload = sanitizeSessionForEntitlements(mergedSessionPayload, mergeEntitlements);
    }

    return c.json({
      success: true,
      session: mergedSessionPayload,
      nextQuestion: merged.nextQuestion,
      slotStatus: slotResult?.status || "ADMITTED",
      engine: slotResult?.engine || merged.session.engine || "groq_legacy",
      slotId: slotResult?.slotId || merged.session.slotId || null,
      assignedKeyIndex: slotResult?.assignedKeyIndex ?? merged.session.assignedKeyIndex ?? null,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error("[InterviewRoutes] Merge guest error:", error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * Public Catalog & Metadata Edge/Isolate Cache Helper (C3)
 *
 * Strictly for non-personalized, static public metadata endpoints:
 *   - GET /api/interviews/catalog
 *   - GET /api/interviews/companies
 *   - GET /api/interviews/categories/:categoryId
 *   - GET /api/interviews/seo/manifest
 *   - GET /api/interviews/seo/page
 *
 * Uses Cloudflare-compliant Cache-Control (`public, max-age=300, s-maxage=3600, stale-while-revalidate=86400`)
 * plus safe isolate memoization and optional Cloudflare Cache API (`caches.default`) so repeat requests
 * avoid recomputation and serve directly from edge cache with `X-Cache: HIT`.
 */
const PUBLIC_METADATA_CACHE_CONTROL =
  "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";
const PUBLIC_METADATA_MAX_CACHE_ENTRIES = 250;
const publicMetadataJsonCache = new Map();

function getPublicMetadataCachedJson(cacheKey, computeFn) {
  if (publicMetadataJsonCache.has(cacheKey)) {
    return { body: publicMetadataJsonCache.get(cacheKey), hit: true };
  }
  const body = JSON.stringify(computeFn());
  if (publicMetadataJsonCache.size >= PUBLIC_METADATA_MAX_CACHE_ENTRIES) {
    const oldestKey = publicMetadataJsonCache.keys().next().value;
    if (oldestKey !== undefined) publicMetadataJsonCache.delete(oldestKey);
  }
  publicMetadataJsonCache.set(cacheKey, body);
  return { body, hit: false };
}

async function respondWithPublicMetadataCache(c, cacheKey, computeFn) {
  const edgeCache =
    typeof caches !== "undefined" && caches?.default ? caches.default : null;
  const reqUrl = c.req.url;
  const cacheReq = edgeCache ? new Request(reqUrl, { method: "GET" }) : null;

  if (edgeCache && cacheReq) {
    try {
      const matched = await edgeCache.match(cacheReq);
      if (matched) {
        const headers = new Headers(matched.headers);
        headers.set("X-Cache", "HIT-EDGE");
        return new Response(matched.body, { status: matched.status, headers });
      }
    } catch {
      // Fall through safely when Cache API is unavailable in local/test runtimes
    }
  }

  const { body, hit } = getPublicMetadataCachedJson(cacheKey, computeFn);
  const res = new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": PUBLIC_METADATA_CACHE_CONTROL,
      "CDN-Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Cache": hit ? "HIT-ISOLATE" : "MISS",
    },
  });

  if (edgeCache && cacheReq) {
    const putPromise = edgeCache.put(cacheReq, res.clone()).catch(() => {});
    try {
      if (typeof c.executionCtx?.waitUntil === "function") {
        c.executionCtx.waitUntil(putPromise);
      }
    } catch {
      // Hono throws when c.executionCtx is accessed in bare app.request() calls without ExecutionContext
    }
  }

  return res;
}

/**
 * Catalog & Expanded Discovery Endpoints (must sit BEFORE /:id)
 * GET /api/interviews/catalog
 * GET /api/interviews/categories/:categoryId
 * GET /api/interviews/companies
 * GET /api/interviews/questions
 */
interviewRouter.get("/catalog", async (c) => {
  return await respondWithPublicMetadataCache(c, "catalog:v1", () => {
    const catalog = getCatalogSummary();
    const bankStats = getExpandedBankStats();
    return {
      success: true,
      ...catalog,
      bankStats,
    };
  });
});

interviewRouter.get("/companies", async (c) => {
  const group = String(c.req.query("group") || "").trim().toLowerCase();
  const role = String(c.req.query("role") || "").trim();
  const cacheKey = `companies:v1:${group}:${role}`;
  return await respondWithPublicMetadataCache(c, cacheKey, () => {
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

    return {
      success: true,
      total: companies.length,
      disclaimer:
        "Independent company-specific interview practice simulations. PrepSpaces is not affiliated with any listed company.",
      companies,
    };
  });
});

interviewRouter.get("/categories/:categoryId", async (c) => {
  const categoryId = c.req.param("categoryId");
  const companyId = c.req.query("companyId") || null;
  const role = c.req.query("role") || null;

  if (!isValidCourseId(categoryId, companyId)) {
    return c.json(
      { error: "Not Found", message: `Unknown interview category '${categoryId}'.` },
      404
    );
  }
  const cacheKey = `category:v1:${categoryId}:${companyId || ""}:${role || ""}`;
  return await respondWithPublicMetadataCache(c, cacheKey, () => {
    const category = getCourseById(categoryId, companyId);
    return {
      success: true,
      category,
      roles: getRolesForConfig(category.id, companyId),
      rounds: getRoundsForConfig(category.id, companyId, role),
    };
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
interviewRouter.get("/seo/manifest", async (c) => {
  return await respondWithPublicMetadataCache(c, "seo:manifest:v1", () => ({
    success: true,
    ...getInterviewSeoManifest(),
  }));
});

/**
 * Public SEO / AEO / GEO Structured Page Content
 * GET /api/interviews/seo/page?path=/ai-interview/programming/java
 */
interviewRouter.get("/seo/page", async (c) => {
  const targetPath = (c.req.query("path") || "").trim();
  if (!targetPath) {
    return c.json({ success: false, error: "Query parameter 'path' is required." }, 400);
  }
  const resolved = getInterviewSeoPage(targetPath);
  if (!resolved) {
    return c.json({ success: false, error: "Interview SEO page not found.", path: targetPath }, 404);
  }
  if (resolved.isRedirectAlias) {
    c.header("Cache-Control", PUBLIC_METADATA_CACHE_CONTROL);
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
  return await respondWithPublicMetadataCache(c, `seo:page:v1:${targetPath}`, () => ({
    success: true,
    isRedirectAlias: false,
    redirectTo: null,
    page: resolved.page,
  }));
});

const PERS_COOKIE_NAME = "prepspaces_pers_tok";

function getCookieValue(c, name) {
  const raw = c.req.header("cookie") || "";
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    if (k === name) return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return null;
}

function sanitizeProfileForClient(profile) {
  if (!profile || typeof profile !== "object") return null;
  const { ownerTokenHash, ownerId, ...safe } = profile;
  return safe;
}

async function resolvePersonalizationOwner(c, userContext) {
  if (!userContext.isGuest && userContext.userId) {
    return {
      ownerId: userContext.userId,
      isGuest: false,
      guestToken: null,
      authorized: true,
    };
  }
  const explicitGuest = userContext.explicitGuestHeader;
  const headerToken = String(c.req.header("x-personalization-token") || "").trim();
  const cookieToken = getCookieValue(c, PERS_COOKIE_NAME);
  const suppliedToken = headerToken || cookieToken || null;
  return {
    ownerId: explicitGuest || null,
    isGuest: true,
    guestToken: suppliedToken,
    authorized: Boolean(explicitGuest),
  };
}

async function verifyGuestProfileAccess(stored, ownerInfo) {
  if (!stored) return false;
  if (!ownerInfo.isGuest) return stored.ownerId === ownerInfo.ownerId;
  if (!stored.ownerTokenHash || !ownerInfo.guestToken) return false;
  const suppliedHash = await hashIdentifier(ownerInfo.guestToken);
  return timingSafeEqual(stored.ownerTokenHash, suppliedHash);
}

/**
 * Phase 2: Analyze Resume (PDF/DOCX/TXT) + Job Description (paste or file upload).
 * Raw uploaded bytes are parsed strictly in memory and NEVER stored or logged.
 * POST /api/interviews/personalization/analyze
 */
interviewRouter.post("/personalization/analyze", async (c) => {
  c.header("Cache-Control", "no-store");
  c.header("Pragma", "no-cache");

  try {
    const userContext = await resolveInterviewUser(c);
    const ownerInfo = await resolvePersonalizationOwner(c, userContext);
    if (!ownerInfo.ownerId) {
      return c.json(
        {
          error: "Unauthorized",
          message: "Please sign in or provide a valid guest session ID to personalize your interview.",
        },
        401
      );
    }

    const rawIp = c.req.header("cf-connecting-ip") || "unknown";
    const ipHash = await hashIdentifier(`${rawIp}`);
    const rateCheck = await checkAndIncrementRateLimit(
      { namespace: "pers_analyze", key: `${ownerInfo.ownerId}:${ipHash}`, maxRequests: 15, windowSeconds: 3600 },
      c.env
    );
    if (!rateCheck.allowed) {
      return c.json(
        { error: "Too Many Requests", message: "Too many analysis requests. Please wait before trying again." },
        429
      );
    }

    const existing = await getResumeProfileRecord(ownerInfo.ownerId, c.env);
    if (existing && ownerInfo.isGuest) {
      const canAccess = await verifyGuestProfileAccess(existing, ownerInfo);
      if (!canAccess) {
        return c.json({ error: "Forbidden", message: "Not authorized to modify this profile." }, 403);
      }
    }

    const contentType = String(c.req.header("content-type") || "").toLowerCase();
    let resumeText = "";
    let resumeFormat = null;
    let jdText = "";
    let jdFormat = null;
    let roleHint = null;
    let difficultyHint = "adaptive";

    if (contentType.includes("multipart/form-data")) {
      const formData = await c.req.formData();
      const resumeFile = formData.get("resume");
      const jdFile = formData.get("jobDescriptionFile");
      const jdPaste = formData.get("jobDescriptionText");
      const resumePaste = formData.get("resumeText");
      roleHint = typeof formData.get("role") === "string" ? String(formData.get("role")).trim().slice(0, 80) : null;
      difficultyHint = typeof formData.get("difficulty") === "string" ? String(formData.get("difficulty")).trim().slice(0, 24) : "adaptive";

      if (resumeFile && typeof resumeFile === "object" && typeof resumeFile.arrayBuffer === "function") {
        if (resumeFile.size > MAX_UPLOAD_BYTES) {
          return c.json({ error: "Payload Too Large", code: "FILE_TOO_LARGE", message: "Resume file exceeds the 5 MB limit." }, 413);
        }
        const bytes = new Uint8Array(await resumeFile.arrayBuffer());
        const parsedResume = await parseUploadedDocument({
          bytes,
          filename: resumeFile.name || "",
          contentType: resumeFile.type || "",
          label: "resume",
          maxChars: MAX_RESUME_TEXT_CHARS,
        });
        resumeText = parsedResume.text;
        resumeFormat = parsedResume.format;
      } else if (typeof resumePaste === "string" && resumePaste.trim().length > 0) {
        resumeText = sanitizeDocumentText(resumePaste, MAX_RESUME_TEXT_CHARS);
        resumeFormat = "paste";
      }

      if (jdFile && typeof jdFile === "object" && typeof jdFile.arrayBuffer === "function") {
        if (jdFile.size > MAX_UPLOAD_BYTES) {
          return c.json({ error: "Payload Too Large", code: "FILE_TOO_LARGE", message: "Job description file exceeds the 5 MB limit." }, 413);
        }
        const bytes = new Uint8Array(await jdFile.arrayBuffer());
        const parsedJd = await parseUploadedDocument({
          bytes,
          filename: jdFile.name || "",
          contentType: jdFile.type || "",
          label: "job description",
          maxChars: MAX_JD_TEXT_CHARS,
        });
        jdText = parsedJd.text;
        jdFormat = parsedJd.format;
      } else if (typeof jdPaste === "string" && jdPaste.trim().length > 0) {
        jdText = sanitizeDocumentText(jdPaste, MAX_JD_TEXT_CHARS);
        jdFormat = "paste";
      }
    } else {
      const contentLen = Number(c.req.header("content-length") || 0);
      if (contentLen > 64 * 1024) {
        return c.json({ error: "Payload Too Large", message: "JSON request body exceeds 64 KB limit." }, 413);
      }
      const rawJsonText = await c.req.text();
      if (rawJsonText.length > 64 * 1024) {
        return c.json({ error: "Payload Too Large", message: "JSON request body exceeds 64 KB limit." }, 413);
      }
      let body = {};
      try { body = JSON.parse(rawJsonText); } catch {}
      if (typeof body.resumeText === "string" && body.resumeText.trim().length > 0) {
        resumeText = sanitizeDocumentText(body.resumeText, MAX_RESUME_TEXT_CHARS);
        resumeFormat = "paste";
      }
      if (typeof body.jobDescriptionText === "string" && body.jobDescriptionText.trim().length > 0) {
        jdText = sanitizeDocumentText(body.jobDescriptionText, MAX_JD_TEXT_CHARS);
        jdFormat = "paste";
      }
      roleHint = typeof body.role === "string" ? body.role.trim().slice(0, 80) : null;
      difficultyHint = typeof body.difficulty === "string" ? body.difficulty.trim().slice(0, 24) : "adaptive";
    }

    // Allow re-analyzing a new JD against an already-saved resume (without re-uploading the resume)
    let analysis;
    if (!resumeText && existing?.resume && jdText) {
      const jd = extractJobDescriptionDeterministically(jdText);
      const comparison = compareResumeToJobDescription(existing.resume, jd);
      const blueprint = buildPersonalizedInterviewBlueprint({
        resume: existing.resume,
        jd,
        comparison,
        difficulty: difficultyHint,
        role: roleHint,
      });
      analysis = {
        ...existing,
        analyzedAt: Date.now(),
        sourceMeta: {
          ...(existing.sourceMeta || {}),
          jdFormat: jdFormat || "paste",
          rawFilesStored: false,
        },
        jobDescription: jd,
        comparison,
        blueprint,
      };
    } else if (!resumeText && !jdText) {
      return c.json(
        {
          error: "Bad Request",
          code: "MISSING_INPUT",
          message: "Please upload a resume (PDF, DOCX, or TXT) or paste a job description.",
        },
        400
      );
    } else {
      analysis = await analyzeResumeAndJobDescription({
        resumeText,
        jdText,
        role: roleHint,
        difficulty: difficultyHint,
        resumeFormat: resumeFormat || (resumeText ? "paste" : "none"),
        jdFormat,
        env: c.env,
      });
    }

    let issuedGuestToken = null;
    let ownerTokenHash = existing?.ownerTokenHash || null;
    if (ownerInfo.isGuest && !ownerTokenHash) {
      const rawBytes = new Uint8Array(24);
      crypto.getRandomValues(rawBytes);
      issuedGuestToken = `pst_${Array.from(rawBytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
      ownerTokenHash = await hashIdentifier(issuedGuestToken);
    }

    const record = {
      ...analysis,
      ownerId: ownerInfo.ownerId,
      ownerTokenHash,
      updatedAt: Date.now(),
    };
    const ttlSeconds = ownerInfo.isGuest ? 60 * 60 * 24 : 60 * 60 * 24 * 7;
    await saveResumeProfileRecord(ownerInfo.ownerId, record, c.env, ttlSeconds);

    if (issuedGuestToken) {
      c.header(
        "Set-Cookie",
        buildCookieHeader(PERS_COOKIE_NAME, issuedGuestToken, {
          reqUrl: c.req.url,
          maxAgeSeconds: ttlSeconds,
          path: "/api",
          env: c.env,
        })
      );
    }

    return c.json(
      {
        success: true,
        profile: sanitizeProfileForClient(record),
        ...(issuedGuestToken ? { personalizationToken: issuedGuestToken } : {}),
      },
      200
    );
  } catch (error) {
    if (error instanceof DocumentParseError) {
      return c.json(
        {
          error: error.code,
          code: error.code,
          message: error.message,
        },
        error.status || 400
      );
    }
    console.error("[InterviewRoutes] Personalization analyze error:", error?.name || "Error");
    return c.json(
      {
        error: "Internal Server Error",
        message: "Failed to analyze the uploaded document. Please try again.",
      },
      500
    );
  }
});

/**
 * Phase 2: Retrieve caller's private structured Resume + JD profile.
 * GET /api/interviews/personalization
 */
interviewRouter.get("/personalization", async (c) => {
  c.header("Cache-Control", "no-store");
  c.header("Pragma", "no-cache");

  const userContext = await resolveInterviewUser(c);
  const ownerInfo = await resolvePersonalizationOwner(c, userContext);
  if (!ownerInfo.ownerId) {
    return c.json({ success: true, exists: false, profile: null }, 200);
  }

  const stored = await getResumeProfileRecord(ownerInfo.ownerId, c.env);
  if (!stored) {
    return c.json({ success: true, exists: false, profile: null }, 200);
  }

  const allowed = await verifyGuestProfileAccess(stored, ownerInfo);
  if (!allowed) {
    return c.json({ error: "Forbidden", message: "Not authorized to access this resume profile." }, 403);
  }

  return c.json({
    success: true,
    exists: true,
    profile: sanitizeProfileForClient(stored),
  });
});

/**
 * Phase 2: Permanently delete caller's uploaded resume profile and extracted data.
 * DELETE /api/interviews/personalization
 */
interviewRouter.delete("/personalization", async (c) => {
  c.header("Cache-Control", "no-store");
  c.header("Pragma", "no-cache");

  const userContext = await resolveInterviewUser(c);
  const ownerInfo = await resolvePersonalizationOwner(c, userContext);
  if (!ownerInfo.ownerId) {
    return c.json({ error: "Unauthorized", message: "Authentication required to delete resume data." }, 401);
  }

  const stored = await getResumeProfileRecord(ownerInfo.ownerId, c.env);
  if (stored) {
    const allowed = await verifyGuestProfileAccess(stored, ownerInfo);
    if (!allowed) {
      return c.json({ error: "Forbidden", message: "Not authorized to delete this resume profile." }, 403);
    }
  }

  await deleteResumeProfileRecord(ownerInfo.ownerId, c.env);

  // Also clear personalization metadata on any active owned sessions
  try {
    const idx = await getUserSessionsIndex(ownerInfo.ownerId, c.env);
    for (const meta of (Array.isArray(idx) ? idx : []).slice(0, 10)) {
      const sid = typeof meta === "string" ? meta : meta?.id || meta?.sessionId;
      if (!sid) continue;
      const sess = await getInterviewSessionRecord(sid, c.env);
      if (sess && sess.personalizationMeta && (sess.ownerAuthUserId === ownerInfo.ownerId || sess.guestSessionId === ownerInfo.ownerId)) {
        sess.personalizationMeta = { deleted: true, deletedAt: Date.now() };
        sess.personalizedPool = [];
        if (Array.isArray(sess.questions)) {
          sess.questions = sess.questions.map((q) => {
            if (!q?.personalizationContext) return q;
            const { personalizationContext, ...rest } = q;
            return rest;
          });
        }
        if (sess.currentQuestion?.personalizationContext) {
          const { personalizationContext, ...restCur } = sess.currentQuestion;
          sess.currentQuestion = restCur;
        }
        await saveInterviewSessionRecord(sess, c.env);
      }
    }
  } catch {}

  if (ownerInfo.isGuest) {
    c.header(
      "Set-Cookie",
      buildClearCookieHeader(PERS_COOKIE_NAME, { reqUrl: c.req.url, path: "/api", env: c.env })
    );
  }

  return c.json({
    success: true,
    deleted: true,
    message: "Your resume and extracted personalization data have been permanently deleted.",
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
      companyId = null,
      moduleId = null,
      topicId = null,
      subtopicId = null,
      role,
      interviewCategory = null,
      followUpsEnabled = true,
      maxFollowUpsPerQuestion = 1,
      maxTotalFollowUps = 2,
      level = null,
      experienceLevel = null,
      difficulty = null,
      interviewRound = null,
      maxQuestions = 7,
      durationSeconds = 180,
      sprintMode = false,
      focusQuestion = null,
      usePersonalization = false,
      guestMode = null,
      proctoringPolicy = null,
    } = body;
    const requestedCategory = categoryId || courseId || "ai-engineering";
    const requestedModule = moduleId || topicId || "all";

    let dynamicCourseObj = null;
    const isKnownStatic = isValidCourseId(requestedCategory, companyId);

    if (!isKnownStatic) {
      // Check Cloudflare Worker ASSETS dynamic course catalog (/api/courses/:courseId) only — never trust arbitrary client course definitions (F-11)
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
          courseTitle: assetsMeta.title || assetsMeta.name,
          courseDescription: assetsMeta.description,
          category: assetsMeta.category,
          modules: assetsModules,
          role: typeof role === "string" ? role.slice(0, 80) : undefined,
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
    const hasExplicitLevel =
      (experienceLevel !== null && experienceLevel !== undefined && String(experienceLevel).trim() !== "") ||
      (level !== null && level !== undefined && String(level).trim() !== "");
    const effectiveRawLevel = hasExplicitLevel ? (experienceLevel || level) : "beginner";
    const requestedNormalizedLevel = normalizeExperienceLevel(effectiveRawLevel);
    if (userContext.isGuest && requestedNormalizedLevel !== "beginner") {
      return c.json(
        {
          success: false,
          error: "LEVEL_LOCKED",
          code: "LEVEL_LOCKED",
          requiredPlan: "premium",
          upgradeRequired: true,
          experienceLevel: requestedNormalizedLevel,
          message: "Only Beginner preview interviews are available without a Premium subscription. Sign in and upgrade to unlock Intermediate, Advanced, and Expert levels.",
        },
        403
      );
    }
    if (!userContext.isGuest && userContext.userId) {
      const levelCheck = await checkExperienceLevelAccess({
        userId: userContext.userId,
        experienceLevel: requestedNormalizedLevel,
        env: c.env,
      });
      if (!levelCheck.allowed) {
        return c.json(
          {
            success: false,
            error: levelCheck.code,
            code: levelCheck.code,
            requiredPlan: levelCheck.requiredPlan,
            upgradeRequired: true,
            experienceLevel: levelCheck.experienceLevel,
            message: levelCheck.message,
            entitlements: levelCheck.entitlements,
          },
          levelCheck.status
        );
      }
    }
    const deviceId = String(c.req.header("x-device-id") || body.deviceId || "").trim().slice(0, 64) || null;
    // Rely strictly on Cloudflare trusted cf-connecting-ip (never fallback to spoofable x-forwarded-for)
    const rawIp = c.req.header("cf-connecting-ip") || "unknown";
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

    // Load owner-verified personalization profile ONLY when caller explicitly opted in
    let personalizationProfile = null;
    if (usePersonalization) {
      const ownerInfo = await resolvePersonalizationOwner(c, userContext);
      if (ownerInfo.ownerId) {
        const storedProfile = await getResumeProfileRecord(ownerInfo.ownerId, c.env);
        if (storedProfile && (await verifyGuestProfileAccess(storedProfile, ownerInfo))) {
          personalizationProfile = storedProfile;
        }
      }
    }

    // Optional Phase 3 proctoring policy validation (defaults to all active sensors disabled)
    let validatedProctoringPolicy = null;
    if (proctoringPolicy !== null && proctoringPolicy !== undefined) {
      const policyCheck = normalizeProctoringPolicy(proctoringPolicy, { strict: true });
      if (!policyCheck.valid) {
        return c.json(
          {
            error: "Bad Request",
            message: "Invalid proctoringPolicy configuration.",
            details: policyCheck.errors,
          },
          400
        );
      }
      validatedProctoringPolicy = policyCheck.policy;
    }

    const createdSessionWithToken = await createSession({
      userId: userContext.userId,
      user: userContext.user,
      isGuest: enforceGuestGate,
      ownerAuthUserId: !userContext.isGuest ? userContext.userId : null,
      guestSessionId: userContext.explicitGuestHeader || null,
      courseId: courseObj.id,
      courseObj: dynamicCourseObj,
      companyId: resolvedCompanyId,
      moduleId: requestedModule,
      subtopicId,
      role: (typeof role === "string" && role.trim().slice(0, 80)) || (courseObj.companyName ? `${courseObj.companyName} Mock Interview` : `${courseObj.title} Mock Interview`),
      interviewCategory,
      followUpsEnabled,
      maxFollowUpsPerQuestion,
      maxTotalFollowUps,
      level: requestedNormalizedLevel,
      experienceLevel: requestedNormalizedLevel,
      difficulty,
      interviewRound,
      maxQuestions,
      durationSeconds,
      sprintMode: Boolean(sprintMode),
      deviceId,
      ipHash,
      focusQuestion:
        typeof focusQuestion === "string"
          ? focusQuestion.replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, 300)
          : null,
      personalizationProfile,
      proctoringPolicy: validatedProctoringPolicy,
      env: c.env,
    });

    if (!userContext.isGuest && userContext.userId) {
      markFirstInterviewStartedForReengagement(userContext.userId, c.env).catch(() => {});
    }

    const { _issuedGuestToken, ...safeCreatedSession } = createdSessionWithToken;

    if (_issuedGuestToken && safeCreatedSession?.id) {
      c.header(
        "Set-Cookie",
        buildCookieHeader(GUEST_COOKIE_NAME, `${safeCreatedSession.id}:${_issuedGuestToken}`, {
          reqUrl: c.req.url,
          maxAgeSeconds: 7200,
          path: "/api",
          env: c.env,
        })
      );
    }

    return c.json(
      {
        success: true,
        session: sanitizeSessionForClient(safeCreatedSession),
        ...(_issuedGuestToken ? { guestToken: _issuedGuestToken } : {}),
        currentQuestion: safeCreatedSession.questions[0] || null,
        isGuest: Boolean(safeCreatedSession.isGuest),
      },
      201
    );
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error("[InterviewRoutes] Create session error:", error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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

    let responseSession = session;
    if (!requester.isGuest && requester.userId && (session.report || (Array.isArray(session.answers) && session.answers.length > 0))) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      responseSession = sanitizeSessionForEntitlements(session, entitlements);
    }

    const currentIdx = responseSession.currentQuestionIndex || 0;
    const currentQ = responseSession.activeFollowUp || responseSession.questions[currentIdx] || null;

    return c.json({
      success: true,
      session: sanitizeSessionForClient(responseSession),
      currentQuestion: currentQ,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Get session '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * 3. Start the interview session (Centralized slot allocation & FIFO waiting queue)
 * POST /api/interviews/:id/start
 */
interviewRouter.post("/:id/start", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const { session, errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    if (session.status === "COMPLETED") {
      return c.json(
        { error: "Conflict", message: "Completed interview sessions cannot be restarted." },
        409
      );
    }

    const startBody = await c.req.json().catch(() => ({}));
    const rawInstanceId =
      c.req.header("x-client-instance-id") ||
      (typeof startBody?.clientInstanceId === "string" ? startBody.clientInstanceId : null);
    const clientInstanceId = normalizeClientInstanceId(rawInstanceId);
    const requestedMode =
      startBody?.mode === "text" || startBody?.mode === "voice" ? startBody.mode : null;

    // Server-side consent enforcement for monitored Voice/Video starts
    const bodyConsentObj =
      startBody?.integrityConsent && typeof startBody.integrityConsent === "object"
        ? startBody.integrityConsent
        : null;
    const consentGrantedNow = bodyConsentObj?.granted === true;
    const consentAlreadyGranted = session.integrityConsent?.granted === true;
    const explicitConsentRefusal = bodyConsentObj?.granted === false;

    if ((requestedMode === "voice" && !consentGrantedNow && !consentAlreadyGranted) || (requestedMode !== "text" && explicitConsentRefusal)) {
      return c.json(
        {
          success: false,
          error: "CONSENT_REQUIRED",
          consentRequired: true,
          message: "Explicit session integrity monitoring consent is required before starting a Voice/Video interview.",
        },
        403
      );
    }

    if (clientInstanceId) {
      const claim = await validateAndClaimClientInstance({
        sessionId,
        clientInstanceId,
        mode: requestedMode,
        env: c.env,
      });
      if (!claim.allowed) {
        return c.json(
          {
            success: false,
            error: claim.code || "SESSION_CONFLICT",
            conflict: true,
            message: claim.message,
          },
          claim.status || 409
        );
      }
    }

    if (bodyConsentObj) {
      await recordIntegrityConsent({
        sessionId,
        granted: Boolean(bodyConsentObj.granted),
        mode: requestedMode,
        version: bodyConsentObj.version || INTEGRITY_CONSENT_VERSION,
        env: c.env,
      }).catch(() => {});
    }

    // Enforce subscription level before entering slot queue or deducting any quota
    if (session.status !== "ACTIVE") {
      const startNormalizedLevel = normalizeExperienceLevel(session.experienceLevel || session.level || "beginner");
      if (session.ownerType === "authenticated" && session.ownerAuthUserId) {
        const levelCheck = await checkExperienceLevelAccess({
          userId: session.ownerAuthUserId,
          experienceLevel: startNormalizedLevel,
          env: c.env,
        });
        if (!levelCheck.allowed) {
          return c.json(
            {
              success: false,
              error: levelCheck.code,
              code: levelCheck.code,
              requiredPlan: levelCheck.requiredPlan,
              upgradeRequired: true,
              experienceLevel: levelCheck.experienceLevel,
              message: levelCheck.message,
              entitlements: levelCheck.entitlements,
            },
            levelCheck.status
          );
        }
      } else if (startNormalizedLevel !== "beginner") {
        return c.json(
          {
            success: false,
            error: "LEVEL_LOCKED",
            code: "LEVEL_LOCKED",
            requiredPlan: "premium",
            upgradeRequired: true,
            experienceLevel: startNormalizedLevel,
            message: "Only Beginner preview interviews are available without a Premium subscription.",
          },
          403
        );
      }
    }

    // Request an interview slot through Distributed Coordinator (Durable Object in Cloudflare)
    const coordinator = getCoordinatorClient(c.env);
    const slotResult = await coordinator.requestInterviewSlot({
      sessionId,
      candidateId: session.candidateId || session.userId,
      user: session.user,
      courseId: session.courseId,
      moduleId: session.moduleId,
      maxLeaseMs: Math.max(660000, ((session.plannedDurationSeconds || 480) * 1000) + 180000),
      workersAiAvailable: Boolean(c.env?.AI),
      requiredEngine: session.engine || null,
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
        waitingStatus: slotResult.waitingStatus || "WAITING",
        ticketId: slotResult.ticketId || null,
        queuePosition: slotResult.queuePosition,
        candidatesAhead: slotResult.candidatesAhead ?? Math.max(0, (slotResult.queuePosition || 1) - 1),
        queueTotal: slotResult.queueTotal,
        estimatedWaitSeconds: slotResult.estimatedWaitSeconds,
        message: slotResult.message,
      });
    }

    // slotResult.status === "ADMITTED"
    // Atomically reserve interview credit ONLY after slot admission (never charges previews/queued/failed starts).
    const isAuthSession = session.ownerType === "authenticated" && Boolean(session.ownerAuthUserId);
    let quotaReservation = null;
    if (isAuthSession) {
      quotaReservation = await reserveInterviewStart({
        userId: session.ownerAuthUserId,
        sessionId,
        experienceLevel: session.experienceLevel || session.level || "beginner",
        env: c.env,
      });
      if (!quotaReservation.allowed) {
        await coordinator.releaseInterviewSlot({ sessionId }).catch(() => {});
        await releaseClientInstance({ sessionId, clientInstanceId, env: c.env }).catch(() => {});
        return c.json(
          {
            success: false,
            error: quotaReservation.code,
            code: quotaReservation.code,
            requiredPlan: quotaReservation.requiredPlan,
            upgradeRequired: Boolean(quotaReservation.upgradeRequired),
            message: quotaReservation.message,
            entitlements: quotaReservation.entitlements,
          },
          quotaReservation.status
        );
      }
    }

    let started;
    try {
      started = await startSession(sessionId, c.env, {
        engine: slotResult.engine || "groq_legacy",
        slotId: slotResult.slotId,
        assignedKeyIndex: slotResult.assignedKeyIndex ?? null,
        ticketId: slotResult.ticketId || null,
        sessionLease: slotResult.sessionLease || null,
      });
      if (!started || started.status !== "ACTIVE") {
        throw new Error("Interview session failed to transition to ACTIVE state.");
      }
    } catch (startErr) {
      if (isAuthSession && quotaReservation && !quotaReservation.alreadyCharged) {
        await releaseInterviewStartReservation({
          sessionId,
          reason: startErr?.message || "start_session_failed",
          env: c.env,
        }).catch(() => {});
      }
      await coordinator.releaseInterviewSlot({ sessionId }).catch(() => {});
      throw startErr;
    }

    if (isAuthSession) {
      await confirmInterviewStartConsumed({ sessionId, env: c.env }).catch(() => {});
    }

    return c.json({
      success: true,
      status: "ADMITTED",
      engine: started.engine || slotResult.engine || "groq_legacy",
      slotId: slotResult.slotId,
      assignedKeyIndex: slotResult.assignedKeyIndex ?? null,
      ticketId: slotResult.ticketId || null,
      sessionLease: slotResult.sessionLease || null,
      role: slotResult.role,
      session: sanitizeSessionForClient(started),
      currentQuestion: started.questions[started.currentQuestionIndex || 0],
      ...(quotaReservation?.entitlements ? { entitlements: quotaReservation.entitlements } : {}),
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Start session '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * Check Queue Status & Auto-Admit Polling Endpoint
 * GET /api/interviews/:id/queue-status
 */
interviewRouter.get("/:id/queue-status", async (c) => {
  const sessionId = c.req.param("id");
  c.header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  c.header("Pragma", "no-cache");
  try {
    const { session, errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    const coordinator = getCoordinatorClient(c.env);
    const queueStatus = await coordinator.getQueueStatus(sessionId);

    if (queueStatus.status === "ADMITTED") {
      let activeSession = session;
      let queueEntitlements = null;
      if (session.status !== "ACTIVE" || !session.slotId || !session.engine) {
        const isAuthSession = session.ownerType === "authenticated" && Boolean(session.ownerAuthUserId);
        const queueNormalizedLevel = normalizeExperienceLevel(session.experienceLevel || session.level || "beginner");
        let quotaReservation = null;
        if (!isAuthSession && session.status !== "ACTIVE" && queueNormalizedLevel !== "beginner") {
          await coordinator.releaseInterviewSlot({ sessionId }).catch(() => {});
          return c.json(
            {
              success: false,
              status: "DENIED",
              error: "LEVEL_LOCKED",
              code: "LEVEL_LOCKED",
              requiredPlan: "premium",
              upgradeRequired: true,
              experienceLevel: queueNormalizedLevel,
              message: "Only Beginner preview interviews are available without a Premium subscription.",
            },
            403
          );
        }
        if (isAuthSession && session.status !== "ACTIVE") {
          quotaReservation = await reserveInterviewStart({
            userId: session.ownerAuthUserId,
            sessionId,
            experienceLevel: queueNormalizedLevel,
            env: c.env,
          });
          if (!quotaReservation.allowed) {
            await coordinator.releaseInterviewSlot({ sessionId }).catch(() => {});
            return c.json(
              {
                success: false,
                status: "DENIED",
                error: quotaReservation.code,
                code: quotaReservation.code,
                requiredPlan: quotaReservation.requiredPlan,
                upgradeRequired: Boolean(quotaReservation.upgradeRequired),
                message: quotaReservation.message,
                entitlements: quotaReservation.entitlements,
              },
              quotaReservation.status
            );
          }
          queueEntitlements = quotaReservation.entitlements || null;
        }
        try {
          activeSession = await startSession(sessionId, c.env, {
            engine: queueStatus.engine || "groq_legacy",
            slotId: queueStatus.slotId,
            assignedKeyIndex: queueStatus.assignedKeyIndex ?? null,
            ticketId: queueStatus.ticketId || null,
            sessionLease: queueStatus.sessionLease || null,
          });
          if (!activeSession || activeSession.status !== "ACTIVE") {
            throw new Error("Queued interview session failed to transition to ACTIVE state.");
          }
          if (isAuthSession) {
            await confirmInterviewStartConsumed({ sessionId, env: c.env }).catch(() => {});
          }
        } catch (startErr) {
          if (isAuthSession && quotaReservation && !quotaReservation.alreadyCharged) {
            await releaseInterviewStartReservation({
              sessionId,
              reason: startErr?.message || "queue_admit_start_failed",
              env: c.env,
            }).catch(() => {});
          }
          await coordinator.releaseInterviewSlot({ sessionId }).catch(() => {});
          throw startErr;
        }
      }
      return c.json({
        success: true,
        status: "ADMITTED",
        engine: activeSession.engine || queueStatus.engine || "groq_legacy",
        slotId: queueStatus.slotId,
        assignedKeyIndex: queueStatus.assignedKeyIndex ?? null,
        ticketId: queueStatus.ticketId || null,
        sessionLease: queueStatus.sessionLease || null,
        session: sanitizeSessionForClient(activeSession),
        currentQuestion: activeSession.questions[activeSession.currentQuestionIndex || 0],
        ...(queueEntitlements ? { entitlements: queueEntitlements } : {}),
      });
    }

    return c.json({
      success: true,
      ...queueStatus,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Queue status error for '${sessionId}':`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * Active Candidate / Queue Heartbeat Endpoint (prevents abandonment reaping)
 * POST /api/interviews/:id/heartbeat
 */
interviewRouter.post("/:id/heartbeat", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const { session, errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    if (session.status === "COMPLETED") {
      return c.json({ error: "Conflict", message: "Completed session cannot send heartbeats." }, 409);
    }

    const hbBody = await c.req.json().catch(() => ({}));
    const rawInstanceId =
      c.req.header("x-client-instance-id") ||
      (typeof hbBody?.clientInstanceId === "string" ? hbBody.clientInstanceId : null);
    const clientInstanceId = normalizeClientInstanceId(rawInstanceId);

    if (clientInstanceId) {
      const claim = await validateAndClaimClientInstance({
        sessionId,
        clientInstanceId,
        env: c.env,
      });
      if (!claim.allowed) {
        return c.json(
          {
            success: false,
            error: claim.code || "SESSION_CONFLICT",
            conflict: true,
            message: claim.message,
          },
          claim.status || 409
        );
      }
    }

    const coordinator = getCoordinatorClient(c.env);
    const hb = await coordinator.heartbeat({ sessionId });
    return c.json({
      success: true,
      ...hb,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Heartbeat error '${sessionId}':`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * Leave Queue / Cancel Waiting
 * POST /api/interviews/:id/leave-queue
 */
interviewRouter.post("/:id/leave-queue", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const { errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    const leaveBody = await c.req.json().catch(() => ({}));
    const shouldReleaseInstance =
      c.req.header("x-release-instance") === "1" || Boolean(leaveBody?.releaseInstance);
    const rawInstanceId =
      c.req.header("x-client-instance-id") ||
      (typeof leaveBody?.clientInstanceId === "string" ? leaveBody.clientInstanceId : null);
    if (shouldReleaseInstance) {
      await releaseClientInstance({
        sessionId,
        clientInstanceId: rawInstanceId,
        env: c.env,
      }).catch(() => {});
    }

    const coordinator = getCoordinatorClient(c.env);
    const result = await coordinator.releaseInterviewSlot({ sessionId });
    return c.json({
      success: true,
      message: "Session removed from waiting queue.",
      result,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Leave queue error '${sessionId}':`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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
      submissionIdempotencyKey = null,
      timedOut = false,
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
      parentQuestionId,
      followUpQuestionText,
      answerStatus,
      technicalFailureReason,
      category,
      skipFollowUp: Boolean(skipFollowUp),
      remainingSeconds,
      submissionIdempotencyKey: submissionIdempotencyKey || c.req.header("x-idempotency-key") || null,
      timedOut: Boolean(timedOut),
      bypassGuestCap: !userContext.isGuest,
      env: c.env,
    });

    if (!result) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    if (result.minTimeRejected) {
      return c.json(
        {
          success: false,
          error: result.error || "MIN_RESPONSE_TIME_NOT_MET",
          message: result.message || "Please spend at least 30 seconds answering this question before submitting.",
          remainingMinSeconds: result.remainingMinSeconds,
          minResponseTimeSeconds: result.minResponseTimeSeconds || 30,
        },
        400
      );
    }

    if (result.skipRejected) {
      return c.json(
        {
          success: false,
          error: result.error || "SKIP_NOT_ALLOWED",
          message: result.message || "Questions cannot be skipped before the 60-second window finishes.",
        },
        400
      );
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

    // Immediately release guest DO active slot once Q1 preview gate is reached (no 60s idle leak)
    if (result.guestAuthRequired) {
      try {
        await coordinator.releaseInterviewSlot({ sessionId });
      } catch (_) {}
    }

    // Preserve full Guest Q1 preview feedback; enforce Basic redaction strictly for authenticated Basic users.
    let responseSession = result.session;
    let responseEvaluation = result.evaluation;
    let responseReport = result.report || null;
    if (!requester.isGuest && requester.userId) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      responseSession = sanitizeSessionForEntitlements(result.session, entitlements);
      if (!entitlements.reportPermissions.detailedReport) {
        responseEvaluation = sanitizeEvaluationForBasic(result.evaluation);
      }
      if (responseReport) {
        responseReport = applyReportEntitlements(responseReport, entitlements);
      }
    }

    return c.json({
      success: true,
      session: sanitizeSessionForClient(responseSession),
      nextQuestion: result.nextQuestion,
      evaluation: responseEvaluation,
      report: responseReport,
      guestAuthRequired: Boolean(result.guestAuthRequired),
      sprintMilestoneReached: Boolean(result.sprintMilestoneReached),
      notificationMessage: result.evaluation?.notificationMessage || null,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Submit answer '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * Extend session capacity ("Keep going" after Question 3 sprint)
 * POST /api/interviews/:id/extend
 */
interviewRouter.post("/:id/extend", async (c) => {
  const sessionId = c.req.param("id");
  const { session: ownedSession, errorResponse } = await loadOwnedSession(c, sessionId, { requireAuth: true });
  if (errorResponse) return errorResponse;

  if (ownedSession.status !== "ACTIVE") {
    return c.json(
      {
        error: "Conflict",
        code: "SESSION_NOT_ACTIVE",
        message:
          ownedSession.status === "COMPLETED"
            ? "Completed interview sessions cannot be extended."
            : "Interview session must be started and active before it can be extended.",
      },
      409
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
  try {
    const coordinator = getCoordinatorClient(c.env);
    await coordinator.updateSessionLease({
      sessionId,
      maxLeaseMs: Math.max(660000, ((extended.session?.durationSeconds || 480) * 1000) + 180000),
    });
  } catch (_) {}
  return c.json({
    success: true,
    session: sanitizeSessionForClient(extended.session),
    nextQuestion: extended.nextQuestion,
    addedQuestions: extended.addedQuestions || [],
    unlockedQuestions: extended.unlockedQuestions || [],
  });
});

/**
 * Standalone direct answer evaluation using Groq (llama-3.3-70b-versatile)
 * POST /api/interviews/evaluate
 * Requires authenticated user OR valid owned interview session (with guest Q1 cap & replay prevention).
 */
interviewRouter.post("/evaluate", async (c) => {
  try {
    const contentLen = Number(c.req.header("content-length") || 0);
    if (contentLen > 32768) {
      return c.json({ error: "Payload Too Large", message: "Evaluation payload exceeds 32 KB limit." }, 413);
    }

    const rawText = await c.req.text();
    if (rawText.length > 32768) {
      return c.json({ error: "Payload Too Large", message: "Evaluation payload exceeds 32 KB limit." }, 413);
    }

    let body = {};
    try {
      body = rawText ? JSON.parse(rawText) : {};
    } catch {
      return c.json({ error: "Bad Request", message: "Invalid JSON payload." }, 400);
    }

    const requester = await resolveInterviewUser(c);
    const rawIp = c.req.header("cf-connecting-ip") || "unknown";
    const ipHash = await hashIdentifier(rawIp);

    const { question, transcript, inputMode = "voice", interviewContext = null, sessionId = null } = body;
    if (!question || typeof question !== "object") {
      return c.json({ error: "Bad Request", message: "Valid question object is required." }, 400);
    }
    const qText = String(question.questionText || question.question || "").trim();
    if (!qText || qText.length > 1500) {
      return c.json({ error: "Bad Request", message: "Question text must be 1 to 1500 characters." }, 400);
    }
    if (typeof transcript !== "string" || transcript.trim().length < 1 || transcript.length > 12000) {
      return c.json({ error: "Bad Request", message: "Transcript must be 1 to 12000 characters." }, 400);
    }

    let ownedSession = null;
    if (sessionId) {
      const owned = await loadOwnedSession(c, String(sessionId));
      if (owned.errorResponse) return owned.errorResponse;
      ownedSession = owned.session;
    } else if (requester.isGuest || !requester.userId) {
      return c.json(
        {
          error: "Unauthorized",
          message: "Authentication or a valid owned interview session credential is required to evaluate answers.",
        },
        401
      );
    }

    if (ownedSession) {
      if (ownedSession.status === "PENDING") {
        const evalLevel = normalizeExperienceLevel(ownedSession.experienceLevel || ownedSession.level || "beginner");
        const isGuestEval = requester.isGuest || ownedSession.ownerType === "guest" || !ownedSession.ownerAuthUserId;
        if (isGuestEval && evalLevel !== "beginner") {
          return c.json(
            {
              success: false,
              error: "LEVEL_LOCKED",
              code: "LEVEL_LOCKED",
              requiredPlan: "premium",
              upgradeRequired: true,
              experienceLevel: evalLevel,
              message: "Only Beginner preview interviews are available without a Premium subscription.",
            },
            403
          );
        }
        if (!requester.isGuest && requester.userId) {
          const levelCheck = await checkExperienceLevelAccess({
            userId: requester.userId,
            experienceLevel: evalLevel,
            env: c.env,
          });
          if (!levelCheck.allowed) {
            return c.json(
              {
                success: false,
                error: levelCheck.code,
                code: levelCheck.code,
                requiredPlan: levelCheck.requiredPlan,
                upgradeRequired: true,
                experienceLevel: levelCheck.experienceLevel,
                message: levelCheck.message,
              },
              levelCheck.status
            );
          }
        }
      }
      const targetQuestionId = String(question.id || "");
      const validQuestionIds = new Set(
        [
          ...(ownedSession.questions || []).map((q) => String(q?.id || "")),
          ownedSession.activeFollowUp?.id ? String(ownedSession.activeFollowUp.id) : "",
        ].filter(Boolean)
      );
      if (targetQuestionId && validQuestionIds.size > 0 && !validQuestionIds.has(targetQuestionId)) {
        return c.json({ error: "Forbidden", message: "Question does not belong to this interview session." }, 403);
      }
      if (requester.isGuest) {
        const q1Id = String(ownedSession.questions?.[0]?.id || "");
        if (targetQuestionId && q1Id && targetQuestionId !== q1Id) {
          return c.json(
            { error: "Forbidden", requiresAuth: true, message: "Guest preview supports evaluating Question 1 only." },
            403
          );
        }
        const guestSessRl = await checkAndIncrementRateLimit(
          { namespace: "eval_guest_sess", key: ownedSession.id, maxRequests: 1, windowSeconds: 7200 },
          c.env
        );
        if (!guestSessRl.allowed) {
          return c.json(
            {
              error: "Too Many Requests",
              message: "Guest evaluation limit reached for this session. Sign in to continue.",
              retryAfterSeconds: guestSessRl.retryAfterSeconds,
            },
            429
          );
        }
      }
    }

    // Per-client rate limiting & replay prevention
    const clientBucketKey = requester.isGuest ? `ip:${ipHash}` : `usr:${requester.userId}`;
    const rateCheck = await checkAndIncrementRateLimit(
      {
        namespace: "eval_client_min",
        key: clientBucketKey,
        maxRequests: requester.isGuest ? 4 : 10,
        windowSeconds: 60,
      },
      c.env
    );
    if (!rateCheck.allowed) {
      return c.json(
        {
          error: "Too Many Requests",
          message: "Too many evaluation requests. Please wait before retrying.",
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        429
      );
    }

    const replayDigest = await hashIdentifier(`${clientBucketKey}:${qText}:${transcript.trim()}`);
    const replayCheck = await checkAndIncrementRateLimit(
      { namespace: "eval_replay", key: replayDigest, maxRequests: 1, windowSeconds: 300 },
      c.env
    );
    if (!replayCheck.allowed) {
      return c.json(
        { error: "Too Many Requests", message: "Duplicate evaluation submission detected. Please submit a revised answer." },
        429
      );
    }

    const { evaluateAnswer } = await import("../services/aiEvaluationService.js");
    const evaluation = await evaluateAnswer({
      question,
      transcript: transcript.trim(),
      inputMode: inputMode === "typed" ? "typed" : "voice",
      interviewContext: ownedSession
        ? {
            sessionId: ownedSession.id,
            courseId: ownedSession.courseId,
            slotId: ownedSession.slotId || null,
            assignedKeyIndex: ownedSession.assignedKeyIndex || null,
          }
        : interviewContext,
      engine: ownedSession?.engine || "groq_legacy",
      env: c.env,
    });

    return c.json({
      success: true,
      evaluation,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error("[InterviewRoutes] Evaluate standalone answer error:", error);
    return c.json({ error: "Internal Server Error", message: "Failed to evaluate answer." }, 500);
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

    // Release active client instance lease cleanly in DO (endSession persists final KV record)
    await releaseClientInstance({ sessionId, skipKvMirror: true, env: c.env }).catch(() => {});

    // Release active slot and auto-admit next eligible candidate from waiting queue
    let slotReleaseInfo = null;
    try {
      const coordinator = getCoordinatorClient(c.env);
      slotReleaseInfo = await coordinator.releaseInterviewSlot({ sessionId });
    } catch (releaseErr) {
      console.warn(`[InterviewRoutes] Failed to release slot for '${sessionId}':`, releaseErr);
    }

    let reportPayload = result.report;
    let sessionPayload = result.session;
    if (!requester.isGuest && requester.userId) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      if (reportPayload) {
        reportPayload = applyReportEntitlements(reportPayload, entitlements);
      }
      sessionPayload = sanitizeSessionForEntitlements(sessionPayload, entitlements);
    }

    return c.json({
      success: true,
      session: sanitizeSessionForClient(sessionPayload),
      report: reportPayload,
      persisted: Boolean(result.persisted),
      ...(result.persistenceError ? { persistenceError: result.persistenceError } : {}),
      idempotentHit: Boolean(result.idempotentHit),
      slotRelease: slotReleaseInfo,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] End session '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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

    let reportPayload = res.report;
    let studioPayload = res.studio;
    if (!requester.isGuest && requester.userId && reportPayload) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      reportPayload = applyReportEntitlements(reportPayload, entitlements);
      if (!entitlements.reportPermissions.answerImprovementStudio) {
        studioPayload = { rewrites: {}, retries: {}, locked: true, required_plan: "premium" };
      }
    }

    return c.json({
      success: true,
      report: reportPayload,
      studio: studioPayload,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Get report '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * 8. Retry AI synthesis for a ready_partial / failed report without altering saved evaluations or scores
 * POST /api/interviews/:id/report/retry
 */
interviewRouter.post("/:id/report/retry", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const body = await c.req.json().catch(() => ({}));
    const requester = await resolveInterviewUser(c);
    const res = await retryPartialReportSynthesis({
      interviewId: sessionId,
      requester,
      reportSnapshot: body?.reportSnapshot || body?.report || null,
      env: c.env,
    });

    if (res.status >= 400) {
      return c.json({ error: res.error || "Error", message: res.message }, res.status);
    }

    let payload = { ...res };
    if (!requester.isGuest && requester.userId && payload.report) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      payload.report = applyReportEntitlements(payload.report, entitlements);
    }

    return c.json(
      {
        success: true,
        ...payload,
      },
      res.status
    );
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Retry report synthesis '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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

    if (requester.isGuest) {
      return c.json(
        {
          success: false,
          error: "FEATURE_LOCKED",
          code: "FEATURE_LOCKED",
          requiredPlan: "premium",
          upgradeRequired: true,
          message: "Answer Improvement Studio requires PrepSpaces Premium.",
        },
        403
      );
    }
    if (requester.userId) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      if (!entitlements.reportPermissions.answerImprovementStudio) {
        return c.json(
          {
            success: false,
            error: "FEATURE_LOCKED",
            code: "FEATURE_LOCKED",
            requiredPlan: "premium",
            upgradeRequired: true,
            message: "Answer Improvement Studio requires PrepSpaces Premium.",
          },
          403
        );
      }
    }

    return c.json({
      success: true,
      studio: res.studio,
    });
  } catch (error) {
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Get studio '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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
    const { questionId, reportSnapshot = null, report = null } = body;
    if (!questionId) {
      return c.json({ error: "Bad Request", message: "questionId is required." }, 400);
    }

    const requester = await resolveInterviewUser(c);
    if (requester.isGuest) {
      return c.json(
        {
          success: false,
          error: "FEATURE_LOCKED",
          code: "FEATURE_LOCKED",
          requiredPlan: "premium",
          upgradeRequired: true,
          message: "Answer Improvement Studio rewrites require PrepSpaces Premium.",
        },
        403
      );
    }
    if (requester.userId) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      if (!entitlements.reportPermissions.answerImprovementStudio) {
        return c.json(
          {
            success: false,
            error: "FEATURE_LOCKED",
            code: "FEATURE_LOCKED",
            requiredPlan: "premium",
            upgradeRequired: true,
            message: "Answer Improvement Studio rewrites require PrepSpaces Premium.",
          },
          403
        );
      }
    }
    const res = await requestStudioRewrite({
      interviewId: sessionId,
      questionId,
      requester,
      reportSnapshot: reportSnapshot || report,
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
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Studio rewrite '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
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
    const {
      questionId,
      transcript = "",
      inputMode = "typed",
      reportSnapshot = null,
      report = null,
    } = body;
    if (!questionId) {
      return c.json({ error: "Bad Request", message: "questionId is required." }, 400);
    }

    const requester = await resolveInterviewUser(c);
    if (requester.isGuest) {
      return c.json(
        {
          success: false,
          error: "FEATURE_LOCKED",
          code: "FEATURE_LOCKED",
          requiredPlan: "premium",
          upgradeRequired: true,
          message: "Answer Improvement Studio practice attempts require PrepSpaces Premium.",
        },
        403
      );
    }
    if (requester.userId) {
      const entitlements = await getUserEntitlements(requester.userId, c.env, { skipReconcile: true });
      if (!entitlements.reportPermissions.answerImprovementStudio) {
        return c.json(
          {
            success: false,
            error: "FEATURE_LOCKED",
            code: "FEATURE_LOCKED",
            requiredPlan: "premium",
            upgradeRequired: true,
            message: "Answer Improvement Studio practice attempts require PrepSpaces Premium.",
          },
          403
        );
      }
    }
    const res = await submitStudioPracticeAttempt({
      interviewId: sessionId,
      questionId,
      transcript,
      inputMode,
      requester,
      reportSnapshot: reportSnapshot || report,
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
    if (isSubscriptionStorageError(error)) return subscriptionStorageUnavailableResponse(c);
    console.error(`[InterviewRoutes] Studio retry '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
});

/**
 * 6. Record proctoring / integrity event (tab switch, fullscreen exit, media interruption, etc.)
 * POST /api/interviews/:id/violation
 */
interviewRouter.post("/:id/violation", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const { session, errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    if (session.status === "COMPLETED") {
      return c.json({ error: "Conflict", message: "Cannot record violations on completed sessions." }, 409);
    }

    const rateCheck = await checkAndIncrementRateLimit(
      {
        namespace: "integrity_event",
        key: sessionId,
        maxRequests: 60,
        windowSeconds: 60,
      },
      c.env
    );
    if (!rateCheck.allowed) {
      return c.json(
        {
          error: "Too Many Requests",
          message: "Integrity event rate limit exceeded. Please slow down.",
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        429
      );
    }

    const body = await c.req.json().catch(() => ({}));
    const type = normalizeIntegrityEventType(body.type);
    const rawMeta =
      body.metadata && typeof body.metadata === "object" && !Array.isArray(body.metadata)
        ? { ...body.metadata }
        : {};
    // Strip any client-supplied risk scores, severities, or review overrides (server-authoritative only)
    delete rawMeta.riskScore;
    delete rawMeta.riskAssessment;
    delete rawMeta.severity;
    delete rawMeta.reviewStatus;
    const mergedMetadata = {
      ...rawMeta,
      ...(typeof body.details === "string" ? { details: body.details } : {}),
    };

    const { session: updatedSession, event, deduplicated } = await recordIntegrityEvent({
      sessionId,
      violationType: type,
      questionIndex: Number.isFinite(Number(body.questionIndex)) ? Number(body.questionIndex) : null,
      metadata: Object.keys(mergedMetadata).length > 0 ? mergedMetadata : null,
      clientEventId: typeof body.clientEventId === "string" ? body.clientEventId : null,
      incidentId: typeof body.incidentId === "string" ? body.incidentId : null,
      confidence: body.confidence,
      durationMs: body.durationMs,
      detectionSource: typeof body.detectionSource === "string" ? body.detectionSource : null,
      source: "client",
      env: c.env,
    });

    return c.json({
      success: true,
      message: deduplicated ? "Duplicate integrity event ignored" : "Violation logged",
      deduplicated: Boolean(deduplicated),
      ...(event ? { event } : {}),
      violationsCount: updatedSession?.violationsCount || session.violationsCount || 0,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Record violation '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to record violation." }, 500);
  }
});

/**
 * 6b. Record explicit candidate integrity monitoring consent
 * POST /api/interviews/:id/integrity/consent
 */
interviewRouter.post("/:id/integrity/consent", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const { session, errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    if (session.status === "COMPLETED") {
      return c.json({ error: "Conflict", message: "Cannot update consent on completed sessions." }, 409);
    }

    const body = await c.req.json().catch(() => ({}));
    const updated = await recordIntegrityConsent({
      sessionId,
      granted: Boolean(body.granted),
      mode: body.mode === "text" || body.mode === "voice" ? body.mode : null,
      version: typeof body.version === "string" ? body.version : INTEGRITY_CONSENT_VERSION,
      env: c.env,
    });

    return c.json({
      success: true,
      consent: updated?.integrityConsent || null,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Record integrity consent '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to record consent." }, 500);
  }
});

/**
 * 6c. Get integrity summary (Phase 1 + Phase 3 aggregation) for an owned interview session
 * GET /api/interviews/:id/integrity
 */
interviewRouter.get("/:id/integrity", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const { session, errorResponse } = await loadOwnedSession(c, sessionId);
    if (errorResponse) return errorResponse;

    const coordinator = getCoordinatorClient(c.env);
    const doIntegrity = await coordinator.getIntegrityStateAtomic(sessionId).catch(() => null);
    const violations = Array.isArray(doIntegrity?.violations) && doIntegrity.violations.length >= (session.violations?.length || 0)
      ? doIntegrity.violations
      : (session.violations || []);
    const counters = doIntegrity?.counters || session.integrityCounters || null;
    const consent = doIntegrity?.consent || session.integrityConsent || null;
    const policy = doIntegrity?.proctoringPolicy || session.proctoringPolicy || null;

    return c.json({
      success: true,
      integrity_summary: buildIntegritySummary(violations, consent, counters, policy),
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Get integrity summary '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to load integrity summary." }, 500);
  }
});

/**
 * 6d. Phase 3 — Default proctoring policy schema & valid bounds (non-sensitive reference)
 * GET /api/interviews/proctoring/policy/default
 */
interviewRouter.get("/proctoring/policy/default", (c) => {
  return c.json({
    success: true,
    policy: sanitizePolicyForClient(cloneDefaultProctoringPolicy()),
    options: {
      screenShareModes: SCREEN_SHARE_MODES,
      allowedCaptureSurfaces: ALLOWED_CAPTURE_SURFACES,
      screenShareEnforceActions: SCREEN_SHARE_ENFORCE_ACTIONS,
      monitorCheckActions: MONITOR_CHECK_ACTIONS,
      reviewStatuses: ALLOWED_REVIEW_STATUSES,
    },
  });
});

/**
 * 6e. Phase 3 — Get effective proctoring policy for an interview session (session owner OR admin)
 * GET /api/interviews/:id/proctoring/policy
 */
interviewRouter.get("/:id/proctoring/policy", async (c) => {
  const sessionId = c.req.param("id");
  try {
    const expectedSecret = c.env?.ADMIN_API_KEY;
    const headerKey = (c.req.header("x-admin-key") || "").trim();
    const isAdmin = Boolean(
      expectedSecret &&
        typeof expectedSecret === "string" &&
        expectedSecret.length >= 12 &&
        headerKey &&
        timingSafeEqual(headerKey, expectedSecret)
    );

    let session = null;
    if (isAdmin) {
      session = await getSession(sessionId, c.env);
      if (!session) {
        return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
      }
    } else {
      const owned = await loadOwnedSession(c, sessionId);
      if (owned.errorResponse) return owned.errorResponse;
      session = owned.session;
    }

    const coordinator = getCoordinatorClient(c.env);
    const doIntegrity = await coordinator.getIntegrityStateAtomic(sessionId).catch(() => null);
    const effective = normalizeProctoringPolicy(doIntegrity?.proctoringPolicy || session.proctoringPolicy);

    return c.json({
      success: true,
      policy: isAdmin ? effective : sanitizePolicyForClient(effective),
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Get proctoring policy '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to load proctoring policy." }, 500);
  }
});

/**
 * 6f. Phase 3 — Configure employer proctoring policy for a session (authorized admin/employer only)
 * PUT /api/interviews/:id/proctoring/policy
 */
interviewRouter.put("/:id/proctoring/policy", requireAdminAuth, async (c) => {
  const sessionId = c.req.param("id");
  try {
    const body = await c.req.json().catch(() => ({}));
    const rawPolicy = body?.policy && typeof body.policy === "object" ? body.policy : body;
    const res = await setSessionProctoringPolicy({ sessionId, rawPolicy, env: c.env });
    if (res.status !== 200) {
      return c.json(
        { error: res.error, message: res.message, ...(res.details ? { details: res.details } : {}) },
        res.status
      );
    }
    return c.json({
      success: true,
      policy: res.policy,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Update proctoring policy '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to update proctoring policy." }, 500);
  }
});

/**
 * 6g. Phase 3 — Authorized reviewer evidence timeline & server-side aggregation
 * GET /api/interviews/:id/proctoring/timeline
 */
interviewRouter.get("/:id/proctoring/timeline", requireAdminAuth, async (c) => {
  const sessionId = c.req.param("id");
  try {
    const session = await getSession(sessionId, c.env);
    if (!session) {
      return c.json({ error: "Not Found", message: "Interview session not found" }, 404);
    }

    const coordinator = getCoordinatorClient(c.env);
    const doIntegrity = await coordinator.getIntegrityStateAtomic(sessionId).catch(() => null);
    const violations =
      Array.isArray(doIntegrity?.violations) && doIntegrity.violations.length >= (session.violations?.length || 0)
        ? doIntegrity.violations
        : (session.violations || []);
    const counters = doIntegrity?.counters || session.integrityCounters || null;
    const consent = doIntegrity?.consent || session.integrityConsent || null;
    const policy = doIntegrity?.proctoringPolicy || session.proctoringPolicy || null;

    const summary = buildIntegritySummary(violations, consent, counters, policy);
    return c.json({
      success: true,
      sessionId,
      sessionStatus: session.status,
      integrity_summary: summary,
      evidence_timeline: summary.evidence_timeline,
      risk_assessment: summary.risk_assessment,
      policy: normalizeProctoringPolicy(policy),
      purgedAt: doIntegrity?.purgedAt || session.evidencePurgedAt || null,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Get reviewer timeline '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to load evidence timeline." }, 500);
  }
});

/**
 * 6h. Phase 3 — Update review status & note for a timeline event (authorized reviewer only)
 * PATCH /api/interviews/:id/proctoring/events/:eventId/review
 */
interviewRouter.patch("/:id/proctoring/events/:eventId/review", requireAdminAuth, async (c) => {
  const sessionId = c.req.param("id");
  const eventId = c.req.param("eventId");
  try {
    const body = await c.req.json().catch(() => ({}));
    const res = await updateSessionEventReview({
      sessionId,
      eventId,
      reviewStatus: body?.reviewStatus,
      reviewNote: typeof body?.reviewNote === "string" ? body.reviewNote : null,
      reviewedBy: typeof body?.reviewedBy === "string" ? body.reviewedBy.trim().slice(0, 64) : "admin",
      env: c.env,
    });
    if (res.status !== 200) {
      return c.json({ error: res.error, message: res.message }, res.status);
    }
    return c.json({
      success: true,
      event: res.event,
      integrity_summary: res.integrity_summary,
      risk_assessment: res.integrity_summary.risk_assessment,
    });
  } catch (error) {
    console.error(`[InterviewRoutes] Review event '${eventId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to update event review." }, 500);
  }
});

/**
 * 6i. Phase 3 — Purge proctoring evidence for a session (authorized admin / retention compliance)
 * DELETE /api/interviews/:id/proctoring/evidence
 */
interviewRouter.delete("/:id/proctoring/evidence", requireAdminAuth, async (c) => {
  const sessionId = c.req.param("id");
  try {
    const res = await purgeSessionProctoringEvidence({ sessionId, env: c.env });
    if (res.status !== 200) {
      return c.json({ error: res.error, message: res.message }, res.status);
    }
    return c.json({ success: true, ...res });
  } catch (error) {
    console.error(`[InterviewRoutes] Purge evidence '${sessionId}' error:`, error);
    return c.json({ error: "Internal Server Error", message: "Failed to purge proctoring evidence." }, 500);
  }
});
