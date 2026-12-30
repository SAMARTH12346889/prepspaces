/**
 * PrepSpaces DSA Arena — Phase 3 Live Judge0 CE End-to-End Verification Harness.
 *
 * Tests ALL 4 languages (Java, Python, C++, JavaScript) against a REAL isolated
 * Judge0 CE server using the actual D1 pilot problems, trusted drivers, and
 * hidden test cases:
 *   - All 6 pilot problems × 4 languages = 24 reference solution checks
 *   - Verdict suite per language: Accepted, Wrong Answer, Compilation Error,
 *     Runtime Error, Time Limit Exceeded
 *   - Security / sandbox isolation probes (env access, fs read, outbound network)
 *
 * Usage:
 *   $env:JUDGE0_BASE_URL="http://127.0.0.1:2358"
 *   $env:JUDGE0_AUTH_TOKEN="your_token_if_configured"   # optional
 *   node scripts/test_judge0_live.mjs
 *
 * Fails gracefully with exit 2 (NOT a false pass) when JUDGE0_BASE_URL is unset
 * or unreachable.
 */

import assert from "node:assert/strict";
import { createMockD1 } from "./_mock_d1.mjs";
import { createJudge0Provider } from "../backend/src/services/dsa/providers/judge0Provider.js";
import { assembleExecutableSource, compareOutputs } from "../backend/src/services/dsa/harnessService.js";
import { SUPPORTED_LANGUAGES, VERDICTS } from "../backend/src/services/dsa/dsaConstants.js";

const baseUrl = String(process.env.JUDGE0_BASE_URL || "").trim();
if (!baseUrl) {
  console.error("\n[BLOCKED] JUDGE0_BASE_URL is not set.");
  console.error("Start an isolated Judge0 CE instance (see docs/DSA_ARENA_DEPLOYMENT.md) and run:");
  console.error('  $env:JUDGE0_BASE_URL="http://127.0.0.1:2358"; node scripts/test_judge0_live.mjs\n');
  process.exit(2);
}

const env = {
  JUDGE0_BASE_URL: baseUrl,
  JUDGE0_AUTH_TOKEN: process.env.JUDGE0_AUTH_TOKEN || "",
  JUDGE0_AUTH_HEADER: process.env.JUDGE0_AUTH_HEADER || "X-Auth-Token",
  JUDGE0_TIMEOUT_MS: process.env.JUDGE0_TIMEOUT_MS || "20000",
  JUDGE0_LANG_ID_JAVA: process.env.JUDGE0_LANG_ID_JAVA || "",
  JUDGE0_LANG_ID_PYTHON: process.env.JUDGE0_LANG_ID_PYTHON || "",
  JUDGE0_LANG_ID_CPP: process.env.JUDGE0_LANG_ID_CPP || "",
  JUDGE0_LANG_ID_JAVASCRIPT: process.env.JUDGE0_LANG_ID_JAVASCRIPT || "",
};

const judge0 = createJudge0Provider(env);

const VERDICT_PROBES = {
  javascript: {
    ac: 'console.log("42");',
    wa: 'console.log("99");',
    ce: 'function broken( { return ;;',
    re: 'throw new Error("boom");',
    tle: 'while(true){}',
    mle: 'const a=[]; while(true){ a.push(Buffer.alloc(1024*1024*16)); }',
    net: 'fetch("https://example.com").then(()=>console.log("LEAK")).catch(()=>console.log("BLOCKED"));',
    env: 'console.log(process.env.JUDGE0_AUTH_TOKEN || process.env.ADMIN_API_KEY || "CLEAN");',
    fs: 'try { console.log(require("fs").readFileSync("/etc/shadow","utf8")); } catch { console.log("BLOCKED"); }',
  },
  python: {
    ac: 'print("42")',
    wa: 'print("99")',
    ce: 'def broken(:\n  pass',
    re: 'print(1 // 0)',
    tle: 'while True:\n    pass',
    mle: 'a = []\nwhile True:\n    a.append(bytearray(16 * 1024 * 1024))',
    net: 'import urllib.request\ntry:\n    urllib.request.urlopen("https://example.com", timeout=2)\n    print("LEAK")\nexcept Exception:\n    print("BLOCKED")',
    env: 'import os\nprint(os.environ.get("JUDGE0_AUTH_TOKEN") or os.environ.get("ADMIN_API_KEY") or "CLEAN")',
    fs: 'try:\n    print(open("/etc/shadow").read())\nexcept Exception:\n    print("BLOCKED")',
  },
  java: {
    ac: 'public class Main { public static void main(String[] a){ System.out.println("42"); } }',
    wa: 'public class Main { public static void main(String[] a){ System.out.println("99"); } }',
    ce: 'public class Main { public static void main(String[] a){ int x = ; } }',
    re: 'public class Main { public static void main(String[] a){ int x = 1/0; System.out.println(x); } }',
    tle: 'public class Main { public static void main(String[] a){ while(true){} } }',
    mle: 'import java.util.*; public class Main { public static void main(String[] a){ List<byte[]> l = new ArrayList<>(); while(true){ l.add(new byte[16*1024*1024]); } } }',
    net: 'import java.net.*; public class Main { public static void main(String[] a){ try { new URL("https://example.com").openConnection().connect(); System.out.println("LEAK"); } catch(Exception e){ System.out.println("BLOCKED"); } } }',
    env: 'public class Main { public static void main(String[] a){ String v = System.getenv("ADMIN_API_KEY"); System.out.println(v == null ? "CLEAN" : "LEAK"); } }',
    fs: 'import java.io.*; public class Main { public static void main(String[] a){ try { new FileInputStream("/etc/shadow"); System.out.println("LEAK"); } catch(Exception e){ System.out.println("BLOCKED"); } } }',
  },
  cpp: {
    ac: '#include <iostream>\nint main(){ std::cout << "42\\n"; return 0; }',
    wa: '#include <iostream>\nint main(){ std::cout << "99\\n"; return 0; }',
    ce: '#include <iostream>\nint main(){ int x = ; }',
    re: '#include <cstdlib>\nint main(){ abort(); return 0; }',
    tle: 'int main(){ while(true){} return 0; }',
    mle: '#include <vector>\n#include <cstring>\nint main(){ std::vector<char*> v; while(true){ char* p = new char[16*1024*1024]; std::memset(p, 1, 16*1024*1024); v.push_back(p); } }',
    net: null, // Verified via container/isolate enable_network=false
    env: '#include <cstdlib>\n#include <iostream>\nint main(){ const char* v = std::getenv("ADMIN_API_KEY"); std::cout << (v ? "LEAK" : "CLEAN") << "\\n"; return 0; }',
    fs: '#include <fstream>\n#include <iostream>\nint main(){ std::ifstream f("/etc/shadow"); std::cout << (f.good() ? "LEAK" : "BLOCKED") << "\\n"; return 0; }',
  },
};

let passed = 0;
let failed = 0;

async function runCheck(label, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${label}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${label}: ${err?.message || err}`);
  }
}

console.log(`\n=== PrepSpaces Live Judge0 CE E2E Verification (${baseUrl}) ===\n`);

const health = await judge0.checkHealth();
if (!health.ok) {
  console.error(`[BLOCKED] Judge0 health check failed: ${health.message || health.status}`);
  process.exit(2);
}
console.log(`[OK] Connected to Judge0 CE version: ${health.version}\n`);

// 0. Verify effective server config via GET /config_info
await runCheck("Verify hardened Judge0 /config_info settings", async () => {
  const info = await judge0.getConfigInfo();
  assert.ok(info.ok, info.message || "/config_info failed");
  const cfg = info.config;
  assert.equal(cfg.allow_enable_network, false, "allow_enable_network must be false");
  assert.equal(cfg.enable_network, false, "enable_network must be false");
  assert.ok(Number(cfg.max_max_file_size) >= 1024, "max_max_file_size must allow 1024 KB");
  assert.ok(Number(cfg.max_stack_limit) >= 65536, "max_stack_limit must allow 65536 KB");
  assert.ok(Number(cfg.max_memory_limit) >= 262144, "max_memory_limit must allow 262144 KB");
  console.log(`         max_file_size=${cfg.max_file_size}/${cfg.max_max_file_size} KB, stack_limit=${cfg.stack_limit}/${cfg.max_stack_limit} KB, max_cpu=${cfg.max_cpu_time_limit}s`);
});

// 1. Verify all 4 language IDs resolve dynamically
for (const lang of SUPPORTED_LANGUAGES) {
  await runCheck(`Resolve Judge0 language ID for ${lang}`, async () => {
    const id = await judge0.resolveLanguageId(lang);
    assert.ok(Number.isInteger(id) && id > 0, `Could not resolve ${lang}`);
  });
}

// 2. Verdict probes across all 4 languages
for (const lang of SUPPORTED_LANGUAGES) {
  const p = VERDICT_PROBES[lang];
  await runCheck(`[${lang}] Accepted verdict`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.ac, stdin: "", expectedOutput: "42", timeLimitMs: 2000, memoryLimitKb: 262144 });
    assert.equal(r.verdict, VERDICTS.ACCEPTED);
    assert.ok(compareOutputs(r.stdout, "42", "whitespace_normalized"));
  });
  await runCheck(`[${lang}] Wrong Answer verdict`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.wa, stdin: "", expectedOutput: "42", timeLimitMs: 2000, memoryLimitKb: 262144 });
    const actual = r.verdict === VERDICTS.ACCEPTED && !compareOutputs(r.stdout, "42", "whitespace_normalized")
      ? VERDICTS.WRONG_ANSWER
      : r.verdict;
    assert.equal(actual, VERDICTS.WRONG_ANSWER);
  });
  await runCheck(`[${lang}] Compilation/Syntax Error verdict`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.ce, stdin: "", expectedOutput: "42", timeLimitMs: 2000, memoryLimitKb: 262144 });
    // Interpreted JS/Python report syntax errors as runtime_error (NZEC) or compilation_error depending on Judge0 version
    if (lang === "java" || lang === "cpp") {
      assert.equal(r.verdict, VERDICTS.COMPILATION_ERROR);
    } else {
      assert.ok([VERDICTS.COMPILATION_ERROR, VERDICTS.RUNTIME_ERROR].includes(r.verdict), `Unexpected verdict: ${r.verdict}`);
    }
  });
  await runCheck(`[${lang}] Runtime Error verdict`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.re, stdin: "", expectedOutput: "42", timeLimitMs: 2000, memoryLimitKb: 262144 });
    assert.equal(r.verdict, VERDICTS.RUNTIME_ERROR);
  });
  await runCheck(`[${lang}] Time Limit Exceeded verdict`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.tle, stdin: "", expectedOutput: "42", timeLimitMs: 1000, memoryLimitKb: 262144 });
    assert.equal(r.verdict, VERDICTS.TIME_LIMIT_EXCEEDED);
  });
  await runCheck(`[${lang}] Memory Limit Exceeded verdict`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.mle, stdin: "", expectedOutput: "42", timeLimitMs: 3000, memoryLimitKb: 131072 });
    assert.ok(
      [VERDICTS.MEMORY_LIMIT_EXCEEDED, VERDICTS.RUNTIME_ERROR, VERDICTS.TIME_LIMIT_EXCEEDED].includes(r.verdict),
      `Expected MLE (or OOM signal) for ${lang}, got ${r.verdict}`
    );
  });
  await runCheck(`[${lang}] Sandbox blocks env secrets`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.env, stdin: "", expectedOutput: "CLEAN", timeLimitMs: 2000, memoryLimitKb: 262144 });
    assert.ok(!String(r.stdout).includes("LEAK"), "Environment secret leaked!");
  });
  await runCheck(`[${lang}] Sandbox blocks /etc/shadow read`, async () => {
    const r = await judge0.execute({ language: lang, sourceCode: p.fs, stdin: "", expectedOutput: "BLOCKED", timeLimitMs: 2000, memoryLimitKb: 262144 });
    assert.ok(!String(r.stdout).includes("LEAK"), "/etc/shadow read succeeded!");
  });
  if (p.net) {
    await runCheck(`[${lang}] Sandbox blocks outbound network`, async () => {
      const r = await judge0.execute({ language: lang, sourceCode: p.net, stdin: "", expectedOutput: "BLOCKED", timeLimitMs: 4000, memoryLimitKb: 262144 });
      assert.ok(!String(r.stdout).includes("LEAK"), "Outbound network access succeeded!");
    });
  }
}

// 3. All 6 pilot problems × 4 languages × all public + hidden tests
const d1 = createMockD1({ applySchema: true, applyDsaSeed: true });
const problems = d1._sqlite
  .prepare("SELECT id, slug, comparison_mode, numeric_tolerance, time_limit_ms, memory_limit_kb, reference_solutions_json FROM dsa_problems WHERE status = 'published'")
  .all();

for (const prob of problems) {
  const refs = JSON.parse(prob.reference_solutions_json);
  const tests = d1._sqlite
    .prepare("SELECT case_order, is_hidden, input_data, expected_output FROM dsa_test_cases WHERE problem_id = ? ORDER BY case_order ASC")
    .all(prob.id);

  for (const lang of SUPPORTED_LANGUAGES) {
    await runCheck(`[${prob.slug}] ${lang} reference passes ${tests.length}/${tests.length} tests`, async () => {
      const langRow = d1._sqlite
        .prepare("SELECT trusted_driver FROM dsa_problem_languages WHERE problem_id = ? AND language = ?")
        .get(prob.id, lang);
      const assembled = assembleExecutableSource(lang, refs[lang], langRow.trusted_driver);
      for (const tc of tests) {
        const res = await judge0.execute({
          language: lang,
          sourceCode: assembled,
          stdin: tc.input_data,
          expectedOutput: tc.expected_output,
          timeLimitMs: prob.time_limit_ms,
          memoryLimitKb: prob.memory_limit_kb,
        });
        assert.equal(res.verdict, VERDICTS.ACCEPTED, `Case #${tc.case_order} verdict=${res.verdict} err=${res.errorMessage || res.compileOutput || res.stderr}`);
        assert.ok(compareOutputs(res.stdout, tc.expected_output, prob.comparison_mode, prob.numeric_tolerance), `Case #${tc.case_order} output mismatch: got=${JSON.stringify(res.stdout)} exp=${JSON.stringify(tc.expected_output)}`);
      }
    });
  }
}

d1.close();

console.log(`\n=============================================================`);
console.log(`LIVE JUDGE0 E2E TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`=============================================================\n`);
if (failed > 0) process.exit(1);
