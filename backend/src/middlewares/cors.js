import { cors } from "hono/cors";

/**
 * Production frontend origins.
 */
const PROD_ORIGINS = [
  "https://prepspaces.com",
  "https://www.prepspaces.com",
];

/**
 * Local development origins (restricted to non-production environments).
 */
const LOCAL_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:4173",
  "http://localhost:4176",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:4176",
  "http://127.0.0.1:3000",
];

/**
 * Shared trusted origin validator for CORS and CSRF protection.
 */
export function isTrustedOrigin(origin, env = null) {
  if (!origin || typeof origin !== "string") return false;
  const isProduction = env?.ENVIRONMENT === "production";

  if (PROD_ORIGINS.includes(origin)) {
    return true;
  }
  if (
    !isProduction &&
    (origin === "https://prepspaces.pages.dev" ||
      /^https:\/\/[a-zA-Z0-9-]+\.prepspaces\.pages\.dev$/.test(origin))
  ) {
    return true;
  }
  if (!isProduction && LOCAL_ORIGINS.includes(origin)) {
    return true;
  }
  return false;
}

/**
 * CORS middleware configured for PrepSpaces.
 */
export const prepspacesCors = cors({
  origin: (origin, c) => {
    // Direct server-to-server or curl requests without an Origin header
    if (!origin) {
      return undefined;
    }
    return isTrustedOrigin(origin, c.env) ? origin : null;
  },
  allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "X-Admin-Key",
    "x-admin-key",
    "x-guest-session-id",
    "X-Guest-Session-Id",
    "x-guest-session-token",
    "X-Guest-Session-Token",
    "x-personalization-token",
    "X-Personalization-Token",
    "x-idempotency-key",
    "X-Idempotency-Key",
    "x-device-id",
    "X-Device-Id",
    "x-client-instance-id",
    "X-Client-Instance-Id",
    "x-release-instance",
    "X-Release-Instance",
    "x-prepspaces-client",
    "X-PrepSpaces-TwoPhase-Fallback",
    "x-prepspaces-twophase-fallback",
  ],
  exposeHeaders: [
    "Content-Length",
    "X-Request-Id",
    "X-PrepSpaces-Fallback-Pending",
    "X-TTS-Cache",
    "Retry-After",
  ],
  maxAge: 86400,
  credentials: true,
});
