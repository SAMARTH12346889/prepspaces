/**
 * PrepSpaces Phase 1 Subscription & Pricing Configuration (Provider-Independent)
 *
 * Central source of truth for plan entitlements, interview quotas, report
 * permissions, course access rules, and configurable regional pricing.
 * Prices are configuration values — NOT hardcoded payment-provider amounts.
 */

export const PLAN_CODES = Object.freeze({
  BASIC: "basic",
  PREMIUM: "premium",
});

export const SUPPORTED_EXPERIENCE_LEVELS = Object.freeze([
  "beginner",
  "intermediate",
  "advanced",
  "expert",
]);

export const DEFAULT_BASIC_SELECTED_COURSE_IDS = Object.freeze([
  "ai-engineering",
  "operating-systems",
  "computer-networks",
  "system-design",
  "backend-engineering",
  "frontend-engineering",
]);

export const REPORT_PERMISSIONS = Object.freeze({
  basic: Object.freeze({
    basicFeedback: true,
    basicHistory: true,
    detailedReport: false,
    questionByQuestionEvaluation: false,
    skillGapAnalysis: false,
    answerImprovementStudio: false,
    personalizedImprovementPlan: false,
  }),
  premium: Object.freeze({
    basicFeedback: true,
    basicHistory: true,
    detailedReport: true,
    questionByQuestionEvaluation: true,
    skillGapAnalysis: true,
    answerImprovementStudio: true,
    personalizedImprovementPlan: true,
  }),
});

export const PLANS = Object.freeze({
  basic: Object.freeze({
    code: "basic",
    name: "Basic",
    tagline: "Get started with foundational interview practice.",
    quotaPeriodType: "calendar_month",
    monthlyInterviewLimit: 5,
    dailyInterviewLimit: 1,
    allowedExperienceLevels: Object.freeze(["beginner"]),
    reportTier: "basic",
    reportPermissions: REPORT_PERMISSIONS.basic,
    // Phase 1 honesty: public course content is open to all users until server-side course gating is enabled.
    courseAccessScope: "all",
    courseAccessNote: "All currently published courses are open to read during Phase 1.",
    features: Object.freeze([
      "Beginner experience level",
      "Up to 5 interviews per calendar month",
      "Maximum 1 interview per day",
      "Basic feedback",
      "Basic interview history",
      "Public courses (open to all during Phase 1)",
    ]),
  }),
  premium: Object.freeze({
    code: "premium",
    name: "Premium",
    tagline: "Full interview preparation across all four experience levels.",
    quotaPeriodType: "billing_period",
    monthlyInterviewLimit: 10, // Total across ALL four experience levels combined
    dailyInterviewLimit: null,
    allowedExperienceLevels: SUPPORTED_EXPERIENCE_LEVELS,
    reportTier: "detailed",
    reportPermissions: REPORT_PERMISSIONS.premium,
    courseAccessScope: "all",
    courseAccessNote: "All currently published courses are open to read during Phase 1.",
    features: Object.freeze([
      "All 4 experience levels unlocked (Beginner, Intermediate, Advanced, Expert)",
      "Up to 10 interviews total per billing period",
      "Detailed interview reports",
      "Question-by-question evaluation",
      "Skill-gap analysis",
      "Answer improvement studio",
      "Personalized improvement plan",
      "Public courses (open to all during Phase 1)",
    ]),
  }),
});

export const PRICING_CONFIG = Object.freeze({
  basic: Object.freeze({
    IN: Object.freeze({
      none: Object.freeze({
        id: "basic_in_free",
        region: "IN",
        currency: "INR",
        billingInterval: "none",
        amountMinor: 0,
        displayAmount: "₹0",
        label: "Free forever",
      }),
    }),
    GLOBAL: Object.freeze({
      none: Object.freeze({
        id: "basic_global_free",
        region: "GLOBAL",
        currency: "USD",
        billingInterval: "none",
        amountMinor: 0,
        displayAmount: "$0",
        label: "Free forever",
      }),
    }),
  }),
  premium: Object.freeze({
    IN: Object.freeze({
      monthly: Object.freeze({
        id: "premium_in_monthly",
        region: "IN",
        currency: "INR",
        billingInterval: "monthly",
        amountMinor: 29900,
        displayAmount: "₹299",
        periodLabel: "/month",
        durationDays: 30,
      }),
      yearly: Object.freeze({
        id: "premium_in_yearly",
        region: "IN",
        currency: "INR",
        billingInterval: "yearly",
        amountMinor: 199900,
        displayAmount: "₹1,999",
        periodLabel: "/year",
        durationDays: 365,
      }),
    }),
    GLOBAL: Object.freeze({
      monthly: Object.freeze({
        id: "premium_global_monthly",
        region: "GLOBAL",
        currency: "USD",
        billingInterval: "monthly",
        amountMinor: 999,
        displayAmount: "$9.99",
        periodLabel: "/month",
        durationDays: 30,
      }),
      yearly: Object.freeze({
        id: "premium_global_yearly",
        region: "GLOBAL",
        currency: "USD",
        billingInterval: "yearly",
        amountMinor: 7999,
        displayAmount: "$79.99",
        periodLabel: "/year",
        durationDays: 365,
      }),
    }),
  }),
});

export function getPlanConfig(planCode) {
  return planCode === PLAN_CODES.PREMIUM ? PLANS.premium : PLANS.basic;
}

export function resolveBasicSelectedCourseIds(env = null) {
  const raw = env?.BASIC_SELECTED_COURSE_IDS;
  if (typeof raw === "string" && raw.trim().length > 0) {
    const parsed = raw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => /^[a-z0-9-]+$/.test(s));
    if (parsed.length > 0) return parsed;
  }
  return [...DEFAULT_BASIC_SELECTED_COURSE_IDS];
}

export function resolvePriceConfig({ planCode = "premium", region = "IN", billingInterval = "monthly" } = {}) {
  const normPlan = planCode === "premium" ? "premium" : "basic";
  const normRegion = String(region || "IN").toUpperCase() === "GLOBAL" ? "GLOBAL" : "IN";
  const normInterval =
    normPlan === "basic"
      ? "none"
      : String(billingInterval || "monthly").toLowerCase() === "yearly"
      ? "yearly"
      : "monthly";
  return PRICING_CONFIG[normPlan]?.[normRegion]?.[normInterval] || null;
}

export function getPublicPricingConfig(env = null) {
  const basicSelectedCourseIds = resolveBasicSelectedCourseIds(env);
  return {
    plans: [
      {
        code: PLANS.basic.code,
        name: PLANS.basic.name,
        tagline: PLANS.basic.tagline,
        quotaPeriodType: PLANS.basic.quotaPeriodType,
        monthlyInterviewLimit: PLANS.basic.monthlyInterviewLimit,
        dailyInterviewLimit: PLANS.basic.dailyInterviewLimit,
        allowedExperienceLevels: [...PLANS.basic.allowedExperienceLevels],
        reportTier: PLANS.basic.reportTier,
        reportPermissions: { ...PLANS.basic.reportPermissions },
        courseAccessScope: PLANS.basic.courseAccessScope,
        selectedCourseCount: basicSelectedCourseIds.length,
        features: [...PLANS.basic.features],
        prices: {
          IN: { none: { ...PRICING_CONFIG.basic.IN.none } },
          GLOBAL: { none: { ...PRICING_CONFIG.basic.GLOBAL.none } },
        },
      },
      {
        code: PLANS.premium.code,
        name: PLANS.premium.name,
        tagline: PLANS.premium.tagline,
        quotaPeriodType: PLANS.premium.quotaPeriodType,
        monthlyInterviewLimit: PLANS.premium.monthlyInterviewLimit,
        dailyInterviewLimit: PLANS.premium.dailyInterviewLimit,
        allowedExperienceLevels: [...PLANS.premium.allowedExperienceLevels],
        reportTier: PLANS.premium.reportTier,
        reportPermissions: { ...PLANS.premium.reportPermissions },
        courseAccessScope: PLANS.premium.courseAccessScope,
        features: [...PLANS.premium.features],
        prices: {
          IN: {
            monthly: { ...PRICING_CONFIG.premium.IN.monthly },
            yearly: { ...PRICING_CONFIG.premium.IN.yearly },
          },
          GLOBAL: {
            monthly: { ...PRICING_CONFIG.premium.GLOBAL.monthly },
            yearly: { ...PRICING_CONFIG.premium.GLOBAL.yearly },
          },
        },
      },
    ],
    supportedRegions: ["IN", "GLOBAL"],
    supportedIntervals: ["monthly", "yearly"],
    checkoutEnabled: false,
    checkoutStatus: "provider_not_configured",
  };
}

export function getUtcDayKey(now = Date.now()) {
  const d = now instanceof Date ? now : new Date(now);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

export function getUtcMonthBounds(now = Date.now()) {
  const d = now instanceof Date ? now : new Date(now);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const start = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month + 1, 1, 0, 0, 0, 0));
  const periodKey = `${year}-${String(month + 1).padStart(2, "0")}`;
  return {
    periodKey,
    periodStart: start.toISOString(),
    periodEnd: end.toISOString(),
  };
}

export function buildPremiumPeriodKey(subscription) {
  if (!subscription?.id || !subscription?.current_period_start) {
    return getUtcMonthBounds().periodKey;
  }
  const startTag = String(subscription.current_period_start).slice(0, 19);
  return `sub:${subscription.id}:${startTag}`;
}
