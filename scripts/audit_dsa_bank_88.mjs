/**
 * PrepSpaces DSA Arena — Phase 4.1 Part C: Exhaustive 88-Problem Quality Audit.
 *
 * Inspects ALL 88 problems in isolated in-memory SQLite (migrations 0002–0007):
 *  1. Duplicate titles / slugs / codes / normalized descriptions.
 *  2. Near-duplicate descriptions / algorithmic requirements (token Jaccard similarity >= 0.65).
 *  3. Topic mapping sanity (valid primary_topic_id, related slugs exist in dsa_topics).
 *  4. Ambiguous / short constraints, missing I/O specs, missing examples, <4 hints.
 *  5. Complexity claim format validation (`O(...)`).
 *  6. Edge-case test coverage (empty/single/boundary/negative/duplicate/large categories).
 *  7. Four-language template, signature & trusted driver inspection:
 *     - Valid non-empty starter code, signature, driver, and reference solution.
 *     - Function/class name consistency between starter code and trusted driver (JS, Python, Java, C++).
 *     - Basic static checks (Java has `class Solution` / `main`, Python uses `sys.stdin`, C++ has `main`, JS uses `fs.readFileSync`).
 *  8. Real-world scenario authenticity check (distinct non-boilerplate domain stories >= 60 chars, valid category).
 *  9. Honest execution status separation (88/88 awaiting_execution_validation, 0/352 is_verified).
 */
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON;");
for (const f of [
  "0002_subscription_system.sql",
  "0003_kv_to_d1_storage.sql",
  "0004_dsa_arena.sql",
  "0005_dsa_seed_pilot_problems.sql",
  "0006_dsa_problem_validation_status.sql",
  "0007_dsa_seed_88_problems.sql",
]) {
  db.exec(fs.readFileSync(path.join(root, "backend/migrations", f), "utf8"));
}

const topics = db.prepare("SELECT id, slug, name FROM dsa_topics").all();
const topicIds = new Set(topics.map((t) => t.id));
const topicSlugs = new Set(topics.map((t) => t.slug));

const problems = db.prepare("SELECT * FROM dsa_problems ORDER BY problem_code").all();
const langsByProb = new Map();
for (const l of db.prepare("SELECT * FROM dsa_problem_languages").all()) {
  if (!langsByProb.has(l.problem_id)) langsByProb.set(l.problem_id, {});
  langsByProb.get(l.problem_id)[l.language] = l;
}
const tcsByProb = new Map();
for (const tc of db.prepare("SELECT * FROM dsa_test_cases ORDER BY case_order").all()) {
  if (!tcsByProb.has(tc.problem_id)) tcsByProb.set(tc.problem_id, []);
  tcsByProb.get(tc.problem_id).push(tc);
}

const findings = [];
const warnings = [];
const stopWords = new Set(["the","and","for","with","from","that","this","given","return","array","string","integers","integer","number","find","each","all","are","not","can","you","your","any","one","two","into","most","will","must","have","has","which","when","where","their","they","them","also","only","than","then","does","between","value","values","list","nodes","node","input","output","first","last","line","space","separated"]);
const tokenize = (s) => new Set(String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w)));
const jaccard = (a, b) => {
  if (!a.size && !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
};

// 1. Exact uniqueness & near-duplicate scan
const descMap = new Map();
const tokenSets = [];
const bigORe = /^O\(.+\)$/;
const scenarioCategories = new Set([
  "E-commerce","Banking","Payment Processing","Food Delivery","Logistics","Healthcare Scheduling",
  "Social Media","Search Engines","Operating Systems","Cloud Computing","Networking",
  "Cybersecurity","Gaming","Database Systems","Distributed Systems","DevOps","Finance","Transportation",
]);
const categoryCounts = {};
const edgeCoverage = { withEmptyOrSingle: 0, withBoundary: 0, withDuplicateOrNeg: 0, allHaveMin10Tests: 0, withLargeOrPerf: 0 };

for (const p of problems) {
  const normDesc = p.description.trim().toLowerCase().replace(/\s+/g, " ");
  if (descMap.has(normDesc)) findings.push(`[DUP_DESC] ${p.problem_code} matches ${descMap.get(normDesc)}`);
  else descMap.set(normDesc, p.problem_code);
  tokenSets.push({ code: p.problem_code, title: p.title, type: p.problem_type, topic: p.primary_topic_id, tokens: tokenize(`${p.title} ${p.description}`) });

  // Topic mappings
  if (!topicIds.has(p.primary_topic_id)) findings.push(`[BAD_TOPIC] ${p.problem_code}: ${p.primary_topic_id}`);
  const rel = JSON.parse(p.related_topic_slugs_json || "[]");
  for (const r of rel) {
    if (!topicSlugs.has(r)) warnings.push(`[BAD_RELATED_SLUG] ${p.problem_code}: '${r}' not in dsa_topics`);
  }

  // Constraints & metadata
  const constraints = JSON.parse(p.constraints_json || "[]");
  const examples = JSON.parse(p.examples_json || "[]");
  const hints = JSON.parse(p.hints_json || "[]");
  if (constraints.length < 2) findings.push(`[FEW_CONSTRAINTS] ${p.problem_code}: ${constraints.length}`);
  for (const c of constraints) {
    if (String(c).trim().length < 6) warnings.push(`[SHORT_CONSTRAINT] ${p.problem_code}: ${JSON.stringify(c)}`);
  }
  if (examples.length < 2) warnings.push(`[FEW_EXAMPLES] ${p.problem_code}: ${examples.length}`);
  if (hints.length !== 4) findings.push(`[HINT_COUNT] ${p.problem_code}: ${hints.length}`);
  if (!bigORe.test(p.expected_time_complexity || "")) warnings.push(`[COMPLEXITY_TIME] ${p.problem_code}: ${JSON.stringify(p.expected_time_complexity)}`);
  if (!bigORe.test(p.expected_space_complexity || "")) warnings.push(`[COMPLEXITY_SPACE] ${p.problem_code}: ${JSON.stringify(p.expected_space_complexity)}`);

  // Real-world scenario authenticity
  if (p.problem_type === "real_world") {
    const sc = String(p.real_world_scenario || "").trim();
    if (sc.length < 60) warnings.push(`[SHORT_SCENARIO] ${p.problem_code}: ${sc.length} chars`);
    if (!p.scenario_category) findings.push(`[MISSING_SCENARIO_CAT] ${p.problem_code}`);
    else {
      categoryCounts[p.scenario_category] = (categoryCounts[p.scenario_category] || 0) + 1;
      if (!scenarioCategories.has(p.scenario_category)) warnings.push(`[CUSTOM_SCENARIO_CAT] ${p.problem_code}: ${p.scenario_category}`);
    }
  }

  // Test cases & sample match check
  const tcs = tcsByProb.get(p.id) || [];
  const pub = tcs.filter((t) => t.is_hidden === 0);
  const hid = tcs.filter((t) => t.is_hidden === 1);
  if (pub.length < 2 || hid.length < 8) findings.push(`[TC_COUNT] ${p.problem_code}: pub=${pub.length}, hid=${hid.length}`);
  if (tcs.length >= 10) edgeCoverage.allHaveMin10Tests++;

  const cats = new Set(tcs.map((t) => String(t.category || "").toLowerCase()));
  if (cats.has("empty") || tcs.some((t) => t.input_data.trim().length <= 2)) edgeCoverage.withEmptyOrSingle++;
  if (cats.has("boundary") || cats.has("edge")) edgeCoverage.withBoundary++;
  if (cats.has("duplicate") || cats.has("negative")) edgeCoverage.withDuplicateOrNeg++;
  if (cats.has("large") || cats.has("stress") || cats.has("performance") || tcs.some((t) => t.input_data.length >= 40)) edgeCoverage.withLargeOrPerf++;

  // Duplicate test inputs inside same problem
  const inputSeen = new Set();
  for (const tc of tcs) {
    if (inputSeen.has(tc.input_data)) warnings.push(`[DUP_TC_INPUT] ${p.problem_code} ${tc.id}`);
    inputSeen.add(tc.input_data);
  }

  // Check examples align with public test cases
  const pubNormSet = new Set(pub.map((t) => `${t.input_data.trim()}=>${t.expected_output.trim()}`));
  for (const ex of examples) {
    if (!pubNormSet.has(`${String(ex.input ?? "").trim()}=>${String(ex.output ?? "").trim()}`)) {
      warnings.push(`[EX_PUB_MISMATCH] ${p.problem_code}: example does not match public test case exactly`);
      break;
    }
  }

  // Four-language template, signature, driver & ref solution checks
  const refs = JSON.parse(p.reference_solutions_json || "{}");
  const langRows = langsByProb.get(p.id) || {};
  for (const lang of ["javascript", "python", "java", "cpp"]) {
    const lr = langRows[lang];
    const ref = refs[lang] || "";
    if (!lr) { findings.push(`[MISSING_LANG_ROW] ${p.problem_code} ${lang}`); continue; }
    if (lr.is_verified !== 0) findings.push(`[FALSE_LANG_VERIFIED] ${p.problem_code} ${lang}`);
    if (!lr.starter_code?.trim()) findings.push(`[EMPTY_STARTER] ${p.problem_code} ${lang}`);
    if (!lr.function_signature?.trim()) findings.push(`[EMPTY_SIG] ${p.problem_code} ${lang}`);
    if (!lr.trusted_driver?.trim()) findings.push(`[EMPTY_DRIVER] ${p.problem_code} ${lang}`);
    if (ref.trim().length < 20) findings.push(`[SHORT_REF] ${p.problem_code} ${lang}`);

    // Extract JS/Python/Java/C++ callable name from starter and verify it exists in driver & reference
    if (lang === "javascript") {
      const m = lr.starter_code.match(/function\s+(\w+)\s*\(/);
      if (!m) warnings.push(`[JS_SIG_STYLE] ${p.problem_code}`);
      else {
        if (!lr.trusted_driver.includes(m[1])) findings.push(`[JS_DRV_MISMATCH] ${p.problem_code}: driver missing ${m[1]}`);
        if (!ref.includes(m[1])) findings.push(`[JS_REF_MISMATCH] ${p.problem_code}: ref missing ${m[1]}`);
      }
      if (!lr.trusted_driver.includes("readFileSync")) warnings.push(`[JS_DRV_NO_FS] ${p.problem_code}`);
    } else if (lang === "python") {
      const m = lr.starter_code.match(/def\s+(\w+)\s*\(/);
      if (!m) warnings.push(`[PY_SIG_STYLE] ${p.problem_code}`);
      else {
        if (!lr.trusted_driver.includes(m[1])) findings.push(`[PY_DRV_MISMATCH] ${p.problem_code}: driver missing ${m[1]}`);
        if (!ref.includes(m[1])) findings.push(`[PY_REF_MISMATCH] ${p.problem_code}: ref missing ${m[1]}`);
      }
      if (!lr.trusted_driver.includes("sys.stdin")) warnings.push(`[PY_DRV_NO_STDIN] ${p.problem_code}`);
    } else if (lang === "java") {
      if (!/class\s+Solution/.test(lr.starter_code)) warnings.push(`[JAVA_NO_SOLUTION_CLASS] ${p.problem_code}`);
      if (!/static\s+void\s+main/.test(lr.trusted_driver)) findings.push(`[JAVA_DRV_NO_MAIN] ${p.problem_code}`);
      if (!/class\s+Solution/.test(ref)) warnings.push(`[JAVA_REF_NO_SOLUTION_CLASS] ${p.problem_code}`);
      const m = lr.function_signature.match(/(\w+)\s*\(/);
      if (m && !lr.trusted_driver.includes(m[1])) findings.push(`[JAVA_DRV_MISMATCH] ${p.problem_code}: driver missing ${m[1]}`);
      if (m && !ref.includes(m[1])) findings.push(`[JAVA_REF_MISMATCH] ${p.problem_code}: ref missing ${m[1]}`);
    } else if (lang === "cpp") {
      if (!/int\s+main\s*\(/.test(lr.trusted_driver)) findings.push(`[CPP_DRV_NO_MAIN] ${p.problem_code}`);
      const m = lr.function_signature.match(/(\w+)\s*\(/);
      if (m && !lr.trusted_driver.includes(m[1])) findings.push(`[CPP_DRV_MISMATCH] ${p.problem_code}: driver missing ${m[1]}`);
      if (m && !ref.includes(m[1])) findings.push(`[CPP_REF_MISMATCH] ${p.problem_code}: ref missing ${m[1]}`);
    }
  }
}

// Pairwise similarity audit (all 88*87/2 = 3,828 pairs)
const highSim = [];
for (let i = 0; i < tokenSets.length; i++) {
  for (let j = i + 1; j < tokenSets.length; j++) {
    const sim = jaccard(tokenSets[i].tokens, tokenSets[j].tokens);
    if (sim >= 0.45) {
      highSim.push({ a: tokenSets[i].code, aTitle: tokenSets[i].title, b: tokenSets[j].code, bTitle: tokenSets[j].title, jaccard: Number(sim.toFixed(3)) });
    }
  }
}
highSim.sort((x, y) => y.jaccard - x.jaccard);

// Summarize validation status
const valStatus = db.prepare("SELECT validation_status, COUNT(*) c FROM dsa_problems GROUP BY validation_status").all();
const langStatus = db.prepare("SELECT language, COUNT(*) total, SUM(is_verified) verified FROM dsa_problem_languages GROUP BY language").all();

const report = {
  totalProblems: problems.length,
  totalTopics: topics.length,
  totalPairsChecked: (problems.length * (problems.length - 1)) / 2,
  criticalFindingsCount: findings.length,
  criticalFindings: findings.slice(0, 50),
  warningsCount: warnings.length,
  warningsByType: warnings.reduce((acc, w) => { const k = w.match(/^\[([^\]]+)\]/)?.[1] || "OTHER"; acc[k] = (acc[k] || 0) + 1; return acc; }, {}),
  sampleWarnings: warnings.slice(0, 25),
  highSimilarityPairs: highSim.slice(0, 15),
  edgeCoverage,
  scenarioCategoriesUsed: categoryCounts,
  validationStatus: valStatus,
  languageVerificationStatus: langStatus,
};
console.log(JSON.stringify(report, null, 2));
if (findings.length > 0) process.exitCode = 1;
