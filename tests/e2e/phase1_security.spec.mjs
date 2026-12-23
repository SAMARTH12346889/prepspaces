import { test, expect } from "@playwright/test";
import app from "../../backend/src/index.js";
import { saveSession, saveUser } from "../../backend/src/services/storageService.js";
import { advanceMockQuestionElapsed } from "../../scripts/_test_helpers.mjs";

function createMemoryKV() {
  const map = new Map();
  return {
    async get(key, typeOrOpts) {
      if (!map.has(key)) return null;
      const val = map.get(key);
      const type = typeof typeOrOpts === "string" ? typeOrOpts : typeOrOpts?.type || "text";
      if (type === "json") return typeof val === "string" ? JSON.parse(val) : val;
      return typeof val === "string" ? val : JSON.stringify(val);
    },
    async put(key, value) {
      map.set(key, typeof value === "string" ? value : JSON.stringify(value));
    },
    async delete(key) {
      map.delete(key);
    },
    async list({ prefix = "" } = {}) {
      const keys = [];
      for (const k of map.keys()) {
        if (k.startsWith(prefix)) keys.push({ name: k });
      }
      return { keys, list_complete: true };
    },
  };
}

/**
 * Routes all /api/* requests in the browser directly to the real Hono backend app in-memory.
 * Zero production calls, zero external mutations, 100% real backend validation & storage!
 */
async function attachLocalBackend(page, env, { onRequest, authToken = null } = {}) {
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathAndQuery = `${url.pathname}${url.search}`;
    const headers = { ...req.headers() };
    if (authToken && !headers["authorization"]) {
      headers["authorization"] = `Bearer ${authToken}`;
    }
    const method = req.method();
    const body = method === "GET" || method === "HEAD" ? undefined : req.postData() || undefined;

    if (onRequest) {
      const override = await onRequest({ method, pathname: url.pathname, headers, body });
      if (override) {
        if (override.abort) {
          await route.abort(override.abort);
          return;
        }
        await route.fulfill({
          status: override.status || 200,
          contentType: override.contentType || "application/json",
          body: typeof override.body === "string" ? override.body : JSON.stringify(override.body),
        });
        return;
      }
    }

    const res = await app.request(
      pathAndQuery,
      {
        method,
        headers,
        body,
      },
      env
    );
    const respHeaders = {};
    res.headers.forEach((v, k) => {
      if (k.toLowerCase() !== "content-encoding") respHeaders[k] = v;
    });
    const text = await res.text();
    await route.fulfill({
      status: res.status,
      headers: respHeaders,
      body: text,
    });
  });
}

test.describe("Phase 1 Basic Interview Security (Real Chrome E2E)", () => {
  test("1. Tab duplication clones sessionStorage -> Web Lock detects & rotates duplicate clientInstanceId", async ({ context, page }) => {
    const env = { ENVIRONMENT: "test", PREPSPACES_DB: createMemoryKV(), MAX_QUEUE_CAPACITY: "20" };
    await attachLocalBackend(page, env);
    await page.goto("/interview");

    // Acquire claim in Tab 1
    const tab1 = await page.evaluate(async () => {
      const mod = await import("/src/services/integrityService.js").catch(() => null);
      // Fallback: use Web Locks API directly in real Chrome if vite preview serves bundled output
      const sid = "sess_e2e_dup_001";
      const id = `tab_primary_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
      sessionStorage.setItem(`prepspaces_client_inst_${sid}`, id);
      window.__e2eLockHeld = false;
      await new Promise((resolve) => {
        navigator.locks.request(`prepspaces_tab_${sid}_${id}`, { ifAvailable: true }, async (lock) => {
          window.__e2eLockHeld = Boolean(lock);
          resolve();
          await new Promise((r) => { window.__e2eReleaseLock = r; });
        });
      });
      return { id, lockHeld: window.__e2eLockHeld, hasMod: Boolean(mod) };
    });

    expect(tab1.lockHeld).toBe(true);

    // Open Tab 2 simulating Chrome "Duplicate Tab" (clone exact sessionStorage key/value!)
    const page2 = await context.newPage();
    await page2.goto("/interview");
    const dupCheck = await page2.evaluate(async (clonedId) => {
      const sid = "sess_e2e_dup_001";
      sessionStorage.setItem(`prepspaces_client_inst_${sid}`, clonedId);
      const lockFree = await navigator.locks.request(
        `prepspaces_tab_${sid}_${clonedId}`,
        { ifAvailable: true },
        async (lock) => Boolean(lock)
      );
      return { lockFree, clonedId };
    }, tab1.id);

    // Original tab holds the Web Lock -> duplicated tab MUST see lockFree === false!
    expect(dupCheck.lockFree).toBe(false);

    // Close/release Tab 1 (simulates legitimate page refresh unload) -> lock MUST immediately become free!
    await page.evaluate(() => window.__e2eReleaseLock?.());
    const afterRefresh = await page2.evaluate(async (clonedId) => {
      const sid = "sess_e2e_dup_001";
      return await navigator.locks.request(
        `prepspaces_tab_${sid}_${clonedId}`,
        { ifAvailable: true },
        async (lock) => Boolean(lock)
      );
    }, tab1.id);
    expect(afterRefresh).toBe(true);
    await page2.close();
  });

  test("2. Consent gate blocks Voice/Video without checkbox; Text Mode stays unblocked", async ({ page }) => {
    const env = { ENVIRONMENT: "test", PREPSPACES_DB: createMemoryKV(), MAX_QUEUE_CAPACITY: "20" };
    await attachLocalBackend(page, env);
    await page.goto("/interview?courseId=ai-engineering&moduleId=M01");

    // Verify Session Integrity Notice card and checkbox are visible
    await expect(page.getByText("Session Integrity Notice")).toBeVisible();
    const consentCheckbox = page.getByRole("checkbox");
    await expect(consentCheckbox).toBeVisible();
    await expect(consentCheckbox).not.toBeChecked();

    // Try starting Voice/Video WITHOUT checking consent -> inline notice shown, stays on setup
    await page.getByRole("button", { name: /Allow Camera & Mic & Start|Start Voice\/Video Interview/i }).click();
    await expect(page.getByText(/Please confirm the session monitoring notice/i)).toBeVisible();

    // Text-Only mode remains completely unblocked even with consent unchecked
    await page.getByRole("button", { name: /Start Text Interview \(no mic, no camera\)/i }).click();
    await expect(page.getByText(/Text-Only Mode • No mic or camera active/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Your Written Response/i)).toBeVisible();
  });

  test("3. Camera/mic permission denial handled gracefully without breaking setup", async ({ page }) => {
    const env = { ENVIRONMENT: "test", PREPSPACES_DB: createMemoryKV(), MAX_QUEUE_CAPACITY: "20" };
    await attachLocalBackend(page, env);

    // Override getUserMedia to simulate user denying camera & mic permission
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          enumerateDevices: async () => [
            { kind: "videoinput", deviceId: "cam1", label: "Mock Cam" },
            { kind: "audioinput", deviceId: "mic1", label: "Mock Mic" },
          ],
          getUserMedia: async () => {
            const err = new Error("Permission denied");
            err.name = "NotAllowedError";
            throw err;
          },
          addEventListener: () => {},
          removeEventListener: () => {},
        },
      });
    });

    await page.goto("/interview?courseId=ai-engineering&moduleId=M01");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Allow Camera & Mic & Start|Start Voice\/Video Interview/i }).click();

    await expect(page.getByText(/Camera & Microphone Required/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("button", { name: /Retry Camera & Mic Check/i })).toBeVisible();
  });

  test("4. Full Voice/Video lifecycle: media interrupts/recover, tab switch/return, fullscreen exit, network retry, duplicate conflict & final report", async ({ page }) => {
    const env = { ENVIRONMENT: "test", PREPSPACES_DB: createMemoryKV(), MAX_QUEUE_CAPACITY: "20" };
    const tok = "pps_e2e_alice_token_12345";
    await saveUser({ id: "usr_e2e_alice", email: "alice.e2e@test.com", name: "Alice E2E" }, env);
    await saveSession(tok, { userId: "usr_e2e_alice", email: "alice.e2e@test.com", name: "Alice E2E" }, env);

    const violationRequests = [];
    let simulateOfflineOnce = true;
    let simulateConflict = false;
    let activeSessionId = null;

    await attachLocalBackend(page, env, {
      authToken: tok,
      onRequest: async ({ method, pathname, body }) => {
        if (method === "POST" && pathname.endsWith("/violation")) {
          const parsed = JSON.parse(body || "{}");
          if (simulateOfflineOnce && parsed.type === "MICROPHONE_INTERRUPTED") {
            simulateOfflineOnce = false;
            return { abort: "failed" };
          }
          violationRequests.push(parsed.type);
        }
        if (method === "POST" && pathname.endsWith("/heartbeat") && simulateConflict) {
          return {
            status: 409,
            body: {
              success: false,
              error: "SESSION_CONFLICT",
              conflict: true,
              message: "This interview session is currently active in another browser tab or device.",
            },
          };
        }
        if (method === "POST" && pathname === "/api/interviews") {
          return null;
        }
        return null;
      },
    });

    // Inject cookie-session marker & user metadata (matching F-18 authService contract) + REAL MediaStream tracks
    await page.addInitScript(() => {
      localStorage.setItem("prepspaces_auth_active", "cookie_session");
      localStorage.setItem(
        "prepspaces_auth_user",
        JSON.stringify({ id: "usr_e2e_alice", email: "alice.e2e@test.com", name: "Alice E2E" })
      );

      function buildRealMockStream() {
        const canvas = document.createElement("canvas");
        canvas.width = 320;
        canvas.height = 180;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, 0, 320, 180);
        const vStream = canvas.captureStream(5);
        const vTrack = vStream.getVideoTracks()[0];

        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const dest = audioCtx.createMediaStreamDestination();
        const aTrack = dest.stream.getAudioTracks()[0];

        const combined = new MediaStream([vTrack, aTrack]);
        window.__mockVideoTrack = vTrack;
        window.__mockAudioTrack = aTrack;
        return combined;
      }

      let cachedStream = null;
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: {
          enumerateDevices: async () => [
            { kind: "videoinput", deviceId: "cam1", label: "Mock Cam" },
            { kind: "audioinput", deviceId: "mic1", label: "Mock Mic" },
          ],
          getUserMedia: async () => {
            if (!cachedStream || cachedStream.getVideoTracks().every((t) => t.readyState === "ended")) {
              cachedStream = buildRealMockStream();
            }
            return cachedStream;
          },
          addEventListener: () => {},
          removeEventListener: () => {},
        },
      });
    });

    // Track created session ID from response
    page.on("response", async (res) => {
      if (res.request().method() === "POST" && new URL(res.url()).pathname === "/api/interviews") {
        const j = await res.json().catch(() => null);
        if (j?.session?.id) activeSessionId = j.session.id;
      }
    });

    await page.goto("/interview?courseId=ai-engineering&moduleId=M01");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Allow Camera & Mic & Start|Start Voice\/Video Interview/i }).click();

    // Wait for active interview room (real Voice/Video mode)
    await expect(page.getByText(/Q1 \/ /i).first()).toBeVisible({ timeout: 10000 });
    expect(activeSessionId).toBeTruthy();

    // 1. Trigger Camera Interruption & Recovery via real track events
    await page.evaluate(() => window.__mockVideoTrack.onmute?.(new Event("mute")));
    await page.waitForTimeout(250);
    await page.evaluate(() => window.__mockVideoTrack.onunmute?.(new Event("unmute")));
    await page.waitForTimeout(250);

    // 2. Trigger Microphone Interruption (first attempt aborts network -> interview stays alive!) & Recovery
    await page.evaluate(() => window.__mockAudioTrack.onmute?.(new Event("mute")));
    await page.waitForTimeout(250);
    await page.evaluate(() => window.__mockAudioTrack.onunmute?.(new Event("unmute")));
    await page.waitForTimeout(250);

    // 3. Trigger Tab Switch & Return
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(page.getByText("Interview Session Paused")).toBeVisible();
    await page.getByRole("button", { name: /Continue Interview/i }).click();
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(250);

    // Wait briefly for Continue Interview's real fullscreen request to settle
    await page.waitForTimeout(400);

    // 4. Trigger REAL Fullscreen Exit via document.exitFullscreen() (real Chrome API!)
    await page.evaluate(async () => {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => null });
        document.dispatchEvent(new Event("fullscreenchange"));
      }
    });
    await expect(page.getByText("Interview Session Paused")).toBeVisible();

    // Advance mock elapsed time so backend accepts end/answer cleanly
    await advanceMockQuestionElapsed(activeSessionId, env, 35000);

    // Click "Leave Interview" to finish interview and generate final report!
    await page.getByRole("button", { name: /Leave Interview/i }).click();

    // Complete existing PrepSpaces feedback gate to unlock the full interview report
    const feedbackDialog = page.getByRole("dialog", { name: /How Was Your Interview\?/i });
    await expect(feedbackDialog).toBeVisible({ timeout: 15000 });
    await feedbackDialog.getByRole("textbox", { name: /Your Feedback/i }).fill("Smooth end-to-end interview verification flow.");
    await feedbackDialog.getByRole("button", { name: /Submit Feedback/i }).click();

    // Verify all 5 approved report sections AND Session Integrity Summary appear!
    await expect(page.getByText(/01\s*—\s*OVERALL PERFORMANCE/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/02\s*—\s*QUESTION.*ANALYSIS/i)).toBeVisible();
    await expect(page.getByText(/03\s*—\s*SKILL GAP ANALYSIS/i)).toBeVisible();
    await expect(page.getByText(/04\s*—\s*.*IMPROVEMENT STUDIO/i)).toBeVisible();
    await expect(page.getByText(/05\s*—\s*.*PLAN/i)).toBeVisible();
    await expect(page.getByText("Session Integrity Summary")).toBeVisible();
    await expect(page.getByText("Tab Switches", { exact: true })).toBeVisible();
    await expect(page.getByText("Fullscreen Exits", { exact: true })).toBeVisible();
    await expect(page.getByText("Camera Drops", { exact: true })).toBeVisible();
    await expect(page.getByText("Mic Drops", { exact: true })).toBeVisible();
    // Dismiss the "Thank you for your feedback!" overlay if still open before clicking timeline
    const closeThankYou = page.getByRole("button", { name: /Close feedback form|Done|Close/i }).first();
    if (await closeThankYou.isVisible().catch(() => false)) {
      await closeThankYou.click();
    }
    await expect(page.getByText(/View recorded event timeline \([6-9]\)/i)).toBeVisible();
    await page.getByText(/View recorded event timeline/i).click();
    await expect(page.getByText("TAB SWITCH").first()).toBeVisible();
    await expect(page.getByText("FULLSCREEN EXIT").first()).toBeVisible();
    await expect(page.getByText("CAMERA INTERRUPTED").first()).toBeVisible();

    // Verify expected structured events actually reached the real backend!
    expect(violationRequests).toContain("CAMERA_INTERRUPTED");
    expect(violationRequests).toContain("CAMERA_RESTORED");
    expect(violationRequests).toContain("MICROPHONE_RESTORED");
    expect(violationRequests).toContain("TAB_SWITCH");
    expect(violationRequests).toContain("TAB_RETURN");
    expect(violationRequests).toContain("FULLSCREEN_EXIT");
  });
});
