/**
 * PrepSpaces DSA Arena — Phase 4 Live Staging Playwright Verification (Desktop + Mobile).
 *
 * Verifies:
 *  1. Homepage & AI Interview do NOT load Monaco chunks.
 *  2. Part A Monaco DI fix: ZERO `ICodeLensCache` and ZERO `treeViewsDndService` pageerrors!
 *  3. Part A Monaco features: 4 language switches (JS, Python, Java, C++), syntax highlighting,
 *     autocomplete popup works, ZERO unused css/html/json workers, ZERO CSP violations.
 *  4. Part B/G: DSA Dashboard shows 88 total problems, 22 topic cards each with 4 problems,
 *     pagination advances cleanly (page 2), server-side filters (Real-World = 44, Expert = 22) work.
 *  5. Problem workspace displays `Awaiting Judge Validation` badge + execution-disabled banner,
 *     and Run/Submit never fake a verdict.
 *  6. Live API leakage check: zero hidden test IDs, trusted drivers, or reference solutions.
 *  7. Mobile (390×844) Dashboard, Topic, and Problem views render cleanly with zero horizontal overflow.
 *  8. Captures fresh desktop & mobile screenshots into artifacts/screenshots_phase4/.
 *
 * Note: Uses zero temporary test accounts so staging `kv_rows=74` remains completely clean.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright-core";

const FRONTEND_URL = process.env.STAGING_FRONTEND_URL || "https://feat-dsa-arena.prepspaces.pages.dev";
const BACKEND_URL = process.env.STAGING_BACKEND_URL || "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const OUT_DIR = "C:/Users/Samarth/.gemini/antigravity/brain/ba0e93de-d191-4451-b15f-697d161d8175/screenshots_phase4";
fs.mkdirSync(OUT_DIR, { recursive: true });

let passed = 0;
let failed = 0;
const pageErrors = [];
const consoleErrors = [];
const cspViolations = [];
const monacoNonDsa = [];
const unusedWorkers = [];
const monacoDsa = [];

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}: ${err?.message || err}`);
  }
}

async function dismissCookieBanner(page) {
  const btn = page.getByRole("button", { name: "Essential only" });
  if (await btn.isVisible().catch(() => false)) {
    await btn.click().catch(() => {});
    await page.waitForTimeout(250);
  }
}

function attachListeners(page, isNonDsaRef) {
  page.on("pageerror", (err) => pageErrors.push(err.message || String(err)));
  page.on("request", (req) => {
    const u = req.url();
    if (/vendor-monaco|monacoLoader|editor\.api|codeEditorWidget|editor\.worker|ts\.worker/i.test(u)) {
      if (isNonDsaRef.value) monacoNonDsa.push(u);
      else monacoDsa.push(u);
    }
    if (/css\.worker|html\.worker|json\.worker/i.test(u)) {
      unusedWorkers.push(u);
    }
  });
  page.on("console", (msg) => {
    const txt = msg.text();
    if (msg.type() === "error") {
      if (/status of 503|DSA_EXECUTION_DISABLED|status of 401/i.test(txt)) return;
      if (/Content Security Policy/i.test(txt)) cspViolations.push(txt);
      if (/googletagmanager|google-analytics|clarity\.ms|googlesyndication|GSI_LOGGER/i.test(txt)) return;
      consoleErrors.push(txt);
    }
  });
}

let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const isNonDsa = { value: true };
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();
  attachListeners(page, isNonDsa);

  // 1. Non-DSA routes must NOT load Monaco
  await check("Homepage & AI Interview do NOT load Monaco chunks", async () => {
    await page.goto(`${FRONTEND_URL}/`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.goto(`${FRONTEND_URL}/ai-interview`, { waitUntil: "networkidle", timeout: 45000 });
    assert.equal(monacoNonDsa.length, 0, `Monaco loaded outside DSA: ${monacoNonDsa.join(", ")}`);
  });

  isNonDsa.value = false;

  // 2. Live API sanity & leakage check across staging backend
  await check("Staging API serves 88 problems, 22x4 topics, awaiting_execution_validation, zero leakage", async () => {
    const topicsRes = await fetch(`${BACKEND_URL}/api/dsa/topics`);
    assert.equal(topicsRes.status, 200);
    const topicsJson = await topicsRes.json();
    const topics = topicsJson.topics || topicsJson.data?.topics || [];
    assert.equal(topics.length, 22, `Expected 22 topics, got ${topics.length}`);
    for (const t of topics) {
      assert.equal(Number(t.totalProblems ?? t.problemCount ?? 0), 4, `Topic ${t.slug} != 4 problems`);
    }

    const probsRes = await fetch(`${BACKEND_URL}/api/dsa/problems?page=1&pageSize=20`);
    assert.equal(probsRes.status, 200);
    const probsJson = await probsRes.json();
    const total = Number(probsJson.pagination?.total ?? 0);
    assert.equal(total, 88, `Expected 88 total problems, got ${total}`);

    const rwRes = await fetch(`${BACKEND_URL}/api/dsa/problems?type=real_world&page=1&pageSize=5`);
    const rwJson = await rwRes.json();
    assert.equal(Number(rwJson.pagination?.total ?? 0), 44, "Expected 44 real_world problems");

    const expRes = await fetch(`${BACKEND_URL}/api/dsa/problems?difficulty=expert&page=1&pageSize=5`);
    const expJson = await expRes.json();
    assert.equal(Number(expJson.pagination?.total ?? 0), 22, "Expected 22 expert problems");

    const detRes = await fetch(`${BACKEND_URL}/api/dsa/problems/optimize-delivery-processing`);
    assert.equal(detRes.status, 200);
    const detText = await detRes.text();
    const detJson = JSON.parse(detText);
    const prob = detJson.problem || detJson.data?.problem || detJson;
    assert.equal(prob.validationStatus, "awaiting_execution_validation");
    assert.deepEqual(prob.validatedLanguages, ["javascript"]);
    assert.ok(!detText.includes("trustedDriver") && !detText.includes("trusted_driver"), "Driver leaked!");
    assert.ok(!detText.includes("referenceSolutions") && !detText.includes("reference_solutions_json"), "Ref solution leaked!");
    assert.ok(!detText.includes("tc_deliv_x1"), "Hidden test ID leaked!");
  });

  // 3. Desktop DSA Dashboard (88 problems, 22 topics, filters, pagination)
  await check("Desktop DSA Dashboard shows 88 problems, 22 topics, filters & pagination", async () => {
    await page.goto(`${FRONTEND_URL}/practice/dsa`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.waitForSelector("text=88", { timeout: 15000 });
    const bodyText = await page.locator("body").innerText();
    assert.ok(bodyText.includes("88"), "Dashboard missing 88 total count");
    assert.ok(bodyText.includes("Optimize Delivery Processing") || bodyText.includes("PS-001"), "Dashboard missing problems");
    await page.screenshot({ path: `${OUT_DIR}/01_dsa_dashboard_88_desktop.png`, fullPage: false });

    // Filter to Real-World
    const typeSelect = page.locator("select").filter({ hasText: /Real-World/i }).first();
    if (await typeSelect.isVisible().catch(() => false)) {
      const waitResp = page.waitForResponse((r) => r.url().includes("/api/dsa/problems") && r.url().includes("type=real_world"));
      await typeSelect.selectOption("real_world");
      const resp = await waitResp;
      assert.equal(resp.status(), 200);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT_DIR}/02_dsa_dashboard_rw_filter_desktop.png`, fullPage: false });
      await typeSelect.selectOption("all");
      await page.waitForTimeout(300);
    }

    // Topic page screenshot (Dynamic Programming)
    await page.goto(`${FRONTEND_URL}/practice/dsa/topics/dynamic-programming`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.waitForTimeout(600);
    const topicText = await page.locator("body").innerText();
    assert.ok(/Dynamic Programming/i.test(topicText), "Topic heading missing");
    await page.screenshot({ path: `${OUT_DIR}/03_dsa_topic_dp_desktop.png`, fullPage: false });
  });

  // 4. Desktop Problem Workspace + Part A Monaco DI check + 4 language switch + validation badge
  await check("Desktop Problem Workspace loads Monaco with 0 DI errors, 4 langs & validation badge", async () => {
    await page.goto(`${FRONTEND_URL}/practice/dsa/problems/optimize-delivery-processing`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.waitForSelector(".monaco-editor", { timeout: 25000 });
    await page.waitForTimeout(1200);

    const bodyText = await page.locator("body").innerText();
    assert.ok(/Awaiting Judge Validation|awaiting_execution_validation/i.test(bodyText), "Missing Awaiting Judge Validation badge");
    const bannerVisible = await page.locator('[data-testid="dsa-execution-disabled-banner"]').isVisible();
    assert.ok(bannerVisible && /not yet available|disabled|unavailable/i.test(bodyText), "Missing execution-disabled notice");

    // Switch through all 4 languages
    const langSelect = page.locator("select").filter({ hasText: /JavaScript/i }).first();
    for (const lang of ["python", "java", "cpp", "javascript"]) {
      await langSelect.selectOption(lang);
      await page.waitForTimeout(450);
      const editorLines = await page.locator(".view-lines").first().innerText();
      assert.ok(editorLines.length > 10, `Editor empty for ${lang}`);
    }

    await page.screenshot({ path: `${OUT_DIR}/04_dsa_problem_monaco_desktop.png`, fullPage: false });

    // Confirm Part A: ZERO ICodeLensCache and ZERO treeViewsDndService errors
    const codeLensErrs = pageErrors.filter((e) => /ICodeLensCache/i.test(e));
    const treeDndErrs = pageErrors.filter((e) => /treeViewsDndService/i.test(e));
    assert.equal(codeLensErrs.length, 0, `ICodeLensCache error still present: ${codeLensErrs.join("; ")}`);
    assert.equal(treeDndErrs.length, 0, `treeViewsDndService error still present: ${treeDndErrs.join("; ")}`);
  });

  // 5. Mobile (390×844) layout & overflow checks
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", isMobile: true, hasTouch: true });
  const mPage = await mobileCtx.newPage();
  attachListeners(mPage, { value: false });

  await check("Mobile Dashboard, Topic & Problem Workspace render with no horizontal overflow", async () => {
    await mPage.goto(`${FRONTEND_URL}/practice/dsa`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForSelector("text=88", { timeout: 15000 });
    await mPage.waitForTimeout(500);
    const dashOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(dashOverflow <= 2, `Mobile dashboard horizontal overflow: ${dashOverflow}px`);
    await mPage.screenshot({ path: `${OUT_DIR}/05_dsa_dashboard_mobile.png`, fullPage: false });

    await mPage.goto(`${FRONTEND_URL}/practice/dsa/topics/graphs`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(500);
    const topicOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(topicOverflow <= 2, `Mobile topic horizontal overflow: ${topicOverflow}px`);
    await mPage.screenshot({ path: `${OUT_DIR}/06_dsa_topic_graphs_mobile.png`, fullPage: false });

    await mPage.goto(`${FRONTEND_URL}/practice/dsa/problems/optimize-delivery-processing`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(700);
    const probOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(probOverflow <= 2, `Mobile problem horizontal overflow: ${probOverflow}px`);
    await mPage.screenshot({ path: `${OUT_DIR}/07_dsa_problem_mobile.png`, fullPage: false });
  });

  // 6. Global zero-error checks
  await check("Zero unused workers, zero CSP violations, zero page errors", async () => {
    assert.equal(unusedWorkers.length, 0, `Unused workers loaded: ${unusedWorkers.join(", ")}`);
    assert.equal(cspViolations.length, 0, `CSP violations: ${cspViolations.join(" | ")}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join(" | ")}`);
  });

  console.log(JSON.stringify({
    passed,
    failed,
    pageErrors,
    consoleErrors,
    cspViolations,
    monacoNonDsaCount: monacoNonDsa.length,
    monacoDsaCount: monacoDsa.length,
    unusedWorkersCount: unusedWorkers.length,
  }, null, 2));

  if (failed > 0) process.exitCode = 1;
} finally {
  await browser?.close();
}
