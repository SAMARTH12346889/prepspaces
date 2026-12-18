/**
 * Groq Client with Centralized Quota Coordinator, Pre-Reservation, Reconciliation, & Safe Fallback
 *
 * Production Rules:
 * - Zero hardcoded API keys: reads strictly from Worker Secrets (env.GROQ_API_KEY_1..5)
 *   or Node process.env during automated test runs.
 * - Cross-Worker-Instance Coordination: routes state, reservations & quota tracking through
 *   getCoordinatorClient(env) (backed by InterviewCoordinatorDO in Cloudflare Workers).
 * - Organization/Project-Wide Limits:
 *   Never assumes switching Groq API keys bypasses shared org/project limits.
 * - Priority & Guardrails:
 *   Live interview evaluation takes highest priority; background report synthesis and
 *   Answer Improvement Studio requests reserve headroom for live candidates and defer cleanly.
 * - Error-Handling Discipline:
 *   - 429: respects Retry-After/reset headers, never creates retry bursts.
 *   - 400: fails fast without blind retries.
 *   - 401/403: marks key auth/config error and logs internal alert; does not loop on bad key.
 *   - 5xx / transient network errors: bounded jittered exponential backoff before fallback.
 */

import {
  getCoordinatorClient,
  CANDIDATE_COOLDOWN_NOTIFICATION,
} from "./rateLimitAndKeyManager.js";

/**
 * Resolves the 5-key array strictly from Cloudflare Worker Secrets (env) or Node process.env.
 * Never returns hardcoded secrets. Missing slots remain null so slot->key indexing (1..5) stays deterministic.
 *
 * @param {object} [env] - Cloudflare Worker environment bindings
 * @returns {(string|null)[]} 5-element array (indices 0..4 correspond to Keys 1..5)
 */
export function getGroqApiKeySlots(env) {
  const slots = [];
  for (let i = 1; i <= 5; i++) {
    const val =
      env?.[`GROQ_API_KEY_${i}`] ||
      (typeof process !== "undefined" ? process.env?.[`GROQ_API_KEY_${i}`] : null);
    slots.push(val && typeof val === "string" && val.trim() ? val.trim() : null);
  }
  return slots;
}

/**
 * Returns array of configured, distinct Groq API keys (for compatibility checks).
 */
export function getGroqApiKeys(env) {
  const slots = getGroqApiKeySlots(env).filter(Boolean);
  const legacyKey =
    env?.GROQ_API_KEY ||
    (typeof process !== "undefined" ? process.env?.GROQ_API_KEY : null);
  if (legacyKey && typeof legacyKey === "string" && legacyKey.trim() && !slots.includes(legacyKey.trim())) {
    slots.unshift(legacyKey.trim());
  }
  return Array.from(new Set(slots));
}

export function isRetryableGroqError(status) {
  return [429, 500, 502, 503, 504].includes(status);
}

function serializeHeaders(headers) {
  if (!headers) return {};
  if (typeof headers.entries === "function") {
    const out = {};
    for (const [k, v] of headers.entries()) {
      out[k.toLowerCase()] = v;
    }
    return out;
  }
  return { ...headers };
}

function buildFallbackPendingResponse(execPlan) {
  const payload = {
    fallbackPending: true,
    notificationRequired: true,
    notificationMessage: execPlan.notificationMessage || CANDIDATE_COOLDOWN_NOTIFICATION,
    fallbackType: execPlan.fallbackType || "RESERVED_KEY_5",
    skipGroqRotation: Boolean(execPlan.skipGroqRotation),
    primaryKeyIndex: execPlan.primaryKeyIndex || null,
    sessionProgressSaved: true,
  };
  const res = new Response(JSON.stringify(payload), {
    status: 202,
    headers: { "Content-Type": "application/json", "X-PrepSpaces-Fallback-Pending": "1" },
  });
  res.fallbackPending = true;
  res.candidateNotification = payload.notificationMessage;
  return res;
}

function buildSyntheticThrottleResponse(message, retryAfterSeconds = 30) {
  const res = new Response(
    JSON.stringify({
      error: message || "Provider/Organization quota cooldown active",
      skipGroqRotation: true,
      retryAfterSeconds,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
  res.skipGroqRotation = true;
  return res;
}

async function jitteredSleep(attempt, baseMs = 180) {
  const jitter = Math.floor(Math.random() * 120);
  const delay = Math.min(1200, baseMs * Math.pow(2, attempt) + jitter);
  await new Promise((r) => setTimeout(r, delay));
}

/**
 * Executes a Groq API request with:
 * - Assigned slot key (1..4) isolation or priority-aware key reservation
 * - Pre-fallback notification BEFORE calling Key 5 or secondary fallback
 * - Organization/project-wide limit detection (never rotating keys on shared limits)
 * - Token pre-reservation & post-response reconciliation
 * - Bounded backoff on transient 5xx / network failures; fast-fail on 400 / 401
 */
export async function fetchGroqWithFallback(
  url,
  init = {},
  env = null,
  callLabel = "GroqAPI",
  options = {}
) {
  const keySlots = getGroqApiKeySlots(env);
  const coordinator = getCoordinatorClient(env);
  const fetchFn = typeof options.fetchFn === "function" ? options.fetchFn : fetch;

  const preferredKeyIndex = options.preferredKeyIndex || options.assignedKeyIndex || null;
  const sessionId = options.sessionId || null;
  const slotId = options.slotId || null;
  const serviceType = callLabel.toLowerCase().includes("whisper")
    ? "whisper"
    : callLabel.toLowerCase().includes("tts")
    ? "tts"
    : "llm";
  const model = options.model || (serviceType === "whisper" ? "whisper-large-v3-turbo" : "llama-3.3-70b-versatile");
  const estimatedTokens = Number(options.estimatedTokens || options.tokens || 600);
  const priority = options.priority || (callLabel.toLowerCase().includes("report") ? "report_synthesis" : callLabel.toLowerCase().includes("studio") ? "studio_improvement" : "live_evaluation");
  const operationType = options.operationType || callLabel;
  const twoPhaseFallback = Boolean(options.twoPhaseFallback);
  const allowBackupFallback = Boolean(options.allowBackupFallback);
  const maxTransientRetries = Number(options.maxTransientRetries ?? 1);
  const retryBaseDelayMs = Number(options.retryBaseDelayMs ?? 150);

  let notifiedBeforeFallback = false;
  let candidateNotification = null;

  const notifyBeforeFallback = async (plan) => {
    candidateNotification = plan.notificationMessage || CANDIDATE_COOLDOWN_NOTIFICATION;
    if (!notifiedBeforeFallback) {
      notifiedBeforeFallback = true;
      if (typeof options.onBeforeFallback === "function") {
        await options.onBeforeFallback({
          message: candidateNotification,
          fallbackType: plan.fallbackType,
          primaryKeyIndex: plan.primaryKeyIndex,
          nextKeyIndex: plan.keyIndex,
          skipGroqRotation: plan.skipGroqRotation,
        });
      }
    }
  };

  // Fast exit if zero keys are configured in environment
  if (!keySlots.some(Boolean)) {
    throw new Error(`[GroqClient:${callLabel}] No Groq API keys configured in environment.`);
  }

  // 1. Check execution plan with coordinator BEFORE calling Groq
  let execPlan = null;
  if (preferredKeyIndex || sessionId || slotId) {
    execPlan = await coordinator.getExecutionKeyForSlot({
      slotId,
      sessionId,
      assignedKeyIndex: preferredKeyIndex,
      serviceType,
    });

    if (execPlan.isFallback) {
      if (twoPhaseFallback && !allowBackupFallback) {
        return buildFallbackPendingResponse(execPlan);
      }

      await notifyBeforeFallback(execPlan);

      if (execPlan.skipGroqRotation || !execPlan.keyIndex) {
        const exhaustedRes = buildSyntheticThrottleResponse(
          "Provider/Organization quota cooldown active",
          execPlan.expectedResetSeconds || 30
        );
        exhaustedRes.candidateNotification = candidateNotification;
        return exhaustedRes;
      }
    }
  }

  // Build ordered key indices to try in this phase
  const keysToTry = [];
  if (execPlan) {
    if (execPlan.keyIndex) keysToTry.push(execPlan.keyIndex);
    if (!execPlan.isFallback && !keysToTry.includes(5) && priority === "live_evaluation") {
      keysToTry.push(5);
    }
  } else {
    const maxK = priority === "live_evaluation" ? 5 : 4;
    for (let k = 1; k <= maxK; k++) {
      if (keySlots[k - 1]) keysToTry.push(k);
    }
  }

  let lastResponse = null;
  let lastError = null;

  for (let idx = 0; idx < keysToTry.length; idx++) {
    const keyIndex = keysToTry[idx];
    const isFallbackAttempt = Boolean(execPlan?.isFallback) || idx > 0 || keyIndex === 5;
    const key = keySlots[keyIndex - 1];

    if (!key) {
      await coordinator.markKeyError(keyIndex, "DISABLED", `Secret GROQ_API_KEY_${keyIndex} not configured`);
      continue;
    }

    // Before executing ANY fallback key attempt, enforce pre-fallback notification & shared org check
    if (isFallbackAttempt) {
      const fallbackPlan = execPlan?.isFallback
        ? execPlan
        : await coordinator.getExecutionKeyForSlot({
            slotId,
            sessionId,
            assignedKeyIndex: preferredKeyIndex || keysToTry[0],
            serviceType,
          });

      if (fallbackPlan.skipGroqRotation) {
        if (twoPhaseFallback && !allowBackupFallback) {
          return buildFallbackPendingResponse(fallbackPlan);
        }
        await notifyBeforeFallback(fallbackPlan);
        break;
      }

      if (twoPhaseFallback && !allowBackupFallback) {
        return buildFallbackPendingResponse(fallbackPlan);
      }

      await notifyBeforeFallback(fallbackPlan);
    }

    // Reserve tokens & request quota before sending
    let reservationId = null;
    let usedLegacyRecordFallback = false;
    try {
      const reservation = await coordinator.reserveQuota({
        keyIndex,
        sessionId,
        slotId,
        assignedKeyIndex: preferredKeyIndex,
        serviceType,
        model,
        estimatedTokens,
        priority,
        operationType,
        allowBackupKey: priority === "live_evaluation",
      });
      if (!reservation.allowed) {
        if (reservation.skipGroqRotation) {
          lastResponse = buildSyntheticThrottleResponse(
            reservation.reason,
            reservation.retryAfterSeconds || 30
          );
          break;
        }
        continue;
      }
      reservationId = reservation.reservationId;
    } catch (reserveErr) {
      if (/unknown (coordinator )?action/i.test(reserveErr?.message || "")) {
        usedLegacyRecordFallback = true;
      } else {
        throw reserveErr;
      }
    }

    const recordOutcome = async (outcomePayload) => {
      if (usedLegacyRecordFallback) {
        await coordinator.recordProviderResponse({
          keyIndex: outcomePayload.keyIndex,
          status: outcomePayload.status,
          headers: outcomePayload.headers,
          errorBodyText: outcomePayload.errorBodyText,
          serviceType: outcomePayload.serviceType,
          model: outcomePayload.model,
          tokens: outcomePayload.actualTokens || 0,
          audioSeconds: outcomePayload.audioSeconds || 0,
        });
      } else {
        await coordinator.reconcileQuota(outcomePayload);
      }
    };

    const maskedKey = `${key.slice(0, 7)}...${key.slice(-4)}`;
    let transientAttempt = 0;
    const timeoutMs = Number(options.timeoutMs || 0);

    while (true) {
      let attemptTimeoutId = null;
      let attemptController = null;
      let onOuterAbort = null;
      try {
        const headers = new Headers(init.headers || {});
        headers.set("Authorization", `Bearer ${key}`);

        let fetchSignal = init.signal;
        if (timeoutMs > 0) {
          attemptController = new AbortController();
          if (init.signal) {
            if (init.signal.aborted) {
              attemptController.abort(init.signal.reason);
            } else {
              onOuterAbort = () => attemptController.abort(init.signal.reason);
              init.signal.addEventListener("abort", onOuterAbort, { once: true });
            }
          }
          attemptTimeoutId = setTimeout(() => {
            const timeoutErr = new Error(`Groq request timed out after ${timeoutMs}ms`);
            timeoutErr.name = "TimeoutError";
            attemptController.abort(timeoutErr);
          }, timeoutMs);
          fetchSignal = attemptController.signal;
        }

        const res = await fetchFn(url, {
          ...init,
          headers,
          ...(fetchSignal ? { signal: fetchSignal } : {}),
        });

        const plainHeaders = serializeHeaders(res.headers);

        if (res.ok) {
          let actualTokens = estimatedTokens;
          if (serviceType === "llm" && (plainHeaders["content-type"] || "").includes("json")) {
            try {
              const cloned = res.clone();
              const jsonPreview = await cloned.json().catch(() => null);
              if (jsonPreview?.usage?.total_tokens) {
                actualTokens = Number(jsonPreview.usage.total_tokens);
              }
            } catch {}
          }

          await recordOutcome({
            reservationId,
            keyIndex,
            status: res.status,
            headers: plainHeaders,
            errorBodyText: "",
            serviceType,
            model,
            actualTokens,
            audioSeconds: options.audioDurationSec || 0,
            priority,
            operationType,
          });
          reservationId = null;

          if (candidateNotification) {
            res.candidateNotification = candidateNotification;
          }
          return res;
        }

        const errorText = await res.clone().text().catch(() => "");
        lastResponse = res;

        // 400 Bad Request -> invalid request; do NOT retry or rotate
        if (res.status === 400) {
          await recordOutcome({
            reservationId,
            keyIndex,
            status: res.status,
            headers: plainHeaders,
            errorBodyText: errorText,
            serviceType,
            model,
            actualTokens: 0,
            priority,
            operationType,
          });
          reservationId = null;
          console.error(`[GroqClient:${callLabel}] HTTP 400 invalid request (no retry): ${errorText.slice(0, 200)}`);
          return res;
        }

        // 401 / 403 Auth or permission failure -> mark config error & alert internally
        if (res.status === 401 || res.status === 403) {
          await recordOutcome({
            reservationId,
            keyIndex,
            status: res.status,
            headers: plainHeaders,
            errorBodyText: errorText,
            serviceType,
            model,
            actualTokens: 0,
            priority,
            operationType,
          });
          reservationId = null;
          console.error(
            `[GroqClient:${callLabel}] AUTH/CONFIG ALERT on Key #${keyIndex} (${maskedKey}): HTTP ${res.status} - ${errorText.slice(0, 180)}`
          );
          if (res.status === 401) {
            await coordinator.markKeyError(keyIndex, "ERROR", "Authentication failed (HTTP 401)");
          }
          break; // try next eligible key if any, do not retry bad key
        }

        // 5xx -> bounded jittered retry on transient failure before rotating/falling back
        if (res.status >= 500 && res.status <= 599 && transientAttempt < maxTransientRetries) {
          transientAttempt++;
          console.warn(
            `[GroqClient:${callLabel}] Transient HTTP ${res.status} on Key #${keyIndex} (${maskedKey}), retrying (${transientAttempt}/${maxTransientRetries})...`
          );
          await jitteredSleep(transientAttempt - 1, retryBaseDelayMs);
          continue;
        }

        // 429 or exhausted 5xx -> reconcile cooldown & check org-wide stop
        await recordOutcome({
          reservationId,
          keyIndex,
          status: res.status,
          headers: plainHeaders,
          errorBodyText: errorText,
          serviceType,
          model,
          actualTokens: 0,
          audioSeconds: options.audioDurationSec || 0,
          priority,
          operationType,
        });
        reservationId = null;

        if (isRetryableGroqError(res.status)) {
          const postErrorPlan = await coordinator.getExecutionKeyForSlot({
            slotId,
            sessionId,
            assignedKeyIndex: keyIndex,
            serviceType,
          });

          console.warn(
            `[GroqClient:${callLabel}] Key #${keyIndex} (${maskedKey}) returned status ${res.status}: ${errorText.slice(0, 140)}.`
          );

          if (postErrorPlan.skipGroqRotation || priority !== "live_evaluation") {
            if (twoPhaseFallback && !allowBackupFallback) {
              return buildFallbackPendingResponse(postErrorPlan);
            }
            if (postErrorPlan.skipGroqRotation) {
              await notifyBeforeFallback(postErrorPlan);
              res.candidateNotification = candidateNotification;
              res.skipGroqRotation = true;
            }
            return res;
          }

          break; // move to next eligible key
        }

        return res;
      } catch (err) {
        lastError = err;
        const isTimeoutOrAbort =
          Boolean(init.signal?.aborted) ||
          Boolean(attemptController?.signal?.aborted) ||
          err?.name === "AbortError" ||
          err?.name === "TimeoutError";

        if (!isTimeoutOrAbort && transientAttempt < maxTransientRetries) {
          transientAttempt++;
          console.warn(
            `[GroqClient:${callLabel}] Transient network error on Key #${keyIndex} (${maskedKey}), retrying (${transientAttempt}/${maxTransientRetries}): ${err.message}`
          );
          await jitteredSleep(transientAttempt - 1, retryBaseDelayMs);
          continue;
        }

        await recordOutcome({
          reservationId,
          keyIndex,
          status: isTimeoutOrAbort ? 504 : 503,
          headers: {},
          errorBodyText: err.message || "Network error",
          serviceType,
          model,
          actualTokens: 0,
          priority,
          operationType,
        });
        reservationId = null;
        console.warn(
          `[GroqClient:${callLabel}] Network error on Key #${keyIndex} (${maskedKey}): ${err.message}.`
        );
        if (isTimeoutOrAbort) {
          throw err;
        }
        break;
      } finally {
        if (attemptTimeoutId) clearTimeout(attemptTimeoutId);
        if (onOuterAbort && init.signal) {
          init.signal.removeEventListener("abort", onOuterAbort);
        }
      }
    }
  }

  if (lastResponse) {
    if (candidateNotification) {
      lastResponse.candidateNotification = candidateNotification;
    }
    return lastResponse;
  }
  throw lastError || new Error(`[GroqClient:${callLabel}] Groq API execution unavailable across eligible keys.`);
}
