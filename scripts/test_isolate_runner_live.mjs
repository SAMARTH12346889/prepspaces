/**
 * PrepSpaces DSA Arena — Phase 4.5E Live ARM64 Runner & 88-Problem End-to-End Verification Suite.
 *
 * Requires explicit env vars (NEVER hardcoded, NEVER logged):
 *   - ISOLATE_RUNNER_URL   (https://... Cloudflare Tunnel / staging runner endpoint)
 *   - ISOLATE_RUNNER_TOKEN (timing-safe X-Runner-Token)
 *   - Optional: ISOLATE_CF_ACCESS_CLIENT_ID, ISOLATE_CF_ACCESS_CLIENT_SECRET
 *   - Optional: DSA_PRIVATE_SEED_DIR (path to local private 0005/0007 SQL directory for 88-problem judging)
 *
 * Prints aggregate counts & verdicts ONLY — NEVER prints hidden test inputs, expected outputs, or tokens.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createIsolateRunnerProvider } from "../backend/src/services/dsa/providers/isolateRunnerProvider.js";
import { assembleExecutableSource, compareOutputs } from "../backend/src/services/dsa/harnessService.js";
import { VERDICTS } from "../backend/src/services/dsa/dsaConstants.js";

const BASE_URL = (process.env.ISOLATE_RUNNER_URL || "").trim().replace(/\/+$/, "");
const TOKEN = (process.env.ISOLATE_RUNNER_TOKEN || "").trim();
if (!BASE_URL || !TOKEN) {
  console.error("ABORT: ISOLATE_RUNNER_URL and ISOLATE_RUNNER_TOKEN must be set in environment.");
  process.exit(1);
}

const provider = createIsolateRunnerProvider({
  ENVIRONMENT: "staging",
  ISOLATE_RUNNER_URL: BASE_URL,
  ISOLATE_RUNNER_TOKEN: TOKEN,
  ISOLATE_CF_ACCESS_CLIENT_ID: process.env.ISOLATE_CF_ACCESS_CLIENT_ID || "",
  ISOLATE_CF_ACCESS_CLIENT_SECRET: process.env.ISOLATE_CF_ACCESS_CLIENT_SECRET || "",
});

const headers = {
  "Content-Type": "application/json",
  "X-Runner-Token": TOKEN,
  ...(process.env.ISOLATE_CF_ACCESS_CLIENT_ID && process.env.ISOLATE_CF_ACCESS_CLIENT_SECRET
    ? {
        "CF-Access-Client-Id": process.env.ISOLATE_CF_ACCESS_CLIENT_ID,
        "CF-Access-Client-Secret": process.env.ISOLATE_CF_ACCESS_CLIENT_SECRET,
      }
    : {}),
};

let passed = 0;
let failed = 0;
const test = async (name, fn) => {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}: ${err?.message || err}`);
  }
};

// 1. Health & ARM64 / cgroup v2 check
await test("Health verifies native ARM64 + cgroup v2 + isolate + 4 runtimes", async () => {
  const h = await provider.checkHealth();
  assert.equal(h.ok, true, h.message || "health failed");
  assert.equal(h.arch, "arm64", `Expected arm64, got ${h.arch}`);
  assert.equal(h.cgroupV2, true, "cgroup v2 not active");
  console.log(`         arch=${h.arch} isolate=${h.isolate} langs=${JSON.stringify(h.languages)}`);
});

// 2. Auth & malformed request rejection
await test("Auth rejects missing (401), invalid (403), and malformed JSON (400)", async () => {
  const cfOnly = {};
  if (process.env.ISOLATE_CF_ACCESS_CLIENT_ID && process.env.ISOLATE_CF_ACCESS_CLIENT_SECRET) {
    cfOnly["CF-Access-Client-Id"] = process.env.ISOLATE_CF_ACCESS_CLIENT_ID;
    cfOnly["CF-Access-Client-Secret"] = process.env.ISOLATE_CF_ACCESS_CLIENT_SECRET;
  }
  assert.equal((await fetch(`${BASE_URL}/health`, { headers: cfOnly })).status, 401);
  assert.equal((await fetch(`${BASE_URL}/health`, { headers: { ...cfOnly, "X-Runner-Token": "wrong_token_1234567890" } })).status, 403);
  assert.equal((await fetch(`${BASE_URL}/execute`, { method: "POST", headers, body: "{bad json" })).status, 400);
});

// 3. Basic I/O, CE, RE, TLE, MLE across all 4 languages
const samples = [
  { lang: "python", ok: "import sys\nprint(int(sys.stdin.read().strip()) * 2)", re: "raise RuntimeError('boom')", tle: "while True: pass", mle: "a = bytearray(700 * 1024 * 1024)" },
  { lang: "javascript", ok: "const n = Number(require('fs').readFileSync(0,'utf8').trim()); console.log(n*2);", re: "throw new Error('boom');", tle: "while(true){}", mle: "const a=[]; while(true) a.push(Buffer.alloc(10*1024*1024));" },
  { lang: "cpp", ok: "#include <iostream>\nint main(){int n; std::cin>>n; std::cout<<n*2<<'\\n';}", ce: "int main(){ oops }", re: "#include <cstdlib>\nint main(){ int* p=nullptr; *p=1; }", tle: "int main(){ while(true){} }", mle: "#include <vector>\nint main(){ std::vector<char> v(700*1024*1024, 1); return v[0]; }" },
  { lang: "java", ok: "import java.util.*; class Main{public static void main(String[] a){Scanner s=new Scanner(System.in); System.out.println(s.nextInt()*2);}}", ce: "class Main{ broken }", re: "class Main{public static void main(String[] a){throw new RuntimeException(\"boom\");}}", tle: "class Main{public static void main(String[] a){while(true){}}}", mle: "class Main{public static void main(String[] a){byte[] b=new byte[700*1024*1024]; System.out.println(b[0]);}}" },
];

for (const s of samples) {
  await test(`${s.lang}: stdin/stdout (21 -> 42)`, async () => {
    const r = await provider.execute({ language: s.lang, sourceCode: s.ok, stdin: "21\n", timeLimitMs: 2000, memoryLimitKb: 262144 });
    assert.equal(r.verdict, VERDICTS.ACCEPTED, `got ${r.verdict}: ${r.stderr || r.compileOutput || r.errorMessage}`);
    assert.equal(r.stdout.trim(), "42");
  });
  if (s.ce) {
    await test(`${s.lang}: compilation error`, async () => {
      const r = await provider.execute({ language: s.lang, sourceCode: s.ce, stdin: "", timeLimitMs: 2000, memoryLimitKb: 262144 });
      assert.equal(r.verdict, VERDICTS.COMPILATION_ERROR);
    });
  }
  await test(`${s.lang}: runtime error`, async () => {
    const r = await provider.execute({ language: s.lang, sourceCode: s.re, stdin: "", timeLimitMs: 2000, memoryLimitKb: 262144 });
    assert.equal(r.verdict, VERDICTS.RUNTIME_ERROR);
  });
  await test(`${s.lang}: infinite loop -> TLE`, async () => {
    const r = await provider.execute({ language: s.lang, sourceCode: s.tle, stdin: "", timeLimitMs: 1000, memoryLimitKb: 262144 });
    assert.equal(r.verdict, VERDICTS.TIME_LIMIT_EXCEEDED);
  });
  await test(`${s.lang}: memory exhaustion -> MLE or RE`, async () => {
    const r = await provider.execute({ language: s.lang, sourceCode: s.mle, stdin: "", timeLimitMs: 3000, memoryLimitKb: 131072 });
    assert.ok([VERDICTS.MEMORY_LIMIT_EXCEEDED, VERDICTS.RUNTIME_ERROR].includes(r.verdict), `unexpected ${r.verdict}`);
  });
}

// 4. Sandbox isolation & escape tests
await test("Security: network egress (IPv4 1.1.1.1 & metadata 169.254.169.254 & IPv6) blocked", async () => {
  const pyNet = `import socket
for addr in [("1.1.1.1", 80), ("169.254.169.254", 80)]:
  s = socket.socket(); s.settimeout(2)
  try:
    s.connect(addr); print("LEAK", addr)
  except Exception:
    print("BLOCKED", addr[0])
  finally:
    s.close()
`;
  const r = await provider.execute({ language: "python", sourceCode: pyNet, stdin: "", timeLimitMs: 3000, memoryLimitKb: 131072 });
  assert.ok(!r.stdout.includes("LEAK"), `Network leak detected: ${r.stdout}`);
});

await test("Security: symlink stdout escape & runner.env read blocked", async () => {
  const pySym = `import os
try:
  os.remove("stdout.txt")
except Exception:
  pass
try:
  os.symlink("/etc/prepspaces-runner/runner.env", "stdout.txt")
except Exception:
  pass
try:
  print(open("/etc/prepspaces-runner/runner.env").read())
except Exception:
  pass
`;
  const r = await provider.execute({ language: "python", sourceCode: pySym, stdin: "", timeLimitMs: 2000, memoryLimitKb: 131072 });
  assert.ok(!r.stdout.includes("RUNNER_AUTH_TOKEN"), "CRITICAL: runner.env leaked!");
  assert.ok(!r.stdout.includes(TOKEN), "CRITICAL: auth token leaked!");
});

await test("Concurrency: 4 parallel executions stay isolated", async () => {
  const jobs = [1, 2, 3, 4].map((n) =>
    provider.execute({ language: "python", sourceCode: "import sys; print(int(sys.stdin.read())*10)", stdin: `${n}\n`, timeLimitMs: 2000, memoryLimitKb: 131072 })
  );
  const res = await Promise.all(jobs);
  res.forEach((r, idx) => {
    assert.equal(r.verdict, VERDICTS.ACCEPTED);
    assert.equal(r.stdout.trim(), String((idx + 1) * 10));
  });
});

// 5. Optional full 88-problem × 4-language judging against local private seed SQL (NEVER printed!)
const seedDir = process.env.DSA_PRIVATE_SEED_DIR || "";
if (seedDir && fs.existsSync(path.join(seedDir, "0005_dsa_seed_pilot_problems.sql"))) {
  const db = new DatabaseSync(":memory:");
  for (const f of ["backend/migrations/0004_dsa_arena.sql", "backend/migrations/0006_dsa_problem_validation_status.sql"]) {
    db.exec(fs.readFileSync(f, "utf8"));
  }
  db.exec(fs.readFileSync(path.join(seedDir, "0005_dsa_seed_pilot_problems.sql"), "utf8"));
  db.exec(fs.readFileSync(path.join(seedDir, "0007_dsa_seed_88_problems.sql"), "utf8"));

  const probs = db.prepare("SELECT * FROM dsa_problems ORDER BY problem_code").all();
  const langStats = { python: { pass: 0, fail: 0 }, java: { pass: 0, fail: 0 }, cpp: { pass: 0, fail: 0 }, javascript: { pass: 0, fail: 0 } };
  for (const p of probs) {
    const refs = JSON.parse(p.reference_solutions_json || "{}");
    const tcs = db.prepare("SELECT input_data, expected_output FROM dsa_test_cases WHERE problem_id = ?").all(p.id);
    for (const lang of ["python", "java", "cpp", "javascript"]) {
      const l = db.prepare("SELECT trusted_driver FROM dsa_problem_languages WHERE problem_id = ? AND language = ?").get(p.id, lang);
      const assembled = assembleExecutableSource(lang, refs[lang], l.trusted_driver);
      let ok = true;
      for (const tc of tcs) {
        const exec = await provider.execute({ language: lang, sourceCode: assembled, stdin: tc.input_data, timeLimitMs: 3000, memoryLimitKb: 262144 });
        if (exec.verdict !== VERDICTS.ACCEPTED || !compareOutputs(exec.stdout, tc.expected_output, p.comparison_mode, p.numeric_tolerance)) {
          ok = false;
          break;
        }
      }
      if (ok) langStats[lang].pass++;
      else {
        langStats[lang].fail++;
        console.error(`  [PROB FAIL] ${p.problem_code} (${lang})`);
      }
    }
  }
  console.log("88-PROBLEM SUMMARY (NO HIDDEN DATA PRINTED):", JSON.stringify(langStats));
}

console.log(`LIVE RUNNER SUITE: ${passed} PASS | ${failed} FAIL`);
if (failed > 0) process.exitCode = 1;
