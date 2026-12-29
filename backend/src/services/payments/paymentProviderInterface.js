/**
 * Payment-Provider Abstraction Interface & Registry
 *
 * Keeps entitlement logic 100% independent from payment gateways so
 * Dodo Payments, Razorpay, or another approved provider can be plugged in later
 * without changing entitlement, quota, or interview enforcement code.
 */

import { createUnconfiguredProvider } from "./providers/unconfiguredProvider.js";

const REQUIRED_METHODS = [
  "createCheckoutSession",
  "verifyWebhookSignature",
  "parseWebhookEvent",
  "cancelSubscription",
  "getSubscriptionStatus",
];

const providerRegistry = new Map();

// Register default safe stubs for planned future providers (fail-closed; no fake payments)
providerRegistry.set("dodo", createUnconfiguredProvider("dodo"));
providerRegistry.set("razorpay", createUnconfiguredProvider("razorpay"));

export function registerPaymentProvider(name, adapter) {
  const key = String(name || "").trim().toLowerCase();
  if (!key) throw new Error("Payment provider name is required.");
  for (const method of REQUIRED_METHODS) {
    if (typeof adapter?.[method] !== "function") {
      throw new Error(`Payment provider '${key}' is missing required method '${method}'.`);
    }
  }
  providerRegistry.set(key, adapter);
}

export function getPaymentProvider(name) {
  const key = String(name || "").trim().toLowerCase();
  if (!key) return null;
  return providerRegistry.get(key) || createUnconfiguredProvider(key);
}

export function listRegisteredPaymentProviders() {
  return Array.from(providerRegistry.entries()).map(([name, adapter]) => ({
    name,
    configured: Boolean(adapter.isConfigured),
  }));
}

export function resolveActivePaymentProvider(env = null, requestedProvider = null) {
  const candidate = String(requestedProvider || env?.ACTIVE_PAYMENT_PROVIDER || "").trim().toLowerCase();
  if (!candidate) return null;
  const adapter = providerRegistry.get(candidate);
  if (!adapter || !adapter.isConfigured) return null;
  return adapter;
}
