/**
 * PrepSpaces Phase 1 — Integrity Event Schema, Validation & Summary Helpers
 *
 * Pure, dependency-free module shared by interviewService.js, reportService.js,
 * and interviewRoutes.js (avoids circular imports).
 *
 * Design principles:
 * - Strictly separates technical interruptions (camera/mic) from navigation/session events.
 * - Never labels candidates as cheaters based on event counts alone.
 * - Caps stored event payloads to keep Cloudflare KV records compact.
 */

export const INTEGRITY_CONSENT_VERSION = "1.0";
export const MAX_STORED_INTEGRITY_EVENTS = 100;
export const MAX_REPORT_INTEGRITY_EVENTS = 50;
export const DEFAULT_DEDUPE_WINDOW_MS = 3000;
export const CLIENT_INSTANCE_STALE_MS = 45000;

export const ALLOWED_INTEGRITY_EVENT_TYPES = new Set([
  // Structured Phase 1 events
  "TAB_SWITCH",
  "TAB_RETURN",
  "FULLSCREEN_EXIT",
  "FULLSCREEN_ENTER",
  "CAMERA_INTERRUPTED",
  "CAMERA_RESTORED",
  "MICROPHONE_INTERRUPTED",
  "MICROPHONE_RESTORED",
  "SESSION_CONFLICT",
  // Legacy / backward-compatible events
  "ESC_KEY",
  "WINDOW_BLUR",
  "COPY_PASTE",
  "DEVTOOLS",
  "unknown",
]);

export const TECHNICAL_EVENT_TYPES = new Set([
  "CAMERA_INTERRUPTED",
  "CAMERA_RESTORED",
  "MICROPHONE_INTERRUPTED",
  "MICROPHONE_RESTORED",
]);

export const NAVIGATION_EVENT_TYPES = new Set([
  "TAB_SWITCH",
  "TAB_RETURN",
  "FULLSCREEN_EXIT",
  "FULLSCREEN_ENTER",
  "ESC_KEY",
  "WINDOW_BLUR",
]);

export const CONFLICT_EVENT_TYPES = new Set(["SESSION_CONFLICT"]);

const ALLOWED_METADATA_KEYS = new Set([
  "reason",
  "errorName",
  "details",
  "mode",
  "state",
  "deviceLabel",
  "durationMs",
  "questionIndex",
  "prevQuestionIndex",
  "source",
  "visibilityState",
]);

/**
 * Classifies an integrity event into a neutral category.
 */
export function categorizeIntegrityEvent(eventType = "unknown") {
  if (TECHNICAL_EVENT_TYPES.has(eventType)) return "technical";
  if (NAVIGATION_EVENT_TYPES.has(eventType)) return "navigation";
  if (CONFLICT_EVENT_TYPES.has(eventType)) return "session_conflict";
  return "other";
}

/**
 * Normalizes and validates an incoming event type string.
 */
export function normalizeIntegrityEventType(rawType) {
  if (typeof rawType !== "string") return "unknown";
  const cleaned = rawType.trim().slice(0, 40);
  if (ALLOWED_INTEGRITY_EVENT_TYPES.has(cleaned)) return cleaned;
  const upper = cleaned.toUpperCase();
  if (ALLOWED_INTEGRITY_EVENT_TYPES.has(upper)) return upper;
  return "unknown";
}

/**
 * Sanitizes event metadata to safe, bounded primitives only.
 * Never persists raw media, tokens, or nested blobs.
 */
export function sanitizeIntegrityMetadata(rawMetadata) {
  if (!rawMetadata || typeof rawMetadata !== "object" || Array.isArray(rawMetadata)) {
    return null;
  }
  const clean = {};
  let count = 0;
  for (const [key, value] of Object.entries(rawMetadata)) {
    if (count >= 12) break;
    if (!ALLOWED_METADATA_KEYS.has(key)) continue;
    if (value === null || value === undefined) continue;
    if (typeof value === "string") {
      clean[key] = value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 160);
      count++;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      clean[key] = Math.round(value);
      count++;
    } else if (typeof value === "boolean") {
      clean[key] = value;
      count++;
    }
  }
  return count > 0 ? clean : null;
}

/**
 * Validates client instance identifier format (used for duplicate-session checks).
 */
export function normalizeClientInstanceId(rawId) {
  if (typeof rawId !== "string") return null;
  const cleaned = rawId.trim();
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Validates optional clientEventId format (used for idempotent duplicate rejection).
 */
export function normalizeClientEventId(rawId) {
  if (typeof rawId !== "string") return null;
  const cleaned = rawId.trim();
  if (!/^[a-zA-Z0-9_-]{6,80}$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Builds the neutral, structured initial integrity summary for interview reports.
 */
export function buildIntegritySummary(violations = [], consentInfo = null, counters = null) {
  const list = Array.isArray(violations) ? violations : [];
  const counted = {
    TAB_SWITCH: 0,
    TAB_RETURN: 0,
    FULLSCREEN_EXIT: 0,
    FULLSCREEN_ENTER: 0,
    CAMERA_INTERRUPTED: 0,
    CAMERA_RESTORED: 0,
    MICROPHONE_INTERRUPTED: 0,
    MICROPHONE_RESTORED: 0,
    SESSION_CONFLICT: 0,
    ESC_KEY: 0,
    WINDOW_BLUR: 0,
    COPY_PASTE: 0,
    DEVTOOLS: 0,
    unknown: 0,
  };

  for (const evt of list) {
    const t = normalizeIntegrityEventType(evt?.type);
    counted[t] = (counted[t] || 0) + 1;
  }

  // Prefer cumulative server counters when events array has been capped
  const getCount = (key) => {
    const fromCounters = Number(counters?.[key]);
    if (Number.isFinite(fromCounters) && fromCounters > counted[key]) {
      return fromCounters;
    }
    return counted[key] || 0;
  };

  const tabSwitches = getCount("TAB_SWITCH");
  const tabReturns = getCount("TAB_RETURN");
  const fullscreenExits = getCount("FULLSCREEN_EXIT");
  const fullscreenEnters = getCount("FULLSCREEN_ENTER");
  const cameraInterruptions = getCount("CAMERA_INTERRUPTED");
  const cameraRestores = getCount("CAMERA_RESTORED");
  const microphoneInterruptions = getCount("MICROPHONE_INTERRUPTED");
  const microphoneRestores = getCount("MICROPHONE_RESTORED");
  const sessionConflicts = getCount("SESSION_CONFLICT");
  const escKeys = getCount("ESC_KEY");
  const windowBlurs = getCount("WINDOW_BLUR");

  const totalFromCounters = counters && typeof counters === "object"
    ? Object.values(counters).reduce((sum, n) => sum + (Number(n) || 0), 0)
    : 0;
  const totalEvents = Math.max(list.length, totalFromCounters);

  const technicalInterruptionsCount = cameraInterruptions + microphoneInterruptions;
  const navigationEventsCount = tabSwitches + fullscreenExits + escKeys + windowBlurs;
  const nonTechnicalNotableCount = navigationEventsCount + sessionConflicts;

  let overallStatus = "no_events";
  let statusLabel = "Clean — No Events Recorded";
  if (nonTechnicalNotableCount > 0) {
    overallStatus = "events_recorded";
    statusLabel = "Monitoring Events Recorded";
  } else if (technicalInterruptionsCount > 0) {
    overallStatus = "technical_interruptions_only";
    statusLabel = "Technical Interruptions Only";
  }

  const formattedEvents = list.slice(-MAX_REPORT_INTEGRITY_EVENTS).map((evt, idx) => {
    const type = normalizeIntegrityEventType(evt?.type);
    const tsMs = Number(evt?.timestamp) || Date.now();
    return {
      id: evt?.id || `evt_${idx + 1}`,
      type,
      category: evt?.category || categorizeIntegrityEvent(type),
      timestamp: tsMs,
      isoTimestamp: evt?.isoTimestamp || new Date(tsMs).toISOString(),
      questionIndex: Number.isFinite(Number(evt?.questionIndex)) ? Number(evt.questionIndex) : null,
      ...(evt?.metadata ? { metadata: evt.metadata } : {}),
    };
  });

  return {
    total_events: totalEvents,
    tab_switches: tabSwitches,
    tab_returns: tabReturns,
    fullscreen_exits: fullscreenExits,
    fullscreen_enters: fullscreenEnters,
    camera_interruptions: cameraInterruptions,
    camera_restores: cameraRestores,
    microphone_interruptions: microphoneInterruptions,
    microphone_restores: microphoneRestores,
    session_conflicts: sessionConflicts,
    esc_key_events: escKeys,
    window_blur_events: windowBlurs,
    technical_interruptions_count: technicalInterruptionsCount,
    navigation_events_count: navigationEventsCount,
    overall_status: overallStatus,
    status_label: statusLabel,
    consent_granted: Boolean(consentInfo?.granted),
    consent_timestamp: consentInfo?.timestamp || null,
    consent_version: consentInfo?.version || INTEGRITY_CONSENT_VERSION,
    events: formattedEvents,
    disclaimer:
      "Tab switches, fullscreen exits, and camera/microphone interruptions are recorded for transparency only. Technical interruptions are separated from navigation events and do not imply misconduct.",
  };
}
