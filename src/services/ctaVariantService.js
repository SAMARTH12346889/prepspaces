/**
 * Lightweight GA4-backed CTA copy/placement experiment helper (no external A/B SDK).
 *
 * Variant "control" ("A") matches the static prerendered copy so crawlers and
 * SSR visitors see zero cloaking or content mismatch. Browser visitors are
 * deterministically bucketed once into A / B / C and tracked via GA4 parameters
 * (`experiment_id`, `cta_variant`) on all funnel events.
 */

export const HERO_CTA_EXPERIMENT_ID = "hero_cta_sxo_v1";
const VARIANT_STORAGE_KEY = "prepspaces_cta_variant_v1";

export const HERO_CTA_VARIANTS = {
  A: {
    id: "A",
    label: "Start a free mock interview (2 min)",
    shortLabel: "Start Mock Interview (2 min)",
    trustCopy: "Free, no card needed • Answer Question 1 before signing in",
  },
  B: {
    id: "B",
    label: "Try 1 mock question free (2 min)",
    shortLabel: "Try Question 1 Free",
    trustCopy: "Free, no card needed • Voice or text mode • Instant feedback",
  },
  C: {
    id: "C",
    label: "Answer Question 1 Free (2 min)",
    shortLabel: "Answer Q1 Free",
    trustCopy: "No login needed for Question 1 • Free AI rubric report",
  },
};

function isAutomatedCrawler() {
  if (typeof navigator === "undefined") return true;
  if (navigator.webdriver) return true;
  const ua = navigator.userAgent || "";
  return /Googlebot|Bingbot|GPTBot|OAI-SearchBot|ChatGPT-User|PerplexityBot|ClaudeBot|Applebot|HeadlessChrome/i.test(
    ua
  );
}

export function getHeroCtaVariant() {
  if (typeof window === "undefined" || isAutomatedCrawler()) {
    return HERO_CTA_VARIANTS.A;
  }

  try {
    const params = new URLSearchParams(window.location.search || "");
    const forced = (params.get("cta_var") || "").toUpperCase();
    if (forced && HERO_CTA_VARIANTS[forced]) {
      window.localStorage.setItem(VARIANT_STORAGE_KEY, forced);
      return HERO_CTA_VARIANTS[forced];
    }

    const stored = (window.localStorage.getItem(VARIANT_STORAGE_KEY) || "").toUpperCase();
    if (stored && HERO_CTA_VARIANTS[stored]) {
      return HERO_CTA_VARIANTS[stored];
    }

    // Weighted deterministic roll (50% A control, 25% B, 25% C)
    const roll = Math.random();
    const assigned = roll < 0.5 ? "A" : roll < 0.75 ? "B" : "C";
    window.localStorage.setItem(VARIANT_STORAGE_KEY, assigned);
    return HERO_CTA_VARIANTS[assigned];
  } catch {
    return HERO_CTA_VARIANTS.A;
  }
}

export function getHeroCtaMetadata() {
  const variant = getHeroCtaVariant();
  return {
    experiment_id: HERO_CTA_EXPERIMENT_ID,
    cta_variant: variant.id,
  };
}
