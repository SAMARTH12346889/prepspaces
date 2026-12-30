/**
 * PrepSpaces DSA Arena — Live Staging Playwright Verification Suite (Phase 3C).
 * Runs installed system Chrome directly against the DEPLOYED staging Pages preview
 * (https://feat-dsa-arena.prepspaces.pages.dev) and DEPLOYED staging Worker API
 * (https://prepspaces-backend-staging.sambondhare123.workers.dev).
 *
 * Zero local mocks. Captures 8 screenshots (4 screens × Desktop 1440x900 & Mobile 390x844).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const FRONTEND_URL = process.env.STAGING_FRONTEND_URL || "https://feat-dsa-arena.prepspaces.pages.dev";
const BACKEND_URL = process.env.STAGING_BACKEND_URL || "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const OUT_DIR = "C:/Users/Samarth/.gemini/antigravity/brain/ba0e93de-d191-4451-b15f-697d161d8175/screenshots_staging";
fs.mkdirSync(OUT_DIR, { recursive: true });

let passed = 0;
let failed = 0;
const consoleErrors = [];
const pageErrors = [];
const cspViolations = [];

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

async function attachDiagnostics(page) {
  page.on("pageerror", (err) => pageErrors.push(err.message || String(err)));
  page.on("console", (msg) => {
    const txt = msg.text();
    if (msg.type() === "error") {
      // Ignore expected 503 test call log triggered intentionally during execution-disabled test
      if (/status of 503|DSA_EXECUTION_DISABLED|Failed to load resource: the server responded with a status of 503/i.test(txt)) {
        return;
      }
      if (/Content Security Policy/i.test(txt)) cspViolations.push(txt);
      // Ignore third-party ad/analytics blocked noise if any
      if (/googletagmanager|google-analytics|clarity\.ms|googlesyndication/i.test(txt)) return;
      consoleErrors.push(txt);
    }
  });
}

let browser;
try {
  // Authenticate via existing staging test account (env) or register a new one
  let authToken = process.env.STAGING_AUTH_TOKEN || null;
  let authUser = null;
  if (!authToken && process.env.STAGING_TEST_EMAIL && process.env.STAGING_TEST_PASSWORD) {
    const loginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.STAGING_TEST_EMAIL,
        password: process.env.STAGING_TEST_PASSWORD,
      }),
    });
    assert.equal(loginRes.ok, true, `Failed to login staging test user (${loginRes.status})`);
    const loginJson = await loginRes.json();
    authToken = loginJson.token;
    authUser = loginJson.user;
  } else if (!authToken) {
    const ts = Date.now();
    const regRes = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Staging Verify User",
        email: `dsa-pw-stg-${ts}@example.com`,
        password: `StgPlaywright!${ts}`,
      }),
    });
    assert.equal(regRes.ok, true, `Failed to register staging test user (${regRes.status})`);
    const regJson = await regRes.json();
    authToken = regJson.token;
    authUser = regJson.user;
  }
  assert.ok(authToken, "Missing auth token for staging Playwright test");

  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  // ── 1. DESKTOP (1440×900) ──────────────────────────────────────────────────
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: "light",
  });
  const dPage = await desktopCtx.newPage();
  await attachDiagnostics(dPage);

  // Inject staging auth session into localStorage (same pattern as authService.js)
  await dPage.goto(`${FRONTEND_URL}/`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await dPage.evaluate(
    ({ token, user }) => {
      try {
        localStorage.setItem("prepspaces_auth_token", token);
        localStorage.setItem("prepspaces_user", JSON.stringify(user));
        localStorage.setItem("auth_token", token);
        localStorage.setItem("token", token);
      } catch {}
    },
    { token: authToken, user: authUser }
  );
  await dPage.waitForTimeout(300);

  await check("Desktop: Existing homepage & Practice dropdown exposes DSA Arena", async () => {
    await dPage.goto(`${FRONTEND_URL}/`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(dPage);
    const practiceBtn = dPage.getByRole("button", { name: /Practice/i }).first();
    await practiceBtn.hover().catch(() => {});
    await practiceBtn.click().catch(() => {});
    await dPage.waitForTimeout(250);
    const dsaLink = dPage.locator('a[href="/practice/dsa"]').first();
    assert.ok((await dsaLink.count()) > 0, "DSA Arena link missing from navigation");
  });

  await check("Desktop: Existing courses & AI interview pages remain functional", async () => {
    await dPage.goto(`${FRONTEND_URL}/ai-interview`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await dPage.waitForSelector("h1", { timeout: 15000 });
    const h1 = await dPage.locator("h1").first().innerText();
    assert.ok(h1.length > 5, "AI Interview page missing H1");
    await dPage.goto(`${FRONTEND_URL}/learning/system-design`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await dPage.waitForSelector("h1", { timeout: 15000 });
  });

  await check("Desktop: DSA Dashboard loads all 22 topics & 6 pilot problems from live staging D1", async () => {
    await dPage.goto(`${FRONTEND_URL}/practice/dsa`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(dPage);
    await dPage.getByText("Explore all 22 DSA topics").waitFor({ timeout: 20000 });
    const viewAllBtn = dPage.getByRole("button", { name: "View all 22 topics" });
    if (await viewAllBtn.isVisible().catch(() => false)) {
      await viewAllBtn.click();
      await dPage.waitForTimeout(350);
    }
    const topicCount = await dPage.locator('a[href^="/practice/dsa/topics/"]').count();
    assert.equal(topicCount, 22, `Expected 22 topics after expanding, got ${topicCount}`);
    const bodyText = await dPage.locator("body").innerText();
    assert.ok(bodyText.includes("Optimize Delivery Processing"), "Missing real-world problem Optimize Delivery Processing");
    assert.ok(bodyText.includes("Two Sum"), "Missing Two Sum");
    await dPage.screenshot({ path: path.join(OUT_DIR, "01_dsa_dashboard_desktop.png"), fullPage: true });
  });

  await check("Desktop: Topic page (sliding-window) renders from live staging API", async () => {
    await dPage.goto(`${FRONTEND_URL}/practice/dsa/topics/sliding-window`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(dPage);
    await dPage.waitForSelector("h1", { timeout: 15000 });
    const text = await dPage.locator("body").innerText();
    assert.ok(/Sliding Window/i.test(text), "Missing Sliding Window heading");
    assert.ok(/Optimize Delivery Processing/i.test(text), "Missing pilot problem on topic page");
    await dPage.screenshot({ path: path.join(OUT_DIR, "02_dsa_topic_desktop.png"), fullPage: true });
  });

  await check("Desktop: Problem workspace loads Monaco, 4 languages, execution-disabled banner & draft persistence", async () => {
    await dPage.goto(`${FRONTEND_URL}/practice/dsa/problems/optimize-delivery-processing`, {
      waitUntil: "networkidle",
      timeout: 60000,
    });
    await dismissCookieBanner(dPage);
    await dPage.waitForSelector(".monaco-editor", { timeout: 30000 });
    await dPage.waitForTimeout(800);

    // Check staging execution-disabled banner
    const banner = dPage.locator('[data-testid="dsa-execution-disabled-banner"]');
    assert.ok(await banner.isVisible(), "Expected staging execution-disabled banner to be visible");
    const bannerText = await banner.innerText();
    assert.ok(/not yet (available|enabled) in staging/i.test(bannerText), `Unexpected banner text: ${bannerText}`);

    // Verify all 4 language options exist & switch cleanly
    const langSelect = dPage.locator("#dsa-lang-select");
    await langSelect.waitFor({ timeout: 10000 });
    const opts = await langSelect.locator("option").allTextContents();
    assert.ok(opts.some((t) => /JavaScript/i.test(t)), "Missing JavaScript");
    assert.ok(opts.some((t) => /Python/i.test(t)), "Missing Python");
    assert.ok(opts.some((t) => /Java/i.test(t) && !/JavaScript/i.test(t)), "Missing Java");
    assert.ok(opts.some((t) => /C\+\+/i.test(t)), "Missing C++");

    await langSelect.selectOption("python");
    await dPage.waitForTimeout(300);
    const readLines = async () => (await dPage.locator(".view-lines").first().innerText()).replace(/\u00A0/g, " ");
    assert.ok((await readLines()).includes("max_orders_in_window"), "Python template did not load");

    await langSelect.selectOption("java");
    await dPage.waitForTimeout(300);
    await langSelect.selectOption("cpp");
    await dPage.waitForTimeout(300);
    await langSelect.selectOption("javascript");
    await dPage.waitForTimeout(400);

    // Verify local draft persistence across reload
    await dPage.evaluate(() => {
      localStorage.setItem("ps_dsa_draft_v1:optimize-delivery-processing:python", "def max_orders_in_window(ts, w):\n    return 42 # staging draft");
    });
    await dPage.reload({ waitUntil: "networkidle", timeout: 45000 });
    await dPage.locator(".monaco-editor").first().waitFor({ timeout: 25000 });
    await dPage.locator("#dsa-lang-select").selectOption("python");
    await dPage.waitForTimeout(500);
    assert.ok((await readLines()).includes("return 42"), "Draft did not persist across reload");
    await dPage.locator("#dsa-lang-select").selectOption("javascript");
    await dPage.waitForTimeout(400);

    // Verify Run button returns unavailable message (NOT Accepted/Wrong Answer)
    const runBtn = dPage.getByRole("button", { name: /^Run$/i }).first();
    await runBtn.click();
    await dPage.waitForTimeout(1200);
    const panelText = await dPage.locator("body").innerText();
    assert.ok(/not yet (available|enabled) in staging|sign in/i.test(panelText), "Expected unavailable or auth notice after clicking Run");
    assert.ok(!/\bAccepted\b|\bWrong Answer\b/.test(panelText), "Must NOT falsely show Accepted or Wrong Answer");

    // Verify Monaco has no default VS Code blue tokens
    const hasBlueToken = await dPage.evaluate(() => {
      const els = [...document.querySelectorAll(".monaco-editor .view-lines span")];
      return els.some((el) => {
        const c = getComputedStyle(el).color;
        const m = c.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (!m) return false;
        const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
        return b > 140 && b - r > 50 && b - g > 40;
      });
    });
    assert.equal(hasBlueToken, false, "Detected disallowed blue token inside Monaco editor");

    await dPage.screenshot({ path: path.join(OUT_DIR, "03_dsa_problem_monaco_desktop.png"), fullPage: false });
  });

  await check("Desktop: Student Progress page renders live authenticated state", async () => {
    await dPage.goto(`${FRONTEND_URL}/practice/dsa/progress`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(dPage);
    await dPage.waitForTimeout(800);
    const text = await dPage.locator("body").innerText();
    assert.ok(/Progress|Streak|Topic/i.test(text), "Progress page did not render expected metrics");
    await dPage.screenshot({ path: path.join(OUT_DIR, "04_dsa_progress_desktop.png"), fullPage: true });
  });

  await check("API verification: All 6 pilot problems load cleanly & never leak hidden tests/drivers", async () => {
    const slugs = [
      "optimize-delivery-processing",
      "two-sum",
      "valid-palindrome-check",
      "first-duplicate-payment-key",
      "reverse-linked-list",
      "maximum-depth-of-binary-tree",
    ];
    for (const slug of slugs) {
      const r = await fetch(`${BACKEND_URL}/api/dsa/problems/${slug}`);
      assert.equal(r.status, 200, `Problem ${slug} returned ${r.status}`);
      const raw = await r.text();
      assert.equal(/trustedDriver|trusted_driver|referenceSolution|reference_solution/.test(raw), false, `Leak in ${slug}`);
      const data = JSON.parse(raw);
      assert.equal(data.problem.executionEnabled, false, `${slug} executionEnabled must be false`);
      assert.equal(data.problem.languages.length, 4, `${slug} must have 4 languages`);
    }
  });

  await desktopCtx.close();

  // ── 2. MOBILE (390×844) ────────────────────────────────────────────────────
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    colorScheme: "light",
  });
  const mPage = await mobileCtx.newPage();
  await attachDiagnostics(mPage);

  await mPage.goto(`${FRONTEND_URL}/`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await mPage.evaluate(
    ({ token, user }) => {
      try {
        localStorage.setItem("prepspaces_auth_token", token);
        localStorage.setItem("prepspaces_user", JSON.stringify(user));
        localStorage.setItem("auth_token", token);
        localStorage.setItem("token", token);
      } catch {}
    },
    { token: authToken, user: authUser }
  );

  await check("Mobile: DSA Dashboard renders cleanly without horizontal overflow", async () => {
    await mPage.goto(`${FRONTEND_URL}/practice/dsa`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForSelector('a[href^="/practice/dsa/topics/"]', { timeout: 20000 });
    const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    assert.equal(overflow, false, "Mobile dashboard has horizontal overflow");
    await mPage.screenshot({ path: path.join(OUT_DIR, "05_dsa_dashboard_mobile.png"), fullPage: false });
  });

  await check("Mobile: Topic page renders cleanly", async () => {
    await mPage.goto(`${FRONTEND_URL}/practice/dsa/topics/sliding-window`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForSelector("h1", { timeout: 15000 });
    const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    assert.equal(overflow, false, "Mobile topic page has horizontal overflow");
    await mPage.screenshot({ path: path.join(OUT_DIR, "06_dsa_topic_mobile.png"), fullPage: false });
  });

  await check("Mobile: Problem workspace tabs & code editor fallback work with execution-disabled notice", async () => {
    await mPage.goto(`${FRONTEND_URL}/practice/dsa/problems/optimize-delivery-processing`, {
      waitUntil: "networkidle",
      timeout: 60000,
    });
    await dismissCookieBanner(mPage);
    await mPage.waitForSelector('[data-testid="dsa-execution-disabled-banner"]', { timeout: 20000 });
    const codeTab = mPage.getByRole("button", { name: /^Code$/i }).first();
    await codeTab.click();
    await mPage.waitForTimeout(600);
    const editorCount = await mPage.locator("textarea").count();
    assert.ok(editorCount >= 1, "Expected mobile code textarea fallback");
    await mPage.screenshot({ path: path.join(OUT_DIR, "07_dsa_problem_mobile.png"), fullPage: false });
  });

  await check("Mobile: Student Progress page renders cleanly", async () => {
    await mPage.goto(`${FRONTEND_URL}/practice/dsa/progress`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(800);
    const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    assert.equal(overflow, false, "Mobile progress page has horizontal overflow");
    await mPage.screenshot({ path: path.join(OUT_DIR, "08_dsa_progress_mobile.png"), fullPage: false });
  });

  await mobileCtx.close();

  console.log(`\n=== STAGING PLAYWRIGHT SUMMARY ===`);
  console.log(`Passed: ${passed} | Failed: ${failed}`);
  console.log(`Console errors: ${consoleErrors.length}`);
  console.log(`Page errors: ${pageErrors.length}`);
  console.log(`CSP violations: ${cspViolations.length}`);
  if (consoleErrors.length) console.log("Console errors detail:", consoleErrors);
  if (pageErrors.length) console.log("Page errors detail:", pageErrors);
  if (cspViolations.length) console.log("CSP violations detail:", cspViolations);

  if (failed > 0 || pageErrors.length > 0 || cspViolations.length > 0) {
    process.exitCode = 1;
  }
} finally {
  if (browser) await browser.close().catch(() => {});
}
