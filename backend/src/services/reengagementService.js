/**
 * Standalone Consented Re-engagement Service (Phase 2.9).
 *
 * Strictly opt-in: runs ONLY when `user.emailConsent === true`.
 * Sends or queues:
 *   1. Welcome email with a direct link to Question 1 (`/interview?source=welcome_email`).
 *   2. Single 2-day (+48h) reminder if no interview has been started yet.
 *
 * External delivery requires configuring `RESEND_API_KEY` (and optional `EMAIL_FROM`).
 * When unconfigured, records the consented schedule state without throwing or sending email.
 */

import { getKvOrMemoryStore } from "./storageService.js";

const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
const FIRST_QUESTION_URL = "https://prepspaces.com/interview?source=reengagement_email";

// TODO: Set Worker secret RESEND_API_KEY and verified sender EMAIL_FROM in Cloudflare Workers
// before enabling live welcome + 2-day practice reminders.
async function deliverTransactionalEmail({ to, subject, html, text }, env) {
  const apiKey = env?.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, skippedReason: "missing_email_provider_secret" };
  }

  const from = env?.EMAIL_FROM || "PrepSpaces <noreply@prepspaces.com>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Email delivery failed (${res.status}): ${errText}`);
  }

  const payload = await res.json().catch(() => ({}));
  return { sent: true, id: payload.id || null };
}

export async function scheduleConsentedReengagement({ user, env }) {
  if (!user?.id || !user?.email || user.emailConsent !== true) {
    return { scheduled: false, reason: "consent_not_granted" };
  }

  const store = await getKvOrMemoryStore(env);
  const key = `reengagement:user:${user.id}`;
  const existing = await store.get(key, "json");
  if (existing?.welcomeHandled) {
    return { scheduled: true, alreadyScheduled: true };
  }

  const now = Date.now();
  const firstName = String(user.name || "there").split(/\s+/)[0];
  let welcomeResult = { sent: false, skippedReason: "not_attempted" };

  try {
    welcomeResult = await deliverTransactionalEmail(
      {
        to: user.email,
        subject: "Ready for your 2-minute AI mock interview?",
        text: `Hi ${firstName},\n\nJump straight into your first AI mock interview question (voice or text mode):\n${FIRST_QUESTION_URL}\n\nYou can unsubscribe anytime in your PrepSpaces account settings.`,
        html: `<p>Hi ${firstName},</p><p>Jump straight into your first AI mock interview question (voice or text mode):</p><p><a href="${FIRST_QUESTION_URL}">Start Question 1 Now</a></p><p>You opted into practice reminders on PrepSpaces.</p>`,
      },
      env
    );
  } catch (err) {
    console.warn("[ReengagementService] Welcome delivery notice:", err?.message || err);
  }

  const record = {
    userId: user.id,
    emailConsent: true,
    consentedAt: user.emailConsentAt || new Date(now).toISOString(),
    welcomeHandled: true,
    welcomeSent: Boolean(welcomeResult.sent),
    reminderDueAt: now + TWO_DAYS_MS,
    reminderSent: false,
    firstInterviewCompleted: false,
  };

  await store.put(key, record);
  return { scheduled: true, record };
}

export async function markFirstInterviewStartedForReengagement(userId, env) {
  if (!userId) return;
  const store = await getKvOrMemoryStore(env);
  const key = `reengagement:user:${userId}`;
  const record = await store.get(key, "json");
  if (record && !record.firstInterviewCompleted) {
    record.firstInterviewCompleted = true;
    await store.put(key, record);
  }
}

export async function sendDueReminderIfEligible({ user, env, now = Date.now() }) {
  if (!user?.id || !user?.email || user.emailConsent !== true) {
    return { sent: false, reason: "consent_not_granted" };
  }
  const store = await getKvOrMemoryStore(env);
  const key = `reengagement:user:${user.id}`;
  const record = await store.get(key, "json");
  if (!record || record.firstInterviewCompleted || record.reminderSent) {
    return { sent: false, reason: "not_eligible" };
  }
  if (now < Number(record.reminderDueAt || 0)) {
    return { sent: false, reason: "not_due_yet" };
  }

  const firstName = String(user.name || "there").split(/\s+/)[0];
  const delivery = await deliverTransactionalEmail(
    {
      to: user.email,
      subject: "Quick reminder: Try 1 mock interview question (2 min)",
      text: `Hi ${firstName},\n\nReady to test yourself aloud or in text mode? Start Question 1 directly here:\n${FIRST_QUESTION_URL}`,
      html: `<p>Hi ${firstName},</p><p>Ready to test yourself aloud or in text mode? Start Question 1 in under 2 minutes:</p><p><a href="${FIRST_QUESTION_URL}">Answer Question 1 Now</a></p>`,
    },
    env
  );

  if (delivery.sent) {
    record.reminderSent = true;
    record.reminderSentAt = new Date(now).toISOString();
    await store.put(key, record);
  }
  return delivery;
}
