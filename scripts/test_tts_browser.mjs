/**
 * Real Browser (Playwright) Desktop & Mobile Verification for Listen to Question (Groq TTS)
 *
 * Self-contained: launches `vite preview` on a local test port and drives Chromium across
 * Desktop (1280x800) and Mobile (375x812) viewports.
 */

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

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

function buildPlayableWavBytes(durationSec = 1.2, sampleRate = 24000) {
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataBytes = numSamples * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);
  // Subtle 440Hz sine wave so Chromium decodes a real playable audio stream
  for (let i = 0; i < numSamples; i++) {
    const sample = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 4000);
    buf.writeInt16LE(sample, 44 + i * 2);
  }
  return buf;
}

let passed = 0;
let failed = 0;
function assert(msg, cond) {
  if (cond) {
    passed++;
    console.log(`  ✓ ${msg}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${msg}`);
  }
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

async function runViewportScenario(browser, baseUrl, viewport, label) {
  console.log(`\n--- Testing ${label} (${viewport.width}x${viewport.height}) ---`);
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const wavPayload = buildPlayableWavBytes(1.2);
  let ttsRequests = [];
  let ttsMode = "normal"; // "normal" | "delay" | "rate_limit" | "network_fail"

  // Track HTMLAudioElement play/pause/ended calls inside page without breaking native Audio
  await page.addInitScript(() => {
    window.__timeOffsetMs = 0;
    const origDateNow = Date.now.bind(Date);
    Date.now = () => origDateNow() + window.__timeOffsetMs;

    window.__ttsAudioEvents = [];
    const OrigAudio = window.Audio;
    window.Audio = function (...args) {
      const el = new OrigAudio(...args);
      window.__ttsAudioEl = el;
      el.addEventListener("play", () => window.__ttsAudioEvents.push("play"));
      el.addEventListener("pause", () => window.__ttsAudioEvents.push("pause"));
      el.addEventListener("ended", () => window.__ttsAudioEvents.push("ended"));
      return el;
    };
  });

  // Mock backend APIs so browser test verifies real InterviewRoom UI + TTS state machine deterministically
  const q1 = {
    id: "M01-001",
    questionNumber: 1,
    questionText: "How do AI, machine learning, deep learning, and generative AI relate to one another?",
    context: "Expected focus areas: Position AI as broad field; Describe ML as data-driven learning.",
    topic: "AI Foundations",
    difficulty: "easy",
    expectedPoints: ["Position AI as broad field"],
  };
  const q2 = {
    id: "M02-001",
    questionNumber: 2,
    questionText: "What is the geometric meaning of eigenvalues and eigenvectors in SVD?",
    context: "Expected focus areas: Direction preservation; Variance maximization.",
    topic: "Linear Algebra",
    difficulty: "medium",
    expectedPoints: ["Explain vectors that scale without changing direction"],
  };
  const q3 = {
    id: "M03-001",
    questionNumber: 3,
    questionText: "How do you diagnose high bias versus high variance in ML models?",
    context: "Expected focus areas: Learning curves; Regularization.",
    topic: "ML Trade-offs",
    difficulty: "medium",
    expectedPoints: ["Learning curves"],
  };

  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathname = url.pathname;

    if (pathname === "/api/auth/me") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          user: { id: "u_test_1", name: "Test Student", email: "student@prepspaces.com" },
        }),
      });
      return;
    }

    if (pathname === "/api/voice/tts") {
      const body = JSON.parse(req.postData() || "{}");
      ttsRequests.push(body);
      if (ttsMode === "delay") {
        await new Promise((r) => setTimeout(r, 450));
      } else if (ttsMode === "rate_limit") {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          headers: { "Retry-After": "15" },
          body: JSON.stringify({ code: "TTS_RATE_LIMITED", retryAfterSeconds: 15, message: "Rate limited" }),
        });
        return;
      } else if (ttsMode === "network_fail") {
        await route.abort("failed");
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "audio/wav",
        headers: { "X-TTS-Cache": "MISS" },
        body: wavPayload,
      });
      return;
    }

    if (pathname === "/api/interviews" && req.method() === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          session: {
            id: "int_browser_test_1",
            status: "PENDING",
            courseId: "ai-engineering",
            moduleId: "all",
            maxQuestions: 3,
            levelTotalQuestions: 6,
            questions: [q1, q2, q3],
            currentQuestionIndex: 0,
            currentQuestion: q1,
          },
          currentQuestion: q1,
        }),
      });
      return;
    }

    if (pathname === "/api/interviews/int_browser_test_1/start" && req.method() === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "ADMITTED",
          slotId: "slot_1",
          assignedKeyIndex: 1,
          session: {
            id: "int_browser_test_1",
            status: "ACTIVE",
            courseId: "ai-engineering",
            moduleId: "all",
            maxQuestions: 3,
            levelTotalQuestions: 6,
            questions: [q1, q2, q3],
            currentQuestionIndex: 0,
          },
          currentQuestion: q1,
        }),
      });
      return;
    }

    if (pathname === "/api/interviews/int_browser_test_1/answers" && req.method() === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          evaluation: { rating_0_4: 3, score_100: 75, rating_label: "Good", evaluation_reasoning: "Solid." },
          nextQuestion: q2,
          session: {
            id: "int_browser_test_1",
            status: "ACTIVE",
            courseId: "ai-engineering",
            moduleId: "all",
            maxQuestions: 3,
            levelTotalQuestions: 6,
            questions: [q1, q2, q3],
            currentQuestionIndex: 1,
          },
        }),
      });
      return;
    }

    if (pathname === "/api/interviews/int_browser_test_1/end" && req.method() === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true }),
    });
  });

  // Seed authenticated user in localStorage so guest Q1 preview gate doesn't intercept Q1 -> Q2
  await page.goto(`${baseUrl}/`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.setItem("prepspaces_auth_token", "test_jwt_token_123");
    localStorage.setItem("prepspaces_auth_user", JSON.stringify({ id: "u_test_1", name: "Test Student", email: "student@prepspaces.com" }));
  });

  await page.goto(`${baseUrl}/interview?courseId=ai-engineering&moduleId=all`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Use text instead/i }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Use text instead/i }).click();
  await page.locator('[data-testid="active-question-text"]').waitFor({ timeout: 15000 });

  await page.waitForTimeout(300);
  assert(`${label}: Zero TTS requests fired automatically on preflight or question load (no autoplay)`, ttsRequests.length === 0);

  const listenBtn = page.locator('[data-testid="listen-question-btn"]');
  assert(`${label}: Listen to Question button is visible`, await listenBtn.isVisible());
  assert(`${label}: Initial button label is 'Listen to Question'`, ((await listenBtn.textContent()) || "").includes("Listen to Question"));

  // 1. Click Listen to Question during delayed fetch -> verify loading state & duplicate-click protection
  ttsMode = "delay";
  await listenBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Loading Audio"), null, { timeout: 3000 });
  assert(`${label}: Loading state shown while generating audio`, true);

  // Rapid repeated clicks while loading must NOT trigger duplicate requests
  await listenBtn.click();
  await listenBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Pause Audio"), null, { timeout: 5000 });
  assert(`${label}: Repeated clicks during loading prevented duplicate TTS requests (count=${ttsRequests.length})`, ttsRequests.length === 1);
  assert(
    `${label}: Request speaks ONLY questionText and excludes context/expected focus areas`,
    ttsRequests[0].text === q1.questionText && !ttsRequests[0].text.includes("Expected focus areas")
  );

  // 2. Pause & Resume
  await listenBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Resume Audio"), null, { timeout: 3000 });
  const isPausedAfterClick = await page.evaluate(() => Boolean(window.__ttsAudioEl && window.__ttsAudioEl.paused));
  assert(`${label}: Clicking Pause Audio pauses HTMLAudioElement`, isPausedAfterClick);

  await listenBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Pause Audio"), null, { timeout: 3000 });
  const isPlayingAfterResume = await page.evaluate(() => Boolean(window.__ttsAudioEl && !window.__ttsAudioEl.paused));
  assert(`${label}: Clicking Resume Audio resumes playback`, isPlayingAfterResume);

  // 3. Wait for playback end -> Replay Question -> zero duplicate backend request
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Replay Question"), null, { timeout: 5000 });
  assert(`${label}: Shows 'Replay Question' after audio finishes`, true);

  const reqsBeforeReplay = ttsRequests.length;
  await listenBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Pause Audio"), null, { timeout: 3000 });
  assert(`${label}: Replay plays from client cache with zero new TTS API calls`, ttsRequests.length === reqsBeforeReplay);

  // 4. Move to Q2 while Q1 audio is playing -> audio must stop & button reset to Listen to Question
  await page.evaluate(() => {
    window.__timeOffsetMs += 35000;
  });
  await page.locator("textarea").first().fill("AI is the broad umbrella, ML learns from data, DL uses neural layers, and GenAI synthesizes new content.");
  await page.waitForFunction(() => !document.querySelector('[data-testid="submit-answer-btn"]')?.disabled, null, { timeout: 5000 });
  await page.locator('[data-testid="submit-answer-btn"]').click();
  await page.waitForFunction(() => document.querySelector('[data-testid="active-question-text"]')?.textContent?.includes("eigenvalues"), null, { timeout: 5000 });

  const stoppedOnNext = await page.evaluate(() => Boolean(window.__ttsAudioEl && window.__ttsAudioEl.paused));
  const btnTextOnQ2 = ((await listenBtn.textContent()) || "").trim();
  assert(`${label}: Moving to Q2 stops previous audio and resets button (paused=${stoppedOnNext}, label='${btnTextOnQ2}')`, stoppedOnNext && btnTextOnQ2.includes("Listen to Question"));
  assert(`${label}: Q2 does NOT autoplay`, ttsRequests.length === 1);

  // 5. Rate-limit (429) and Network Failure UI handling on Q2
  ttsMode = "rate_limit";
  await listenBtn.click();
  await page.waitForFunction(() => document.body.innerText.includes("rate-limited"), null, { timeout: 4000 });
  assert(`${label}: Rate-limit (429) shows clear retry notice without crashing`, ((await listenBtn.textContent()) || "").includes("Listen to Question"));

  ttsMode = "network_fail";
  await listenBtn.click();
  await page.waitForFunction(() => document.body.innerText.includes("Network error") || document.body.innerText.includes("Unable to generate"), null, { timeout: 4000 });
  assert(`${label}: Network failure shows clear retry notice and allows retrying`, true);

  // 6. Start playing Q2 audio, then End interview -> audio stops cleanly
  ttsMode = "normal";
  await listenBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-testid="listen-question-btn"]')?.textContent?.includes("Pause Audio"), null, { timeout: 4000 });
  await page.getByRole("button", { name: /^End$/i }).click();
  await page.waitForTimeout(300);
  const stoppedOnEnd = await page.evaluate(() => Boolean(!window.__ttsAudioEl || window.__ttsAudioEl.paused));
  assert(`${label}: Ending interview stops audio playback cleanly`, stoppedOnEnd);
  assert(`${label}: Zero uncaught page errors`, pageErrors.length === 0);

  await context.close();
}

async function run() {
  console.log("=== PREPSPACES GROQ TTS BROWSER E2E (DESKTOP & MOBILE) ===");
  const executablePath = resolveBrowserExecutable();
  const previewProc = spawn(
    process.execPath,
    [path.resolve("node_modules/vite/bin/vite.js"), "preview", "--host", "127.0.0.1", "--port", "4179", "--strictPort"],
    { stdio: "ignore" }
  );

  const baseUrl = "http://127.0.0.1:4179";
  try {
    await waitForServer(baseUrl);
    const browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
    });
    try {
      await runViewportScenario(browser, baseUrl, { width: 1280, height: 800 }, "Desktop");
      await runViewportScenario(browser, baseUrl, { width: 375, height: 812 }, "Mobile");
    } finally {
      await browser.close();
    }
  } finally {
    previewProc.kill();
  }

  console.log("\n==============================================");
  console.log(`TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==============================================");
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error("Browser E2E failed:", err);
  process.exit(1);
});
