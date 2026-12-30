import { Hono } from "hono";
import { timingSafeEqual } from "../services/storageService.js";
import {
  DsaStorageError,
  listGenerationJobs,
  listProblemsForAdminReview,
  getProblemStatusAdmin,
  updateProblemStatusAdmin,
} from "../repositories/dsaRepository.js";
import {
  generateDsaProblemDraft,
  generateDsaProblemBatch,
  getAiUsageReport,
  verifyProblemReferenceSolutions,
} from "../services/dsa/aiDsaService.js";
import { runStaleJobRecovery } from "../services/dsa/judgeService.js";
import {
  isValidSlug,
  isValidDifficulty,
  isValidProblemType,
} from "../services/dsa/dsaConstants.js";

export const dsaAdminRouter = new Hono();

async function requireAdminAuth(c, next) {
  const expectedSecret = c.env?.ADMIN_API_KEY;
  if (!expectedSecret || typeof expectedSecret !== "string" || expectedSecret.length < 12) {
    return c.json(
      { error: "Service Unavailable", message: "Administrator access is not configured." },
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
  c.header("Cache-Control", "no-store, no-cache, must-revalidate, private");
  await next();
}

function handleAdminError(c, err, label) {
  if (err instanceof DsaStorageError || err?.code === "DSA_STORAGE_UNAVAILABLE") {
    return c.json(
      { error: "Service Unavailable", code: "DSA_STORAGE_UNAVAILABLE", message: "DSA database is temporarily unavailable." },
      503
    );
  }
  console.error(`[DsaAdminRoutes] ${label}:`, err);
  return c.json({ error: "Internal Server Error", message: "Admin DSA request failed." }, 500);
}

dsaAdminRouter.use("*", requireAdminAuth);

// POST /api/admin/dsa/generate
dsaAdminRouter.post("/generate", async (c) => {
  try {
    const body = await c.req.json().catch(() => null);
    const topicSlug = String(body?.topicSlug || "").trim().toLowerCase();
    const difficulty = String(body?.difficulty || "intermediate").trim().toLowerCase();
    const problemType = String(body?.problemType || "real_world").trim().toLowerCase();

    if (!isValidSlug(topicSlug)) {
      return c.json({ error: "Bad Request", message: "Valid topicSlug is required." }, 400);
    }
    if (!isValidDifficulty(difficulty)) {
      return c.json({ error: "Bad Request", message: "Invalid difficulty level." }, 400);
    }
    if (!isValidProblemType(problemType)) {
      return c.json({ error: "Bad Request", message: "Invalid problemType." }, 400);
    }

    const res = await generateDsaProblemDraft(c.env, {
      requestedBy: "admin",
      topicSlug,
      subtopic: typeof body?.subtopic === "string" ? body.subtopic.slice(0, 80) : null,
      difficulty,
      problemType,
      scenarioCategory: typeof body?.scenarioCategory === "string" ? body.scenarioCategory.slice(0, 80) : null,
      learningObjective: typeof body?.learningObjective === "string" ? body.learningObjective.slice(0, 300) : null,
    });

    if (!res.ok) {
      return c.json({ error: res.error, message: res.message, jobId: res.jobId || null }, res.status || 400);
    }
    return c.json({ success: true, ...res }, 201);
  } catch (err) {
    return handleAdminError(c, err, "POST /generate");
  }
});

// POST /api/admin/dsa/generate-batch (bounded max 5, isolated daily cap)
dsaAdminRouter.post("/generate-batch", async (c) => {
  try {
    const body = await c.req.json().catch(() => null);
    const items = Array.isArray(body?.items) ? body.items : [];
    const normalized = [];
    for (const raw of items) {
      const topicSlug = String(raw?.topicSlug || "").trim().toLowerCase();
      const difficulty = String(raw?.difficulty || "intermediate").trim().toLowerCase();
      const problemType = String(raw?.problemType || "real_world").trim().toLowerCase();
      if (!isValidSlug(topicSlug) || !isValidDifficulty(difficulty) || !isValidProblemType(problemType)) {
        return c.json({ error: "Bad Request", message: "Every batch item requires valid topicSlug, difficulty, and problemType." }, 400);
      }
      normalized.push({
        topicSlug,
        subtopic: typeof raw?.subtopic === "string" ? raw.subtopic.slice(0, 80) : null,
        difficulty,
        problemType,
        scenarioCategory: typeof raw?.scenarioCategory === "string" ? raw.scenarioCategory.slice(0, 80) : null,
        learningObjective: typeof raw?.learningObjective === "string" ? raw.learningObjective.slice(0, 300) : null,
      });
    }
    const res = await generateDsaProblemBatch(c.env, normalized, "admin");
    if (!res.ok) return c.json({ error: res.error, message: res.message }, res.status || 400);
    return c.json({ success: true, ...res }, 200);
  } catch (err) {
    return handleAdminError(c, err, "POST /generate-batch");
  }
});

// GET /api/admin/dsa/ai-usage (isolated DSA AI usage report)
dsaAdminRouter.get("/ai-usage", async (c) => {
  try {
    const usage = await getAiUsageReport(c.env);
    return c.json({ success: true, usage });
  } catch (err) {
    return handleAdminError(c, err, "GET /ai-usage");
  }
});

// POST /api/admin/dsa/jobs/recover (stale execution job recovery)
dsaAdminRouter.post("/jobs/recover", async (c) => {
  try {
    const report = await runStaleJobRecovery(c.env);
    return c.json({ success: true, recovery: report });
  } catch (err) {
    return handleAdminError(c, err, "POST /jobs/recover");
  }
});

// GET /api/admin/dsa/generation-jobs
dsaAdminRouter.get("/generation-jobs", async (c) => {
  try {
    const jobs = await listGenerationJobs(c.env, Number(c.req.query("limit") || 30));
    return c.json({ success: true, jobs });
  } catch (err) {
    return handleAdminError(c, err, "GET /generation-jobs");
  }
});

// GET /api/admin/dsa/problems/review
dsaAdminRouter.get("/problems/review", async (c) => {
  try {
    const status = c.req.query("status") || null;
    const problems = await listProblemsForAdminReview(c.env, status, Number(c.req.query("limit") || 50));
    return c.json({ success: true, problems });
  } catch (err) {
    return handleAdminError(c, err, "GET /problems/review");
  }
});

// POST /api/admin/dsa/problems/:id/verify
dsaAdminRouter.post("/problems/:id/verify", async (c) => {
  try {
    const problemId = String(c.req.param("id") || "").trim();
    const result = await verifyProblemReferenceSolutions(c.env, problemId, "admin");
    if (!result.ok) {
      return c.json({ error: result.error, message: result.message, details: result.details || null }, result.status || 400);
    }
    return c.json({ success: true, verification: result });
  } catch (err) {
    return handleAdminError(c, err, "POST /problems/:id/verify");
  }
});

// POST /api/admin/dsa/problems/:id/publish
dsaAdminRouter.post("/problems/:id/publish", async (c) => {
  try {
    const problemId = String(c.req.param("id") || "").trim();
    const existing = await getProblemStatusAdmin(c.env, problemId);
    if (!existing) {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    // Enforce verification gate: never publish unverified AI drafts
    if (existing.status !== "verified" && existing.status !== "published") {
      return c.json(
        {
          error: "Conflict",
          message: `Problem must be in 'verified' status before publishing (current: '${existing.status}'). Run /verify first.`,
        },
        409
      );
    }
    const updated = await updateProblemStatusAdmin(c.env, problemId, "published", "admin", "publish");
    return c.json({ success: true, problem: updated });
  } catch (err) {
    return handleAdminError(c, err, "POST /problems/:id/publish");
  }
});
