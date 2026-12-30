import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { prepspacesCors } from "./middlewares/cors.js";
import {
  securityHeadersMiddleware,
  csrfProtectionMiddleware,
} from "./middlewares/security.js";
import { apiRouter } from "./routes/index.js";
import { healthRouter } from "./routes/health.js";
import { handleDsaQueueBatch } from "./services/dsa/dsaQueueService.js";
import { executeSubmissionJob } from "./services/dsa/judgeService.js";

/**
 * Main PrepSpaces Cloudflare Workers backend entry point.
 */
const app = new Hono();

// 1. Global Security, CORS, CSRF, and Request Body Size Guards
app.use("*", prepspacesCors);
app.use("*", securityHeadersMiddleware);
app.use("/api/*", csrfProtectionMiddleware);

const jsonBodyLimit = bodyLimit({
  maxSize: 64 * 1024, // 64 KB limit for JSON API routes (F-20)
  onError: (c) =>
    c.json({ error: "Payload Too Large", message: "Request body exceeds 64 KB limit." }, 413),
});
const audioBodyLimit = bodyLimit({
  maxSize: 11 * 1024 * 1024, // ~10.5 MB limit for audio transcription uploads (F-20)
  onError: (c) =>
    c.json({ error: "Payload Too Large", message: "Audio upload exceeds 10 MB limit." }, 413),
});
const resumeBodyLimit = bodyLimit({
  maxSize: 6 * 1024 * 1024, // 6 MB multipart ceiling (5 MB max per PDF/DOCX file)
  onError: (c) =>
    c.json({ error: "Payload Too Large", message: "Uploaded document exceeds the 5 MB limit." }, 413),
});

app.use("/api/voice/transcribe", audioBodyLimit);
app.use("/api/transcribe", audioBodyLimit);
app.use("/api/interviews/personalization/analyze", resumeBodyLimit);
app.use("/api/*", async (c, next) => {
  const p = c.req.path || "";
  if (
    p.startsWith("/api/voice/transcribe") ||
    p.startsWith("/api/transcribe") ||
    p === "/api/interviews/personalization/analyze"
  ) {
    return await next();
  }
  return await jsonBodyLimit(c, next);
});

// 2. Direct Root & Health Endpoints
app.route("/health", healthRouter);

app.get("/", (c) => {
  return c.json({
    name: "PrepSpaces Backend API",
    status: "active",
    version: "1.0.0",
    docs: "/api",
    health: "/health",
  });
});

// 3. API Version 1 Namespace
app.route("/api", apiRouter);

// 4. Fallback 404 Handler
app.notFound((c) => {
  return c.json(
    {
      error: "Not Found",
      message: "The requested API endpoint does not exist.",
      status: 404,
    },
    404
  );
});

// 5. Global Error Handler (sanitized for production; fail-closed 503 for storage errors)
app.onError((err, c) => {
  console.error("PrepSpaces Worker Unhandled Error:", err);
  if (
    err?.code === "SUBSCRIPTION_STORAGE_UNAVAILABLE" ||
    err?.name === "SubscriptionStorageError" ||
    err?.code === "DSA_STORAGE_UNAVAILABLE" ||
    err?.name === "DsaStorageError"
  ) {
    return c.json(
      {
        error: "Service Unavailable",
        code: err.code || "STORAGE_UNAVAILABLE",
        message: "Storage service is temporarily unavailable. Please try again shortly.",
        status: 503,
      },
      503
    );
  }
  const isProd = c.env?.ENVIRONMENT === "production";
  return c.json(
    {
      error: "Internal Server Error",
      message: isProd ? "An unexpected error occurred." : (err.message || "An unexpected error occurred."),
      status: 500,
    },
    500
  );
});

export { InterviewCoordinatorDO } from "./durableObjects/InterviewCoordinatorDO.js";

// Attach Cloudflare Queues consumer handler while preserving Hono's `app.fetch` default export.
export async function queue(batch, env, ctx) {
  await handleDsaQueueBatch(batch, env, executeSubmissionJob, ctx);
}

app.queue = queue;
export default app;
