/**
 * CodeExecutionProvider abstraction for PrepSpaces DSA Arena.
 *
 * Allows swapping execution backends (self-hosted Judge0 CE, future isolated
 * runner, or test mock) without rewriting online judge logic.
 *
 * SECURITY: Production and staging environments NEVER execute student code
 * inside the Cloudflare Worker and NEVER fall back to an anonymous public API
 * or mock provider.
 */

import { VERDICTS } from "./dsaConstants.js";
import { createJudge0Provider } from "./providers/judge0Provider.js";
import { createIsolateRunnerProvider } from "./providers/isolateRunnerProvider.js";
import { createMockExecutionProvider } from "./providers/mockExecutionProvider.js";

function isDeployedEnv(env) {
  const e = String(env?.ENVIRONMENT || "").toLowerCase();
  return e === "production" || e === "staging";
}

function createUnconfiguredProvider() {
  return {
    name: "unconfigured",
    isConfigured: false,
    async checkHealth() {
      return {
        ok: false,
        provider: "unconfigured",
        message: "No isolated code execution provider is configured. Set JUDGE0_BASE_URL (and JUDGE0_AUTH_TOKEN if required).",
      };
    },
    async listLanguages() {
      return [];
    },
    async execute() {
      return {
        ok: false,
        verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
        providerName: "unconfigured",
        providerJobId: null,
        stdout: "",
        stderr: "",
        compileOutput: "",
        runtimeMs: null,
        memoryKb: null,
        errorMessage: "Code execution service is not configured yet. No submission was marked wrong.",
      };
    },
  };
}

let customTestProviderOverride = null;

/**
 * Test-only hook to inject a deterministic provider in unit/integration tests.
 */
export function setCodeExecutionProviderForTests(provider = null) {
  customTestProviderOverride = provider;
}

/**
 * Resolves the active CodeExecutionProvider for the given Worker env.
 */
export function resolveCodeExecutionProvider(env = null) {
  if (customTestProviderOverride) {
    return customTestProviderOverride;
  }

  const isolateUrl = String(env?.ISOLATE_RUNNER_URL || "").trim();
  const isolateToken = String(env?.ISOLATE_RUNNER_TOKEN || "").trim();
  if (isolateUrl && isolateToken) {
    return createIsolateRunnerProvider(env);
  }

  const judge0Url = String(env?.JUDGE0_BASE_URL || "").trim();
  if (judge0Url) {
    return createJudge0Provider(env);
  }

  const mode = String(env?.DSA_EXECUTION_PROVIDER || "").toLowerCase();
  if (mode === "mock" && !isDeployedEnv(env)) {
    return createMockExecutionProvider(env);
  }

  if (mode === "mock" && isDeployedEnv(env)) {
    console.error("[CodeExecutionProvider] Refusing mock provider in deployed environment.");
  }

  return createUnconfiguredProvider();
}
