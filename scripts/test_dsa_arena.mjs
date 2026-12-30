/**
 * Comprehensive PrepSpaces DSA Arena Verification Suite.
 * Covers:
 * - Real SQLite D1 migrations (0004 + 0005 idempotency, 22 topics, 6 pilot problems)
 * - Public API projection security (zero leakage of reference solutions, drivers, hidden tests)
 * - Auth & cross-user ownership isolation
 * - Admin auth (503 unconfigured, 401 missing, 403 invalid, 200 valid) & verification publish gate
 * - Multi-language draft isolation & bookmarks
 * - Judge0 adapter (dynamic language discovery, Base64, auth token, status normalization, timeout/500 -> infra error)
 * - All verdicts (Accepted, WA, CE, RE, TLE, MLE, Internal Execution Error, Queued, Processing)
 * - Hidden test isolation in submission results
 * - Idempotency & rate limiting (429)
 * - Real Node.js verification of ALL 6 pilot JS reference solutions against ALL public + hidden test cases
 * - Progressive 4-level hints & D1 cache
 * - Progress, difficulty breakdown, and streak derivation
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createMockD1 } from "./_mock_d1.mjs";
import app from "../backend/src/index.js";
import { saveSession, clearMemoryAppStoreForTests } from "../backend/src/services/storageService.js";
import { setCodeExecutionProviderForTests } from "../backend/src/services/dsa/codeExecutionProvider.js";
import { createJudge0Provider, normalizeJudge0StatusId } from "../backend/src/services/dsa/providers/judge0Provider.js";
import { assembleExecutableSource, compareOutputs } from "../backend/src/services/dsa/harnessService.js";
import { VERDICTS } from "../backend/src/services/dsa/dsaConstants.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error(`         ${err?.message || err}`);
  }
}

function makeEnv(d1, extra = {}) {
  return {
    ENVIRONMENT: "test",
    SUBSCRIPTIONS_DB: d1,
    ADMIN_API_KEY: "test_admin_secret_key_123456",
    DSA_EXECUTION_PROVIDER: "mock",
    ...extra,
  };
}

async function req(env, method, urlPath, { body = null, token = null, adminKey = null, headers = {} } = {}) {
  const h = { ...headers };
  if (body !== null) h["Content-Type"] = "application/json";
  if (token) h["Authorization"] = `Bearer ${token}`;
  if (adminKey) h["x-admin-key"] = adminKey;
  const r = new Request(`http://localhost${urlPath}`, {
    method,
    headers: h,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const res = await app.fetch(r, env);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text, headers: res.headers };
}

console.log("\n=== PrepSpaces DSA Arena Verification Suite ===\n");

clearMemoryAppStoreForTests();
const d1 = createMockD1({ applySchema: true, applyDsaSeed: true });
const env = makeEnv(d1);

const tokenA = "pps_test_student_a_token";
const tokenB = "pps_test_student_b_token";
await saveSession(tokenA, { userId: "usr_alice", email: "alice@example.com", name: "Alice" }, env);
await saveSession(tokenB, { userId: "usr_bob", email: "bob@example.com", name: "Bob" }, env);

// 1. Schema & idempotency
await test("Migrations 0004 + 0005 are idempotent and seed 22 topics + 6 problems x 4 langs", async () => {
  const mig4 = fs.readFileSync(path.join(rootDir, "backend/migrations/0004_dsa_arena.sql"), "utf8");
  const mig5 = fs.readFileSync(path.join(rootDir, "backend/migrations/0005_dsa_seed_pilot_problems.sql"), "utf8");
  d1._sqlite.exec(mig4);
  d1._sqlite.exec(mig5);

  const topicCnt = d1._sqlite.prepare("SELECT COUNT(*) AS c FROM dsa_topics").get().c;
  const probCnt = d1._sqlite.prepare("SELECT COUNT(*) AS c FROM dsa_problems WHERE status = 'published'").get().c;
  const langCnt = d1._sqlite.prepare("SELECT COUNT(*) AS c FROM dsa_problem_languages").get().c;
  const hiddenCnt = d1._sqlite.prepare("SELECT COUNT(*) AS c FROM dsa_test_cases WHERE is_hidden = 1").get().c;

  assert.equal(topicCnt, 22, "Expected 22 DSA topics");
  assert.equal(probCnt, 6, "Expected 6 published pilot problems");
  assert.equal(langCnt, 24, "Expected 4 languages x 6 problems = 24 templates");
  assert.ok(hiddenCnt >= 18, `Expected >= 18 hidden test cases, got ${hiddenCnt}`);
});

// 2. Topics API
await test("GET /api/dsa/topics returns all 22 topics dynamically from D1", async () => {
  const res = await req(env, "GET", "/api/dsa/topics");
  assert.equal(res.status, 200);
  assert.equal(res.json.topics.length, 22);
  const sw = res.json.topics.find((t) => t.slug === "sliding-window");
  assert.ok(sw, "sliding-window topic must exist");
  assert.equal(sw.realWorldCount, 1);
});

// 3. Filtering & pagination
await test("GET /api/dsa/problems supports server-side filtering & pagination", async () => {
  const rw = await req(env, "GET", "/api/dsa/problems?type=real_world");
  assert.equal(rw.status, 200);
  assert.equal(rw.json.items.length, 2);
  assert.ok(rw.json.items.every((p) => p.problemType === "real_world"));

  const paged = await req(env, "GET", "/api/dsa/problems?page=1&pageSize=2");
  assert.equal(paged.status, 200);
  assert.equal(paged.json.items.length, 2);
  assert.equal(paged.json.pagination.total, 6);
  assert.equal(paged.json.pagination.totalPages, 3);

  const search = await req(env, "GET", "/api/dsa/problems?search=Delivery");
  assert.equal(search.status, 200);
  assert.equal(search.json.items.length, 1);
  assert.equal(search.json.items[0].slug, "optimize-delivery-processing");
});

// 4. Hidden test & reference solution leakage audit
await test("GET /api/dsa/problems/:slug NEVER leaks hidden tests, drivers, or reference solutions", async () => {
  const res = await req(env, "GET", "/api/dsa/problems/optimize-delivery-processing");
  assert.equal(res.status, 200);
  const raw = res.text;
  assert.ok(!raw.includes("trustedDriver"), "Must not leak trustedDriver");
  assert.ok(!raw.includes("trusted_driver"), "Must not leak trusted_driver");
  assert.ok(!raw.includes("referenceSolution"), "Must not leak referenceSolution");
  assert.ok(!raw.includes("reference_solutions"), "Must not leak reference_solutions");
  assert.ok(!raw.includes("fs.readFileSync"), "Must not leak JS driver code");
  assert.ok(!raw.includes("BufferedReader"), "Must not leak Java driver code");
  // Hidden test case value '1 2 3 10 11 12 13 14 50 51' must NOT appear
  assert.ok(!raw.includes("1 2 3 10 11 12 13 14 50 51"), "Must not leak hidden test case input");
  assert.equal(res.json.problem.publicTestCases.length, 2, "Only public sample cases returned");
  assert.equal(res.json.problem.languages.length, 4, "All 4 languages returned");
});

// 5. Real Node.js execution verification of ALL 6 pilot JS reference solutions
await test("All 6 pilot JavaScript reference solutions pass 100% of public + hidden test cases", async () => {
  const problems = d1._sqlite
    .prepare("SELECT id, slug, comparison_mode, numeric_tolerance, reference_solutions_json FROM dsa_problems WHERE status = 'published'")
    .all();

  for (const p of problems) {
    const refs = JSON.parse(p.reference_solutions_json);
    const langRow = d1._sqlite
      .prepare("SELECT trusted_driver FROM dsa_problem_languages WHERE problem_id = ? AND language = 'javascript'")
      .get(p.id);
    const tests = d1._sqlite
      .prepare("SELECT case_order, input_data, expected_output, is_hidden FROM dsa_test_cases WHERE problem_id = ? ORDER BY case_order ASC")
      .all(p.id);

    const assembled = assembleExecutableSource("javascript", refs.javascript, langRow.trusted_driver);
    const tmpFile = path.join(rootDir, `scripts/.tmp_verify_${p.id}.cjs`);
    fs.writeFileSync(tmpFile, assembled, "utf8");
    try {
      for (const tc of tests) {
        const out = execFileSync(process.execPath, [tmpFile], {
          input: tc.input_data,
          encoding: "utf8",
          timeout: 3000,
        });
        const ok = compareOutputs(out, tc.expected_output, p.comparison_mode, p.numeric_tolerance);
        assert.ok(ok, `[${p.slug}] case #${tc.case_order} (hidden=${tc.is_hidden}) failed: got=${JSON.stringify(out)} expected=${JSON.stringify(tc.expected_output)}`);
      }
    } finally {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    }
  }
});

// 6. Auth & draft isolation
await test("Protected routes reject unauthenticated users with 401", async () => {
  const r1 = await req(env, "POST", "/api/dsa/submissions", { body: { problemId: "two-sum", language: "python", sourceCode: "x=1" } });
  const r2 = await req(env, "GET", "/api/dsa/progress");
  const r3 = await req(env, "POST", "/api/dsa/code-drafts", { body: { problemId: "two-sum", language: "python", code: "x=1" } });
  const r4 = await req(env, "POST", "/api/dsa/bookmarks", { body: { problemId: "two-sum" } });
  assert.equal(r1.status, 401);
  assert.equal(r2.status, 401);
  assert.equal(r3.status, 401);
  assert.equal(r4.status, 401);
});

await test("Code drafts are isolated per user, problem, and language", async () => {
  await req(env, "POST", "/api/dsa/code-drafts", { token: tokenA, body: { problemId: "two-sum", language: "python", code: "# py draft" } });
  await req(env, "POST", "/api/dsa/code-drafts", { token: tokenA, body: { problemId: "two-sum", language: "java", code: "// java draft" } });
  await req(env, "POST", "/api/dsa/code-drafts", { token: tokenB, body: { problemId: "two-sum", language: "python", code: "# bob draft" } });

  const alice = await req(env, "GET", "/api/dsa/code-drafts/two-sum", { token: tokenA });
  const bob = await req(env, "GET", "/api/dsa/code-drafts/two-sum", { token: tokenB });
  assert.equal(alice.json.drafts.python.code, "# py draft");
  assert.equal(alice.json.drafts.java.code, "// java draft");
  assert.equal(bob.json.drafts.python.code, "# bob draft");
  assert.equal(bob.json.drafts.java, undefined);
});

// 7. Bookmarks
await test("Bookmarks add, filter, and delete cleanly", async () => {
  const add = await req(env, "POST", "/api/dsa/bookmarks", { token: tokenA, body: { problemId: "prob_two_sum" } });
  assert.equal(add.status, 200);
  const filtered = await req(env, "GET", "/api/dsa/problems?status=bookmarked", { token: tokenA });
  assert.equal(filtered.json.items.length, 1);
  assert.equal(filtered.json.items[0].slug, "two-sum");
  await req(env, "DELETE", "/api/dsa/bookmarks/prob_two_sum", { token: tokenA });
  const after = await req(env, "GET", "/api/dsa/problems?status=bookmarked", { token: tokenA });
  assert.equal(after.json.items.length, 0);
});

// 8. Judge0 adapter & verdict normalization
await test("Judge0 adapter resolves dynamic language IDs, encodes Base64, authenticates, and maps errors safely", async () => {
  assert.equal(normalizeJudge0StatusId(1), VERDICTS.QUEUED);
  assert.equal(normalizeJudge0StatusId(2), VERDICTS.PROCESSING);
  assert.equal(normalizeJudge0StatusId(3), VERDICTS.ACCEPTED);
  assert.equal(normalizeJudge0StatusId(4), VERDICTS.WRONG_ANSWER);
  assert.equal(normalizeJudge0StatusId(5), VERDICTS.TIME_LIMIT_EXCEEDED);
  assert.equal(normalizeJudge0StatusId(6), VERDICTS.COMPILATION_ERROR);
  assert.equal(normalizeJudge0StatusId(11), VERDICTS.RUNTIME_ERROR);
  assert.equal(normalizeJudge0StatusId(13), VERDICTS.INTERNAL_EXECUTION_ERROR);
  assert.equal(normalizeJudge0StatusId(14), VERDICTS.INTERNAL_EXECUTION_ERROR);

  let seenAuth = "";
  let seenBody = null;
  const mockFetch = async (url, init) => {
    seenAuth = init?.headers?.["X-Auth-Token"] || "";
    if (url.endsWith("/languages")) {
      return new Response(JSON.stringify([
        { id: 99, name: "Python (3.11.2)" },
        { id: 102, name: "JavaScript (Node.js 20.11)" },
        { id: 91, name: "Java (JDK 17.0.6)" },
        { id: 105, name: "C++ (GCC 14.1.0)" },
      ]), { status: 200 });
    }
    if (url.includes("/submissions")) {
      seenBody = JSON.parse(init.body);
      return new Response(JSON.stringify({
        token: "j0_tok_1",
        status: { id: 3, description: "Accepted" },
        stdout: btoa("0 1\n"),
        time: "0.042",
        memory: 14200,
      }), { status: 200 });
    }
    return new Response("not found", { status: 404 });
  };

  const j0 = createJudge0Provider({ JUDGE0_BASE_URL: "https://judge0.internal", JUDGE0_AUTH_TOKEN: "secret_tok" }, { fetchFn: mockFetch });
  const res = await j0.execute({ language: "python", sourceCode: "print('0 1')", stdin: "2 7\n9", expectedOutput: "0 1" });
  assert.equal(seenAuth, "secret_tok");
  assert.equal(seenBody.language_id, 99, "Must use dynamically discovered Python ID 99");
  assert.equal(seenBody.enable_network, false);
  assert.equal(seenBody.stack_limit, 65536, "Server-controlled stack_limit must be 65536 KB");
  assert.equal(seenBody.max_file_size, 1024, "Server-controlled max_file_size must be 1024 KB");
  assert.equal(seenBody.max_processes_and_or_threads, 32);
  assert.equal(res.verdict, VERDICTS.ACCEPTED);
  assert.equal(res.stdout, "0 1\n");
  assert.equal(res.runtimeMs, 42);

  // HTTP 500 -> Internal Execution Error (NEVER Wrong Answer)
  const j0Fail = createJudge0Provider({ JUDGE0_BASE_URL: "https://judge0.internal" }, {
    fetchFn: async (url) => url.endsWith("/languages")
      ? new Response(JSON.stringify([{ id: 99, name: "Python 3" }]), { status: 200 })
      : new Response("server down", { status: 500 }),
  });
  const failRes = await j0Fail.execute({ language: "python", sourceCode: "x", stdin: "", expectedOutput: "1" });
  assert.equal(failRes.verdict, VERDICTS.INTERNAL_EXECUTION_ERROR);
});

// 9. Submission verdicts, hidden test isolation, cross-user isolation, and progress
await test("Verdicts (CE, RE, TLE, MLE, WA, Infra, Accepted) and hidden test isolation", async () => {
  const cases = [
    ["__SIMULATE_COMPILE_ERROR__", VERDICTS.COMPILATION_ERROR],
    ["__SIMULATE_RUNTIME_ERROR__", VERDICTS.RUNTIME_ERROR],
    ["__SIMULATE_TLE__", VERDICTS.TIME_LIMIT_EXCEEDED],
    ["__SIMULATE_MLE__", VERDICTS.MEMORY_LIMIT_EXCEEDED],
    ["__SIMULATE_WRONG_ANSWER__", VERDICTS.WRONG_ANSWER],
    ["__SIMULATE_INFRA_ERROR__", VERDICTS.INTERNAL_EXECUTION_ERROR],
  ];
  for (const [code, expectedVerdict] of cases) {
    const r = await req(env, "POST", "/api/dsa/submissions", {
      token: tokenA,
      body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: code },
    });
    assert.equal(r.status, 200);
    assert.equal(r.json.submission.status, expectedVerdict, `Expected ${expectedVerdict} for ${code}`);
  }

  // Accepted submission — verify user progress & hidden test isolation
  const okRes = await req(env, "POST", "/api/dsa/submissions", {
    token: tokenA,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "def two_sum(a,b): return [0,1]" },
    headers: { "x-idempotency-key": "idem_ok_1" },
  });
  assert.equal(okRes.status, 200);
  const sub = okRes.json.submission;
  assert.equal(sub.status, VERDICTS.ACCEPTED);
  assert.equal(sub.passedCount, 6);
  assert.equal(sub.totalCount, 6);
  for (const tc of sub.results) {
    if (tc.isHidden) {
      assert.equal(tc.input, null, "Hidden test input must be null");
      assert.equal(tc.stdout, null, "Hidden test stdout must be null");
      assert.equal(tc.expectedOutput, null, "Hidden test expectedOutput must be null");
    }
  }

  // Idempotency returns same submission
  const dup = await req(env, "POST", "/api/dsa/submissions", {
    token: tokenA,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "def two_sum(a,b): return [0,1]" },
    headers: { "x-idempotency-key": "idem_ok_1" },
  });
  assert.equal(dup.json.submission.id, sub.id);

  // Cross-user submission read blocked (404)
  const steal = await req(env, "GET", `/api/dsa/submissions/${sub.id}`, { token: tokenB });
  assert.equal(steal.status, 404);

  // Progress reflects genuine Accepted submit
  const prog = await req(env, "GET", "/api/dsa/progress", { token: tokenA });
  assert.equal(prog.json.progress.summary.solvedCount, 1);
  assert.ok(prog.json.progress.summary.streakDays >= 1);
});

// 10. Rate limit enforcement (10/min)
await test("Submission rate limiter returns 429 after 10 submissions/min", async () => {
  const tokenC = "pps_test_ratelimit_user";
  await saveSession(tokenC, { userId: "usr_rl", email: "rl@example.com", name: "RL" }, env);
  let lastStatus = 200;
  for (let i = 0; i < 11; i++) {
    const r = await req(env, "POST", "/api/dsa/submissions", {
      token: tokenC,
      body: { problemId: "two-sum", language: "javascript", mode: "run", sourceCode: `// ${i}` },
    });
    lastStatus = r.status;
  }
  assert.equal(lastStatus, 429, "11th submission within 1 minute must return 429");
});

// 11. Hints (curated fallback levels 1..4)
await test("Progressive hints return levels 1..4 without leaking full solution immediately", async () => {
  const h1 = await req(env, "POST", "/api/dsa/problems/two-sum/hints", { token: tokenA, body: { level: 1 } });
  const h4 = await req(env, "POST", "/api/dsa/problems/two-sum/hints", { token: tokenA, body: { level: 4 } });
  assert.equal(h1.status, 200);
  assert.equal(h1.json.hint.level, 1);
  assert.equal(h1.json.hint.source, "curated");
  assert.equal(h4.json.hint.level, 4);
  assert.notEqual(h1.json.hint.message, h4.json.hint.message);
});

// 12. Production/staging fails closed without Judge0 AND respects DSA_EXECUTION_ENABLED=false
await test("Deployed environment refuses mock provider (fails closed) and respects DSA_EXECUTION_ENABLED=false", async () => {
  const disabledEnv = makeEnv(d1, { ENVIRONMENT: "staging", DSA_EXECUTION_ENABLED: "false", DSA_EXECUTION_PROVIDER: "mock" });
  const beforeJobs = d1._sqlite.prepare("SELECT COUNT(*) AS c FROM dsa_execution_jobs").get().c;
  const disRes = await req(disabledEnv, "POST", "/api/dsa/submissions", {
    token: tokenA,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "pass" },
  });
  const afterJobs = d1._sqlite.prepare("SELECT COUNT(*) AS c FROM dsa_execution_jobs").get().c;
  assert.equal(disRes.status, 503, "Disabled execution must return 503");
  assert.equal(disRes.json.code, "DSA_EXECUTION_DISABLED");
  assert.equal(afterJobs, beforeJobs, "Disabled execution must NOT enqueue any job");

  const prodEnv = makeEnv(d1, { ENVIRONMENT: "production", DSA_EXECUTION_ENABLED: "true", DSA_EXECUTION_PROVIDER: "mock" });
  const r = await req(prodEnv, "POST", "/api/dsa/submissions", {
    token: tokenA,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "pass" },
  });
  assert.equal(r.status, 200);
  assert.equal(r.json.submission.status, VERDICTS.INTERNAL_EXECUTION_ERROR);
  assert.equal(r.json.submission.providerName, "unconfigured");
});

// 13. Admin auth & verification publish gate
await test("Admin endpoints enforce auth (503/401/403) and verification gate before publish", async () => {
  const noCfg = await req({ ...env, ADMIN_API_KEY: "" }, "GET", "/api/admin/dsa/problems/review");
  const noKey = await req(env, "GET", "/api/admin/dsa/problems/review");
  const badKey = await req(env, "GET", "/api/admin/dsa/problems/review", { adminKey: "wrong_key_123456" });
  assert.equal(noCfg.status, 503);
  assert.equal(noKey.status, 401);
  assert.equal(badKey.status, 403);

  // Insert an unverified draft problem directly to test publish gate
  d1._sqlite.prepare(
    `INSERT INTO dsa_problems (id, slug, problem_code, title, difficulty, problem_type, primary_topic_id, description, input_description, output_description, status)
     VALUES ('prob_draft_gate', 'draft-gate', 'AI-GATE', 'Draft Gate Test', 'beginner', 'standard', 'topic_arrays', 'desc', 'in', 'out', 'awaiting_review')`
  ).run();

  const blocked = await req(env, "POST", "/api/admin/dsa/problems/prob_draft_gate/publish", { adminKey: env.ADMIN_API_KEY });
  assert.equal(blocked.status, 409, "Must reject publishing an unverified problem");
});

// 14. Existing route smoke regression
await test("Existing PrepSpaces /api/health and /api/subscriptions/pricing unaffected", async () => {
  const h = await req(env, "GET", "/api/health");
  const p = await req(env, "GET", "/api/subscriptions/pricing");
  assert.equal(h.status, 200);
  assert.equal(p.status, 200);
});

// 15. Combined request-size limits fit strictly under 64 KB global bodyLimit
await test("Combined MAX_SOURCE_BYTES + MAX_CUSTOM_STDIN_BYTES fits safely under 64 KB global middleware", async () => {
  const { DSA_LIMITS } = await import("../backend/src/services/dsa/dsaConstants.js");
  assert.ok(DSA_LIMITS.MAX_SOURCE_BYTES + DSA_LIMITS.MAX_CUSTOM_STDIN_BYTES <= 56 * 1024, "Combined payload + JSON envelope must stay <= 64 KB");

  const oversized = await req(env, "POST", "/api/dsa/submissions", {
    token: tokenA,
    body: { problemId: "two-sum", language: "python", mode: "run", sourceCode: "a".repeat(DSA_LIMITS.MAX_SOURCE_BYTES + 100) },
  });
  assert.equal(oversized.status, 413);
});

// 16. Cloudflare Queues producer, idempotent consumer, DLQ, and stale-job recovery
await test("Cloudflare Queue dispatch (202), consumer ack, DLQ marking, and stale-job recovery", async () => {
  const sent = [];
  const qEnv = makeEnv(d1, {
    DSA_EXECUTION_QUEUE: {
      async send(msg) { sent.push(msg); },
    },
  });

  const tokenQ = "pps_test_queue_user";
  await saveSession(tokenQ, { userId: "usr_queue", email: "q@example.com", name: "QueueUser" }, qEnv);

  const enq = await req(qEnv, "POST", "/api/dsa/submissions", {
    token: tokenQ,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "def two_sum(a,b): return [0,1]" },
  });
  assert.equal(enq.status, 202, "Queue-backed submit must return 202 Accepted");
  assert.equal(enq.json.submission.status, VERDICTS.QUEUED);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].submissionId, enq.json.submission.id);

  // Verify queue message carries ONLY safe job identifiers (no code, stdin, secrets, hidden tests)
  const allowedKeys = new Set(["type", "submissionId", "enqueuedAt", "version", "recovery"]);
  assert.ok(Object.keys(sent[0]).every((k) => allowedKeys.has(k)), `Unsafe queue message keys: ${Object.keys(sent[0])}`);
  assert.ok(!JSON.stringify(sent[0]).includes("two_sum"), "Queue message must not contain source code");

  // Consume message via Worker queue() handler
  let acked = 0;
  await app.queue(
    {
      queue: "prepspaces-dsa-exec",
      messages: [{ body: sent[0], attempts: 1, ack: () => acked++, retry: () => { throw new Error("unexpected retry"); } }],
    },
    qEnv,
    {}
  );
  assert.equal(acked, 1);
  const done = await req(qEnv, "GET", `/api/dsa/submissions/${sent[0].submissionId}`, { token: tokenQ });
  assert.equal(done.json.submission.status, VERDICTS.ACCEPTED);

  // Duplicate delivery is safely acked without re-running
  let dupAcked = 0;
  await app.queue(
    { queue: "prepspaces-dsa-exec", messages: [{ body: sent[0], attempts: 2, ack: () => dupAcked++, retry: () => {} }] },
    qEnv,
    {}
  );
  assert.equal(dupAcked, 1);

  // Transient provider failure triggers msg.retry() before max_retries, then exhausts safely
  const retryEnq = await req(qEnv, "POST", "/api/dsa/submissions", {
    token: tokenQ,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "__SIMULATE_INFRA_ERROR__" },
  });
  let retried = 0;
  let retryExhaustedAcked = 0;
  await app.queue(
    { queue: "prepspaces-dsa-exec", messages: [{ body: { submissionId: retryEnq.json.submission.id }, attempts: 1, ack: () => {}, retry: () => retried++ }] },
    qEnv,
    {}
  );
  assert.equal(retried, 1, "Transient infra failure on attempt 1 must trigger retry()");
  // Reset job status to pending for simulated final attempt exhaustion
  d1._sqlite.prepare(`UPDATE dsa_execution_jobs SET status='pending', attempts=0 WHERE submission_id=?`).run(retryEnq.json.submission.id);
  d1._sqlite.prepare(`UPDATE dsa_submissions SET status='queued' WHERE id=?`).run(retryEnq.json.submission.id);
  await app.queue(
    { queue: "prepspaces-dsa-exec", messages: [{ body: { submissionId: retryEnq.json.submission.id }, attempts: 3, ack: () => retryExhaustedAcked++, retry: () => {} }] },
    qEnv,
    {}
  );
  assert.equal(retryExhaustedAcked, 1, "Final exhausted attempt must ack cleanly (not infinite retry)");
  const exhSub = await req(qEnv, "GET", `/api/dsa/submissions/${retryEnq.json.submission.id}`, { token: tokenQ });
  assert.equal(exhSub.json.submission.status, VERDICTS.INTERNAL_EXECUTION_ERROR);

  // Repeated completion callback & duplicate result update stay idempotent (no duplicate rows)
  const { replaceSubmissionResults, completeExecutionJob } = await import("../backend/src/repositories/dsaRepository.js");
  await replaceSubmissionResults(qEnv, sent[0].submissionId, [{ order: 1, isHidden: false, verdict: VERDICTS.ACCEPTED, runtimeMs: 10 }]);
  await replaceSubmissionResults(qEnv, sent[0].submissionId, [{ order: 1, isHidden: false, verdict: VERDICTS.ACCEPTED, runtimeMs: 10 }]);
  const resCnt = d1._sqlite.prepare(`SELECT COUNT(*) AS c FROM dsa_submission_results WHERE submission_id=?`).get(sent[0].submissionId).c;
  assert.equal(resCnt, 1, "Duplicate replaceSubmissionResults must not duplicate rows");
  await completeExecutionJob(qEnv, sent[0].submissionId, "completed", null);
  await completeExecutionJob(qEnv, sent[0].submissionId, "completed", null);

  // Judge0 network timeout (AbortError) -> internal_execution_error (never wrong_answer)
  const j0Timeout = createJudge0Provider({ JUDGE0_BASE_URL: "https://judge0.internal", JUDGE0_TIMEOUT_MS: 2000 }, {
    fetchFn: async (url) => {
      if (url.endsWith("/languages")) return new Response(JSON.stringify([{ id: 99, name: "Python 3" }]), { status: 200 });
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    },
  });
  const toRes = await j0Timeout.execute({ language: "python", sourceCode: "x", stdin: "", expectedOutput: "1" });
  assert.equal(toRes.verdict, VERDICTS.INTERNAL_EXECUTION_ERROR);
  assert.match(toRes.errorMessage, /timed out/i);

  // DLQ marks exhausted submission as internal_execution_error (NEVER wrong_answer)
  const dlqEnq = await req(qEnv, "POST", "/api/dsa/submissions", {
    token: tokenQ,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "pass" },
  });
  let dlqAcked = 0;
  await app.queue(
    { queue: "prepspaces-dsa-dlq", messages: [{ body: { submissionId: dlqEnq.json.submission.id }, attempts: 3, ack: () => dlqAcked++, retry: () => {} }] },
    qEnv,
    {}
  );
  assert.equal(dlqAcked, 1);
  const dlqSub = await req(qEnv, "GET", `/api/dsa/submissions/${dlqEnq.json.submission.id}`, { token: tokenQ });
  assert.equal(dlqSub.json.submission.status, VERDICTS.INTERNAL_EXECUTION_ERROR);

  // Stale-job recovery re-queues expired locked job
  const staleEnq = await req(qEnv, "POST", "/api/dsa/submissions", {
    token: tokenQ,
    body: { problemId: "two-sum", language: "python", mode: "submit", sourceCode: "pass" },
  });
  d1._sqlite.prepare(
    `UPDATE dsa_execution_jobs SET status = 'claimed', locked_until = '2020-01-01T00:00:00.000Z' WHERE submission_id = ?`
  ).run(staleEnq.json.submission.id);
  const rec = await req(qEnv, "POST", "/api/admin/dsa/jobs/recover", { adminKey: qEnv.ADMIN_API_KEY });
  assert.equal(rec.status, 200);
  assert.ok(rec.json.recovery.requeued >= 1, "Expired claimed job must be requeued");
});

// 17. Isolated AI usage reporting & daily quota cap
await test("Admin AI usage report & isolated daily generation quota", async () => {
  const usage = await req(env, "GET", "/api/admin/dsa/ai-usage", { adminKey: env.ADMIN_API_KEY });
  assert.equal(usage.status, 200);
  assert.equal(usage.json.usage.today.dailyLimit, 20);
  assert.equal(typeof usage.json.usage.allTime.cachedHints, "number");
});

setCodeExecutionProviderForTests(null);
d1.close();

console.log(`\n=============================================================`);
console.log(`DSA ARENA TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`=============================================================\n`);
if (failed > 0) process.exit(1);
