import { Hono } from "hono";
import { fetchGroqWithFallback } from "../services/groqClient.js";
import { getCoordinatorClient } from "../services/rateLimitAndKeyManager.js";
import { generateQuestionSpeech, TtsServiceError } from "../services/ttsService.js";
import {
  transcribeWithCloudflare,
  synthesizeWithCloudflare,
  CloudflareVoiceError,
} from "../services/cloudflareVoiceService.js";
import {
  getSession as getAuthSession,
  hashIdentifier,
  checkAndIncrementRateLimit,
} from "../services/storageService.js";
import { extractAuthToken, extractGuestCredentials } from "../middlewares/security.js";
import { getSession as getInterviewSession } from "../services/interviewService.js";
import { verifyCandidateOwnership } from "../services/reportService.js";
import { normalizeExperienceLevel } from "../config/interviewTaxonomy.js";
import { checkExperienceLevelAccess } from "../services/entitlementService.js";

export const voiceRouter = new Hono();

const GROQ_WHISPER_MODEL = "whisper-large-v3-turbo";
const MAX_TRANSCRIBE_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_TRANSCRIBE_DURATION_SEC = 180; // 3 minutes max per request
const ALLOWED_AUDIO_MIME_PREFIXES = [
  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/mp4",
  "audio/mpeg",
  "audio/mp3",
  "audio/flac",
  "audio/aac",
  "audio/m4a",
];

function isAllowedAudioMime(rawMime = "") {
  const base = String(rawMime || "").split(";")[0].trim().toLowerCase();
  return ALLOWED_AUDIO_MIME_PREFIXES.includes(base);
}

async function resolveVoiceRequester(c, targetSessionId = null) {
  const { token } = extractAuthToken(c);

  if (token) {
    const authSession = await getAuthSession(token, c.env);
    if (authSession?.userId) {
      return {
        userId: authSession.userId,
        user: { name: authSession.name, email: authSession.email },
        isGuest: false,
        explicitGuestHeader: null,
        guestTokenHash: null,
      };
    }
  }

  const { explicitGuestHeader, guestToken } = extractGuestCredentials(c, targetSessionId);
  const guestTokenHash = guestToken ? await hashIdentifier(guestToken) : null;

  return {
    userId: explicitGuestHeader || null,
    user: null,
    isGuest: true,
    explicitGuestHeader,
    guestTokenHash,
  };
}

async function authorizeVoiceAccess(c, sessionId) {
  const requester = await resolveVoiceRequester(c, sessionId);
  if (sessionId) {
    const session = await getInterviewSession(sessionId, c.env);
    if (!session) {
      return {
        errorResponse: c.json({ error: "Not Found", message: "Interview session not found." }, 404),
      };
    }
    const ownCheck = verifyCandidateOwnership(session, requester);
    if (!ownCheck.allowed) {
      return {
        errorResponse: c.json(
          { error: ownCheck.status === 401 ? "Unauthorized" : "Forbidden", message: ownCheck.message },
          ownCheck.status
        ),
      };
    }
    if (session.status === "PENDING") {
      const normalizedLevel = normalizeExperienceLevel(session.experienceLevel || session.level || "beginner");
      const isGuestSession = requester.isGuest || session.ownerType === "guest" || !session.ownerAuthUserId;
      if (isGuestSession && normalizedLevel !== "beginner") {
        return {
          errorResponse: c.json(
            {
              success: false,
              error: "LEVEL_LOCKED",
              code: "LEVEL_LOCKED",
              requiredPlan: "premium",
              upgradeRequired: true,
              experienceLevel: normalizedLevel,
              message: "Only Beginner preview interviews are available without a Premium subscription.",
            },
            403
          ),
        };
      }
      if (!requester.isGuest && requester.userId) {
        const levelCheck = await checkExperienceLevelAccess({
          userId: requester.userId,
          experienceLevel: normalizedLevel,
          env: c.env,
        });
        if (!levelCheck.allowed) {
          return {
            errorResponse: c.json(
              {
                success: false,
                error: levelCheck.code,
                code: levelCheck.code,
                requiredPlan: levelCheck.requiredPlan,
                upgradeRequired: true,
                experienceLevel: levelCheck.experienceLevel,
                message: levelCheck.message,
              },
              levelCheck.status
            ),
          };
        }
      }
    }
    return { requester, session };
  }

  if (requester.isGuest || !requester.userId) {
    return {
      errorResponse: c.json(
        {
          error: "Unauthorized",
          message: "Authentication or a valid owned interview session credential is required.",
        },
        401
      ),
    };
  }
  return { requester, session: null };
}

// Common Whisper silence/noise hallucinations to filter out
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
  const trimmed = text.trim();
  if (trimmed.length < 2) return true;
  return WHISPER_HALLUCINATIONS.some((pattern) => pattern.test(trimmed));
}

/**
 * Speech-To-Text Audio Transcription Handler
 * Supports:
 *  - multipart/form-data with "file" or "audio" field
 *  - application/json with { audio: base64String, mimeType } or { audioBase64, mimeType }
 * Parameters:
 *  - endpoint: https://api.groq.com/openai/v1/audio/transcriptions
 *  - model: whisper-large-v3-turbo
 *  - language: "en" (explicitly set to prevent misidentifying technical terms)
 *  - response_format: "json"
 */
export const handleTranscribe = async (c) => {
  try {
    const contentLen = Number(c.req.header("content-length") || 0);
    if (contentLen > MAX_TRANSCRIBE_AUDIO_BYTES + 1024 * 1024) {
      return c.json(
        { error: "Payload Too Large", message: "Audio request exceeds 10 MB maximum limit." },
        413
      );
    }

    let audioBytes = null;
    let mimeType = "audio/webm";
    let sessionId = c.req.header("x-session-id") || null;
    let requestedModel = null;
    let allowBackupFallback = c.req.header("x-allow-backup-fallback") === "1";
    let audioDurationSec = Number(c.req.header("x-audio-duration-sec") || 0);
    const twoPhaseFallback = c.req.header("x-prepspaces-twophase-fallback") === "1";

    const contentType = c.req.header("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await c.req.formData();
      const file = formData.get("file") || formData.get("audio");
      if (file && typeof file.arrayBuffer === "function") {
        audioBytes = await file.arrayBuffer();
        mimeType = file.type || "audio/webm";
      }
      if (formData.get("sessionId")) sessionId = String(formData.get("sessionId"));
      if (formData.get("model")) requestedModel = String(formData.get("model"));
      if (formData.get("allowBackupFallback") === "1" || formData.get("allowBackupFallback") === "true") {
        allowBackupFallback = true;
      }
      if (formData.get("audioDurationSec")) audioDurationSec = Number(formData.get("audioDurationSec"));
    } else {
      const rawJson = await c.req.text();
      if (rawJson.length > MAX_TRANSCRIBE_AUDIO_BYTES * 1.4) {
        return c.json(
          { error: "Payload Too Large", message: "Audio payload exceeds maximum size limit." },
          413
        );
      }
      let body = {};
      try {
        body = rawJson ? JSON.parse(rawJson) : {};
      } catch {
        return c.json({ error: "Bad Request", message: "Invalid JSON payload." }, 400);
      }
      const base64Input = body.audio || body.audioBase64;
      if (base64Input && typeof base64Input === "string") {
        const base64Data = base64Input.replace(/^data:audio\/[a-z0-9.+-]+;base64,/i, "");
        if (base64Data.length > MAX_TRANSCRIBE_AUDIO_BYTES * 1.4) {
          return c.json(
            { error: "Payload Too Large", message: "Audio payload exceeds 10 MB maximum limit." },
            413
          );
        }
        const binaryString = atob(base64Data);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        audioBytes = bytes.buffer;
        mimeType = body.mimeType || "audio/webm";
      }
      if (body.sessionId) sessionId = String(body.sessionId);
      if (body.model) requestedModel = String(body.model);
      if (body.allowBackupFallback) allowBackupFallback = true;
      if (body.audioDurationSec) audioDurationSec = Number(body.audioDurationSec);
    }

    // Authorize caller & session ownership BEFORE accepting audio or firing heartbeats/AI calls
    const authResult = await authorizeVoiceAccess(c, sessionId);
    if (authResult.errorResponse) return authResult.errorResponse;
    const { requester, session } = authResult;
    const isMultiProviderSession = session?.engine === "multi_provider";

    if (!isMultiProviderSession && requestedModel && requestedModel.trim() !== GROQ_WHISPER_MODEL) {
      return c.json(
        { error: "Bad Request", message: `Unsupported transcription model '${requestedModel.trim()}'.` },
        400
      );
    }

    if (!audioBytes || audioBytes.byteLength < 250) {
      return c.json(
        { error: "Bad Request", message: "Audio payload is missing or too short." },
        400
      );
    }

    if (audioBytes.byteLength > MAX_TRANSCRIBE_AUDIO_BYTES) {
      return c.json(
        { error: "Payload Too Large", message: "Audio payload exceeds 10 MB limit." },
        413
      );
    }

    if (!isAllowedAudioMime(mimeType)) {
      return c.json(
        { error: "Bad Request", message: "Unsupported audio content type." },
        400
      );
    }

    // Estimate & cap audio duration (~8 KB/sec fallback if client didn't provide)
    const estimatedAudioSec =
      audioDurationSec > 0 ? audioDurationSec : Math.max(2, Math.round(audioBytes.byteLength / 8000));
    if (estimatedAudioSec > MAX_TRANSCRIBE_DURATION_SEC) {
      return c.json(
        { error: "Bad Request", message: `Audio duration exceeds ${MAX_TRANSCRIBE_DURATION_SEC}s limit.` },
        400
      );
    }

    // Per-client and per-session rate & quota accounting
    const rawIp = c.req.header("cf-connecting-ip") || "unknown";
    const ipHash = await hashIdentifier(rawIp);
    const rateKey = requester.isGuest ? `guest:${session?.id || ipHash}` : `usr:${requester.userId}`;
    const minRate = await checkAndIncrementRateLimit(
      { namespace: "stt_min", key: rateKey, maxRequests: requester.isGuest ? 12 : 25, windowSeconds: 60 },
      c.env
    );
    if (!minRate.allowed) {
      return c.json(
        {
          error: "Too Many Requests",
          message: "Transcription rate limit exceeded. Please pause briefly.",
          retryAfterSeconds: minRate.retryAfterSeconds,
        },
        429,
        { "Retry-After": String(minRate.retryAfterSeconds) }
      );
    }

    if (requester.isGuest && session?.id) {
      const sessCap = await checkAndIncrementRateLimit(
        { namespace: "stt_guest_sess", key: session.id, maxRequests: 15, windowSeconds: 7200 },
        c.env
      );
      if (!sessCap.allowed) {
        return c.json(
          {
            error: "Too Many Requests",
            message: "Guest transcription quota reached for this session. Sign in to continue.",
            retryAfterSeconds: sessCap.retryAfterSeconds,
          },
          429,
          { "Retry-After": String(sessCap.retryAfterSeconds) }
        );
      }
    }

    // Derive slotId and assignedKeyIndex strictly from verified session record (never trust client overrides)
    const slotId = session?.slotId || null;
    const assignedKeyIndex = session?.assignedKeyIndex ?? null;

    if (session?.id && session.status !== "COMPLETED") {
      try {
        const coordinator = getCoordinatorClient(c.env);
        await coordinator.heartbeat({ sessionId: session.id });
      } catch (_) {}
    }

    // Engine B (multi_provider): route STT exclusively to Cloudflare Workers AI (@cf/openai/whisper), never Groq
    if (isMultiProviderSession) {
      try {
        const cfResult = await transcribeWithCloudflare({
          audioBytes,
          audioDurationSec: estimatedAudioSec,
          env: c.env,
        });
        return c.json({
          success: true,
          transcript: cfResult.transcript,
          rawTranscript: cfResult.rawTranscript,
          provider: cfResult.provider,
          model: cfResult.model,
          engine: "multi_provider",
          notificationMessage: null,
        });
      } catch (cfErr) {
        if (cfErr instanceof CloudflareVoiceError) {
          const headers = cfErr.retryAfterSeconds ? { "Retry-After": String(cfErr.retryAfterSeconds) } : {};
          return c.json(
            {
              success: false,
              error: cfErr.code,
              code: cfErr.code,
              recoverable: true,
              transcript: "",
              provider: "cloudflare-workers-ai",
              engine: "multi_provider",
              message: cfErr.message,
              ...(cfErr.retryAfterSeconds ? { retryAfterSeconds: cfErr.retryAfterSeconds } : {}),
            },
            cfErr.status,
            headers
          );
        }
        throw cfErr;
      }
    }

    let notificationMessage = null;

    // 1. Primary: Groq Whisper API (whisper-large-v3-turbo) coordinated with slot key & backup Key 5
    try {
      const formData = new FormData();
      const blob = new Blob([audioBytes], { type: mimeType });
      formData.append("file", blob, "audio.webm");
      formData.append("model", GROQ_WHISPER_MODEL);
      formData.append("language", "en"); // Explicitly pass en to prevent language misidentification
      formData.append("response_format", "json");

      const groqRes = await fetchGroqWithFallback(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          body: formData,
        },
        c.env,
        "WhisperTranscription",
        {
          sessionId: session?.id || null,
          slotId,
          assignedKeyIndex,
          audioDurationSec: estimatedAudioSec,
          twoPhaseFallback,
          allowBackupFallback,
        }
      );

      // Two-phase pre-fallback notification BEFORE executing backup key or Workers AI
      if (groqRes && groqRes.status === 202 && groqRes.fallbackPending) {
        const pending = await groqRes.json().catch(() => ({}));
        return c.json(
          {
            success: true,
            fallbackPending: true,
            notificationRequired: true,
            notificationMessage: pending.notificationMessage || groqRes.candidateNotification,
            sessionProgressSaved: true,
          },
          202
        );
      }

      if (groqRes?.candidateNotification) {
        notificationMessage = groqRes.candidateNotification;
      }

      if (groqRes && groqRes.ok) {
        const data = await groqRes.json();
        const rawText = data.text || "";
        const cleanText = isWhisperHallucination(rawText) ? "" : rawText.trim();

        return c.json({
          success: true,
          transcript: cleanText,
          rawTranscript: rawText,
          provider: "groq-whisper-large-v3-turbo",
          notificationMessage,
        });
      }
    } catch (err) {
      console.warn("[VoiceRoutes] Groq Whisper coordinated fallback notice:", err);
    }

    // 2. Secondary Fallback: Cloudflare Workers AI (@cf/openai/whisper)
    if (c.env?.AI && audioBytes.byteLength <= 5 * 1024 * 1024) {
      try {
        const input = {
          audio: Array.from(new Uint8Array(audioBytes)),
        };
        const aiRes = await c.env.AI.run("@cf/openai/whisper", input);
        if (aiRes?.text) {
          return c.json({
            success: true,
            transcript: aiRes.text,
            provider: "cloudflare-workers-ai",
            notificationMessage,
          });
        }
      } catch (err) {
        console.warn("[VoiceRoutes] Workers AI Whisper error:", err);
      }
    }

    // 3. Fallback notice for browser speech recognition
    return c.json({
      success: false,
      transcript: "",
      notificationMessage,
      message: "Server-side whisper transcription unavailable; using local browser speech transcription.",
    });
  } catch (error) {
    if (error?.code === "SUBSCRIPTION_STORAGE_UNAVAILABLE" || error?.name === "SubscriptionStorageError") {
      return c.json(
        { error: "Service Unavailable", code: "SUBSCRIPTION_STORAGE_UNAVAILABLE", message: "Subscription service is temporarily unavailable." },
        503
      );
    }
    console.error("[VoiceRoutes] Transcribe exception:", error);
    return c.json({ error: "Internal Server Error", message: c.env?.ENVIRONMENT === "production" ? "An unexpected error occurred." : error.message }, 500);
  }
};

/**
 * Groq Orpheus Text-to-Speech Endpoint (KV Cached + Sentence-Aware Chunking)
 * Endpoint: POST /api/voice/tts (and GET /api/voice/tts)
 * Provider: Groq (canopylabs/orpheus-v1-english, default voice: austin, format: wav)
 */
export const handleTextToSpeech = async (c) => {
  try {
    let rawText = null;
    let voice = null;
    let model = null;
    let sessionId = c.req.header("x-session-id") || null;

    if (c.req.method === "GET") {
      rawText = c.req.query("text") ?? "";
      voice = c.req.query("voice") || null;
      model = c.req.query("model") || null;
      if (c.req.query("sessionId")) sessionId = c.req.query("sessionId");
    } else {
      const contentLen = Number(c.req.header("content-length") || 0);
      if (contentLen > 16384) {
        return c.json({ error: "Payload Too Large", code: "PAYLOAD_TOO_LARGE", message: "Request exceeds 16 KB limit." }, 413);
      }
      let body;
      try {
        body = await c.req.json();
      } catch {
        return c.json(
          { error: "Bad Request", code: "INVALID_JSON", message: "Request body must be valid JSON." },
          400
        );
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return c.json(
          { error: "Bad Request", code: "INVALID_BODY", message: "Request body must be a JSON object." },
          400
        );
      }
      rawText = body.text;
      voice = body.voice ?? null;
      model = body.model ?? null;
      if (body.sessionId) sessionId = String(body.sessionId);
    }

    // Require verified authenticated user or valid owned interview session (F-03)
    const authResult = await authorizeVoiceAccess(c, sessionId);
    if (authResult.errorResponse) return authResult.errorResponse;
    const { requester, session } = authResult;

    const rawIp = c.req.header("cf-connecting-ip") || "unknown";
    const ipHash = await hashIdentifier(rawIp);

    if (requester.isGuest && session?.id) {
      const guestTtsCap = await checkAndIncrementRateLimit(
        { namespace: "tts_guest_sess", key: session.id, maxRequests: 6, windowSeconds: 7200 },
        c.env
      );
      if (!guestTtsCap.allowed) {
        return c.json(
          {
            error: "Too Many Requests",
            code: "TTS_SESSION_LIMIT",
            message: "Guest voice playback limit reached for this session. Sign in to continue.",
            retryAfterSeconds: guestTtsCap.retryAfterSeconds,
          },
          429,
          { "Retry-After": String(guestTtsCap.retryAfterSeconds) }
        );
      }
    }

    const clientIdentifier = requester.isGuest
      ? `guest:${ipHash}:${session?.id || "anon"}`
      : `usr:${requester.userId}`;

    // Engine B (multi_provider): route TTS exclusively to Cloudflare Workers AI (@cf/deepgram/aura-1), never Groq
    if (session?.engine === "multi_provider") {
      let isFollowUp = false;
      if (c.req.method === "GET") {
        isFollowUp = c.req.query("isFollowUp") === "1" || c.req.query("isFollowUp") === "true";
      } else {
        // Already validated JSON above; default false unless follow-up specified in query
        isFollowUp = c.req.query("isFollowUp") === "1";
      }
      const cfTts = await synthesizeWithCloudflare({
        text: rawText,
        voice,
        model,
        isFollowUp,
        env: c.env,
      });
      return new Response(cfTts.audioBuffer, {
        status: 200,
        headers: {
          "Content-Type": cfTts.contentType,
          "Content-Length": String(cfTts.audioBuffer.byteLength),
          "Cache-Control": "private, no-store",
          "Accept-Ranges": "bytes",
          "X-TTS-Cache": cfTts.cacheStatus,
          "X-TTS-Provider": "cloudflare-workers-ai",
          "X-TTS-Model": cfTts.model,
          "X-TTS-Voice": cfTts.voice,
          "X-TTS-Type": cfTts.audioType,
          "X-Engine": "multi_provider",
        },
      });
    }

    const result = await generateQuestionSpeech({
      text: rawText,
      voice,
      model,
      clientIdentifier,
      sessionContext: {
        sessionId: session?.id || null,
        slotId: session?.slotId || null,
        assignedKeyIndex: session?.assignedKeyIndex ?? null,
      },
      env: c.env,
    });

    return new Response(result.audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Length": String(result.audioBuffer.byteLength),
        "Cache-Control": "private, no-store",
        "Accept-Ranges": "bytes",
        "X-TTS-Cache": result.cacheStatus,
        "X-TTS-Provider": "groq",
        "X-TTS-Model": result.model,
        "X-TTS-Voice": result.voice,
      },
    });
  } catch (error) {
    if (error?.code === "SUBSCRIPTION_STORAGE_UNAVAILABLE" || error?.name === "SubscriptionStorageError") {
      return c.json(
        { error: "Service Unavailable", code: "SUBSCRIPTION_STORAGE_UNAVAILABLE", message: "Subscription service is temporarily unavailable." },
        503
      );
    }
    if (error instanceof CloudflareVoiceError) {
      const headers = {};
      if (error.retryAfterSeconds) {
        headers["Retry-After"] = String(error.retryAfterSeconds);
      }
      return c.json(
        {
          error: error.status === 429 ? "Too Many Requests" : "TTS Error",
          code: error.code,
          recoverable: true,
          message: error.message,
          ...(error.retryAfterSeconds ? { retryAfterSeconds: error.retryAfterSeconds } : {}),
        },
        error.status,
        headers
      );
    }
    if (error instanceof TtsServiceError) {
      const headers = {};
      if (error.status === 429 && error.retryAfterSeconds) {
        headers["Retry-After"] = String(error.retryAfterSeconds);
      }
      return c.json(
        {
          error: error.status === 400 ? "Bad Request" : error.status === 429 ? "Too Many Requests" : "TTS Error",
          code: error.code,
          message: error.message,
          ...(error.retryAfterSeconds ? { retryAfterSeconds: error.retryAfterSeconds } : {}),
        },
        error.status,
        headers
      );
    }
    console.error("[VoiceRoutes] TTS exception:", error);
    return c.json({ error: "Internal Server Error", code: "TTS_INTERNAL_ERROR", message: "Unable to synthesize speech." }, 500);
  }
};

voiceRouter.post("/", handleTranscribe);
voiceRouter.post("/transcribe", handleTranscribe);
voiceRouter.post("/tts", handleTextToSpeech);
voiceRouter.get("/tts", handleTextToSpeech);
