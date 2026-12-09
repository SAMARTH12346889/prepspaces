/**
 * Centralized GA4 & funnel analytics instrumentation for PrepSpaces.
 *
 * Ensures every Phase 0 event includes consistent parameters:
 *   page_type, topic, role, source_page, is_guest
 * Plus cta_id for cta_view / cta_click events.
 * Never transmits user PII (emails, names, raw transcripts).
 */

import { getHeroCtaMetadata } from "./ctaVariantService";

const GA_MEASUREMENT_ID = "G-N10P6557MZ";
const PREVIOUS_PATH_KEY = "prepspaces_analytics_prev_path";
const CURRENT_PATH_KEY = "prepspaces_analytics_curr_path";

const TOPIC_TO_ROLE = {
  "operating-systems": "Systems Engineer",
  "os": "Systems Engineer",
  "computer-networks": "Infrastructure & Network Engineer",
  "cn": "Infrastructure & Network Engineer",
  "dbms": "Backend & Database Engineer",
  "cybersecurity": "Security Engineer",
  "cloud": "Cloud / DevOps Engineer",
  "cloud-computing": "Cloud / DevOps Engineer",
  "devops": "Cloud / DevOps Engineer",
  "system-design": "Software Architect / Senior Engineer",
  "blockchain": "Blockchain Engineer",
  "ai-engineering": "AI Engineer",
  "ai": "AI Engineer",
  "data-engineering": "Data Engineer",
  "machine-learning": "Machine Learning Engineer",
  "ml": "Machine Learning Engineer",
  "backend-engineering": "Backend Engineer",
  "frontend-engineering": "Frontend Engineer",
  "data-analytics": "Data Analyst",
  "data-science": "Data Scientist",
};

function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function getIsGuest() {
  if (!isBrowser()) return true;
  try {
    return !(
      window.localStorage.getItem("prepspaces_auth_token") ||
      window.localStorage.getItem("prepspaces_token")
    );
  } catch {
    return true;
  }
}

export function inferPageType(pathname = "/") {
  const path = String(pathname || "/").toLowerCase();
  if (path === "/") return "home";
  if (path === "/ai-interview") return "ai_interview_landing";
  if (path.startsWith("/ai-interview/")) {
    const segments = path.split("/").filter(Boolean);
    if (segments[1] === "companies") return "ai_interview_company";
    if (segments.length >= 4) return "ai_interview_module";
    return "ai_interview_category";
  }
  if (path === "/interview/results") return "interview_results";
  if (path.startsWith("/interview")) return "interview_room";
  if (path === "/learning" || path === "/courses") return "learning_hub";
  if (path === "/concepts") return "concepts_hub";
  if (path.startsWith("/concepts/")) {
    const segments = path.split("/").filter(Boolean);
    return segments.length >= 3 ? "concept_detail" : "concept_category";
  }
  if (path === "/guides") return "guides_hub";
  if (path.startsWith("/guides/")) return "guide_article";
  if (path === "/login" || path === "/register") return "auth";
  if (path.startsWith("/dashboard")) return "dashboard";
  if (path === "/about") return "about";
  if (path === "/privacy-policy" || path === "/terms-of-service") return "legal";
  if (path.startsWith("/learning/") || path.startsWith("/courses/")) {
    const segments = path.split("/").filter(Boolean);
    return segments.length <= 2 ? "course_overview" : "course_module";
  }
  return "other";
}

export function inferTopicAndRole(pathname = "/", overrides = {}) {
  const path = String(pathname || "/").toLowerCase();
  const segments = path.split("/").filter(Boolean);
  let topic = overrides.topic || "";

  if (!topic && (segments[0] === "learning" || segments[0] === "courses") && segments[1]) {
    topic = segments[1];
  } else if (!topic && segments[0] === "concepts" && segments[1]) {
    topic = segments[1];
  } else if (!topic && segments[0] === "guides" && segments[1]) {
    topic = segments[1];
  } else if (!topic && segments[0] === "ai-interview" && segments[1]) {
    topic = segments[2] || segments[1];
  } else if (!topic) {
    topic = "general";
  }

  const role = overrides.role || TOPIC_TO_ROLE[topic] || "Software Engineer";
  return { topic, role };
}

export function recordRouteNavigation(pathname) {
  if (!isBrowser()) return;
  try {
    const nextPath = pathname || "/";
    const currPath = window.sessionStorage.getItem(CURRENT_PATH_KEY);
    if (currPath && currPath !== nextPath) {
      window.sessionStorage.setItem(PREVIOUS_PATH_KEY, currPath);
    }
    window.sessionStorage.setItem(CURRENT_PATH_KEY, nextPath);
  } catch {
    // Ignore storage errors in private browsing modes
  }
}

export function getSourcePage(pathname = "/") {
  if (!isBrowser()) return pathname;
  try {
    const prev = window.sessionStorage.getItem(PREVIOUS_PATH_KEY);
    if (prev) return prev;
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin) {
          return refUrl.pathname || "/";
        }
        return refUrl.hostname;
      } catch {
        return "external_referrer";
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return "direct";
}

function dispatchGtagEvent(eventName, payload) {
  if (!isBrowser()) return;
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(function () {
    window.dataLayer.push(["event", eventName, payload]);
  });
}

export function trackEvent(eventName, params = {}) {
  if (!isBrowser() || !eventName) return;

  const pathname = window.location.pathname || "/";
  const { topic: inferredTopic, role: inferredRole } = inferTopicAndRole(pathname, params);

  const { experiment_id, cta_variant } = getHeroCtaMetadata();

  const eventPayload = {
    page_type: params.page_type || inferPageType(pathname),
    topic: params.topic || inferredTopic,
    role: params.role || inferredRole,
    source_page: params.source_page || getSourcePage(pathname),
    is_guest: typeof params.is_guest === "boolean" ? params.is_guest : getIsGuest(),
    experiment_id,
    cta_variant,
    send_to: GA_MEASUREMENT_ID,
  };

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && !(key in eventPayload)) {
      eventPayload[key] = value;
    }
  }

  dispatchGtagEvent(eventName, eventPayload);
}

export function trackCtaView(ctaId, params = {}) {
  if (!ctaId) return;
  trackEvent("cta_view", { ...params, cta_id: ctaId });
}

export function trackCtaClick(ctaId, params = {}) {
  if (!ctaId) return;
  trackEvent("cta_click", { ...params, cta_id: ctaId });
}

export function observeElementCtaView(element, ctaId, params = {}) {
  if (!isBrowser() || !element || !ctaId) return () => {};

  let fired = false;
  const emitOnce = () => {
    if (fired) return;
    fired = true;
    trackCtaView(ctaId, params);
  };

  if (typeof window.IntersectionObserver !== "function") {
    emitOnce();
    return () => {};
  }

  const observer = new window.IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio > 0) {
          emitOnce();
          observer.disconnect();
          break;
        }
      }
    },
    { threshold: 0.25 }
  );

  observer.observe(element);
  return () => observer.disconnect();
}
