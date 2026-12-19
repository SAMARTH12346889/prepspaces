/**
 * Central Provider Registry & Quota Manager for PrepSpaces Engine B (`multi_provider`)
 *
 * Strictly isolated from Engine A (`groq_legacy`):
 * - Never touches Groq API keys, Groq quotas, or Groq rotation.
 * - Groups Gemini API keys by actual Google Cloud project ID so multiple keys
 *   from the same project share one project-level RPM/TPM/RPD budget.
 * - Groups Cloudflare credentials by actual Cloudflare Account ID so multiple tokens
 *   share one account-level Neuron allowance (default 10,000 Neurons/day free tier).
 * - Registers OpenRouter credentials strictly for approved fallback scenarios
 *   (Gemini 503/unavailable/exhausted), never as a primary or parallel provider.
 * - Never exposes raw secrets in exported snapshots, metrics, KV, or logs.
 */

export const MULTI_PROVIDER_DEFAULTS = {
  gemini: {
    primaryModel: "gemini-3.5-flash-lite",
    thinkingLevel: "",
    // Application-side conservative baseline defaults (overridable via GEMINI_RPM_LIMIT /
    // GEMINI_TPM_LIMIT / GEMINI_RPD_LIMIT); NOT verified Google AI Studio project entitlements.
    rpmLimit: 60,
    tpmLimit: 250000,
    rpdLimit: 1500,
    quotaBasis: "application_default",
    safetyThresholdRatio: 0.85,
    estimatedRpmPerActiveCandidate: 1.5,
    estimatedTpmPerActiveCandidate: 2500,
    estimatedRpdPerActiveCandidate: 10,
  },
  cloudflare: {
    sttModel: "@cf/openai/whisper",
    ttsModel: "@cf/deepgram/aura-1",
    ttsVoice: "asteria",
    dailyNeuronLimit: 10000,
    // 9,000-Neuron operating budget (90% of 10,000 free daily Neuron limit)
    operatingNeuronBudget: 9000,
    safetyThresholdRatio: 0.90,
    whisperNeuronsPerAudioMinute: 41.14,
    auraNeuronsPer1kChars: 1363.64,
    // Average dynamic follow-up TTS + STT per interview (prepared questions hit KV cache -> 0 TTS neurons)
    estimatedNeuronsPerActiveCandidate: 650,
  },
  openrouter: {
    fallbackModel: "openai/gpt-4o-mini",
    rpmLimit: 20,
    rpdLimit: 200,
    dailyBudgetUsd: 1.0,
    totalBudgetUsd: 5.0,
    inputCostPer1MUsd: 0.15,
    outputCostPer1MUsd: 0.60,
    alertThresholds: [0.7, 0.85, 0.95],
    safetyThresholdRatio: 0.85,
  },
  reservationTtlMs: 45000,
};

function getUtcDayKey(nowMs) {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function getEnvValue(env, key) {
  if (env && env[key] !== undefined && env[key] !== null) {
    return String(env[key]).trim();
  }
  if (typeof process !== "undefined" && process.env && process.env[key] !== undefined) {
    return String(process.env[key]).trim();
  }
  return "";
}

function parsePositiveNum(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Resolves configured Gemini credentials grouped by actual Google Cloud Project ID.
 * Reconciles legacy unnumbered (`GEMINI_API_KEY` + `GEMINI_PROJECT_ID`) and numbered
 * (`GEMINI_API_KEY_1..6` + `GEMINI_PROJECT_ID_1..6`) entries without colliding slots or
 * duplicating identical keys. Never returns raw keys to coordinator/metrics.
 */
export function resolveGeminiCredentialConfigs(env = null) {
  const configs = [];
  const defaultProjectId = getEnvValue(env, "GEMINI_PROJECT_ID") || "default_gemini_project";

  for (let i = 1; i <= 6; i++) {
    const k = getEnvValue(env, `GEMINI_API_KEY_${i}`);
    if (!k) continue;
    const proj = getEnvValue(env, `GEMINI_PROJECT_ID_${i}`) || defaultProjectId;
    if (configs.some((c) => c.key === k)) continue;
    configs.push({
      slotName: `GEMINI_API_KEY_${i}`,
      keyIndex: i,
      projectId: proj,
      key: k,
    });
  }

  const primaryKey = getEnvValue(env, "GEMINI_API_KEY");
  if (primaryKey && !configs.some((c) => c.key === primaryKey)) {
    configs.unshift({
      slotName: "GEMINI_API_KEY",
      keyIndex: configs.length === 0 ? 1 : 0,
      projectId: defaultProjectId,
      key: primaryKey,
    });
  }

  return configs;
}

/**
 * OpenRouter has been permanently removed from the active zero-cost runtime architecture.
 * It must never make requests, consume credits, or incur charges.
 */
export function isOpenRouterFallbackEnabled() {
  return false;
}

export function resolveOpenRouterCredentialConfigs() {
  return [];
}

export function getNewArchitectureConfig(env = null) {
  const geminiModel = getEnvValue(env, "GEMINI_PRIMARY_MODEL") || MULTI_PROVIDER_DEFAULTS.gemini.primaryModel;
  const geminiThinkingLevel = getEnvValue(env, "GEMINI_THINKING_LEVEL").toLowerCase();
  const hasExplicitGeminiQuota = Boolean(
    getEnvValue(env, "GEMINI_RPM_LIMIT") || getEnvValue(env, "GEMINI_TPM_LIMIT") || getEnvValue(env, "GEMINI_RPD_LIMIT")
  );
  const geminiRpmLimit = parsePositiveNum(getEnvValue(env, "GEMINI_RPM_LIMIT"), MULTI_PROVIDER_DEFAULTS.gemini.rpmLimit);
  const geminiTpmLimit = parsePositiveNum(getEnvValue(env, "GEMINI_TPM_LIMIT"), MULTI_PROVIDER_DEFAULTS.gemini.tpmLimit);
  const geminiRpdLimit = parsePositiveNum(getEnvValue(env, "GEMINI_RPD_LIMIT"), MULTI_PROVIDER_DEFAULTS.gemini.rpdLimit);

  const cfAccountId = getEnvValue(env, "CLOUDFLARE_ACCOUNT_ID") || "default_cloudflare_account";
  const cfSttModel = getEnvValue(env, "CF_STT_MODEL") || MULTI_PROVIDER_DEFAULTS.cloudflare.sttModel;
  const cfTtsModel = getEnvValue(env, "CF_TTS_MODEL") || MULTI_PROVIDER_DEFAULTS.cloudflare.ttsModel;
  const cfTtsVoice = (getEnvValue(env, "CF_TTS_VOICE") || MULTI_PROVIDER_DEFAULTS.cloudflare.ttsVoice).toLowerCase();
  const cfDailyNeuronLimit = parsePositiveNum(
    getEnvValue(env, "CF_DAILY_NEURON_LIMIT"),
    MULTI_PROVIDER_DEFAULTS.cloudflare.dailyNeuronLimit
  );

  const openRouterEnabled = isOpenRouterFallbackEnabled(env);
  const openRouterModel = getEnvValue(env, "OPENROUTER_FALLBACK_MODEL") || MULTI_PROVIDER_DEFAULTS.openrouter.fallbackModel;
  const openRouterRpmLimit = parsePositiveNum(getEnvValue(env, "OPENROUTER_RPM_LIMIT"), MULTI_PROVIDER_DEFAULTS.openrouter.rpmLimit);
  const openRouterRpdLimit = parsePositiveNum(getEnvValue(env, "OPENROUTER_RPD_LIMIT"), MULTI_PROVIDER_DEFAULTS.openrouter.rpdLimit);
  const openRouterDailyBudgetUsd = parsePositiveNum(
    getEnvValue(env, "OPENROUTER_DAILY_BUDGET_USD"),
    MULTI_PROVIDER_DEFAULTS.openrouter.dailyBudgetUsd
  );
  const openRouterTotalBudgetUsd = parsePositiveNum(
    getEnvValue(env, "OPENROUTER_TOTAL_BUDGET_USD"),
    MULTI_PROVIDER_DEFAULTS.openrouter.totalBudgetUsd
  );
  const openRouterInputCostPer1MUsd = parsePositiveNum(
    getEnvValue(env, "OPENROUTER_INPUT_COST_PER_1M_USD"),
    MULTI_PROVIDER_DEFAULTS.openrouter.inputCostPer1MUsd
  );
  const openRouterOutputCostPer1MUsd = parsePositiveNum(
    getEnvValue(env, "OPENROUTER_OUTPUT_COST_PER_1M_USD"),
    MULTI_PROVIDER_DEFAULTS.openrouter.outputCostPer1MUsd
  );

  const geminiCreds = resolveGeminiCredentialConfigs(env);
  const openRouterCreds = resolveOpenRouterCredentialConfigs(env);

  // Runtime STT/TTS uses native `env.AI` binding (no Cloudflare API token needed in Worker secrets).
  const cfTokenCount = ["CLOUDFLARE_API_TOKEN", "CF_API_TOKEN_1", "CF_API_TOKEN_2", "CF_API_TOKEN_3", "CF_API_TOKEN_4"]
    .filter((name) => Boolean(getEnvValue(env, name))).length;

  return {
    gemini: {
      configured: geminiCreds.length > 0,
      model: geminiModel,
      thinkingLevel: geminiThinkingLevel,
      credentialCount: geminiCreds.length,
      projects: Array.from(new Set(geminiCreds.map((c) => c.projectId))),
      credentialsMeta: geminiCreds.map((c) => ({
        slotName: c.slotName,
        keyIndex: c.keyIndex,
        projectId: c.projectId,
        configured: true,
      })),
      rpmLimit: geminiRpmLimit,
      tpmLimit: geminiTpmLimit,
      rpdLimit: geminiRpdLimit,
      quotaBasis: hasExplicitGeminiQuota ? "env_configured" : "application_default",
    },
    cloudflare: {
      accountId: cfAccountId,
      bindingConfigured: Boolean(env?.AI),
      tokenCount: cfTokenCount,
      sttModel: cfSttModel,
      ttsModel: cfTtsModel,
      ttsVoice: cfTtsVoice,
      dailyNeuronLimit: cfDailyNeuronLimit,
      operatingNeuronBudget: Math.floor(cfDailyNeuronLimit * MULTI_PROVIDER_DEFAULTS.cloudflare.safetyThresholdRatio),
    },
    openrouter: {
      enabled: openRouterEnabled,
      configured: openRouterEnabled && openRouterCreds.length > 0,
      model: openRouterModel,
      accountId: openRouterCreds[0]?.accountId || "default_openrouter_account",
      credentialCount: openRouterCreds.length,
      rpmLimit: openRouterRpmLimit,
      rpdLimit: openRouterRpdLimit,
      dailyBudgetUsd: openRouterDailyBudgetUsd,
      totalBudgetUsd: openRouterTotalBudgetUsd,
      inputCostPer1MUsd: openRouterInputCostPer1MUsd,
      outputCostPer1MUsd: openRouterOutputCostPer1MUsd,
      fallbackOnly: true,
    },
  };
}

export function buildMultiProviderEnvMeta(env = null) {
  const cfg = getNewArchitectureConfig(env);
  return {
    gemini: {
      configured: cfg.gemini.configured,
      model: cfg.gemini.model,
      thinkingLevel: cfg.gemini.thinkingLevel,
      credentialsMeta: cfg.gemini.credentialsMeta,
      rpmLimit: cfg.gemini.rpmLimit,
      tpmLimit: cfg.gemini.tpmLimit,
      rpdLimit: cfg.gemini.rpdLimit,
      quotaBasis: cfg.gemini.quotaBasis,
    },
    cloudflare: {
      accountId: cfg.cloudflare.accountId,
      bindingConfigured: cfg.cloudflare.bindingConfigured,
      tokenCount: cfg.cloudflare.tokenCount,
      sttModel: cfg.cloudflare.sttModel,
      ttsModel: cfg.cloudflare.ttsModel,
      ttsVoice: cfg.cloudflare.ttsVoice,
      dailyNeuronLimit: cfg.cloudflare.dailyNeuronLimit,
      operatingNeuronBudget: cfg.cloudflare.operatingNeuronBudget,
    },
    openrouter: {
      enabled: cfg.openrouter.enabled,
      configured: cfg.openrouter.configured,
      model: cfg.openrouter.model,
      accountId: cfg.openrouter.accountId,
      credentialCount: cfg.openrouter.credentialCount,
      rpmLimit: cfg.openrouter.rpmLimit,
      rpdLimit: cfg.openrouter.rpdLimit,
      dailyBudgetUsd: cfg.openrouter.dailyBudgetUsd,
      totalBudgetUsd: cfg.openrouter.totalBudgetUsd,
      inputCostPer1MUsd: cfg.openrouter.inputCostPer1MUsd,
      outputCostPer1MUsd: cfg.openrouter.outputCostPer1MUsd,
    },
  };
}

export class MultiProviderRegistry {
  constructor(options = {}) {
    this.nowFn = typeof options.nowFn === "function" ? options.nowFn : () => Date.now();

    this.config = {
      geminiModel: MULTI_PROVIDER_DEFAULTS.gemini.primaryModel,
      geminiThinkingLevel: MULTI_PROVIDER_DEFAULTS.gemini.thinkingLevel,
      geminiRpmLimit: MULTI_PROVIDER_DEFAULTS.gemini.rpmLimit,
      geminiTpmLimit: MULTI_PROVIDER_DEFAULTS.gemini.tpmLimit,
      geminiRpdLimit: MULTI_PROVIDER_DEFAULTS.gemini.rpdLimit,
      geminiQuotaBasis: MULTI_PROVIDER_DEFAULTS.gemini.quotaBasis,
      cfAccountId: "default_cloudflare_account",
      cfBindingConfigured: false,
      cfTokenCount: 0,
      cfSttModel: MULTI_PROVIDER_DEFAULTS.cloudflare.sttModel,
      cfTtsModel: MULTI_PROVIDER_DEFAULTS.cloudflare.ttsModel,
      cfTtsVoice: MULTI_PROVIDER_DEFAULTS.cloudflare.ttsVoice,
      cfDailyNeuronLimit: MULTI_PROVIDER_DEFAULTS.cloudflare.dailyNeuronLimit,
      cfOperatingNeuronBudget: MULTI_PROVIDER_DEFAULTS.cloudflare.operatingNeuronBudget,
      openRouterEnabled: false,
      openRouterModel: MULTI_PROVIDER_DEFAULTS.openrouter.fallbackModel,
      openRouterRpmLimit: MULTI_PROVIDER_DEFAULTS.openrouter.rpmLimit,
      openRouterRpdLimit: MULTI_PROVIDER_DEFAULTS.openrouter.rpdLimit,
      openRouterDailyBudgetUsd: MULTI_PROVIDER_DEFAULTS.openrouter.dailyBudgetUsd,
      openRouterTotalBudgetUsd: MULTI_PROVIDER_DEFAULTS.openrouter.totalBudgetUsd,
      openRouterInputCostPer1MUsd: MULTI_PROVIDER_DEFAULTS.openrouter.inputCostPer1MUsd,
      openRouterOutputCostPer1MUsd: MULTI_PROVIDER_DEFAULTS.openrouter.outputCostPer1MUsd,
    };

    // Gemini credential metadata (slotName -> { slotName, keyIndex, projectId, configured, status, lastError })
    this.geminiCredentials = new Map();
    // Gemini project-level quota state (projectId -> { usageLogs, cooldownUntil, dailyExhaustedUntil, health, consecutiveFailures, lastError })
    this.geminiProjects = new Map();
    // Cloudflare account-level Neuron & usage tracking (accountId -> { dayKey, sttAudioSeconds, sttRequestCount, ttsCharCount, ttsRequestCount, ttsCacheHits, sttNeurons, ttsNeurons, totalNeurons, cooldownUntil, health, consecutiveFailures, lastError })
    this.cloudflareAccounts = new Map();
    // OpenRouter fallback account state (accountId -> { configured, credentialCount, usageLogs, cooldownUntil, dailyExhaustedUntil, health, lastError })
    this.openRouterAccounts = new Map();
    // Active reservations (reservationId -> { id, provider, scopeId, serviceType, estimatedTokens, estimatedNeurons, createdAt, expiresAt })
    this.reservations = new Map();

    // Route-level location block timestamp (when Cloudflare Worker egress IP/colo receives FAILED_PRECONDITION)
    this.geminiRouteGeoBlockedUntil = 0;

    this.metrics = {
      geminiRequests: 0,
      geminiSuccesses: 0,
      gemini429s: 0,
      gemini503s: 0,
      geminiErrors: 0,
      geminiLocationBlockedErrors: 0,
      openRouterFallbacks: 0,
      openRouterSuccesses: 0,
      openRouterFailures: 0,
      cloudflareSttRequests: 0,
      cloudflareSttFailures: 0,
      cloudflareTtsRequests: 0,
      cloudflareTtsCacheHits: 0,
      cloudflareTtsFailures: 0,
      admissionChecksDeniedQuota: 0,
    };
  }

  now() {
    return this.nowFn();
  }

  _ensureGeminiProject(projectId) {
    if (!this.geminiProjects.has(projectId)) {
      this.geminiProjects.set(projectId, {
        projectId,
        usageLogs: [], // { timestamp, tokens, success, model }
        dayKey: getUtcDayKey(this.now()),
        dailyRequests: 0,
        dailyTokens: 0,
        cooldownUntil: 0,
        dailyExhaustedUntil: 0,
        locationBlockedUntil: 0,
        health: "HEALTHY", // HEALTHY, DEGRADED, COOLDOWN, EXHAUSTED, GEO_BLOCKED, ERROR
        consecutiveFailures: 0,
        lastError: null,
        lastUpdatedAt: this.now(),
      });
    }
    const proj = this.geminiProjects.get(projectId);
    const today = getUtcDayKey(this.now());
    if (proj.dayKey !== today) {
      proj.dayKey = today;
      proj.dailyRequests = 0;
      proj.dailyTokens = 0;
      proj.dailyExhaustedUntil = 0;
    }
    return proj;
  }

  _ensureCloudflareAccount(accountId = this.config.cfAccountId || "default_cloudflare_account") {
    const today = getUtcDayKey(this.now());
    if (!this.cloudflareAccounts.has(accountId)) {
      this.cloudflareAccounts.set(accountId, {
        accountId,
        dayKey: today,
        sttAudioSeconds: 0,
        sttRequestCount: 0,
        ttsCharCount: 0,
        ttsRequestCount: 0,
        ttsCacheHits: 0,
        sttNeurons: 0,
        ttsNeurons: 0,
        totalNeurons: 0,
        cooldownUntil: 0,
        health: "HEALTHY",
        consecutiveFailures: 0,
        lastError: null,
        lastUpdatedAt: this.now(),
      });
    }
    const acct = this.cloudflareAccounts.get(accountId);
    if (acct.dayKey !== today) {
      acct.dayKey = today;
      acct.sttAudioSeconds = 0;
      acct.sttRequestCount = 0;
      acct.ttsCharCount = 0;
      acct.ttsRequestCount = 0;
      acct.ttsCacheHits = 0;
      acct.sttNeurons = 0;
      acct.ttsNeurons = 0;
      acct.totalNeurons = 0;
      acct.cooldownUntil = 0;
      if (acct.health === "EXHAUSTED" || acct.health === "COOLDOWN") {
        acct.health = "HEALTHY";
      }
    }
    return acct;
  }

  _ensureOpenRouterAccount(accountId = "default_openrouter_account") {
    if (!this.openRouterAccounts.has(accountId)) {
      this.openRouterAccounts.set(accountId, {
        accountId,
        configured: false,
        credentialCount: 0,
        usageLogs: [],
        dayKey: getUtcDayKey(this.now()),
        dailyRequests: 0,
        dailySuccesses: 0,
        dailyFailures: 0,
        dailyInputTokens: 0,
        dailyOutputTokens: 0,
        dailyCostUsd: 0,
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        totalInputTokens: 0,
        totalOutputTokens: 0,
        totalTokens: 0,
        totalCostUsd: 0,
        lastModelUsed: null,
        lastFallbackReason: null,
        fallbackReasonCounts: {},
        alertsTriggered: [],
        cooldownUntil: 0,
        dailyExhaustedUntil: 0,
        health: "UNCONFIGURED",
        lastError: null,
      });
    }
    const acct = this.openRouterAccounts.get(accountId);
    const today = getUtcDayKey(this.now());
    if (acct.dayKey !== today) {
      acct.dayKey = today;
      acct.dailyRequests = 0;
      acct.dailySuccesses = 0;
      acct.dailyFailures = 0;
      acct.dailyInputTokens = 0;
      acct.dailyOutputTokens = 0;
      acct.dailyCostUsd = 0;
      acct.dailyExhaustedUntil = 0;
      // Preserve total-budget exhaustion & AUTH_ERROR across day rollovers, clear daily-only limits
      const totalBudget = this.config.openRouterTotalBudgetUsd || MULTI_PROVIDER_DEFAULTS.openrouter.totalBudgetUsd;
      if (acct.health === "BUDGET_EXHAUSTED" && (acct.totalCostUsd || 0) < totalBudget) {
        acct.health = acct.configured ? "AVAILABLE" : "UNCONFIGURED";
      }
    }
    return acct;
  }

  syncEnvMeta(envMeta) {
    if (!envMeta || typeof envMeta !== "object") return;

    if (envMeta.gemini) {
      if (envMeta.gemini.model) this.config.geminiModel = envMeta.gemini.model;
      if (envMeta.gemini.thinkingLevel !== undefined) this.config.geminiThinkingLevel = envMeta.gemini.thinkingLevel || "";
      if (envMeta.gemini.rpmLimit) this.config.geminiRpmLimit = Number(envMeta.gemini.rpmLimit);
      if (envMeta.gemini.tpmLimit) this.config.geminiTpmLimit = Number(envMeta.gemini.tpmLimit);
      if (envMeta.gemini.rpdLimit) this.config.geminiRpdLimit = Number(envMeta.gemini.rpdLimit);
      if (envMeta.gemini.quotaBasis) this.config.geminiQuotaBasis = envMeta.gemini.quotaBasis;

      if (Array.isArray(envMeta.gemini.credentialsMeta)) {
        const activeSlots = new Set();
        for (const cm of envMeta.gemini.credentialsMeta) {
          activeSlots.add(cm.slotName);
          const prev = this.geminiCredentials.get(cm.slotName);
          this.geminiCredentials.set(cm.slotName, {
            slotName: cm.slotName,
            keyIndex: cm.keyIndex,
            projectId: cm.projectId || "default_gemini_project",
            configured: Boolean(cm.configured),
            status: prev?.status === "ERROR" ? "ERROR" : cm.configured ? "AVAILABLE" : "DISABLED",
            lastError: prev?.lastError || null,
          });
          this._ensureGeminiProject(cm.projectId || "default_gemini_project");
        }
        for (const [slotName, existing] of this.geminiCredentials.entries()) {
          if (!activeSlots.has(slotName)) {
            existing.configured = false;
            existing.status = "DISABLED";
          }
        }
      }
    }

    if (envMeta.cloudflare) {
      if (envMeta.cloudflare.accountId) this.config.cfAccountId = envMeta.cloudflare.accountId;
      if (envMeta.cloudflare.bindingConfigured !== undefined) {
        this.config.cfBindingConfigured = Boolean(envMeta.cloudflare.bindingConfigured);
      }
      if (envMeta.cloudflare.tokenCount !== undefined) {
        this.config.cfTokenCount = Number(envMeta.cloudflare.tokenCount) || 0;
      }
      if (envMeta.cloudflare.sttModel) this.config.cfSttModel = envMeta.cloudflare.sttModel;
      if (envMeta.cloudflare.ttsModel) this.config.cfTtsModel = envMeta.cloudflare.ttsModel;
      if (envMeta.cloudflare.ttsVoice) this.config.cfTtsVoice = envMeta.cloudflare.ttsVoice;
      if (envMeta.cloudflare.dailyNeuronLimit) {
        this.config.cfDailyNeuronLimit = Number(envMeta.cloudflare.dailyNeuronLimit);
      }
      if (envMeta.cloudflare.operatingNeuronBudget) {
        this.config.cfOperatingNeuronBudget = Number(envMeta.cloudflare.operatingNeuronBudget);
      } else {
        this.config.cfOperatingNeuronBudget = Math.floor(
          (this.config.cfDailyNeuronLimit || MULTI_PROVIDER_DEFAULTS.cloudflare.dailyNeuronLimit) *
            MULTI_PROVIDER_DEFAULTS.cloudflare.safetyThresholdRatio
        );
      }
      this._ensureCloudflareAccount(this.config.cfAccountId);
    }

    if (envMeta.openrouter) {
      this.config.openRouterEnabled = false;
      const acct = this._ensureOpenRouterAccount(envMeta.openrouter.accountId || "default_openrouter_account");
      acct.configured = false;
      acct.credentialCount = 0;
      acct.health = "DISABLED";
    }
  }

  syncFromEnv(env) {
    if (!env) return;
    this.syncEnvMeta(buildMultiProviderEnvMeta(env));
  }

  _pruneReservations(now = this.now()) {
    for (const [id, res] of this.reservations.entries()) {
      if (!res || res.expiresAt <= now) {
        this.reservations.delete(id);
      }
    }
  }

  _getGeminiProjectUsage(projectId) {
    const now = this.now();
    this._pruneReservations(now);
    const proj = this._ensureGeminiProject(projectId);
    const minuteAgo = now - 60000;
    proj.usageLogs = proj.usageLogs.filter((l) => l.timestamp > minuteAgo);

    let rpm = 0;
    let tpm = 0;
    for (const l of proj.usageLogs) {
      rpm++;
      tpm += l.tokens || 0;
    }

    let reservedRpm = 0;
    let reservedTpm = 0;
    for (const r of this.reservations.values()) {
      if (r.provider === "gemini" && r.scopeId === projectId) {
        reservedRpm++;
        reservedTpm += r.estimatedTokens || 0;
      }
    }

    return {
      rpm: rpm + reservedRpm,
      tpm: tpm + reservedTpm,
      rpd: proj.dailyRequests + reservedRpm,
      tpd: proj.dailyTokens + reservedTpm,
      reservedRpm,
      reservedTpm,
    };
  }

  _getReservedCloudflareNeurons(accountId) {
    const now = this.now();
    this._pruneReservations(now);
    let reserved = 0;
    for (const r of this.reservations.values()) {
      if (r.provider === "cloudflare" && r.scopeId === accountId) {
        reserved += r.estimatedNeurons || 0;
      }
    }
    return reserved;
  }

  isMultiProviderConfigured() {
    const hasGemini = Array.from(this.geminiCredentials.values()).some(
      (c) => c.configured && c.status !== "DISABLED" && c.status !== "ERROR"
    );
    const hasCloudflare = this.config.cfBindingConfigured || this.config.cfTokenCount > 0;
    return hasGemini && hasCloudflare;
  }

  _refreshGeminiProjectHealth(proj, now) {
    if (
      proj &&
      proj.cooldownUntil <= now &&
      proj.dailyExhaustedUntil <= now &&
      (proj.locationBlockedUntil || 0) <= now &&
      (proj.health === "DEGRADED" || proj.health === "COOLDOWN" || proj.health === "EXHAUSTED" || proj.health === "GEO_BLOCKED")
    ) {
      proj.health = "HEALTHY";
      proj.consecutiveFailures = 0;
    }
    return proj;
  }

  /**
   * Evaluates whether Pool B (`multi_provider`) can safely admit an additional candidate
   * without exceeding Gemini project RPM/TPM/RPD or Cloudflare daily Neuron quota.
   */
  evaluateAdmissionCapacity({
    activeMultiProviderCount = 0,
    maxMultiProviderSlots = 6,
    workersAiAvailable = false,
  } = {}) {
    const now = this.now();
    this._pruneReservations(now);

    const effectiveWorkersAi = Boolean(workersAiAvailable || this.config.cfBindingConfigured || this.config.cfTokenCount > 0);
    const usableGeminiCreds = Array.from(this.geminiCredentials.values()).filter(
      (c) => c.configured && c.status !== "DISABLED" && c.status !== "ERROR"
    );

    if (usableGeminiCreds.length === 0 || !effectiveWorkersAi) {
      return {
        canAdmit: false,
        safeSlotCap: 0,
        reason: usableGeminiCreds.length === 0 ? "gemini_not_configured" : "cloudflare_ai_not_available",
        geminiAvailableProjects: 0,
        cloudflareRemainingNeurons: 0,
      };
    }

    // 1. Check Cloudflare single-account Neuron budget (never multiplied by token count!)
    const cfAcct = this._ensureCloudflareAccount(this.config.cfAccountId);
    const cfReserved = this._getReservedCloudflareNeurons(cfAcct.accountId);
    const cfDailyLimit = this.config.cfDailyNeuronLimit || MULTI_PROVIDER_DEFAULTS.cloudflare.dailyNeuronLimit;
    const cfSafeCeiling = Math.floor(cfDailyLimit * MULTI_PROVIDER_DEFAULTS.cloudflare.safetyThresholdRatio);
    const cfRemainingNeurons = Math.max(0, cfSafeCeiling - (cfAcct.totalNeurons + cfReserved));

    if (cfAcct.cooldownUntil > now) {
      return {
        canAdmit: false,
        safeSlotCap: 0,
        reason: "cloudflare_cooldown",
        geminiAvailableProjects: usableGeminiCreds.length,
        cloudflareRemainingNeurons: cfRemainingNeurons,
      };
    }

    const neuronsPerCandidate = MULTI_PROVIDER_DEFAULTS.cloudflare.estimatedNeuronsPerActiveCandidate;
    // Allow Pool B admissions while remaining neurons cover at least 1 candidate's dynamic follow-up + STT budget
    const cfCapacitySlots = cfRemainingNeurons >= 150
      ? Math.max(1, Math.min(maxMultiProviderSlots, Math.floor(cfRemainingNeurons / neuronsPerCandidate) || 1))
      : 0;

    if (cfCapacitySlots === 0) {
      return {
        canAdmit: false,
        safeSlotCap: 0,
        reason: "cloudflare_neuron_quota_exhausted",
        geminiAvailableProjects: usableGeminiCreds.length,
        cloudflareRemainingNeurons: cfRemainingNeurons,
      };
    }

    // 2. Check Gemini capacity grouped by unique Project ID (never multiplied by keys in same project!)
    // Pause new Pool B admissions immediately when the current Worker egress route is location-blocked
    if ((this.geminiRouteGeoBlockedUntil || 0) > now) {
      return {
        canAdmit: false,
        safeSlotCap: 0,
        activeMultiProviderCount,
        reason: "gemini_location_route_blocked",
        geminiAvailableProjects: 0,
        geminiRouteGeoBlocked: true,
        cloudflareRemainingNeurons: cfRemainingNeurons,
        openRouterFallbackEligible: false,
      };
    }

    const seenProjects = new Set();
    let healthyProjects = 0;
    let geoBlockedProjects = 0;
    let totalSafeGeminiSlots = 0;

    for (const cred of usableGeminiCreds) {
      if (seenProjects.has(cred.projectId)) continue;
      seenProjects.add(cred.projectId);

      const proj = this._refreshGeminiProjectHealth(this._ensureGeminiProject(cred.projectId), now);
      if ((proj.locationBlockedUntil || 0) > now) {
        geoBlockedProjects++;
        continue;
      }
      if (proj.cooldownUntil > now || proj.dailyExhaustedUntil > now) {
        continue;
      }

      const usage = this._getGeminiProjectUsage(cred.projectId);
      const safeRpm = Math.floor(this.config.geminiRpmLimit * MULTI_PROVIDER_DEFAULTS.gemini.safetyThresholdRatio);
      const safeTpm = Math.floor(this.config.geminiTpmLimit * MULTI_PROVIDER_DEFAULTS.gemini.safetyThresholdRatio);
      const safeRpd = Math.floor(this.config.geminiRpdLimit * MULTI_PROVIDER_DEFAULTS.gemini.safetyThresholdRatio);

      const remRpm = Math.max(0, safeRpm - usage.rpm);
      const remTpm = Math.max(0, safeTpm - usage.tpm);
      const remRpd = Math.max(0, safeRpd - usage.rpd);

      const byRpm = Math.floor(remRpm / MULTI_PROVIDER_DEFAULTS.gemini.estimatedRpmPerActiveCandidate);
      const byTpm = Math.floor(remTpm / MULTI_PROVIDER_DEFAULTS.gemini.estimatedTpmPerActiveCandidate);
      const byRpd = Math.floor(remRpd / MULTI_PROVIDER_DEFAULTS.gemini.estimatedRpdPerActiveCandidate);
      const projSlots = Math.min(maxMultiProviderSlots, byRpm, byTpm, byRpd);

      if (projSlots > 0) {
        healthyProjects++;
        totalSafeGeminiSlots += projSlots;
      }
    }

    // If all Gemini projects are temporarily degraded/cooled, check whether OpenRouter fallback is explicitly healthy & configured
    let openRouterFallbackEligible = false;
    if (healthyProjects === 0) {
      for (const orAcct of this.openRouterAccounts.values()) {
        if (orAcct.configured && orAcct.cooldownUntil <= now && orAcct.dailyExhaustedUntil <= now) {
          openRouterFallbackEligible = true;
          break;
        }
      }
    }

    const effectiveGeminiSlots = healthyProjects > 0
      ? Math.min(maxMultiProviderSlots, totalSafeGeminiSlots)
      : 0;

    const safeSlotCap = Math.min(maxMultiProviderSlots, effectiveGeminiSlots, cfCapacitySlots);
    const canAdmit = activeMultiProviderCount < safeSlotCap;

    return {
      canAdmit,
      safeSlotCap,
      activeMultiProviderCount,
      reason: canAdmit
        ? "ok"
        : healthyProjects === 0
        ? geoBlockedProjects > 0
          ? "gemini_location_route_blocked"
          : openRouterFallbackEligible
          ? "gemini_quota_exhausted_hold_new_admissions"
          : "gemini_unavailable"
        : "quota_cap_reached",
      geminiAvailableProjects: healthyProjects,
      geminiRouteGeoBlocked: geoBlockedProjects > 0 && healthyProjects === 0,
      cloudflareRemainingNeurons: cfRemainingNeurons,
      openRouterFallbackEligible,
    };
  }

  /**
   * Reserves Gemini project capacity for an outgoing LLM call.
   */
  reserveGeminiCall({ estimatedTokens = 1200, preferredProjectId = null, excludeProjectIds = [] } = {}) {
    const now = this.now();
    this._pruneReservations(now);

    if ((this.geminiRouteGeoBlockedUntil || 0) > now) {
      return {
        allowed: false,
        reason: "gemini_location_route_blocked",
        errorType: "LOCATION_UNSUPPORTED",
        retryAfterSeconds: Math.max(5, Math.ceil((this.geminiRouteGeoBlockedUntil - now) / 1000)),
        fallbackEligible: false,
      };
    }

    const excluded = new Set(Array.isArray(excludeProjectIds) ? excludeProjectIds : []);
    const usable = Array.from(this.geminiCredentials.values()).filter(
      (c) => c.configured && c.status !== "DISABLED" && c.status !== "ERROR" && !excluded.has(c.projectId)
    );

    // Deduplicate by GCP project ID first so multiple keys in one project share ONE budget,
    // then sort distinct healthy projects by lowest recent RPM (spreads load evenly across
    // independent GCP projects while respecting optional preferredProjectId).
    const projectFirstCred = [];
    const seenProj = new Set();
    for (const c of usable) {
      if (seenProj.has(c.projectId)) continue;
      seenProj.add(c.projectId);
      projectFirstCred.push(c);
    }

    projectFirstCred.sort((a, b) => {
      if (preferredProjectId) {
        if (a.projectId === preferredProjectId && b.projectId !== preferredProjectId) return -1;
        if (b.projectId === preferredProjectId && a.projectId !== preferredProjectId) return 1;
      }
      const usageA = this._getGeminiProjectUsage(a.projectId);
      const usageB = this._getGeminiProjectUsage(b.projectId);
      if (usageA.rpm !== usageB.rpm) return usageA.rpm - usageB.rpm;
      const projA = this._ensureGeminiProject(a.projectId);
      const projB = this._ensureGeminiProject(b.projectId);
      return (projA.lastUpdatedAt || 0) - (projB.lastUpdatedAt || 0);
    });

    const ordered = projectFirstCred;

    const checkedProjects = new Set();
    let cooldownRemainingSec = 0;
    let geoBlockedRemainingSec = 0;

    for (const cred of ordered) {
      if (checkedProjects.has(cred.projectId)) continue;
      checkedProjects.add(cred.projectId);

      const proj = this._refreshGeminiProjectHealth(this._ensureGeminiProject(cred.projectId), now);
      if ((proj.locationBlockedUntil || 0) > now) {
        geoBlockedRemainingSec = Math.max(geoBlockedRemainingSec, Math.ceil((proj.locationBlockedUntil - now) / 1000));
        continue;
      }
      if (proj.dailyExhaustedUntil > now) {
        cooldownRemainingSec = Math.max(cooldownRemainingSec, Math.ceil((proj.dailyExhaustedUntil - now) / 1000));
        continue;
      }
      if (proj.cooldownUntil > now) {
        cooldownRemainingSec = Math.max(cooldownRemainingSec, Math.ceil((proj.cooldownUntil - now) / 1000));
        continue;
      }

      const usage = this._getGeminiProjectUsage(cred.projectId);
      if (
        usage.rpm + 1 > this.config.geminiRpmLimit ||
        usage.tpm + estimatedTokens > this.config.geminiTpmLimit ||
        usage.rpd + 1 > this.config.geminiRpdLimit
      ) {
        cooldownRemainingSec = Math.max(cooldownRemainingSec, 30);
        continue;
      }

      const reservationId = `gres_${now}_${Math.random().toString(36).slice(2, 8)}`;
      this.reservations.set(reservationId, {
        id: reservationId,
        provider: "gemini",
        scopeId: cred.projectId,
        slotName: cred.slotName,
        estimatedTokens: Number(estimatedTokens) || 0,
        createdAt: now,
        expiresAt: now + MULTI_PROVIDER_DEFAULTS.reservationTtlMs,
      });

      return {
        allowed: true,
        reservationId,
        slotName: cred.slotName,
        projectId: cred.projectId,
        model: this.config.geminiModel,
      };
    }

    if (geoBlockedRemainingSec > 0 && cooldownRemainingSec === 0) {
      return {
        allowed: false,
        reason: "gemini_location_route_blocked",
        errorType: "LOCATION_UNSUPPORTED",
        retryAfterSeconds: geoBlockedRemainingSec,
        fallbackEligible: false,
      };
    }

    return {
      allowed: false,
      reason: cooldownRemainingSec > 0 ? "gemini_project_cooldown_or_quota" : "gemini_not_configured",
      retryAfterSeconds: cooldownRemainingSec || 30,
      fallbackEligible: this.isOpenRouterAvailable(),
    };
  }

  reconcileGeminiCall({
    reservationId = null,
    projectId = "default_gemini_project",
    slotName = null,
    status = 200,
    actualTokens = 0,
    retryAfterSeconds = null,
    errorText = "",
    model = null,
  } = {}) {
    const now = this.now();
    if (reservationId) {
      this.reservations.delete(reservationId);
    }
    if (status === 0) return { ok: true, released: true };

    const proj = this._ensureGeminiProject(projectId);
    this.metrics.geminiRequests++;
    const lowerErr = String(errorText || "").toLowerCase();

    if (status >= 200 && status < 300) {
      this.metrics.geminiSuccesses++;
      proj.usageLogs.push({
        timestamp: now,
        tokens: Number(actualTokens) || 0,
        success: true,
        model: model || this.config.geminiModel,
      });
      proj.dailyRequests++;
      proj.dailyTokens += Number(actualTokens) || 0;
      proj.consecutiveFailures = 0;
      proj.locationBlockedUntil = 0;
      proj.health = "HEALTHY";
      proj.lastError = null;
      proj.lastUpdatedAt = now;
      if (this.geminiRouteGeoBlockedUntil > 0 && this.geminiRouteGeoBlockedUntil <= now) {
        this.geminiRouteGeoBlockedUntil = 0;
      }
      return { ok: true };
    }

    proj.consecutiveFailures++;
    proj.lastUpdatedAt = now;
    proj.lastError = `HTTP ${status}: ${String(errorText || "").slice(0, 160)}`;

    // 400 FAILED_PRECONDITION ("User location is not supported for the API use") is an edge egress
    // geo-restriction, NOT quota exhaustion (429). Hold the failing route without retrying it blindly.
    const isGeoBlocked =
      status === 400 &&
      (lowerErr.includes("location is not supported") ||
        (lowerErr.includes("failed_precondition") && lowerErr.includes("location")));
    if (isGeoBlocked) {
      this.metrics.geminiLocationBlockedErrors = (this.metrics.geminiLocationBlockedErrors || 0) + 1;
      this.metrics.geminiErrors++;
      const durSec = proj.consecutiveFailures >= 2 ? 120 : 45;
      proj.locationBlockedUntil = Math.max(proj.locationBlockedUntil || 0, now + durSec * 1000);
      proj.health = "GEO_BLOCKED";
      const geoBlockedProjCount = Array.from(this.geminiProjects.values()).filter(
        (p) => (p.locationBlockedUntil || 0) > now
      ).length;
      if (geoBlockedProjCount >= 2 || this.geminiProjects.size <= 1 || proj.consecutiveFailures >= 2) {
        this.geminiRouteGeoBlockedUntil = Math.max(this.geminiRouteGeoBlockedUntil || 0, now + durSec * 1000);
      }
      return { ok: false, errorType: "LOCATION_UNSUPPORTED", retryAfterSeconds: durSec };
    }

    if (status === 401 || status === 403) {
      this.metrics.geminiErrors++;
      if (slotName && this.geminiCredentials.has(slotName)) {
        const cred = this.geminiCredentials.get(slotName);
        cred.status = "ERROR";
        cred.lastError = proj.lastError;
      }
      return { ok: false, errorType: "AUTH_ERROR" };
    }

    if (status === 429) {
      this.metrics.gemini429s++;
      const isDaily = lowerErr.includes("per day") || lowerErr.includes("daily") || lowerErr.includes("quota exceeded");
      const durSec = retryAfterSeconds ? Math.max(5, Number(retryAfterSeconds)) : isDaily ? 3600 : 60;
      if (isDaily) {
        proj.dailyExhaustedUntil = Math.max(proj.dailyExhaustedUntil, now + durSec * 1000);
        proj.health = "EXHAUSTED";
      } else {
        proj.cooldownUntil = Math.max(proj.cooldownUntil, now + durSec * 1000);
        proj.health = "COOLDOWN";
      }
      return { ok: false, errorType: "RATE_LIMIT", retryAfterSeconds: durSec };
    }

    if (status === 503 || status >= 500) {
      if (status === 503) this.metrics.gemini503s++;
      else this.metrics.geminiErrors++;
      const default503Sec = proj.consecutiveFailures >= 3 ? 30 : proj.consecutiveFailures === 2 ? 20 : 10;
      const durSec = retryAfterSeconds ? Math.max(5, Number(retryAfterSeconds)) : status === 503 ? default503Sec : 20;
      proj.cooldownUntil = Math.max(proj.cooldownUntil, now + durSec * 1000);
      proj.health = "DEGRADED";
      return { ok: false, errorType: status === 503 ? "SERVICE_UNAVAILABLE" : "SERVER_ERROR", retryAfterSeconds: durSec };
    }

    this.metrics.geminiErrors++;
    return { ok: false, errorType: "CLIENT_ERROR" };
  }

  _isOpenRouterBudgetExhausted(acct) {
    const dailyCap = this.config.openRouterDailyBudgetUsd || MULTI_PROVIDER_DEFAULTS.openrouter.dailyBudgetUsd;
    const totalCap = this.config.openRouterTotalBudgetUsd || MULTI_PROVIDER_DEFAULTS.openrouter.totalBudgetUsd;
    return (acct.dailyCostUsd || 0) >= dailyCap || (acct.totalCostUsd || 0) >= totalCap;
  }

  isOpenRouterAvailable() {
    return false;
  }

  reserveOpenRouterCall() {
    return { allowed: false, reason: "openrouter_disabled_zero_cost" };
  }

  recordOpenRouterOutcome({
    accountId = "default_openrouter_account",
    status = 200,
    inputTokens = 0,
    outputTokens = 0,
    tokens = 0,
    actualCostUsd = null,
    modelUsed = null,
    fallbackReason = null,
    retryAfterSeconds = null,
    errorText = "",
  } = {}) {
    const now = this.now();
    const acct = this._ensureOpenRouterAccount(accountId);
    this.metrics.openRouterFallbacks++;
    acct.totalRequests = (acct.totalRequests || 0) + 1;
    acct.dailyRequests++;

    if (fallbackReason) {
      acct.lastFallbackReason = fallbackReason;
      if (!acct.fallbackReasonCounts || typeof acct.fallbackReasonCounts !== "object") {
        acct.fallbackReasonCounts = {};
      }
      acct.fallbackReasonCounts[fallbackReason] = (acct.fallbackReasonCounts[fallbackReason] || 0) + 1;
    }

    if (status >= 200 && status < 300) {
      this.metrics.openRouterSuccesses++;
      acct.successfulRequests = (acct.successfulRequests || 0) + 1;
      acct.dailySuccesses = (acct.dailySuccesses || 0) + 1;

      const inTok = Math.max(0, Number(inputTokens) || 0);
      const outTok = Math.max(0, Number(outputTokens) || 0);
      const totTok = Math.max(inTok + outTok, Number(tokens) || 0);
      const inRate = (this.config.openRouterInputCostPer1MUsd || MULTI_PROVIDER_DEFAULTS.openrouter.inputCostPer1MUsd) / 1_000_000;
      const outRate = (this.config.openRouterOutputCostPer1MUsd || MULTI_PROVIDER_DEFAULTS.openrouter.outputCostPer1MUsd) / 1_000_000;
      const computedCost =
        actualCostUsd !== null && actualCostUsd !== undefined && Number.isFinite(Number(actualCostUsd)) && Number(actualCostUsd) >= 0
          ? Number(actualCostUsd)
          : inTok * inRate + outTok * outRate;

      acct.dailyInputTokens = (acct.dailyInputTokens || 0) + inTok;
      acct.dailyOutputTokens = (acct.dailyOutputTokens || 0) + outTok;
      acct.totalInputTokens = (acct.totalInputTokens || 0) + inTok;
      acct.totalOutputTokens = (acct.totalOutputTokens || 0) + outTok;
      acct.totalTokens = (acct.totalTokens || 0) + totTok;
      acct.dailyCostUsd = Number(((acct.dailyCostUsd || 0) + computedCost).toFixed(6));
      acct.totalCostUsd = Number(((acct.totalCostUsd || 0) + computedCost).toFixed(6));
      acct.lastModelUsed = modelUsed || this.config.openRouterModel;

      acct.usageLogs = acct.usageLogs.filter((l) => l.timestamp > now - 60000);
      acct.usageLogs.push({ timestamp: now, tokens: totTok, costUsd: computedCost });
      acct.lastError = null;

      // Evaluate spending alerts (70%, 85%, 95%) & hard budget stop (100%)
      const dailyCap = this.config.openRouterDailyBudgetUsd || MULTI_PROVIDER_DEFAULTS.openrouter.dailyBudgetUsd;
      const totalCap = this.config.openRouterTotalBudgetUsd || MULTI_PROVIDER_DEFAULTS.openrouter.totalBudgetUsd;
      const spendRatio = Math.max(acct.dailyCostUsd / dailyCap, acct.totalCostUsd / totalCap);
      if (!Array.isArray(acct.alertsTriggered)) acct.alertsTriggered = [];
      for (const thresh of MULTI_PROVIDER_DEFAULTS.openrouter.alertThresholds) {
        const label = `${Math.round(thresh * 100)}%`;
        if (spendRatio >= thresh && !acct.alertsTriggered.includes(label)) {
          acct.alertsTriggered.push(label);
          console.warn(
            `[EngineB:OpenRouter] Spending alert (${label} threshold reached): daily=$${acct.dailyCostUsd.toFixed(4)}/$${dailyCap.toFixed(2)}, total=$${acct.totalCostUsd.toFixed(4)}/$${totalCap.toFixed(2)}`
          );
        }
      }
      if (this._isOpenRouterBudgetExhausted(acct)) {
        if (!acct.alertsTriggered.includes("100%_BUDGET_EXHAUSTED")) {
          acct.alertsTriggered.push("100%_BUDGET_EXHAUSTED");
          console.error(
            `[EngineB:OpenRouter] Spending budget EXHAUSTED — halting new fallback spending (daily=$${acct.dailyCostUsd.toFixed(4)}, total=$${acct.totalCostUsd.toFixed(4)}).`
          );
        }
        acct.health = "BUDGET_EXHAUSTED";
      } else {
        acct.health = "AVAILABLE";
      }
      return { ok: true, costUsd: computedCost, dailyCostUsd: acct.dailyCostUsd, totalCostUsd: acct.totalCostUsd };
    }

    this.metrics.openRouterFailures++;
    acct.failedRequests = (acct.failedRequests || 0) + 1;
    acct.dailyFailures = (acct.dailyFailures || 0) + 1;
    acct.lastError = `HTTP ${status}: ${String(errorText || "").slice(0, 160)}`;
    if (status === 429) {
      const durSec = retryAfterSeconds ? Math.max(10, Number(retryAfterSeconds)) : 60;
      acct.cooldownUntil = Math.max(acct.cooldownUntil, now + durSec * 1000);
      acct.health = "COOLDOWN";
    } else if (status === 402) {
      acct.dailyExhaustedUntil = now + 86400000;
      acct.health = "BUDGET_EXHAUSTED";
      if (!Array.isArray(acct.alertsTriggered)) acct.alertsTriggered = [];
      if (!acct.alertsTriggered.includes("HTTP_402_CREDITS_EXHAUSTED")) {
        acct.alertsTriggered.push("HTTP_402_CREDITS_EXHAUSTED");
      }
    } else if (status === 401 || status === 403) {
      acct.dailyExhaustedUntil = now + 3600000;
      acct.health = "AUTH_ERROR";
    } else {
      const durSec = retryAfterSeconds ? Math.max(10, Number(retryAfterSeconds)) : 30;
      acct.cooldownUntil = Math.max(acct.cooldownUntil, now + durSec * 1000);
      acct.health = "DEGRADED";
    }
    return { ok: false };
  }

  /**
   * Reserves Cloudflare Workers AI Neuron capacity on the single account scope.
   */
  reserveCloudflareCall({ serviceType = "stt", audioSeconds = 0, ttsChars = 0, isCacheHit = false } = {}) {
    const now = this.now();
    this._pruneReservations(now);
    const acct = this._ensureCloudflareAccount(this.config.cfAccountId);

    if (isCacheHit) {
      return {
        allowed: true,
        reservationId: null,
        accountId: acct.accountId,
        estimatedNeurons: 0,
      };
    }

    if (acct.cooldownUntil > now) {
      return {
        allowed: false,
        reason: "cloudflare_cooldown",
        retryAfterSeconds: Math.max(5, Math.ceil((acct.cooldownUntil - now) / 1000)),
      };
    }

    const estimatedNeurons =
      serviceType === "stt"
        ? (Math.max(1, Number(audioSeconds) || 5) / 60) * MULTI_PROVIDER_DEFAULTS.cloudflare.whisperNeuronsPerAudioMinute
        : (Math.max(1, Number(ttsChars) || 50) / 1000) * MULTI_PROVIDER_DEFAULTS.cloudflare.auraNeuronsPer1kChars;

    const reserved = this._getReservedCloudflareNeurons(acct.accountId);
    const limit = this.config.cfDailyNeuronLimit || MULTI_PROVIDER_DEFAULTS.cloudflare.dailyNeuronLimit;

    if (acct.totalNeurons + reserved + estimatedNeurons > limit) {
      acct.health = "EXHAUSTED";
      return {
        allowed: false,
        reason: "cloudflare_daily_neuron_limit_reached",
        retryAfterSeconds: 300,
      };
    }

    const reservationId = `cfres_${now}_${Math.random().toString(36).slice(2, 8)}`;
    this.reservations.set(reservationId, {
      id: reservationId,
      provider: "cloudflare",
      scopeId: acct.accountId,
      serviceType,
      estimatedNeurons,
      createdAt: now,
      expiresAt: now + MULTI_PROVIDER_DEFAULTS.reservationTtlMs,
    });

    return {
      allowed: true,
      reservationId,
      accountId: acct.accountId,
      estimatedNeurons,
    };
  }

  reconcileCloudflareCall({
    reservationId = null,
    accountId = null,
    serviceType = "stt",
    success = true,
    audioSeconds = 0,
    ttsChars = 0,
    cacheHit = false,
    errorText = "",
  } = {}) {
    const now = this.now();
    if (reservationId) {
      this.reservations.delete(reservationId);
    }

    const acct = this._ensureCloudflareAccount(accountId || this.config.cfAccountId);
    acct.lastUpdatedAt = now;

    if (serviceType === "stt") {
      this.metrics.cloudflareSttRequests++;
      acct.sttRequestCount++;
      if (success) {
        const secs = Math.max(0, Number(audioSeconds) || 0);
        const neurons = (secs / 60) * MULTI_PROVIDER_DEFAULTS.cloudflare.whisperNeuronsPerAudioMinute;
        acct.sttAudioSeconds += secs;
        acct.sttNeurons = Number((acct.sttNeurons + neurons).toFixed(4));
        acct.totalNeurons = Number((acct.sttNeurons + acct.ttsNeurons).toFixed(4));
        acct.consecutiveFailures = 0;
        acct.health = "HEALTHY";
        acct.lastError = null;
      } else {
        this.metrics.cloudflareSttFailures++;
        acct.consecutiveFailures++;
        acct.lastError = String(errorText || "Cloudflare STT failed").slice(0, 160);
        if (acct.consecutiveFailures >= 5) {
          acct.cooldownUntil = now + 15000;
          acct.health = "DEGRADED";
        }
      }
      return { ok: success, totalNeurons: acct.totalNeurons };
    }

    // TTS
    this.metrics.cloudflareTtsRequests++;
    acct.ttsRequestCount++;
    if (cacheHit) {
      this.metrics.cloudflareTtsCacheHits++;
      acct.ttsCacheHits++;
      return { ok: true, totalNeurons: acct.totalNeurons, cacheHit: true };
    }

    if (success) {
      const chars = Math.max(0, Number(ttsChars) || 0);
      const neurons = (chars / 1000) * MULTI_PROVIDER_DEFAULTS.cloudflare.auraNeuronsPer1kChars;
      acct.ttsCharCount += chars;
      acct.ttsNeurons = Number((acct.ttsNeurons + neurons).toFixed(4));
      acct.totalNeurons = Number((acct.sttNeurons + acct.ttsNeurons).toFixed(4));
      acct.consecutiveFailures = 0;
      acct.health = "HEALTHY";
      acct.lastError = null;
    } else {
      this.metrics.cloudflareTtsFailures++;
      acct.consecutiveFailures++;
      acct.lastError = String(errorText || "Cloudflare TTS failed").slice(0, 160);
      if (acct.consecutiveFailures >= 5) {
        acct.cooldownUntil = now + 15000;
        acct.health = "DEGRADED";
      }
    }
    return { ok: success, totalNeurons: acct.totalNeurons };
  }

  getSnapshotMetrics() {
    const now = this.now();
    this._pruneReservations(now);

    const geminiProjects = [];
    for (const [projId] of this.geminiProjects.entries()) {
      const proj = this._refreshGeminiProjectHealth(this._ensureGeminiProject(projId), now);
      const usage = this._getGeminiProjectUsage(projId);
      geminiProjects.push({
        projectId: projId,
        health:
          (proj.locationBlockedUntil || 0) > now
            ? "GEO_BLOCKED"
            : proj.dailyExhaustedUntil > now
            ? "EXHAUSTED"
            : proj.cooldownUntil > now
            ? "COOLDOWN"
            : proj.health,
        rpmUsed: usage.rpm,
        rpmLimit: this.config.geminiRpmLimit,
        tpmUsed: usage.tpm,
        tpmLimit: this.config.geminiTpmLimit,
        rpdUsed: usage.rpd,
        rpdLimit: this.config.geminiRpdLimit,
        tpdUsed: usage.tpd,
        cooldownRemainingSec: Math.max(
          0,
          Math.ceil((Math.max(proj.cooldownUntil, proj.dailyExhaustedUntil, proj.locationBlockedUntil || 0) - now) / 1000)
        ),
        lastError: proj.lastError,
      });
    }

    const cfAcct = this._ensureCloudflareAccount(this.config.cfAccountId);
    const cfLimit = this.config.cfDailyNeuronLimit || MULTI_PROVIDER_DEFAULTS.cloudflare.dailyNeuronLimit;
    const cfOperatingBudget =
      this.config.cfOperatingNeuronBudget ||
      Math.floor(cfLimit * MULTI_PROVIDER_DEFAULTS.cloudflare.safetyThresholdRatio);
    const cfRemaining = Math.max(0, Number((cfOperatingBudget - cfAcct.totalNeurons).toFixed(2)));

    const openRouterAccounts = Array.from(this.openRouterAccounts.values()).map((a) => ({
      accountId: a.accountId,
      enabled: false,
      configured: false,
      activeRuntimeRemoved: true,
      credentialCount: 0,
      model: null,
      actualModelUsed: null,
      health: "DISABLED",
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      dailyRequests: 0,
      dailyCostUsd: 0,
      totalCostUsd: 0,
    }));

    return {
      configured: this.isMultiProviderConfigured(),
      zeroCostMode: true,
      models: {
        geminiPrimary: this.config.geminiModel,
        geminiThinkingLevel: this.config.geminiThinkingLevel || null,
        cloudflareStt: this.config.cfSttModel,
        cloudflareTts: this.config.cfTtsModel,
        cloudflareTtsVoice: this.config.cfTtsVoice,
        openRouterFallback: null,
        openRouterEnabled: false,
      },
      geminiQuotaBasis: this.config.geminiQuotaBasis || MULTI_PROVIDER_DEFAULTS.gemini.quotaBasis,
      geminiCredentials: Array.from(this.geminiCredentials.values()).map((c) => ({
        slotName: c.slotName,
        projectId: c.projectId,
        configured: c.configured,
        status: c.status,
      })),
      geminiProjects,
      cloudflareUsage: {
        accountId: cfAcct.accountId,
        dayKey: cfAcct.dayKey,
        bindingConfigured: this.config.cfBindingConfigured,
        tokenCount: this.config.cfTokenCount,
        sttAudioMinutes: Number((cfAcct.sttAudioSeconds / 60).toFixed(2)),
        sttAudioSeconds: cfAcct.sttAudioSeconds,
        sttRequestCount: cfAcct.sttRequestCount,
        ttsCharCount: cfAcct.ttsCharCount,
        ttsRequestCount: cfAcct.ttsRequestCount,
        ttsCacheHits: cfAcct.ttsCacheHits,
        sttNeuronsUsed: cfAcct.sttNeurons,
        ttsNeuronsUsed: cfAcct.ttsNeurons,
        totalNeuronsUsed: cfAcct.totalNeurons,
        dailyNeuronLimit: cfLimit,
        operatingNeuronBudget: cfOperatingBudget,
        remainingNeurons: cfRemaining,
        health: cfAcct.cooldownUntil > now ? "COOLDOWN" : cfAcct.health,
      },
      openRouterFallback: openRouterAccounts,
      activeReservations: this.reservations.size,
      geminiRouteGeoBlocked: (this.geminiRouteGeoBlockedUntil || 0) > now,
      geminiRouteGeoBlockedRemainingSec: Math.max(0, Math.ceil(((this.geminiRouteGeoBlockedUntil || 0) - now) / 1000)),
      totals: { ...this.metrics },
    };
  }

  exportState() {
    return {
      config: { ...this.config },
      geminiRouteGeoBlockedUntil: this.geminiRouteGeoBlockedUntil || 0,
      geminiCredentials: Array.from(this.geminiCredentials.entries()),
      geminiProjects: Array.from(this.geminiProjects.entries()),
      cloudflareAccounts: Array.from(this.cloudflareAccounts.entries()),
      openRouterAccounts: Array.from(this.openRouterAccounts.entries()),
      reservations: Array.from(this.reservations.entries()),
      metrics: { ...this.metrics },
    };
  }

  importState(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return;
    if (snapshot.config) this.config = { ...this.config, ...snapshot.config };
    if (snapshot.geminiRouteGeoBlockedUntil !== undefined) {
      this.geminiRouteGeoBlockedUntil = Number(snapshot.geminiRouteGeoBlockedUntil) || 0;
    }
    if (Array.isArray(snapshot.geminiCredentials)) this.geminiCredentials = new Map(snapshot.geminiCredentials);
    if (Array.isArray(snapshot.geminiProjects)) this.geminiProjects = new Map(snapshot.geminiProjects);
    if (Array.isArray(snapshot.cloudflareAccounts)) this.cloudflareAccounts = new Map(snapshot.cloudflareAccounts);
    if (Array.isArray(snapshot.openRouterAccounts)) this.openRouterAccounts = new Map(snapshot.openRouterAccounts);
    if (Array.isArray(snapshot.reservations)) this.reservations = new Map(snapshot.reservations);
    if (snapshot.metrics) this.metrics = { ...this.metrics, ...snapshot.metrics };
  }
}
