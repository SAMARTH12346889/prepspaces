import { CentralizedRateLimitAndQueueManager } from "../services/rateLimitAndKeyManager.js";

/**
 * Cloudflare Durable Object: InterviewCoordinatorDO
 *
 * Provides strictly atomic, single-instance global coordination across all
 * Cloudflare Worker isolates for:
 * - Active interview slot allocation (max 4) and FIFO waiting queue (max 5)
 * - Per-key vs Organization/Project-wide rate limit tracking
 * - Multi-timer cooldowns (minute, hour, day, tokenMinute, tokenDay, audioHour, audioDay)
 * - Heartbeat lease monitoring and automatic cleanup of abandoned sessions via DO Alarms
 */
export class InterviewCoordinatorDO {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.manager = new CentralizedRateLimitAndQueueManager();

    this.ctx.blockConcurrencyWhile(async () => {
      const savedState = await this.ctx.storage.get("coordinator_state");
      if (savedState) {
        this.manager.importState(savedState);
      }
      if (this.env) {
        this.manager.syncEnvironmentMetadata(this.env);
      }
    });
  }

  _didReapMutate(reapResult) {
    return Boolean(
      reapResult &&
        ((reapResult.reapedSlots?.length || 0) > 0 ||
          (reapResult.autoAdmitted?.length || 0) > 0 ||
          (reapResult.reapedQueueCount || 0) > 0)
    );
  }

  _hasAnyActiveOrQueued() {
    const hasGroqActive = Array.from(this.manager.activeSlots.values()).some(Boolean);
    const hasMpActive = Array.from(this.manager.multiProviderSlots.values()).some(Boolean);
    const hasQueue = this.manager.waitingQueue.length > 0;
    return hasGroqActive || hasMpActive || hasQueue;
  }

  async _persistAndScheduleAlarm() {
    await this.ctx.storage.put("coordinator_state", this.manager.exportState());

    if (this._hasAnyActiveOrQueued()) {
      const currentAlarm = await this.ctx.storage.getAlarm();
      if (!currentAlarm) {
        // Wake up in 20 seconds to reap any disconnected / abandoned sessions
        await this.ctx.storage.setAlarm(Date.now() + 20000);
      }
    }
  }

  /**
   * Automatic background cleanup of abandoned sessions / stale queue entries
   */
  async alarm() {
    const result = this.manager.reapStaleSessions();
    if (
      result.reapedSlots.length > 0 ||
      result.autoAdmitted.length > 0 ||
      (result.reapedQueueCount || 0) > 0
    ) {
      await this.ctx.storage.put("coordinator_state", this.manager.exportState());
    }
    if (this._hasAnyActiveOrQueued()) {
      await this.ctx.storage.setAlarm(Date.now() + 20000);
    }
  }

  _applyEnvMeta(envMeta) {
    if (!envMeta) return;
    if (envMeta.MAX_QUEUE_CAPACITY !== undefined && envMeta.MAX_QUEUE_CAPACITY !== null && String(envMeta.MAX_QUEUE_CAPACITY).trim() !== "") {
      const parsedCap = Number(envMeta.MAX_QUEUE_CAPACITY);
      if (Number.isFinite(parsedCap) && parsedCap >= 5) {
        this.manager.maxQueueCapacity = Math.floor(parsedCap);
      }
    }
    if (envMeta.multiProvider) {
      this.manager.multiProviderRegistry.syncEnvMeta(envMeta.multiProvider);
    }
    for (let i = 1; i <= 5; i++) {
      const state = this.manager.keyStates.get(i);
      if (!state) continue;
      if (envMeta[`GROQ_KEY_${i}_CONFIGURED`] !== undefined) {
        const isConfigured = Boolean(envMeta[`GROQ_KEY_${i}_CONFIGURED`]);
        state.configured = isConfigured;
        if (!isConfigured) {
          state.status = "DISABLED";
          state.lastStatusReason = `Secret GROQ_API_KEY_${i} not configured`;
        } else if (state.status === "DISABLED") {
          state.status = "AVAILABLE";
          state.lastStatusReason = "Secret configured";
        }
      }
      if (envMeta[`GROQ_ORG_ID_${i}`]) {
        state.organizationId = String(envMeta[`GROQ_ORG_ID_${i}`]).trim();
      } else if (envMeta.GROQ_ORG_ID) {
        state.organizationId = String(envMeta.GROQ_ORG_ID).trim();
      }
      if (envMeta[`GROQ_PROJECT_ID_${i}`]) {
        state.projectId = String(envMeta[`GROQ_PROJECT_ID_${i}`]).trim();
      } else if (envMeta.GROQ_PROJECT_ID) {
        state.projectId = String(envMeta.GROQ_PROJECT_ID).trim();
      }
    }
  }

  async fetch(request) {
    try {
      const body = await request.json();
      const { action, payload = {}, envMeta = null } = body;

      this._applyEnvMeta(envMeta);

      let result;
      let shouldPersist = true;

      switch (action) {
        case "requestInterviewSlot":
          result = await this.manager.requestInterviewSlot(payload);
          break;
        case "releaseInterviewSlot":
          result = await this.manager.releaseInterviewSlot(payload);
          break;
        case "getQueueStatus": {
          this.manager._lastQueueStatusMutated = false;
          result = await this.manager.getQueueStatus(payload.sessionId);
          // Only persist full coordinator state if reap/eviction/admission mutated state
          // or if >= 15s elapsed since last persisted activity timestamp for this session.
          shouldPersist = Boolean(this.manager._lastQueueStatusMutated);
          break;
        }
        case "heartbeat":
          result = await this.manager.heartbeat(payload);
          break;
        case "updateSessionLease":
          result = await this.manager.updateSessionLease(payload);
          break;
        case "getExecutionKeyForSlot":
          result = this.manager.getExecutionKeyForSlot(payload);
          shouldPersist = false;
          break;
        case "recordProviderResponse":
          this.manager.recordProviderResponse(payload);
          result = { ok: true };
          break;
        case "triggerKeyCooldown":
          this.manager.triggerKeyCooldown(payload);
          result = { ok: true };
          break;
        case "markKeyError":
          this.manager.markKeyError(payload.keyIndex, payload.status, payload.reason);
          result = { ok: true };
          break;
        case "reserveQuota":
          result = await this.manager.reserveQuota(payload);
          break;
        case "reconcileQuota":
          result = await this.manager.reconcileQuota(payload);
          break;
        case "reserveMultiProviderGemini":
          result = await this.manager.reserveMultiProviderGemini(payload);
          break;
        case "reconcileMultiProviderGemini":
          result = await this.manager.reconcileMultiProviderGemini(payload);
          break;
        case "reserveMultiProviderOpenRouter":
          result = await this.manager.reserveMultiProviderOpenRouter(payload);
          break;
        case "recordOpenRouterOutcome":
          result = await this.manager.recordOpenRouterOutcome(payload);
          break;
        case "reserveMultiProviderCloudflare":
          result = await this.manager.reserveMultiProviderCloudflare(payload);
          break;
        case "reconcileMultiProviderCloudflare":
          result = await this.manager.reconcileMultiProviderCloudflare(payload);
          break;
        case "acquireReportGenerationLock":
          result = await this.manager.acquireReportGenerationLock(payload);
          break;
        case "releaseReportGenerationLock":
          result = await this.manager.releaseReportGenerationLock(payload);
          break;
        case "recordReportJobStatus":
          result = await this.manager.recordReportJobStatus(payload);
          break;
        case "getReportJobStatus":
          result = this.manager.getReportJobStatus(payload.interviewId);
          shouldPersist = false;
          break;
        case "checkAndRecordStudioRateLimit":
          result = await this.manager.checkAndRecordStudioRateLimit(payload);
          break;
        case "checkAtomicBucket":
          result = await this.manager.checkAtomicBucket(payload);
          break;
        case "claimClientInstance":
          result = await this.manager.claimClientInstance(payload);
          break;
        case "releaseClientInstance":
          result = await this.manager.releaseClientInstance(payload);
          break;
        case "recordIntegrityEventAtomic":
          result = await this.manager.recordIntegrityEventAtomic(payload);
          break;
        case "recordIntegrityConsentAtomic":
          result = await this.manager.recordIntegrityConsentAtomic(payload);
          break;
        case "setProctoringPolicyAtomic":
          result = await this.manager.setProctoringPolicyAtomic(payload);
          break;
        case "updateIntegrityEventReviewAtomic":
          result = await this.manager.updateIntegrityEventReviewAtomic(payload);
          break;
        case "purgeIntegrityEvidenceAtomic":
          result = await this.manager.purgeIntegrityEvidenceAtomic(payload);
          break;
        case "getIntegrityStateAtomic":
          result = this.manager.getIntegrityStateAtomic(payload.sessionId);
          shouldPersist = false;
          break;
        case "reapStaleSessions":
          result = this.manager.reapStaleSessions();
          shouldPersist = this._didReapMutate(result);
          break;
        case "getSystemMetrics":
          result = this.manager.getSystemMetrics();
          shouldPersist = Boolean(this.manager._lastMetricsMutated);
          break;
        default:
          return new Response(JSON.stringify({ error: `Unknown coordinator action: ${action}` }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
      }

      if (shouldPersist) {
        await this._persistAndScheduleAlarm();
      }

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }
}
