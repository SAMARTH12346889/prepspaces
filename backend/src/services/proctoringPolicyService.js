/**
 * PrepSpaces Phase 3 — Employer-Configurable Proctoring Policy Service
 *
 * Pure, dependency-free schema, normalization, validation, and policy-lookup
 * module shared across backend services, Durable Object coordination, and routes.
 *
 * Design principles:
 * - Default policy disables all Phase 3 active sensors so existing mock interviews,
 *   Text Mode, and Phase 1 flows remain 100% backward-compatible.
 * - Never allows continuous raw webcam footage or raw screen recording storage.
 * - Server always owns risk weights, thresholds, and severity classification.
 */

export const PROCTORING_POLICY_VERSION = "3.0";

export const SCREEN_SHARE_MODES = Object.freeze(["disabled", "optional", "required"]);
export const ALLOWED_CAPTURE_SURFACES = Object.freeze(["monitor", "window", "browser"]);
export const SCREEN_SHARE_ENFORCE_ACTIONS = Object.freeze([
  "warn_and_pause",
  "log_only",
  "end_session",
]);
export const MONITOR_CHECK_ACTIONS = Object.freeze(["log_only", "warn"]);
export const ALLOWED_REVIEW_STATUSES = Object.freeze([
  "unreviewed",
  "acknowledged",
  "dismissed",
  "escalated",
  "technical_issue",
]);

export const DEFAULT_RISK_WEIGHTS = Object.freeze({
  TAB_SWITCH: 6,
  FULLSCREEN_EXIT: 8,
  ESC_KEY: 5,
  WINDOW_BLUR: 4,
  COPY_PASTE: 6,
  DEVTOOLS: 8,
  SESSION_CONFLICT: 18,
  SCREEN_SHARE_STOPPED: 16,
  SCREEN_SHARE_PERMISSION_DENIED: 12,
  SCREEN_SHARE_INCOMPATIBLE_SURFACE: 10,
  SCREEN_SHARE_POLICY_ENFORCED: 14,
  MULTIPLE_FACES_DETECTED: 22,
  NO_FACE_DETECTED: 8,
  MOBILE_PHONE_DETECTED: 20,
  MULTI_MONITOR_DETECTED: 8,
  // Explicitly 0 — never penalize unsupported browsers, denied monitor checks, or technical drops
  MONITOR_CHECK_UNSUPPORTED: 0,
  MONITOR_CHECK_DENIED: 0,
  MONITOR_CHECK_SINGLE: 0,
  CAMERA_INTERRUPTED: 0,
  CAMERA_RESTORED: 0,
  MICROPHONE_INTERRUPTED: 0,
  MICROPHONE_RESTORED: 0,
  SCREEN_SHARE_STARTED: 0,
  FACE_DETECTION_RESTORED: 0,
  MOBILE_PHONE_CLEARED: 0,
  PROCTORING_MODEL_UNAVAILABLE: 0,
  TAB_RETURN: 0,
  FULLSCREEN_ENTER: 0,
  unknown: 0,
});

export const DEFAULT_PROCTORING_POLICY = Object.freeze({
  version: PROCTORING_POLICY_VERSION,
  screenSharing: Object.freeze({
    mode: "disabled",
    allowedSurfaces: Object.freeze(["monitor", "window", "browser"]),
    enforceAction: "warn_and_pause",
  }),
  faceDetection: Object.freeze({
    enabled: false,
    minConfidence: 0.65,
    sustainedDurationMs: 3000,
    cooldownMs: 15000,
    maxTransientMisses: 3,
  }),
  phoneDetection: Object.freeze({
    enabled: false,
    minConfidence: 0.6,
    sustainedDurationMs: 2500,
    cooldownMs: 20000,
    minFrames: 3,
    minBoxAreaRatio: 0.015,
  }),
  monitorCheck: Object.freeze({
    enabled: false,
    onMultipleDisplays: "log_only",
  }),
  aggregation: Object.freeze({
    cooldownMs: 10000,
    lowThreshold: 15,
    mediumThreshold: 40,
    highThreshold: 70,
    weights: DEFAULT_RISK_WEIGHTS,
  }),
  retention: Object.freeze({
    days: 90,
    storeRawMedia: false,
  }),
  discloseMonitoring: true,
});

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function clampInt(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

/**
 * Returns a fresh deep clone of the default proctoring policy.
 */
export function cloneDefaultProctoringPolicy() {
  return {
    version: PROCTORING_POLICY_VERSION,
    screenSharing: {
      mode: DEFAULT_PROCTORING_POLICY.screenSharing.mode,
      allowedSurfaces: [...DEFAULT_PROCTORING_POLICY.screenSharing.allowedSurfaces],
      enforceAction: DEFAULT_PROCTORING_POLICY.screenSharing.enforceAction,
    },
    faceDetection: { ...DEFAULT_PROCTORING_POLICY.faceDetection },
    phoneDetection: { ...DEFAULT_PROCTORING_POLICY.phoneDetection },
    monitorCheck: { ...DEFAULT_PROCTORING_POLICY.monitorCheck },
    aggregation: {
      ...DEFAULT_PROCTORING_POLICY.aggregation,
      weights: { ...DEFAULT_RISK_WEIGHTS },
    },
    retention: { ...DEFAULT_PROCTORING_POLICY.retention },
    discloseMonitoring: true,
  };
}

/**
 * Validates and normalizes an incoming proctoring policy object.
 * Invalid fields safely fall back to defaults (or return errors when `strict: true`).
 */
export function normalizeProctoringPolicy(rawPolicy, { basePolicy = null, strict = false } = {}) {
  const base = basePolicy ? normalizeProctoringPolicy(basePolicy) : cloneDefaultProctoringPolicy();
  const errors = [];

  if (rawPolicy === null || rawPolicy === undefined) {
    return strict ? { valid: true, policy: base, errors: [] } : base;
  }

  if (typeof rawPolicy !== "object" || Array.isArray(rawPolicy)) {
    if (strict) {
      return { valid: false, policy: base, errors: ["Policy must be an object."] };
    }
    return base;
  }

  const next = {
    version: PROCTORING_POLICY_VERSION,
    screenSharing: { ...base.screenSharing, allowedSurfaces: [...base.screenSharing.allowedSurfaces] },
    faceDetection: { ...base.faceDetection },
    phoneDetection: { ...base.phoneDetection },
    monitorCheck: { ...base.monitorCheck },
    aggregation: { ...base.aggregation, weights: { ...base.aggregation.weights } },
    retention: { ...base.retention, storeRawMedia: false },
    discloseMonitoring: true,
  };

  // Screen sharing
  if (rawPolicy.screenSharing && typeof rawPolicy.screenSharing === "object") {
    const ss = rawPolicy.screenSharing;
    if (ss.mode !== undefined) {
      if (SCREEN_SHARE_MODES.includes(ss.mode)) {
        next.screenSharing.mode = ss.mode;
      } else {
        errors.push(`screenSharing.mode must be one of: ${SCREEN_SHARE_MODES.join(", ")}.`);
      }
    }
    if (ss.allowedSurfaces !== undefined) {
      if (Array.isArray(ss.allowedSurfaces)) {
        const filtered = [...new Set(ss.allowedSurfaces.filter((s) => ALLOWED_CAPTURE_SURFACES.includes(s)))];
        if (filtered.length > 0) {
          next.screenSharing.allowedSurfaces = filtered;
        } else {
          errors.push(`screenSharing.allowedSurfaces must contain at least one of: ${ALLOWED_CAPTURE_SURFACES.join(", ")}.`);
        }
      } else {
        errors.push("screenSharing.allowedSurfaces must be an array.");
      }
    }
    if (ss.enforceAction !== undefined) {
      if (SCREEN_SHARE_ENFORCE_ACTIONS.includes(ss.enforceAction)) {
        next.screenSharing.enforceAction = ss.enforceAction;
      } else {
        errors.push(`screenSharing.enforceAction must be one of: ${SCREEN_SHARE_ENFORCE_ACTIONS.join(", ")}.`);
      }
    }
  }

  // Face detection
  if (rawPolicy.faceDetection && typeof rawPolicy.faceDetection === "object") {
    const fd = rawPolicy.faceDetection;
    if (fd.enabled !== undefined) next.faceDetection.enabled = Boolean(fd.enabled);
    if (fd.minConfidence !== undefined) {
      next.faceDetection.minConfidence = Number(clampNumber(fd.minConfidence, 0.5, 0.95, base.faceDetection.minConfidence).toFixed(2));
    }
    if (fd.sustainedDurationMs !== undefined) {
      next.faceDetection.sustainedDurationMs = clampInt(fd.sustainedDurationMs, 1000, 15000, base.faceDetection.sustainedDurationMs);
    }
    if (fd.cooldownMs !== undefined) {
      next.faceDetection.cooldownMs = clampInt(fd.cooldownMs, 5000, 60000, base.faceDetection.cooldownMs);
    }
    if (fd.maxTransientMisses !== undefined) {
      next.faceDetection.maxTransientMisses = clampInt(fd.maxTransientMisses, 1, 10, base.faceDetection.maxTransientMisses);
    }
  }

  // Phone detection
  if (rawPolicy.phoneDetection && typeof rawPolicy.phoneDetection === "object") {
    const pd = rawPolicy.phoneDetection;
    if (pd.enabled !== undefined) next.phoneDetection.enabled = Boolean(pd.enabled);
    if (pd.minConfidence !== undefined) {
      next.phoneDetection.minConfidence = Number(clampNumber(pd.minConfidence, 0.5, 0.95, base.phoneDetection.minConfidence).toFixed(2));
    }
    if (pd.sustainedDurationMs !== undefined) {
      next.phoneDetection.sustainedDurationMs = clampInt(pd.sustainedDurationMs, 1000, 15000, base.phoneDetection.sustainedDurationMs);
    }
    if (pd.cooldownMs !== undefined) {
      next.phoneDetection.cooldownMs = clampInt(pd.cooldownMs, 5000, 60000, base.phoneDetection.cooldownMs);
    }
    if (pd.minFrames !== undefined) {
      next.phoneDetection.minFrames = clampInt(pd.minFrames, 2, 10, base.phoneDetection.minFrames);
    }
    if (pd.minBoxAreaRatio !== undefined) {
      next.phoneDetection.minBoxAreaRatio = Number(clampNumber(pd.minBoxAreaRatio, 0.005, 0.2, base.phoneDetection.minBoxAreaRatio).toFixed(3));
    }
  }

  // Monitor checks
  if (rawPolicy.monitorCheck && typeof rawPolicy.monitorCheck === "object") {
    const mc = rawPolicy.monitorCheck;
    if (mc.enabled !== undefined) next.monitorCheck.enabled = Boolean(mc.enabled);
    if (mc.onMultipleDisplays !== undefined) {
      if (MONITOR_CHECK_ACTIONS.includes(mc.onMultipleDisplays)) {
        next.monitorCheck.onMultipleDisplays = mc.onMultipleDisplays;
      } else {
        errors.push(`monitorCheck.onMultipleDisplays must be one of: ${MONITOR_CHECK_ACTIONS.join(", ")}.`);
      }
    }
  }

  // Aggregation thresholds (server-side authoritative; weights clamped safely)
  if (rawPolicy.aggregation && typeof rawPolicy.aggregation === "object") {
    const ag = rawPolicy.aggregation;
    if (ag.cooldownMs !== undefined) {
      next.aggregation.cooldownMs = clampInt(ag.cooldownMs, 2000, 120000, base.aggregation.cooldownMs);
    }
    if (ag.lowThreshold !== undefined) {
      next.aggregation.lowThreshold = clampInt(ag.lowThreshold, 5, 50, base.aggregation.lowThreshold);
    }
    if (ag.mediumThreshold !== undefined) {
      next.aggregation.mediumThreshold = clampInt(
        ag.mediumThreshold,
        next.aggregation.lowThreshold + 5,
        85,
        base.aggregation.mediumThreshold
      );
    }
    if (ag.highThreshold !== undefined) {
      next.aggregation.highThreshold = clampInt(
        ag.highThreshold,
        next.aggregation.mediumThreshold + 5,
        100,
        base.aggregation.highThreshold
      );
    }
    if (ag.weights && typeof ag.weights === "object" && !Array.isArray(ag.weights)) {
      for (const [key, val] of Object.entries(ag.weights)) {
        if (Object.prototype.hasOwnProperty.call(DEFAULT_RISK_WEIGHTS, key)) {
          // Never allow turning unsupported/denied monitor checks or camera/mic drops into risk weights
          if (
            key === "MONITOR_CHECK_UNSUPPORTED" ||
            key === "MONITOR_CHECK_DENIED" ||
            key === "MONITOR_CHECK_SINGLE" ||
            key === "CAMERA_INTERRUPTED" ||
            key === "MICROPHONE_INTERRUPTED"
          ) {
            continue;
          }
          next.aggregation.weights[key] = clampInt(val, 0, 40, DEFAULT_RISK_WEIGHTS[key]);
        }
      }
    }
  }

  // Retention (hard-locked storeRawMedia: false by privacy invariant)
  if (rawPolicy.retention && typeof rawPolicy.retention === "object") {
    const ret = rawPolicy.retention;
    if (ret.days !== undefined) {
      next.retention.days = clampInt(ret.days, 1, 365, base.retention.days);
    }
    if (ret.storeRawMedia === true && strict) {
      errors.push("Continuous raw webcam or screen recording storage (retention.storeRawMedia) is disabled by privacy policy.");
    }
    next.retention.storeRawMedia = false;
  }

  // Always disclose monitoring to candidates
  next.discloseMonitoring = true;

  if (strict) {
    return { valid: errors.length === 0, policy: next, errors };
  }
  return next;
}

/**
 * Returns a human-readable policy rule label relevant to a given event type.
 */
export function resolveRelevantPolicyLabel(eventType, policy = null) {
  const p = normalizeProctoringPolicy(policy);
  switch (eventType) {
    case "SCREEN_SHARE_STARTED":
    case "SCREEN_SHARE_STOPPED":
    case "SCREEN_SHARE_PERMISSION_DENIED":
    case "SCREEN_SHARE_INCOMPATIBLE_SURFACE":
    case "SCREEN_SHARE_POLICY_ENFORCED":
      return `screenSharing:${p.screenSharing.mode} (${p.screenSharing.enforceAction})`;
    case "MULTIPLE_FACES_DETECTED":
    case "NO_FACE_DETECTED":
    case "FACE_DETECTION_RESTORED":
      return `faceDetection:${p.faceDetection.enabled ? "enabled" : "disabled"} (min ${p.faceDetection.minConfidence}, ${Math.round(p.faceDetection.sustainedDurationMs / 1000)}s)`;
    case "MOBILE_PHONE_DETECTED":
    case "MOBILE_PHONE_CLEARED":
      return `phoneDetection:${p.phoneDetection.enabled ? "enabled" : "disabled"} (min ${p.phoneDetection.minConfidence}, ${Math.round(p.phoneDetection.sustainedDurationMs / 1000)}s)`;
    case "MULTI_MONITOR_DETECTED":
    case "MONITOR_CHECK_SINGLE":
    case "MONITOR_CHECK_DENIED":
    case "MONITOR_CHECK_UNSUPPORTED":
      return `monitorCheck:${p.monitorCheck.enabled ? "enabled" : "disabled"} (${p.monitorCheck.onMultipleDisplays})`;
    case "CAMERA_INTERRUPTED":
    case "CAMERA_RESTORED":
    case "MICROPHONE_INTERRUPTED":
    case "MICROPHONE_RESTORED":
      return "media:camera_mic_continuity";
    case "TAB_SWITCH":
    case "TAB_RETURN":
    case "FULLSCREEN_EXIT":
    case "FULLSCREEN_ENTER":
    case "ESC_KEY":
    case "WINDOW_BLUR":
      return "session:navigation_monitoring";
    case "SESSION_CONFLICT":
      return "session:single_active_instance";
    case "PROCTORING_MODEL_UNAVAILABLE":
      return "system:on_device_vision_fallback";
    default:
      return "session:integrity_monitoring";
  }
}

/**
 * Computes retention expiration ISO timestamp for a given policy.
 */
export function computeRetentionExpiryIso(policy = null, fromTimestampMs = Date.now()) {
  const p = normalizeProctoringPolicy(policy);
  const days = clampInt(p.retention?.days, 1, 365, 90);
  return new Date(Number(fromTimestampMs) + days * 86400000).toISOString();
}

/**
 * Returns whether any Phase 3 proctoring sensor is actively enabled in the policy.
 */
export function hasActivePhase3Proctoring(policy = null) {
  const p = normalizeProctoringPolicy(policy);
  return Boolean(
    p.screenSharing.mode !== "disabled" ||
      p.faceDetection.enabled ||
      p.phoneDetection.enabled ||
      p.monitorCheck.enabled
  );
}

/**
 * Public, candidate-safe subset of a proctoring policy (strips internal risk weights).
 */
export function sanitizePolicyForClient(policy = null) {
  const p = normalizeProctoringPolicy(policy);
  return {
    version: p.version,
    screenSharing: { ...p.screenSharing, allowedSurfaces: [...p.screenSharing.allowedSurfaces] },
    faceDetection: { ...p.faceDetection },
    phoneDetection: { ...p.phoneDetection },
    monitorCheck: { ...p.monitorCheck },
    retention: { days: p.retention.days, storeRawMedia: false },
    discloseMonitoring: true,
  };
}
