/**
 * Frontend helpers for Groq TTS question playback.
 * Ensures only the actual question text is spoken (never context or expected focus areas)
 * and prevents duplicate in-flight requests.
 */

export function normalizeSpeechCacheKey(text) {
  if (typeof text !== "string") return "";
  return text.replace(/\s+/g, " ").trim();
}

export function extractQuestionSpeechText(questionObj) {
  if (!questionObj) return "";
  if (typeof questionObj === "string") {
    return normalizeSpeechCacheKey(questionObj);
  }
  const raw = questionObj.questionText || questionObj.question || "";
  return normalizeSpeechCacheKey(String(raw));
}

export async function requestQuestionTtsAudio({
  apiUrl,
  text,
  headers = {},
  session = null,
  signal = null,
  timeoutMs = 15000,
  fetchFn = fetch,
}) {
  const cleanText = normalizeSpeechCacheKey(text);
  if (!cleanText) {
    return { ok: false, status: 400, code: "EMPTY_TEXT", message: "No question text available to read aloud." };
  }

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => {
    const err = new Error("TTS request timed out.");
    err.name = "TimeoutError";
    timeoutController.abort(err);
  }, timeoutMs);

  const onOuterAbort = () => timeoutController.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      const abortErr = new Error("Request aborted.");
      abortErr.name = "AbortError";
      throw abortErr;
    }
    signal.addEventListener("abort", onOuterAbort, { once: true });
  }

  try {
    const payload = { text: cleanText };
    if (session?.id && !String(session.id).startsWith("local_")) {
      payload.sessionId = session.id;
    }
    if (session?.slotId) payload.slotId = session.slotId;
    if (session?.assignedKeyIndex) payload.assignedKeyIndex = session.assignedKeyIndex;

    const res = await fetchFn(`${apiUrl}/api/voice/tts`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(payload),
      signal: timeoutController.signal,
    });

    if (res.ok) {
      const ctype = (res.headers?.get?.("content-type") || "").toLowerCase();
      if (!ctype.includes("audio")) {
        return {
          ok: false,
          status: 502,
          code: "INVALID_AUDIO_TYPE",
          message: "Unable to play question audio right now. Please tap 'Listen to Question' to retry.",
        };
      }
      const buffer = await res.arrayBuffer();
      if (!buffer || buffer.byteLength < 44) {
        return {
          ok: false,
          status: 502,
          code: "EMPTY_AUDIO",
          message: "Received empty audio response. Please tap 'Listen to Question' to retry.",
        };
      }
      const blob = new Blob([buffer], { type: ctype.split(";")[0] || "audio/wav" });
      return { ok: true, blob, contentType: ctype.split(";")[0] || "audio/wav" };
    }

    const errJson = await res.json().catch(() => ({}));
    const retryAfter = Number(res.headers?.get?.("Retry-After") || errJson?.retryAfterSeconds || 0) || null;
    if (res.status === 429) {
      return {
        ok: false,
        status: 429,
        code: errJson?.code || "TTS_RATE_LIMITED",
        retryAfterSeconds: retryAfter,
        message: retryAfter
          ? `Voice playback is temporarily rate-limited. Please wait ${retryAfter}s and tap 'Listen to Question' to retry.`
          : "Voice playback is temporarily rate-limited. Please wait a moment and tap 'Listen to Question' to retry.",
      };
    }

    return {
      ok: false,
      status: res.status,
      code: errJson?.code || "TTS_PROVIDER_ERROR",
      message: errJson?.message || "Unable to generate question audio right now. Tap 'Listen to Question' to retry.",
    };
  } catch (err) {
    if (signal?.aborted) {
      const abortErr = new Error("Request aborted.");
      abortErr.name = "AbortError";
      throw abortErr;
    }
    if (err?.name === "TimeoutError" || timeoutController.signal.aborted) {
      return {
        ok: false,
        status: 504,
        code: "TTS_TIMEOUT",
        message: "Question audio timed out. Tap 'Listen to Question' to try again.",
      };
    }
    return {
      ok: false,
      status: 0,
      code: "TTS_NETWORK_ERROR",
      message: "Network error while loading question audio. Tap 'Listen to Question' to retry.",
    };
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onOuterAbort);
    }
  }
}
