/**
 * Lightweight, zero-PII Real-User Performance Monitor (Phase 4).
 *
 * Captures ONLY aggregate performance metrics using native PerformanceObserver:
 *   - Sanitized route pattern (never query strings, UUIDs, IDs, answers, emails, or tokens)
 *   - LCP, INP (event duration approximation), CLS, FCP, TTFB
 *   - Initial first-party JS transfer size
 *   - API endpoint latency & failed-request counts (normalized path only)
 *
 * Uses per-session sampling (20%), a shared one-shot reporting guard, and zero paid services.
 * Reports only when GA4 `window.gtag` is already present (non-blocking, respects consent mode).
 */

const SAMPLE_RATE = 0.2;
const SLOW_API_THRESHOLD_MS = 1000;

export function sanitizeRoutePath(rawPathname = "/") {
  const clean = String(rawPathname || "/").split("?")[0].split("#")[0];
  return clean
    .replace(/\/interview\/results\/[^/]+/gi, "/interview/results/:id")
    .replace(/\/interviews\/int_[^/]+/gi, "/interviews/:id")
    .replace(/\/api\/progress\/(?!sync\b|migrate-guest\b)[^/]+/gi, "/api/progress/:courseOrId")
    .replace(/\/concepts\/[^/]+\/[^/]+/gi, "/concepts/:cat/:slug")
    .replace(/\/guides\/[^/]+/gi, "/guides/:slug")
    .replace(
      /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
      "/:uuid"
    )
    .replace(/\/(?:int|usr|guest|cand|sess|pps|gst)_[a-z0-9_-]{4,}/gi, "/:id")
    .replace(/\/[0-9a-f]{24,}/gi, "/:token")
    .replace(/\/[^/]*@[^/]*/g, "/:redacted");
}

function sendMetric(name, value, extra = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    window.gtag("event", "web_vital", {
      metric_name: name,
      metric_value: Math.round(value * 1000) / 1000,
      route_group: sanitizeRoutePath(window.location.pathname),
      non_interaction: true,
      ...extra,
    });
  } catch {
    // Never break app execution
  }
}

export function initPerfMonitor() {
  if (typeof window === "undefined" || typeof PerformanceObserver !== "function") return;

  // Deterministic per-session sampling
  let sampled = false;
  try {
    const key = "prepspaces_perf_sampled";
    const stored = window.sessionStorage.getItem(key);
    if (stored === "1") sampled = true;
    else if (stored === "0") sampled = false;
    else {
      sampled = Math.random() < SAMPLE_RATE;
      window.sessionStorage.setItem(key, sampled ? "1" : "0");
    }
  } catch {
    sampled = Math.random() < SAMPLE_RATE;
  }

  // Lightweight in-memory read-only snapshot for local DevTools inspection
  const store = {
    lcp: null,
    fcp: null,
    cls: 0,
    inp: 0,
    ttfb: null,
    initialJsTransferKB: null,
    apiCalls: 0,
    apiErrors: 0,
  };
  window.__PREPSPACES_PERF__ = store;

  try {
    const nav = performance.getEntriesByType?.("navigation")?.[0];
    if (nav) {
      store.ttfb = Math.round(nav.responseStart - nav.requestStart);
      if (sampled) sendMetric("TTFB", store.ttfb);
    }
  } catch {}

  const observe = (type, opts, handler) => {
    try {
      const po = new PerformanceObserver((list) => handler(list.getEntries()));
      po.observe({ type, buffered: true, ...opts });
      return po;
    } catch {
      return null;
    }
  };

  observe("paint", {}, (entries) => {
    for (const e of entries) {
      if (e.name === "first-contentful-paint") {
        store.fcp = Math.round(e.startTime);
      }
    }
  });

  observe("largest-contentful-paint", {}, (entries) => {
    const last = entries[entries.length - 1];
    if (last) store.lcp = Math.round(last.startTime);
  });

  observe("layout-shift", {}, (entries) => {
    for (const e of entries) {
      if (!e.hadRecentInput) store.cls = Number((store.cls + e.value).toFixed(4));
    }
  });

  observe("event", { durationThreshold: 40 }, (entries) => {
    for (const e of entries) {
      if (e.duration > store.inp) store.inp = Math.round(e.duration);
    }
  });

  observe("resource", {}, (entries) => {
    for (const e of entries) {
      if (!e.name.includes("/api/")) continue;
      store.apiCalls++;
      const status = Number(e.responseStatus || 0);
      if (status >= 400) store.apiErrors++;
      if (sampled && (e.duration >= SLOW_API_THRESHOLD_MS || status >= 400)) {
        try {
          const u = new URL(e.name);
          sendMetric(status >= 400 ? "API_ERROR" : "API_SLOW", Math.round(e.duration), {
            api_path: sanitizeRoutePath(u.pathname),
            http_status: status || undefined,
          });
        } catch {}
      }
    }
  });

  // Shared one-shot guard prevents duplicate summary emission across visibilitychange + pagehide
  let reported = false;
  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      reportSummary();
    }
  };

  const reportSummary = () => {
    if (reported) return;
    reported = true;
    window.removeEventListener("pagehide", reportSummary);
    document.removeEventListener("visibilitychange", onVisibilityChange);

    try {
      const res = performance.getEntriesByType?.("resource") || [];
      let tx = 0;
      for (const r of res) {
        if (r.name.startsWith(window.location.origin) && r.name.includes(".js")) {
          tx += r.transferSize || 0;
        }
      }
      store.initialJsTransferKB = Number((tx / 1024).toFixed(1));
    } catch {}

    if (!sampled) return;
    if (store.lcp !== null) sendMetric("LCP", store.lcp);
    if (store.fcp !== null) sendMetric("FCP", store.fcp);
    sendMetric("CLS", store.cls);
    if (store.inp > 0) sendMetric("INP", store.inp);
    if (store.initialJsTransferKB !== null) {
      sendMetric("INITIAL_JS_KB", store.initialJsTransferKB);
    }
  };

  window.addEventListener("pagehide", reportSummary, { once: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
}
