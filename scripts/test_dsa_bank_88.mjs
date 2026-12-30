/**
 * PrepSpaces DSA Arena — Phase 4 88-Problem Bank Integrity, JS Harness & Leakage Test.
 *
 * Applies migrations 0002–0007 into an isolated in-memory SQLite database (zero remote/prod calls),
 * verifies:
 *   1. Exact 22 topics × 4 problems = 88 problems (44 standard, 44 real_world, 22 per difficulty).
 *   2. Unique IDs, slugs, problem codes, and titles.
 *   3. Every problem has complete metadata, >=2 public samples, >=8 hidden tests, 4 hints,
 *      4 language templates, 4 trusted drivers, and 4 reference solutions.
 *   4. All 88 JavaScript reference solutions pass 100% of public + hidden test cases (881 cases).
 *   5. Validation status integrity: 88/88 'awaiting_execution_validation', 0 'execution_verified'.
 *   6. Repository API projection leakage check: listProblems() & getProblemBySlug() NEVER expose
 *      referenceSolutions, trustedDriver, or hidden test cases.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// Lightweight D1-compatible wrapper over node:sqlite for repository checks
function makeD1(db) {
  return {
    prepare(sql) {
      return {
        _params: [],
        bind(...params) {
          this._params = params;
          return this;
        },
        async first() {
          return db.prepare(sql).get(...this._params) ?? null;
        },
        async all() {
          return { results: db.prepare(sql).all(...this._params) };
        },
        async run() {
          const info = db.prepare(sql).run(...this._params);
          return { meta: { changes: Number(info.changes ?? 0) } };
        },
      };
    },
    async batch(stmts) {
      const out = [];
      for (const s of stmts) out.push(await s.run());
      return out;
    },
  };
}

const normalizeWs = (s) =>
  String(s ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .split("\n")
    .map((l) => l.trim().replace(/\s+/g, " "))
    .join("\n");

function runJs(refCode, driverCode, stdin) {
  let stdout = "";
  const EXIT = Symbol("EXIT");
  const ctx = {
    require: (mod) => {
      if (mod === "fs") return { readFileSync: () => String(stdin) };
      throw new Error(`Unexpected require('${mod}')`);
    },
    process: { exit: (code = 0) => { if (code !== 0) throw new Error(`process.exit(${code})`); throw EXIT; } },
    console: { log: (...args) => { stdout += args.join(" ") + "\n"; } },
    Map, Set, Array, Object, String, Number, BigInt, Boolean, Math, JSON, RegExp,
    Int32Array, Uint8Array, Float64Array, Infinity, NaN, isNaN, parseInt, parseFloat,
  };
  vm.createContext(ctx);
  try {
    vm.runInContext(`${refCode}\n;\n${driverCode}`, ctx, { timeout: 2000 });
  } catch (err) {
    if (err !== EXIT) throw err;
  }
  return stdout;
}

const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON;");
const migrations = [
  "0002_subscription_system.sql",
  "0003_kv_to_d1_storage.sql",
  "0004_dsa_arena.sql",
  "0005_dsa_seed_pilot_problems.sql",
  "0006_dsa_problem_validation_status.sql",
  "0007_dsa_seed_88_problems.sql",
];
for (const file of migrations) {
  db.exec(fs.readFileSync(path.join(root, "backend/migrations", file), "utf8"));
}

// 1. Counts & 22×4 balance
const topicCount = db.prepare("SELECT COUNT(*) c FROM dsa_topics").get().c;
const problemCount = db.prepare("SELECT COUNT(*) c FROM dsa_problems").get().c;
const langCount = db.prepare("SELECT COUNT(*) c FROM dsa_problem_languages").get().c;
const tcCount = db.prepare("SELECT COUNT(*) c FROM dsa_test_cases").get().c;
assert.equal(topicCount, 22, "Expected 22 topics");
assert.equal(problemCount, 88, "Expected 88 problems");
assert.equal(langCount, 352, "Expected 352 language rows (88x4)");
assert.ok(tcCount >= 880, `Expected >=880 test cases, got ${tcCount}`);

const byTopic = db.prepare(`
  SELECT t.slug,
         COUNT(p.id) AS total,
         SUM(CASE WHEN p.problem_type = 'standard' THEN 1 ELSE 0 END) AS std,
         SUM(CASE WHEN p.problem_type = 'real_world' THEN 1 ELSE 0 END) AS rw,
         SUM(CASE WHEN p.difficulty = 'beginner' THEN 1 ELSE 0 END) AS beg,
         SUM(CASE WHEN p.difficulty = 'intermediate' THEN 1 ELSE 0 END) AS inter,
         SUM(CASE WHEN p.difficulty = 'advanced' THEN 1 ELSE 0 END) AS adv,
         SUM(CASE WHEN p.difficulty = 'expert' THEN 1 ELSE 0 END) AS exp
  FROM dsa_topics t
  LEFT JOIN dsa_problems p ON p.primary_topic_id = t.id
  GROUP BY t.id
  ORDER BY t.sort_order
`).all();
assert.equal(byTopic.length, 22);
for (const r of byTopic) {
  assert.equal(r.total, 4, `${r.slug} total != 4`);
  assert.equal(r.std, 2, `${r.slug} standard != 2`);
  assert.equal(r.rw, 2, `${r.slug} real_world != 2`);
  assert.equal(r.beg, 1, `${r.slug} beginner != 1`);
  assert.equal(r.inter, 1, `${r.slug} intermediate != 1`);
  assert.equal(r.adv, 1, `${r.slug} advanced != 1`);
  assert.equal(r.exp, 1, `${r.slug} expert != 1`);
}

// 2. Uniqueness & validation status integrity
const uniq = db.prepare(`
  SELECT COUNT(DISTINCT id) ids, COUNT(DISTINCT slug) slugs,
         COUNT(DISTINCT problem_code) codes, COUNT(DISTINCT LOWER(title)) titles
  FROM dsa_problems
`).get();
assert.equal(uniq.ids, 88);
assert.equal(uniq.slugs, 88);
assert.equal(uniq.codes, 88);
assert.equal(uniq.titles, 88);

const awaiting = db.prepare("SELECT COUNT(*) c FROM dsa_problems WHERE validation_status='awaiting_execution_validation'").get().c;
const verified = db.prepare("SELECT COUNT(*) c FROM dsa_problems WHERE validation_status='execution_verified'").get().c;
const langVerified = db.prepare("SELECT COUNT(*) c FROM dsa_problem_languages WHERE is_verified = 1").get().c;
assert.equal(awaiting, 88, "All 88 problems must be awaiting_execution_validation");
assert.equal(verified, 0, "0 problems may be falsely marked execution_verified");
assert.equal(langVerified, 0, "0 language rows may be falsely marked is_verified=1 before Judge0");

// 3. Metadata completeness + execute ALL 88 JS reference solutions against ALL public + hidden tests
const allProblems = db.prepare(`
  SELECT p.*, l.trusted_driver
  FROM dsa_problems p
  JOIN dsa_problem_languages l ON l.problem_id = p.id AND l.language = 'javascript'
  ORDER BY p.problem_code
`).all();
assert.equal(allProblems.length, 88);

let jsPassed = 0;
let jsFailed = 0;
let pubTotal = 0;
let hidTotal = 0;

for (const p of allProblems) {
  assert.ok(p.description && p.description.length >= 25, `${p.problem_code}: description too short`);
  assert.ok(p.input_description && p.output_description, `${p.problem_code}: missing I/O specs`);
  const constraints = JSON.parse(p.constraints_json || "[]");
  const hints = JSON.parse(p.hints_json || "[]");
  const refs = JSON.parse(p.reference_solutions_json || "{}");
  assert.ok(constraints.length >= 2, `${p.problem_code}: need >=2 constraints`);
  assert.equal(hints.length, 4, `${p.problem_code}: need 4 hints`);
  for (const lang of ["javascript", "python", "java", "cpp"]) {
    assert.ok(refs[lang] && refs[lang].length > 10, `${p.problem_code}: missing ref solution for ${lang}`);
  }
  if (p.problem_type === "real_world") {
    assert.ok(p.scenario_category && p.real_world_scenario, `${p.problem_code}: real_world missing scenario`);
  }

  const tcs = db.prepare("SELECT id, is_hidden, input_data, expected_output FROM dsa_test_cases WHERE problem_id = ? ORDER BY case_order").all(p.id);
  const pub = tcs.filter((t) => t.is_hidden === 0);
  const hid = tcs.filter((t) => t.is_hidden === 1);
  pubTotal += pub.length;
  hidTotal += hid.length;
  assert.ok(pub.length >= 2, `${p.problem_code}: only ${pub.length} public tests`);
  assert.ok(hid.length >= 8, `${p.problem_code}: only ${hid.length} hidden tests`);

  for (const tc of tcs) {
    const got = runJs(refs.javascript, p.trusted_driver, tc.input_data);
    if (normalizeWs(got) === normalizeWs(tc.expected_output)) {
      jsPassed++;
    } else {
      jsFailed++;
      console.error(`FAIL ${p.problem_code} (${p.slug}) ${tc.id}: expected=${JSON.stringify(normalizeWs(tc.expected_output))} got=${JSON.stringify(normalizeWs(got))}`);
    }
  }
}
assert.equal(jsFailed, 0, `${jsFailed} JS test case(s) failed`);

// 4. Repository API projection + hidden-test / driver / reference solution leakage check
const repo = await import("../backend/src/repositories/dsaRepository.js");
const d1 = makeD1(db);

const env = { SUBSCRIPTIONS_DB: d1 };

// Paginate all 88 problems via listPublishedProblems()
const page1 = await repo.listPublishedProblems(env, { page: 1, pageSize: 50 });
const page2 = await repo.listPublishedProblems(env, { page: 2, pageSize: 50 });
assert.equal(page1.pagination.total, 88);
assert.equal(page1.items.length, 50);
assert.equal(page2.items.length, 38);

const rawListJson = JSON.stringify([...page1.items, ...page2.items]);
assert.ok(!rawListJson.includes("referenceSolutions"), "List leaked referenceSolutions");
assert.ok(!rawListJson.includes("trustedDriver"), "List leaked trustedDriver");
assert.ok(!rawListJson.includes("reference_solutions_json"), "List leaked reference_solutions_json");
assert.ok(!rawListJson.includes("trusted_driver"), "List leaked trusted_driver");

// Check filters
const rwFiltered = await repo.listPublishedProblems(env, { type: "real_world", page: 1, pageSize: 50 });
assert.equal(rwFiltered.pagination.total, 44);
const expFiltered = await repo.listPublishedProblems(env, { difficulty: "expert", page: 1, pageSize: 50 });
assert.equal(expFiltered.pagination.total, 22);
const topicFiltered = await repo.listPublishedProblems(env, { topic: "dynamic-programming", page: 1, pageSize: 50 });
assert.ok(topicFiltered.pagination.total >= 4, `Expected >=4 DP problems (primary + related), got ${topicFiltered.pagination.total}`);
assert.equal(topicFiltered.items.filter((i) => i.topicSlug === "dynamic-programming").length, 4);

// Detail check for ALL 88 slugs: ZERO leakage of hidden tests, trusted drivers, or reference solutions
for (const p of allProblems) {
  const detail = await repo.getPublicProblemBySlug(env, p.slug);
  assert.ok(detail, `Missing detail for ${p.slug}`);
  assert.equal(detail.validationStatus, "awaiting_execution_validation");
  assert.deepEqual(detail.validatedLanguages, ["javascript"]);
  const serialized = JSON.stringify(detail);
  assert.ok(!serialized.includes("trustedDriver") && !serialized.includes("trusted_driver"), `${p.slug} leaked trustedDriver`);
  assert.ok(!serialized.includes("referenceSolutions") && !serialized.includes("reference_solutions_json"), `${p.slug} leaked referenceSolutions`);
  // Verify NO hidden test IDs appear in public samples
  const hiddenIds = db.prepare("SELECT id FROM dsa_test_cases WHERE problem_id = ? AND is_hidden = 1").all(p.id).map((r) => r.id);
  for (const hid of hiddenIds) {
    assert.ok(!serialized.includes(`"${hid}"`), `${p.slug} leaked hidden test ID ${hid}`);
  }
  assert.ok(Array.isArray(detail.publicTestCases) && detail.publicTestCases.length >= 2, `${p.slug} missing publicTestCases`);
  assert.equal(detail.hintCount, 4, `${p.slug} hintCount != 4`);
}

console.log(JSON.stringify({
  status: "PASS",
  topics: topicCount,
  problems: problemCount,
  languages: langCount,
  testCases: { total: tcCount, public: pubTotal, hidden: hidTotal },
  jsExecutedLive: { passed: jsPassed, failed: jsFailed },
  validationStatus: { awaiting_execution_validation: awaiting, execution_verified: verified, lang_is_verified: langVerified },
  filtersVerified: { real_world: rwFiltered.pagination.total, expert: expFiltered.pagination.total, dynamic_programming: topicFiltered.pagination.total },
  leakageChecks: "88/88 CLEAN (0 hidden test IDs, 0 drivers, 0 reference solutions exposed)",
}, null, 2));
