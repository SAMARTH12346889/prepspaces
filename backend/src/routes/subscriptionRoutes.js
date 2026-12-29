import { Hono } from "hono";
import { getSession as getAuthSession, timingSafeEqual } from "../services/storageService.js";
import { extractAuthToken } from "../middlewares/security.js";
import {
  getPublicPricingConfig,
  resolveBasicSelectedCourseIds,
  resolvePriceConfig,
} from "../config/subscriptionConfig.js";
import {
  getUserEntitlements,
  isCourseAllowedForEntitlements,
  grantDevTestPremium,
  revokeDevTestPremium,
  adjustUserInterviewCredits,
} from "../services/entitlementService.js";
import {
  listUserPaymentTransactions,
  listUserUsageEvents,
  listUserCreditAdjustments,
} from "../services/subscriptionRepository.js";
import {
  listRegisteredPaymentProviders,
  resolveActivePaymentProvider,
} from "../services/payments/paymentProviderInterface.js";
import { processPaymentWebhook } from "../services/payments/webhookHandler.js";
import { getCoursesCatalog } from "../services/courseContentService.js";

export const subscriptionRouter = new Hono();

async function requireAuthenticatedUser(c) {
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
  await next();
}

function setNoStore(c) {
  c.header("Cache-Control", "no-store, no-cache, must-revalidate, private");
  c.header("Pragma", "no-cache");
}

function handleSubscriptionRouteError(c, err, logLabel, fallbackMessage) {
  if (err?.code === "SUBSCRIPTION_STORAGE_UNAVAILABLE" || err?.name === "SubscriptionStorageError") {
    return c.json(
      {
        error: "Service Unavailable",
        code: "SUBSCRIPTION_STORAGE_UNAVAILABLE",
        message: "Subscription service is temporarily unavailable.",
      },
      503
    );
  }
  console.error(`[SubscriptionRoutes] ${logLabel} error:`, err);
  return c.json({ error: "Internal Server Error", message: fallbackMessage }, 500);
}

/**
 * 1. Public approved pricing configuration & plan comparison
 * GET /api/subscriptions/pricing
 */
subscriptionRouter.get("/pricing", (c) => {
  const pricing = getPublicPricingConfig(c.env);
  c.header("Cache-Control", "public, max-age=300, s-maxage=3600");
  return c.json({
    success: true,
    ...pricing,
    providers: listRegisteredPaymentProviders(),
  });
});

/**
 * 2. Current authenticated user's entitlements, quota & permissions
 * GET /api/subscriptions/me
 */
subscriptionRouter.get("/me", async (c) => {
  setNoStore(c);
  const user = await requireAuthenticatedUser(c);
  if (!user) {
    return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
  }
  try {
    const entitlements = await getUserEntitlements(user.userId, c.env);
    return c.json({
      success: true,
      entitlements,
    });
  } catch (err) {
    return handleSubscriptionRouteError(c, err, "/me", "Failed to load subscription entitlements.");
  }
});

/**
 * 3. Current authenticated user's interview usage ledger & credit adjustments
 * GET /api/subscriptions/usage
 */
subscriptionRouter.get("/usage", async (c) => {
  setNoStore(c);
  const user = await requireAuthenticatedUser(c);
  if (!user) {
    return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
  }
  try {
    const limit = Math.max(1, Math.min(100, Number(c.req.query("limit")) || 30));
    const [entitlements, usageEvents, creditAdjustments] = await Promise.all([
      getUserEntitlements(user.userId, c.env),
      listUserUsageEvents(user.userId, c.env, limit),
      listUserCreditAdjustments(user.userId, c.env, limit),
    ]);
    return c.json({
      success: true,
      entitlements,
      usageEvents,
      creditAdjustments,
    });
  } catch (err) {
    return handleSubscriptionRouteError(c, err, "/usage", "Failed to load usage history.");
  }
});

/**
 * 4. Current authenticated user's payment transactions (no card details)
 * GET /api/subscriptions/transactions
 */
subscriptionRouter.get("/transactions", async (c) => {
  setNoStore(c);
  const user = await requireAuthenticatedUser(c);
  if (!user) {
    return c.json({ error: "Unauthorized", message: "Authentication required." }, 401);
  }
  try {
    const transactions = await listUserPaymentTransactions(user.userId, c.env, 50);
    return c.json({ success: true, transactions });
  } catch (err) {
    return handleSubscriptionRouteError(c, err, "/transactions", "Failed to load transaction history.");
  }
});

/**
 * 5. Course access matrix derived from centralized entitlements
 * GET /api/subscriptions/courses/access
 */
subscriptionRouter.get("/courses/access", async (c) => {
  setNoStore(c);
  try {
    const user = await requireAuthenticatedUser(c);
    const entitlements = await getUserEntitlements(user?.userId || null, c.env, { skipReconcile: true });
    let catalog = [];
    if (c.env?.ASSETS) {
      catalog = (await getCoursesCatalog(c.env, c.req.url).catch(() => [])) || [];
    }
    const courseIds =
      Array.isArray(catalog) && catalog.length > 0
        ? catalog.map((item) => item.id).filter(Boolean)
        : resolveBasicSelectedCourseIds(c.env);

    const courses = courseIds.map((courseId) => ({
      courseId,
      allowed: isCourseAllowedForEntitlements(courseId, entitlements),
      requiredPlan: isCourseAllowedForEntitlements(courseId, entitlements) ? "basic" : "premium",
    }));

    return c.json({
      success: true,
      plan: entitlements.plan,
      scope: entitlements.coursePermissions.scope,
      allCoursesAllowed: entitlements.coursePermissions.allCoursesAllowed,
      courses,
    });
  } catch (err) {
    return handleSubscriptionRouteError(c, err, "/courses/access", "Failed to compute course access.");
  }
});

/**
 * 6. Provider-independent checkout session endpoint (NOT live in Phase 1).
 * Never simulates successful live payments.
 * POST /api/subscriptions/checkout
 */
subscriptionRouter.post("/checkout", async (c) => {
  setNoStore(c);
  const user = await requireAuthenticatedUser(c);
  if (!user) {
    return c.json({ error: "Unauthorized", message: "Please sign in before selecting a subscription plan." }, 401);
  }

  const body = await c.req.json().catch(() => ({}));
  const region = String(body.region || "IN").toUpperCase() === "GLOBAL" ? "GLOBAL" : "IN";
  const billingInterval = String(body.billingInterval || "monthly").toLowerCase() === "yearly" ? "yearly" : "monthly";
  const priceConfig = resolvePriceConfig({ planCode: "premium", region, billingInterval });

  const provider = resolveActivePaymentProvider(c.env, body.provider || null);
  if (!provider) {
    return c.json(
      {
        success: false,
        error: "PROVIDER_NOT_CONFIGURED",
        message: "Online payments are not enabled yet. No payment has been charged.",
        selectedPricing: priceConfig,
        availableProviders: listRegisteredPaymentProviders(),
      },
      501
    );
  }

  const result = await provider.createCheckoutSession({
    user,
    planCode: "premium",
    priceConfig,
    env: c.env,
    returnUrl: typeof body.returnUrl === "string" ? body.returnUrl : null,
  });

  return c.json(result, result.status || (result.ok ? 200 : 501));
});

/**
 * 7. Provider-independent payment webhook endpoint (signature verification + deduplication).
 * POST /api/subscriptions/webhooks/:provider
 */
subscriptionRouter.post("/webhooks/:provider", async (c) => {
  setNoStore(c);
  const providerName = c.req.param("provider");
  const rawBody = await c.req.text();
  const headers = {};
  c.req.raw.headers.forEach((v, k) => {
    headers[k.toLowerCase()] = v;
  });

  const res = await processPaymentWebhook({
    providerName,
    rawBody,
    headers,
    env: c.env,
  });
  return c.json(res, res.status || 501);
});

/**
 * 8. Admin-only entitlement inspection
 * GET /api/subscriptions/admin/user/:userId
 */
subscriptionRouter.get("/admin/user/:userId", requireAdminAuth, async (c) => {
  setNoStore(c);
  const targetUserId = c.req.param("userId");
  if (!targetUserId) {
    return c.json({ error: "Bad Request", message: "userId is required." }, 400);
  }
  const [entitlements, usageEvents, creditAdjustments, transactions] = await Promise.all([
    getUserEntitlements(targetUserId, c.env),
    listUserUsageEvents(targetUserId, c.env, 50),
    listUserCreditAdjustments(targetUserId, c.env, 50),
    listUserPaymentTransactions(targetUserId, c.env, 50),
  ]);
  return c.json({
    success: true,
    entitlements,
    usageEvents,
    creditAdjustments,
    transactions,
  });
});

/**
 * 9. Controlled DEV/TEST-ONLY Premium grant (hard-blocked in production + requires ADMIN_API_KEY)
 * POST /api/subscriptions/dev/grant-premium
 */
subscriptionRouter.post("/dev/grant-premium", requireAdminAuth, async (c) => {
  setNoStore(c);
  if (String(c.env?.ENVIRONMENT || "").toLowerCase() === "production") {
    return c.json(
      {
        error: "Forbidden",
        code: "DEV_TEST_GRANT_FORBIDDEN_IN_PRODUCTION",
        message: "Development test grants are strictly disabled in production.",
      },
      403
    );
  }
  const body = await c.req.json().catch(() => ({}));
  const { userId, billingInterval = "monthly", region = "IN", durationDays = null, periodEndIso = null, reason } = body;
  if (!userId || typeof userId !== "string") {
    return c.json({ error: "Bad Request", message: "Valid userId is required." }, 400);
  }
  const result = await grantDevTestPremium({
    userId: userId.trim(),
    billingInterval,
    region,
    durationDays: durationDays !== null ? Number(durationDays) : null,
    periodEndIso: typeof periodEndIso === "string" ? periodEndIso : null,
    reason: typeof reason === "string" ? reason.slice(0, 200) : "controlled_dev_test_grant",
    grantedBy: "admin_api_key",
    env: c.env,
  });
  return c.json({ success: true, ...result });
});

/**
 * 10. Controlled DEV/TEST-ONLY Premium revoke
 * POST /api/subscriptions/dev/revoke-premium
 */
subscriptionRouter.post("/dev/revoke-premium", requireAdminAuth, async (c) => {
  setNoStore(c);
  if (String(c.env?.ENVIRONMENT || "").toLowerCase() === "production") {
    return c.json(
      {
        error: "Forbidden",
        code: "DEV_TEST_REVOKE_FORBIDDEN_IN_PRODUCTION",
        message: "Development test revokes are strictly disabled in production.",
      },
      403
    );
  }
  const body = await c.req.json().catch(() => ({}));
  if (!body?.userId || typeof body.userId !== "string") {
    return c.json({ error: "Bad Request", message: "Valid userId is required." }, 400);
  }
  const result = await revokeDevTestPremium({
    userId: body.userId.trim(),
    reason: typeof body.reason === "string" ? body.reason.slice(0, 200) : "dev_test_revoked",
    env: c.env,
  });
  return c.json({ success: true, ...result });
});

/**
 * 11. Controlled DEV/TEST-ONLY credit adjustment
 * POST /api/subscriptions/dev/adjust-credits
 */
subscriptionRouter.post("/dev/adjust-credits", requireAdminAuth, async (c) => {
  setNoStore(c);
  if (String(c.env?.ENVIRONMENT || "").toLowerCase() === "production") {
    return c.json(
      {
        error: "Forbidden",
        code: "DEV_TEST_ADJUST_FORBIDDEN_IN_PRODUCTION",
        message: "Development credit adjustments are strictly disabled in production.",
      },
      403
    );
  }
  const body = await c.req.json().catch(() => ({}));
  const delta = Math.trunc(Number(body?.delta));
  if (!body?.userId || !Number.isFinite(delta) || delta === 0) {
    return c.json({ error: "Bad Request", message: "userId and non-zero integer delta are required." }, 400);
  }
  const result = await adjustUserInterviewCredits({
    userId: String(body.userId).trim(),
    delta,
    reason: typeof body.reason === "string" ? body.reason.slice(0, 200) : "dev_test_adjustment",
    source: "dev_test",
    referenceId: typeof body.referenceId === "string" ? body.referenceId.slice(0, 128) : null,
    createdBy: "admin_api_key",
    env: c.env,
  });
  return c.json({ success: true, ...result });
});
