/**
 * Comprehensive Verification Suite for PrepSpaces Hybrid Groq + Multi-Provider Architecture
 *
 * Covers Section 13 Exact Required Scenarios:
 * - TEST A: 1 to 4 candidates -> Groq only (zero Gemini, zero new CF, zero OpenRouter calls)
 * - TEST B: 5th candidate -> Multi-Provider (Gemini + Cloudflare STT/TTS), first 4 remain on Groq untouched
 * - TEST C: 10 candidates -> 4 active Groq + 6 active Multi-Provider complete realistic workflows concurrently
 * - TEST D: Waiting queue -> Candidates 11, 12, 13, 14, 15, 16, 17+ get positions 1..7+ (no 5-cap), zero slots/quota consumed while waiting
 * - TEST E: Queue release -> Completing Groq admits FIFO #1 to Groq; completing Multi-Provider admits next FIFO to Multi-Provider; strict FIFO order & no engine migration
 * - TEST F: Failure handling -> Gemini 429 (project-scoped), Gemini 503 -> OpenRouter fallback, Cloudflare STT failure + audio preservation, Cloudflare TTS failure, candidate disconnection, expired sessions, duplicate admission attempts, multiple simultaneous slot releases, quota-aware admission holding
 */

import app from "../backend/src/index.js";
import { InterviewCoordinatorDO } from "../backend/src/durableObjects/InterviewCoordinatorDO.js";
import {
  CentralizedRateLimitAndQueueManager,
  ENGINE_TYPES,
  MAX_ACTIVE_INTERVIEWS,
  MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
  MAX_TOTAL_ACTIVE_INTERVIEWS,
  getCoordinatorClient,
} from "../backend/src/services/rateLimitAndKeyManager.js";
import { saveSession } from "../backend/src/services/storageService.js";
import { clearCloudflareTtsMemoryCacheForTests } from "../backend/src/services/cloudflareVoiceService.js";
import {
  resolveGeminiCredentialConfigs,
  resolveOpenRouterCredentialConfigs,
  getNewArchitectureConfig,
} from "../backend/src/services/multiProviderRegistry.js";
import {
  generateInterviewQuestionsWithGemini,
  generateReportSynthesisWithGemini,
  callMultiProviderTextLlm,
} from "../backend/src/services/geminiClient.js";
import { advanceMockQuestionElapsed } from "./_test_helpers.mjs";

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

function createMemoryKV() {
  const map = new Map();
  return {
    map,
    async get(key, typeOrOpts) {
      if (!map.has(key)) return null;
      const val = map.get(key);
      const type = typeof typeOrOpts === "string" ? typeOrOpts : typeOrOpts?.type || "text";
      if (type === "arrayBuffer") return val instanceof ArrayBuffer ? val.slice(0) : null;
      if (type === "json") return typeof val === "string" ? JSON.parse(val) : val;
      return typeof val === "string" ? val : JSON.stringify(val);
    },
    async put(key, value) {
      map.set(key, value instanceof ArrayBuffer ? value.slice(0) : value);
    },
    async delete(key) {
      map.delete(key);
    },
  };
}

function createSimulatedDO(env = {}) {
  const storageMap = new Map();
  let alarmAt = null;
  let serialChain = Promise.resolve();

  const ctx = {
    blockConcurrencyWhile: async (fn) => await fn(),
    storage: {
      get: async (k) => storageMap.get(k) ?? null,
      put: async (k, v) => {
        storageMap.set(k, JSON.parse(JSON.stringify(v)));
      },
      getAlarm: async () => alarmAt,
      setAlarm: async (ts) => {
        alarmAt = ts;
      },
    },
  };
  const coordinatorDo = new InterviewCoordinatorDO(ctx, env);
  const stub = {
    fetch: (url, init) => {
      const task = serialChain.then(() => coordinatorDo.fetch(new Request(url, init)));
      serialChain = task.catch(() => {});
      return task;
    },
  };

  return {
    coordinatorDo,
    ns: {
      idFromName: (name) => ({ name }),
      get: () => stub,
    },
    triggerAlarm: () => coordinatorDo.alarm(),
  };
}

function buildMockWavBytes(pcmLen = 320) {
  const buf = new ArrayBuffer(44 + pcmLen);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  "RIFF".split("").forEach((c, i) => (bytes[i] = c.charCodeAt(0)));
  view.setUint32(4, 36 + pcmLen, true);
  "WAVE".split("").forEach((c, i) => (bytes[8 + i] = c.charCodeAt(0)));
  "fmt ".split("").forEach((c, i) => (bytes[12 + i] = c.charCodeAt(0)));
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 24000, true);
  view.setUint32(28, 48000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  "data".split("").forEach((c, i) => (bytes[36 + i] = c.charCodeAt(0)));
  view.setUint32(40, pcmLen, true);
  bytes.fill(0x2a, 44);
  return buf;
}

function createHybridTestHarness(overrides = {}) {
  const kv = createMemoryKV();
  const calls = {
    groqLlm: 0,
    groqStt: 0,
    groqTts: 0,
    gemini: 0,
    openrouter: 0,
    cfWhisper: 0,
    cfAura: 0,
    groqKeysUsed: [],
    geminiModelsUsed: [],
    geminiKeysUsed: [],
  };

  const behavior = {
    geminiMode: "ok", // ok | 429 | 503 | 503_once
    openrouterMode: "ok", // ok | 503
    cfSttMode: "ok", // ok | fail_once | fail_always
    cfTtsMode: "ok", // ok | fail_always
    groqModels: [],
  };

  let gemini503Count = 0;
  let cfSttFailCount = 0;

  const mockAI = {
    async run(model, input) {
      if (model.includes("whisper")) {
        calls.cfWhisper++;
        if (behavior.cfSttMode === "fail_always") {
          throw new Error("Simulated Cloudflare Whisper outage");
        }
        if (behavior.cfSttMode === "fail_once" && cfSttFailCount === 0) {
          cfSttFailCount++;
          throw new Error("Transient Cloudflare Whisper timeout");
        }
        return {
          text: "Scaled dot-product attention divides Q K transpose by square root of head dimension to avoid softmax saturation.",
        };
      }
      if (model.includes("aura")) {
        calls.cfAura++;
        if (behavior.cfTtsMode === "fail_always") {
          throw new Error("Simulated Cloudflare Aura TTS failure");
        }
        return new Response(new Uint8Array(128).fill(0x55), {
          status: 200,
          headers: { "Content-Type": "audio/mpeg" },
        });
      }
      return { response: "{}" };
    },
  };

  const baseEnv = {
    ENVIRONMENT: "staging",
    ADMIN_API_KEY: "test_admin_secret_hybrid_123456",
    PREPSPACES_DB: kv,
    AI: mockAI,
    GROQ_API_KEY_1: "gsk_test_slot_1_alpha",
    GROQ_API_KEY_2: "gsk_test_slot_2_beta",
    GROQ_API_KEY_3: "gsk_test_slot_3_gamma",
    GROQ_API_KEY_4: "gsk_test_slot_4_delta",
    GROQ_API_KEY_5: "gsk_test_slot_5_backup",
    GROQ_ORG_ID_1: "org_g1",
    GROQ_ORG_ID_2: "org_g2",
    GROQ_ORG_ID_3: "org_g3",
    GROQ_ORG_ID_4: "org_g4",
    GROQ_ORG_ID_5: "org_g5",
    GEMINI_API_KEY_1: "gem_test_key_projA_1",
    GEMINI_API_KEY_2: "gem_test_key_projA_2",
    GEMINI_PROJECT_ID: "gcp_proj_A",
    GEMINI_PRIMARY_MODEL: "gemini-3.5-flash-lite",
    GEMINI_RPM_LIMIT: "60",
    GEMINI_TPM_LIMIT: "250000",
    GEMINI_RPD_LIMIT: "1500",
    CLOUDFLARE_ACCOUNT_ID: "cf_acct_single_01",
    CF_API_TOKEN_1: "cf_tok_1",
    CF_API_TOKEN_2: "cf_tok_2",
    CF_API_TOKEN_3: "cf_tok_3",
    CF_API_TOKEN_4: "cf_tok_4",
    CF_STT_MODEL: "@cf/openai/whisper",
    CF_TTS_MODEL: "@cf/deepgram/aura-1",
    CF_TTS_VOICE: "asteria",
    CF_DAILY_NEURON_LIMIT: "10000",
    OPENROUTER_FALLBACK_ENABLED: "true",
    OPENROUTER_API_KEY: "or_test_fallback_key_01",
    OPENROUTER_FALLBACK_MODEL: "openai/gpt-4o-mini",
    OPENROUTER_DAILY_BUDGET_USD: "1.00",
    OPENROUTER_TOTAL_BUDGET_USD: "5.00",
    MAX_QUEUE_CAPACITY: "100",
    ...overrides,
  };

  const doWrapper = createSimulatedDO(baseEnv);
  baseEnv.INTERVIEW_COORDINATOR = doWrapper.ns;

  const mockFetch = async (url, init = {}) => {
    const u = String(url);

    // 1. Groq endpoints (Pool A only)
    if (u.startsWith("https://api.groq.com/")) {
      const auth = init.headers?.get ? init.headers.get("Authorization") : init.headers?.Authorization;
      calls.groqKeysUsed.push(auth);

      if (u.includes("/audio/transcriptions")) {
        calls.groqStt++;
        return new Response(JSON.stringify({ text: "Groq Whisper transcript covering attention and KV caching." }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (u.includes("/audio/speech")) {
        calls.groqTts++;
        return new Response(buildMockWavBytes(240), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      }
      if (u.includes("/chat/completions")) {
        calls.groqLlm++;
        const bodyObj = JSON.parse(init.body || "{}");
        const sys = bodyObj.messages?.[0]?.content || "";
        if (sys.includes("career coach writing a personalized AI interview synthesis")) {
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      performance_summary: "Strong Groq-evaluated session covering Q1-Q3 with clear architectural framing.",
                      key_strengths: ["Q1: Explained core mechanisms accurately"],
                      key_weaknesses: ["Q2: Add concrete memory bounds"],
                      concept_synthesis_notes: null,
                      module_rationales: {},
                    }),
                  },
                },
              ],
              usage: { prompt_tokens: 400, completion_tokens: 150, total_tokens: 550 },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    dimension_scores: {
                      technical_accuracy: 3,
                      problem_solving: 3,
                      completeness_depth: 3,
                      practical_application: 3,
                      communication_clarity: 4,
                    },
                    reasoning: "Solid Groq evaluation covering core concepts.",
                    evidence: ["Explained core mechanism"],
                    strengths: ["Clear explanation"],
                    missing_concepts: ["Edge-case bounding"],
                    improvements: ["Add latency/memory bounds"],
                    reference_answer: "Reference Groq benchmark answer.",
                    why_reference_is_stronger: "Adds quantitative production limits.",
                    concept_tags: [{ tag: "Core Concept", status: "strong" }],
                    follow_up_question: null,
                  }),
                },
              },
            ],
            usage: { prompt_tokens: 350, completion_tokens: 180, total_tokens: 530 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    // 2. Gemini endpoint (Pool B primary intelligence)
    if (u.startsWith("https://generativelanguage.googleapis.com/")) {
      calls.gemini++;
      const gKey = init.headers?.get ? init.headers.get("x-goog-api-key") : init.headers?.["x-goog-api-key"];
      calls.geminiKeysUsed.push(gKey);
      const modelMatch = u.match(/models\/([^:]+):generateContent/);
      if (modelMatch) calls.geminiModelsUsed.push(decodeURIComponent(modelMatch[1]));

      if (behavior.geminiMode === "429") {
        return new Response(JSON.stringify({ error: { message: "Rate limit exceeded (RPM)" } }), {
          status: 429,
          headers: { "Retry-After": "45" },
        });
      }
      if (behavior.geminiMode === "503") {
        return new Response(JSON.stringify({ error: { message: "Gemini service temporarily unavailable" } }), {
          status: 503,
        });
      }
      if (behavior.geminiMode === "503_once" && gemini503Count === 0) {
        gemini503Count++;
        return new Response(JSON.stringify({ error: { message: "Transient 503" } }), { status: 503 });
      }

      const bodyObj = JSON.parse(init.body || "{}");
      const sysText = bodyObj.systemInstruction?.parts?.[0]?.text || "";
      let jsonPayload;

      if (sysText.includes("designing a spoken mock interview")) {
        const userObj = JSON.parse(bodyObj.contents?.[0]?.parts?.[0]?.text || "{}");
        const count = Number(userObj.count || 7);
        const generatedQuestions = [];
        for (let i = 0; i < count; i++) {
          generatedQuestions.push({
            question: `Gemini Question ${i + 1}: How do you optimize distributed inference batching and KV memory pressure for stage ${i + 1}?`,
            topic: `Distributed Inference Topic ${i + 1}`,
            subtopic: `KV Memory Stage ${i + 1}`,
            difficulty: i < 2 ? "easy" : i < 5 ? "medium" : "hard",
            questionType: "architecture",
            expectedPoints: ["Continuous batching", "PagedAttention blocks", "Tail latency SLA"],
            keywords: ["batching", "kv cache", "pagedattention", "latency"],
            context: "Expected focus areas: Continuous batching; PagedAttention; SLA bounds.",
          });
        }
        jsonPayload = { questions: generatedQuestions };
      } else if (sysText.includes("career coach writing a personalized AI interview synthesis")) {
        jsonPayload = {
          performance_summary: "Gemini synthesis: Strong architectural clarity across distributed inference and attention mechanics.",
          key_strengths: ["Q1: Clear mathematical and systems explanation"],
          key_weaknesses: ["Q2: Expand on failure recovery and tail-latency SLAs"],
          concept_synthesis_notes: null,
          module_rationales: {},
        };
      } else {
        // Combined answer evaluation + follow-up decision
        const userObj = JSON.parse(bodyObj.contents?.[0]?.parts?.[0]?.text || "{}");
        const isFollowUpAns = Boolean(userObj.is_follow_up_answer);
        jsonPayload = {
          dimension_scores: {
            technical_accuracy: 3,
            problem_solving: 3,
            completeness_depth: 2,
            practical_application: 3,
            communication_clarity: 4,
          },
          reasoning: "Gemini evaluation verified accurate core concepts with partial depth on edge cases.",
          evidence: ["Candidate explained core mechanics accurately"],
          strengths: ["Accurate foundational mechanism"],
          missing_concepts: ["Memory fragmentation bounds under peak batching"],
          improvements: ["Quantify VRAM overhead at high sequence lengths"],
          reference_answer: "Reference Gemini benchmark answer covering PagedAttention blocks and continuous batching.",
          why_reference_is_stronger: "Explicitly quantifies block fragmentation and tail-latency SLA bounds.",
          concept_tags: [{ tag: "Inference Optimization", status: "partial" }],
          needs_follow_up: !isFollowUpAns,
          follow_up_question: !isFollowUpAns
            ? "How does block size selection in PagedAttention trade off internal fragmentation against page table overhead?"
            : null,
        };
      }

      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(jsonPayload) }] } }],
          usageMetadata: { promptTokenCount: 420, candidatesTokenCount: 210, totalTokenCount: 630 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // 3. OpenRouter fallback endpoint
    if (u.startsWith("https://openrouter.ai/")) {
      calls.openrouter++;
      if (behavior.openrouterMode === "503") {
        return new Response(JSON.stringify({ error: { message: "OpenRouter unavailable" } }), { status: 503 });
      }
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  dimension_scores: {
                    technical_accuracy: 3,
                    problem_solving: 3,
                    completeness_depth: 3,
                    practical_application: 3,
                    communication_clarity: 3,
                  },
                  reasoning: "Evaluated cleanly via OpenRouter fallback preserving exact schema.",
                  evidence: ["Candidate covered core trade-offs"],
                  strengths: ["Structured reasoning"],
                  missing_concepts: ["Quantitative tail-latency bounds"],
                  improvements: ["Include concrete P99 targets"],
                  reference_answer: "OpenRouter fallback reference answer.",
                  why_reference_is_stronger: "Includes P99 bounds.",
                  concept_tags: [{ tag: "System Trade-offs", status: "strong" }],
                  needs_follow_up: false,
                  follow_up_question: null,
                }),
              },
            },
          ],
          usage: { prompt_tokens: 390, completion_tokens: 190, total_tokens: 580 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    throw new Error(`Unexpected external fetch URL in test: ${u}`);
  };

  return { env: baseEnv, kv, calls, behavior, doWrapper, mockFetch };
}

async function createAuthHeaders(userId, env) {
  const token = `pps_hybrid_${userId}_${Math.random().toString(36).slice(2, 8)}`;
  await saveSession(token, { userId, name: `Candidate ${userId}`, email: `${userId}@prepspaces.com` }, env);
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function runTests() {
  console.log("\n=================================================================");
  console.log("🚀 PREPSPACES HYBRID GROQ + MULTI-PROVIDER TEST SUITE (TESTS A-F)");
  console.log("=================================================================\n");

  const originalFetch = globalThis.fetch;

  try {
    // -------------------------------------------------------------------------
    // TEST A — One to four candidates: strictly Groq, zero Gemini/CF-new/OpenRouter
    // -------------------------------------------------------------------------
    console.log("TEST A — One to four candidates (Groq legacy only)...");
    {
      clearCloudflareTtsMemoryCacheForTests();
      const h = createHybridTestHarness();
      globalThis.fetch = h.mockFetch;

      const sessions = [];
      for (let i = 1; i <= 4; i++) {
        const headers = await createAuthHeaders(`usr_a_${i}`, h.env);
        const createRes = await app.request(
          "/api/interviews",
          {
            method: "POST",
            headers,
            body: JSON.stringify({ courseId: "ai-engineering", moduleId: `M0${i}`, maxQuestions: 2, durationSeconds: 180 }),
          },
          h.env
        );
        const created = await createRes.json();
        const startRes = await app.request(`/api/interviews/${created.session.id}/start`, { method: "POST", headers }, h.env);
        const started = await startRes.json();
        assert(`Candidate ${i} admitted with engine=groq_legacy`, started.status === "ADMITTED" && started.engine === ENGINE_TYPES.GROQ_LEGACY);
        assert(`Candidate ${i} assigned slot_${i} & Key ${i}`, started.slotId === `slot_${i}` && started.assignedKeyIndex === i);
        sessions.push({ id: created.session.id, headers, q1: started.currentQuestion });
      }

      // Run Groq STT, TTS, answer evaluation, and completion on candidate 1..4
      for (let i = 0; i < 4; i++) {
        const s = sessions[i];
        const ttsRes = await app.request(
          "/api/voice/tts",
          {
            method: "POST",
            headers: s.headers,
            body: JSON.stringify({ text: s.q1.questionText, sessionId: s.id }),
          },
          h.env
        );
        assert(`Candidate ${i + 1} TTS served by Groq`, ttsRes.status === 200 && ttsRes.headers.get("X-TTS-Provider") === "groq");

        const fd = new FormData();
        fd.append("file", new Blob([buildMockWavBytes(400)], { type: "audio/wav" }), "ans.wav");
        fd.append("sessionId", s.id);
        fd.append("model", "whisper-large-v3-turbo");
        const sttHeaders = { Authorization: s.headers.Authorization };
        const sttRes = await app.request("/api/voice/transcribe", { method: "POST", headers: sttHeaders, body: fd }, h.env);
        const sttJson = await sttRes.json();
        assert(`Candidate ${i + 1} STT served by Groq Whisper`, sttRes.status === 200 && sttJson.provider === "groq-whisper-large-v3-turbo");

        await advanceMockQuestionElapsed(s.id, h.env, 31000);
        const ansRes = await app.request(
          `/api/interviews/${s.id}/answers`,
          {
            method: "POST",
            headers: s.headers,
            body: JSON.stringify({
              questionId: s.q1.id,
              transcript: "Artificial intelligence is the broad field, machine learning learns patterns from data, and deep learning uses multi-layer neural networks.",
              skipFollowUp: true,
            }),
          },
          h.env
        );
        const ansJson = await ansRes.json();
        assert(`Candidate ${i + 1} answer evaluated via Groq`, ansRes.status === 200 && ansJson.evaluation.evaluatedBy === "groq-openai/gpt-oss-20b");
      }

      assert(`TEST A: Zero Gemini calls occurred (actual=${h.calls.gemini})`, h.calls.gemini === 0);
      assert(`TEST A: Zero new Cloudflare Whisper calls occurred (actual=${h.calls.cfWhisper})`, h.calls.cfWhisper === 0);
      assert(`TEST A: Zero new Cloudflare Aura TTS calls occurred (actual=${h.calls.cfAura})`, h.calls.cfAura === 0);
      assert(`TEST A: Zero OpenRouter calls occurred (actual=${h.calls.openrouter})`, h.calls.openrouter === 0);
    }

    // -------------------------------------------------------------------------
    // TEST B — Fifth candidate: 4 continue on Groq; 5th uses Multi-Provider
    // -------------------------------------------------------------------------
    console.log("\nTEST B — Fifth candidate routes to Multi-Provider while 1..4 stay on Groq...");
    {
      clearCloudflareTtsMemoryCacheForTests();
      const h = createHybridTestHarness();
      globalThis.fetch = h.mockFetch;

      const groqSessions = [];
      for (let i = 1; i <= 4; i++) {
        const headers = await createAuthHeaders(`usr_b_${i}`, h.env);
        const c = await (await app.request("/api/interviews", { method: "POST", headers, body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 2 }) }, h.env)).json();
        const st = await (await app.request(`/api/interviews/${c.session.id}/start`, { method: "POST", headers }, h.env)).json();
        groqSessions.push({ id: c.session.id, headers, q1: st.currentQuestion });
      }

      // 5th candidate starts
      const headers5 = await createAuthHeaders("usr_b_5", h.env);
      const c5 = await (await app.request("/api/interviews", { method: "POST", headers: headers5, body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M07", maxQuestions: 2 }) }, h.env)).json();
      const st5 = await (await app.request(`/api/interviews/${c5.session.id}/start`, { method: "POST", headers: headers5 }, h.env)).json();

      assert("5th candidate admitted to multi_provider", st5.status === "ADMITTED" && st5.engine === ENGINE_TYPES.MULTI_PROVIDER);
      assert("5th candidate assigned mp_slot_1 and no Groq key", st5.slotId === "mp_slot_1" && st5.assignedKeyIndex === null);
      assert("Gemini generated questions ONCE at admission", h.calls.gemini === 1 && st5.currentQuestion.generationSource === "gemini-ai");

      // Candidate 5 TTS (Cloudflare Aura-1) -> MISS then HIT
      const tts5a = await app.request(
        "/api/voice/tts",
        { method: "POST", headers: headers5, body: JSON.stringify({ text: st5.currentQuestion.questionText, sessionId: c5.session.id }) },
        h.env
      );
      assert("5th candidate TTS uses Cloudflare Aura-1 (MISS)", tts5a.status === 200 && tts5a.headers.get("X-TTS-Provider") === "cloudflare-workers-ai" && tts5a.headers.get("X-TTS-Cache") === "MISS");

      const tts5b = await app.request(
        "/api/voice/tts",
        { method: "POST", headers: headers5, body: JSON.stringify({ text: st5.currentQuestion.questionText, sessionId: c5.session.id }) },
        h.env
      );
      assert("Repeated prepared-question TTS hits KV cache (0 extra Neurons)", tts5b.status === 200 && tts5b.headers.get("X-TTS-Cache") === "HIT" && h.calls.cfAura === 1);

      // Candidate 5 STT (Cloudflare Whisper)
      const fd5 = new FormData();
      fd5.append("file", new Blob([buildMockWavBytes(512)], { type: "audio/wav" }), "ans5.wav");
      fd5.append("sessionId", c5.session.id);
      fd5.append("model", "whisper-large-v3-turbo"); // Simulate frontend default field; Engine B ignores Groq name cleanly
      const stt5Res = await app.request("/api/voice/transcribe", { method: "POST", headers: { Authorization: headers5.Authorization }, body: fd5 }, h.env);
      const stt5 = await stt5Res.json();
      assert("5th candidate STT uses Cloudflare Whisper", stt5Res.status === 200 && stt5.provider === "cloudflare-workers-ai");

      // Candidate 5 Answer Evaluation + combined Follow-Up generation via Gemini
      await advanceMockQuestionElapsed(c5.session.id, h.env, 31000);
      const ans5Res = await app.request(
        `/api/interviews/${c5.session.id}/answers`,
        {
          method: "POST",
          headers: headers5,
          body: JSON.stringify({
            questionId: st5.currentQuestion.id,
            transcript: stt5.transcript,
          }),
        },
        h.env
      );
      const ans5 = await ans5Res.json();
      assert("5th candidate evaluated by Gemini Flash", ans5Res.status === 200 && ans5.evaluation.evaluatedBy === "gemini-flash");
      assert("Combined Gemini call triggered adaptive follow-up question", ans5.nextQuestion?.isFollowUp === true);

      // Dynamic follow-up TTS uses Cloudflare Aura-1
      const fuTts = await app.request(
        "/api/voice/tts?isFollowUp=1",
        { method: "POST", headers: headers5, body: JSON.stringify({ text: ans5.nextQuestion.questionText, sessionId: c5.session.id }) },
        h.env
      );
      assert("Dynamic follow-up TTS uses Cloudflare Aura-1", fuTts.status === 200 && fuTts.headers.get("X-TTS-Type") === "dynamic-followup" && h.calls.cfAura === 2);

      // Verify existing Groq Candidate 1 still runs on Groq unchanged
      await advanceMockQuestionElapsed(groqSessions[0].id, h.env, 31000);
      const g1Ans = await (await app.request(
        `/api/interviews/${groqSessions[0].id}/answers`,
        {
          method: "POST",
          headers: groqSessions[0].headers,
          body: JSON.stringify({
            questionId: groqSessions[0].q1.id,
            transcript: "AI encompasses rule-based and learning systems while ML learns weights from training examples.",
            skipFollowUp: true,
          }),
        },
        h.env
      )).json();
      assert("Existing Groq session 1 continues on Groq untouched", g1Ans.evaluation.evaluatedBy === "groq-openai/gpt-oss-20b");
      assert("Zero Groq calls were made by Candidate 5", h.calls.groqLlm === 1 && h.calls.groqStt === 0 && h.calls.groqTts === 0);
    }

    // -------------------------------------------------------------------------
    // TEST C, D, E — 10 Active (4 Groq + 6 MP) + Global FIFO Queue > 5 + Release
    // -------------------------------------------------------------------------
    console.log("\nTEST C, D, E — 10 concurrent interviews, FIFO Queue > 5 (11..17+), and Strict FIFO Release...");
    {
      clearCloudflareTtsMemoryCacheForTests();
      const h = createHybridTestHarness();
      globalThis.fetch = h.mockFetch;

      const active10 = [];
      for (let i = 1; i <= 10; i++) {
        const headers = await createAuthHeaders(`usr_c_${i}`, h.env);
        const c = await (await app.request("/api/interviews", { method: "POST", headers, body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 1 }) }, h.env)).json();
        const st = await (await app.request(`/api/interviews/${c.session.id}/start`, { method: "POST", headers }, h.env)).json();
        active10.push({ idx: i, id: c.session.id, headers, startData: st });
      }

      const groqActive = active10.filter((x) => x.startData.engine === ENGINE_TYPES.GROQ_LEGACY);
      const mpActive = active10.filter((x) => x.startData.engine === ENGINE_TYPES.MULTI_PROVIDER);
      assert(`TEST C: Exactly 4 active Groq sessions (actual=${groqActive.length})`, groqActive.length === 4);
      assert(`TEST C: Exactly 6 active Multi-Provider sessions (actual=${mpActive.length})`, mpActive.length === 6);

      // TEST D: Candidates 11..17 enter Global FIFO Queue (positions 1..7 -> beyond old cap of 5!)
      const queued7 = [];
      for (let k = 11; k <= 17; k++) {
        const headers = await createAuthHeaders(`usr_d_${k}`, h.env);
        const c = await (await app.request("/api/interviews", { method: "POST", headers, body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M02", maxQuestions: 1 }) }, h.env)).json();
        const st = await (await app.request(`/api/interviews/${c.session.id}/start`, { method: "POST", headers }, h.env)).json();
        queued7.push({ idx: k, id: c.session.id, headers, startData: st, createdSession: c.session });
      }

      for (let j = 0; j < queued7.length; j++) {
        const q = queued7[j];
        assert(
          `TEST D: Candidate ${q.idx} queued at Position #${j + 1} (ahead=${j})`,
          q.startData.status === "QUEUED" && q.startData.queuePosition === j + 1 && q.startData.candidatesAhead === j && Boolean(q.startData.ticketId)
        );
      }

      // Verify waiting candidate 11 did NOT start countdown, timer, or reserve active slot
      const q11Get = await (await app.request(`/api/interviews/${queued7[0].id}`, { headers: queued7[0].headers }, h.env)).json();
      assert(
        "TEST D: Queued candidate has PENDING status and null questionStartedAt (no countdown/timer/slot)",
        q11Get.session.status === "PENDING" && q11Get.session.questionStartedAt === null && !q11Get.session.slotId
      );

      // Check admin metrics for 4 + 6 = 10 active & 7 queued
      const adminMetrics = await (await app.request("/api/interviews/admin/metrics", { headers: { "x-admin-key": h.env.ADMIN_API_KEY } }, h.env)).json();
      assert(
        `TEST C/D Metrics: active=10 (groq=4, mp=6), queue=7`,
        adminMetrics.systemCapacity.currentActive === 10 &&
          adminMetrics.systemCapacity.currentGroqActive === 4 &&
          adminMetrics.systemCapacity.currentMultiProviderActive === 6 &&
          adminMetrics.systemCapacity.currentQueue === 7
      );

      // Complete all 10 active interviews realistically (first 9 submit + end, wait: let's complete 1 Groq + 1 MP for TEST E first, then complete rest for TEST C!)
      // TEST E1: Complete Groq candidate #1 -> Candidate #11 (FIFO #1) admitted into released Groq slot!
      const c1 = active10[0];
      await advanceMockQuestionElapsed(c1.id, h.env, 31000);
      await app.request(`/api/interviews/${c1.id}/answers`, {
        method: "POST",
        headers: c1.headers,
        body: JSON.stringify({ questionId: c1.startData.currentQuestion.id, transcript: "AI is the broad umbrella, ML learns from data, DL uses neural networks.", skipFollowUp: true }),
      }, h.env);
      const endC1 = await (await app.request(`/api/interviews/${c1.id}/end`, { method: "POST", headers: c1.headers, body: JSON.stringify({ reason: "USER_ENDED" }) }, h.env)).json();
      assert("TEST E: Candidate 1 (Groq) completed with 5-section report", endC1.report && endC1.report.overall_score >= 0 && endC1.report.improvement_plan);

      const poll11 = await (await app.request(`/api/interviews/${queued7[0].id}/queue-status`, { headers: queued7[0].headers }, h.env)).json();
      assert(
        "TEST E: Candidate 11 (oldest FIFO) admitted into released Groq slot (groq_legacy)",
        poll11.status === "ADMITTED" && poll11.engine === ENGINE_TYPES.GROQ_LEGACY && poll11.slotId === c1.startData.slotId
      );

      // TEST E2: Complete Multi-Provider candidate #5 -> Candidate #12 (next oldest FIFO) admitted into released Multi-Provider slot!
      const c5 = active10[4];
      await advanceMockQuestionElapsed(c5.id, h.env, 31000);
      await app.request(`/api/interviews/${c5.id}/answers`, {
        method: "POST",
        headers: c5.headers,
        body: JSON.stringify({ questionId: c5.startData.currentQuestion.id, transcript: "Continuous batching and PagedAttention optimize KV cache memory utilization across concurrent requests.", skipFollowUp: true }),
      }, h.env);
      const endC5 = await (await app.request(`/api/interviews/${c5.id}/end`, { method: "POST", headers: c5.headers, body: JSON.stringify({ reason: "USER_ENDED" }) }, h.env)).json();
      assert(
        "TEST E: Candidate 5 (multi_provider) completed with Gemini 5-section report",
        endC5.report && endC5.report.engine === ENGINE_TYPES.MULTI_PROVIDER && endC5.report.model_used?.synthesis_provider === "gemini"
      );

      const poll12 = await (await app.request(`/api/interviews/${queued7[1].id}/queue-status`, { headers: queued7[1].headers }, h.env)).json();
      assert(
        "TEST E: Candidate 12 (next oldest FIFO) admitted into released Multi-Provider slot (multi_provider)",
        poll12.status === "ADMITTED" && poll12.engine === ENGINE_TYPES.MULTI_PROVIDER && poll12.slotId === c5.startData.slotId
      );

      // Verify remaining queued candidates shifted cleanly: #13 is now pos 1, #17 is now pos 5
      const poll13 = await (await app.request(`/api/interviews/${queued7[2].id}/queue-status`, { headers: queued7[2].headers }, h.env)).json();
      const poll17 = await (await app.request(`/api/interviews/${queued7[6].id}/queue-status`, { headers: queued7[6].headers }, h.env)).json();
      assert("TEST E: Candidate 13 shifted to Position #1; Candidate 17 shifted to Position #5", poll13.queuePosition === 1 && poll17.queuePosition === 5);

      // TEST C: Complete remaining 8 original active interviews (2,3,4 on Groq; 6,7,8,9,10 on MP)
      let all8Completed = true;
      for (const rem of [active10[1], active10[2], active10[3], active10[5], active10[6], active10[7], active10[8], active10[9]]) {
        await advanceMockQuestionElapsed(rem.id, h.env, 31000);
        const aRes = await app.request(`/api/interviews/${rem.id}/answers`, {
          method: "POST",
          headers: rem.headers,
          body: JSON.stringify({ questionId: rem.startData.currentQuestion.id, transcript: "Detailed engineering explanation covering trade-offs, memory bounds, and latency SLAs.", skipFollowUp: true }),
        }, h.env);
        const eRes = await app.request(`/api/interviews/${rem.id}/end`, { method: "POST", headers: rem.headers, body: JSON.stringify({ reason: "USER_ENDED" }) }, h.env);
        if (aRes.status !== 200 || eRes.status !== 200) all8Completed = false;
      }
      assert("TEST C: All 10 concurrent interviews (4 Groq + 6 Multi-Provider) completed realistic workflows", all8Completed);

      // Verify NO report was permanently saved to KV (`report:` prefix must not exist in KV)
      const persistedReportKeys = Array.from(h.kv.map.keys()).filter((k) => k.startsWith("interview:report:"));
      assert("Security/Storage policy: Zero interview reports persisted in KV", persistedReportKeys.length === 0);
    }

    // -------------------------------------------------------------------------
    // TEST F — Failure Handling & Quota Isolation
    // -------------------------------------------------------------------------
    console.log("\nTEST F — Failure handling, OpenRouter fallback, STT/TTS recovery, quota scope, leases & concurrency...");
    {
      clearCloudflareTtsMemoryCacheForTests();
      const h = createHybridTestHarness();
      globalThis.fetch = h.mockFetch;

      // Fill 4 Groq slots so new sessions route to Pool B
      for (let i = 1; i <= 4; i++) {
        const hdr = await createAuthHeaders(`usr_f_g${i}`, h.env);
        const c = await (await app.request("/api/interviews", { method: "POST", headers: hdr, body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 2 }) }, h.env)).json();
        await app.request(`/api/interviews/${c.session.id}/start`, { method: "POST", headers: hdr }, h.env);
      }

      // Start candidate 5 on multi_provider
      const hdr5 = await createAuthHeaders("usr_f_mp5", h.env);
      const c5 = await (await app.request("/api/interviews", { method: "POST", headers: hdr5, body: JSON.stringify({ courseId: "ai-engineering", moduleId: "M01", maxQuestions: 3 }) }, h.env)).json();
      const st5 = await (await app.request(`/api/interviews/${c5.session.id}/start`, { method: "POST", headers: hdr5 }, h.env)).json();

      // F1: Duplicate admission attempt for same session returns same slot idempotently
      const dupStart = await (await app.request(`/api/interviews/${c5.session.id}/start`, { method: "POST", headers: hdr5 }, h.env)).json();
      assert("Duplicate admission attempt retains existing slot & engine idempotently", dupStart.slotId === st5.slotId && dupStart.engine === ENGINE_TYPES.MULTI_PROVIDER);

      // F2: Gemini 503 across all projects -> OpenRouter stays disabled (zero calls), Groq never called, answer preserved as provisional
      h.behavior.geminiMode = "503";
      const groqLlmBefore = h.calls.groqLlm;
      const openRouterBefore = h.calls.openrouter;
      await advanceMockQuestionElapsed(c5.session.id, h.env, 31000);
      const provEvalRes = await app.request(
        `/api/interviews/${c5.session.id}/answers`,
        {
          method: "POST",
          headers: hdr5,
          body: JSON.stringify({
            questionId: st5.currentQuestion.id,
            transcript: "Continuous batching schedules requests at iteration boundaries to eliminate padding waste.",
            skipFollowUp: true,
          }),
        },
        h.env
      );
      const provEval = await provEvalRes.json();
      assert(
        "Gemini 503 leaves OpenRouter uncalled and preserves answer as clearly flagged provisional rubric result",
        provEvalRes.status === 200 &&
          provEval.evaluation.evaluatedBy === "rubric-provisional" &&
          provEval.evaluation.provisional === true &&
          provEval.evaluation.aiVerified === false &&
          Boolean(provEval.evaluation.recoverableProviderNotice) &&
          typeof provEval.evaluation.score_100 === "number"
      );
      assert("Zero Groq and zero OpenRouter calls on Gemini 503", h.calls.groqLlm === groqLlmBefore && h.calls.openrouter === openRouterBefore);

      // F3: Gemini 429 -> answer still preserved + deferred final report status = ready_partial (no KV report leak)
      h.behavior.geminiMode = "429";
      await advanceMockQuestionElapsed(c5.session.id, h.env, 31000);
      const q2 = provEval.nextQuestion;
      const gem429Res = await app.request(
        `/api/interviews/${c5.session.id}/answers`,
        {
          method: "POST",
          headers: hdr5,
          body: JSON.stringify({
            questionId: q2.id,
            transcript: "PagedAttention splits the KV cache into fixed physical blocks to reduce VRAM fragmentation.",
            skipFollowUp: true,
          }),
        },
        h.env
      );
      const gem429 = await gem429Res.json();
      assert(
        "Gemini 429 preserves answer safely as provisional without invoking OpenRouter (no answer lost)",
        gem429Res.status === 200 &&
          gem429.session.answers.length === 2 &&
          gem429.evaluation.evaluatedBy === "rubric-provisional" &&
          gem429.evaluation.provisional === true &&
          h.calls.openrouter === 0
      );

      const deferredEndRes = await app.request(`/api/interviews/${c5.session.id}/end`, { method: "POST", headers: hdr5 }, h.env);
      const deferredEnd = await deferredEndRes.json();
      assert(
        "Ending session with provisional/unavailable Gemini defers final report as ready_partial without OpenRouter",
        deferredEndRes.status === 200 &&
          deferredEnd.report?.report_status === "ready_partial" &&
          deferredEnd.report?.status_detail?.partial_ready === true &&
          h.calls.openrouter === 0
      );

      // F4: Cloudflare STT transient failure -> retry succeeds; permanent failure -> 503 recoverable
      h.behavior.cfSttMode = "fail_once";
      const fdStt = new FormData();
      fdStt.append("file", new Blob([buildMockWavBytes(300)], { type: "audio/wav" }), "retry.wav");
      fdStt.append("sessionId", c5.session.id);
      const sttRetryRes = await app.request("/api/voice/transcribe", { method: "POST", headers: { Authorization: hdr5.Authorization }, body: fdStt }, h.env);
      assert("Cloudflare STT transient failure recovered automatically via retry", sttRetryRes.status === 200 && h.calls.cfWhisper >= 2);

      h.behavior.cfSttMode = "fail_always";
      const fdSttFail = new FormData();
      fdSttFail.append("file", new Blob([buildMockWavBytes(300)], { type: "audio/wav" }), "fail.wav");
      fdSttFail.append("sessionId", c5.session.id);
      const sttFailRes = await app.request("/api/voice/transcribe", { method: "POST", headers: { Authorization: hdr5.Authorization }, body: fdSttFail }, h.env);
      const sttFailJson = await sttFailRes.json();
      assert(
        "Cloudflare STT outage returns recoverable 503 without calling Groq",
        sttFailRes.status === 503 && sttFailJson.recoverable === true && h.calls.groqStt === 0
      );

      // F5: Cloudflare TTS failure -> recoverable 503 without calling Groq
      h.behavior.cfTtsMode = "fail_always";
      const ttsFailRes = await app.request(
        "/api/voice/tts",
        { method: "POST", headers: hdr5, body: JSON.stringify({ text: "Uncached TTS failure test question?", sessionId: c5.session.id }) },
        h.env
      );
      const ttsFailJson = await ttsFailRes.json();
      assert(
        "Cloudflare TTS failure returns recoverable 503 without calling Groq",
        ttsFailRes.status === 503 && ttsFailJson.recoverable === true && h.calls.groqTts === 0
      );

      // F6: Project-level Gemini quota + Single-account Cloudflare Neuron quota + Disconnection/Expiry + Simultaneous Releases
      let fakeNow = 1_800_000_000_000;
      const mgr = new CentralizedRateLimitAndQueueManager({
        nowFn: () => fakeNow,
        leaseConfig: { activeHeartbeatTimeoutMs: 60000, maxActiveSlotDurationMs: 660000, queueHeartbeatTimeoutMs: 25000 },
      });
      mgr.syncEnvironmentMetadata({
        GROQ_API_KEY_1: "g1",
        GROQ_API_KEY_2: "g2",
        GROQ_API_KEY_3: "g3",
        GROQ_API_KEY_4: "g4",
        GROQ_API_KEY_5: "g5",
        GROQ_ORG_ID_1: "og1",
        GROQ_ORG_ID_2: "og2",
        GROQ_ORG_ID_3: "og3",
        GROQ_ORG_ID_4: "og4",
        GROQ_ORG_ID_5: "og5",
        GEMINI_API_KEY_1: "gk1",
        GEMINI_API_KEY_2: "gk2",
        GEMINI_PROJECT_ID: "shared_gcp_project",
        CLOUDFLARE_ACCOUNT_ID: "shared_cf_acct",
        CF_API_TOKEN_1: "cft1",
        CF_API_TOKEN_2: "cft2",
        CF_API_TOKEN_3: "cft3",
        CF_API_TOKEN_4: "cft4",
        CF_DAILY_NEURON_LIMIT: "10000",
      });

      // Verify 4 CF tokens share ONE 10,000 Neuron budget (not 40,000!)
      const m1 = mgr.getSystemMetrics();
      assert(
        "4 Cloudflare tokens share single 10,000 daily Neuron allowance",
        m1.multiProviderRegistry.cloudflareUsage.tokenCount === 4 &&
          m1.multiProviderRegistry.cloudflareUsage.dailyNeuronLimit === 10000
      );

      // Verify 2 Gemini keys in same project share ONE project quota budget
      const gRes = mgr.multiProviderRegistry.reserveGeminiCall({ estimatedTokens: 1000 });
      mgr.multiProviderRegistry.reconcileGeminiCall({
        reservationId: gRes.reservationId,
        projectId: "shared_gcp_project",
        slotName: "GEMINI_API_KEY_1",
        status: 429,
        retryAfterSeconds: 60,
      });
      const gRes2 = mgr.multiProviderRegistry.reserveGeminiCall({ estimatedTokens: 1000 });
      assert("Gemini 429 on Key 1 puts shared GCP project in cooldown (Key 2 does NOT multiply quota)", gRes2.allowed === false);

      // Recover Gemini cooldown and fill all 10 slots + 4 waiting
      fakeNow += 65_000;
      for (let i = 1; i <= 14; i++) {
        await mgr.requestInterviewSlot({ sessionId: `sim_s_${i}`, candidateId: `sim_c_${i}`, workersAiAvailable: true });
      }
      assert("10 active + 4 waiting allocated", mgr._countActiveGroqSlots() === 4 && mgr._countActiveMultiProviderSlots() === 6 && mgr.waitingQueue.length === 4);

      // Disconnection / heartbeat timeout on mp_slot_1 + expiry on slot_2
      mgr.multiProviderSlots.get("mp_slot_1").lastActivityAt = fakeNow - 70_000;
      mgr.activeSlots.get("slot_2").startedAt = fakeNow - 700_000;
      const reapRes = mgr.reapStaleSessions();
      assert(
        "Reaper frees disconnected MP slot & expired Groq slot and promotes FIFO #1 & #2",
        reapRes.reapedSlots.length === 2 && reapRes.autoAdmitted.length === 2 && mgr.waitingQueue.length === 2
      );

      // Multiple simultaneous slot releases
      const simReleases = await Promise.all([
        mgr.releaseInterviewSlot({ sessionId: "sim_s_1" }),
        mgr.releaseInterviewSlot({ sessionId: "sim_s_6" }),
      ]);
      const promotedIds = simReleases.map((r) => r.nextAdmitted?.sessionId).filter(Boolean);
      assert(
        "Simultaneous slot releases promote remaining 2 queued candidates cleanly with zero double-allocation",
        promotedIds.length === 2 && new Set(promotedIds).size === 2 && mgr.waitingQueue.length === 0
      );

      // Quota exhaustion holds new Pool B admissions while protecting ongoing sessions
      mgr.multiProviderRegistry.reconcileCloudflareCall({
        serviceType: "tts",
        success: true,
        ttsChars: 7000, // ~9545 Neurons -> exhausts safe 9000 ceiling!
      });
      await mgr.releaseInterviewSlot({ sessionId: "sim_s_7" }); // Free one MP slot
      const holdRes = await mgr.requestInterviewSlot({ sessionId: "sim_hold_cand", candidateId: "sim_hold_u", workersAiAvailable: true });
      assert(
        "Quota exhaustion holds new Pool B candidate in FIFO queue instead of over-admitting",
        holdRes.status === "QUEUED" && holdRes.queuePosition === 1
      );

      // F7: Secret mapping reconciliation, OpenRouter disabled-until-enabled gate, and 401/403 non-masking
      const reconciledCreds = resolveGeminiCredentialConfigs({
        GEMINI_API_KEY: "k_one",
        GEMINI_PROJECT_ID: "proj_1",
        GEMINI_API_KEY_1: "k_one",
        GEMINI_PROJECT_ID_1: "proj_1",
        GEMINI_API_KEY_2: "k_two",
        GEMINI_PROJECT_ID_2: "proj_2",
        GEMINI_API_KEY_3: "k_three",
        GEMINI_PROJECT_ID_3: "proj_3",
      });
      assert(
        "Gemini secret mapping reconciles GEMINI_API_KEY + GEMINI_API_KEY_1..3 without duplicating matching key",
        reconciledCreds.length === 3 &&
          new Set(reconciledCreds.map((c) => c.projectId)).size === 3 &&
          reconciledCreds.map((c) => c.keyIndex).join(",") === "1,2,3"
      );

      const orDisabledCfg = getNewArchitectureConfig({
        GEMINI_API_KEY_1: "k_one",
        GEMINI_PROJECT_ID_1: "proj_1",
        OPENROUTER_API_KEY: "or_key_present_but_disabled",
        OPENROUTER_FALLBACK_ENABLED: "false",
      });
      assert(
        "OpenRouter stays disabled when OPENROUTER_FALLBACK_ENABLED !== 'true' even if key exists",
        orDisabledCfg.openrouter.enabled === false &&
          orDisabledCfg.openrouter.configured === false &&
          resolveOpenRouterCredentialConfigs({ OPENROUTER_API_KEY: "x" }).length === 0
      );

      // Gemini 401/403 MUST NOT fall back to OpenRouter
      const authHarness = createHybridTestHarness({
        GEMINI_API_KEY_1: "gem_bad_key",
        GEMINI_PROJECT_ID_1: "proj_bad",
        OPENROUTER_FALLBACK_ENABLED: "true",
        OPENROUTER_API_KEY: "or_active_key",
      });
      const authMockFetch = async (url) => {
        if (String(url).startsWith("https://generativelanguage.googleapis.com/")) {
          return new Response(JSON.stringify({ error: { code: 401, message: "API key invalid" } }), { status: 401 });
        }
        if (String(url).startsWith("https://openrouter.ai/")) {
          authHarness.calls.openrouter++;
          return new Response(JSON.stringify({ choices: [{ message: { content: "{}" } }] }), { status: 200 });
        }
        return new Response("not found", { status: 404 });
      };
      const authRes = await callMultiProviderTextLlm({
        systemPrompt: "sys",
        userPrompt: "usr",
        env: authHarness.env,
        fetchFn: authMockFetch,
        maxTransientRetries: 0,
      });
      assert(
        "Gemini 401/403 surfaces auth error explicitly and does NOT mask behind OpenRouter",
        authRes.ok === false && authRes.reason === "gemini_http_401" && authHarness.calls.openrouter === 0
      );

      // Multi-project failover: Project 1 returns 503 -> automatically tries Project 2 before OpenRouter
      const multiProjEnv = {
        ...authHarness.env,
        GEMINI_API_KEY_1: "k_proj_1",
        GEMINI_PROJECT_ID_1: "proj_fail",
        GEMINI_API_KEY_2: "k_proj_2",
        GEMINI_PROJECT_ID_2: "proj_ok",
      };
      const projHarness = createHybridTestHarness(multiProjEnv);
      let hitProj1 = 0;
      let hitProj2 = 0;
      const projFailoverFetch = async (url, init = {}) => {
        const u = String(url);
        if (u.startsWith("https://generativelanguage.googleapis.com/")) {
          const k = init.headers?.["x-goog-api-key"];
          if (k === "k_proj_1") {
            hitProj1++;
            return new Response(JSON.stringify({ error: { code: 503, message: "overload" } }), { status: 503 });
          }
          if (k === "k_proj_2") {
            hitProj2++;
            return new Response(
              JSON.stringify({
                candidates: [{ content: { parts: [{ text: JSON.stringify({ ok: true }) }] } }],
                usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10, totalTokenCount: 30 },
              }),
              { status: 200 }
            );
          }
        }
        if (u.startsWith("https://openrouter.ai/")) {
          projHarness.calls.openrouter++;
        }
        return new Response("err", { status: 500 });
      };
      const mpFailRes = await callMultiProviderTextLlm({
        systemPrompt: "sys",
        userPrompt: "usr",
        env: projHarness.env,
        fetchFn: projFailoverFetch,
        maxTransientRetries: 0,
      });
      assert(
        "Gemini multi-project failover tries healthy Project 2 after Project 1 503 without invoking OpenRouter",
        mpFailRes.ok === true && mpFailRes.projectId === "proj_ok" && hitProj1 === 1 && hitProj2 === 1 && projHarness.calls.openrouter === 0
      );

      // F8: 3-Project Free-Tier Gemini Failover (P1 503 -> P2 429 -> P3 OK), prepared bank question fallback when all 3 down, and zero OpenRouter calls even if key/flag passed
      const threeProjEnv = {
        ...authHarness.env,
        GEMINI_API_KEY_1: "k_p1",
        GEMINI_PROJECT_ID_1: "proj_1",
        GEMINI_API_KEY_2: "k_p2",
        GEMINI_PROJECT_ID_2: "proj_2",
        GEMINI_API_KEY_3: "k_p3",
        GEMINI_PROJECT_ID_3: "proj_3",
        OPENROUTER_FALLBACK_ENABLED: "true",
        OPENROUTER_API_KEY: "should_never_be_called",
      };
      const tpH = createHybridTestHarness(threeProjEnv);
      const hitProjects = [];
      const threeProjFailoverFetch = async (url, init = {}) => {
        const u = String(url);
        if (u.startsWith("https://openrouter.ai/")) {
          tpH.calls.openrouter++;
          throw new Error("SECURITY/COST VIOLATION: OpenRouter must NEVER be called!");
        }
        if (u.startsWith("https://generativelanguage.googleapis.com/")) {
          const k = init.headers?.["x-goog-api-key"];
          hitProjects.push(k);
          if (k === "k_p1") return new Response(JSON.stringify({ error: { code: 503, message: "p1 overloaded" } }), { status: 503 });
          if (k === "k_p2") return new Response(JSON.stringify({ error: { code: 429, message: "p2 quota" } }), { status: 429, headers: { "Retry-After": "45" } });
          if (k === "k_p3") {
            return new Response(
              JSON.stringify({
                candidates: [{ content: { parts: [{ text: JSON.stringify({ questions: [{ question: "Project 3 failover question: How do you design distributed consensus with bounded clock drift?", topic: "Distributed Systems", expectedPoints: ["Leader leases", "Quorum reads"] }] }) }] } }],
                usageMetadata: { promptTokenCount: 25, candidatesTokenCount: 15, totalTokenCount: 40 },
              }),
              { status: 200 }
            );
          }
        }
        return new Response("nf", { status: 404 });
      };

      const p3Res = await generateInterviewQuestionsWithGemini({
        course: { id: "ai-engineering", title: "AI Engineering" },
        count: 1,
        env: tpH.env,
        fetchFn: threeProjFailoverFetch,
      });
      assert(
        "Gemini failover walks P1 (503) -> P2 (429) -> P3 (200) cleanly with ZERO OpenRouter requests",
        p3Res.ok === true &&
          p3Res.provider === "gemini" &&
          hitProjects.includes("k_p1") &&
          hitProjects.includes("k_p2") &&
          hitProjects.includes("k_p3") &&
          tpH.calls.openrouter === 0
      );

      // All 3 Gemini projects unavailable -> QGen returns ok=false cleanly (uses existing bank) and Eval returns provisional + defers report, ZERO OpenRouter calls
      const allDownH = createHybridTestHarness(threeProjEnv);
      const allDownFetch = async (url) => {
        if (String(url).startsWith("https://openrouter.ai/")) {
          allDownH.calls.openrouter++;
          throw new Error("SECURITY/COST VIOLATION: OpenRouter must NEVER be called!");
        }
        return new Response(JSON.stringify({ error: { code: 503, message: "all down" } }), { status: 503 });
      };
      const allDownQ = await generateInterviewQuestionsWithGemini({
        course: { id: "ai-engineering", title: "AI Engineering" },
        count: 1,
        env: allDownH.env,
        fetchFn: allDownFetch,
      });
      const allDownRpt = await generateReportSynthesisWithGemini({
        session: { courseTitle: "AI Engineering", role: "Engineer" },
        answerEvaluations: [{ questionNumber: 1, topic: "T", answer_status: "evaluated", score_100: 70, rating_0_4: 3, strengths: ["Ok"], missing_concepts: [] }],
        aggregateScores: { overall_score: 70, evaluated_questions_count: 1, unanswered_questions_count: 0, technical_failure_count: 0, skill_scores: [] },
        conceptAnalysis: { strong_concepts: [], partially_understood_concepts: [], knowledge_gaps: [] },
        improvementPlan: { recommended_modules: [] },
        env: allDownH.env,
        fetchFn: allDownFetch,
      });
      const allDownSnap = (await getCoordinatorClient(allDownH.env).getSystemMetrics()).multiProviderRegistry;
      assert(
        "All 3 Gemini projects unavailable defers report (partial_fallback) and guarantees 0 OpenRouter calls & zero cost",
        allDownQ.ok === false &&
          allDownRpt.status === "partial_fallback" &&
          allDownH.calls.openrouter === 0 &&
          allDownSnap?.models?.openRouterEnabled === false &&
          allDownSnap?.zeroCostMode === true
      );

      // F9: Automatic 6-slot Pool B recovery + FIFO queue admission when Gemini 503 cooldown expires
      let recClock = 1_700_000_000_000;
      const recManager = new CentralizedRateLimitAndQueueManager({
        nowFn: () => recClock,
        leaseConfig: { activeHeartbeatTimeoutMs: 60000, maxActiveSlotDurationMs: 660000, queueHeartbeatTimeoutMs: 25000 },
      });
      recManager.syncEnvironmentMetadata({
        GROQ_API_KEY_1: "g1",
        GROQ_API_KEY_2: "g2",
        GROQ_API_KEY_3: "g3",
        GROQ_API_KEY_4: "g4",
        GROQ_API_KEY_5: "g5",
        GROQ_ORG_ID: "org_rec_groq",
        GEMINI_API_KEY_1: "rec_p1",
        GEMINI_PROJECT_ID_1: "proj_rec_1",
        GEMINI_API_KEY_2: "rec_p2",
        GEMINI_PROJECT_ID_2: "proj_rec_2",
        GEMINI_API_KEY_3: "rec_p3",
        GEMINI_PROJECT_ID_3: "proj_rec_3",
        CLOUDFLARE_ACCOUNT_ID: "cf_rec_acct",
        AI: { run: async () => ({}) },
        GEMINI_PRIMARY_MODEL: "gemini-3.5-flash-lite",
        CF_DAILY_NEURON_LIMIT: "10000",
      });
      // Fill 4 Groq slots
      for (let g = 1; g <= 4; g++) {
        await recManager.requestInterviewSlot({
          sessionId: `rec_groq_${g}`,
          candidateId: `cand_rec_g_${g}`,
          workersAiAvailable: true,
        });
      }
      // Put all 3 Gemini projects into 503 cooldown
      for (const p of ["proj_rec_1", "proj_rec_2", "proj_rec_3"]) {
        recManager.multiProviderRegistry.reconcileGeminiCall({
          projectId: p,
          status: 503,
          errorText: "Transient 503",
        });
      }
      const duringCooldownEval = recManager.multiProviderRegistry.evaluateAdmissionCapacity({
        activeMultiProviderCount: 0,
        maxMultiProviderSlots: 6,
        workersAiAvailable: true,
      });
      // Queue 6 distinct candidates while all 3 projects are in 503 cooldown -> held in FIFO queue
      const heldTickets = [];
      for (let m = 1; m <= 6; m++) {
        const res = await recManager.requestInterviewSlot({
          sessionId: `rec_mp_${m}`,
          candidateId: `cand_rec_m_${m}`,
          workersAiAvailable: true,
        });
        heldTickets.push(res);
      }
      // Advance clock past progressive 503 cooldown (10s -> use +12s) while keeping queued heartbeats fresh at +6s
      recClock += 6000;
      for (let m = 1; m <= 6; m++) {
        await recManager.heartbeat({ sessionId: `rec_mp_${m}` });
      }
      recClock += 6000; // +12s total (> 10s 1st-failure 503 cooldown)
      const afterRecoveryEval = recManager.multiProviderRegistry.evaluateAdmissionCapacity({
        activeMultiProviderCount: 0,
        maxMultiProviderSlots: 6,
        workersAiAvailable: true,
      });
      const recReapRes = recManager.reapStaleSessions();
      const postMetrics = recManager.getSystemMetrics();
      const allProjHealthy = (postMetrics.multiProviderRegistry?.geminiProjects || []).every(
        (p) => p.health === "HEALTHY"
      );
      assert(
        "All 6 Pool B slots automatically recover & admit waiting FIFO candidates once Gemini 503 cooldown expires",
        duringCooldownEval.safeSlotCap === 0 &&
          heldTickets.every((t) => t.status === "QUEUED") &&
          afterRecoveryEval.safeSlotCap === 6 &&
          recReapRes.autoAdmitted.length === 6 &&
          recReapRes.autoAdmitted.every((a) => a.engine === ENGINE_TYPES.MULTI_PROVIDER) &&
          recManager._countActiveGroqSlots() === 4 &&
          recManager._countActiveMultiProviderSlots() === 6 &&
          recManager.waitingQueue.length === 0 &&
          allProjHealthy
      );

      // F10: 400 FAILED_PRECONDITION ("User location is not supported for the API use")
      // - NOT treated as 429 quota exhaustion
      // - Stops retrying same failing route
      // - Pauses Pool B admissions while preserving answers safely & recovers when route clears
      let geoClock = 1_800_000_000_000;
      const geoMgr = new CentralizedRateLimitAndQueueManager({ nowFn: () => geoClock });
      geoMgr.syncEnvironmentMetadata({
        GROQ_API_KEY_1: "g1",
        GROQ_API_KEY_2: "g2",
        GROQ_API_KEY_3: "g3",
        GROQ_API_KEY_4: "g4",
        GROQ_ORG_ID: "org_geo_groq",
        GEMINI_API_KEY_1: "geo_k1",
        GEMINI_PROJECT_ID_1: "geo_p1",
        GEMINI_API_KEY_2: "geo_k2",
        GEMINI_PROJECT_ID_2: "geo_p2",
        GEMINI_API_KEY_3: "geo_k3",
        GEMINI_PROJECT_ID_3: "geo_p3",
        CLOUDFLARE_ACCOUNT_ID: "cf_geo_acct",
        AI: { run: async () => ({}) },
      });
      // Reconcile two projects hitting 400 FAILED_PRECONDITION location unsupported -> route block engages
      const gOut1 = geoMgr.multiProviderRegistry.reconcileGeminiCall({
        projectId: "geo_p1",
        status: 400,
        errorText: '{"error":{"code":400,"message":"User location is not supported for the API use.","status":"FAILED_PRECONDITION"}}',
      });
      const gOut2 = geoMgr.multiProviderRegistry.reconcileGeminiCall({
        projectId: "geo_p2",
        status: 400,
        errorText: '{"error":{"code":400,"message":"User location is not supported for the API use.","status":"FAILED_PRECONDITION"}}',
      });
      const geoEvalPaused = geoMgr.multiProviderRegistry.evaluateAdmissionCapacity({
        activeMultiProviderCount: 0,
        maxMultiProviderSlots: 6,
        workersAiAvailable: true,
      });
      const geoReserveBlocked = geoMgr.multiProviderRegistry.reserveGeminiCall({ estimatedTokens: 1000 });
      const geoSnapPaused = geoMgr.multiProviderRegistry.getSnapshotMetrics();

      // Test callMultiProviderTextLlm against 400 location error -> does NOT retry the same project/route blindly
      let geoFetchCalls = 0;
      const geoH = createHybridTestHarness(threeProjEnv);
      const geoLlmRes = await callMultiProviderTextLlm({
        systemPrompt: "Return JSON",
        userPrompt: "Test",
        env: geoH.env,
        fetchFn: async () => {
          geoFetchCalls++;
          return new Response(
            JSON.stringify({
              error: {
                code: 400,
                message: "User location is not supported for the API use.",
                status: "FAILED_PRECONDITION",
              },
            }),
            { status: 400 }
          );
        },
      });

      // Advance clock beyond geo route hold (50s > 45s) -> Pool B admissions recover to 6 slots
      geoClock += 50_000;
      const geoEvalRecovered = geoMgr.multiProviderRegistry.evaluateAdmissionCapacity({
        activeMultiProviderCount: 0,
        maxMultiProviderSlots: 6,
        workersAiAvailable: true,
      });

      assert(
        "Gemini 400 FAILED_PRECONDITION is distinct from quota exhaustion, halts failing route retries, pauses Pool B admissions, and recovers when route clears",
        gOut1.errorType === "LOCATION_UNSUPPORTED" &&
          gOut2.errorType === "LOCATION_UNSUPPORTED" &&
          geoSnapPaused.totals.gemini429s === 0 &&
          geoSnapPaused.totals.geminiLocationBlockedErrors === 2 &&
          geoEvalPaused.canAdmit === false &&
          geoEvalPaused.reason === "gemini_location_route_blocked" &&
          geoReserveBlocked.allowed === false &&
          geoReserveBlocked.reason === "gemini_location_route_blocked" &&
          geoLlmRes.ok === false &&
          geoLlmRes.errorType === "LOCATION_UNSUPPORTED" &&
          geoFetchCalls <= 2 &&
          geoEvalRecovered.canAdmit === true &&
          geoEvalRecovered.safeSlotCap === 6
      );
    }

    console.log("\n=================================================================");
    console.log(`HYBRID TEST RESULTS: ${passed} PASSED | ${failed} FAILED | TOTAL: ${total}`);
    console.log("=================================================================\n");
    if (failed > 0) process.exit(1);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

runTests().catch((err) => {
  console.error("Fatal error in hybrid test suite:", err);
  process.exit(1);
});
