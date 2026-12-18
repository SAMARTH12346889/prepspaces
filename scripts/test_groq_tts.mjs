/**
 * Comprehensive Test Suite for PrepSpaces Groq TTS Backend & Frontend Helpers
 *
 * Covers:
 * - Request validation (missing/empty, oversized, invalid JSON, unsupported model/voice)
 * - Short and long interview questions (200-character sentence-aware chunking + WAV merging)
 * - Technical terminology, acronyms, decimals, abbreviations, and punctuation
 * - Cloudflare KV caching (keyed on normalized text, model, voice) and cache hit verification
 * - Multiple simultaneous identical requests (in-flight coalescing)
 * - Groq 429 rate-limit errors, client abuse rate limiting, timeouts (504), network failures (502), model_terms_required (503)
 * - Configurable model & voice via backend env
 * - Frontend question text extraction (question only, never context/expected focus areas)
 */

import app from "../backend/src/index.js";
import { fetchGroqWithFallback } from "../backend/src/services/groqClient.js";
import { rateLimitManager } from "../backend/src/services/rateLimitAndKeyManager.js";
import { saveSession } from "../backend/src/services/storageService.js";
import {
  chunkTextForTts,
  splitIntoSentences,
  normalizeTtsText,
  computeTtsCacheKey,
  mergeWavBuffers,
  parseWavBuffer,
  clearTtsMemoryCacheForTests,
  GROQ_TTS_MAX_INPUT_CHARS,
} from "../backend/src/services/ttsService.js";
import {
  extractQuestionSpeechText,
  normalizeSpeechCacheKey,
  requestQuestionTtsAudio,
} from "../src/utils/questionTts.js";

let total = 0;
let passed = 0;
let failed = 0;

function assert(desc, cond) {
  total++;
  if (cond) {
    passed++;
    console.log(`  ✓ ${desc}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${desc}`);
  }
}

/**
 * Generates a valid canonical PCM WAV ArrayBuffer for testing WAV parsing & concatenation.
 */
function buildMockWavBuffer(pcmLength = 400, fillByte = 0x2a, sampleRate = 24000) {
  const buf = new ArrayBuffer(44 + pcmLength);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) bytes[off + i] = str.charCodeAt(i);
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + pcmLength, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, pcmLength, true);
  bytes.fill(fillByte, 44);
  return buf;
}

function createMockKv() {
  const store = new Map();
  return {
    store,
    async get(key, typeOrOpts) {
      if (!store.has(key)) return null;
      const val = store.get(key);
      const type = typeof typeOrOpts === "string" ? typeOrOpts : typeOrOpts?.type || "text";
      if (type === "arrayBuffer") {
        return val instanceof ArrayBuffer ? val.slice(0) : null;
      }
      if (type === "json") {
        return typeof val === "string" ? JSON.parse(val) : val;
      }
      return typeof val === "string" ? val : JSON.stringify(val);
    },
    async put(key, value) {
      if (value instanceof ArrayBuffer) {
        store.set(key, value.slice(0));
      } else {
        store.set(key, value);
      }
    },
    async delete(key) {
      store.delete(key);
    },
  };
}

async function seedTtsAuthHeaders(env, userId = "usr_tts_test", extraHeaders = {}) {
  const token = `pps_test_${userId}_${Math.random().toString(36).slice(2, 8)}`;
  await saveSession(token, { userId, name: "TTS Tester", email: `${userId}@prepspaces.com` }, env);
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...extraHeaders,
  };
}

async function runTests() {
  console.log("=== PREPSPACES GROQ TTS TEST SUITE ===\n");
  const originalFetch = globalThis.fetch;

  try {
    // ------------------------------------------------------------------
    // 1. Chunking, Technical Terms, Acronyms & Punctuation
    // ------------------------------------------------------------------
    console.log("1. Testing Sentence-Aware Chunking, Acronyms & Punctuation...");
    {
      const shortQ = "How do REST APIs differ from gRPC in microservices?";
      const shortChunks = chunkTextForTts(shortQ);
      assert("Short question stays in 1 chunk", shortChunks.length === 1 && shortChunks[0] === shortQ);

      const techQ =
        "In Node.js v20.11, how do HTTP/2 streams, CI/CD pipelines (e.g., GitHub Actions), and SQL indexes (i.e., B-trees vs. hash indexes) impact tail latency? Explain O(N log N) vs. O(1) trade-offs—especially when p99 hits 3.14ms!";
      const sentences = splitIntoSentences(techQ);
      assert(
        "Abbreviations (e.g., i.e., vs.) and decimals (v20.11, 3.14ms) do not create bogus sentence splits",
        sentences.length === 2
      );
      const chunks = chunkTextForTts(techQ, GROQ_TTS_MAX_INPUT_CHARS);
      assert("Long technical question splits into multiple chunks", chunks.length >= 2);
      assert(
        "Every chunk strictly respects <= 200 char limit",
        chunks.every((c) => c.length > 0 && c.length <= 200)
      );
      assert(
        "Technical acronyms and punctuation remain intact across chunks",
        chunks.join(" ").includes("HTTP/2") &&
          chunks.join(" ").includes("CI/CD") &&
          chunks.join(" ").includes("O(N log N)") &&
          chunks.join(" ").includes("3.14ms!")
      );

      const singleOverlongSentence =
        "Explain how distributed consensus algorithms such as Raft and Paxos handle leader election, log replication, network partitions, split-brain prevention, quorum intersections, and deterministic state machine safety guarantees under high contention without losing committed writes";
      const longSentenceChunks = chunkTextForTts(singleOverlongSentence, 200);
      assert("Single >200-char sentence splits on clause/word boundaries <= 200 chars",
        longSentenceChunks.length >= 2 &&
          longSentenceChunks.every((c) => c.length > 0 && c.length <= 200)
      );
    }

    // ------------------------------------------------------------------
    // 2. WAV Parsing & Multi-Chunk Merging
    // ------------------------------------------------------------------
    console.log("\n2. Testing WAV Parsing & Merging...");
    {
      const w1 = buildMockWavBuffer(300, 0x11);
      const w2 = buildMockWavBuffer(500, 0x22);
      const merged = mergeWavBuffers([w1, w2]);
      const parsed = parseWavBuffer(merged);
      assert("Merged WAV has combined PCM byte length (300 + 500 = 800)", parsed.dataBytes.byteLength === 800);
      assert("Merged WAV preserves first chunk sample bytes followed by second chunk",
        parsed.dataBytes[0] === 0x11 && parsed.dataBytes[299] === 0x11 && parsed.dataBytes[300] === 0x22 && parsed.dataBytes[799] === 0x22
      );
    }

    // ------------------------------------------------------------------
    // 3. Request Validation & Abuse Protection
    // ------------------------------------------------------------------
    console.log("\n3. Testing Request Validation...");
    {
      const mockEnv = {
        ENVIRONMENT: "test",
        GROQ_API_KEY_1: "gsk_test_key_1_mock_value_123456",
        PREPSPACES_DB: createMockKv(),
      };
      const unauthTts = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: "Unauthorized probe" }),
        },
        mockEnv
      );
      assert("Unauthenticated TTS without session rejected with HTTP 401", unauthTts.status === 401);

      const authHeaders = await seedTtsAuthHeaders(mockEnv, "usr_tts_val");

      const emptyRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ text: "   \n\t  " }),
        },
        mockEnv
      );
      assert("Empty text rejected with HTTP 400", emptyRes.status === 400);

      const badJsonRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders,
          body: "{not-json",
        },
        mockEnv
      );
      assert("Malformed JSON rejected with HTTP 400", badJsonRes.status === 400);

      const tooLongRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ text: "A".repeat(1600) }),
        },
        mockEnv
      );
      assert("Oversized text (>1500 chars) rejected with HTTP 400", tooLongRes.status === 400);

      const badVoiceRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ text: "Valid question?", voice: "unknown_voice" }),
        },
        mockEnv
      );
      assert("Unsupported voice rejected with HTTP 400", badVoiceRes.status === 400);

      const badModelRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ text: "Valid question?", model: "evil/other-model" }),
        },
        mockEnv
      );
      assert("Unsupported model override rejected with HTTP 400", badModelRes.status === 400);
    }

    // ------------------------------------------------------------------
    // 4. Short & Long Question End-to-End Synthesis + KV Caching
    // ------------------------------------------------------------------
    console.log("\n4. Testing Groq TTS Endpoint, Chunking & Cloudflare KV Caching...");
    {
      clearTtsMemoryCacheForTests();
      const mockKv = createMockKv();
      const mockEnv = {
        ENVIRONMENT: "test",
        GROQ_API_KEY_1: "gsk_test_key_1_mock_value_123456",
        PREPSPACES_DB: mockKv,
      };
      const authHeaders4 = await seedTtsAuthHeaders(mockEnv, "usr_tts_sec4", { "cf-connecting-ip": "198.51.100.10" });

      const capturedRequests = [];
      globalThis.fetch = async (url, init) => {
        const body = JSON.parse(init.body);
        capturedRequests.push({ url, auth: init.headers.get("Authorization"), body });
        return new Response(buildMockWavBuffer(256, capturedRequests.length), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      };

      // 4a. Short question -> MISS then HIT with normalized whitespace
      const shortRes1 = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders4,
          body: JSON.stringify({ text: "What is KV caching in LLMs?" }),
        },
        mockEnv
      );
      assert("Short question returns HTTP 200", shortRes1.status === 200);
      assert("Response Content-Type is audio/wav", shortRes1.headers.get("content-type") === "audio/wav");
      assert("First request is X-TTS-Cache: MISS", shortRes1.headers.get("x-tts-cache") === "MISS");
      assert("Used configured Groq endpoint", capturedRequests[0].url === "https://api.groq.com/openai/v1/audio/speech");
      assert(
        "Used canopylabs/orpheus-v1-english, voice austin, wav format",
        capturedRequests[0].body.model === "canopylabs/orpheus-v1-english" &&
          capturedRequests[0].body.voice === "austin" &&
          capturedRequests[0].body.response_format === "wav"
      );
      assert(
        "Authorization header uses backend GROQ_API_KEY_1",
        capturedRequests[0].auth === "Bearer gsk_test_key_1_mock_value_123456"
      );

      // Same question with extra whitespace -> should HIT KV cache with 0 new Groq calls
      const callsBeforeHit = capturedRequests.length;
      const shortRes2 = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders4,
          body: JSON.stringify({ text: "  What   is   KV   caching in LLMs?  " }),
        },
        mockEnv
      );
      assert("Repeated normalized question returns HTTP 200", shortRes2.status === 200);
      assert("Repeated normalized question hits KV cache (X-TTS-Cache: HIT)", shortRes2.headers.get("x-tts-cache") === "HIT");
      assert("KV cache hit makes ZERO Groq API calls", capturedRequests.length === callsBeforeHit);

      // 4b. Long question -> multiple Groq chunk calls <= 200 chars merged into 1 WAV
      const longQ =
        "How do HNSW and IVF-PQ indexes accelerate vector similarity search compared to brute-force exact search? Furthermore, what accuracy-versus-memory trade-offs do they introduce in production RAG systems with 100M embeddings?";
      const callsBeforeLong = capturedRequests.length;
      const longRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders4,
          body: JSON.stringify({ text: longQ }),
        },
        mockEnv
      );
      const longChunkCalls = capturedRequests.slice(callsBeforeLong);
      assert("Long question (>200 chars) returns HTTP 200", longRes.status === 200);
      assert("Long question synthesized across >= 2 Groq requests", longChunkCalls.length >= 2);
      assert(
        "Every chunk sent to Groq is <= 200 characters",
        longChunkCalls.every((r) => r.body.input.length <= 200)
      );
      const longWavBuf = await longRes.arrayBuffer();
      const longParsed = parseWavBuffer(longWavBuf);
      assert(
        "Merged WAV contains PCM data from all chunks",
        longParsed.dataBytes.byteLength === longChunkCalls.length * 256
      );

      // 4c. Configurable voice & model changes cache key
      const altEnv = {
        ...mockEnv,
        GROQ_TTS_VOICE: "diana",
      };
      const callsBeforeAlt = capturedRequests.length;
      const altRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: authHeaders4,
          body: JSON.stringify({ text: "What is KV caching in LLMs?" }),
        },
        altEnv
      );
      assert("Different configured voice misses KV cache and calls Groq with voice 'diana'",
        altRes.status === 200 &&
          altRes.headers.get("x-tts-cache") === "MISS" &&
          capturedRequests.length === callsBeforeAlt + 1 &&
          capturedRequests[callsBeforeAlt].body.voice === "diana"
      );

      const k1 = await computeTtsCacheKey({ text: "Hello", model: "canopylabs/orpheus-v1-english", voice: "austin" });
      const k2 = await computeTtsCacheKey({ text: "Hello", model: "canopylabs/orpheus-v1-english", voice: "diana" });
      const k3 = await computeTtsCacheKey({ text: "Hello", model: "other-model", voice: "austin" });
      assert("Cache keys differ by model and voice", k1 !== k2 && k1 !== k3 && k2 !== k3);
    }

    // ------------------------------------------------------------------
    // 5. Multiple Simultaneous Requests (In-Flight Coalescing)
    // ------------------------------------------------------------------
    console.log("\n5. Testing Multiple Simultaneous Identical Requests...");
    {
      clearTtsMemoryCacheForTests();
      const mockEnv = {
        ENVIRONMENT: "test",
        GROQ_API_KEY_1: "gsk_test_key_1_mock_value_123456",
        PREPSPACES_DB: createMockKv(),
      };
      const authHeaders5 = await seedTtsAuthHeaders(mockEnv, "usr_tts_sec5");
      let groqHits = 0;
      globalThis.fetch = async () => {
        groqHits++;
        await new Promise((r) => setTimeout(r, 40));
        return new Response(buildMockWavBuffer(320, 0x55), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      };

      const simultaneous = await Promise.all(
        Array.from({ length: 5 }, (_, i) =>
          app.request(
            "/api/voice/tts",
            {
              method: "POST",
              headers: { ...authHeaders5, "cf-connecting-ip": `198.51.100.${20 + i}` },
              body: JSON.stringify({ text: "Explain attention scaling by sqrt(d_k)." }),
            },
            mockEnv
          )
        )
      );
      assert("All 5 simultaneous requests succeed with HTTP 200", simultaneous.every((r) => r.status === 200));
      assert(`Simultaneous identical requests coalesced into 1 Groq API call (actual=${groqHits})`, groqHits === 1);
    }

    // ------------------------------------------------------------------
    // 6. Rate Limits (429), Timeouts (504), Network Failures (502) & Abuse Guard
    // ------------------------------------------------------------------
    console.log("\n6. Testing Groq 429 Rate Limits, Timeouts, Network Failures & Client Abuse Limits...");
    {
      clearTtsMemoryCacheForTests();
      const mockEnv = {
        ENVIRONMENT: "test",
        GROQ_API_KEY_1: "gsk_test_key_1_mock_value_123456",
        PREPSPACES_DB: createMockKv(),
      };

      // 6a. Timeout -> 504
      const timeoutEnv = { ...mockEnv, GROQ_TTS_TIMEOUT_MS: "50", PREPSPACES_DB: createMockKv() };
      const timeoutHeaders = await seedTtsAuthHeaders(timeoutEnv, "usr_tts_to", { "cf-connecting-ip": "198.51.100.31" });
      globalThis.fetch = async (_url, init) =>
        new Promise((resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(init.signal.reason || new Error("Aborted")), { once: true });
        });
      const resTimeout = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: timeoutHeaders,
          body: JSON.stringify({ text: "Timeout question?" }),
        },
        timeoutEnv
      );
      const jsonTimeout = await resTimeout.json();
      assert("Provider timeout returns HTTP 504 TTS_TIMEOUT", resTimeout.status === 504 && jsonTimeout.code === "TTS_TIMEOUT");

      // 6b. Network failure -> 502
      const netEnv = { ...mockEnv, PREPSPACES_DB: createMockKv() };
      const netHeaders = await seedTtsAuthHeaders(netEnv, "usr_tts_net", { "cf-connecting-ip": "198.51.100.32" });
      globalThis.fetch = async () => {
        throw new TypeError("fetch failed");
      };
      const resNet = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: netHeaders,
          body: JSON.stringify({ text: "Network failure question?" }),
        },
        netEnv
      );
      const jsonNet = await resNet.json();
      assert("Network failure returns HTTP 502 TTS_NETWORK_ERROR", resNet.status === 502 && jsonNet.code === "TTS_NETWORK_ERROR");

      // 6c. model_terms_required -> 503
      const termsEnv = { ...mockEnv, PREPSPACES_DB: createMockKv() };
      const termsHeaders = await seedTtsAuthHeaders(termsEnv, "usr_tts_terms", { "cf-connecting-ip": "198.51.100.33" });
      globalThis.fetch = async () =>
        new Response(
          JSON.stringify({
            error: {
              message: "The model `canopylabs/orpheus-v1-english` requires terms acceptance.",
              code: "model_terms_required",
            },
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      const resTerms = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: termsHeaders,
          body: JSON.stringify({ text: "Terms required question?" }),
        },
        termsEnv
      );
      const jsonTerms = await resTerms.json();
      assert("Groq model_terms_required maps to HTTP 503 TTS_MODEL_TERMS_REQUIRED",
        resTerms.status === 503 && jsonTerms.code === "TTS_MODEL_TERMS_REQUIRED"
      );

      // 6d. Per-client abuse rate limit
      for (const s of rateLimitManager.keyStates.values()) {
        s.usageLogs = [];
        s.cooldowns.ttsMinuteUntil = 0;
        s.cooldowns.ttsDayUntil = 0;
      }
      const abuseEnv = {
        ...mockEnv,
        GROQ_ORG_ID: "org_tts_abuse_test",
        PREPSPACES_DB: createMockKv(),
        TTS_RATE_LIMIT_UNCACHED_PER_10M: "3",
      };
      const abuseHeaders = await seedTtsAuthHeaders(abuseEnv, "usr_tts_abuse", { "cf-connecting-ip": "203.0.113.99" });
      globalThis.fetch = async () =>
        new Response(buildMockWavBuffer(200, 0x33), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      for (let i = 1; i <= 3; i++) {
        const okRes = await app.request(
          "/api/voice/tts",
          {
            method: "POST",
            headers: abuseHeaders,
            body: JSON.stringify({ text: `Unique abuse check question ${i}?` }),
          },
          abuseEnv
        );
        assert(`Abuse limit allows request #${i}/3`, okRes.status === 200);
      }
      const blockedRes = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: abuseHeaders,
          body: JSON.stringify({ text: "Unique abuse check question 4?" }),
        },
        abuseEnv
      );
      assert("4th uncached request from same IP blocked with HTTP 429", blockedRes.status === 429);

      // 6e. Groq 429 -> returns 429 and isolates TTS cooldown from LLM interview evaluation
      for (const s of rateLimitManager.keyStates.values()) {
        s.usageLogs = [];
        s.cooldowns.ttsMinuteUntil = 0;
        s.cooldowns.ttsDayUntil = 0;
      }
      const env429 = {
        ...mockEnv,
        GROQ_ORG_ID: "org_tts_429_test",
        PREPSPACES_DB: createMockKv(),
      };
      const headers429 = await seedTtsAuthHeaders(env429, "usr_tts_429", { "cf-connecting-ip": "198.51.100.30" });
      globalThis.fetch = async () =>
        new Response(JSON.stringify({ error: { message: "Rate limit exceeded" } }), {
          status: 429,
          headers: { "Content-Type": "application/json", "Retry-After": "12" },
        });
      const res429 = await app.request(
        "/api/voice/tts",
        {
          method: "POST",
          headers: headers429,
          body: JSON.stringify({ text: "Rate limited question?" }),
        },
        env429
      );
      const json429 = await res429.json();
      assert("Groq 429 propagates HTTP 429 with Retry-After and TTS_RATE_LIMITED",
        res429.status === 429 && res429.headers.get("retry-after") === "12" && json429.code === "TTS_RATE_LIMITED"
      );

      // Verify TTS 429 cooldown did NOT put live interview LLM evaluation into cooldown
      const llmRes = await fetchGroqWithFallback(
        "https://api.groq.com/openai/v1/chat/completions",
        { method: "POST", body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [] }) },
        env429,
        "ChatEvaluation",
        {
          fetchFn: async () =>
            new Response(JSON.stringify({ choices: [{ message: { content: "{}" } }], usage: { total_tokens: 10 } }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
        }
      );
      assert("TTS 429 cooldown does NOT block live interview LLM evaluation", llmRes.status === 200);
    }

    // ------------------------------------------------------------------
    // 7. Frontend Question Speech Helper Tests
    // ------------------------------------------------------------------
    console.log("\n7. Testing Frontend Question Speech Helpers...");
    {
      const qObj = {
        id: "M06-001",
        questionText: "Walk me through Scaled Dot-Product Attention.",
        context: "Expected focus areas: Query, Key, Value projections; Softmax scaling.",
        expectedPoints: ["State Q K transpose divided by sqrt d_k"],
      };
      const speechText = extractQuestionSpeechText(qObj);
      assert(
        "extractQuestionSpeechText extracts ONLY questionText (excludes context & expectedPoints)",
        speechText === "Walk me through Scaled Dot-Product Attention." &&
          !speechText.includes("Expected focus areas") &&
          !speechText.includes("Query, Key, Value")
      );
      assert(
        "normalizeSpeechCacheKey collapses whitespace",
        normalizeSpeechCacheKey("  Hello   world \n test  ") === "Hello world test"
      );

      let sentPayload = null;
      const okAudio = await requestQuestionTtsAudio({
        apiUrl: "https://api.prepspaces.com",
        text: speechText,
        session: { id: "int_123", slotId: "slot_1", assignedKeyIndex: 1 },
        fetchFn: async (_url, init) => {
          sentPayload = JSON.parse(init.body);
          return new Response(buildMockWavBuffer(128, 0x77), {
            status: 200,
            headers: { "Content-Type": "audio/wav" },
          });
        },
      });
      assert("requestQuestionTtsAudio returns valid audio/wav Blob", okAudio.ok && okAudio.blob?.size > 44);
      assert("requestQuestionTtsAudio sends clean text without speaker=asteria", sentPayload?.text === speechText && !sentPayload?.speaker);

      const err429 = await requestQuestionTtsAudio({
        apiUrl: "https://api.prepspaces.com",
        text: speechText,
        fetchFn: async () =>
          new Response(JSON.stringify({ code: "TTS_RATE_LIMITED", retryAfterSeconds: 20 }), {
            status: 429,
            headers: { "Content-Type": "application/json", "Retry-After": "20" },
          }),
      });
      assert("Frontend helper surfaces 429 rate-limit message cleanly", !err429.ok && err429.status === 429 && err429.message.includes("20s"));
    }
  } finally {
    globalThis.fetch = originalFetch;
  }

  console.log("\n==============================================");
  console.log(`TOTAL: ${total} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==============================================");
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error("Test suite crashed:", err);
  process.exit(1);
});
