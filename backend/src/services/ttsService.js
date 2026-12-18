/**
 * Groq Text-to-Speech (TTS) Service for PrepSpaces AI Interviews
 *
 * Features:
 * - Configurable Groq model (default: canopylabs/orpheus-v1-english) and voice (default: austin)
 * - Strict input validation & text normalization
 * - Sentence-aware chunking for the 200-character model input limit
 * - RIFF/WAVE parsing & concatenation for seamless multi-chunk WAV output
 * - Cloudflare KV audio caching (PREPSPACES_DB) keyed by normalized text, model, and voice
 * - In-flight request deduplication (coalescing simultaneous identical requests)
 * - Rate-limit (429), timeout, and provider error handling via existing groqClient
 * - Per-client abuse protection via KV/memory sliding bucket limits
 */

import { fetchGroqWithFallback } from "./groqClient.js";
import { getKvOrMemoryStore, hashIdentifier, checkAndIncrementRateLimit } from "./storageService.js";

export const DEFAULT_GROQ_TTS_MODEL = "canopylabs/orpheus-v1-english";
export const DEFAULT_GROQ_TTS_VOICE = "austin";
export const DEFAULT_GROQ_TTS_ENDPOINT = "https://api.groq.com/openai/v1/audio/speech";
export const GROQ_TTS_RESPONSE_FORMAT = "wav";
export const GROQ_TTS_MAX_INPUT_CHARS = 200;
export const TTS_MAX_QUESTION_CHARS = 1500;
export const TTS_CACHE_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const TTS_DEFAULT_TIMEOUT_MS = 12000;

export const ALLOWED_ORPHEUS_VOICES = new Set([
  "austin",
  "autumn",
  "diana",
  "hannah",
  "daniel",
  "troy",
]);

const KNOWN_ABBREVIATIONS = new Set([
  "e.g",
  "i.e",
  "etc",
  "vs",
  "approx",
  "fig",
  "dr",
  "mr",
  "mrs",
  "ms",
  "prof",
  "sr",
  "jr",
  "inc",
  "ltd",
  "u.s",
  "u.k",
  "e.u",
]);

// In-memory binary fallback cache for tests/environments without PREPSPACES_DB bound
const memoryAudioCache = new Map();
const MAX_MEMORY_AUDIO_ENTRIES = 64;

// In-flight synthesis coalescing map (keyed by cacheKey)
const inFlightSyntheses = new Map();

export class TtsServiceError extends Error {
  constructor(message, { status = 500, code = "TTS_ERROR", retryAfterSeconds = null } = {}) {
    super(message);
    this.name = "TtsServiceError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function getTtsConfig(env = null) {
  const procEnv = typeof process !== "undefined" ? process.env : {};
  const model = String(env?.GROQ_TTS_MODEL || procEnv?.GROQ_TTS_MODEL || DEFAULT_GROQ_TTS_MODEL).trim();
  const voice = String(env?.GROQ_TTS_VOICE || procEnv?.GROQ_TTS_VOICE || DEFAULT_GROQ_TTS_VOICE)
    .trim()
    .toLowerCase();
  const endpoint = String(env?.GROQ_TTS_ENDPOINT || procEnv?.GROQ_TTS_ENDPOINT || DEFAULT_GROQ_TTS_ENDPOINT).trim();
  const timeoutMs = Math.max(
    1000,
    Number(env?.GROQ_TTS_TIMEOUT_MS || procEnv?.GROQ_TTS_TIMEOUT_MS || TTS_DEFAULT_TIMEOUT_MS) ||
      TTS_DEFAULT_TIMEOUT_MS
  );
  const cacheTtlSeconds = Math.max(
    60,
    Number(env?.GROQ_TTS_CACHE_TTL_SECONDS || procEnv?.GROQ_TTS_CACHE_TTL_SECONDS || TTS_CACHE_TTL_SECONDS) ||
      TTS_CACHE_TTL_SECONDS
  );

  return {
    provider: "groq",
    model: model || DEFAULT_GROQ_TTS_MODEL,
    voice: ALLOWED_ORPHEUS_VOICES.has(voice) ? voice : DEFAULT_GROQ_TTS_VOICE,
    endpoint: endpoint || DEFAULT_GROQ_TTS_ENDPOINT,
    responseFormat: GROQ_TTS_RESPONSE_FORMAT,
    maxChunkChars: GROQ_TTS_MAX_INPUT_CHARS,
    timeoutMs,
    cacheTtlSeconds,
  };
}

/**
 * Strips unsafe control characters and normalizes whitespace & Unicode NFC
 * while preserving technical acronyms, punctuation, and casing for natural pronunciation.
 */
export function normalizeTtsText(rawText) {
  if (typeof rawText !== "string") return "";
  return rawText
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/g, "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateTtsRequest({ text, voice = null, model = null }, env = null) {
  const config = getTtsConfig(env);

  if (typeof text !== "string") {
    throw new TtsServiceError("Question text must be a non-empty string.", {
      status: 400,
      code: "INVALID_TEXT",
    });
  }

  const normalizedText = normalizeTtsText(text);
  if (!normalizedText) {
    throw new TtsServiceError("Missing or empty question text for speech synthesis.", {
      status: 400,
      code: "EMPTY_TEXT",
    });
  }

  if (normalizedText.length > TTS_MAX_QUESTION_CHARS) {
    throw new TtsServiceError(
      `Question text exceeds maximum allowed length of ${TTS_MAX_QUESTION_CHARS} characters.`,
      {
        status: 400,
        code: "TEXT_TOO_LONG",
      }
    );
  }

  if (model !== null && model !== undefined && String(model).trim() !== "") {
    const requestedModel = String(model).trim();
    if (requestedModel !== config.model) {
      throw new TtsServiceError(`Unsupported TTS model '${requestedModel}'.`, {
        status: 400,
        code: "UNSUPPORTED_MODEL",
      });
    }
  }

  let resolvedVoice = config.voice;
  if (voice !== null && voice !== undefined && String(voice).trim() !== "") {
    const requestedVoice = String(voice).trim().toLowerCase();
    if (!ALLOWED_ORPHEUS_VOICES.has(requestedVoice)) {
      throw new TtsServiceError(
        `Unsupported TTS voice '${requestedVoice}'. Allowed voices: ${Array.from(ALLOWED_ORPHEUS_VOICES).join(", ")}.`,
        {
          status: 400,
          code: "UNSUPPORTED_VOICE",
        }
      );
    }
    resolvedVoice = requestedVoice;
  }

  return {
    text: normalizedText,
    model: config.model,
    voice: resolvedVoice,
    endpoint: config.endpoint,
    responseFormat: config.responseFormat,
    timeoutMs: config.timeoutMs,
    cacheTtlSeconds: config.cacheTtlSeconds,
  };
}

/**
 * Splits text into sentences without breaking decimals (3.14), tech extensions (Node.js),
 * or common abbreviations (e.g., i.e., vs., etc.).
 */
export function splitIntoSentences(text) {
  const normalized = normalizeTtsText(text);
  if (!normalized) return [];

  const sentences = [];
  let start = 0;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;

    // Consume consecutive sentence-ending marks (e.g. "?!" or "...")
    let endPunct = i;
    while (
      endPunct + 1 < normalized.length &&
      (normalized[endPunct + 1] === "." || normalized[endPunct + 1] === "!" || normalized[endPunct + 1] === "?")
    ) {
      endPunct++;
    }

    // Include optional closing quotes/brackets immediately after punctuation
    let afterPunct = endPunct + 1;
    while (afterPunct < normalized.length && `)"'\]”’`.includes(normalized[afterPunct])) {
      afterPunct++;
    }

    // Must be followed by whitespace (or end of string) to be a sentence boundary
    if (afterPunct < normalized.length && !/\s/.test(normalized[afterPunct])) {
      i = endPunct;
      continue;
    }

    if (ch === "." && endPunct === i) {
      // Check for decimals (e.g., "3.14" wouldn't have whitespace, but "v1. " or "3. ")
      const prevChar = i > 0 ? normalized[i - 1] : "";
      const nextNonSpace = normalized.slice(afterPunct).trimStart()[0] || "";
      if (/\d/.test(prevChar) && /\d/.test(nextNonSpace)) {
        i = endPunct;
        continue;
      }

      // Extract token before the dot
      const prefixSlice = normalized.slice(start, i);
      const tokenMatch = prefixSlice.match(/([A-Za-z0-9.]+)$/);
      const token = tokenMatch ? tokenMatch[1].toLowerCase() : "";
      if (KNOWN_ABBREVIATIONS.has(token) || (/^[a-z]$/.test(token) && nextNonSpace && nextNonSpace === nextNonSpace.toLowerCase())) {
        i = endPunct;
        continue;
      }
    }

    const segment = normalized.slice(start, afterPunct).trim();
    if (segment) {
      sentences.push(segment);
    }
    start = afterPunct;
    while (start < normalized.length && /\s/.test(normalized[start])) {
      start++;
    }
    i = Math.max(i, start - 1);
  }

  const tail = normalized.slice(start).trim();
  if (tail) {
    sentences.push(tail);
  }

  return sentences;
}

function splitOverlongSegment(segment, maxChars) {
  if (segment.length <= maxChars) return [segment];

  // Try splitting on clause punctuation (; : — – ,) first
  const clauseParts = segment.split(/(?<=[;:—–,])\s+/).filter(Boolean);
  const packed = [];
  let current = "";

  const pushWordSafe = (piece) => {
    if (piece.length <= maxChars) {
      packed.push(piece);
      return;
    }
    const words = piece.split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      if (word.length > maxChars) {
        if (line) {
          packed.push(line);
          line = "";
        }
        for (let idx = 0; idx < word.length; idx += maxChars) {
          packed.push(word.slice(idx, idx + maxChars));
        }
        continue;
      }
      const candidate = line ? `${line} ${word}` : word;
      if (candidate.length <= maxChars) {
        line = candidate;
      } else {
        if (line) packed.push(line);
        line = word;
      }
    }
    if (line) packed.push(line);
  };

  for (const part of clauseParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const candidate = current ? `${current} ${trimmed}` : trimmed;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) {
        packed.push(current);
        current = "";
      }
      if (trimmed.length <= maxChars) {
        current = trimmed;
      } else {
        pushWordSafe(trimmed);
      }
    }
  }
  if (current) packed.push(current);

  return packed;
}

/**
 * Splits normalized question text into sentence-aware chunks strictly <= maxChars (default 200).
 */
export function chunkTextForTts(text, maxChars = GROQ_TTS_MAX_INPUT_CHARS) {
  const normalized = normalizeTtsText(text);
  if (!normalized) return [];
  if (normalized.length <= maxChars) return [normalized];

  const sentences = splitIntoSentences(normalized);
  const chunks = [];
  let current = "";

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      chunks.push(...splitOverlongSegment(sentence, maxChars));
      continue;
    }

    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = sentence;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

/**
 * Generates deterministic SHA-256 KV cache key from normalized text, model, voice, and format.
 */
export async function computeTtsCacheKey({ text, model, voice, format = GROQ_TTS_RESPONSE_FORMAT }) {
  const normalized = normalizeTtsText(text);
  const keyMaterial = `v2|${model}|${voice}|${format}|${normalized}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(keyMaterial));
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return `tts:v2:${hex.slice(0, 40)}`;
}

/**
 * Parses a RIFF/WAVE ArrayBuffer into its `fmt ` chunk and `data` PCM payload.
 */
export function parseWavBuffer(arrayBuffer) {
  if (!(arrayBuffer instanceof ArrayBuffer) || arrayBuffer.byteLength < 44) {
    throw new TtsServiceError("Invalid WAV audio buffer received from TTS provider.", {
      status: 502,
      code: "INVALID_WAV_AUDIO",
    });
  }

  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);
  const ascii = (start, len) => String.fromCharCode(...bytes.slice(start, start + len));

  if (ascii(0, 4) !== "RIFF" || ascii(8, 4) !== "WAVE") {
    throw new TtsServiceError("TTS provider returned non-WAV audio payload.", {
      status: 502,
      code: "INVALID_WAV_HEADER",
    });
  }

  let offset = 12;
  let fmtChunk = null;
  const dataSlices = [];
  let totalDataLength = 0;

  while (offset + 8 <= arrayBuffer.byteLength) {
    const chunkId = ascii(offset, 4);
    const chunkSize = view.getUint32(offset + 4, true);
    const dataStart = offset + 8;
    const dataEnd = Math.min(arrayBuffer.byteLength, dataStart + chunkSize);

    if (chunkId === "fmt ") {
      fmtChunk = bytes.slice(dataStart, dataEnd);
    } else if (chunkId === "data") {
      const slice = bytes.slice(dataStart, dataEnd);
      if (slice.byteLength > 0) {
        dataSlices.push(slice);
        totalDataLength += slice.byteLength;
      }
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    if (offset + 8 + paddedSize <= offset) break;
    offset += 8 + paddedSize;
  }

  if (!fmtChunk || fmtChunk.byteLength < 16 || totalDataLength === 0) {
    throw new TtsServiceError("Incomplete WAV audio stream from TTS provider.", {
      status: 502,
      code: "INCOMPLETE_WAV_AUDIO",
    });
  }

  const fmtView = new DataView(fmtChunk.buffer, fmtChunk.byteOffset, fmtChunk.byteLength);
  const audioFormat = fmtView.getUint16(0, true);
  const numChannels = fmtView.getUint16(2, true);
  const sampleRate = fmtView.getUint32(4, true);
  const bitsPerSample = fmtView.getUint16(14, true);

  let dataBytes;
  if (dataSlices.length === 1) {
    dataBytes = dataSlices[0];
  } else {
    dataBytes = new Uint8Array(totalDataLength);
    let pos = 0;
    for (const s of dataSlices) {
      dataBytes.set(s, pos);
      pos += s.byteLength;
    }
  }

  return {
    fmtChunk,
    audioFormat,
    numChannels,
    sampleRate,
    bitsPerSample,
    dataBytes,
  };
}

/**
 * Merges one or more WAV ArrayBuffers into a single valid canonical WAV ArrayBuffer.
 */
export function mergeWavBuffers(buffers) {
  if (!Array.isArray(buffers) || buffers.length === 0) {
    throw new TtsServiceError("No WAV audio segments available to merge.", {
      status: 502,
      code: "EMPTY_WAV_AUDIO",
    });
  }

  const parsedList = buffers.map(parseWavBuffer);
  if (buffers.length === 1) {
    return buffers[0];
  }

  const base = parsedList[0];
  let totalDataLength = 0;
  for (const seg of parsedList) {
    if (
      seg.audioFormat !== base.audioFormat ||
      seg.numChannels !== base.numChannels ||
      seg.sampleRate !== base.sampleRate ||
      seg.bitsPerSample !== base.bitsPerSample
    ) {
      throw new TtsServiceError("Incompatible WAV stream parameters across synthesized chunks.", {
        status: 502,
        code: "WAV_FORMAT_MISMATCH",
      });
    }
    totalDataLength += seg.dataBytes.byteLength;
  }

  const fmtSize = base.fmtChunk.byteLength;
  const fmtPadding = fmtSize % 2;
  const headerSize = 12 + 8 + fmtSize + fmtPadding + 8;
  const out = new ArrayBuffer(headerSize + totalDataLength);
  const view = new DataView(out);
  const outBytes = new Uint8Array(out);

  const writeAscii = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      outBytes[offset + i] = str.charCodeAt(i);
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, out.byteLength - 8, true);
  writeAscii(8, "WAVE");

  writeAscii(12, "fmt ");
  view.setUint32(16, fmtSize, true);
  outBytes.set(base.fmtChunk, 20);

  const dataHeaderOffset = 20 + fmtSize + fmtPadding;
  writeAscii(dataHeaderOffset, "data");
  view.setUint32(dataHeaderOffset + 4, totalDataLength, true);

  let writeOffset = dataHeaderOffset + 8;
  for (const seg of parsedList) {
    outBytes.set(seg.dataBytes, writeOffset);
    writeOffset += seg.dataBytes.byteLength;
  }

  return out;
}

async function getCachedAudioBuffer(cacheKey, env) {
  const kv = env?.PREPSPACES_DB;
  if (kv && typeof kv.get === "function") {
    try {
      const buf = await kv.get(cacheKey, "arrayBuffer");
      if (buf && buf.byteLength >= 44) {
        return buf;
      }
    } catch (err) {
      console.warn("[TtsService] KV get notice:", err?.message || err);
    }
    return null;
  }

  const memBuf = memoryAudioCache.get(cacheKey);
  if (memBuf && memBuf.byteLength >= 44) {
    // Refresh insertion order for simple LRU behavior
    memoryAudioCache.delete(cacheKey);
    memoryAudioCache.set(cacheKey, memBuf);
    return memBuf;
  }
  return null;
}

async function putCachedAudioBuffer(cacheKey, audioBuffer, env, ttlSeconds = TTS_CACHE_TTL_SECONDS) {
  if (!(audioBuffer instanceof ArrayBuffer) || audioBuffer.byteLength < 44) return;
  const kv = env?.PREPSPACES_DB;
  if (kv && typeof kv.put === "function") {
    try {
      await kv.put(cacheKey, audioBuffer, { expirationTtl: ttlSeconds });
    } catch (err) {
      console.warn("[TtsService] KV put notice:", err?.message || err);
    }
    return;
  }

  if (memoryAudioCache.size >= MAX_MEMORY_AUDIO_ENTRIES) {
    const oldestKey = memoryAudioCache.keys().next().value;
    if (oldestKey) memoryAudioCache.delete(oldestKey);
  }
  memoryAudioCache.set(cacheKey, audioBuffer);
}

/**
 * Atomic abuse protection: limits uncached Groq TTS generations and burst traffic per client IP/user.
 */
export async function checkTtsAbuseLimit({ clientIdentifier, isCacheHit = false }, env = null) {
  const clientHash = await hashIdentifier(clientIdentifier || "anonymous");

  const maxBurstPerMin = Math.max(
    5,
    Number(env?.TTS_RATE_LIMIT_BURST_PER_MIN || 45) || 45
  );
  const maxUncachedPer10Min = Math.max(
    3,
    Number(env?.TTS_RATE_LIMIT_UNCACHED_PER_10M || 25) || 25
  );

  const burstCheck = await checkAndIncrementRateLimit(
    { namespace: "tts_burst", key: clientHash, maxRequests: maxBurstPerMin, windowSeconds: 60 },
    env
  );
  if (!burstCheck.allowed) {
    throw new TtsServiceError("Too many text-to-speech requests. Please wait a moment and try again.", {
      status: 429,
      code: "TTS_CLIENT_RATE_LIMITED",
      retryAfterSeconds: burstCheck.retryAfterSeconds || 30,
    });
  }

  if (!isCacheHit) {
    const genCheck = await checkAndIncrementRateLimit(
      { namespace: "tts_gen", key: clientHash, maxRequests: maxUncachedPer10Min, windowSeconds: 600 },
      env
    );
    if (!genCheck.allowed) {
      throw new TtsServiceError(
        "Audio synthesis limit reached for this session. Please wait a few minutes before requesting new questions.",
        {
          status: 429,
          code: "TTS_CLIENT_RATE_LIMITED",
          retryAfterSeconds: genCheck.retryAfterSeconds || 60,
        }
      );
    }
  }
}

async function synthesizeChunkWithGroq({
  chunk,
  model,
  voice,
  endpoint,
  timeoutMs,
  env,
  sessionContext = {},
  fetchFn = null,
}) {
  let groqRes;
  try {
    groqRes = await fetchGroqWithFallback(
      endpoint,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          input: chunk,
          voice,
          response_format: GROQ_TTS_RESPONSE_FORMAT,
        }),
      },
      env,
      "GroqTTS",
      {
        model,
        estimatedTokens: Math.ceil(chunk.length / 4) + 80,
        operationType: "tts",
        maxTransientRetries: 1,
        timeoutMs,
        sessionId: sessionContext.sessionId || null,
        slotId: sessionContext.slotId || null,
        assignedKeyIndex: sessionContext.assignedKeyIndex || null,
        ...(typeof fetchFn === "function" ? { fetchFn } : {}),
      }
    );
  } catch (err) {
    if (err instanceof TtsServiceError) throw err;
    const msg = String(err?.message || err || "");
    if (err?.name === "AbortError" || err?.name === "TimeoutError" || /timeout|timed out|abort/i.test(msg)) {
      throw new TtsServiceError("Groq TTS request timed out. Please try again.", {
        status: 504,
        code: "TTS_TIMEOUT",
      });
    }
    if (/no groq api keys/i.test(msg)) {
      throw new TtsServiceError("Groq TTS service is not configured on the backend.", {
        status: 503,
        code: "TTS_NOT_CONFIGURED",
      });
    }
    throw new TtsServiceError("Unable to reach Groq TTS provider.", {
      status: 502,
      code: "TTS_NETWORK_ERROR",
    });
  }

  if (!groqRes) {
    throw new TtsServiceError("Empty response from Groq TTS provider.", {
      status: 502,
      code: "TTS_PROVIDER_ERROR",
    });
  }

  if (groqRes.status === 429 || groqRes.status === 202) {
    const retryHeader = groqRes.headers?.get?.("Retry-After");
    const bodyJson = await groqRes.json().catch(() => ({}));
    const retryAfterSeconds = Math.max(
      1,
      Number(retryHeader || bodyJson?.retryAfterSeconds || 15) || 15
    );
    throw new TtsServiceError(
      "Voice synthesis is temporarily rate-limited. Please wait a moment and try again.",
      {
        status: 429,
        code: "TTS_RATE_LIMITED",
        retryAfterSeconds,
      }
    );
  }

  if (!groqRes.ok) {
    const errJson = await groqRes.json().catch(() => null);
    const providerCode = errJson?.error?.code || "";
    const status = groqRes.status;
    if (status === 400 && providerCode === "model_terms_required") {
      throw new TtsServiceError(
        "Groq Orpheus TTS model requires terms acceptance by the organization admin in Groq Console.",
        {
          status: 503,
          code: "TTS_MODEL_TERMS_REQUIRED",
        }
      );
    }
    if (status === 401 || status === 403) {
      throw new TtsServiceError("Groq TTS authentication failed on the backend.", {
        status: 503,
        code: "TTS_AUTH_ERROR",
      });
    }
    throw new TtsServiceError(
      errJson?.error?.message || `Groq TTS provider returned HTTP ${status}.`,
      {
        status: status >= 500 ? 502 : 503,
        code: "TTS_PROVIDER_ERROR",
      }
    );
  }

  const audioBuf = await groqRes.arrayBuffer();
  parseWavBuffer(audioBuf);
  return audioBuf;
}

/**
 * Generates or retrieves cached WAV audio for a validated question text.
 */
export async function generateQuestionSpeech({
  text,
  voice = null,
  model = null,
  clientIdentifier = "anonymous",
  sessionContext = {},
  env = null,
  fetchFn = null,
}) {
  const validated = validateTtsRequest({ text, voice, model }, env);
  const cacheKey = await computeTtsCacheKey({
    text: validated.text,
    model: validated.model,
    voice: validated.voice,
    format: validated.responseFormat,
  });

  // 1. Check Cloudflare KV cache first
  const cachedBuf = await getCachedAudioBuffer(cacheKey, env);
  if (cachedBuf) {
    await checkTtsAbuseLimit({ clientIdentifier, isCacheHit: true }, env);
    return {
      audioBuffer: cachedBuf,
      cacheStatus: "HIT",
      cacheKey,
      model: validated.model,
      voice: validated.voice,
      chunkCount: 0,
      contentType: "audio/wav",
    };
  }

  // 2. Enforce uncached synthesis rate limit
  await checkTtsAbuseLimit({ clientIdentifier, isCacheHit: false }, env);

  // 3. Coalesce simultaneous identical requests (only when using standard fetch so isolated test mocks stay independent)
  const canCoalesce = typeof fetchFn !== "function";
  if (canCoalesce && inFlightSyntheses.has(cacheKey)) {
    const shared = await inFlightSyntheses.get(cacheKey);
    return {
      ...shared,
      cacheStatus: "COALESCED",
    };
  }

  const synthesisPromise = (async () => {
    const chunks = chunkTextForTts(validated.text, GROQ_TTS_MAX_INPUT_CHARS);
    const wavSegments = [];

    for (const chunk of chunks) {
      const segmentBuf = await synthesizeChunkWithGroq({
        chunk,
        model: validated.model,
        voice: validated.voice,
        endpoint: validated.endpoint,
        timeoutMs: validated.timeoutMs,
        env,
        sessionContext,
        fetchFn,
      });
      wavSegments.push(segmentBuf);
    }

    const mergedWav = mergeWavBuffers(wavSegments);
    await putCachedAudioBuffer(cacheKey, mergedWav, env, validated.cacheTtlSeconds);

    return {
      audioBuffer: mergedWav,
      cacheStatus: "MISS",
      cacheKey,
      model: validated.model,
      voice: validated.voice,
      chunkCount: chunks.length,
      contentType: "audio/wav",
    };
  })();

  if (canCoalesce) {
    inFlightSyntheses.set(cacheKey, synthesisPromise);
  }
  try {
    return await synthesisPromise;
  } finally {
    if (canCoalesce) {
      inFlightSyntheses.delete(cacheKey);
    }
  }
}

export function clearTtsMemoryCacheForTests() {
  memoryAudioCache.clear();
  inFlightSyntheses.clear();
}
