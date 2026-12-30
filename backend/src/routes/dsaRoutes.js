import { Hono } from "hono";
import { getSession as getAuthSession } from "../services/storageService.js";
import { extractAuthToken } from "../middlewares/security.js";
import {
  DsaStorageError,
  listTopicsWithProgress,
  getTopicBySlug,
  listPublishedProblems,
  getPublicProblemBySlug,
  getSubmissionForUser,
  listUserProblemSubmissions,
  getStudentProgressOverview,
  markProblemViewed,
  saveCodeDraft,
  getCodeDrafts,
  addBookmark,
  removeBookmark,
  findProblemIdBySlugOrId,
} from "../repositories/dsaRepository.js";
import {
  DSA_LIMITS,
  byteLength,
  isValidSlug,
  isValidDifficulty,
  isValidProblemType,
  isValidLanguage,
  normalizeLanguage,
} from "../services/dsa/dsaConstants.js";
import { submitAndJudgeCode } from "../services/dsa/judgeService.js";
import { getProgressiveHint } from "../services/dsa/aiDsaService.js";

export const dsaRouter = new Hono();

async function resolveOptionalUser(c) {
  try {
    const { token } = extractAuthToken(c);
    if (!token) return null;
    const session = await getAuthSession(token, c.env);
    if (!session?.userId) return null;
    return {
      userId: session.userId,
      email: session.email || "",
      name: session.name || "",
    };
  } catch {
    return null;
  }
}

async function requireAuthUser(c) {
  const { token } = extractAuthToken(c);
  if (!token) return null;
  const session = await getAuthSession(token, c.env);
  if (!session?.userId) return null;
  return {
    userId: session.userId,
    email: session.email || "",
    name: session.name || "",
  };
}

function handleDsaError(c, err, label) {
  if (err instanceof DsaStorageError || err?.code === "DSA_STORAGE_UNAVAILABLE") {
    return c.json(
      { error: "Service Unavailable", code: "DSA_STORAGE_UNAVAILABLE", message: "DSA database is temporarily unavailable." },
      503
    );
  }
  console.error(`[DsaRoutes] ${label}:`, err);
  return c.json({ error: "Internal Server Error", message: "Unable to complete DSA request." }, 500);
}

function setNoStore(c) {
  c.header("Cache-Control", "no-store, no-cache, must-revalidate, private");
  c.header("Pragma", "no-cache");
}

// GET /api/dsa/status (public capability/feature-flag check — zero secrets)
dsaRouter.get("/status", (c) => {
  const execFlag = String(c.env?.DSA_EXECUTION_ENABLED ?? "").trim().toLowerCase();
  const isProdOrStaging = ["production", "staging"].includes(String(c.env?.ENVIRONMENT || "").toLowerCase());
  const executionEnabled = execFlag === "true" || (!isProdOrStaging && execFlag !== "false");
  const queueBound = Boolean(c.env?.DSA_EXECUTION_QUEUE && typeof c.env.DSA_EXECUTION_QUEUE.send === "function");
  return c.json({
    success: true,
    dsa: {
      executionEnabled,
      executionMode: executionEnabled ? "configured" : "disabled",
      queueBound,
      supportedLanguages: ["java", "python", "cpp", "javascript"],
    },
  });
});

// GET /api/dsa/topics
dsaRouter.get("/topics", async (c) => {
  try {
    const user = await resolveOptionalUser(c);
    const topics = await listTopicsWithProgress(c.env, user?.userId || null);
    if (!user) c.header("Cache-Control", "public, max-age=120");
    else setNoStore(c);
    return c.json({ success: true, topics });
  } catch (err) {
    return handleDsaError(c, err, "GET /topics");
  }
});

// GET /api/dsa/topics/:slug
dsaRouter.get("/topics/:slug", async (c) => {
  try {
    const slug = String(c.req.param("slug") || "").trim().toLowerCase();
    if (!isValidSlug(slug)) {
      return c.json({ error: "Bad Request", message: "Invalid topic slug." }, 400);
    }
    const user = await resolveOptionalUser(c);
    const topic = await getTopicBySlug(c.env, slug, user?.userId || null);
    if (!topic) {
      return c.json({ error: "Not Found", message: "DSA topic not found." }, 404);
    }
    const problems = await listPublishedProblems(
      c.env,
      {
        topic: slug,
        difficulty: isValidDifficulty(c.req.query("difficulty")) ? c.req.query("difficulty").toLowerCase() : null,
        type: isValidProblemType(c.req.query("type")) ? c.req.query("type").toLowerCase() : null,
        status: c.req.query("status") || null,
        search: c.req.query("search") || null,
        page: c.req.query("page") || 1,
        pageSize: c.req.query("pageSize") || 20,
      },
      user?.userId || null
    );
    setNoStore(c);
    return c.json({ success: true, topic, ...problems });
  } catch (err) {
    return handleDsaError(c, err, "GET /topics/:slug");
  }
});

// GET /api/dsa/problems
dsaRouter.get("/problems", async (c) => {
  try {
    const user = await resolveOptionalUser(c);
    const rawDiff = (c.req.query("difficulty") || "").toLowerCase();
    const rawType = (c.req.query("type") || "").toLowerCase();
    const rawLang = normalizeLanguage(c.req.query("language") || "");
    const rawStatus = (c.req.query("status") || "").toLowerCase();
    const rawTopic = (c.req.query("topic") || "").trim().toLowerCase();

    const data = await listPublishedProblems(
      c.env,
      {
        topic: rawTopic && isValidSlug(rawTopic) ? rawTopic : null,
        difficulty: isValidDifficulty(rawDiff) ? rawDiff : null,
        type: isValidProblemType(rawType) ? rawType : null,
        language: isValidLanguage(rawLang) ? rawLang : null,
        status: ["solved", "attempted", "unsolved", "bookmarked"].includes(rawStatus) ? rawStatus : null,
        search: (c.req.query("search") || "").slice(0, 100),
        page: c.req.query("page") || 1,
        pageSize: c.req.query("pageSize") || DSA_LIMITS.DEFAULT_PAGE_SIZE,
      },
      user?.userId || null
    );
    if (!user) c.header("Cache-Control", "public, max-age=60");
    else setNoStore(c);
    return c.json({ success: true, ...data });
  } catch (err) {
    return handleDsaError(c, err, "GET /problems");
  }
});

// GET /api/dsa/problems/:slug
dsaRouter.get("/problems/:slug", async (c) => {
  try {
    const slug = String(c.req.param("slug") || "").trim().toLowerCase();
    if (!isValidSlug(slug)) {
      return c.json({ error: "Bad Request", message: "Invalid problem slug." }, 400);
    }
    const user = await resolveOptionalUser(c);
    const problem = await getPublicProblemBySlug(c.env, slug, user?.userId || null);
    if (!problem) {
      return c.json({ error: "Not Found", message: "DSA problem not found." }, 404);
    }
    if (user?.userId) {
      await markProblemViewed(c.env, user.userId, problem.id).catch(() => {});
    }
    const execFlag = String(c.env?.DSA_EXECUTION_ENABLED ?? "").trim().toLowerCase();
    const isProdOrStaging = ["production", "staging"].includes(String(c.env?.ENVIRONMENT || "").toLowerCase());
    const executionEnabled = execFlag === "true" || (!isProdOrStaging && execFlag !== "false");
    setNoStore(c);
    return c.json({ success: true, problem: { ...problem, executionEnabled } });
  } catch (err) {
    return handleDsaError(c, err, "GET /problems/:slug");
  }
});

// POST /api/dsa/submissions (Authenticated)
dsaRouter.post("/submissions", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Please sign in to run or submit code." }, 401);
    }
    const body = await c.req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return c.json({ error: "Bad Request", message: "Invalid JSON request body." }, 400);
    }

    let waitUntil = null;
    try {
      if (c.executionCtx && typeof c.executionCtx.waitUntil === "function") {
        waitUntil = (p) => c.executionCtx.waitUntil(p);
      }
    } catch {
      waitUntil = null;
    }

    const result = await submitAndJudgeCode(c.env, {
      userId: user.userId,
      problemId: body.problemId,
      language: body.language,
      sourceCode: body.sourceCode,
      mode: body.mode === "run" ? "run" : "submit",
      customStdin: body.customStdin,
      idempotencyKey: c.req.header("x-idempotency-key") || body.idempotencyKey || null,
      waitUntil,
    });

    if (!result.ok) {
      return c.json({ error: result.error, code: result.code, message: result.message }, result.status || 400);
    }
    return c.json({ success: true, submission: result.submission }, result.status || 200);
  } catch (err) {
    return handleDsaError(c, err, "POST /submissions");
  }
});

// GET /api/dsa/submissions/:id (Authenticated, owner-only)
dsaRouter.get("/submissions/:id", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const submissionId = String(c.req.param("id") || "").trim();
    const submission = await getSubmissionForUser(c.env, submissionId, user.userId);
    if (!submission) {
      return c.json({ error: "Not Found", message: "Submission not found." }, 404);
    }
    return c.json({ success: true, submission });
  } catch (err) {
    return handleDsaError(c, err, "GET /submissions/:id");
  }
});

// GET /api/dsa/problems/:id/submissions (Authenticated, owner-only)
dsaRouter.get("/problems/:id/submissions", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const problemRef = await findProblemIdBySlugOrId(c.env, String(c.req.param("id") || "").trim());
    if (!problemRef || problemRef.status !== "published") {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    const submissions = await listUserProblemSubmissions(c.env, user.userId, problemRef.id, 30);
    return c.json({ success: true, submissions });
  } catch (err) {
    return handleDsaError(c, err, "GET /problems/:id/submissions");
  }
});

// GET /api/dsa/progress (Authenticated)
dsaRouter.get("/progress", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const progress = await getStudentProgressOverview(c.env, user.userId);
    return c.json({ success: true, progress });
  } catch (err) {
    return handleDsaError(c, err, "GET /progress");
  }
});

// GET /api/dsa/progress/topics (Authenticated)
dsaRouter.get("/progress/topics", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const topics = await listTopicsWithProgress(c.env, user.userId);
    return c.json({ success: true, topics });
  } catch (err) {
    return handleDsaError(c, err, "GET /progress/topics");
  }
});

// POST /api/dsa/code-drafts (Authenticated)
dsaRouter.post("/code-drafts", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const body = await c.req.json().catch(() => null);
    const language = normalizeLanguage(body?.language);
    const problemRef = await findProblemIdBySlugOrId(c.env, String(body?.problemId || "").trim());
    if (!problemRef || problemRef.status !== "published") {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    if (!isValidLanguage(language)) {
      return c.json({ error: "Bad Request", message: "Unsupported language." }, 400);
    }
    if (typeof body?.code !== "string" || byteLength(body.code) > DSA_LIMITS.MAX_DRAFT_BYTES) {
      return c.json({ error: "Bad Request", message: "Code draft is invalid or exceeds 50 KB limit." }, 400);
    }
    const saved = await saveCodeDraft(c.env, user.userId, problemRef.id, language, body.code);
    return c.json({ success: true, draft: saved });
  } catch (err) {
    return handleDsaError(c, err, "POST /code-drafts");
  }
});

// GET /api/dsa/code-drafts/:problemId (Authenticated)
dsaRouter.get("/code-drafts/:problemId", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const problemRef = await findProblemIdBySlugOrId(c.env, String(c.req.param("problemId") || "").trim());
    if (!problemRef || problemRef.status !== "published") {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    const drafts = await getCodeDrafts(c.env, user.userId, problemRef.id);
    return c.json({ success: true, problemId: problemRef.id, drafts });
  } catch (err) {
    return handleDsaError(c, err, "GET /code-drafts/:problemId");
  }
});

// POST /api/dsa/bookmarks (Authenticated)
dsaRouter.post("/bookmarks", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const body = await c.req.json().catch(() => null);
    const problemRef = await findProblemIdBySlugOrId(c.env, String(body?.problemId || "").trim());
    if (!problemRef || problemRef.status !== "published") {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    await addBookmark(c.env, user.userId, problemRef.id);
    return c.json({ success: true, problemId: problemRef.id, bookmarked: true });
  } catch (err) {
    return handleDsaError(c, err, "POST /bookmarks");
  }
});

// DELETE /api/dsa/bookmarks/:problemId (Authenticated)
dsaRouter.delete("/bookmarks/:problemId", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
    }
    const problemRef = await findProblemIdBySlugOrId(c.env, String(c.req.param("problemId") || "").trim());
    if (!problemRef) {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    await removeBookmark(c.env, user.userId, problemRef.id);
    return c.json({ success: true, problemId: problemRef.id, bookmarked: false });
  } catch (err) {
    return handleDsaError(c, err, "DELETE /bookmarks/:problemId");
  }
});

// POST /api/dsa/problems/:id/hints (Authenticated)
dsaRouter.post("/problems/:id/hints", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthUser(c);
    if (!user) {
      return c.json({ error: "Unauthorized", message: "Please sign in to request hints." }, 401);
    }
    const problemRef = await findProblemIdBySlugOrId(c.env, String(c.req.param("id") || "").trim());
    if (!problemRef || problemRef.status !== "published") {
      return c.json({ error: "Not Found", message: "Problem not found." }, 404);
    }
    const body = await c.req.json().catch(() => ({}));
    const result = await getProgressiveHint(c.env, {
      userId: user.userId,
      problemId: problemRef.id,
      level: Math.min(4, Math.max(1, Number(body?.level) || 1)),
      language: isValidLanguage(body?.language) ? normalizeLanguage(body.language) : null,
      code: typeof body?.code === "string" ? body.code.slice(0, 12000) : "",
      question: typeof body?.question === "string" ? body.question.slice(0, 500) : "",
    });
    if (!result.ok) {
      return c.json({ error: result.error, message: result.message }, result.status || 400);
    }
    return c.json({ success: true, hint: result.hint });
  } catch (err) {
    return handleDsaError(c, err, "POST /problems/:id/hints");
  }
});
