import { Hono } from "hono";
import { submitFeedback } from "../services/feedbackService.js";

export const feedbackRouter = new Hono();

/**
 * Lightweight feedback capability health endpoint (exposes zero records or secrets).
 * GET /api/feedback/health
 */
feedbackRouter.get("/health", (c) => {
  return c.json({
    status: "ok",
    storageConfigured: Boolean(c.env?.PREPSPACES_DB),
    emailConfigured: Boolean(c.env?.RESEND_API_KEY && c.env?.FEEDBACK_RECIPIENT_EMAIL),
  });
});

/**
 * Submit PrepSpaces Voice feedback
 * POST /api/feedback
 */
feedbackRouter.post("/", async (c) => {
  try {
    const rawBody = await c.req.json().catch(() => null);
    if (!rawBody) {
      return c.json(
        {
          success: false,
          error: "invalid_json",
          message: "Invalid JSON request body.",
        },
        400
      );
    }

    const { extractAuthToken } = await import("../middlewares/security.js");
    const { token: authToken } = extractAuthToken(c);

    // Trust only Cloudflare edge-supplied cf-connecting-ip (never client-spoofed x-forwarded-for)
    const clientIp = c.req.header("cf-connecting-ip") || "unknown";
    const deviceId = c.req.header("x-device-id") || "";

    const result = await submitFeedback(
      {
        rawBody,
        authToken,
        clientIp,
        deviceId,
      },
      c.env
    );

    if (!result.ok) {
      if (result.retryAfterSeconds) {
        c.header("Retry-After", String(result.retryAfterSeconds));
      }
      return c.json(
        {
          success: false,
          error: result.error,
          message: result.message,
        },
        result.status || 400
      );
    }

    return c.json(result.data, 201);
  } catch (err) {
    console.error("[FeedbackRoutes] Unexpected error:", err?.message || err);
    return c.json(
      {
        success: false,
        error: "internal_error",
        message: "An unexpected error occurred while saving your feedback.",
      },
      500
    );
  }
});
