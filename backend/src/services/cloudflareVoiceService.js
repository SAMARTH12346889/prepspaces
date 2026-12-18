/**
 * Cloudflare Workers AI STT & TTS Service for PrepSpaces Engine B (`multi_provider`)
 *
 * Strictly isolated from Engine A (`groq_legacy`):
 * - Uses native Cloudflare Workers AI binding (`env.AI`) for:
 *   - STT: `@cf/openai/whisper` (configurable via `CF_STT_MODEL`)
 *   - TTS: `@cf/deepgram/aura-1` (configurable via `CF_TTS_MODEL` & `CF_TTS_VOICE`)
 * - Caches prepared-question TTS audio in Cloudflare KV (`PREPSPACES_DB`) using a
 *   normalized text + model + voice + encoding SHA-256 hash, reusing across candidates.
 * - Generates dynamic audio for follow-up questions & uncached text.
 * - Tracks STT audio minutes, STT request count, TTS char count, TTS request count,
 *   Neuron consumption, daily usage, and remaining quota under the single Cloudflare account.
 * - Never calls Groq!
 */

import { getCoordinatorClient } from "./rateLimitAndKeyManager.js";
import { getNewArchitectureConfig } from "./multiProviderRegistry.js";
import { normalizeTtsText, TtsServiceError } from "./ttsService.js";

export const CF_TTS_MAX_CHARS = 1800;
export const CF_TTS_CACHE_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export const ALLOWED_AURA_SPEAKERS = new Set([
  "asteria",
  "luna",
  "stella",
  "athena",
  "hera",
  "orion",
  "arcas",
  "perseus",
  "angus",
  "orpheus",
  "helios",
  "zeus",
]);

const WHISPER_HALLUCINATIONS = [
  /^thank\s+you(?:\s+very\s+much)?[.!]?$/i,
  /^thanks\s+for\s+watching[.!]?$/i,
  /^subtitles?\s+by.*$/i,
  /^amara\.org.*$/i,
  /^you$/i,
  /^bye[.!]?$/i,
  /^so[.!]?$/i,
];

function isWhisperHallucination(text) {
  if (!text) return true;
  const trimmed = String(text).trim();
  if (trimmed.length < 2) return true;
  return WHISPER_HALLUCINATIONS.some((p) => p.test(trimmed));
}

// In-memory cache & coalescing maps for local tests / isolate reuse
const memoryCfTtsCache = new Map();
const MAX_MEM_CF_TTS_ENTRIES = 64;
const inFlightCfTts = new Map();

export class CloudflareVoiceError extends Error {
  constructor(message, { status = 503, code = "CF_VOICE_ERROR", recoverable = true, retryAfterSeconds = null } = {}) {
    super(message);
    this.name = "CloudflareVoiceError";
    this.status = status;
    this.code = code;
    this.recoverable = recoverable;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export async function computeCloudflareTtsCacheKey({ text, model, voice, encoding = "mp3" }) {
  const normalized = normalizeTtsText(text);
  const material = `cf_tts:v1|${model}|${voice}|${encoding}|${normalized}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return `cf_tts:v1:${hex.slice(0, 40)}`;
}

async function getCachedCfAudio(cacheKey, env) {
  const kv = env?.PREPSPACES_DB;
  if (kv && typeof kv.get === "function") {
    try {
      const buf = await kv.get(cacheKey, "arrayBuffer");
      if (buf && buf.byteLength >= 32) {
        return buf;
      }
    } catch (err) {
      console.warn("[CloudflareVoice] KV get notice:", err?.message || err);
    }
    return null;
  }

  const mem = memoryCfTtsCache.get(cacheKey);
  if (mem && mem.byteLength >= 32) {
    memoryCfTtsCache.delete(cacheKey);
    memoryCfTtsCache.set(cacheKey, mem);
    return mem;
  }
  return null;
}

async function putCachedCfAudio(cacheKey, audioBuffer, env, ttlSeconds = CF_TTS_CACHE_TTL_SECONDS) {
  if (!(audioBuffer instanceof ArrayBuffer) || audioBuffer.byteLength < 32) return;
  const kv = env?.PREPSPACES_DB;
  if (kv && typeof kv.put === "function") {
    try {
      await kv.put(cacheKey, audioBuffer, { expirationTtl: ttlSeconds });
    } catch (err) {
      console.warn("[CloudflareVoice] KV put notice:", err?.message || err);
    }
    return;
  }

  if (memoryCfTtsCache.size >= MAX_MEM_CF_TTS_ENTRIES) {
    const oldest = memoryCfTtsCache.keys().next().value;
    if (oldest) memoryCfTtsCache.delete(oldest);
  }
  memoryCfTtsCache.set(cacheKey, audioBuffer);
}

/**
 * Normalizes binary audio returned from Cloudflare `env.AI.run("@cf/deepgram/aura-1", ...)`.
 * Supports Web `Response`, `ArrayBuffer`, `Uint8Array`, `ReadableStream`, or `{ audio }` objects.
 */
async function extractAudioArrayBuffer(aiResult) {
  if (!aiResult) return { buffer: null, contentType: "audio/mpeg" };

  if (typeof Response !== "undefined" && aiResult instanceof Response) {
    if (!aiResult.ok) {
      const errTxt = await aiResult.text().catch(() => "");
      throw new Error(`Workers AI TTS HTTP ${aiResult.status}: ${errTxt.slice(0, 120)}`);
    }
    const ctype = aiResult.headers?.get?.("content-type") || "audio/mpeg";
    const buffer = await aiResult.arrayBuffer();
    return { buffer, contentType: ctype.split(";")[0] || "audio/mpeg" };
  }

  if (aiResult instanceof ArrayBuffer) {
    return { buffer: aiResult, contentType: "audio/mpeg" };
  }

  if (ArrayBuffer.isView(aiResult)) {
    return {
      buffer: aiResult.buffer.slice(aiResult.byteOffset, aiResult.byteOffset + aiResult.byteLength),
      contentType: "audio/mpeg",
    };
  }

  if (typeof aiResult.getReader === "function") {
    const resp = new Response(aiResult);
    return { buffer: await resp.arrayBuffer(), contentType: "audio/mpeg" };
  }

  if (aiResult.audio instanceof ArrayBuffer) {
    return { buffer: aiResult.audio, contentType: aiResult.contentType || "audio/mpeg" };
  }

  if (typeof aiResult.audio === "string") {
    const bin = atob(aiResult.audio);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { buffer: bytes.buffer, contentType: aiResult.contentType || "audio/mpeg" };
  }

  return { buffer: null, contentType: "audio/mpeg" };
}

/**
 * Engine B Speech-to-Text via Cloudflare Workers AI (`@cf/openai/whisper`).
 * Keeps audio bytes in memory across bounded retry so candidate audio is never discarded.
 */
export async function transcribeWithCloudflare({
  audioBytes,
  audioDurationSec = 0,
  env = null,
} = {}) {
  if (!env?.AI || typeof env.AI.run !== "function") {
    throw new CloudflareVoiceError("Cloudflare Workers AI binding is not available for STT.", {
      status: 503,
      code: "CF_STT_UNAVAILABLE",
      recoverable: true,
    });
  }

  const cfg = getNewArchitectureConfig(env);
  const sttModel = cfg.cloudflare.sttModel;
  const coordinator = getCoordinatorClient(env);
  const estimatedAudioSec =
    audioDurationSec > 0 ? Number(audioDurationSec) : Math.max(2, Math.round(audioBytes.byteLength / 8000));

  const reservation = await coordinator.reserveMultiProviderCloudflare({
    serviceType: "stt",
    audioSeconds: estimatedAudioSec,
  });

  if (!reservation.allowed) {
    throw new CloudflareVoiceError(
      "Cloudflare speech-to-text capacity limit reached. Your recorded audio is preserved; please retry shortly.",
      {
        status: 429,
        code: "CF_STT_QUOTA_EXCEEDED",
        recoverable: true,
        retryAfterSeconds: reservation.retryAfterSeconds || 60,
      }
    );
  }

  const audioInput = Array.from(new Uint8Array(audioBytes));
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const aiRes = await env.AI.run(sttModel, {
        audio: audioInput,
        language: "en",
      });

      const rawText = aiRes?.text || "";
      const cleanText = isWhisperHallucination(rawText) ? "" : rawText.trim();

      await coordinator.reconcileMultiProviderCloudflare({
        reservationId: attempt === 0 ? reservation.reservationId : null,
        accountId: reservation.accountId,
        serviceType: "stt",
        success: true,
        audioSeconds: estimatedAudioSec,
      });

      return {
        success: true,
        transcript: cleanText,
        rawTranscript: rawText,
        provider: "cloudflare-workers-ai",
        model: sttModel,
        audioSeconds: estimatedAudioSec,
      };
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 150));
        continue;
      }
    }
  }

  await coordinator.reconcileMultiProviderCloudflare({
    reservationId: reservation.reservationId,
    accountId: reservation.accountId,
    serviceType: "stt",
    success: false,
    audioSeconds: 0,
    errorText: lastError?.message || "Cloudflare Whisper STT failed",
  });

  throw new CloudflareVoiceError(
    "Cloudflare speech-to-text failed temporarily. Your audio capture has been preserved for retry.",
    {
      status: 503,
      code: "CF_STT_FAILED",
      recoverable: true,
      retryAfterSeconds: 5,
    }
  );
}

/**
 * Engine B Text-to-Speech via Cloudflare Workers AI (`@cf/deepgram/aura-1`).
 * Caches prepared-question audio in KV by normalized text hash and reuses across candidates.
 */
export async function synthesizeWithCloudflare({
  text,
  voice = null,
  model = null,
  encoding = "mp3",
  isFollowUp = false,
  env = null,
} = {}) {
  const normalizedText = normalizeTtsText(text);
  if (!normalizedText) {
    throw new TtsServiceError("Missing or empty question text for speech synthesis.", {
      status: 400,
      code: "EMPTY_TEXT",
    });
  }
  if (normalizedText.length > CF_TTS_MAX_CHARS) {
    throw new TtsServiceError(`Question text exceeds maximum allowed length of ${CF_TTS_MAX_CHARS} characters.`, {
      status: 400,
      code: "TEXT_TOO_LONG",
    });
  }

  const cfg = getNewArchitectureConfig(env);
  const resolvedModel = model && String(model).trim() ? String(model).trim() : cfg.cloudflare.ttsModel;
  const candidateVoice = String(voice || cfg.cloudflare.ttsVoice || "asteria").trim().toLowerCase();
  const resolvedVoice = ALLOWED_AURA_SPEAKERS.has(candidateVoice) ? candidateVoice : cfg.cloudflare.ttsVoice;
  const resolvedEncoding = encoding || "mp3";

  const cacheKey = await computeCloudflareTtsCacheKey({
    text: normalizedText,
    model: resolvedModel,
    voice: resolvedVoice,
    encoding: resolvedEncoding,
  });

  const coordinator = getCoordinatorClient(env);

  // 1. Check KV cache for prepared-question audio reuse across candidates
  const cachedBuf = await getCachedCfAudio(cacheKey, env);
  if (cachedBuf) {
    await coordinator.reconcileMultiProviderCloudflare({
      serviceType: "tts",
      success: true,
      ttsChars: 0,
      cacheHit: true,
    });
    return {
      audioBuffer: cachedBuf,
      cacheStatus: "HIT",
      cacheKey,
      provider: "cloudflare-workers-ai",
      model: resolvedModel,
      voice: resolvedVoice,
      contentType: resolvedEncoding === "wav" ? "audio/wav" : "audio/mpeg",
      audioType: isFollowUp ? "dynamic-followup" : "prepared-question",
    };
  }

  if (!env?.AI || typeof env.AI.run !== "function") {
    throw new CloudflareVoiceError("Cloudflare Workers AI binding is not available for TTS.", {
      status: 503,
      code: "CF_TTS_UNAVAILABLE",
      recoverable: true,
    });
  }

  // 2. Coalesce simultaneous identical prepared-question synthesis requests
  if (inFlightCfTts.has(cacheKey)) {
    const shared = await inFlightCfTts.get(cacheKey);
    await coordinator.reconcileMultiProviderCloudflare({
      serviceType: "tts",
      success: true,
      ttsChars: 0,
      cacheHit: true,
    });
    return {
      ...shared,
      cacheStatus: "COALESCED",
    };
  }

  const runPromise = (async () => {
    const reservation = await coordinator.reserveMultiProviderCloudflare({
      serviceType: "tts",
      ttsChars: normalizedText.length,
      isCacheHit: false,
    });

    if (!reservation.allowed) {
      throw new CloudflareVoiceError(
        "Cloudflare text-to-speech daily quota reached. Please read the question text on screen.",
        {
          status: 429,
          code: "CF_TTS_QUOTA_EXCEEDED",
          recoverable: true,
          retryAfterSeconds: reservation.retryAfterSeconds || 60,
        }
      );
    }

    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const aiResult = await env.AI.run(
          resolvedModel,
          {
            text: normalizedText,
            speaker: resolvedVoice,
            encoding: resolvedEncoding,
          },
          { returnRawResponse: true }
        );

        const { buffer, contentType } = await extractAudioArrayBuffer(aiResult);
        if (!buffer || buffer.byteLength < 32) {
          throw new Error("Empty audio payload returned from Cloudflare TTS.");
        }

        await putCachedCfAudio(cacheKey, buffer, env, CF_TTS_CACHE_TTL_SECONDS);
        await coordinator.reconcileMultiProviderCloudflare({
          reservationId: attempt === 0 ? reservation.reservationId : null,
          accountId: reservation.accountId,
          serviceType: "tts",
          success: true,
          ttsChars: normalizedText.length,
          cacheHit: false,
        });

        return {
          audioBuffer: buffer,
          cacheStatus: "MISS",
          cacheKey,
          provider: "cloudflare-workers-ai",
          model: resolvedModel,
          voice: resolvedVoice,
          contentType: contentType || (resolvedEncoding === "wav" ? "audio/wav" : "audio/mpeg"),
          audioType: isFollowUp ? "dynamic-followup" : "prepared-question",
        };
      } catch (err) {
        lastErr = err;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 150));
          continue;
        }
      }
    }

    await coordinator.reconcileMultiProviderCloudflare({
      reservationId: reservation.reservationId,
      accountId: reservation.accountId,
      serviceType: "tts",
      success: false,
      ttsChars: 0,
      cacheHit: false,
      errorText: lastErr?.message || "Cloudflare Aura TTS failed",
    });

    throw new CloudflareVoiceError(
      "Voice synthesis failed temporarily. Tap 'Listen to Question' to retry or read the question on screen.",
      {
        status: 503,
        code: "CF_TTS_FAILED",
        recoverable: true,
        retryAfterSeconds: 5,
      }
    );
  })();

  inFlightCfTts.set(cacheKey, runPromise);
  try {
    return await runPromise;
  } finally {
    inFlightCfTts.delete(cacheKey);
  }
}

export function clearCloudflareTtsMemoryCacheForTests() {
  memoryCfTtsCache.clear();
  inFlightCfTts.clear();
}
