/**
 * Analytics & Session Recording Consent + Deferred Microsoft Clarity Loader.
 *
 * - Stores user preference under `prepspaces_consent_v1`.
 * - Integrates with Google Consent Mode v2 (`window.gtag('consent', 'update', ...)`).
 * - Loads Microsoft Clarity ONLY after:
 *     1) User has granted consent
 *     2) `VITE_CLARITY_PROJECT_ID` is configured
 *     3) Browser is idle (`requestIdleCallback` or fallback `setTimeout`)
 */

export const CONSENT_STORAGE_KEY = "prepspaces_consent_v1";

// TODO: Set VITE_CLARITY_PROJECT_ID in Cloudflare Pages environment variables (and local .env)
// after creating the PrepSpaces project in https://clarity.microsoft.com/
const CLARITY_PROJECT_ID = (import.meta.env.VITE_CLARITY_PROJECT_ID || "").trim();

const EEA_AND_UK_TIMEZONES = new Set([
  "Europe/London",
  "Europe/Dublin",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Rome",
  "Europe/Amsterdam",
  "Europe/Brussels",
  "Europe/Vienna",
  "Europe/Zurich",
  "Europe/Stockholm",
  "Europe/Oslo",
  "Europe/Copenhagen",
  "Europe/Helsinki",
  "Europe/Warsaw",
  "Europe/Prague",
  "Europe/Budapest",
  "Europe/Bucharest",
  "Europe/Sofia",
  "Europe/Athens",
  "Europe/Lisbon",
  "Europe/Riga",
  "Europe/Tallinn",
  "Europe/Vilnius",
  "Europe/Luxembourg",
  "Europe/Malta",
  "Europe/Zagreb",
  "Europe/Bratislava",
  "Europe/Ljubljana",
  "Atlantic/Reykjavik",
]);

let clarityScheduled = false;
let clarityLoaded = false;

export function isConsentRequiredRegion() {
  if (typeof window === "undefined") return true;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return EEA_AND_UK_TIMEZONES.has(tz);
  } catch {
    return true;
  }
}

export function getStoredConsent() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.status === "granted" || parsed.status === "denied")) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function applyGoogleConsentUpdate(granted) {
  if (typeof window === "undefined") return;
  const state = granted ? "granted" : "denied";
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: state,
      ad_storage: state,
      ad_user_data: state,
      ad_personalization: state,
    });
  }
  if (typeof window.clarity === "function") {
    try {
      window.clarity("consent", Boolean(granted));
    } catch {
      // Ignore if Clarity stub is not initialized yet
    }
  }
}

function injectClarityScript() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (clarityLoaded || !CLARITY_PROJECT_ID) return;
  if (document.getElementById("prepspaces-clarity-script")) {
    clarityLoaded = true;
    return;
  }

  clarityLoaded = true;
  (function (c, l, a, r, i, t, y) {
    c[a] =
      c[a] ||
      function () {
        (c[a].q = c[a].q || []).push(arguments);
      };
    t = l.createElement(r);
    t.id = "prepspaces-clarity-script";
    t.async = 1;
    t.src = "https://www.clarity.ms/tag/" + i;
    y = l.getElementsByTagName(r)[0];
    if (y && y.parentNode) {
      y.parentNode.insertBefore(t, y);
    } else {
      l.head.appendChild(t);
    }
  })(window, document, "clarity", "script", CLARITY_PROJECT_ID);

  try {
    window.clarity("consent", true);
  } catch {
    // Ignore synchronous stub error
  }
}

export function scheduleClarityIfConsented() {
  if (typeof window === "undefined") return;
  if (clarityLoaded || clarityScheduled || !CLARITY_PROJECT_ID) return;

  const stored = getStoredConsent();
  const hasConsent = stored?.status === "granted";
  if (!hasConsent) return;

  clarityScheduled = true;
  const runWhenIdle = () => {
    clarityScheduled = false;
    injectClarityScript();
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(runWhenIdle, { timeout: 4000 });
  } else {
    window.setTimeout(runWhenIdle, 2500);
  }
}

export function saveConsentDecision(status) {
  if (typeof window === "undefined") return null;
  const granted = status === "granted";
  const record = {
    status: granted ? "granted" : "denied",
    updatedAt: new Date().toISOString(),
    version: 1,
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage failures
  }
  applyGoogleConsentUpdate(granted);
  if (granted) {
    scheduleClarityIfConsented();
  }
  window.dispatchEvent(new CustomEvent("prepspaces:consent-updated", { detail: record }));
  return record;
}

export function initializeConsentAndClarity() {
  if (typeof window === "undefined") return;
  const stored = getStoredConsent();
  if (stored) {
    applyGoogleConsentUpdate(stored.status === "granted");
    if (stored.status === "granted") {
      scheduleClarityIfConsented();
    }
  }
}

export function openConsentPreferences() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("prepspaces:open-consent-banner"));
}
