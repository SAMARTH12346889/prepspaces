import { API_BASE_URL } from "../config/auth";
import { buildAuthHeaders, getStoredToken } from "./authService";

export const SUBSCRIPTION_UPDATED_EVENT = "prepspaces_subscription_updated";

export const FALLBACK_PRICING_CONFIG = {
  plans: [
    {
      code: "basic",
      name: "Basic",
      tagline: "Get started with foundational interview practice.",
      quotaPeriodType: "calendar_month",
      monthlyInterviewLimit: 5,
      dailyInterviewLimit: 1,
      allowedExperienceLevels: ["beginner"],
      reportTier: "basic",
      courseAccessScope: "all",
      features: [
        "Beginner experience level",
        "Up to 5 interviews per calendar month",
        "Maximum 1 interview per day",
        "Basic feedback",
        "Basic interview history",
        "Public courses (open to all during Phase 1)",
      ],
      prices: {
        IN: { none: { currency: "INR", amountMinor: 0, displayAmount: "₹0", label: "Free forever" } },
        GLOBAL: { none: { currency: "USD", amountMinor: 0, displayAmount: "$0", label: "Free forever" } },
      },
    },
    {
      code: "premium",
      name: "Premium",
      tagline: "Full interview preparation across all four experience levels.",
      quotaPeriodType: "billing_period",
      monthlyInterviewLimit: 10,
      dailyInterviewLimit: null,
      allowedExperienceLevels: ["beginner", "intermediate", "advanced", "expert"],
      reportTier: "detailed",
      courseAccessScope: "all",
      features: [
        "All 4 experience levels unlocked",
        "Up to 10 interviews total per billing period",
        "Detailed interview reports",
        "Question-by-question evaluation",
        "Skill-gap analysis",
        "Answer improvement studio",
        "Personalized improvement plan",
        "Public courses (open to all during Phase 1)",
      ],
      prices: {
        IN: {
          monthly: { currency: "INR", amountMinor: 29900, displayAmount: "₹299", periodLabel: "/month" },
          yearly: { currency: "INR", amountMinor: 199900, displayAmount: "₹1,999", periodLabel: "/year" },
        },
        GLOBAL: {
          monthly: { currency: "USD", amountMinor: 999, displayAmount: "$9.99", periodLabel: "/month" },
          yearly: { currency: "USD", amountMinor: 7999, displayAmount: "$79.99", periodLabel: "/year" },
        },
      },
    },
  ],
  supportedRegions: ["IN", "GLOBAL"],
  supportedIntervals: ["monthly", "yearly"],
  checkoutEnabled: false,
  checkoutStatus: "provider_not_configured",
};

export function emitSubscriptionUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SUBSCRIPTION_UPDATED_EVENT));
  }
}

export async function fetchPricingConfig() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/subscriptions/pricing`, {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) return FALLBACK_PRICING_CONFIG;
    const data = await res.json().catch(() => null);
    if (data?.success && Array.isArray(data.plans) && data.plans.length > 0) {
      return data;
    }
    return FALLBACK_PRICING_CONFIG;
  } catch {
    return FALLBACK_PRICING_CONFIG;
  }
}

export async function fetchMyEntitlements(token = getStoredToken()) {
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/subscriptions/me`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: buildAuthHeaders(token),
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return data?.success ? data.entitlements || null : null;
  } catch {
    return null;
  }
}

export function isLevelAllowedForEntitlements(levelId, entitlements) {
  const norm = String(levelId || "beginner").toLowerCase();
  if (!entitlements) {
    // Before auth / before loading, never silently grant locked levels on authenticated Basic accounts
    return norm === "beginner";
  }
  const allowed = Array.isArray(entitlements.allowedExperienceLevels)
    ? entitlements.allowedExperienceLevels
    : ["beginner"];
  return allowed.includes(norm);
}

export function detectDefaultRegion() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
    const lang = (navigator.language || "").toLowerCase();
    if (lang.endsWith("-in")) return "IN";
  } catch {}
  return "GLOBAL";
}
