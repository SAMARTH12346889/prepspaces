/**
 * Safe unconfigured provider adapter used in Phase 1 before a live payment
 * gateway (Dodo Payments, Razorpay, or another approved provider) is integrated.
 *
 * Explicitly NEVER simulates live payments or grants Premium access.
 */
export function createUnconfiguredProvider(providerName) {
  const safeName = String(providerName || "unknown").toLowerCase();
  return {
    name: safeName,
    isConfigured: false,

    async createCheckoutSession() {
      return {
        ok: false,
        status: 501,
        code: "PROVIDER_NOT_CONFIGURED",
        provider: safeName,
        message: "Live payment checkout is not enabled in this phase.",
      };
    },

    async verifyWebhookSignature() {
      return {
        valid: false,
        reason: "PROVIDER_NOT_CONFIGURED",
      };
    },

    parseWebhookEvent() {
      return null;
    },

    async cancelSubscription() {
      return {
        ok: false,
        status: 501,
        code: "PROVIDER_NOT_CONFIGURED",
        provider: safeName,
        message: "Subscription cancellation via payment provider is not enabled yet.",
      };
    },

    async getSubscriptionStatus() {
      return {
        ok: false,
        status: 501,
        code: "PROVIDER_NOT_CONFIGURED",
        provider: safeName,
      };
    },
  };
}
