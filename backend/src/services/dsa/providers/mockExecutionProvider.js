/**
 * Deterministic mock execution provider for LOCAL DEVELOPMENT & TESTING ONLY.
 * Never enabled in staging or production environments.
 */

import { VERDICTS, SUPPORTED_LANGUAGES } from "../dsaConstants.js";

export function createMockExecutionProvider() {
  return {
    name: "mock",
    isConfigured: true,
    async checkHealth() {
      return {
        ok: true,
        provider: "mock",
        message: "Mock execution provider active (local development only — does not execute arbitrary code).",
      };
    },
    async listLanguages() {
      return SUPPORTED_LANGUAGES.map((lang, i) => ({ id: i + 1, name: `${lang} (mock)` }));
    },
    async execute({ sourceCode = "", stdin = "", expectedOutput = null }) {
      const src = String(sourceCode || "");
      if (src.includes("__SIMULATE_COMPILE_ERROR__")) {
        return {
          ok: true,
          verdict: VERDICTS.COMPILATION_ERROR,
          providerName: "mock",
          providerJobId: "mock_ce",
          stdout: "",
          stderr: "",
          compileOutput: "SyntaxError: simulated compilation error at line 1",
          runtimeMs: 0,
          memoryKb: 0,
          errorMessage: null,
        };
      }
      if (src.includes("__SIMULATE_RUNTIME_ERROR__")) {
        return {
          ok: true,
          verdict: VERDICTS.RUNTIME_ERROR,
          providerName: "mock",
          providerJobId: "mock_re",
          stdout: "",
          stderr: "RuntimeError: simulated division by zero",
          compileOutput: "",
          runtimeMs: 12,
          memoryKb: 10240,
          errorMessage: null,
        };
      }
      if (src.includes("__SIMULATE_TLE__")) {
        return {
          ok: true,
          verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
          providerName: "mock",
          providerJobId: "mock_tle",
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: 2001,
          memoryKb: 12000,
          errorMessage: null,
        };
      }
      if (src.includes("__SIMULATE_MLE__")) {
        return {
          ok: true,
          verdict: VERDICTS.MEMORY_LIMIT_EXCEEDED,
          providerName: "mock",
          providerJobId: "mock_mle",
          stdout: "",
          stderr: "MemoryError: exceeded memory limit",
          compileOutput: "",
          runtimeMs: 85,
          memoryKb: 262145,
          errorMessage: null,
        };
      }
      if (src.includes("__SIMULATE_INFRA_ERROR__")) {
        return {
          ok: false,
          verdict: VERDICTS.INTERNAL_EXECUTION_ERROR,
          providerName: "mock",
          providerJobId: null,
          stdout: "",
          stderr: "",
          compileOutput: "",
          runtimeMs: null,
          memoryKb: null,
          errorMessage: "Simulated execution provider outage.",
        };
      }
      if (src.includes("__SIMULATE_WRONG_ANSWER__")) {
        return {
          ok: true,
          verdict: VERDICTS.ACCEPTED,
          providerName: "mock",
          providerJobId: "mock_wa",
          stdout: "WRONG_OUTPUT\n",
          stderr: "",
          compileOutput: "",
          runtimeMs: 15,
          memoryKb: 11200,
          errorMessage: null,
        };
      }
      const stdout = expectedOutput !== null && expectedOutput !== undefined
        ? `${expectedOutput}\n`
        : `[mock echo]\n${stdin}`;
      return {
        ok: true,
        verdict: VERDICTS.ACCEPTED,
        providerName: "mock",
        providerJobId: `mock_${Date.now()}`,
        stdout,
        stderr: "",
        compileOutput: "",
        runtimeMs: 18,
        memoryKb: 12480,
        errorMessage: null,
      };
    },
  };
}
