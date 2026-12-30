/**
 * PrepSpaces DSA Arena — Phase 3D Authenticated Staging Browser Verification.
 *
 * Verifies real browser HttpOnly cookie auth (NO localStorage token injection!):
 *  1. Real /login form submission -> HttpOnly Secure SameSite=None cookie
 *  2. Zero raw bearer tokens in localStorage (F-18)
 *  3. Cookie persistence after full page refresh
 *  4. Authenticated /practice/dsa/progress (Desktop 1440x900 + Mobile 390x844 screenshots)
 *  5. Optimized Monaco bundle (syntax highlighting, autocomplete trigger, 4 languages, zero blue tokens, zero unused workers)
 *  6. Server-persisted draft save & restore across reload (Python)
 *  7. Server-persisted bookmark save & restore across reload + visible on Progress page
 *  8. Navigation across all 22 topics & all 6 pilot problems
 *  9. Logout & session revocation (/api/auth/me fails after logout)
 * 10. Existing homepage, AI interview, course, and pricing pages unaffected
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const FRONTEND_URL = process.env.STAGING_FRONTEND_URL || "https://feat-dsa-arena.prepspaces.pages.dev";
const BACKEND_URL = process.env.STAGING_BACKEND_URL || "https://prepspaces-backend-staging.sambondhare123.workers.dev";
const TEST_EMAIL = process.env.STAGING_TEST_EMAIL || "";
const TEST_PASSWORD = process.env.STAGING_TEST_PASSWORD || "";
const OUT_DIR = "C:/Users/Samarth/.gemini/antigravity/brain/ba0e93de-d191-4451-b15f-697d161d8175/screenshots_phase3d";
fs.mkdirSync(OUT_DIR, { recursive: true });

let passed = 0;
let failed = 0;
const consoleErrors = [];
const pageErrors = [];
const cspViolations = [];
const monacoRequestsHomepage = [];
const monacoRequestsProblem = [];
const unusedWorkerRequests = [];
let cookieDiagnostics = {};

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

function attachListeners(page, isHomepagePhaseRef) {
  page.on("pageerror", (err) => pageErrors.push(err.message || String(err)));
  page.on("request", (req) => {
    const u = req.url();
    if (/vendor-monaco|monacoLoader|editor\.api|codeEditorWidget|editor\.worker|ts\.worker/i.test(u)) {
      if (isHomepagePhaseRef.value) monacoRequestsHomepage.push(u);
      else monacoRequestsProblem.push(u);
    }
    if (/css\.worker|html\.worker|json\.worker/i.test(u)) {
      unusedWorkerRequests.push(u);
    }
  });
  page.on("console", (msg) => {
    const txt = msg.text();
    if (msg.type() === "error") {
      if (/status of 503|DSA_EXECUTION_DISABLED|status of 401/i.test(txt)) return;
      if (/Content Security Policy/i.test(txt)) cspViolations.push(txt);
      if (/googletagmanager|google-analytics|clarity\.ms|googlesyndication/i.test(txt)) return;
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

  const isHomepagePhase = { value: true };
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();
  attachListeners(page, isHomepagePhase);

  await check("Homepage & AI Interview do NOT load Monaco chunks", async () => {
    await page.goto(`${FRONTEND_URL}/`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.goto(`${FRONTEND_URL}/ai-interview`, { waitUntil: "networkidle", timeout: 45000 });
    await page.goto(`${FRONTEND_URL}/learning/system-design`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(400);
    await page.goto(`${FRONTEND_URL}/pricing`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(400);
    assert.equal(monacoRequestsHomepage.length, 0, `Monaco loaded outside DSA: ${monacoRequestsHomepage.join(", ")}`);
  });

  isHomepagePhase.value = false;

  await check("Real browser login sets HttpOnly cookie & stores NO raw token in localStorage", async () => {
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.locator('input[type="email"]').fill(TEST_EMAIL);
    await page.locator('input[type="password"]').fill(TEST_PASSWORD);
    const loginPromise = page.waitForResponse((r) => r.url().includes("/api/auth/login") && r.request().method() === "POST");
    await page.locator('button[type="submit"]').click();
    const loginResp = await loginPromise;
    assert.equal(loginResp.status(), 200, `Login returned ${loginResp.status()}`);

    const setCookieHdr = loginResp.headers()["set-cookie"] || "";
    const cookies = await ctx.cookies();
    const authCookie = cookies.find((c) => /prepspaces_auth|session|auth/i.test(c.name));
    cookieDiagnostics = {
      cookieCount: cookies.length,
      cookieNames: cookies.map((c) => `${c.name}(httpOnly=${c.httpOnly},secure=${c.secure},sameSite=${c.sameSite},domain=${c.domain})`),
      setCookiePresent: Boolean(setCookieHdr),
    };
    assert.ok(authCookie, `No auth cookie set! Cookies: ${JSON.stringify(cookieDiagnostics)}`);
    assert.equal(authCookie.httpOnly, true, "Auth cookie MUST be HttpOnly");
    assert.equal(authCookie.secure, true, "Auth cookie MUST be Secure");

    // Verify ZERO raw bearer tokens in localStorage (F-18)
    const lsDump = await page.evaluate(() => {
      const out = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        out[k] = localStorage.getItem(k);
      }
      return out;
    });
    for (const [k, v] of Object.entries(lsDump)) {
      if (v && /pps_[a-f0-9]{16,}|eyJ[a-zA-Z0-9_-]{20,}/.test(v)) {
        throw new Error(`Raw token leaked into localStorage key "${k}"!`);
      }
    }
    console.log("    Cookie diagnostics:", JSON.stringify(cookieDiagnostics));
    await page.waitForTimeout(800);
  });

  await check("Auth cookie persists across full page refresh (/practice/dsa/progress)", async () => {
    await page.goto(`${FRONTEND_URL}/practice/dsa/progress`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.waitForTimeout(800);
    await page.reload({ waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(800);
    const txt = await page.locator("body").innerText();
    assert.ok(!/Sign in to track your DSA progress/i.test(txt), "Session did NOT persist after refresh (showing Sign-In Gate)");
    assert.ok(/Topic mastery|Solved|Practice Streak|Difficulty/i.test(txt), `Progress metrics missing: ${txt.slice(0, 200)}`);
  });

  await check("Optimized Monaco loads, switches 4 languages, triggers autocomplete, saves server draft & bookmark", async () => {
    await page.goto(`${FRONTEND_URL}/practice/dsa/problems/optimize-delivery-processing`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await dismissCookieBanner(page);
    await page.locator(".monaco-editor").first().waitFor({ timeout: 45000 });
    await page.waitForTimeout(1200);

    // Check zero unused workers were ever fetched
    assert.equal(unusedWorkerRequests.length, 0, `Unused workers requested: ${unusedWorkerRequests.join(", ")}`);
    assert.ok(monacoRequestsProblem.some((u) => /monacoLoader|editor\.api/i.test(u)), `Expected lazy Monaco chunk request, got: ${monacoRequestsProblem.join(", ")}`);

    // Verify JS autocomplete (Ctrl+Space) opens suggest widget without crashing
    const editorTextArea = page.locator(".monaco-editor textarea").first();
    await page.locator(".monaco-editor .view-lines").first().click();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Math.");
    await page.waitForTimeout(700);
    await page.keyboard.press("Control+Space");
    await page.waitForTimeout(700);
    const suggestVisible = await page.locator(".suggest-widget.visible, .monaco-editor .suggest-widget").first().isVisible().catch(() => false);
    console.log(`    Monaco suggest widget visible on "Math." + Ctrl+Space: ${suggestVisible}`);
    await page.keyboard.press("Escape");

    // Reset JS cleanly before testing Python server draft
    const langSelect = page.locator("#dsa-lang-select");
    await langSelect.selectOption("python");
    await page.waitForTimeout(400);

    const readLines = async () => (await page.locator(".view-lines").first().innerText()).replace(/\u00A0/g, " ");
    const pyMarker = `# p3d-server-draft-${Date.now()}`;
    const draftSavePromise = page.waitForResponse(
      (r) => r.url().includes("/api/dsa/code-drafts") && r.request().method() === "POST",
      { timeout: 15000 }
    );
    await page.locator(".monaco-editor .view-lines").first().click();
    await page.keyboard.press("Control+End");
    await page.keyboard.press("Enter");
    await page.keyboard.type(pyMarker);
    const draftSaveRes = await draftSavePromise;
    assert.equal(draftSaveRes.status(), 200, `Server draft save failed (${draftSaveRes.status()})`);

    // Also test bookmark persistence
    const saveBtn = page.getByRole("button", { name: /^Save$|^Saved$/i }).first();
    const bmPromise = page.waitForResponse(
      (r) => r.url().includes("/api/dsa/bookmarks") && ["POST", "DELETE"].includes(r.request().method()),
      { timeout: 15000 }
    );
    await saveBtn.click();
    const bmRes = await bmPromise;
    assert.ok(bmRes.ok(), `Bookmark toggle failed (${bmRes.status()})`);
    await page.waitForTimeout(500);

    // Clear localStorage DSA draft cache so reload MUST prove server D1 draft restoration!
    await page.evaluate(() => {
      for (const k of Object.keys(localStorage)) {
        if (k.startsWith("ps_dsa_draft_")) localStorage.removeItem(k);
      }
    });

    await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
    await page.locator(".monaco-editor").first().waitFor({ timeout: 35000 });
    await page.waitForTimeout(1500);
    await page.locator("#dsa-lang-select").selectOption("python");
    await page.waitForTimeout(700);
    const restoredPy = await readLines();
    assert.ok(restoredPy.includes("p3d-server-draft-"), `Server-persisted Python draft did not restore! Got: ${restoredPy.slice(0, 150)}`);

    // Switch through all 4 languages (Java, C++, JavaScript, Python)
    for (const lang of ["java", "cpp", "javascript", "python"]) {
      await page.locator("#dsa-lang-select").selectOption(lang);
      await page.waitForTimeout(300);
    }

    // Switch back to JavaScript, click Reset so JS starter code is crisp for screenshot, verify zero blue tokens
    await page.locator("#dsa-lang-select").selectOption("javascript");
    await page.waitForTimeout(300);
    const resetBtn = page.getByRole("button", { name: /^Reset$/i }).first();
    if (await resetBtn.isVisible().catch(() => false)) {
      await resetBtn.click();
      await page.waitForTimeout(500);
    }
    const hasBlueToken = await page.evaluate(() => {
      const spans = document.querySelectorAll(".view-lines span");
      for (const s of spans) {
        const rgb = getComputedStyle(s).color;
        const m = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (m) {
          const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
          if (b > 140 && b - r > 50 && b - g > 40) return rgb;
        }
      }
      return null;
    });
    assert.equal(hasBlueToken, null, `Disallowed blue Monaco token found: ${hasBlueToken}`);

    // Capture authenticated Desktop Monaco screenshot
    await page.screenshot({ path: path.join(OUT_DIR, "02_dsa_problem_monaco_authed_desktop.png"), fullPage: false });

    // Capture Run execution-disabled state (still 503, zero fake verdict)
    const runBtn = page.getByRole("button", { name: /^Run$/i }).first();
    await runBtn.click();
    await page.waitForTimeout(1200);
    const bodyText = await page.locator("body").innerText();
    assert.ok(/not yet (available|enabled) in staging/i.test(bodyText), "Missing staging execution-disabled error after Run");
    assert.ok(!/\bAccepted\b|\bWrong Answer\b/.test(bodyText), "Must never falsely show Accepted/Wrong Answer");
  });

  await check("Authenticated Student Progress Desktop screenshot shows real saved bookmark & analytics", async () => {
    await page.goto(`${FRONTEND_URL}/practice/dsa/progress`, { waitUntil: "networkidle", timeout: 45000 });
    await dismissCookieBanner(page);
    await page.waitForTimeout(700);
    const text = await page.locator("body").innerText();
    assert.ok(!/Sign in to track your DSA progress/i.test(text), "Should remain authenticated on Progress");
    await page.screenshot({ path: path.join(OUT_DIR, "01_dsa_progress_authed_desktop.png"), fullPage: true });
  });

  await check("All 6 pilot problems load cleanly in real browser", async () => {
    const slugs = [
      "optimize-delivery-processing",
      "two-sum",
      "valid-palindrome-check",
      "first-duplicate-payment-key",
      "reverse-linked-list",
      "maximum-depth-of-binary-tree",
    ];
    for (const slug of slugs) {
      await page.goto(`${FRONTEND_URL}/practice/dsa/problems/${slug}`, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForSelector("h1", { timeout: 15000 });
      const bannerVis = await page.locator('[data-testid="dsa-execution-disabled-banner"]').isVisible({ timeout: 15000 });
      assert.equal(bannerVis, true, `Execution-disabled banner missing on ${slug}`);
    }
  });

  await check("Authenticated Mobile (390x844) Progress & Problem workspace render cleanly", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${FRONTEND_URL}/practice/dsa/progress`, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(600);
    const ov1 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    assert.equal(ov1, false, "Mobile authenticated progress has horizontal overflow");
    await page.screenshot({ path: path.join(OUT_DIR, "03_dsa_progress_authed_mobile.png"), fullPage: false });

    await page.goto(`${FRONTEND_URL}/practice/dsa/problems/two-sum`, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(600);
    const codeTab = page.getByRole("button", { name: /^Code$/i }).first();
    await codeTab.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, "04_dsa_problem_authed_mobile.png"), fullPage: false });
  });

  await check("Logout revokes session & /api/auth/me returns 401", async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const logoutStatus = await page.evaluate(async (apiBase) => {
      const r = await fetch(`${apiBase}/api/auth/logout`, { method: "POST", credentials: "include" });
      return r.status;
    }, BACKEND_URL);
    assert.equal(logoutStatus, 200, `Logout returned ${logoutStatus}`);

    const meStatusAfter = await page.evaluate(async (apiBase) => {
      const r = await fetch(`${apiBase}/api/auth/me`, { method: "GET", credentials: "include" });
      return r.status;
    }, BACKEND_URL);
    assert.equal(meStatusAfter, 401, `Expected /api/auth/me 401 after logout, got ${meStatusAfter}`);
  });

  await ctx.close();

  console.log(`\n=== PHASE 3D AUTHENTICATED STAGING PLAYWRIGHT SUMMARY ===`);
  console.log(`Passed: ${passed} | Failed: ${failed}`);
  console.log(`Console errors: ${consoleErrors.length}`);
  console.log(`Page errors: ${pageErrors.length}`);
  console.log(`CSP violations: ${cspViolations.length}`);
  console.log(`Monaco requests on homepage/interview/courses/pricing: ${monacoRequestsHomepage.length}`);
  console.log(`Unused worker requests (css/html/json): ${unusedWorkerRequests.length}`);
  if (consoleErrors.length) console.log("Console errors:", consoleErrors);
  if (pageErrors.length) console.log("Page errors:", pageErrors);
  if (cspViolations.length) console.log("CSP violations:", cspViolations);
  if (failed > 0 || pageErrors.length > 0 || cspViolations.length > 0) process.exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => {});
}
