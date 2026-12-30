/**
 * Judge0 Community Edition REST API adapter.
 * Docs: https://ce.judge0.com/docs
 *
 * Key guarantees:
 * - Resolves provider language IDs dynamically via GET /languages (with optional env overrides).
 * - Never assumes hardcoded language IDs match every Judge0 deployment.
 * - Sends strict CPU, wall-time, memory, and process limits from server config.
 * - Normalizes Judge0 status codes cleanly; network/5xx/timeout errors map to
 *   `internal_execution_error`, NEVER `wrong_answer`.
 */

import { VERDICTS, DSA_LIMITS } from "../dsaConstants.js";

const DEFAULT_TIMEOUT_MS = 15_000;
const LANG_CACHE_TTL_MS = 10 * 60 * 1000;

let languageCache = { baseUrl: "", map: null, expiresAt: 0 };

const LANGUAGE_MATCHERS = {
  javascript: [/node\.js/i, /javascript/i],
  python: [/python\s*3/i, /^python/i],
  java: [/\bjava\b.*openjdk/i, /\bjava\b/i],
  cpp: [/c\+\+\s*\(gcc/i, /g\+\+/i, /\bc\+\+\b/i],
};

function encodeBase64Utf8(str = "") {
  const bytes = new TextEncoder().encode(String(str ?? ""));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodeBase64Utf8(b64 = "") {
  if (!b64 || typeof b64 !== "string") return "";
  try {
    const clean = b64.replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return b64;
  }
}

export function normalizeJudge0StatusId(statusId, stderr = "", compileOutput = "") {
  const id = Number(statusId);
  if (id === 1) return VERDICTS.QUEUED;
  if (id === 2) return VERDICTS.PROCESSING;
  if (id === 3) return VERDICTS.ACCEPTED;
  if (id === 4) return VERDICTS.WRONG_ANSWER;
  if (id === 5) return VERDICTS.TIME_LIMIT_EXCEEDED;
  if (id === 6) return VERDICTS.COMPILATION_ERROR;
  // 7..12 are Runtime Errors (SIGSEGV, SIGXFSZ, SIGFPE, SIGABRT, NZEC, Other)
  if (id >= 7 && id <= 12) {
    const combined = `${stderr}\n${compileOutput}`.toLowerCase();
    if (combined.includes("out of memory") || combined.includes("memoryerror") || combined.includes("bad_alloc") || combined.includes("heap")) {
      return VERDICTS.MEMORY_LIMIT_EXCEEDED;
    }
    return VERDICTS.RUNTIME_ERROR;
  }
  // 13 = Internal Error, 14 = Exec Format Error, unknown = infrastructure error
  return VERDICTS.INTERNAL_EXECUTION_ERROR;
}

async function fetchWithTimeout(url, options, timeoutMs = DEFAULT_TIMEOUT_MS, fetchFn = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function createJudge0Provider(env = {}, options = {}) {
  const baseUrl = String(env?.JUDGE0_BASE_URL || "").trim().replace(/\/+$/, "");
  const authToken = String(env?.JUDGE0_AUTH_TOKEN || "").trim();
  const authHeaderName = String(env?.JUDGE0_AUTH_HEADER || "X-Auth-Token").trim();
  const authUser = String(env?.JUDGE0_AUTH_USER || "").trim();
  const fetchFn = typeof options.fetchFn === "function" ? options.fetchFn : fetch;
  const timeoutMs = Math.min(30_000, Math.max(2000, Number(env?.JUDGE0_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS));

  const buildHeaders = (extra = {}) => {
    const headers = { "Content-Type": "application/json", ...extra };
    if (authToken) headers[authHeaderName] = authToken;
    if (authUser) headers["X-Auth-User"] = authUser;
    return headers;
  };

  async function listLanguages() {
    const res = await fetchWithTimeout(`${baseUrl}/languages`, { method: "GET", headers: buildHeaders() }, timeoutMs, fetchFn);
    if (!res.ok) {
      throw new Error(`Judge0 /languages returned HTTP ${res.status}`);
    }
    const list = await res.json();
    return Array.isArray(list) ? list : [];
  }

  async function resolveLanguageId(language) {
    const norm = String(language || "").toLowerCase();
    // 1. Explicit env override takes precedence
    const envKey = `JUDGE0_LANG_ID_${norm.toUpperCase()}`;
    const envOverride = Number(env?.[envKey]);
    if (Number.isInteger(envOverride) && envOverride > 0) {
      return envOverride;
    }

    // 2. Cached dynamic discovery from GET /languages
    const now = Date.now();
    if (languageCache.baseUrl === baseUrl && languageCache.map && languageCache.expiresAt > now) {
      return languageCache.map[norm] || null;
    }

    const langs = await listLanguages();
    const discovered = {};
    for (const [key, patterns] of Object.entries(LANGUAGE_MATCHERS)) {
      let best = null;
      for (const pat of patterns) {
        const matches = langs.filter((l) => l && typeof l.name === "string" && pat.test(l.name));
        if (matches.length > 0) {
          // Prefer highest ID (typically newest installed version on Judge0 CE)
          best = matches.sort((a, b) => Number(b.id) - Number(a.id))[0];
          break;
        }
      }
      if (best?.id) discovered[key] = Number(best.id);
    }

    languageCache = { baseUrl, map: discovered, expiresAt: now + LANG_CACHE_TTL_MS };
    return discovered[norm] || null;
  }

  async function checkHealth() {
    if (!baseUrl) {
      return { ok: false, provider: "judge0", message: "JUDGE0_BASE_URL is empty." };
    }
    try {
      const res = await fetchWithTimeout(`${baseUrl}/about`, { method: "GET", headers: buildHeaders() }, 5000, fetchFn);
      if (!res.ok) {
        return { ok: false, provider: "judge0", status: res.status, message: `Judge0 /about returned HTTP ${res.status}` };
      }
      const about = await res.json().catch(() => ({}));
      return { ok: true, provider: "judge0", version: about?.version || "unknown" };
    } catch (err) {
      return { ok: false, provider: "judge0", message: err?.message || "Judge0 health check failed." };
    }
  }

  async function execute({ language, sourceCode, stdin = "", expectedOutput = null, timeLimitMs = 2000, memoryLimitKb = 262144 }) {
    try {
      const langId = await resolveLanguageId(language);
      if (!langId) {
        return {
          ok: false,
          verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
          providerName: "judge0",
          providerJobId: null,
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: null,
          memoryKb: null,
          errorMessage: `Language '${language}' is not available on the configured Judge0 server.`,
        };
      }

      const clampedTimeSec = Math.min(DSA_LIMITS.MAX_TIME_LIMIT_MS / 1000, Math.max(0.2, Number(timeLimitMs || 2000) / 1000));
      const clampedMemKb = Math.min(DSA_LIMITS.MAX_MEMORY_LIMIT_KB, Math.max(16384, Number(memoryLimitKb || 262144)));

      // Server-controlled execution limits ONLY (units verified against Judge0 CE v1.13.1 docs: KB for memory/stack/file size).
      // Client/browser payloads can never override any of these fields.
      const payload = {
        language_id: langId,
        source_code: encodeBase64Utf8(sourceCode),
        stdin: encodeBase64Utf8(stdin),
        cpu_time_limit: clampedTimeSec,
        wall_time_limit: Math.min(15, clampedTimeSec * 2 + 1),
        memory_limit: clampedMemKb,
        stack_limit: DSA_LIMITS.DEFAULT_STACK_LIMIT_KB,
        max_file_size: DSA_LIMITS.DEFAULT_MAX_FILE_SIZE_KB,
        max_processes_and_or_threads: DSA_LIMITS.MAX_PROCESSES_AND_OR_THREADS,
        enable_network: false,
      };
      if (expectedOutput !== null && expectedOutput !== undefined) {
        payload.expected_output = encodeBase64Utf8(expectedOutput);
      }

      const submitRes = await fetchWithTimeout(
        `${baseUrl}/submissions?base64_encoded=true&wait=true`,
        {
          method: "POST",
          headers: buildHeaders(),
          body: JSON.stringify(payload),
        },
        timeoutMs,
        fetchFn
      );

      if (!submitRes.ok) {
        return {
          ok: false,
          verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
          providerName: "judge0",
          providerJobId: null,
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: null,
          memoryKb: null,
          errorMessage: `Execution server returned HTTP ${submitRes.status}.`,
        };
      }

      const data = await submitRes.json();
      const stdout = decodeBase64Utf8(data?.stdout || "");
      const stderr = decodeBase64Utf8(data?.stderr || "");
      const compileOutput = decodeBase64Utf8(data?.compile_output || "");
      const message = decodeBase64Utf8(data?.message || "");
      const statusId = Number(data?.status?.id || 13);
      const verdict = normalizeJudge0StatusId(statusId, `${stderr}\n${message}`, compileOutput);
      const runtimeMs = data?.time !== null && data?.time !== undefined ? Math.round(Number(data.time) * 1000) : null;
      const memoryKb = data?.memory !== null && data?.memory !== undefined ? Math.round(Number(data.memory)) : null;

      return {
        ok: verdict !== VERDICTS.INTERNAL_EXECUTION_ERROR,
        verdict,
        providerName: "judge0",
        providerJobId: data?.token || null,
        stdout,
        stderr: stderr || message,
        compileOutput,
        runtimeMs: Number.isFinite(runtimeMs) ? runtimeMs : null,
        memoryKb: Number.isFinite(memoryKb) ? memoryKb : null,
        errorMessage:
          verdict === VERDICTS.INTERNAL_EXECUTION_ERROR
            ? (message || stderr || "Execution engine internal error.")
            : null,
      };
    } catch (err) {
      const isAbort = err?.name === "AbortError";
      return {
        ok: false,
        verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
        providerName: "judge0",
        providerJobId: null,
        stdout: "",
        stderr: "",
        compileOutput: "",
        runtimeMs: null,
        memoryKb: null,
        errorMessage: isAbort ? "Execution provider timed out." : (err?.message || "Execution provider request failed."),
      };
    }
  }

  async function getConfigInfo() {
    if (!baseUrl) {
      return { ok: false, provider: "judge0", message: "JUDGE0_BASE_URL is empty." };
    }
    try {
      const res = await fetchWithTimeout(`${baseUrl}/config_info`, { method: "GET", headers: buildHeaders() }, 5000, fetchFn);
      if (!res.ok) {
        return { ok: false, provider: "judge0", status: res.status, message: `Judge0 /config_info returned HTTP ${res.status}` };
      }
      const config = await res.json();
      return { ok: true, provider: "judge0", config };
    } catch (err) {
      return { ok: false, provider: "judge0", message: err?.message || "Judge0 /config_info failed." };
    }
  }

  return {
    name: "judge0",
    isConfigured: Boolean(baseUrl),
    checkHealth,
    getConfigInfo,
    listLanguages,
    resolveLanguageId,
    execute,
  };
}
