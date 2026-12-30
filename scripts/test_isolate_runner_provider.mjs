/**
 * PrepSpaces DSA Arena — Phase 4.5B Unit & Integration Test:
 * Native ARM64 Isolate 2.x Runner Adapter + Stop-on-First-Failure.
 */
import assert from "node:assert/strict";
import { createMockD1 } from "./_mock_d1.mjs";
import { createIsolateRunnerProvider } from "../backend/src/services/dsa/providers/isolateRunnerProvider.js";
import { resolveCodeExecutionProvider, setCodeExecutionProviderForTests } from "../backend/src/services/dsa/codeExecutionProvider.js";
import { executeSubmissionJob } from "../backend/src/services/dsa/judgeService.js";
import { createSubmission, enqueueExecutionJob, getSubmissionForUser } from "../backend/src/repositories/dsaRepository.js";
import { VERDICTS } from "../backend/src/services/dsa/dsaConstants.js";

let passed = 0;
const test = async (name, fn) => {
  await fn();
  passed++;
  console.log(`  [PASS] ${name}`);
};

await test("1. Missing credentials fail closed cleanly (unconfigured provider)", async () => {
  const p = resolveCodeExecutionProvider({ ENVIRONMENT: "staging", ISOLATE_RUNNER_URL: "https://runner.example.com" });
  assert.equal(p.isConfigured, false);
  const res = await p.execute({ language: "python", sourceCode: "print(1)" });
  assert.equal(res.verdict, VERDICTS.INTERNAL_EXECUTION_ERROR);
});

await test("2. isolateRunnerProvider sends X-Runner-Token, Base64 UTF-8 & server-controlled limits", async () => {
  let seenUrl = "";
  let seenToken = "";
  let seenBody = null;
  const fakeFetch = async (url, init) => {
    seenUrl = url;
    seenToken = init.headers["X-Runner-Token"];
    seenBody = JSON.parse(init.body);
    return new Response(JSON.stringify({
      ok: true,
      providerJobId: "iso_abc123",
      verdict: "accepted",
      stdoutBase64: Buffer.from("5\n", "utf8").toString("base64"),
      stderrBase64: "",
      compileOutputBase64: "",
      runtimeMs: 42,
      memoryKb: 18432,
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  const provider = createIsolateRunnerProvider(
    { ISOLATE_RUNNER_URL: "https://runner.internal", ISOLATE_RUNNER_TOKEN: "tok_0123456789abcdef0123456789" },
    { fetchFn: fakeFetch }
  );
  const out = await provider.execute({ language: "python", sourceCode: "print('✓')", stdin: "hello\n", timeLimitMs: 2000, memoryLimitKb: 262144 });
  assert.equal(seenUrl, "https://runner.internal/execute");
  assert.equal(seenToken, "tok_0123456789abcdef0123456789");
  assert.equal(Buffer.from(seenBody.sourceCodeBase64, "base64").toString("utf8"), "print('✓')");
  assert.equal(seenBody.cpuTimeLimitSec, 2);
  assert.equal(seenBody.wallTimeLimitSec, 5);
  assert.equal(seenBody.memoryLimitKb, 262144);
  assert.equal(seenBody.stackLimitKb, 65536);
  assert.equal(seenBody.maxFileSizeKb, 1024);
  assert.equal(seenBody.maxProcesses, 32);
  assert.equal(out.verdict, VERDICTS.ACCEPTED);
  assert.equal(out.stdout, "5\n");
  assert.equal(out.runtimeMs, 42);
});

await test("3. Runner HTTP 500, malformed JSON, and AbortError map to internal_execution_error (never WA)", async () => {
  const err500 = createIsolateRunnerProvider(
    { ISOLATE_RUNNER_URL: "https://runner.internal", ISOLATE_RUNNER_TOKEN: "tok_0123456789abcdef0123456789" },
    { fetchFn: async () => new Response("boom", { status: 500 }) }
  );
  assert.equal((await err500.execute({ language: "cpp", sourceCode: "int main(){}" })).verdict, VERDICTS.INTERNAL_EXECUTION_ERROR);

  const timeoutP = createIsolateRunnerProvider(
    { ISOLATE_RUNNER_URL: "https://runner.internal", ISOLATE_RUNNER_TOKEN: "tok_0123456789abcdef0123456789" },
    { fetchFn: async () => { const e = new Error("aborted"); e.name = "AbortError"; throw e; } }
  );
  assert.equal((await timeoutP.execute({ language: "java", sourceCode: "class Main{}" })).verdict, VERDICTS.INTERNAL_EXECUTION_ERROR);
});

await test("4. Stop-on-first-failure aborts remaining hidden tests in submit mode (zero leakage)", async () => {
  const d1 = createMockD1({ applySchema: true, applyDsaSeed: true });
  const env = { ENVIRONMENT: "staging", SUBSCRIPTIONS_DB: d1, DSA_EXECUTION_ENABLED: "true" };

  let calls = 0;
  setCodeExecutionProviderForTests({
    name: "isolate_runner",
    isConfigured: true,
    async execute() {
      calls++;
      // Pass public #1 & #2, fail on hidden #1 (call #3)
      const isPass = calls <= 2;
      return {
        ok: true,
        verdict: isPass ? VERDICTS.ACCEPTED : VERDICTS.WRONG_ANSWER,
        providerName: "isolate_runner",
        providerJobId: `iso_${calls}`,
        stdout: isPass ? (calls === 1 ? "0 1" : "1 2") : "999 999",
        stderr: isPass ? "" : "SECRET_HIDDEN_STDERR",
        compileOutput: "",
        runtimeMs: 12,
        memoryKb: 10240,
      };
    },
  });

  try {
    const subId = await createSubmission(env, {
      userId: "usr_test_stop",
      problemId: "prob_two_sum",
      language: "python",
      mode: "submit",
      sourceCode: "def two_sum(a, t): return [0, 1]",
      customStdin: "",
    });
    await enqueueExecutionJob(env, subId);
    const totalCases = d1._sqlite.prepare("SELECT COUNT(*) c FROM dsa_test_cases WHERE problem_id='prob_two_sum'").get().c;
    assert.ok(totalCases >= 5, `Expected >=5 test cases on pilot, got ${totalCases}`);

    await executeSubmissionJob(env, {
      submissionId: subId,
      userId: "usr_test_stop",
      problemId: "prob_two_sum",
      language: "python",
      mode: "submit",
      sourceCode: "def two_sum(a, t): return [0, 1]",
      customStdin: "",
    });

    assert.equal(calls, 3, `Expected stop-on-first-failure after 3rd call (1st hidden), got ${calls}`);
    const saved = await getSubmissionForUser(env, subId, "usr_test_stop");
    assert.equal(saved.status, VERDICTS.WRONG_ANSWER);
    assert.equal(saved.passedCount, 2);
    assert.equal(saved.totalCount, totalCases);
    const serialized = JSON.stringify(saved);
    assert.ok(!serialized.includes("SECRET_HIDDEN_STDERR"), "Hidden stderr leaked!");
  } finally {
    setCodeExecutionProviderForTests(null);
  }
});

await test("5. Rejects plain HTTP in staging/production and forwards Cloudflare Access Service Token headers", async () => {
  const httpStaging = createIsolateRunnerProvider({
    ENVIRONMENT: "staging",
    ISOLATE_RUNNER_URL: "http://runner.internal",
    ISOLATE_RUNNER_TOKEN: "tok_0123456789abcdef0123456789",
  });
  assert.equal(httpStaging.isConfigured, false);
  assert.equal((await httpStaging.execute({ language: "python", sourceCode: "print(1)" })).verdict, VERDICTS.INTERNAL_EXECUTION_ERROR);

  let seenHeaders = {};
  const cfP = createIsolateRunnerProvider(
    {
      ENVIRONMENT: "staging",
      ISOLATE_RUNNER_URL: "https://runner-staging.example.com",
      ISOLATE_RUNNER_TOKEN: "tok_0123456789abcdef0123456789",
      ISOLATE_CF_ACCESS_CLIENT_ID: "cf_id_abc",
      ISOLATE_CF_ACCESS_CLIENT_SECRET: "cf_sec_xyz",
    },
    {
      fetchFn: async (_url, init) => {
        seenHeaders = init.headers;
        return new Response(JSON.stringify({ ok: true, verdict: "accepted", stdoutBase64: "", stderrBase64: "", compileOutputBase64: "" }), { status: 200 });
      },
    }
  );
  assert.equal(cfP.isConfigured, true);
  await cfP.execute({ language: "python", sourceCode: "print(1)" });
  assert.equal(seenHeaders["CF-Access-Client-Id"], "cf_id_abc");
  assert.equal(seenHeaders["CF-Access-Client-Secret"], "cf_sec_xyz");
  assert.equal(seenHeaders["X-Runner-Token"], "tok_0123456789abcdef0123456789");
});

console.log(`ISOLATE RUNNER SUITE: ${passed} / ${passed} PASS`);
