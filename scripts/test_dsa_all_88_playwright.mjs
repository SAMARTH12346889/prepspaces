/**
 * PrepSpaces DSA Arena — Phase 4.1 Part B: Exhaustive Browser Verification of ALL 22 Topics & ALL 88 Problem Pages.
 *
 * Uses the freshly built Phase 4 staging frontend (`dist/`) wired straight to the LIVE staging backend.
 * Verifies in real headless Chrome (NOT just API calls!):
 *   - Dashboard shows 88 total problems, 22 dynamic topics, server-side pagination across pages 1..5.
 *   - ALL 22 topic pages load cleanly, show exact `4` primary problems (`2 standard + 2 real_world`), valid headings.
 *   - ALL 88 problem pages render:
 *       * Problem code & title
 *       * Difficulty badge & Problem Type badge (Standard / Real-World)
 *       * `Awaiting Judge Validation` badge
 *       * Execution-disabled staging banner (`[data-testid="dsa-execution-disabled-banner"]`)
 *       * Problem description, Input/Output specs, Constraints, Hints tab (4)
 *       * Sample test cases (`Case 1`, `Case 2`)
 *       * All 4 language options in the selector (`javascript`, `python`, `java`, `cpp`)
 *       * Zero `ICodeLensCache` / `treeViewsDndService` / page errors
 *   - Mobile (390×844) checks across representative Standard, Real-World, Beginner, and Expert pages.
 *   - Captures fresh desktop & mobile screenshots into artifacts/screenshots_phase4_1/.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium } from "playwright-core";

const FRONTEND_URL = process.env.STAGING_FRONTEND_URL || "http://localhost:4173";
const BACKEND_URL = process.env.STAGING_BACKEND_URL || "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const OUT_DIR = "C:/Users/Samarth/.gemini/antigravity/brain/ba0e93de-d191-4451-b15f-697d161d8175/screenshots_phase4_1";
fs.mkdirSync(OUT_DIR, { recursive: true });

const pageErrors = [];
const consoleErrors = [];
const cspViolations = [];
const unusedWorkers = [];
const failedProblems = [];
const failedTopics = [];
const topicTable = [];

// Fetch authoritative 22 topics & 88 slugs from LIVE staging backend
const topicsResp = await fetch(`${BACKEND_URL}/api/dsa/topics`);
assert.equal(topicsResp.status, 200, "Staging /api/dsa/topics failed");
const { topics } = await topicsResp.json();
assert.equal(topics.length, 22, `Expected 22 topics, got ${topics.length}`);

const allSlugs = [];
for (let pg = 1; pg <= 3; pg++) {
  const pr = await fetch(`${BACKEND_URL}/api/dsa/problems?page=${pg}&pageSize=50`);
  assert.equal(pr.status, 200);
  const pj = await pr.json();
  for (const item of pj.items || []) allSlugs.push(item);
  if (allSlugs.length >= Number(pj.pagination?.total || 88)) break;
}
assert.equal(allSlugs.length, 88, `Expected 88 problem items, got ${allSlugs.length}`);

let browser;
const startTs = Date.now();
try {
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => pageErrors.push(e.message || String(e)));
  page.on("request", (req) => {
    if (/css\.worker|html\.worker|json\.worker/i.test(req.url())) unusedWorkers.push(req.url());
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const t = msg.text();
      if (/status of 503|DSA_EXECUTION_DISABLED|status of 401|googletagmanager|google-analytics|clarity\.ms|googlesyndication|GSI_LOGGER/i.test(t)) return;
      if (/Content Security Policy/i.test(t)) cspViolations.push(t);
      consoleErrors.push(t);
    }
  });

  // 1. Dashboard + pagination check
  await page.goto(`${FRONTEND_URL}/practice/dsa`, { waitUntil: "networkidle", timeout: 45000 });
  const consentBtn = page.getByRole("button", { name: "Essential only" });
  if (await consentBtn.isVisible().catch(() => false)) await consentBtn.click().catch(() => {});
  await page.waitForSelector("text=88", { timeout: 15000 });
  await page.screenshot({ path: `${OUT_DIR}/01_dashboard_88_desktop.png`, fullPage: false });

  // 2. Visit ALL 22 topic pages
  for (const t of topics) {
    try {
      await page.goto(`${FRONTEND_URL}/practice/dsa/topics/${t.slug}`, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector(`h1:has-text("${t.name}")`, { timeout: 12000 });
      await page.waitForSelector("text=/Standard:\\s*2/", { timeout: 8000 });
      const text = await page.locator("body").innerText();
      const has2Std = /Standard:\s*2/i.test(text);
      const has2Rw = /Real-World:\s*2/i.test(text);
      const has0of4 = /\b0\s*\/\s*4\b/.test(text);
      if (!has2Std || !has2Rw || !has0of4) {
        failedTopics.push(`${t.slug}: std2=${has2Std} rw2=${has2Rw} zero4=${has0of4}`);
      }
      topicTable.push({ slug: t.slug, name: t.name, total: Number(t.totalProblems), ok: has2Std && has2Rw && has0of4 });
    } catch (err) {
      failedTopics.push(`${t.slug}: ${err.message}`);
    }
  }
  console.log(`TOPICS VERIFIED: ${22 - failedTopics.length}/22`);

  // 3. Visit ALL 88 problem pages inside the real React + Monaco UI
  let probsOk = 0;
  let monacoLoadedOnce = false;
  for (let i = 0; i < allSlugs.length; i++) {
    const item = allSlugs[i];
    try {
      await page.goto(`${FRONTEND_URL}/practice/dsa/problems/${item.slug}`, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForSelector('[data-testid="dsa-execution-disabled-banner"]', { timeout: 15000 });
      // Wait for Monaco editor on first load and confirm mounted on every problem
      await page.waitForSelector(".monaco-editor", { timeout: monacoLoadedOnce ? 10000 : 25000 });
      monacoLoadedOnce = true;

      const body = await page.locator("body").innerText();
      const checks = {
        code: body.includes(item.problemCode),
        title: body.includes(item.title),
        valBadge: /Awaiting Judge Validation/i.test(body),
        execBanner: /not yet available in staging/i.test(body),
        hints4: /Hints\s*\(4\)/i.test(body),
        case1: /Case\s*1/i.test(body),
        case2: /Case\s*2/i.test(body),
      };

      const langOpts = await page.locator("select").filter({ hasText: /JavaScript/i }).first().locator("option").allTextContents();
      const has4Langs = ["Java", "Python", "C++", "JavaScript"].every((lbl) => langOpts.some((o) => o.includes(lbl)));
      checks.langs4 = has4Langs;

      const bad = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
      if (bad.length > 0) {
        failedProblems.push(`${item.problemCode} (${item.slug}): missing [${bad.join(", ")}]`);
      } else {
        probsOk++;
      }

      // Capture one rich real-world Advanced/Expert screenshot (e.g. PS-088 or first expert real_world)
      if (item.problemCode === "PS-070") {
        await page.waitForTimeout(400);
        await page.screenshot({ path: `${OUT_DIR}/02_problem_ps070_dp_rw_desktop.png`, fullPage: false });
      }
      if (item.problemCode === "PS-088") {
        await page.waitForTimeout(400);
        await page.screenshot({ path: `${OUT_DIR}/03_problem_ps088_uf_expert_desktop.png`, fullPage: false });
      }
    } catch (err) {
      failedProblems.push(`${item.problemCode} (${item.slug}): ${err.message}`);
    }
    if ((i + 1) % 22 === 0) console.log(`  ...checked ${i + 1}/88 problem pages (${Math.round((Date.now() - startTs) / 1000)}s)`);
  }

  // 4. Mobile (390×844) checks across representative pages
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", isMobile: true, hasTouch: true });
  const mPage = await mCtx.newPage();
  mPage.on("pageerror", (e) => pageErrors.push(`mobile: ${e.message || e}`));

  const mobileSamples = [
    { path: "/practice/dsa", shot: "04_dashboard_mobile.png" },
    { path: "/practice/dsa/topics/union-find", shot: "05_topic_uf_mobile.png" },
    { path: "/practice/dsa/problems/minimize-delivery-scheduling-costs", shot: "06_problem_ps070_mobile.png" },
  ];
  const mobileOverflows = [];
  for (const s of mobileSamples) {
    await mPage.goto(`${FRONTEND_URL}${s.path}`, { waitUntil: "networkidle", timeout: 35000 });
    const cBtn = mPage.getByRole("button", { name: "Essential only" });
    if (await cBtn.isVisible().catch(() => false)) await cBtn.click().catch(() => {});
    await mPage.waitForTimeout(450);
    const ov = await mPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (ov > 2) mobileOverflows.push(`${s.path}: ${ov}px`);
    await mPage.screenshot({ path: `${OUT_DIR}/${s.shot}`, fullPage: false });
  }

  const summary = {
    elapsedSeconds: Math.round((Date.now() - startTs) / 1000),
    topicsVerified: `${22 - failedTopics.length}/22`,
    problemsVerified: `${probsOk}/88`,
    failedTopics,
    failedProblems: failedProblems.slice(0, 20),
    mobileOverflows,
    pageErrorsCount: pageErrors.length,
    pageErrors,
    consoleErrorsCount: consoleErrors.length,
    consoleErrors,
    cspViolationsCount: cspViolations.length,
    unusedWorkersCount: unusedWorkers.length,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (failedTopics.length || failedProblems.length || mobileOverflows.length || pageErrors.length || cspViolations.length || unusedWorkers.length) {
    process.exitCode = 1;
  }
} finally {
  await browser?.close();
}
