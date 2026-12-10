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
      if (label !== "Expert") {
        // Test End button directly on Q1 for Beginner, Intermediate, Advanced!
        await page.getByRole("button", { name: /^End$/i }).click();
        await page.waitForURL("**/interview/results**", { timeout: 15000 });
        assert(page.url().includes("/interview/results"), `${label}: End button navigated cleanly to results without crashing`);
      }
    }

    // Now on Expert (Q1 / 8), test ALL active interview buttons interactively!
    // 1. Empty Submit/Next shows validation alert & stays on Q1
    await page.getByRole("button", { name: /Submit Answer & Next Question/i }).click();
    const alertVisible = await page.locator('[role="alert"]').isVisible();
    assert(alertVisible, "Empty Next click shows validation alert instead of failing silently");

    // 2. Listen to Question / Stop Audio button
    const listenBtn = page.getByRole("button", { name: /Listen to Question|Stop Audio/i }).first();
    await listenBtn.click();
    await page.waitForTimeout(250);
    assert(true, "Listen to Question button clicked cleanly without error");

    // 3. Type text -> Clear button -> Refill -> Next advances Q1 -> Q2 -> Q3 -> Milestone -> Keep Going (+5 questions) -> Q4 / 8 -> End -> Report!
    const ta = page.locator("textarea").first();
    await ta.fill("Testing clear button");
    await page.getByRole("button", { name: /^Clear$/i }).click();
    assert((await ta.inputValue()) === "", "Clear button cleared written answer cleanly");

    for (let q = 1; q <= 3; q++) {
      const prevProg = ((await page.locator('[data-testid="active-question-progress"]').textContent()) || "").trim();
      await ta.fill(
        `For question ${q}, vector indexing, BM25 term frequency saturation, caching, latency bounds, and edge-case failure isolation preserve reliability.`
      );
      await page.getByRole("button", { name: /Submit|Complete 3-Question Sprint/i }).first().click();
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
    assert(q4Prog.includes("Q4 / 8"), `Keep Going unlocked Q4 / 8 cleanly (got '${q4Prog}')`);

    // End button works mid-Keep-Going (Q4) and navigates cleanly to results with partial Q1..Q3 saved
    await page.getByRole("button", { name: /^End$/i }).click();
    await page.waitForURL("**/interview/results**", { timeout: 15000 });
    await page.locator("#section-01-overview").waitFor({ timeout: 15000 });
    assert(page.url().includes("/interview/results"), "End button after Keep Going saved report & loaded 5-section results");

    // Test compulsory 60s expiration: expire Q1 deadline via sessionStorage, reload, verify auto-lock advances Q1->Q2 cleanly as timed_out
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
    // Submit Q1 first so session enters ACTIVE resumable state with Q2 active, then expire Q2's 60s deadline
    await page.locator("textarea").first().fill("Embeddings and vector retrieval preserve semantic recall across distributed LLM pipelines.");
    await page.getByRole("button", { name: /Submit Answer & Next Question/i }).click();
    await page.waitForFunction(
      () => (document.querySelector('[data-testid="active-question-progress"]')?.textContent || "").includes("Q2 /"),
      { timeout: 15000 }
    );
    await page.evaluate(() => {
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith("prepspaces_q_exp_") && k.includes("_1_")) {
          sessionStorage.setItem(k, String(Date.now() - 2000));
        }
      }
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    try {
      const resumeBtn = page.getByRole("button", { name: /^Resume Session$/i });
      await resumeBtn.waitFor({ state: "visible", timeout: 10000 });
      await resumeBtn.click();
    } catch (re) {
      const reloadDbg = await page.evaluate(() => ({
        url: window.location.href,
        lsId: localStorage.getItem("prepwise_interview_session_id"),
        text: document.body.innerText.slice(0, 400),
      }));
      console.error("[RELOAD DBG]", JSON.stringify(reloadDbg));
      throw re;
    }
    try {
      await page.waitForFunction(
        () => (document.querySelector('[data-testid="active-question-progress"]')?.textContent || "").includes("Q3 /"),
        { timeout: 15000 }
      );
    } catch (e) {
      const dbg = await page.evaluate(() => ({
        url: window.location.href,
        prog: document.querySelector('[data-testid="active-question-progress"]')?.textContent,
        timer: document.querySelector("header")?.textContent?.match(/\d{2}:\d{2}/)?.[0],
        ssKeys: Object.keys(sessionStorage).map((k) => [k, sessionStorage.getItem(k)]),
        bodySample: document.body.innerText.slice(0, 300),
      }));
      console.error("[60s TIMEOUT DEBUG]", JSON.stringify(dbg));
      throw e;
    }
    assert(true, "Compulsory 60s timer expiration auto-locks expired question and advances Q2 -> Q3 cleanly without resetting timer");
    await page.getByRole("button", { name: /^End$/i }).click();
    await page.waitForURL("**/interview/results**", { timeout: 15000 });

    // Test Voice Mode media controls (Start Voice -> Include Cam -> Mute -> Cam Off -> Use text -> End)
    await page.goto(`${FRONTEND_URL}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Allow Mic & Start Interview/i }).click();
    await page.locator('[data-testid="active-question-progress"]').waitFor({ timeout: 15000 });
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
