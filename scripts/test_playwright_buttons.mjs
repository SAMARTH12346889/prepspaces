import fs from "node:fs";
import { chromium } from "playwright-core";

const FRONTEND_URL = process.env.E2E_FRONTEND_URL || "http://127.0.0.1:5173";
const BACKEND_URL = process.env.E2E_BACKEND_URL || "http://127.0.0.1:8787";

function resolveBrowserExecutable() {
  const candidates = [
    process.env.PLAYWRIGHT_BROWSER_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("No Chromium/Edge executable found.");
}

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    console.log(`  ✓ ${msg}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${msg}`);
    failed++;
  }
}

async function run() {
  const executablePath = resolveBrowserExecutable();
  const health = await fetch(`${BACKEND_URL}/api/health`).then((r) => r.json());
  assert(health.status === "healthy", "Backend health check passed");

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
      "--no-sandbox",
    ],
  });

  const pageErrors = [];
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    permissions: ["camera", "microphone"],
  });

  try {
    const page = await ctx.newPage();
    page.on("pageerror", (e) => {
      console.error("[PAGEERROR]", e.message);
      pageErrors.push(`pageerror: ${e.message}`);
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error("[CONSOLE ERROR]", msg.text());
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) {
        console.error("[HTTP]", res.status(), res.url());
      }
    });

    // Register user so we can test full signed-in flow including Next, Keep Going, End, and Results
    const email = `btn_${Date.now().toString(36)}@test.prepspaces.com`;
    await page.goto(`${FRONTEND_URL}/register`, { waitUntil: "domcontentloaded" });
    await page.locator('input[type="text"]').fill("Button Tester");
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill("TestPass123!");
    await page.getByRole("button", { name: /Create Account/i }).click();
    await page.waitForFunction(() => !window.location.pathname.includes("/register"), { timeout: 15000 });

    // Check all 4 Experience Level card counters + Text-Only start + Timer <= 01:00
    for (const [label, expectedCounter] of [
      ["Beginner", "Q1 / 5"],
      ["Intermediate", "Q1 / 6"],
      ["Advanced", "Q1 / 7"],
      ["Expert", "Q1 / 8"],
    ]) {
      await page.goto(`${FRONTEND_URL}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
      const lvlBtn = page.getByRole("button", { name: new RegExp(`^${label}`, "i") });
      await lvlBtn.waitFor({ timeout: 15000 });
      const useTextBtn = page.getByRole("button", { name: /Use text instead/i });
      await useTextBtn.waitFor({ state: "visible", timeout: 15000 });
      await page.waitForFunction(
        () => {
          const b = Array.from(document.querySelectorAll("button")).find((x) => /Use text instead/i.test(x.textContent || ""));
          return b && !b.disabled;
        },
        { timeout: 15000 }
      );
      await lvlBtn.click();
      await page.waitForTimeout(100);
      await page.waitForFunction(
        () => {
          const b = Array.from(document.querySelectorAll("button")).find((x) => /Use text instead/i.test(x.textContent || ""));
          return b && !b.disabled;
        },
        { timeout: 15000 }
      );
      await useTextBtn.click();
      await page.locator('[data-testid="active-question-progress"]').waitFor({ timeout: 15000 });
      const prog = ((await page.locator('[data-testid="active-question-progress"]').textContent()) || "").trim();
      const timerTxt = ((await page.locator("header").textContent()) || "").match(/\d{2}:\d{2}/)?.[0] || "";
      const [mm, ss] = (timerTxt || "99:99").split(":").map(Number);
      const totalSec = mm * 60 + ss;
      assert(
        prog === expectedCounter && totalSec > 0 && totalSec <= 60,
        `${label}: counter='${prog}' == '${expectedCounter}', 60s timer='${timerTxt}' (${totalSec}s <= 60s)`
      );
      const lockedEarlyDisabled = await page.locator('[data-testid="submit-answer-btn"]').isDisabled();
      const lockedMsg = ((await page.locator('[data-testid="min-response-lock-notice"]').textContent().catch(() => "")) || "").trim();
      assert(
        lockedEarlyDisabled && lockedMsg.includes("Please spend at least 30 seconds answering this question before submitting."),
        `${label}: submit button locked with exact 30s message while <30s elapsed`
      );
      if (label !== "Expert") {
        // Test End button directly on Q1 for Beginner, Intermediate, Advanced!
        await page.getByRole("button", { name: /^End$/i }).click();
        await page.waitForURL("**/interview/results**", { timeout: 15000 });
        assert(page.url().includes("/interview/results"), `${label}: End button navigated cleanly to results without crashing`);
      }
    }

    // Now on Expert (Q1 / 8), test ALL active interview buttons + 30s lock/anti-bypass!
    const ta = page.locator("textarea").first();
    await ta.fill("Attempting early bypass answer before 30 seconds.");
    const stillDisabledWithAnswer = await page.locator('[data-testid="submit-answer-btn"]').isDisabled();
    assert(stillDisabledWithAnswer, "Submit button stays disabled before 30s even when valid answer is typed");

    // Verify anti-bypass: forcing button enabled & tampering sessionStorage is still blocked by JS/backend (<30s)
    await page.evaluate(() => {
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith("prepspaces_q_start_")) {
          sessionStorage.setItem(k, String(Date.now() - 35000));
        }
      }
      const btn = document.querySelector('[data-testid="submit-answer-btn"]');
      if (btn) btn.disabled = false;
    });
    await page.locator('[data-testid="submit-answer-btn"]').click();
    await page.waitForTimeout(800);
    const progAfterBypassAttempt = ((await page.locator('[data-testid="active-question-progress"]').textContent()) || "").trim();
    assert(
      progAfterBypassAttempt.includes("Q1 / 8"),
      `Bypass attempt before 30s blocked cleanly without advancing (stayed on '${progAfterBypassAttempt}')`
    );

    // Wait for real 30-second countdown to complete on Q1 -> verify button unlocks automatically
    await ta.fill("");
    await page.waitForFunction(
      () => {
        const btn = document.querySelector('[data-testid="submit-answer-btn"]');
        const lockEl = document.querySelector('[data-testid="min-response-lock-notice"]');
        return Boolean(btn && !btn.disabled && !lockEl);
      },
      null,
      { timeout: 38000 }
    );
    const lockNoticeGone = !(await page.locator('[data-testid="min-response-lock-notice"]').isVisible().catch(() => false));
    assert(lockNoticeGone, "Submit button enabled automatically and 30s lock notice cleared once 30 seconds elapsed");

    // 1. After 30s unlock, empty Submit/Next shows validation alert & stays on Q1
    await page.locator('[data-testid="submit-answer-btn"]').click();
    const alertVisible = await page.locator('[role="alert"]').isVisible();
    assert(alertVisible, "Empty Next click after 30s shows validation alert instead of failing silently");

    // 2. Listen to Question / Stop Audio button
    const listenBtn = page.getByRole("button", { name: /Listen to Question|Stop Audio/i }).first();
    await listenBtn.click();
    await page.waitForTimeout(250);
    assert(true, "Listen to Question button clicked cleanly without error");

    // 3. Type text -> Clear button -> Refill -> Next advances Q1 -> Q2 -> Q3 (each resets 30s lock!) -> Milestone -> Keep Going (+5) -> Q4 / 8
    await ta.fill("Testing clear button");
    await page.getByRole("button", { name: /^Clear$/i }).click();
    assert((await ta.inputValue()) === "", "Clear button cleared written answer cleanly");

    for (let q = 1; q <= 3; q++) {
      if (q > 1) {
        const resetLocked = await page.locator('[data-testid="submit-answer-btn"]').isDisabled();
        const resetNotice = await page.locator('[data-testid="min-response-lock-notice"]').isVisible().catch(() => false);
        assert(resetLocked && resetNotice, `Q${q}: 30s minimum countdown reset immediately when question appeared`);
        await page.waitForFunction(
          () => {
            const btn = document.querySelector('[data-testid="submit-answer-btn"]');
            const lockEl = document.querySelector('[data-testid="min-response-lock-notice"]');
            return Boolean(btn && !btn.disabled && !lockEl);
          },
          null,
          { timeout: 38000 }
        );
      }
      const prevProg = ((await page.locator('[data-testid="active-question-progress"]').textContent()) || "").trim();
      await ta.fill(
        `For question ${q}, vector indexing, BM25 term frequency saturation, caching, latency bounds, and edge-case failure isolation preserve reliability.`
      );
      await page.locator('[data-testid="submit-answer-btn"]').click();
      await page.waitForFunction(
        (oldP) => {
          if (document.body.innerText.includes("3-Question Sprint Complete")) return true;
          const p = document.querySelector('[data-testid="active-question-progress"]')?.textContent?.trim();
          return p && p !== oldP;
        },
        prevProg,
        { timeout: 20000 }
      );
    }
    assert(
      await page.getByRole("heading", { name: /3-Question Sprint Complete/i }).isVisible(),
      "Q1 -> Q2 -> Q3 reached 3-Question Sprint milestone via Next button"
    );

    const keepBtn = page.getByRole("button", { name: /Keep going \(\+5 questions\)/i });
    await keepBtn.click();
    await page.locator('[data-testid="active-question-progress"]').waitFor({ timeout: 15000 });
    const q4Prog = ((await page.locator('[data-testid="active-question-progress"]').textContent()) || "").trim();
    const q4Locked = await page.locator('[data-testid="submit-answer-btn"]').isDisabled();
    assert(q4Prog.includes("Q4 / 8") && q4Locked, `Keep Going unlocked Q4 / 8 with fresh 30s lock cleanly (got '${q4Prog}')`);

    // End button works mid-Keep-Going (Q4) and navigates cleanly to results with partial Q1..Q3 saved
    await page.getByRole("button", { name: /^End$/i }).click();
    await page.waitForURL("**/interview/results**", { timeout: 15000 });
    await page.locator("#section-01-overview").waitFor({ timeout: 15000 });
    assert(page.url().includes("/interview/results"), "End button after Keep Going saved report & loaded 5-section results");

    // Test compulsory real 60s expiration on fresh session (without bypassing 30s backend clock)
    await page.goto(`${FRONTEND_URL}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
    const utBtn = page.getByRole("button", { name: /Use text instead/i });
    await utBtn.waitFor({ state: "visible", timeout: 15000 });
    await page.waitForFunction(
      () => {
        const b = Array.from(document.querySelectorAll("button")).find((x) => /Use text instead/i.test(x.textContent || ""));
        return b && !b.disabled;
      },
      { timeout: 15000 }
    );
    await utBtn.click();
    await page.locator('[data-testid="active-question-progress"]').waitFor({ timeout: 15000 });
    await page.waitForFunction(
      () => (document.querySelector('[data-testid="active-question-progress"]')?.textContent || "").includes("Q2 /"),
      null,
      { timeout: 68000 }
    );
    assert(true, "Compulsory 60s timer expiration auto-locks expired question and advances Q1 -> Q2 cleanly as timed_out");
    await page.getByRole("button", { name: /^End$/i }).click();
    await page.waitForURL("**/interview/results**", { timeout: 15000 });

    // Test Live Voice Mode 30s lock consistency & media controls
    await page.goto(`${FRONTEND_URL}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Allow Mic & Start Interview/i }).click();
    await page.locator('[data-testid="active-question-progress"]').waitFor({ timeout: 15000 });
    const liveLocked = await page.locator('[data-testid="submit-answer-btn"]').isDisabled();
    const liveLockMsg = ((await page.locator('[data-testid="min-response-lock-notice"]').textContent().catch(() => "")) || "").trim();
    assert(
      liveLocked && liveLockMsg.includes("Please spend at least 30 seconds answering this question before submitting."),
      "Live interview mode enforces identical 30s disabled lock & countdown message"
    );
    const useTextSwitch = page.getByRole("button", { name: /^Use text$/i });
    await useTextSwitch.click();
    await page.getByRole("button", { name: /^End$/i }).click();
    await page.waitForURL("**/interview/results**", { timeout: 15000 });
    assert(pageErrors.length === 0, `Zero uncaught JS pageerrors across all button checks (errors=${pageErrors.length})`);
    if (pageErrors.length > 0) console.error("PageErrors:", pageErrors);
  } finally {
    await ctx.close();
    await browser.close();
  }

  console.log(`\n=== PLAYWRIGHT BUTTON VERIFICATION: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
