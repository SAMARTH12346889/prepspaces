/**
 * Route-aware, idle-deferred Google AdSense loader.
 *
 * Guarantees per Phase 2.8:
 * - Never loads AdSense on app/auth utility routes (/login, /register, /dashboard, /interview).
 * - Only injects AdSense on public content routes after browser idle time, so it
 *   never competes with LCP, hydration, or primary CTA interactions.
 */

const ADSENSE_CLIENT = "ca-pub-7608072311770692";
const ADSENSE_SCRIPT_ID = "prepspaces-adsense-script";

const BLOCKED_PREFIXES = ["/login", "/register", "/dashboard", "/interview", "/404"];

let scheduledTimer = null;
let idleCallbackId = null;
let removeInteractionListeners = null;

const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"];

function cleanupDeferredTriggers() {
  if (scheduledTimer) {
    window.clearTimeout(scheduledTimer);
    scheduledTimer = null;
  }
  if (idleCallbackId && typeof window.cancelIdleCallback === "function") {
    window.cancelIdleCallback(idleCallbackId);
    idleCallbackId = null;
  }
  if (removeInteractionListeners) {
    removeInteractionListeners();
    removeInteractionListeners = null;
  }
}

export function isAdSenseAllowedRoute(pathname = "/") {
  const clean = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  return !BLOCKED_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(`${prefix}/`));
}

function injectAdSenseScript() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  cleanupDeferredTriggers();
  if (!isAdSenseAllowedRoute(window.location.pathname)) return;
  if (document.getElementById(ADSENSE_SCRIPT_ID)) return;

  const script = document.createElement("script");
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.setAttribute("fetchpriority", "low");
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(script);
}

export function scheduleAdSenseForRoute(pathname = "/") {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  cleanupDeferredTriggers();

  if (!isAdSenseAllowedRoute(pathname)) {
    const existing = document.getElementById(ADSENSE_SCRIPT_ID);
    if (existing) {
      existing.remove();
    }
    return;
  }

  if (document.getElementById(ADSENSE_SCRIPT_ID)) return;

  const triggerOnIdle = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleCallbackId = window.requestIdleCallback(
        () => {
          injectAdSenseScript();
        },
        { timeout: 4000 }
      );
    } else {
      injectAdSenseScript();
    }
  };

  const onFirstInteraction = () => {
    cleanupDeferredTriggers();
    triggerOnIdle();
  };

  for (const evt of INTERACTION_EVENTS) {
    window.addEventListener(evt, onFirstInteraction, { passive: true, once: true });
  }
  removeInteractionListeners = () => {
    for (const evt of INTERACTION_EVENTS) {
      window.removeEventListener(evt, onFirstInteraction);
    }
  };

  scheduledTimer = window.setTimeout(triggerOnIdle, 5500);
}
