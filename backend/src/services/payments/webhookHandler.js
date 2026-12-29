/**
 * Provider-Independent Webhook Ingestion & Deduplication Service.
 *
 * Security guarantees:
 * - Always verifies webhook signature via the provider adapter BEFORE trusting any payload.
 * - Fails closed when a provider is unconfigured or signature is invalid.
 * - Deduplicates via `webhook_events` UNIQUE(provider, provider_event_id).
 * - Never stores raw payment card details.
 */

import { getPaymentProvider } from "./paymentProviderInterface.js";
import { claimWebhookEvent, finishWebhookEvent } from "../subscriptionRepository.js";

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input || ""));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function processPaymentWebhook({ providerName, rawBody, headers, env, onEvent = null }) {
  const safeProvider = String(providerName || "").trim().toLowerCase();
  const provider = getPaymentProvider(safeProvider);

  if (!provider || !provider.isConfigured) {
    return {
      ok: false,
      status: 501,
      code: "PROVIDER_NOT_CONFIGURED",
      message: `Payment provider '${safeProvider}' is not configured.`,
    };
  }

  const verification = await provider.verifyWebhookSignature({ rawBody, headers, env });
  if (!verification?.valid) {
    return {
      ok: false,
      status: 401,
      code: "INVALID_WEBHOOK_SIGNATURE",
      message: "Webhook signature verification failed.",
    };
  }

  const event = provider.parseWebhookEvent(rawBody, headers);
  if (!event?.eventId || !event?.type) {
    return {
      ok: false,
      status: 400,
      code: "MALFORMED_WEBHOOK_EVENT",
      message: "Webhook event is missing required identifier or type.",
    };
  }

  const payloadSha256 = await sha256Hex(rawBody);
  const claim = await claimWebhookEvent(
    {
      provider: safeProvider,
      providerEventId: event.eventId,
      eventType: event.type,
      payloadSha256,
      signatureVerified: true,
    },
    env
  );

  if (claim.isDuplicate) {
    return {
      ok: true,
      status: 200,
      duplicate: true,
      eventId: event.eventId,
      message: "Webhook event already processed.",
    };
  }

  try {
    if (typeof onEvent === "function") {
      await onEvent(event, env);
    }
    await finishWebhookEvent(
      { provider: safeProvider, providerEventId: event.eventId, status: "processed" },
      env
    );
    return {
      ok: true,
      status: 200,
      duplicate: false,
      eventId: event.eventId,
      eventType: event.type,
    };
  } catch (err) {
    await finishWebhookEvent(
      {
        provider: safeProvider,
        providerEventId: event.eventId,
        status: "failed",
        errorMessage: err?.message || "Webhook handler failed",
      },
      env
    );
    return {
      ok: false,
      status: 500,
      code: "WEBHOOK_PROCESSING_FAILED",
      message: "Failed to process webhook event.",
    };
  }
}
