/**
 * PrepSpaces Phase 1 — Frontend Integrity Event Client
 *
 * Responsibilities:
 * - Generates a per-tab clientInstanceId stored in sessionStorage (survives refresh).
 * - Detects browser tab duplication (where browsers clone sessionStorage into the new tab)
 *   using Web Locks API (primary, instant/race-free) with BroadcastChannel peer-probe fallback.
 *   When duplication is detected, the duplicate tab rotates to a fresh clientInstanceId so the
 *   backend rejects it with 409 SESSION_CONFLICT instead of letting both tabs share the same ID.
 * - Enforces explicit consent before transmitting any monitoring events.
 * - Deduplicates rapid duplicate events client-side and attaches clientEventId for server idempotency.
 * - Never crashes or interrupts the active interview on network failures.
 */

export const INTEGRITY_CONSENT_VERSION = "1.0";

const memoryInstanceIds = new Map();
const activeTabClaims = new Map(); // sessionId -> { id, runtimeId, releaseLock, channel }

const EVENT_TYPE_MAP = {
  tab_switch: "TAB_SWITCH",
  tab_return: "TAB_RETURN",
  fullscreen_exit: "FULLSCREEN_EXIT",
  fullscreen_enter: "FULLSCREEN_ENTER",
  camera_interrupted: "CAMERA_INTERRUPTED",
  camera_restored: "CAMERA_RESTORED",
  microphone_interrupted: "MICROPHONE_INTERRUPTED",
  microphone_restored: "MICROPHONE_RESTORED",
  session_conflict: "SESSION_CONFLICT",
  // Phase 3 events
  screen_share_started: "SCREEN_SHARE_STARTED",
  screen_share_stopped: "SCREEN_SHARE_STOPPED",
  screen_share_permission_denied: "SCREEN_SHARE_PERMISSION_DENIED",
  screen_share_incompatible_surface: "SCREEN_SHARE_INCOMPATIBLE_SURFACE",
  screen_share_policy_enforced: "SCREEN_SHARE_POLICY_ENFORCED",
  multiple_faces_detected: "MULTIPLE_FACES_DETECTED",
  no_face_detected: "NO_FACE_DETECTED",
  face_detection_restored: "FACE_DETECTION_RESTORED",
  mobile_phone_detected: "MOBILE_PHONE_DETECTED",
  mobile_phone_cleared: "MOBILE_PHONE_CLEARED",
  multi_monitor_detected: "MULTI_MONITOR_DETECTED",
  monitor_check_single: "MONITOR_CHECK_SINGLE",
  monitor_check_denied: "MONITOR_CHECK_DENIED",
  monitor_check_unsupported: "MONITOR_CHECK_UNSUPPORTED",
  proctoring_model_unavailable: "PROCTORING_MODEL_UNAVAILABLE",
  esc_key: "ESC_KEY",
  window_blur: "WINDOW_BLUR",
  copy_paste: "COPY_PASTE",
  devtools: "DEVTOOLS",
};

function makeRandomId(prefix = "id") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function readStoredInstanceId(sessionId) {
  const key = `prepspaces_client_inst_${sessionId}`;
  if (typeof window !== "undefined") {
    try {
      const existing = window.sessionStorage.getItem(key);
      if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
        return existing;
      }
    } catch {
      // Ignore storage access errors
    }
  }
  return memoryInstanceIds.get(String(sessionId)) || null;
}

function writeStoredInstanceId(sessionId, id) {
  const key = `prepspaces_client_inst_${sessionId}`;
  memoryInstanceIds.set(String(sessionId), id);
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(key, id);
    } catch {
      // Ignore storage access errors
    }
  }
}

/**
 * Returns a stable identifier for the current browser tab for a given interview session.
 * Stored in sessionStorage so refreshes keep the same ID while new tabs/devices get a new ID.
 * Note: For duplicated tabs (which clone sessionStorage), call acquireTabClientInstanceId()
 * to verify live ownership and rotate the ID if another live tab already holds it.
 */
export function getOrCreateClientInstanceId(sessionId) {
  if (!sessionId) return null;
  const active = activeTabClaims.get(String(sessionId));
  if (active?.id) return active.id;

  const existing = readStoredInstanceId(sessionId);
  if (existing) {
    memoryInstanceIds.set(String(sessionId), existing);
    return existing;
  }

  const next = makeRandomId("tab");
  writeStoredInstanceId(sessionId, next);
  return next;
}

function tryAcquireWebLock(lockName) {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.locks || typeof navigator.locks.request !== "function") {
      resolve({ supported: false, acquired: false, release: () => {} });
      return;
    }

    let settled = false;
    let releaseFn = null;

    navigator.locks
      .request(lockName, { ifAvailable: true }, async (lock) => {
        if (!lock) {
          if (!settled) {
            settled = true;
            resolve({ supported: true, acquired: false, release: () => {} });
          }
          return;
        }
        await new Promise((holdResolve) => {
          releaseFn = holdResolve;
          if (!settled) {
            settled = true;
            resolve({
              supported: true,
              acquired: true,
              release: () => {
                if (releaseFn) {
                  const fn = releaseFn;
                  releaseFn = null;
                  fn();
                }
              },
            });
          }
        });
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          resolve({ supported: false, acquired: false, release: () => {} });
        }
      });
  });
}

function setupBroadcastResponder(sessionId, candidateId, runtimeId, probeTimeoutMs = 120) {
  return new Promise((resolve) => {
    if (typeof BroadcastChannel === "undefined") {
      resolve({ peerDetected: false, channel: null });
      return;
    }

    let channel;
    try {
      channel = new BroadcastChannel(`prepspaces_tab_inst_${sessionId}`);
    } catch {
      resolve({ peerDetected: false, channel: null });
      return;
    }

    let peerDetected = false;
    let settled = false;

    channel.onmessage = (evt) => {
      const msg = evt?.data;
      if (!msg || typeof msg !== "object") return;
      if (msg.runtimeId === runtimeId) return;
      if (msg.type === "PING" && msg.clientInstanceId === candidateId) {
        try {
          channel.postMessage({
            type: "PONG",
            clientInstanceId: candidateId,
            runtimeId,
          });
        } catch {}
      } else if (msg.type === "PONG" && msg.clientInstanceId === candidateId && !settled) {
        peerDetected = true;
        settled = true;
        clearTimeout(timer);
        resolve({ peerDetected: true, channel });
      }
    };

    try {
      channel.postMessage({
        type: "PING",
        clientInstanceId: candidateId,
        runtimeId,
      });
    } catch {}

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve({ peerDetected, channel });
      }
    }, probeTimeoutMs);
  });
}

/**
 * Releases the in-browser Web Lock & BroadcastChannel for a session (e.g., on pagehide).
 */
export function releaseTabInstanceLock(sessionId) {
  if (!sessionId) return;
  const key = String(sessionId);
  const existing = activeTabClaims.get(key);
  if (!existing) return;
  activeTabClaims.delete(key);
  try {
    existing.releaseLock?.();
  } catch {}
  try {
    existing.channel?.close?.();
  } catch {}
}

/**
 * Acquires a live per-tab claim for `sessionId` and defends against browser tab duplication
 * (where Chrome/Edge/Firefox clone sessionStorage into the duplicated tab).
 *
 * Returns { clientInstanceId, wasDuplicateTab }.
 * - Legitimate same-tab refresh: old document unloaded -> lock is free -> NO peer PONG -> keeps same ID.
 * - Duplicated tab: original tab is alive -> Web Lock unavailable (or peer PONG) -> rotates to new ID!
 */
export async function acquireTabClientInstanceId(sessionId) {
  if (!sessionId) return { clientInstanceId: null, wasDuplicateTab: false };
  const key = String(sessionId);

  // Reuse claim if already acquired in this JS runtime
  const existingClaim = activeTabClaims.get(key);
  if (existingClaim?.id) {
    return { clientInstanceId: existingClaim.id, wasDuplicateTab: false };
  }

  let candidateId = readStoredInstanceId(key) || makeRandomId("tab");
  const runtimeId = makeRandomId("rt");
  let wasDuplicateTab = false;
  let releaseLock = () => {};
  let channel = null;

  // 1. Primary: Web Locks API (instant, race-free across all same-origin tabs including duplicated tabs)
  const lockRes = await tryAcquireWebLock(`prepspaces_tab_${key}_${candidateId}`);
  if (lockRes.supported) {
    if (lockRes.acquired) {
      releaseLock = lockRes.release;
    } else {
      // Another live tab already holds this exact clientInstanceId -> this is a duplicated tab!
      wasDuplicateTab = true;
      candidateId = makeRandomId("tab");
      const rotatedLock = await tryAcquireWebLock(`prepspaces_tab_${key}_${candidateId}`);
      if (rotatedLock.acquired) {
        releaseLock = rotatedLock.release;
      }
    }
  } else {
    // 2. Fallback: BroadcastChannel live-peer probe for environments without Web Locks
    const bcRes = await setupBroadcastResponder(key, candidateId, runtimeId, 120);
    channel = bcRes.channel;
    if (bcRes.peerDetected) {
      wasDuplicateTab = true;
      try {
        channel?.close?.();
      } catch {}
      candidateId = makeRandomId("tab");
      const rotatedBc = await setupBroadcastResponder(key, candidateId, runtimeId, 20);
      channel = rotatedBc.channel;
    }
  }

  writeStoredInstanceId(key, candidateId);
  activeTabClaims.set(key, { id: candidateId, runtimeId, releaseLock, channel });

  // Also ensure BroadcastChannel responder stays open alongside Web Lock when supported
  if (lockRes.supported && !channel && typeof BroadcastChannel !== "undefined") {
    try {
      const bc = new BroadcastChannel(`prepspaces_tab_inst_${key}`);
      bc.onmessage = (evt) => {
        const msg = evt?.data;
        if (msg?.type === "PING" && msg.clientInstanceId === candidateId && msg.runtimeId !== runtimeId) {
          try {
            bc.postMessage({ type: "PONG", clientInstanceId: candidateId, runtimeId });
          } catch {}
        }
      };
      const claim = activeTabClaims.get(key);
      if (claim) claim.channel = bc;
    } catch {}
  }

  return { clientInstanceId: candidateId, wasDuplicateTab };
}

/**
 * Maps local or mixed-case event names to canonical backend enum strings.
 */
export function mapIntegrityEventType(rawType) {
  if (!rawType || typeof rawType !== "string") return "unknown";
  const lower = rawType.trim().toLowerCase();
  if (EVENT_TYPE_MAP[lower]) return EVENT_TYPE_MAP[lower];
  return rawType.trim().toUpperCase().slice(0, 40);
}

/**
 * Creates a lightweight reporter scoped to one interview session.
 */
export function createIntegrityReporter({
  apiUrl = "",
  sessionId = null,
  getHeaders = () => ({ "Content-Type": "application/json" }),
  hasConsent = () => false,
  getMode = () => "voice",
  dedupeWindowMs = 2500,
  maxPendingQueue = 25,
} = {}) {
  const lastSentByType = new Map();
  const seenIncidentEvents = new Set();
  const pendingQueue = [];
  let flushing = false;

  async function sendPayload(payload) {
    const headers = getHeaders();
    return await fetch(`${apiUrl}/api/interviews/${sessionId}/violation`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  }

  async function flushPending() {
    if (flushing || pendingQueue.length === 0 || !sessionId || String(sessionId).startsWith("local_")) {
      return { flushed: 0, remaining: pendingQueue.length };
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return { flushed: 0, remaining: pendingQueue.length };
    }
    flushing = true;
    let flushed = 0;
    try {
      while (pendingQueue.length > 0) {
        const nextPayload = pendingQueue[0];
        try {
          const res = await sendPayload({
            ...nextPayload,
            metadata: {
              ...(nextPayload.metadata || {}),
              offlineQueued: true,
            },
          });
          if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
            pendingQueue.shift();
            if (res.ok) flushed++;
          } else {
            break;
          }
        } catch {
          break;
        }
      }
    } finally {
      flushing = false;
    }
    return { flushed, remaining: pendingQueue.length };
  }

  async function report(
    rawType,
    {
      questionIndex = null,
      metadata = null,
      incidentId = null,
      confidence = null,
      durationMs = null,
      detectionSource = null,
      skipDedupe = false,
    } = {}
  ) {
    if (!sessionId || String(sessionId).startsWith("local_")) {
      return { sent: false, reason: "local_session" };
    }
    if (!hasConsent()) {
      return { sent: false, reason: "no_consent" };
    }

    const type = mapIntegrityEventType(rawType);
    const now = Date.now();
    const safeIncidentId =
      typeof incidentId === "string" && /^[a-zA-Z0-9_-]{6,80}$/.test(incidentId.trim())
        ? incidentId.trim()
        : null;

    if (safeIncidentId) {
      const incKey = `${type}:${safeIncidentId}`;
      if (seenIncidentEvents.has(incKey)) {
        return { sent: false, reason: "duplicate_incident", type, incidentId: safeIncidentId };
      }
      seenIncidentEvents.add(incKey);
    } else if (!skipDedupe) {
      const lastTs = lastSentByType.get(type) || 0;
      if (dedupeWindowMs > 0 && now - lastTs < dedupeWindowMs) {
        return { sent: false, reason: "deduplicated" };
      }
      lastSentByType.set(type, now);
    }

    const clientEventId = makeRandomId("evt").slice(0, 40);
    const payload = {
      type,
      clientEventId,
      ...(safeIncidentId ? { incidentId: safeIncidentId } : {}),
      ...(Number.isFinite(Number(confidence)) && confidence !== null ? { confidence: Number(confidence) } : {}),
      ...(Number.isFinite(Number(durationMs)) && durationMs !== null ? { durationMs: Math.round(Number(durationMs)) } : {}),
      ...(typeof detectionSource === "string" && detectionSource.trim() ? { detectionSource: detectionSource.trim().slice(0, 40) } : {}),
      ...(Number.isFinite(Number(questionIndex)) ? { questionIndex: Number(questionIndex) } : {}),
      metadata: {
        mode: getMode(),
        ...(metadata && typeof metadata === "object" ? metadata : {}),
      },
    };

    try {
      const res = await sendPayload(payload);
      if (res.ok && pendingQueue.length > 0) {
        flushPending().catch(() => {});
      }
      return { sent: res.ok, status: res.status, type, clientEventId, incidentId: safeIncidentId };
    } catch {
      // Queue bounded retry payload on transient network interruption
      if (pendingQueue.length >= maxPendingQueue) {
        pendingQueue.shift();
      }
      pendingQueue.push(payload);
      return { sent: false, queued: true, reason: "network_error", type, clientEventId };
    }
  }

  async function recordConsent({ granted = false, mode = null } = {}) {
    if (!sessionId || String(sessionId).startsWith("local_")) {
      return { saved: false, reason: "local_session" };
    }
    try {
      const headers = getHeaders();
      const res = await fetch(`${apiUrl}/api/interviews/${sessionId}/integrity/consent`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          granted: Boolean(granted),
          mode: mode || getMode(),
          version: INTEGRITY_CONSENT_VERSION,
        }),
      });
      return { saved: res.ok, status: res.status };
    } catch {
      return { saved: false, reason: "network_error" };
    }
  }

  function getPendingCount() {
    return pendingQueue.length;
  }

  function reset() {
    lastSentByType.clear();
    seenIncidentEvents.clear();
    pendingQueue.length = 0;
  }

  return { report, recordConsent, flushPending, getPendingCount, reset };
}
