/**
 * PrepSpaces DSA Arena — Real Playwright Browser Verification Suite (System A UI).
 * Uses installed system Chrome against the real built dist/ + local Wrangler D1 Worker.
 * Captures Desktop (1440x900) and Mobile (390x844) screenshots for all 4 DSA screens:
 *   1. DSA Dashboard (/practice/dsa)
 *   2. Topic-wise Problems (/practice/dsa/topics/sliding-window)
 *   3. Monaco Coding Workspace (/practice/dsa/problems/optimize-delivery-processing)
 *   4. Student Progress Dashboard (/practice/dsa/progress — authenticated via local test user)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.resolve(
  "C:/Users/Samarth/.gemini/antigravity/brain/ba0e93de-d191-4451-b15f-697d161d8175/screenshots_after"
);
fs.mkdirSync(outDir, { recursive: true });

async function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const workerProc = spawn(
  "cmd.exe",
  ["/c", "npx.cmd wrangler dev --local --ip 127.0.0.1 --port 8787 --var DSA_EXECUTION_PROVIDER:mock"],
  { cwd: path.join(rootDir, "backend"), stdio: ["ignore", "pipe", "pipe"] }
);
const previewProc = spawn(
  "cmd.exe",
  ["/c", "npx.cmd vite preview --host 127.0.0.1 --port 4173 --strictPort"],
  { cwd: rootDir, stdio: ["ignore", "pipe", "pipe"] }
);

const cleanup = () => {
  for (const p of [workerProc, previewProc]) {
    if (p?.pid) {
      try {
        spawn("taskkill", ["/PID", String(p.pid), "/T", "/F"], { stdio: "ignore" });
      } catch {}
    }
  }
};

let browser;
const consoleErrors = [];
const pageErrors = [];
let passed = 0;
let failed = 0;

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
  // Click "Essential only" if the consent banner is visible so screenshots stay unobstructed
  const btn = page.getByRole("button", { name: "Essential only" });
  if (await btn.isVisible().catch(() => false)) {
    await btn.click().catch(() => {});
    await page.waitForTimeout(200);
  }
}

try {
  await Promise.all([
    waitForHttp("http://127.0.0.1:8787/api/dsa/topics"),
    waitForHttp("http://127.0.0.1:4173/"),
  ]);

  // Create or log into a local test student inside local Wrangler D1 (zero remote calls)
  const testEmail = "dsa-ui-verify@prepspaces.local";
  let authToken = null;
  let authUser = null;
  const regRes = await fetch("http://127.0.0.1:8787/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Samarth UI Verify", email: testEmail, password: "TestPassword123!" }),
  });
  if (regRes.ok) {
    const j = await regRes.json();
    authToken = j.token || null;
    authUser = j.user || null;
  } else {
    const loginRes = await fetch("http://127.0.0.1:8787/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, password: "TestPassword123!" }),
    });
    if (loginRes.ok) {
      const j = await loginRes.json();
      authToken = j.token || null;
      authUser = j.user || null;
    }
  }
  // Extract cookie token if login/register returned HttpOnly cookie
  const rawSetCookie = regRes.headers.get("set-cookie") || "";
  const cookieMatch = rawSetCookie.match(/prepspaces_auth=([^;]+)/);
  if (!authToken && cookieMatch) {
    authToken = decodeURIComponent(cookieMatch[1]);
  }

  browser = await chromium.launch({ channel: "chrome", headless: true });

  const attachProxy = async (page) => {
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const txt = msg.text();
        if (!txt.includes("favicon") && !txt.includes("google") && !txt.includes("clarity")) {
          consoleErrors.push(txt);
        }
      }
    });
    await page.route("**/api/**", async (route) => {
      const reqUrl = new URL(route.request().url());
      const target = `http://127.0.0.1:8787${reqUrl.pathname}${reqUrl.search}`;
      const hdrs = { ...route.request().headers() };
      if (authToken && !hdrs.authorization && !hdrs.Authorization) {
        hdrs.authorization = `Bearer ${authToken}`;
      }
      const resp = await fetch(target, {
        method: route.request().method(),
        headers: hdrs,
        body: route.request().postData() || undefined,
      });
      const body = await resp.text();
      await route.fulfill({
        status: resp.status,
        headers: Object.fromEntries(resp.headers.entries()),
        body,
      });
    });
  };

  // Seed one mock Accepted submission & one bookmark so Student Progress looks real
  if (authToken) {
    await fetch("http://127.0.0.1:8787/api/dsa/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        problemId: "prob_two_sum",
        language: "javascript",
        mode: "submit",
        sourceCode: "function twoSum(a,b){return [0,1];}",
      }),
    }).catch(() => {});
    await fetch("http://127.0.0.1:8787/api/dsa/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ problemId: "prob_delivery_window" }),
    }).catch(() => {});
  }

  // --- Desktop Tests (1440 x 900) ---
  const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktopCtx.newPage();
  await attachProxy(page);

  // Set local auth marker so AuthContext hydrates cleanly from /api/auth/me
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  if (authToken && authUser) {
    await page.evaluate((u) => {
      localStorage.setItem("prepspaces_auth_active", "cookie_session");
      localStorage.setItem("prepspaces_auth_user", JSON.stringify(u));
    }, authUser);
  }
  await dismissCookieBanner(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, "00_reference_homepage_desktop.png") });

  await check("Desktop /practice/dsa Dashboard (System A UI, 22 topics, Daily Challenge)", async () => {
    await page.goto("http://127.0.0.1:4173/practice/dsa", { waitUntil: "networkidle" });
    await page.getByText("Explore all 22 DSA topics").waitFor({ timeout: 10000 });
    await page.getByText("Optimize Delivery Processing").first().waitFor();
    await page.getByText("PS-001 · Two Sum").waitFor();
    await dismissCookieBanner(page);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(outDir, "01_dsa_dashboard_desktop.png"), fullPage: true });
  });

  await check("Desktop /practice/dsa/topics/sliding-window Topic Page", async () => {
    await page.goto("http://127.0.0.1:4173/practice/dsa/topics/sliding-window", { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Sliding Window", exact: true }).waitFor({ timeout: 10000 });
    await page.getByText("PS-002 · Optimize Delivery Processing").waitFor();
    await dismissCookieBanner(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(outDir, "02_dsa_topic_desktop.png"), fullPage: true });
  });

  await check("Desktop /practice/dsa/problems/:slug Monaco (zero blue syntax, 4 langs, drafts)", async () => {
    await page.goto("http://127.0.0.1:4173/practice/dsa/problems/optimize-delivery-processing", { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Optimize Delivery Processing" }).waitFor({ timeout: 10000 });
    await page.locator(".monaco-editor").first().waitFor({ timeout: 20000 });
    await dismissCookieBanner(page);
    await page.waitForTimeout(800);

    await page.getByRole("button", { name: "Run" }).waitFor();
    await page.getByRole("button", { name: "Submit" }).waitFor();

    const readLines = async () =>
      (await page.locator(".view-lines").first().innerText()).replace(/\u00A0/g, " ");

    // Verify no blue color in Monaco syntax tokens
    const hasBlueToken = await page.evaluate(() => {
      const spans = document.querySelectorAll(".view-lines span");
      for (const s of spans) {
        const rgb = getComputedStyle(s).color;
        const m = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (m) {
          const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
          if (b > r + 40 && b > g + 40) return rgb;
        }
      }
      return null;
    });
    assert.equal(hasBlueToken, null, `Found disallowed blue Monaco syntax color: ${hasBlueToken}`);

    // Capture desktop JS Monaco screenshot
    await page.screenshot({ path: path.join(outDir, "03_dsa_problem_monaco_desktop.png") });

    // Switch JS -> Python -> Java -> C++ & verify draft persistence
    const langSelect = page.locator("#dsa-lang-select");
    await langSelect.selectOption("python");
    await page.waitForTimeout(300);
    assert.ok((await readLines()).includes("max_orders_in_window"));

    await page.evaluate(() => {
      localStorage.setItem("ps_dsa_draft_v1:optimize-delivery-processing:python", "def max_orders_in_window(ts, w):\n    return 42 # saved draft");
    });
    await page.reload({ waitUntil: "networkidle" });
    await page.locator(".monaco-editor").first().waitFor({ timeout: 20000 });
    await page.locator("#dsa-lang-select").selectOption("python");
    await page.waitForTimeout(400);
    assert.ok((await readLines()).includes("42"));

    await page.locator("#dsa-lang-select").selectOption("java");
    await page.waitForTimeout(300);
    assert.ok((await readLines()).includes("class Solution"));

    await page.locator("#dsa-lang-select").selectOption("cpp");
    await page.waitForTimeout(300);
    assert.ok((await readLines()).includes("vector<int>"));

    await page.locator("#dsa-lang-select").selectOption("python");
    await page.waitForTimeout(300);
    assert.ok((await readLines()).includes("42"));
  });

  await check("Desktop /practice/dsa/progress Student Progress Dashboard", async () => {
    await page.goto("http://127.0.0.1:4173/practice/dsa/progress", { waitUntil: "networkidle" });
    await page.getByText("Student Coding Progress").first().waitFor({ timeout: 10000 });
    await dismissCookieBanner(page);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, "04_dsa_progress_desktop.png"), fullPage: true });
  });

  await desktopCtx.close();

  // --- Mobile Tests (390 x 844) ---
  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const mPage = await mobileCtx.newPage();
  await attachProxy(mPage);
  await mPage.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  if (authToken && authUser) {
    await mPage.evaluate((u) => {
      localStorage.setItem("prepspaces_auth_active", "cookie_session");
      localStorage.setItem("prepspaces_auth_user", JSON.stringify(u));
    }, authUser);
  }

  await check("Mobile /practice/dsa Dashboard (no overflow)", async () => {
    await mPage.goto("http://127.0.0.1:4173/practice/dsa", { waitUntil: "networkidle" });
    await mPage.getByText("Explore all 22 DSA topics").waitFor({ timeout: 10000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(400);
    const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    assert.equal(overflow, false, "Mobile dashboard must not overflow horizontally");
    await mPage.screenshot({ path: path.join(outDir, "05_dsa_dashboard_mobile.png") });
  });

  await check("Mobile /practice/dsa/topics/sliding-window Topic Page", async () => {
    await mPage.goto("http://127.0.0.1:4173/practice/dsa/topics/sliding-window", { waitUntil: "networkidle" });
    await mPage.getByRole("heading", { name: "Sliding Window", exact: true }).waitFor({ timeout: 10000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(300);
    await mPage.screenshot({ path: path.join(outDir, "06_dsa_topic_mobile.png") });
  });

  await check("Mobile /practice/dsa/problems/:slug Problem Workspace & Fallback Editor", async () => {
    await mPage.goto("http://127.0.0.1:4173/practice/dsa/problems/optimize-delivery-processing", { waitUntil: "networkidle" });
    await mPage.getByRole("button", { name: "code" }).click();
    await mPage.getByText("Mobile code mode enabled").waitFor({ timeout: 5000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(300);
    await mPage.screenshot({ path: path.join(outDir, "07_dsa_problem_mobile.png") });
  });

  await check("Mobile /practice/dsa/progress Student Progress Dashboard", async () => {
    await mPage.goto("http://127.0.0.1:4173/practice/dsa/progress", { waitUntil: "networkidle" });
    await mPage.getByRole("heading", { name: "Student Coding Progress" }).last().waitFor({ timeout: 10000 });
    await dismissCookieBanner(mPage);
    await mPage.waitForTimeout(400);
    await mPage.screenshot({ path: path.join(outDir, "08_dsa_progress_mobile.png") });
  });

  await mobileCtx.close();

  console.log(`\nConsole errors: ${consoleErrors.length} | Page errors: ${pageErrors.length}`);
  if (consoleErrors.length) console.log("Console errors:", consoleErrors);
  if (pageErrors.length) console.log("Page errors:", pageErrors);
  console.log(`\nPLAYWRIGHT DSA TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
} finally {
  if (browser) await browser.close();
  cleanup();
}

if (failed > 0 || pageErrors.length > 0) process.exit(1);
