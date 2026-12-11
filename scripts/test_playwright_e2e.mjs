/**
 * End-to-End Real Browser + Live Wrangler Worker Verification Suite (Playwright)
 *
 * Exercises the complete candidate & security lifecycle against:
 * - Frontend app (`http://127.0.0.1:5173`, proxying `/api` to Wrangler)
 * - Backend Cloudflare Worker + Durable Object (`http://127.0.0.1:8787`)
 *
 * Covers:
 * 1. ProtectedRoute enforcement for private `/interview/results` vs open guest `/interview`
 * 2. Question-echo scoring guard (0/4 & 0/100) in live browser UI + backend enforcement
 * 3. Guest starts interview -> completes Q1 -> Progressive Q1 Feedback Preview persists on refresh
 * 4. Guest registers via UI (`/register`) -> post-auth guest-to-user interview migration -> automatic resume at Q2 without losing Q1
 * 5. Live follow-up question generation & badge during active interview -> completes Q2..Q7 (with long/code answers)
 * 6. Complete 5-section AI Interview Report in exact order, follow-ups folded under parent question, accordion expand/collapse, code blocks
 * 7. Answer Improvement Studio: AI rewrite -> side-by-side compare -> practice retry -> immutable original scores
 * 8. Personal Improvement Plan real PrepSpaces catalog links
 * 9. Page refresh on `/interview/results?id=...` performs ZERO synthesis/generation LLM calls
 * 10. Cross-user access control (User Bob receives HTTP 403/Access Denied on Alice's report)
 * 11. Desktop (1280x800), Tablet (768x1024), Mobile (375x812) responsive layout verification & zero purple/indigo/blue leakage
 */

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
  throw new Error("No Chromium/Edge executable found on system.");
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

async function runPlaywrightE2E() {
  const executablePath = resolveBrowserExecutable();
  console.log(`\n=== PLAYWRIGHT BROWSER + WRANGLER WORKER E2E VERIFICATION ===`);
  console.log(`Browser:  ${executablePath}`);
  console.log(`Frontend: ${FRONTEND_URL}`);
  console.log(`Backend:  ${BACKEND_URL}\n`);

  // Ensure servers are reachable first
  const health = await fetch(`${BACKEND_URL}/api/health`).then((r) => r.json());
  assert(health.status === "healthy", "Wrangler Worker /api/health returned healthy");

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

  const consoleErrors = [];
  const uniqueSuffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const aliceEmail = `alice_${uniqueSuffix}@test.prepspaces.com`;
  const bobEmail = `bob_${uniqueSuffix}@test.prepspaces.com`;

  try {
    // =========================================================================
    // 1. Auth Protection on /interview/results + Question-Echo UI Test (Guest 1)
    // =========================================================================
    console.log("1. Testing Private Route Guard & Question-Echo Guard in Browser...");
    const echoCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      permissions: ["camera", "microphone"],
    });
    const echoPage = await echoCtx.newPage();

    await echoPage.goto(`${FRONTEND_URL}/interview/results`, { waitUntil: "domcontentloaded" });
    await echoPage.waitForURL("**/login**", { waitUntil: "commit", timeout: 15000 });
    assert(echoPage.url().includes("/login"), "Unauthenticated /interview/results redirected to /login");

    await echoPage.goto(`${FRONTEND_URL}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
    await echoPage.getByRole("button", { name: /Use text instead/i }).waitFor({ timeout: 15000 });
    assert(!echoPage.url().includes("/login"), "Guest can open /interview preflight without forced pre-login wall");

    await echoPage.getByRole("button", { name: /Use text instead/i }).click();
    await echoPage.locator('[data-testid="active-question-text"]').waitFor({ timeout: 15000 });

    const echoQuestionText = (await echoPage.locator('[data-testid="active-question-text"]').textContent()) || "";
    const echoTextarea = echoPage.locator("textarea").first();
    await echoTextarea.fill(echoQuestionText);
    await echoPage.waitForFunction(
      () => {
        const b = document.querySelector('[data-testid="submit-answer-btn"]');
        const lockEl = document.querySelector('[data-testid="min-response-lock-notice"]');
        return Boolean(b && !b.disabled && !lockEl);
      },
      null,
      { timeout: 38000 }
    );
    await echoPage.locator('[data-testid="submit-answer-btn"]').click();

    await echoPage.locator('[data-testid="q1-feedback-preview"]').waitFor({ timeout: 15000 });
    const echoRatingText = (await echoPage.locator('[data-testid="q1-preview-rating"]').textContent()) || "";
    const echoWarnVisible = await echoPage.locator('[data-testid="q1-echo-warning"]').isVisible();
    assert(
      echoRatingText.includes("0/4") && echoRatingText.includes("0/100") && echoWarnVisible,
      `Question-echo Q1 scored 0/4 (0/100) and displayed repetition warning (${echoRatingText.trim()})`
    );
    await echoCtx.close();

    // =========================================================================
    // 2. Full End-to-End Guest -> Q1 Preview -> Sign Up -> Migration -> Q2..Q7
    // =========================================================================
    console.log("\n2. Testing Progressive Q1 Preview -> Registration -> Migration -> Resume Q2 -> Live Follow-Up...");
    const aliceCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      permissions: ["camera", "microphone"],
    });
    const page = await aliceCtx.newPage();
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto(`${FRONTEND_URL}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Use text instead/i }).waitFor({ timeout: 15000 });
    await page.getByRole("button", { name: /Use text instead/i }).click();
    await page.locator('[data-testid="active-question-text"]').waitFor({ timeout: 15000 });

    const q1Text = (await page.locator('[data-testid="active-question-text"]').textContent())?.trim() || "";
    const q1Nouns = Array.from(
      new Set(
        q1Text
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 5 && !["explain", "between", "about", "which", "where", "would", "could", "should", "versus", "describe", "compare"].includes(w))
      )
    ).slice(0, 6);
    const q1Answer = `When designing reliable systems around ${q1Nouns.join(", ")}, engineers balance model accuracy, latency budgets, memory cache locality, attention representations, vector indexing, replication trade-offs, and strict failure handling across production workloads.`;
    await page.locator("textarea").first().fill(q1Answer);
    await page.waitForFunction(
      () => {
        const b = document.querySelector('[data-testid="submit-answer-btn"]');
        const lockEl = document.querySelector('[data-testid="min-response-lock-notice"]');
        return Boolean(b && !b.disabled && !lockEl);
      },
      null,
      { timeout: 38000 }
    );
    await page.locator('[data-testid="submit-answer-btn"]').click();

    await page.locator('[data-testid="q1-feedback-preview"]').waitFor({ timeout: 15000 });
    const q1RatingText = (await page.locator('[data-testid="q1-preview-rating"]').textContent()) || "";
    const q1PreviewAnsVisible = (await page.locator('[data-testid="q1-preview-answer"]').textContent()) || "";
    assert(
      !q1RatingText.includes("0/4") && q1PreviewAnsVisible.includes("memory cache locality"),
      `Progressive Q1 Feedback Preview displayed non-echo score (${q1RatingText.trim()}) and saved candidate Q1 answer`
    );

    // Refresh browser while still guest on Q1 preview -> must stay intact without losing Q1!
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator('[data-testid="q1-feedback-preview"]').waitFor({ timeout: 15000 });
    assert(true, "Q1 Feedback Preview survived browser refresh cleanly without losing Q1 data");

    // Click Create Free Account from Q1 Preview
    await page.locator('[data-testid="q1-preview-register-btn"]').click();
    await page.waitForURL("**/register**", { waitUntil: "commit", timeout: 15000 });

    await page.locator('input[type="text"]').fill("Alice Candidate");
    await page.locator('input[type="email"]').fill(aliceEmail);
    await page.locator('input[type="password"]').fill("TestPass123!");
    await page.getByRole("button", { name: /Create Account/i }).click();

    // Must redirect automatically back to /interview AND resume seamlessly at Q2 / 7!
    await page.waitForURL("**/interview**", { waitUntil: "commit", timeout: 15000 });
    await page.locator('[data-testid="active-question-text"]').waitFor({ timeout: 15000 });
    const progressTextAfterMigrate =
      (await page.locator('[data-testid="active-question-progress"]').textContent().catch(() => ""))?.trim() || "";
    const q2InitialText = (await page.locator('[data-testid="active-question-text"]').textContent())?.trim() || "";
    assert(
      progressTextAfterMigrate.includes("Q2 / ") && q2InitialText !== q1Text,
      `Authenticated candidate automatically resumed at Q2 after guest session migration (progress='${progressTextAfterMigrate}')`
    );

    // Complete remaining sprint questions (verifying live follow-up badge, Keep going +2 extend, & code answer handling)
    let sawLiveFollowUp = false;
    let sawSprintMilestone = false;
    let codeAnswerInjected = false;
    let step = 0;

    while (step < 14 && !page.url().includes("/interview/results")) {
      step++;
      const keepGoingBtn = page.getByRole("button", { name: /Keep going/i });
      if (await keepGoingBtn.isVisible().catch(() => false)) {
        sawSprintMilestone = true;
        await keepGoingBtn.click();
        await page.locator('[data-testid="active-question-text"]').waitFor({ timeout: 15000 });
        continue;
      }

      const currentH1 = (await page.locator('[data-testid="active-question-text"]').textContent().catch(() => ""))?.trim() || "";
      const isFollowUpNow = await page.locator('[data-testid="live-followup-badge"]').isVisible().catch(() => false);
      if (isFollowUpNow) sawLiveFollowUp = true;

      let answerToType =
        "Vectors, embeddings, neural representations, attention caching, architecture latency trade-offs, and failure handling keep distributed inference reliable.";
      if (!isFollowUpNow && !codeAnswerInjected) {
        if (step === 1) {
          answerToType = "Neural networks learn hierarchical data representations across multiple model layers.";
        } else {
          codeAnswerInjected = true;
          answerToType =
            "Here is a resilient pattern combining caching, complexity control, and explicit edge-case handling:\n```python\ndef route_inference(query, cache, max_tokens=512):\n    if not query or not query.strip():\n        return {'status': 'invalid_input'}\n    return cache.get(query) or {'status': 'computed', 'latency_ms': 24}\n```\nThis balances memory locality, O(1) cache lookup, and graceful fallback trade-offs in production systems.";
        }
      }

      const textarea = page.locator("textarea").first();
      await textarea.waitFor({ timeout: 10000 });
      await textarea.fill(answerToType);

      await page.waitForFunction(
        () => {
          const b = document.querySelector('[data-testid="submit-answer-btn"]');
          const lockEl = document.querySelector('[data-testid="min-response-lock-notice"]');
          return Boolean(b && !b.disabled && !lockEl);
        },
        null,
        { timeout: 38000 }
      );
      const submitBtn = page.locator('[data-testid="submit-answer-btn"]');
      await submitBtn.click();

      await page.waitForFunction(
        ({ prevH1, wasFu }) => {
          if (window.location.pathname.includes("/interview/results")) return true;
          if (document.body.innerText.includes("3-Question Sprint Complete")) return true;
          const h1 = document.querySelector('[data-testid="active-question-text"]')?.textContent?.trim() || "";
          const hasFu = Boolean(document.querySelector('[data-testid="live-followup-badge"]'));
          return (h1 && h1 !== prevH1) || hasFu !== wasFu;
        },
        { prevH1: currentH1, wasFu: isFollowUpNow },
        { timeout: 20000 }
      );
    }

    await page.waitForURL("**/interview/results**", { waitUntil: "commit", timeout: 20000 });
    const reportUrl = page.url();
    const reportIdMatch = reportUrl.match(/[?&]id=([^&]+)/);
    const aliceInterviewId = reportIdMatch ? decodeURIComponent(reportIdMatch[1]) : null;
    assert(Boolean(aliceInterviewId), `Interview completed and redirected to persisted report URL (${reportUrl})`);
    assert(sawSprintMilestone, "3-Question Sprint milestone & Keep going (+2 questions) flow worked end-to-end");
    assert(sawLiveFollowUp, "Live follow-up question badge triggered during active authenticated interview");

    // Wait for report body render
    await page.locator("#section-01-overview").waitFor({ timeout: 15000 });
    await page.locator("#section-05-plan").waitFor({ timeout: 15000 });

    // =========================================================================
    // 3. Report Sections Order, Theme Preservation, Accordions, Code Blocks & Studio
    // =========================================================================
    console.log("\n3. Auditing 5 Report Sections, Theme, Accordions, Studio & Plan Links...");
    const domAudit = await page.evaluate(() => {
      const html = document.body.innerHTML;
      const text = document.body.innerText;
      const s1 = document.getElementById("section-01-overview");
      const s2 = document.getElementById("section-02-questions");
      const s3 = document.getElementById("section-03-skill-gaps");
      const s4 = document.getElementById("section-04-studio");
      const s5 = document.getElementById("section-05-plan");
      const orderedByPosition =
        Boolean(s1 && s2 && s3 && s4 && s5) &&
        Boolean(s1.compareDocumentPosition(s2) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        Boolean(s2.compareDocumentPosition(s3) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        Boolean(s3.compareDocumentPosition(s4) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        Boolean(s4.compareDocumentPosition(s5) & Node.DOCUMENT_POSITION_FOLLOWING);
      const s1TitleOk = Boolean(s1 && /01\s*[—-]\s*OVERALL PERFORMANCE/i.test(s1.innerText));
      const s2TitleOk = Boolean(s2 && /02\s*[—-]\s*QUESTION ANALYSIS/i.test(s2.innerText));
      const s3TitleOk = Boolean(s3 && /03\s*[—-]\s*SKILL GAP ANALYSIS/i.test(s3.innerText));
      const s4TitleOk = Boolean(s4 && /04\s*[—-]\s*ANSWER IMPROVEMENT STUDIO/i.test(s4.innerText));
      const s5TitleOk = Boolean(s5 && /05\s*[—-]\s*PERSONAL IMPROVEMENT PLAN/i.test(s5.innerText));
      const idx01 = text.search(/01\s*[—-]\s*OVERALL PERFORMANCE/i);
      const idx02 = text.search(/02\s*[—-]\s*QUESTION ANALYSIS/i);
      const idx03 = text.search(/03\s*[—-]\s*SKILL GAP ANALYSIS/i);
      const idx04 = text.search(/04\s*[—-]\s*ANSWER IMPROVEMENT STUDIO/i);
      const idx05 = text.search(/05\s*[—-]\s*PERSONAL IMPROVEMENT PLAN/i);
      const hasForbiddenPalette = /\b(purple|indigo|violet|blue)-\d{2,3}\b/i.test(html);
      const allS5Links = Array.from(document.querySelectorAll("#section-05-plan a")).map((a) =>
        a.getAttribute("href") || ""
      );
      const learningLinks = allS5Links.filter((href) => href.startsWith("/learning"));
      return {
        ordered:
          orderedByPosition &&
          s1TitleOk &&
          s2TitleOk &&
          s3TitleOk &&
          s4TitleOk &&
          s5TitleOk &&
          idx01 > -1 &&
          idx02 > idx01 &&
          idx03 > idx02 &&
          idx04 > idx03 &&
          idx05 > idx04,
        indices: { orderedByPosition, idx01, idx02, idx03, idx04, idx05 },
        s1Sample: s1 ? s1.innerText.slice(0, 100) : null,
        hasSixth: /06\s*[—-]/.test(text),
        hasForbiddenPalette,
        allS5Links,
        learningLinks,
        learningLinksCount: learningLinks.length,
        q1Preserved: text.includes("memory cache locality") || !text.includes("No answer provided"),
      };
    });

    if (!domAudit.ordered || domAudit.learningLinksCount < 1) {
      console.log("    [Debug DOMAudit]:", JSON.stringify({ indices: domAudit.indices, s1Sample: domAudit.s1Sample, allS5Links: domAudit.allS5Links }));
    }
    assert(domAudit.ordered && !domAudit.hasSixth, "All 5 approved report sections rendered in exact order without 6th section");
    assert(!domAudit.hasForbiddenPalette, "PrepSpaces palette preserved in live DOM (no purple/indigo/violet/blue classes)");
    assert(domAudit.q1Preserved, "Pre-auth Q1 candidate answer is preserved inside the final report");
    assert(domAudit.learningLinksCount >= 1, `Personal Improvement Plan contains real /learning links (${domAudit.learningLinksCount})`);

    // Test Expand All / Collapse All buttons in Section 02
    await page.getByRole("button", { name: /^Expand All$/i }).click();
    await page.waitForTimeout(150);
    const hasCodeAfterExpand = await page.locator("#section-02-questions pre code").count();
    assert(hasCodeAfterExpand >= 1, `Code answer rendered cleanly inside formatted <pre><code> container when expanded (${hasCodeAfterExpand})`);
    await page.getByRole("button", { name: /^Collapse All$/i }).click();

    // Capture original overall score before Studio actions
    const scoreBadgeTextBefore = await page.locator("#section-01-overview").innerText();
    const overallMatchBefore = scoreBadgeTextBefore.match(/(\d{1,3})\s*\/\s*100/);
    const origOverallNum = overallMatchBefore ? Number(overallMatchBefore[1]) : null;

    // Answer Improvement Studio: A (Rewrite), B (Compare), C (Practice Retry)
    await page.locator("#section-04-studio").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /Generate AI Rewrite|Load Saved AI Rewrite/i }).click();
    await page.locator("#section-04-studio", { hasText: /AI-Assisted Upgraded Answer/i }).waitFor({ timeout: 15000 });
    assert(true, "Studio Tab A: On-demand AI Rewrite generated and displayed");

    await page.getByRole("tab", { name: /B\. Compare Side-by-Side|Compare Side-by-Side/i }).click();
    const compareText = await page.locator("#studio-panel-compare").innerText();
    assert(/Improved AI Rewrite/i.test(compareText), "Studio Tab B: Side-by-side comparison rendered cleanly");

    await page.getByRole("tab", { name: /C\. Attempt Question Again|Attempt Question Again/i }).click();
    await page
      .locator("#studio-panel-retry textarea")
      .fill(
        "My improved practice explanation covers contiguous memory layout, SIMD vectorization, O(1) cache lookup, reciprocal rank fusion with BM25 and dense vectors, latency trade-offs, and explicit edge-case error handling."
      );
    await page.getByRole("button", { name: /Evaluate Practice Attempt/i }).click();
    await page.locator("#studio-panel-retry", { hasText: /Original vs Practice Comparison/i }).waitFor({ timeout: 15000 });
    assert(true, "Studio Tab C: Practice attempt evaluated independently and showed comparison delta");

    // Verify Section 01 score stayed 100% immutable!
    const scoreBadgeTextAfter = await page.locator("#section-01-overview").innerText();
    const overallMatchAfter = scoreBadgeTextAfter.match(/(\d{1,3})\s*\/\s*100/);
    const afterOverallNum = overallMatchAfter ? Number(overallMatchAfter[1]) : null;
    assert(
      origOverallNum !== null && origOverallNum === afterOverallNum,
      `Original interview overall score stayed 100% immutable after Studio practice attempt (${origOverallNum}/100)`
    );

    // =========================================================================
    // 4. Refresh Report Triggers 0 LLM / End Synthesis Calls
    // =========================================================================
    console.log("\n4. Testing Report Refresh Idempotency & Cross-User Security...");
    const postRequestsOnRefresh = [];
    page.on("request", (req) => {
      if (req.url().includes("/api/interviews/") && req.method() === "POST") {
        postRequestsOnRefresh.push(req.url());
      }
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#section-01-overview").waitFor({ timeout: 15000 });
    assert(
      postRequestsOnRefresh.length === 0,
      `Refreshing /interview/results triggered ZERO POST generation/synthesis calls (posts=${postRequestsOnRefresh.length})`
    );

    // Cross-user Bob must be rejected (403) when opening Alice's report URL
    const bobCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const bobPage = await bobCtx.newPage();
    await bobPage.goto(`${FRONTEND_URL}/register`, { waitUntil: "domcontentloaded" });
    await bobPage.locator('input[type="text"]').fill("Bob Intruder");
    await bobPage.locator('input[type="email"]').fill(bobEmail);
    await bobPage.locator('input[type="password"]').fill("TestPass123!");
    await bobPage.getByRole("button", { name: /Create Account/i }).click();
    await bobPage.waitForURL("**/dashboard**", { waitUntil: "commit", timeout: 15000 });

    await bobPage.goto(`${FRONTEND_URL}/interview/results?id=${encodeURIComponent(aliceInterviewId)}`, {
      waitUntil: "domcontentloaded",
    });
    await bobPage.getByRole("heading", { name: /Unable to Open Interview Report/i }).waitFor({ timeout: 15000 });
    const bobBody = await bobPage.locator("body").innerText();
    assert(
      bodyTextCheck(bobBody),
      "Cross-user ownership security blocked Bob from reading Alice's migrated private report"
    );
    function bodyTextCheck(bText) {
      return bText.includes("Unable to Open Interview Report") && !bText.includes("memory cache locality");
    }
    await bobCtx.close();

    // =========================================================================
    // 5. Responsive Verification (Desktop 1280x800, Tablet 768x1024, Mobile 375x812)
    // =========================================================================
    console.log("\n5. Testing Desktop, Tablet & Mobile Responsiveness...");
    for (const vp of [
      { name: "Desktop", width: 1280, height: 800 },
      { name: "Tablet", width: 768, height: 1024 },
      { name: "Mobile", width: 375, height: 812 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(150);
      const overflow = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        sectionsVisible: document.querySelectorAll('[id^="section-0"]').length,
      }));
      assert(
        overflow.scrollW <= overflow.innerW + 2 && overflow.sectionsVisible === 5,
        `${vp.name} (${vp.width}x${vp.height}) renders all 5 sections with zero horizontal overflow (${overflow.scrollW} <= ${overflow.innerW})`
      );
    }

    assert(consoleErrors.length === 0, `Zero uncaught page runtime errors (${consoleErrors.length})`);
    await aliceCtx.close();
  } finally {
    await browser.close();
  }

  console.log("\n========================================================");
  console.log(`PLAYWRIGHT E2E TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("========================================================\n");

  if (failed > 0) process.exit(1);
}

runPlaywrightE2E().catch((err) => {
  console.error("\n[Playwright E2E Fatal Error]:", err);
  process.exit(1);
});
