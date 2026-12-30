/**
 * PrepSpaces DSA Arena — Phase 4.1 Part D: Controlled AI Generation Workflow Verification.
 *
 * Tests the complete `generateDsaProblemDraft()` + admin review + publish gate + duplicate detection
 * pipeline against real in-memory SQLite (`0002`–`0007`) with zero production/staging mutations.
 *
 * Note: Because no plaintext GEMINI_API_KEY / ADMIN_API_KEY is stored locally on disk (security best
 * practice), the LLM HTTP boundary is intercepted with controlled mock responses to prove EVERY
 * workflow branch (missing key, malformed JSON, duplicate title, missing language, valid bundle
 * persistence, awaiting_review queue, unverified publish gate 409, verify-fail-closed 503, daily cap).
 * Live free-tier Gemini output quality remains explicitly PENDING owner invocation with staging ADMIN_API_KEY.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function makeD1() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const f of [
    "0002_subscription_system.sql",
    "0003_kv_to_d1_storage.sql",
    "0004_dsa_arena.sql",
    "0005_dsa_seed_pilot_problems.sql",
    "0006_dsa_problem_validation_status.sql",
    "0007_dsa_seed_88_problems.sql",
  ]) {
    sqlite.exec(fs.readFileSync(path.join(root, "backend/migrations", f), "utf8"));
  }
  return {
    _sqlite: sqlite,
    prepare(sql) {
      let bound = [];
      const stmt = {
        bind(...p) { bound = p.map((x) => (x === undefined ? null : x)); return stmt; },
        async first() { return sqlite.prepare(sql).get(...bound) ?? null; },
        async all() { return { results: sqlite.prepare(sql).all(...bound), success: true }; },
        async run() {
          const info = sqlite.prepare(sql).run(...bound);
          return { success: true, meta: { changes: Number(info.changes || 0), last_row_id: Number(info.lastInsertRowid || 0) } };
        },
      };
      return stmt;
    },
    async batch(stmts) {
      const out = [];
      for (const s of stmts) out.push(await s.run());
      return out;
    },
  };
}

const d1 = makeD1();
const { generateDsaProblemDraft, verifyProblemReferenceSolutions } = await import("../backend/src/services/dsa/aiDsaService.js");
const repo = await import("../backend/src/repositories/dsaRepository.js");
const { default: app } = await import("../backend/src/index.js");

const envNoKey = { ENVIRONMENT: "staging", SUBSCRIPTIONS_DB: d1, DSA_EXECUTION_ENABLED: "false", ADMIN_API_KEY: "test_admin_key_123456" };
const envWithFakeKey = { ...envNoKey, GEMINI_API_KEY: "AIzaSy_test_intercepted_key_only", GEMINI_PRIMARY_MODEL: "gemini-3.5-flash-lite" };

const origFetch = globalThis.fetch;
let nextLlmText = "";
globalThis.fetch = async (url, init) => {
  if (String(url).includes("generativelanguage.googleapis.com")) {
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: nextLlmText }] } }],
      usageMetadata: { totalTokenCount: 1850 },
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  return origFetch(url, init);
};

const results = [];
const run = async (name, fn) => {
  await fn();
  results.push({ test: name, status: "PASS" });
  console.log(`  [PASS] ${name}`);
};

try {
  await run("1. Missing GEMINI_API_KEY fails closed (503) and logs failed job", async () => {
    const r = await generateDsaProblemDraft(envNoKey, {
      topicSlug: "sliding-window", difficulty: "intermediate", problemType: "real_world", scenarioCategory: "Cybersecurity",
    });
    assert.equal(r.ok, false);
    assert.equal(r.status, 503);
    const job = d1._sqlite.prepare("SELECT status FROM dsa_generation_jobs WHERE id = ?").get(r.jobId);
    assert.equal(job.status, "failed");
  });

  await run("2. Malformed AI JSON fails validation (502) and logs validation_failed", async () => {
    nextLlmText = "Sorry, I cannot output JSON right now.";
    const r = await generateDsaProblemDraft(envWithFakeKey, {
      topicSlug: "sliding-window", difficulty: "intermediate", problemType: "real_world", scenarioCategory: "Cybersecurity",
    });
    assert.equal(r.ok, false);
    assert.equal(r.status, 502);
    const job = d1._sqlite.prepare("SELECT status FROM dsa_generation_jobs WHERE id = ?").get(r.jobId);
    assert.equal(job.status, "validation_failed");
  });

  await run("3. Duplicate title (Optimize Delivery Processing) blocked with 409 Conflict", async () => {
    nextLlmText = JSON.stringify({
      title: "Optimize Delivery Processing",
      realWorldScenario: "Duplicate scenario test.",
      description: "Duplicate description.",
      languages: [],
      testCases: [{ isHidden: false, input: "1", expectedOutput: "1" }],
    });
    const r = await generateDsaProblemDraft(envWithFakeKey, {
      topicSlug: "sliding-window", difficulty: "intermediate", problemType: "real_world", scenarioCategory: "Food Delivery",
    });
    if (r.status !== 409) {
      const job = d1._sqlite.prepare("SELECT status, error_message FROM dsa_generation_jobs WHERE id = ?").get(r.jobId);
      console.log("DEBUG test 3:", r, job);
    }
    assert.equal(r.ok, false);
    assert.equal(r.status, 409);
  });

  await run("4. Missing 4th language rejected (502 validation_failed)", async () => {
    nextLlmText = JSON.stringify({
      title: "Unique API Spike Guard",
      realWorldScenario: "Detect burst spikes across API gateway timestamps.",
      description: "Find max events in rolling window W.",
      languages: [
        { language: "javascript", starterCode: "function f(){}", referenceSolution: "function f(){return 0;}", trustedDriver: "// js" },
        { language: "python", starterCode: "def f(): pass", referenceSolution: "def f(): return 0", trustedDriver: "# py" },
        { language: "java", starterCode: "class Solution {}", referenceSolution: "class Solution {}", trustedDriver: "// java" },
      ],
      testCases: [{ isHidden: false, input: "1", expectedOutput: "1" }],
    });
    const r = await generateDsaProblemDraft(envWithFakeKey, {
      topicSlug: "sliding-window", difficulty: "intermediate", problemType: "real_world", scenarioCategory: "Cybersecurity",
    });
    assert.equal(r.ok, false);
    assert.equal(r.status, 502);
  });

  let createdProbId = null;
  let createdSlug = null;
  await run("5. Valid structured real-world draft persists in validation_pending (NEVER auto-published)", async () => {
    nextLlmText = "```json\n" + JSON.stringify({
      title: "Gateway Burst Rate Limiter Audit",
      realWorldScenario: "A cloud API gateway logs request timestamps (in ms) from tenant clients. Flag the peak number of requests arriving inside any sliding window W.",
      description: "Given request timestamps and window W, return maximum concurrent window count.",
      inputDescription: "Line 1: timestamps; Line 2: W.",
      outputDescription: "Single integer max count.",
      constraints: ["0 <= n <= 10^5", "0 <= W <= 10^6"],
      examples: [{ input: "1 2 3 10\n2", output: "3", explanation: "[1,3] holds 3 requests." }],
      hints: ["Sort timestamps.", "Use two pointers.", "Shrink left while diff > W.", "Track max(right-left+1)."],
      expectedTimeComplexity: "O(n log n)",
      expectedSpaceComplexity: "O(1)",
      tags: ["sliding-window", "rate-limiting"],
      comparisonMode: "whitespace_normalized",
      languages: [
        { language: "javascript", functionSignature: "function maxBurst(ts, w)", starterCode: "function maxBurst(ts, w) { return 0; }", trustedDriver: "console.log(0);", referenceSolution: "function maxBurst(ts, w) { return 0; }" },
        { language: "python", functionSignature: "def max_burst(ts, w)", starterCode: "def max_burst(ts, w): return 0", trustedDriver: "print(0)", referenceSolution: "def max_burst(ts, w): return 0" },
        { language: "java", functionSignature: "int maxBurst(int[] ts, int w)", starterCode: "class Solution { public int maxBurst(int[] ts, int w){ return 0; } }", trustedDriver: "class Main { public static void main(String[] a){} }", referenceSolution: "class Solution { public int maxBurst(int[] ts, int w){ return 0; } }" },
        { language: "cpp", functionSignature: "int maxBurst(vector<int>& ts, int w)", starterCode: "int maxBurst(vector<int>& ts, int w){ return 0; }", trustedDriver: "int main(){ return 0; }", referenceSolution: "int maxBurst(vector<int>& ts, int w){ return 0; }" },
      ],
      testCases: [
        { isHidden: false, category: "sample", input: "1 2 3 10\n2", expectedOutput: "3", explanation: "Window [1,3]." },
        { isHidden: false, category: "sample", input: "5 5 5\n0", expectedOutput: "3", explanation: "Exact duplicates." },
        { isHidden: true, category: "empty", input: "\n10", expectedOutput: "0", explanation: "Empty input." },
        { isHidden: true, category: "boundary", input: "42\n0", expectedOutput: "1", explanation: "Single element." },
        { isHidden: true, category: "edge", input: "1 100 200\n5", expectedOutput: "1", explanation: "All isolated." },
      ],
    }) + "\n```";

    const r = await generateDsaProblemDraft(envWithFakeKey, {
      topicSlug: "sliding-window", difficulty: "intermediate", problemType: "real_world", scenarioCategory: "Cloud Computing",
      learningObjective: "Sliding window over unsorted timestamps",
    });
    assert.equal(r.ok, true);
    assert.equal(r.status, "validation_pending");
    createdProbId = r.problemId;
    createdSlug = r.slug;

    // Verify NOT visible in public API
    const pubCheck = await repo.getPublicProblemBySlug(envWithFakeKey, createdSlug);
    assert.equal(pubCheck, null, "Unverified AI draft must NOT be publicly visible!");

    // Verify 4 language rows all is_verified = 0 and 5 test cases stored
    const langs = d1._sqlite.prepare("SELECT language, is_verified FROM dsa_problem_languages WHERE problem_id = ?").all(createdProbId);
    assert.equal(langs.length, 4);
    assert.ok(langs.every((l) => l.is_verified === 0));
    const tcs = d1._sqlite.prepare("SELECT COUNT(*) c FROM dsa_test_cases WHERE problem_id = ?").get(createdProbId).c;
    assert.equal(tcs, 5);

    // Verify visible in Admin Review queue
    const reviewList = await repo.listProblemsForAdminReview(envWithFakeKey, "validation_pending", 20);
    assert.ok(reviewList.some((p) => p.id === createdProbId));

    // Verify generation job transitioned to awaiting_review
    const job = d1._sqlite.prepare("SELECT status, problem_id FROM dsa_generation_jobs WHERE id = ?").get(r.jobId);
    assert.equal(job.status, "awaiting_review");
    assert.equal(job.problem_id, createdProbId);
  });

  await run("6. Admin /publish BEFORE /verify is blocked with 409 Conflict", async () => {
    const req = new Request(`http://localhost/api/admin/dsa/problems/${createdProbId}/publish`, {
      method: "POST",
      headers: { "x-admin-key": "test_admin_key_123456" },
    });
    const res = await app.fetch(req, envWithFakeKey);
    assert.equal(res.status, 409);
  });

  await run("7. /verify fails closed (503) when execution provider is disabled/unconfigured", async () => {
    const v = await verifyProblemReferenceSolutions(envWithFakeKey, createdProbId, "admin");
    assert.equal(v.ok, false);
    assert.equal(v.status, 503);
  });

  await run("8. Isolated daily quota (20/day) blocks 21st request with 429", async () => {
    const nowIso = new Date().toISOString();
    const stmt = d1._sqlite.prepare(
      "INSERT INTO dsa_generation_jobs (id, requested_by, topic_slug, difficulty, problem_type, status, provider_name, created_at, updated_at) VALUES (?, 'admin', 'arrays', 'beginner', 'standard', 'failed', 'gemini', ?, ?)"
    );
    for (let i = 0; i < 16; i++) stmt.run(`job_quota_${i}`, nowIso, nowIso);
    const r = await generateDsaProblemDraft(envWithFakeKey, {
      topicSlug: "arrays", difficulty: "beginner", problemType: "standard",
    });
    assert.equal(r.ok, false);
    assert.equal(r.status, 429);
  });
} finally {
  globalThis.fetch = origFetch;
}

console.log(JSON.stringify({
  suite: "AI Generation Workflow Verification (Intercepted LLM Boundary)",
  passed: results.length,
  failed: 0,
  liveGeminiCallStatus: "PENDING_OWNER_STAGING_ADMIN_KEY",
}, null, 2));
