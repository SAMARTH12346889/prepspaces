/**
 * PrepSpaces DSA Arena — Native ARM64 Isolate 2.x Runner Provider Adapter.
 * Implements `CodeExecutionProvider` matching `judge0Provider.js`.
 *
 * Security:
 * - Authenticates every request with `X-Runner-Token`.
 * - Sends strictly server-controlled CPU, wall-time, memory, stack, file-size, and process limits.
 * - Maps timeouts, HTTP errors, and network errors to `internal_execution_error` (NEVER `wrong_answer`).
 */
import { VERDICTS, DSA_LIMITS } from "../dsaConstants.js";

const DEFAULT_TIMEOUT_MS = 20_000;
const VALID_VERDICTS = new Set(Object.values(VERDICTS));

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

async function fetchWithTimeout(url, options, timeoutMs, fetchFn) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function createIsolateRunnerProvider(env = {}, options = {}) {
  const baseUrl = String(env?.ISOLATE_RUNNER_URL || "").trim().replace(/\/+$/, "");
  const authToken = String(env?.ISOLATE_RUNNER_TOKEN || "").trim();
  const cfAccessClientId = String(env?.ISOLATE_CF_ACCESS_CLIENT_ID || "").trim();
  const cfAccessClientSecret = String(env?.ISOLATE_CF_ACCESS_CLIENT_SECRET || "").trim();
  const envName = String(env?.ENVIRONMENT || "").toLowerCase();
  const isDeployed = envName === "production" || envName === "staging";
  const fetchFn = typeof options.fetchFn === "function" ? options.fetchFn : fetch;
  const timeoutMs = Math.min(35_000, Math.max(3000, Number(env?.ISOLATE_RUNNER_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS));

  const isInsecureRemote = Boolean(baseUrl && isDeployed && !baseUrl.startsWith("https://"));

  const buildHeaders = () => ({
    "Content-Type": "application/json",
    ...(authToken ? { "X-Runner-Token": authToken } : {}),
    ...(cfAccessClientId && cfAccessClientSecret
      ? { "CF-Access-Client-Id": cfAccessClientId, "CF-Access-Client-Secret": cfAccessClientSecret }
      : {}),
  });

  return {
    name: "isolate_runner",
    isConfigured: Boolean(baseUrl && authToken && !isInsecureRemote),

    async checkHealth() {
      if (isInsecureRemote) {
        return { ok: false, provider: "isolate_runner", message: "ISOLATE_RUNNER_URL must use HTTPS in deployed environments." };
      }
      if (!baseUrl || !authToken) {
        return { ok: false, provider: "isolate_runner", message: "ISOLATE_RUNNER_URL or ISOLATE_RUNNER_TOKEN is missing." };
      }
      try {
        const res = await fetchWithTimeout(`${baseUrl}/health`, { method: "GET", headers: buildHeaders() }, timeoutMs, fetchFn);
        if (!res.ok) return { ok: false, provider: "isolate_runner", message: `Runner health returned HTTP ${res.status}` };
        const data = await res.json().catch(() => ({}));
        return { ok: Boolean(data?.ok), provider: "isolate_runner", ...data };
      } catch (err) {
        return { ok: false, provider: "isolate_runner", message: err?.message || "Runner health check failed." };
      }
    },

    async listLanguages() {
      const h = await this.checkHealth();
      if (!h.ok || !h.languages) return [];
      return Object.entries(h.languages).map(([id, version]) => ({ id, version }));
    },

    async execute({ language, sourceCode, stdin = "", timeLimitMs = DSA_LIMITS.DEFAULT_TIME_LIMIT_MS, memoryLimitKb = DSA_LIMITS.DEFAULT_MEMORY_LIMIT_KB }) {
      if (isInsecureRemote) {
        return {
          ok: false,
          verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
          providerName: "isolate_runner",
          providerJobId: null,
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: null,
          memoryKb: null,
          errorMessage: "Isolate ARM64 runner URL must use HTTPS in deployed environments.",
        };
      }
      if (!baseUrl || !authToken) {
        return {
          ok: false,
          verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
          providerName: "isolate_runner",
          providerJobId: null,
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: null,
          memoryKb: null,
          errorMessage: "Isolate ARM64 runner credentials are not configured.",
        };
      }

      const cpuTimeLimitSec = Math.min(DSA_LIMITS.MAX_TIME_LIMIT_MS / 1000, Math.max(0.5, Number(timeLimitMs) / 1000));
      const payload = {
        language: String(language || "").toLowerCase(),
        sourceCodeBase64: encodeBase64Utf8(sourceCode),
        stdinBase64: encodeBase64Utf8(stdin),
        cpuTimeLimitSec,
        wallTimeLimitSec: Math.min(15, Math.max(2, cpuTimeLimitSec + 3)),
        memoryLimitKb: Math.min(DSA_LIMITS.MAX_MEMORY_LIMIT_KB, Math.max(16384, Number(memoryLimitKb) || DSA_LIMITS.DEFAULT_MEMORY_LIMIT_KB)),
        stackLimitKb: DSA_LIMITS.DEFAULT_STACK_LIMIT_KB,
        maxFileSizeKb: DSA_LIMITS.DEFAULT_MAX_FILE_SIZE_KB,
        maxProcesses: DSA_LIMITS.MAX_PROCESSES_AND_OR_THREADS,
      };

      try {
        const res = await fetchWithTimeout(
          `${baseUrl}/execute`,
          { method: "POST", headers: buildHeaders(), body: JSON.stringify(payload) },
          timeoutMs,
          fetchFn
        );
        if (!res.ok) {
          return {
            ok: false,
            verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
            providerName: "isolate_runner",
            providerJobId: null,
            stdout: "",
            stderr: "",
            compileOutput: "",
            runtimeMs: null,
            memoryKb: null,
            errorMessage: `Execution runner returned HTTP ${res.status}.`,
          };
        }
        const data = await res.json().catch(() => null);
        if (!data || !VALID_VERDICTS.has(data.verdict)) {
          return {
            ok: false,
            verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
            providerName: "isolate_runner",
            providerJobId: null,
            stdout: "",
            stderr: "",
            compileOutput: "",
            runtimeMs: null,
            memoryKb: null,
            errorMessage: "Execution runner returned malformed payload.",
          };
        }
        return {
          ok: true,
          verdict: data.verdict,
          providerName: "isolate_runner",
          providerJobId: data.providerJobId || null,
          stdout: decodeBase64Utf8(data.stdoutBase64 || ""),
          stderr: decodeBase64Utf8(data.stderrBase64 || ""),
          compileOutput: decodeBase64Utf8(data.compileOutputBase64 || ""),
          runtimeMs: typeof data.runtimeMs === "number" ? data.runtimeMs : null,
          memoryKb: typeof data.memoryKb === "number" ? data.memoryKb : null,
          errorMessage: data.errorMessage || null,
        };
      } catch (err) {
        const msg = err?.name === "AbortError" ? "Execution runner request timed out." : err?.message || "Execution runner network failure.";
        return {
          ok: false,
          verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
          providerName: "isolate_runner",
          providerJobId: null,
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: null,
          memoryKb: null,
          errorMessage: msg,
        };
      }
    },
  };
}
