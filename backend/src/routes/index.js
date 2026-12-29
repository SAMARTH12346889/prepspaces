import { Hono } from "hono";
import { healthRouter } from "./health.js";
import { courseRouter } from "./courseRoutes.js";
import { authRouter } from "./authRoutes.js";
import { progressRouter } from "./progressRoutes.js";
import { interviewRouter } from "./interviewRoutes.js";
import { voiceRouter } from "./voiceRoutes.js";
import { feedbackRouter } from "./feedbackRoutes.js";
import { subscriptionRouter } from "./subscriptionRoutes.js";

export const apiRouter = new Hono();

/**
 * Root API metadata endpoint
 * GET /api
 */
apiRouter.get("/", (c) => {
  return c.json({
    message: "PrepSpaces Backend API v1",
    status: "online",
    endpoints: {
      health: "/api/health",
      courses: "/api/courses",
      auth: "/api/auth",
      progress: "/api/progress",
      interviews: "/api/interviews",
      voice: "/api/voice",
      tts: "/api/voice/tts",
      transcribe: "/api/transcribe",
      feedback: "/api/feedback",
      subscriptions: "/api/subscriptions",
    },
  });
});

/**
 * Mount sub-routers
 */
apiRouter.route("/health", healthRouter);
apiRouter.route("/courses", courseRouter);
apiRouter.route("/auth", authRouter);
apiRouter.route("/progress", progressRouter);
apiRouter.route("/interviews", interviewRouter);
apiRouter.route("/voice", voiceRouter);
apiRouter.route("/transcribe", voiceRouter);
apiRouter.route("/feedback", feedbackRouter);
apiRouter.route("/subscriptions", subscriptionRouter);
