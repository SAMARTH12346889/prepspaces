/**
 * PrepSpaces Phase 3 — On-Device Computer Vision Proctoring Service
 *
 * Uses `@mediapipe/tasks-vision` (FaceDetector + ObjectDetector) dynamically
 * imported so standard sessions pay ZERO initial bundle cost.
 *
 * Privacy & Performance Guarantees:
 * - 100% on-device browser inference (WASM/WebGL). Never uploads camera frames.
 * - Pure incident state machine applies confidence, duration, minFrames, cooldown,
 *   and transient-miss hysteresis so brief glitches never fire duplicate alerts.
 * - Adaptive interval throttling automatically slows down on low-end laptops when
 *   inference latency rises.
 * - Degrades gracefully without crashing or blocking the interview if WASM/models
 *   cannot load (e.g., offline, CSP restriction, or older hardware).
 */

// Self-hosted matching @mediapipe/tasks-vision 1.0.1 WASM & official .tflite models.
// Zero third-party CDN dependencies required under production CSP ('self' 'wasm-unsafe-eval').
const DEFAULT_WASM_PATH = "/mediapipe/wasm";
const DEFAULT_FACE_MODEL_URL = "/mediapipe/models/blaze_face_short_range.tflite";
const DEFAULT_OBJECT_MODEL_URL = "/mediapipe/models/efficientdet_lite0.tflite";

const PHONE_CATEGORY_NAMES = new Set([
  "cell phone",
  "mobile phone",
  "telephone",
  "smartphone",
]);

function makeIncidentId(prefix = "inc") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Pure, deterministic incident tracker for sustained vision detections.
 *
 * Transitions:
 * - idle -> pending (on positive frame meeting confidence threshold)
 * - pending -> active (once elapsed >= sustainedDurationMs AND confirmFrames >= minFrames AND cooldown elapsed)
 *   -> emits `start` event ONCE per continuous incident with stable `incidentId`
 * - pending/active tolerates up to `maxTransientMisses` dropped frames (temporary occlusion / lighting dip)
 * - active -> idle (after misses > maxTransientMisses)
 *   -> emits `clear` event with total `durationMs`
 */
export function createDetectionIncidentTracker({
  prefix = "inc",
  minConfidence = 0.65,
  sustainedDurationMs = 3000,
  cooldownMs = 15000,
  maxTransientMisses = 3,
  minFrames = 2,
} = {}) {
  let state = "idle"; // idle | pending | active
  let pendingStartMs = null;
  let activeStartMs = null;
  let incidentId = null;
  let missCount = 0;
  let confirmFrames = 0;
  let confidenceSum = 0;
  let peakConfidence = 0;
  let lastEmittedAt = -Infinity;
  let lastCount = 0;

  function reset() {
    state = "idle";
    pendingStartMs = null;
    activeStartMs = null;
    incidentId = null;
    missCount = 0;
    confirmFrames = 0;
    confidenceSum = 0;
    peakConfidence = 0;
    lastCount = 0;
  }

  function update({ detected = false, confidence = 0, count = 0, nowMs = Date.now() } = {}) {
    const safeConf = Number.isFinite(Number(confidence)) ? Math.max(0, Math.min(1, Number(confidence))) : 0;
    const isPositive = Boolean(detected) && safeConf >= minConfidence;

    if (isPositive) {
      missCount = 0;
      lastCount = Math.max(lastCount, Number(count) || 1);
      if (state === "idle") {
        state = "pending";
        pendingStartMs = nowMs;
        confirmFrames = 1;
        confidenceSum = safeConf;
        peakConfidence = safeConf;
        return { transition: null, state };
      }

      confirmFrames += 1;
      confidenceSum += safeConf;
      peakConfidence = Math.max(peakConfidence, safeConf);

      if (state === "pending") {
        const elapsed = nowMs - pendingStartMs;
        const cooldownOk = nowMs - lastEmittedAt >= cooldownMs;
        if (elapsed >= sustainedDurationMs && confirmFrames >= minFrames && cooldownOk) {
          state = "active";
          activeStartMs = pendingStartMs;
          incidentId = makeIncidentId(prefix);
          lastEmittedAt = nowMs;
          const avgConfidence = Number((confidenceSum / confirmFrames).toFixed(3));
          return {
            transition: "start",
            state,
            incidentId,
            confidence: avgConfidence,
            peakConfidence: Number(peakConfidence.toFixed(3)),
            durationMs: Math.round(elapsed),
            framesConfirmed: confirmFrames,
            count: lastCount,
          };
        }
      }
      return { transition: null, state };
    }

    // Negative frame (missed detection or low confidence)
    if (state === "idle") {
      return { transition: null, state };
    }

    missCount += 1;
    if (missCount <= maxTransientMisses) {
      // Tolerate brief transient detection failure / lighting blink
      return { transition: null, state, transientMiss: true, missCount };
    }

    if (state === "active") {
      const closedIncidentId = incidentId;
      const totalDurationMs = Math.max(0, nowMs - (activeStartMs !== null ? activeStartMs : nowMs));
      const avgConfidence = confirmFrames > 0 ? Number((confidenceSum / confirmFrames).toFixed(3)) : null;
      reset();
      return {
        transition: "clear",
        state: "idle",
        incidentId: closedIncidentId,
        durationMs: Math.round(totalDurationMs),
        confidence: avgConfidence,
      };
    }

    // Pending incident ended before reaching sustained threshold -> harmless transient glitch
    reset();
    return { transition: "discarded_transient", state: "idle" };
  }

  function getState() {
    return { state, incidentId, confirmFrames, missCount };
  }

  return { update, reset, getState };
}

/**
 * Extracts validated mobile-phone detections from MediaPipe ObjectDetector output.
 * Reduces false positives using confidence threshold and minimum bounding-box area ratio.
 */
export function filterPhoneDetections(
  rawDetections = [],
  { frameWidth = 640, frameHeight = 480, minConfidence = 0.6, minBoxAreaRatio = 0.015 } = {}
) {
  if (!Array.isArray(rawDetections) || rawDetections.length === 0) {
    return { detected: false, count: 0, maxConfidence: 0, maxBoxAreaRatio: 0, detections: [] };
  }
  const frameArea = Math.max(1, Number(frameWidth) * Number(frameHeight));
  const accepted = [];

  for (const det of rawDetections) {
    const categories = Array.isArray(det?.categories) ? det.categories : [];
    const phoneCat = categories.find((cat) => {
      const name = String(cat?.categoryName || cat?.displayName || "").trim().toLowerCase();
      return PHONE_CATEGORY_NAMES.has(name);
    });
    if (!phoneCat) continue;

    const score = Number(phoneCat.score);
    if (!Number.isFinite(score) || score < minConfidence) continue;

    const box = det?.boundingBox;
    const width = Number(box?.width) || 0;
    const height = Number(box?.height) || 0;
    const areaRatio = (width * height) / frameArea;
    if (width <= 0 || height <= 0 || areaRatio < minBoxAreaRatio) continue;

    // Reject implausibly extreme aspect ratios (> 5:1) that are typically edge artifacts
    const aspect = Math.max(width / height, height / width);
    if (aspect > 5) continue;

    accepted.push({
      label: String(phoneCat.categoryName || "cell phone").toLowerCase(),
      confidence: Number(score.toFixed(3)),
      boxAreaRatio: Number(areaRatio.toFixed(4)),
    });
  }

  if (accepted.length === 0) {
    return { detected: false, count: 0, maxConfidence: 0, maxBoxAreaRatio: 0, detections: [] };
  }

  return {
    detected: true,
    count: accepted.length,
    maxConfidence: Math.max(...accepted.map((d) => d.confidence)),
    maxBoxAreaRatio: Math.max(...accepted.map((d) => d.boxAreaRatio)),
    detections: accepted,
  };
}

/**
 * Evaluates face count and average/secondary face confidence from MediaPipe FaceDetector output.
 */
export function evaluateFaceDetections(rawDetections = [], { minConfidence = 0.65 } = {}) {
  const validFaces = (Array.isArray(rawDetections) ? rawDetections : [])
    .map((det) => {
      const score = Number(det?.categories?.[0]?.score);
      return Number.isFinite(score) ? score : 0;
    })
    .filter((score) => score >= minConfidence)
    .sort((a, b) => b - a);

  const faceCount = validFaces.length;
  return {
    faceCount,
    multipleDetected: faceCount > 1,
    noFaceDetected: faceCount === 0,
    secondaryConfidence: faceCount > 1 ? Number(validFaces[1].toFixed(3)) : 0,
    primaryConfidence: faceCount > 0 ? Number(validFaces[0].toFixed(3)) : 0,
  };
}

function getEnvSetting(key, fallback) {
  try {
    return (typeof import.meta !== "undefined" && import.meta.env?.[key]) || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Creates a throttled, on-device MediaPipe vision monitor attached to a `<video>` element.
 * Starts lazily and dynamically imports `@mediapipe/tasks-vision`.
 */
export function createVisionMonitor({
  getVideoEl = () => null,
  policy = null,
  baseIntervalMs = 800,
  onEvent = () => {},
  onStatusChange = () => {},
} = {}) {
  const faceCfg = policy?.faceDetection || {};
  const phoneCfg = policy?.phoneDetection || {};
  const enableFace = Boolean(faceCfg.enabled);
  const enablePhone = Boolean(phoneCfg.enabled);

  let running = false;
  let stopped = false;
  let timerId = null;
  let faceDetector = null;
  let objectDetector = null;
  let delegateUsed = null;
  let lastTimestampMs = 0;

  // Performance metrics for low-end device telemetry
  let checksRun = 0;
  let totalInferenceMs = 0;
  let maxInferenceMs = 0;
  let currentIntervalMs = Math.max(500, baseIntervalMs);

  const multiFaceTracker = createDetectionIncidentTracker({
    prefix: "mface",
    minConfidence: faceCfg.minConfidence ?? 0.65,
    sustainedDurationMs: faceCfg.sustainedDurationMs ?? 3000,
    cooldownMs: faceCfg.cooldownMs ?? 15000,
    maxTransientMisses: faceCfg.maxTransientMisses ?? 3,
    minFrames: 2,
  });

  const phoneTracker = createDetectionIncidentTracker({
    prefix: "phone",
    minConfidence: phoneCfg.minConfidence ?? 0.6,
    sustainedDurationMs: phoneCfg.sustainedDurationMs ?? 2500,
    cooldownMs: phoneCfg.cooldownMs ?? 20000,
    maxTransientMisses: 2,
    minFrames: phoneCfg.minFrames ?? 3,
  });

  async function initDetectors() {
    const wasmPath = getEnvSetting("VITE_MEDIAPIPE_WASM_PATH", DEFAULT_WASM_PATH);
    const faceModelUrl = getEnvSetting("VITE_MEDIAPIPE_FACE_MODEL_URL", DEFAULT_FACE_MODEL_URL);
    const objectModelUrl = getEnvSetting("VITE_MEDIAPIPE_OBJECT_MODEL_URL", DEFAULT_OBJECT_MODEL_URL);

    const visionPkg = await import("@mediapipe/tasks-vision");
    const { FilesetResolver, FaceDetector, ObjectDetector } = visionPkg;

    const hasWebGLSupport = () => {
      try {
        if (typeof document === "undefined") return false;
        const c = document.createElement("canvas");
        return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
      } catch {
        return false;
      }
    };

    const tryInitWithDelegate = async (delegate) => {
      const vision = await FilesetResolver.forVisionTasks(wasmPath);
      let fDet = null;
      let oDet = null;
      if (enableFace) {
        fDet = await FaceDetector.createFromOptions(vision, {
          baseOptions: { modelAssetPath: faceModelUrl, delegate },
          runningMode: "VIDEO",
          minDetectionConfidence: Math.max(0.45, (faceCfg.minConfidence ?? 0.65) - 0.1),
        });
      }
      if (enablePhone) {
        oDet = await ObjectDetector.createFromOptions(vision, {
          baseOptions: { modelAssetPath: objectModelUrl, delegate },
          runningMode: "VIDEO",
          scoreThreshold: Math.max(0.4, (phoneCfg.minConfidence ?? 0.6) - 0.1),
          maxResults: 8,
          categoryAllowlist: ["cell phone"],
        });
      }
      return { fDet, oDet, delegate };
    };

    if (hasWebGLSupport()) {
      try {
        return await tryInitWithDelegate("GPU");
      } catch {
        return await tryInitWithDelegate("CPU");
      }
    }
    return await tryInitWithDelegate("CPU");
  }

  function scheduleNext() {
    if (!running || stopped) return;
    timerId = setTimeout(runStep, currentIntervalMs);
  }

  function runStep() {
    if (!running || stopped) return;
    const videoEl = getVideoEl();
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) {
      scheduleNext();
      return;
    }

    const start = typeof performance !== "undefined" ? performance.now() : Date.now();
    const nowWall = Date.now();
    // MediaPipe VIDEO mode requires strictly monotonically increasing timestamps
    const videoTs = Math.max(lastTimestampMs + 1, Math.round(start));
    lastTimestampMs = videoTs;

    try {
      if (enableFace && faceDetector) {
        const faceRes = faceDetector.detectForVideo(videoEl, videoTs);
        const evalFace = evaluateFaceDetections(faceRes?.detections || [], {
          minConfidence: faceCfg.minConfidence ?? 0.65,
        });
        const transition = multiFaceTracker.update({
          detected: evalFace.multipleDetected,
          confidence: evalFace.secondaryConfidence,
          count: evalFace.faceCount,
          nowMs: nowWall,
        });

        if (transition.transition === "start") {
          onEvent({
            type: "MULTIPLE_FACES_DETECTED",
            incidentId: transition.incidentId,
            confidence: transition.confidence,
            durationMs: transition.durationMs,
            detectionSource: "mediapipe_face_detector",
            metadata: {
              faceCount: transition.count,
              framesConfirmed: transition.framesConfirmed,
              modelName: "blaze_face_short_range",
            },
          });
        } else if (transition.transition === "clear") {
          onEvent({
            type: "FACE_DETECTION_RESTORED",
            incidentId: transition.incidentId,
            confidence: transition.confidence,
            durationMs: transition.durationMs,
            detectionSource: "mediapipe_face_detector",
            metadata: {
              faceCount: evalFace.faceCount,
              reason: "single_face_or_cleared",
            },
          });
        }
      }

      if (enablePhone && objectDetector) {
        const objRes = objectDetector.detectForVideo(videoEl, videoTs);
        const filtered = filterPhoneDetections(objRes?.detections || [], {
          frameWidth: videoEl.videoWidth,
          frameHeight: videoEl.videoHeight,
          minConfidence: phoneCfg.minConfidence ?? 0.6,
          minBoxAreaRatio: phoneCfg.minBoxAreaRatio ?? 0.015,
        });
        const transition = phoneTracker.update({
          detected: filtered.detected,
          confidence: filtered.maxConfidence,
          count: filtered.count,
          nowMs: nowWall,
        });

        if (transition.transition === "start") {
          onEvent({
            type: "MOBILE_PHONE_DETECTED",
            incidentId: transition.incidentId,
            confidence: transition.confidence,
            durationMs: transition.durationMs,
            detectionSource: "mediapipe_object_detector",
            metadata: {
              detectionCount: transition.count,
              boxAreaRatio: filtered.maxBoxAreaRatio,
              framesConfirmed: transition.framesConfirmed,
              label: filtered.detections[0]?.label || "cell phone",
              modelName: "efficientdet_lite0",
            },
          });
        } else if (transition.transition === "clear") {
          onEvent({
            type: "MOBILE_PHONE_CLEARED",
            incidentId: transition.incidentId,
            confidence: transition.confidence,
            durationMs: transition.durationMs,
            detectionSource: "mediapipe_object_detector",
            metadata: {
              reason: "phone_no_longer_visible",
            },
          });
        }
      }
    } catch {
      // Never crash active interview due to transient frame/WASM error
    }

    const elapsed = (typeof performance !== "undefined" ? performance.now() : Date.now()) - start;
    checksRun += 1;
    totalInferenceMs += elapsed;
    maxInferenceMs = Math.max(maxInferenceMs, elapsed);

    // Adaptive throttling for low-end laptops: back off when inference is slow
    if (elapsed > 220) {
      currentIntervalMs = Math.min(2500, Math.max(baseIntervalMs, 1800));
    } else if (elapsed > 120) {
      currentIntervalMs = Math.min(1800, Math.max(baseIntervalMs, 1200));
    } else {
      currentIntervalMs = Math.max(500, baseIntervalMs);
    }

    scheduleNext();
  }

  async function start() {
    if ((!enableFace && !enablePhone) || running || stopped) {
      return { started: false, reason: !enableFace && !enablePhone ? "disabled_by_policy" : "already_active" };
    }
    onStatusChange({ status: "loading", delegate: null });
    try {
      const init = await initDetectors();
      if (stopped) {
        init.fDet?.close?.();
        init.oDet?.close?.();
        return { started: false, reason: "stopped_during_init" };
      }
      faceDetector = init.fDet;
      objectDetector = init.oDet;
      delegateUsed = init.delegate;
      running = true;
      onStatusChange({ status: "active", delegate: delegateUsed });
      scheduleNext();
      return { started: true, delegate: delegateUsed };
    } catch (err) {
      onStatusChange({ status: "unavailable", error: err?.message || "model_load_failed" });
      onEvent({
        type: "PROCTORING_MODEL_UNAVAILABLE",
        detectionSource: "client",
        metadata: {
          reason: "on_device_model_load_failed",
          errorName: err?.name || "Error",
          details: String(err?.message || "Unable to load MediaPipe vision models.").slice(0, 120),
        },
      });
      return { started: false, status: "unavailable", error: err?.message || "model_load_failed" };
    }
  }

  function stop() {
    stopped = true;
    running = false;
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    try {
      faceDetector?.close?.();
    } catch {}
    try {
      objectDetector?.close?.();
    } catch {}
    faceDetector = null;
    objectDetector = null;
    multiFaceTracker.reset();
    phoneTracker.reset();
    onStatusChange({ status: "stopped", delegate: delegateUsed });
  }

  function getPerformanceStats() {
    return {
      checksRun,
      avgInferenceMs: checksRun > 0 ? Number((totalInferenceMs / checksRun).toFixed(2)) : 0,
      maxInferenceMs: Number(maxInferenceMs.toFixed(2)),
      currentIntervalMs,
      delegate: delegateUsed,
    };
  }

  return { start, stop, getPerformanceStats };
}
