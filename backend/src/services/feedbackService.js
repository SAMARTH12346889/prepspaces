import {
  getKvOrMemoryStore,
  getSession,
  hashIdentifier,
  normalizeEmail,
} from "./storageService.js";

export const FEEDBACK_CATEGORIES = [
  "General feedback",
  "AI Interview experience",
  "Courses and learning",
  "Website experience",
  "Bug report",
  "Feature request",
];

export const FEEDBACK_MIN_MESSAGE_LENGTH = 5;
export const FEEDBACK_MAX_MESSAGE_LENGTH = 2000;
export const FEEDBACK_MAX_ONE_THING_LENGTH = 500;
export const FEEDBACK_MAX_EMAIL_LENGTH = 254;
export const FEEDBACK_MAX_SOURCE_PAGE_LENGTH = 200;

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const URL_REGEX = /https?:\/\/[^\s]+/gi;

const RATE_LIMIT_PER_MINUTE = 5;
const RATE_LIMIT_PER_HOUR = 15;
const DEDUP_WINDOW_SECONDS = 600;

/**
 * Strips null bytes and unsafe control characters while optionally preserving newlines/tabs.
 */
export function sanitizeText(value, { maxLength = 2000, preserveNewlines = false } = {}) {
  if (typeof value !== "string") return "";
  let cleaned = value.replace(/\0/g, "");
  if (preserveNewlines) {
    cleaned = cleaned.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
    cleaned = cleaned.replace(/\n{4,}/g, "\n\n\n");
  } else {
    cleaned = cleaned.replace(/[\x00-\x1F\x7F]/g, " ");
    cleaned = cleaned.replace(/\s+/g, " ");
  }
  return cleaned.trim().slice(0, maxLength);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Direct KV read/write helper that bypasses L1/edge cache for accurate rate-limit counters.
 */
async function rawStoreGetJson(key, env) {
  if (env?.PREPSPACES_DB) {
    return await env.PREPSPACES_DB.get(key, { type: "json" });
  }
  const store = await getKvOrMemoryStore(env);
  return await store.get(key, "json");
}

async function rawStorePutJson(key, value, env, expirationTtl = null) {
  if (env?.PREPSPACES_DB) {
    const options = expirationTtl ? { expirationTtl: Math.max(60, Math.ceil(expirationTtl)) } : {};
    await env.PREPSPACES_DB.put(key, JSON.stringify(value), options);
    return;
  }
  const store = await getKvOrMemoryStore(env);
  await store.put(key, value);
}

/**
 * Validates and sanitizes incoming feedback submission payloads.
 */
export function validateFeedbackPayload(rawBody) {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      error: "invalid_payload",
      message: "Request body must be a JSON object.",
    };
  }

  // Honeypot anti-bot check
  const honeypot = rawBody.website ?? rawBody.companyWebsite ?? "";
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return {
      ok: false,
      status: 400,
      error: "spam_detected",
      message: "Submission could not be accepted.",
    };
  }

  const rawCategory = sanitizeText(rawBody.category, { maxLength: 80 });
  const matchedCategory = FEEDBACK_CATEGORIES.find(
    (cat) => cat.toLowerCase() === rawCategory.toLowerCase()
  );
  if (!matchedCategory) {
    return {
      ok: false,
      status: 400,
      error: "invalid_category",
      message: "Please select a valid feedback category.",
    };
  }

  let rating = null;
  if (rawBody.rating !== undefined && rawBody.rating !== null && rawBody.rating !== "") {
    const numRating = Number(rawBody.rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return {
        ok: false,
        status: 400,
        error: "invalid_rating",
        message: "Rating must be a whole number between 1 and 5.",
      };
    }
    rating = numRating;
  }

  const message = sanitizeText(rawBody.message, {
    maxLength: FEEDBACK_MAX_MESSAGE_LENGTH + 1,
    preserveNewlines: true,
  });
  if (!message || message.length < FEEDBACK_MIN_MESSAGE_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: "invalid_message",
      message: `Please enter at least ${FEEDBACK_MIN_MESSAGE_LENGTH} characters of feedback.`,
    };
  }
  if (message.length > FEEDBACK_MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: "message_too_long",
      message: `Feedback message must be ${FEEDBACK_MAX_MESSAGE_LENGTH} characters or fewer.`,
    };
  }

  const urlMatches = message.match(URL_REGEX) || [];
  if (urlMatches.length > 3) {
    return {
      ok: false,
      status: 400,
      error: "spam_detected",
      message: "Please remove extra links and describe your feedback in plain text.",
    };
  }

  let oneThingToChange = null;
  if (rawBody.oneThingToChange !== undefined && rawBody.oneThingToChange !== null) {
    const cleanedOneThing = sanitizeText(String(rawBody.oneThingToChange), {
      maxLength: FEEDBACK_MAX_ONE_THING_LENGTH + 1,
      preserveNewlines: true,
    });
    if (cleanedOneThing.length > FEEDBACK_MAX_ONE_THING_LENGTH) {
      return {
        ok: false,
        status: 400,
        error: "one_thing_too_long",
        message: `Response to the optional question must be ${FEEDBACK_MAX_ONE_THING_LENGTH} characters or fewer.`,
      };
    }
    oneThingToChange = cleanedOneThing || null;
  }

  let email = null;
  if (rawBody.email !== undefined && rawBody.email !== null && String(rawBody.email).trim() !== "") {
    const norm = normalizeEmail(String(rawBody.email));
    if (norm.length > FEEDBACK_MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(norm)) {
      return {
        ok: false,
        status: 400,
        error: "invalid_email",
        message: "Please enter a valid email address or leave the email field blank.",
      };
    }
    email = norm;
  }

  let sourcePage = sanitizeText(rawBody.sourcePage || "/", {
    maxLength: FEEDBACK_MAX_SOURCE_PAGE_LENGTH,
  });
  if (!sourcePage || !sourcePage.startsWith("/")) {
    sourcePage = "/";
  }

  const entryPoint =
    sanitizeText(rawBody.entryPoint || "unknown", { maxLength: 64 }) || "unknown";

  return {
    ok: true,
    value: {
      category: matchedCategory,
      rating,
      message,
      oneThingToChange,
      email,
      sourcePage,
      entryPoint,
    },
  };
}

/**
 * Checks per-IP/device rate limits and short-window duplicate submission protection.
 */
export async function checkFeedbackRateLimit({ ipHash, deviceHash, dedupHash }, env) {
  const now = Date.now();
  const minuteBucket = Math.floor(now / 60000);
  const hourBucket = Math.floor(now / 3600000);

  const dedupKey = `feedback:dedup:${dedupHash}`;
  const ipMinuteKey = `feedback:rl:ip:${ipHash}:m:${minuteBucket}`;
  const ipHourKey = `feedback:rl:ip:${ipHash}:h:${hourBucket}`;
  const devHourKey = deviceHash ? `feedback:rl:dev:${deviceHash}:h:${hourBucket}` : null;

  const [existingDedup, ipMinuteRaw, ipHourRaw, devHourRaw] = await Promise.all([
    rawStoreGetJson(dedupKey, env),
    rawStoreGetJson(ipMinuteKey, env),
    rawStoreGetJson(ipHourKey, env),
    devHourKey ? rawStoreGetJson(devHourKey, env) : Promise.resolve(null),
  ]);

  if (existingDedup) {
    return {
      allowed: false,
      status: 429,
      error: "duplicate_submission",
      retryAfterSeconds: DEDUP_WINDOW_SECONDS,
      message: "You already submitted this feedback recently. Thank you for helping us improve!",
    };
  }

  const ipMinuteCount = Number(ipMinuteRaw?.count ?? 0) || 0;
  const ipHourCount = Number(ipHourRaw?.count ?? 0) || 0;
  const devHourCount = Number(devHourRaw?.count ?? 0) || 0;

  if (ipMinuteCount >= RATE_LIMIT_PER_MINUTE) {
    return {
      allowed: false,
      status: 429,
      error: "rate_limited",
      retryAfterSeconds: 60,
      message: "Too many feedback submissions in a short time. Please wait a minute and try again.",
    };
  }

  if (ipHourCount >= RATE_LIMIT_PER_HOUR || (devHourKey && devHourCount >= RATE_LIMIT_PER_HOUR)) {
    return {
      allowed: false,
      status: 429,
      error: "rate_limited",
      retryAfterSeconds: 3600,
      message: "Hourly feedback submission limit reached. Please try again later.",
    };
  }

  return {
    allowed: true,
    keys: {
      dedupKey,
      ipMinuteKey,
      ipMinuteCount,
      ipHourKey,
      ipHourCount,
      devHourKey,
      devHourCount,
    },
  };
}

async function recordFeedbackRateLimitUsage(keys, env) {
  const now = Date.now();
  await Promise.all([
    rawStorePutJson(keys.dedupKey, { recordedAt: now }, env, DEDUP_WINDOW_SECONDS),
    rawStorePutJson(
      keys.ipMinuteKey,
      { count: keys.ipMinuteCount + 1, updatedAt: now },
      env,
      120
    ),
    rawStorePutJson(
      keys.ipHourKey,
      { count: keys.ipHourCount + 1, updatedAt: now },
      env,
      7200
    ),
    keys.devHourKey
      ? rawStorePutJson(
          keys.devHourKey,
          { count: keys.devHourCount + 1, updatedAt: now },
          env,
          7200
        )
      : Promise.resolve(),
  ]);
}

/**
 * Persists feedback record permanently in Cloudflare KV (no expirationTtl).
 */
export async function saveFeedbackSubmission(record, env) {
  if (!record?.submissionId) {
    throw new Error("submissionId is required to persist feedback");
  }
  const key = `feedback:submission:${record.submissionId}`;
  await rawStorePutJson(key, record, env, null);
  return key;
}

/**
 * Formats and delivers the founder email notification via Resend REST API.
 * Never throws; always returns a structured status object.
 */
export async function sendFeedbackNotificationEmail(record, env) {
  const attemptedAt = new Date().toISOString();
  const apiKey = typeof env?.RESEND_API_KEY === "string" ? env.RESEND_API_KEY.trim() : "";
  const recipient =
    typeof env?.FEEDBACK_RECIPIENT_EMAIL === "string" ? env.FEEDBACK_RECIPIENT_EMAIL.trim() : "";

  if (!apiKey || !recipient) {
    return {
      status: "skipped_unconfigured",
      attemptedAt,
      providerId: null,
      error: !apiKey ? "RESEND_API_KEY not configured" : "FEEDBACK_RECIPIENT_EMAIL not configured",
    };
  }

  const from =
    (typeof env?.EMAIL_FROM === "string" && env.EMAIL_FROM.trim()) ||
    "PrepSpaces <noreply@prepspaces.com>";
  const subject = `New PrepSpaces Feedback — ${record.category}`;
  const ratingText = record.rating ? `${record.rating} / 5` : "Not supplied";
  const contactEmailText = record.email || "Not supplied";
  const userIdText = record.userId || "N/A";
  const oneThingText = record.oneThingToChange || "Not supplied";

  const textBody = [
    "New PrepSpaces Voice Feedback Submission",
    "========================================",
    `Category: ${record.category}`,
    `Rating: ${ratingText}`,
    `Source Page: ${record.sourcePage}`,
    `Entry Point: ${record.entryPoint}`,
    `Status: ${record.submissionType}`,
    `User ID: ${userIdText}`,
    `Contact Email: ${contactEmailText}`,
    `Submission ID: ${record.submissionId}`,
    `Submitted At (UTC): ${record.createdAt}`,
    "",
    "Feedback Message:",
    record.message,
    "",
    "If you could change just ONE thing about PrepSpaces:",
    oneThingText,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; color: #18181b; background-color: #f6f4ee; padding: 24px;">
      <div style="max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e3da; border-radius: 16px; overflow: hidden;">
        <div style="background: #18181b; color: #ffffff; padding: 20px 24px;">
          <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #f97316;">PrepSpaces Voice</div>
          <h2 style="margin: 6px 0 0; font-size: 18px; font-weight: 800;">New Feedback — ${escapeHtml(record.category)}</h2>
        </div>
        <div style="padding: 24px; font-size: 14px; line-height: 1.6;">
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 13px;">
            <tr><td style="padding: 6px 0; color: #78716c; width: 150px;">Category</td><td style="padding: 6px 0; font-weight: 700;">${escapeHtml(record.category)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">Rating</td><td style="padding: 6px 0; font-weight: 700;">${escapeHtml(ratingText)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">Source Page</td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(record.sourcePage)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">Submission Type</td><td style="padding: 6px 0;">${escapeHtml(record.submissionType)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">User ID</td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(userIdText)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">Contact Email</td><td style="padding: 6px 0;">${escapeHtml(contactEmailText)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">Submission ID</td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(record.submissionId)}</td></tr>
            <tr><td style="padding: 6px 0; color: #78716c;">Timestamp (UTC)</td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(record.createdAt)}</td></tr>
          </table>

          <div style="background: #faf8f4; border: 1px solid #e7e3da; border-radius: 12px; padding: 16px; margin-bottom: 14px;">
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #ea580c; margin-bottom: 6px;">Feedback Message</div>
            <div style="white-space: pre-wrap; color: #18181b;">${escapeHtml(record.message)}</div>
          </div>

          <div style="background: #faf8f4; border: 1px solid #e7e3da; border-radius: 12px; padding: 16px;">
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c; margin-bottom: 6px;">If you could change just ONE thing about PrepSpaces</div>
            <div style="white-space: pre-wrap; color: #18181b;">${escapeHtml(oneThingText)}</div>
          </div>
        </div>
      </div>
    </div>
  `.trim();

  try {
    const payload = {
      from,
      to: [recipient],
      subject,
      text: textBody,
      html: htmlBody,
      ...(record.email ? { reply_to: record.email } : {}),
    };

    const fetchFn = env?.__emailFetch || fetch;
    const res = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        status: "failed",
        attemptedAt,
        providerId: null,
        error: `HTTP ${res.status}: ${sanitizeText(errText, { maxLength: 300 })}`,
      };
    }

    const resData = await res.json().catch(() => ({}));
    return {
      status: "sent",
      attemptedAt,
      providerId: resData?.id || null,
      error: null,
    };
  } catch (err) {
    return {
      status: "failed",
      attemptedAt,
      providerId: null,
      error: sanitizeText(err?.message || "Email delivery exception", { maxLength: 300 }),
    };
  }
}

/**
 * Full server-side submission workflow:
 * 1. Validate & sanitize payload
 * 2. Resolve optional session token (never trusting client userId)
 * 3. Check rate limits & duplicate submission protection
 * 4. Persist permanently to Cloudflare KV FIRST
 * 5. Record rate-limit counters
 * 6. Attempt founder email notification SECOND & record status in KV
 */
export async function submitFeedback({ rawBody, authToken, clientIp, deviceId }, env) {
  const validation = validateFeedbackPayload(rawBody);
  if (!validation.ok) {
    return validation;
  }

  // Server-authoritative authentication lookup
  let userId = null;
  let submissionType = "anonymous";
  if (authToken) {
    try {
      const session = await getSession(authToken, env);
      if (session?.userId) {
        userId = session.userId;
        submissionType = "authenticated";
      }
    } catch (err) {
      console.warn("[FeedbackService] Session lookup warning:", err?.message || err);
    }
  }

  const safeDeviceId = sanitizeText(deviceId || "", { maxLength: 64 });
  const [ipHash, deviceHash, dedupHash] = await Promise.all([
    hashIdentifier(clientIp || "unknown"),
    safeDeviceId ? hashIdentifier(`dev:${safeDeviceId}`) : Promise.resolve(null),
    hashIdentifier(
      `${clientIp || "unknown"}|${validation.value.category}|${validation.value.message.toLowerCase()}|${(validation.value.oneThingToChange || "").toLowerCase()}`
    ),
  ]);

  const rateCheck = await checkFeedbackRateLimit({ ipHash, deviceHash, dedupHash }, env);
  if (!rateCheck.allowed) {
    return {
      ok: false,
      status: rateCheck.status,
      error: rateCheck.error,
      retryAfterSeconds: rateCheck.retryAfterSeconds,
      message: rateCheck.message,
    };
  }

  const submissionId = `fb_${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  const record = {
    submissionId,
    createdAt,
    category: validation.value.category,
    rating: validation.value.rating,
    message: validation.value.message,
    oneThingToChange: validation.value.oneThingToChange,
    email: validation.value.email,
    sourcePage: validation.value.sourcePage,
    entryPoint: validation.value.entryPoint,
    userId,
    submissionType,
    notificationStatus: "pending",
    notificationAttemptedAt: null,
    notificationProviderId: null,
    notificationError: null,
  };

  // Step 1: Persist to KV FIRST (must succeed before reporting success or emailing)
  try {
    await saveFeedbackSubmission(record, env);
  } catch (err) {
    console.error("[FeedbackService] KV write failed:", err?.message || err);
    return {
      ok: false,
      status: 500,
      error: "storage_failed",
      message: "We could not save your feedback right now. Please try again in a moment.",
    };
  }

  // Record rate-limit & dedup counters best-effort after durable save
  try {
    await recordFeedbackRateLimitUsage(rateCheck.keys, env);
  } catch (err) {
    console.warn("[FeedbackService] Rate limit counter update warning:", err?.message || err);
  }

  // Step 2: Attempt email notification SECOND (failure never deletes or fails feedback)
  const emailResult = await sendFeedbackNotificationEmail(record, env);
  record.notificationStatus = emailResult.status;
  record.notificationAttemptedAt = emailResult.attemptedAt;
  record.notificationProviderId = emailResult.providerId || null;
  record.notificationError = emailResult.error || null;

  try {
    await saveFeedbackSubmission(record, env);
  } catch (err) {
    console.warn(
      `[FeedbackService] Failed to update notificationStatus for ${submissionId}:`,
      err?.message || err
    );
  }

  return {
    ok: true,
    status: 201,
    data: {
      success: true,
      submissionId: record.submissionId,
      createdAt: record.createdAt,
      message: "Thank you for your feedback! Your submission has been received.",
    },
  };
}
