/**
 * PrepSpaces Phase 1 & Phase 3 — Integrity Event Schema, Validation,
 * Server-Side Aggregation & Evidence Timeline Helpers
 *
 * Pure, dependency-free module (imports only proctoringPolicyService.js) shared by
 * interviewService.js, reportService.js, rateLimitAndKeyManager.js, and interviewRoutes.js.
 *
 * Design principles:
 * - Strictly separates technical interruptions (camera/mic), unsupported/denied checks,
 *   navigation events, screen sharing, vision signals, and display checks.
 * - Never trusts client-submitted risk scores, severities, or review statuses.
 * - Never classifies an unsupported browser or single detection as cheating.
 * - Caps stored event payloads to keep Cloudflare KV & DO records compact.
 */

import {
  ALLOWED_REVIEW_STATUSES,
  DEFAULT_RISK_WEIGHTS,
  computeRetentionExpiryIso,
  hasActivePhase3Proctoring,
  normalizeProctoringPolicy,
  resolveRelevantPolicyLabel,
  sanitizePolicyForClient,
} from "./proctoringPolicyService.js";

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
  // Structured Phase 3 — Screen sharing events
  "SCREEN_SHARE_STARTED",
  "SCREEN_SHARE_STOPPED",
  "SCREEN_SHARE_PERMISSION_DENIED",
  "SCREEN_SHARE_INCOMPATIBLE_SURFACE",
  "SCREEN_SHARE_POLICY_ENFORCED",
  // Structured Phase 3 — On-device computer vision events
  "MULTIPLE_FACES_DETECTED",
  "NO_FACE_DETECTED",
  "FACE_DETECTION_RESTORED",
  "MOBILE_PHONE_DETECTED",
  "MOBILE_PHONE_CLEARED",
  // Structured Phase 3 — Browser multiple-monitor check events
  "MULTI_MONITOR_DETECTED",
  "MONITOR_CHECK_SINGLE",
  "MONITOR_CHECK_DENIED",
  "MONITOR_CHECK_UNSUPPORTED",
  // Structured Phase 3 — System/model fallback events
  "PROCTORING_MODEL_UNAVAILABLE",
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

export const SCREEN_SHARE_EVENT_TYPES = new Set([
  "SCREEN_SHARE_STARTED",
  "SCREEN_SHARE_STOPPED",
  "SCREEN_SHARE_PERMISSION_DENIED",
  "SCREEN_SHARE_INCOMPATIBLE_SURFACE",
  "SCREEN_SHARE_POLICY_ENFORCED",
]);

export const VISION_EVENT_TYPES = new Set([
  "MULTIPLE_FACES_DETECTED",
  "NO_FACE_DETECTED",
  "FACE_DETECTION_RESTORED",
  "MOBILE_PHONE_DETECTED",
  "MOBILE_PHONE_CLEARED",
]);

export const DISPLAY_EVENT_TYPES = new Set([
  "MULTI_MONITOR_DETECTED",
  "MONITOR_CHECK_SINGLE",
  "MONITOR_CHECK_DENIED",
  "MONITOR_CHECK_UNSUPPORTED",
]);

export const SYSTEM_EVENT_TYPES = new Set(["PROCTORING_MODEL_UNAVAILABLE"]);

const NON_SUSPICIOUS_INFORMATIONAL_EVENTS = new Set([
  "TAB_RETURN",
  "FULLSCREEN_ENTER",
  "CAMERA_RESTORED",
  "MICROPHONE_RESTORED",
  "SCREEN_SHARE_STARTED",
  "FACE_DETECTION_RESTORED",
  "MOBILE_PHONE_CLEARED",
  "MONITOR_CHECK_SINGLE",
  "MONITOR_CHECK_DENIED",
  "MONITOR_CHECK_UNSUPPORTED",
  "PROCTORING_MODEL_UNAVAILABLE",
]);

const ALLOWED_METADATA_KEYS = new Set([
  // Phase 1 keys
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
  // Phase 3 bounded keys (never raw frames, base64, blobs, images, or tokens)
  "surface",
  "allowedSurfaces",
  "confidence",
  "faceCount",
  "detectionCount",
  "detectionSource",
  "boxAreaRatio",
  "displayCount",
  "browserSupported",
  "permissionState",
  "policyMode",
  "enforceAction",
  "incidentId",
  "framesConfirmed",
  "modelName",
  "label",
  "isExtended",
  "offlineQueued",
]);

const ALLOWED_DETECTION_SOURCES = new Set([
  "client",
  "server",
  "browser_visibility_api",
  "browser_fullscreen_api",
  "media_devices_api",
  "screen_capture_api",
  "mediapipe_face_detector",
  "mediapipe_object_detector",
  "window_management_api",
  "screen_extended_api",
  "session_coordinator",
]);

/**
 * Classifies an integrity event into a neutral category.
 */
export function categorizeIntegrityEvent(eventType = "unknown") {
  if (TECHNICAL_EVENT_TYPES.has(eventType)) return "technical";
  if (NAVIGATION_EVENT_TYPES.has(eventType)) return "navigation";
  if (CONFLICT_EVENT_TYPES.has(eventType)) return "session_conflict";
  if (SCREEN_SHARE_EVENT_TYPES.has(eventType)) return "screen_sharing";
  if (VISION_EVENT_TYPES.has(eventType)) return "vision";
  if (DISPLAY_EVENT_TYPES.has(eventType)) return "display";
  if (SYSTEM_EVENT_TYPES.has(eventType)) return "system";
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
 * Validates optional incidentId format (used to deduplicate one continuous incident).
 */
export function normalizeIncidentId(rawId) {
  if (typeof rawId !== "string") return null;
  const cleaned = rawId.trim();
  if (!/^[a-zA-Z0-9_-]{6,80}$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Normalizes confidence score to [0, 1] rounded to 3 decimals, or null if absent/invalid.
 */
export function normalizeConfidence(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") return null;
  const num = Number(rawValue);
  if (!Number.isFinite(num)) return null;
  return Number(Math.max(0, Math.min(1, num)).toFixed(3));
}

/**
 * Normalizes duration in milliseconds to a bounded non-negative integer, or null.
 */
export function normalizeDurationMs(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") return null;
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.min(Math.round(num), 86400000);
}

/**
 * Normalizes detection source label against an allowlist.
 */
export function normalizeDetectionSource(rawSource, eventType = "unknown", fallbackSource = "client") {
  if (typeof rawSource === "string") {
    const cleaned = rawSource.trim().toLowerCase().slice(0, 40);
    if (ALLOWED_DETECTION_SOURCES.has(cleaned)) return cleaned;
  }
  switch (eventType) {
    case "TAB_SWITCH":
    case "TAB_RETURN":
      return "browser_visibility_api";
    case "FULLSCREEN_EXIT":
    case "FULLSCREEN_ENTER":
      return "browser_fullscreen_api";
    case "CAMERA_INTERRUPTED":
    case "CAMERA_RESTORED":
    case "MICROPHONE_INTERRUPTED":
    case "MICROPHONE_RESTORED":
      return "media_devices_api";
    case "SCREEN_SHARE_STARTED":
    case "SCREEN_SHARE_STOPPED":
    case "SCREEN_SHARE_PERMISSION_DENIED":
    case "SCREEN_SHARE_INCOMPATIBLE_SURFACE":
      return "screen_capture_api";
    case "SCREEN_SHARE_POLICY_ENFORCED":
    case "SESSION_CONFLICT":
      return "session_coordinator";
    case "MULTIPLE_FACES_DETECTED":
    case "NO_FACE_DETECTED":
    case "FACE_DETECTION_RESTORED":
      return "mediapipe_face_detector";
    case "MOBILE_PHONE_DETECTED":
    case "MOBILE_PHONE_CLEARED":
      return "mediapipe_object_detector";
    case "MULTI_MONITOR_DETECTED":
    case "MONITOR_CHECK_SINGLE":
    case "MONITOR_CHECK_DENIED":
    case "MONITOR_CHECK_UNSUPPORTED":
      return "window_management_api";
    default:
      return fallbackSource === "server" ? "server" : "client";
  }
}

/**
 * Authoritative server-side severity classification.
 * Never accepts client-submitted severity or risk score!
 */
export function classifyEventSeverity({
  eventType = "unknown",
  confidence = null,
  durationMs = null,
  policy = null,
} = {}) {
  const p = normalizeProctoringPolicy(policy);
  if (NON_SUSPICIOUS_INFORMATIONAL_EVENTS.has(eventType)) {
    return "info";
  }
  if (TECHNICAL_EVENT_TYPES.has(eventType)) {
    return "info";
  }

  switch (eventType) {
    case "MULTIPLE_FACES_DETECTED":
      if ((durationMs !== null && durationMs >= p.faceDetection.sustainedDurationMs * 2) || (confidence !== null && confidence >= 0.85)) {
        return "high";
      }
      return "medium";
    case "MOBILE_PHONE_DETECTED":
      if ((durationMs !== null && durationMs >= p.phoneDetection.sustainedDurationMs * 2) || (confidence !== null && confidence >= 0.82)) {
        return "high";
      }
      return "medium";
    case "SCREEN_SHARE_STOPPED":
    case "SCREEN_SHARE_POLICY_ENFORCED":
      return p.screenSharing.mode === "required" ? "high" : "low";
    case "SCREEN_SHARE_PERMISSION_DENIED":
      return p.screenSharing.mode === "required" ? "high" : "info";
    case "SCREEN_SHARE_INCOMPATIBLE_SURFACE":
      return "medium";
    case "SESSION_CONFLICT":
      return "high";
    case "MULTI_MONITOR_DETECTED":
      return p.monitorCheck.onMultipleDisplays === "warn" ? "low" : "info";
    case "NO_FACE_DETECTED":
    case "FULLSCREEN_EXIT":
    case "TAB_SWITCH":
    case "DEVTOOLS":
      return "low";
    case "ESC_KEY":
    case "WINDOW_BLUR":
    case "COPY_PASTE":
      return "low";
    default:
      return "info";
  }
}

/**
 * Sanitizes event metadata to safe, bounded primitives only.
 * Never persists raw media, base64 images, tokens, risk scores, or nested blobs.
 */
export function sanitizeIntegrityMetadata(rawMetadata) {
  if (!rawMetadata || typeof rawMetadata !== "object" || Array.isArray(rawMetadata)) {
    return null;
  }
  const clean = {};
  let count = 0;
  for (const [key, value] of Object.entries(rawMetadata)) {
    if (count >= 16) break;
    if (!ALLOWED_METADATA_KEYS.has(key)) continue;
    if (value === null || value === undefined) continue;
    if (typeof value === "string") {
      // Reject accidental base64/data-URI payloads
      if (/^data:image\//i.test(value) || value.length > 256) continue;
      clean[key] = value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 160);
      count++;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      if (key === "confidence" || key === "boxAreaRatio") {
        clean[key] = Number(Math.max(0, Math.min(1, value)).toFixed(3));
      } else if (key === "durationMs") {
        clean[key] = Math.max(0, Math.min(Math.round(value), 86400000));
      } else {
        clean[key] = Math.round(value);
      }
      count++;
    } else if (typeof value === "boolean") {
      clean[key] = value;
      count++;
    } else if (key === "allowedSurfaces" && Array.isArray(value)) {
      const safeArr = value
        .filter((item) => typeof item === "string" && ["monitor", "window", "browser"].includes(item))
        .slice(0, 3);
      if (safeArr.length > 0) {
        clean[key] = safeArr;
        count++;
      }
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
 * Resolves the server-side cooldown window (ms) for a given event type & policy.
 */
export function resolveEventCooldownMs(eventType, policy = null, defaultDedupeMs = DEFAULT_DEDUPE_WINDOW_MS) {
  const p = normalizeProctoringPolicy(policy);
  switch (eventType) {
    case "MULTIPLE_FACES_DETECTED":
    case "NO_FACE_DETECTED":
      return p.faceDetection.cooldownMs;
    case "MOBILE_PHONE_DETECTED":
      return p.phoneDetection.cooldownMs;
    case "SCREEN_SHARE_STOPPED":
    case "SCREEN_SHARE_INCOMPATIBLE_SURFACE":
    case "SCREEN_SHARE_PERMISSION_DENIED":
      return p.aggregation.cooldownMs;
    case "MULTI_MONITOR_DETECTED":
      return Math.max(p.aggregation.cooldownMs, 30000);
    case "MONITOR_CHECK_SINGLE":
    case "MONITOR_CHECK_DENIED":
    case "MONITOR_CHECK_UNSUPPORTED":
    case "PROCTORING_MODEL_UNAVAILABLE":
      return 60000;
    default:
      return defaultDedupeMs;
  }
}

/**
 * Formats a single event record into the canonical enriched evidence-timeline entry.
 */
export function formatEvidenceTimelineEvent(evt, idx = 0, policy = null) {
  const type = normalizeIntegrityEventType(evt?.type);
  const tsMs = Number(evt?.timestamp) || Date.now();
  const confidence = normalizeConfidence(evt?.confidence ?? evt?.metadata?.confidence);
  const durationMs = normalizeDurationMs(evt?.durationMs ?? evt?.metadata?.durationMs);
  const detectionSource = normalizeDetectionSource(
    evt?.detectionSource || evt?.metadata?.detectionSource || evt?.source,
    type,
    evt?.source === "server" ? "server" : "client"
  );
  const severity = classifyEventSeverity({ eventType: type, confidence, durationMs, policy });
  const reviewStatus = ALLOWED_REVIEW_STATUSES.includes(evt?.reviewStatus) ? evt.reviewStatus : "unreviewed";
  const incidentId = normalizeIncidentId(evt?.incidentId || evt?.metadata?.incidentId);

  return {
    id: evt?.id || `evt_${idx + 1}`,
    type,
    category: evt?.category || categorizeIntegrityEvent(type),
    source: evt?.source === "server" ? "server" : "client",
    detectionSource,
    timestamp: tsMs,
    isoTimestamp: evt?.isoTimestamp || new Date(tsMs).toISOString(),
    durationMs,
    confidence,
    severity,
    relevantPolicy: evt?.relevantPolicy || resolveRelevantPolicyLabel(type, policy),
    reviewStatus,
    reviewNote: typeof evt?.reviewNote === "string" ? evt.reviewNote : null,
    reviewedAt: evt?.reviewedAt || null,
    reviewedBy: evt?.reviewedBy || null,
    questionIndex: Number.isFinite(Number(evt?.questionIndex)) ? Number(evt.questionIndex) : null,
    ...(incidentId ? { incidentId } : {}),
    ...(evt?.metadata ? { metadata: evt.metadata } : {}),
  };
}

/**
 * Centralized server-side suspicious activity aggregation with explainable risk assessment.
 *
 * Guarantees:
 * - Unsupported browsers & denied monitor permissions contribute ZERO risk score.
 * - Technical camera/mic interruptions are tracked separately and contribute ZERO risk score.
 * - Events dismissed or marked technical_issue by an authorized reviewer are excluded from risk score.
 * - A single detection never automatically proves cheating or disqualifies a candidate.
 * - Repeated detections within an incident or cooldown window are deduplicated.
 */
export function aggregateProctoringEvents(rawEvents = [], policy = null, counters = null) {
  const p = normalizeProctoringPolicy(policy);
  const weights = p.aggregation?.weights || DEFAULT_RISK_WEIGHTS;
  const events = (Array.isArray(rawEvents) ? rawEvents : []).map((e, i) => formatEvidenceTimelineEvent(e, i, p));

  const seenIncidentIds = new Set();
  const lastAcceptedByType = new Map();
  const signalBuckets = new Map();
  let deduplicatedCount = 0;

  // Group and deduplicate chronologically
  const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);

  for (const evt of sorted) {
    const type = evt.type;
    const baseWeight = Number(weights[type] ?? DEFAULT_RISK_WEIGHTS[type] ?? 0);

    // Dismissed or technical-issue reviewer overrides exclude the event from scoring
    if (evt.reviewStatus === "dismissed" || evt.reviewStatus === "technical_issue") {
      continue;
    }

    // Track monitor check status & technical interruptions separately without adding risk
    if (baseWeight <= 0) {
      continue;
    }

    // Incident-level deduplication
    if (evt.incidentId) {
      const incKey = `${type}:${evt.incidentId}`;
      if (seenIncidentIds.has(incKey)) {
        deduplicatedCount++;
        continue;
      }
      seenIncidentIds.add(incKey);
    }

    // Cooldown-level deduplication (except distinct incidentIds already allowed above)
    const cooldownMs = resolveEventCooldownMs(type, p, p.aggregation.cooldownMs);
    const prevTs = lastAcceptedByType.get(type);
    if (!evt.incidentId && prevTs !== undefined && evt.timestamp - prevTs < cooldownMs) {
      deduplicatedCount++;
      continue;
    }
    lastAcceptedByType.set(type, evt.timestamp);

    let bucket = signalBuckets.get(type);
    if (!bucket) {
      bucket = {
        signal: type,
        category: evt.category,
        count: 0,
        totalDurationMs: 0,
        confidenceSum: 0,
        confidenceSamples: 0,
        maxSeverity: "info",
        weightContribution: 0,
      };
      signalBuckets.set(type, bucket);
    }

    bucket.count += 1;
    if (evt.durationMs !== null) {
      bucket.totalDurationMs += evt.durationMs;
    }
    if (evt.confidence !== null) {
      bucket.confidenceSum += evt.confidence;
      bucket.confidenceSamples += 1;
    }
    const sevRank = { info: 0, low: 1, medium: 2, high: 3 };
    if ((sevRank[evt.severity] || 0) > (sevRank[bucket.maxSeverity] || 0)) {
      bucket.maxSeverity = evt.severity;
    }

    // Apply confidence multiplier (only softens uncertain low-confidence events) & diminishing returns for repeats
    const confMultiplier = evt.confidence !== null ? Math.max(0.55, Math.min(1, evt.confidence)) : 1;
    const repeatMultiplier = bucket.count === 1 ? 1 : bucket.count === 2 ? 0.75 : 0.5;
    // Cap per-signal contribution to avoid a single noisy sensor dominating the assessment
    const addition = Math.round(baseWeight * confMultiplier * repeatMultiplier);
    bucket.weightContribution = Math.min(45, bucket.weightContribution + addition);
  }

  let rawScore = 0;
  const factors = [];
  for (const bucket of signalBuckets.values()) {
    rawScore += bucket.weightContribution;
    const avgConfidence =
      bucket.confidenceSamples > 0
        ? Number((bucket.confidenceSum / bucket.confidenceSamples).toFixed(3))
        : null;
    factors.push({
      signal: bucket.signal,
      category: bucket.category,
      count: bucket.count,
      totalDurationMs: bucket.totalDurationMs,
      avgConfidence,
      maxSeverity: bucket.maxSeverity,
      weightContribution: bucket.weightContribution,
      explanation: `${bucket.count} distinct ${bucket.signal.replace(/_/g, " ").toLowerCase()} event${bucket.count === 1 ? "" : "s"}${
        bucket.totalDurationMs > 0 ? ` (${Math.round(bucket.totalDurationMs / 1000)}s total)` : ""
      }${avgConfidence !== null ? ` at avg confidence ${Math.round(avgConfidence * 100)}%` : ""}.`,
    });
  }

  factors.sort((a, b) => b.weightContribution - a.weightContribution);

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const lowT = p.aggregation.lowThreshold;
  const medT = p.aggregation.mediumThreshold;
  const highT = p.aggregation.highThreshold;

  let level = "none";
  let label = "No Notable Signals";
  if (score >= highT) {
    level = "elevated";
    label = "Elevated Review Priority";
  } else if (score >= medT) {
    level = "moderate";
    label = "Moderate Review Signals";
  } else if (score >= lowT || factors.length > 0) {
    level = "low";
    label = "Low Review Signals";
  }

  // Distinct signal diversity check: a single isolated detection is explicitly noted
  const distinctSignalCount = factors.length;
  const summary =
    factors.length === 0
      ? "No notable proctoring or integrity signals were aggregated during this session."
      : distinctSignalCount === 1 && factors[0].count === 1
      ? `One isolated signal recorded (${factors[0].signal.replace(/_/g, " ").toLowerCase()}). A single detection does not prove misconduct and requires human context.`
      : `${factors.reduce((sum, f) => sum + f.count, 0)} aggregated signal event(s) across ${distinctSignalCount} signal type(s). Review the chronological evidence timeline for context.`;

  // Latest monitor check status (distinguishing multiple, single, denied, unsupported)
  const monitorEvents = sorted.filter((e) => DISPLAY_EVENT_TYPES.has(e.type));
  const latestMonitor = monitorEvents.length > 0 ? monitorEvents[monitorEvents.length - 1] : null;
  let monitorCheckStatus = "not_checked";
  if (latestMonitor) {
    if (latestMonitor.type === "MULTI_MONITOR_DETECTED") monitorCheckStatus = "multiple_detected";
    else if (latestMonitor.type === "MONITOR_CHECK_SINGLE") monitorCheckStatus = "single";
    else if (latestMonitor.type === "MONITOR_CHECK_DENIED") monitorCheckStatus = "permission_denied";
    else if (latestMonitor.type === "MONITOR_CHECK_UNSUPPORTED") monitorCheckStatus = "unsupported";
  }

  const countOf = (type) => {
    const fromEvents = sorted.filter((e) => e.type === type).length;
    const fromCounters = Number(counters?.[type]) || 0;
    return Math.max(fromEvents, fromCounters);
  };

  return {
    score,
    level,
    label,
    summary,
    factors,
    deduplicated_count: deduplicatedCount,
    distinct_signal_types: distinctSignalCount,
    monitor_check_status: monitorCheckStatus,
    counts: {
      screen_share_started: countOf("SCREEN_SHARE_STARTED"),
      screen_share_stopped: countOf("SCREEN_SHARE_STOPPED"),
      screen_share_permission_denied: countOf("SCREEN_SHARE_PERMISSION_DENIED"),
      screen_share_incompatible_surface: countOf("SCREEN_SHARE_INCOMPATIBLE_SURFACE"),
      screen_share_policy_enforced: countOf("SCREEN_SHARE_POLICY_ENFORCED"),
      multiple_faces_detected: countOf("MULTIPLE_FACES_DETECTED"),
      no_face_detected: countOf("NO_FACE_DETECTED"),
      mobile_phone_detected: countOf("MOBILE_PHONE_DETECTED"),
      multi_monitor_detected: countOf("MULTI_MONITOR_DETECTED"),
      monitor_check_denied: countOf("MONITOR_CHECK_DENIED"),
      monitor_check_unsupported: countOf("MONITOR_CHECK_UNSUPPORTED"),
      proctoring_model_unavailable: countOf("PROCTORING_MODEL_UNAVAILABLE"),
    },
    non_accusatory_note:
      "Signals are aggregated server-side for authorized human review only. A single detection never proves cheating or automatically disqualifies a candidate. Unsupported browsers, permission denials for display checks, and camera/microphone drops carry zero risk weight.",
    generated_at: new Date().toISOString(),
  };
}

/**
 * Builds the neutral, structured integrity summary for interview reports & API responses.
 * Preserves every Phase 1 field unchanged while adding Phase 3 aggregation & evidence timeline.
 */
export function buildIntegritySummary(
  violations = [],
  consentInfo = null,
  counters = null,
  policy = null
) {
  const list = Array.isArray(violations) ? violations : [];
  const effectivePolicy = normalizeProctoringPolicy(policy);
  const counted = {};
  for (const type of ALLOWED_INTEGRITY_EVENT_TYPES) {
    counted[type] = 0;
  }

  for (const evt of list) {
    const t = normalizeIntegrityEventType(evt?.type);
    counted[t] = (counted[t] || 0) + 1;
  }

  // Prefer cumulative server counters when events array has been capped
  const getCount = (key) => {
    const fromCounters = Number(counters?.[key]);
    if (Number.isFinite(fromCounters) && fromCounters > (counted[key] || 0)) {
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

  const screenShareStops = getCount("SCREEN_SHARE_STOPPED");
  const screenShareIncompatible = getCount("SCREEN_SHARE_INCOMPATIBLE_SURFACE");
  const screenShareDenied = getCount("SCREEN_SHARE_PERMISSION_DENIED");
  const multipleFaces = getCount("MULTIPLE_FACES_DETECTED");
  const mobilePhones = getCount("MOBILE_PHONE_DETECTED");
  const multiMonitors = getCount("MULTI_MONITOR_DETECTED");

  const totalFromCounters = counters && typeof counters === "object"
    ? Object.values(counters).reduce((sum, n) => sum + (Number(n) || 0), 0)
    : 0;
  const totalEvents = Math.max(list.length, totalFromCounters);

  const technicalInterruptionsCount = cameraInterruptions + microphoneInterruptions;
  const navigationEventsCount = tabSwitches + fullscreenExits + escKeys + windowBlurs;
  const phase3NotableCount =
    screenShareStops +
    screenShareIncompatible +
    (effectivePolicy.screenSharing.mode === "required" ? screenShareDenied : 0) +
    multipleFaces +
    mobilePhones +
    multiMonitors;
  const nonTechnicalNotableCount = navigationEventsCount + sessionConflicts + phase3NotableCount;

  let overallStatus = "no_events";
  let statusLabel = "Clean — No Events Recorded";
  if (nonTechnicalNotableCount > 0) {
    overallStatus = "events_recorded";
    statusLabel = "Monitoring Events Recorded";
  } else if (technicalInterruptionsCount > 0) {
    overallStatus = "technical_interruptions_only";
    statusLabel = "Technical Interruptions Only";
  }

  const formattedEvents = list
    .slice(-MAX_REPORT_INTEGRITY_EVENTS)
    .map((evt, idx) => formatEvidenceTimelineEvent(evt, idx, effectivePolicy));

  const riskAssessment = aggregateProctoringEvents(list, effectivePolicy, counters);
  const phase3Active =
    hasActivePhase3Proctoring(effectivePolicy) ||
    formattedEvents.some((e) =>
      ["screen_sharing", "vision", "display", "system"].includes(e.category)
    );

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
    // Phase 3 additive fields
    phase3_active: phase3Active,
    risk_assessment: riskAssessment,
    proctoring_summary: riskAssessment.counts,
    policy_snapshot: sanitizePolicyForClient(effectivePolicy),
    retention_expires_at: computeRetentionExpiryIso(effectivePolicy),
    evidence_timeline: formattedEvents,
    disclaimer:
      "Tab switches, fullscreen exits, screen-sharing changes, vision signals, and camera/microphone interruptions are recorded for transparency only. Technical interruptions and unsupported browsers are separated from notable events and do not imply misconduct.",
  };
}
