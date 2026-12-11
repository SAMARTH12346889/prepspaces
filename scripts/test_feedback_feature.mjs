import assert from "node:assert/strict";
import app from "../backend/src/index.js";
import { saveSession } from "../backend/src/services/storageService.js";
import { FEEDBACK_CATEGORIES } from "../backend/src/services/feedbackService.js";

function createMockKv() {
  const store = new Map();
  const puts = [];
  return {
    store,
    puts,
    failWrites: false,
    async get(key, opts) {
      const entry = store.get(key);
      if (!entry) return null;
      const type = typeof opts === "string" ? opts : opts?.type || "text";
      if (type === "json") {
        return JSON.parse(entry.value);
      }
      return entry.value;
    },
    async put(key, value, options = {}) {
      if (this.failWrites) {
        throw new Error("Simulated KV write failure");
      }
      const strVal = typeof value === "string" ? value : JSON.stringify(value);
      store.set(key, { value: strVal, options });
      puts.push({ key, options });
    },
    async delete(key) {
      store.delete(key);
    },
  };
}

async function postFeedback(body, { env, headers = {} }) {
  const req = new Request("https://api.prepspaces.com/api/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "cf-connecting-ip": "203.0.113.10",
      ...headers,
    },
    body: JSON.stringify(body),
  });
  const res = await app.fetch(req, env);
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function runTests() {
  console.log("=== PrepSpaces Voice Feedback Tests ===");

  const kv = createMockKv();
  // Seed unrelated KV record to verify isolation
  await kv.put("user:id:usr_existing", JSON.stringify({ id: "usr_existing", name: "Existing" }));
  await kv.put("interview:session:sess_1", JSON.stringify({ id: "sess_1", status: "COMPLETED" }));

  const sentEmails = [];
  let emailShouldFail = false;

  const env = {
    ENVIRONMENT: "test",
    PREPSPACES_DB: kv,
    RESEND_API_KEY: "re_test_secret_key_do_not_expose",
    EMAIL_FROM: "PrepSpaces <noreply@prepspaces.com>",
    FEEDBACK_RECIPIENT_EMAIL: "founder@example.com",
    __emailFetch: async (url, init) => {
      if (emailShouldFail) {
        return new Response("Resend upstream 502 error", { status: 502 });
      }
      const parsed = JSON.parse(init.body);
      sentEmails.push({ url, headers: init.headers, body: parsed });
      return new Response(JSON.stringify({ id: "email_mock_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    },
  };

  // 1. Anonymous submission succeeds & stores permanently in KV + emails founder
  {
    const { res, data } = await postFeedback(
      {
        category: "General feedback",
        rating: 5,
        message: "Really helpful system design explanations, would love more diagrams.",
        oneThingToChange: "Add printable cheat sheets for each module.",
        email: "student@example.com",
        sourcePage: "/learning/system-design",
        entryPoint: "homepage_announcement",
        userId: "forged_client_user_id",
      },
      { env }
    );
    assert.equal(res.status, 201);
    assert.equal(data.success, true);
    assert.ok(data.submissionId.startsWith("fb_"));
    assert.ok(data.createdAt);

    const savedRaw = await kv.get(`feedback:submission:${data.submissionId}`, "json");
    assert.equal(savedRaw.submissionType, "anonymous");
    assert.equal(savedRaw.userId, null, "Must ignore forged client userId");
    assert.equal(savedRaw.rating, 5);
    assert.equal(savedRaw.email, "student@example.com");
    assert.equal(savedRaw.sourcePage, "/learning/system-design");
    assert.equal(savedRaw.notificationStatus, "sent");
    assert.ok(savedRaw.notificationAttemptedAt);

    const putRecord = kv.puts.find((p) => p.key === `feedback:submission:${data.submissionId}`);
    assert.equal(putRecord.options.expirationTtl, undefined, "Feedback records must not expire");

    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].body.to[0], "founder@example.com");
    assert.ok(sentEmails[0].body.subject.includes("General feedback"));
    assert.ok(sentEmails[0].body.text.includes("Add printable cheat sheets"));
    console.log("  ✓ 1. Anonymous submission, permanent KV save, and email notification");
  }

  // 2. Authenticated submission resolves userId from Bearer session token
  {
    const token = "pps_valid_test_token_123456";
    await saveSession(token, { userId: "usr_real_42", email: "auth@example.com", name: "Ada" }, env);

    const { res, data } = await postFeedback(
      {
        category: "AI Interview experience",
        rating: 4,
        message: "Voice recognition worked smoothly during the backend mock.",
        sourcePage: "/interview/results",
        entryPoint: "interview_report",
      },
      {
        env,
        headers: {
          Authorization: `Bearer ${token}`,
          "cf-connecting-ip": "203.0.113.11",
        },
      }
    );

    assert.equal(res.status, 201);
    const saved = await kv.get(`feedback:submission:${data.submissionId}`, "json");
    assert.equal(saved.submissionType, "authenticated");
    assert.equal(saved.userId, "usr_real_42");
    assert.equal(saved.email, null);
    console.log("  ✓ 2. Authenticated submission resolves userId server-side");
  }

  // 3. Validation checks
  {
    const badCat = await postFeedback(
      { category: "Unknown category", message: "Valid length feedback text" },
      { env, headers: { "cf-connecting-ip": "203.0.113.12" } }
    );
    assert.equal(badCat.res.status, 400);

    const emptyMsg = await postFeedback(
      { category: FEEDBACK_CATEGORIES[0], message: "   " },
      { env, headers: { "cf-connecting-ip": "203.0.113.12" } }
    );
    assert.equal(emptyMsg.res.status, 400);

    const longMsg = await postFeedback(
      { category: FEEDBACK_CATEGORIES[0], message: "x".repeat(2005) },
      { env, headers: { "cf-connecting-ip": "203.0.113.12" } }
    );
    assert.equal(longMsg.res.status, 400);

    const badRating = await postFeedback(
      { category: FEEDBACK_CATEGORIES[0], rating: 6, message: "Valid feedback message" },
      { env, headers: { "cf-connecting-ip": "203.0.113.12" } }
    );
    assert.equal(badRating.res.status, 400);

    const badEmail = await postFeedback(
      { category: FEEDBACK_CATEGORIES[0], email: "not-an-email", message: "Valid feedback message" },
      { env, headers: { "cf-connecting-ip": "203.0.113.12" } }
    );
    assert.equal(badEmail.res.status, 400);

    const honeypot = await postFeedback(
      {
        category: FEEDBACK_CATEGORIES[0],
        message: "Spam bot message here",
        website: "https://spam.example.com",
      },
      { env, headers: { "cf-connecting-ip": "203.0.113.12" } }
    );
    assert.equal(honeypot.res.status, 400);
    console.log("  ✓ 3. Validation & spam honeypot checks");
  }

  // 4. Duplicate submission protection
  {
    const ipHeaders = { "cf-connecting-ip": "203.0.113.13" };
    const payload = {
      category: "Bug report",
      message: "Navbar overlaps slightly on 320px screen width.",
      sourcePage: "/",
    };
    const first = await postFeedback(payload, { env, headers: ipHeaders });
    assert.equal(first.res.status, 201);

    const second = await postFeedback(payload, { env, headers: ipHeaders });
    assert.equal(second.res.status, 429);
    assert.ok(second.res.headers.get("Retry-After"));
    console.log("  ✓ 4. Duplicate submission protection returns 429");
  }

  // 5. Rate limiting per IP (> 5 per minute)
  {
    const ipHeaders = { "cf-connecting-ip": "203.0.113.14" };
    for (let i = 1; i <= 5; i++) {
      const okRes = await postFeedback(
        {
          category: "Feature request",
          message: `Unique feedback message number ${i} for rate-limit check`,
        },
        { env, headers: ipHeaders }
      );
      assert.equal(okRes.res.status, 201);
    }
    const blocked = await postFeedback(
      {
        category: "Feature request",
        message: "Sixth submission in the same minute should be blocked",
      },
      { env, headers: ipHeaders }
    );
    assert.equal(blocked.res.status, 429);
    assert.ok(blocked.res.headers.get("Retry-After"));
    console.log("  ✓ 5. Per-IP minute rate limit enforces 429");
  }

  // 6. Email failure never loses KV feedback or exposes secrets
  {
    emailShouldFail = true;
    const { res, data } = await postFeedback(
      {
        category: "Courses and learning",
        rating: 3,
        message: "Would appreciate more real-world tradeoffs in module 4.",
        sourcePage: "/learning/system-design/architecture",
      },
      { env, headers: { "cf-connecting-ip": "203.0.113.15" } }
    );
    assert.equal(res.status, 201);
    assert.equal(data.success, true);
    assert.equal(JSON.stringify(data).includes("re_test_secret_key"), false);

    const saved = await kv.get(`feedback:submission:${data.submissionId}`, "json");
    assert.equal(saved.notificationStatus, "failed");
    assert.ok(saved.notificationError.includes("502"));
    assert.ok(saved.notificationAttemptedAt);
    emailShouldFail = false;
    console.log("  ✓ 6. Email delivery failure preserves KV record and logs status");
  }

  // 7. KV storage failure returns 500 and never attempts email
  {
    const emailCountBefore = sentEmails.length;
    kv.failWrites = true;
    const { res, data } = await postFeedback(
      {
        category: "Website experience",
        message: "Testing storage failure resilience path.",
      },
      { env, headers: { "cf-connecting-ip": "203.0.113.16" } }
    );
    assert.equal(res.status, 500);
    assert.equal(data.success, false);
    assert.equal(sentEmails.length, emailCountBefore);
    kv.failWrites = false;
    console.log("  ✓ 7. KV write failure returns 500 and skips email");
  }

  // 8. Public list route is not exposed & health route exposes no secrets/records
  {
    const listRes = await app.fetch(new Request("https://api.prepspaces.com/api/feedback"), env);
    assert.equal(listRes.status, 404);

    const healthRes = await app.fetch(
      new Request("https://api.prepspaces.com/api/feedback/health"),
      env
    );
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, "ok");
    assert.equal(JSON.stringify(healthJson).includes("re_test_secret_key"), false);
    assert.equal(JSON.stringify(healthJson).includes("founder@example.com"), false);
    console.log("  ✓ 8. No public feedback listing endpoint & health hides secrets");
  }

  // 9. Existing unrelated KV records untouched
  {
    const existingUser = await kv.get("user:id:usr_existing", "json");
    const existingSess = await kv.get("interview:session:sess_1", "json");
    assert.equal(existingUser.name, "Existing");
    assert.equal(existingSess.status, "COMPLETED");
    console.log("  ✓ 9. Unrelated KV records remained untouched");
  }

  console.log("\nAll PrepSpaces Voice feedback tests passed!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
