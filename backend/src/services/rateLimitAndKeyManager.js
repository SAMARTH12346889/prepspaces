/**
 * PrepSpaces Centralized API Key Management, Cooldown & Interview Queue System
 *
 * Production Guarantees:
 * - 4 Simultaneous Active Interview Slots (Slots 1-4) with dedicated Keys 1-4
 * - Key 5 strictly reserved as Emergency Backup / Fallback
 * - FIFO Waiting Queue (Max 5 queued candidates, Total concurrent capacity = 9)
 * - Atomic slot & queue allocation backed by Cloudflare Durable Object (cross-instance)
 *   with in-memory state-machine support for tests
 * - Independent Rate Limit Scopes: Per-Key vs Project vs Organization/Provider-Wide
 *   (Never assumes rotating Groq keys bypasses shared org/project quota limits)
 * - Independent Cooldown Timers: minute (RPM), hour (RPH), day (RPD/TPD),
 *   tokenMinute (TPM), tokenDay (TPD), audioHour (Whisper/hr), audioDay (Whisper/day)
 * - Service Separation: LLM (chat) and Whisper (audio) limits tracked independently
 * - Abandoned / Disconnected Session Cleanup via Heartbeat + Lease TTL without
 *   prematurely evicting active candidates
 * - Candidate Reassurance Notification BEFORE attempting any API fallback
 */

import {
  MultiProviderRegistry,
  buildMultiProviderEnvMeta,
} from "./multiProviderRegistry.js";

export const ENGINE_TYPES = {
  GROQ_LEGACY: "groq_legacy",
  MULTI_PROVIDER: "multi_provider",
};

export const MAX_ACTIVE_INTERVIEWS = 4; // Pool A (Groq legacy) ceiling
export const MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS = 6; // Pool B (Gemini + Cloudflare) ceiling
export const MAX_TOTAL_ACTIVE_INTERVIEWS = MAX_ACTIVE_INTERVIEWS + MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS; // 10
export const MAX_QUEUE_CAPACITY = 100; // Configurable default (removed hardcoded 5-waiting-candidate cap)

export const MULTI_PROVIDER_SLOT_IDS = [
  "mp_slot_1",
  "mp_slot_2",
  "mp_slot_3",
  "mp_slot_4",
  "mp_slot_5",
  "mp_slot_6",
];

export const CANDIDATE_COOLDOWN_NOTIFICATION =
  "AI service is temporarily busy. We are checking service availability and backup options. Your interview progress is safely saved and will be preserved.";

export const KEY_ROLES = [
  { index: 1, slotId: "slot_1", role: "SLOT_1", label: "Candidate 1 (Slot 1)", isBackup: false },
  { index: 2, slotId: "slot_2", role: "SLOT_2", label: "Candidate 2 (Slot 2)", isBackup: false },
  { index: 3, slotId: "slot_3", role: "SLOT_3", label: "Candidate 3 (Slot 3)", isBackup: false },
  { index: 4, slotId: "slot_4", role: "SLOT_4", label: "Candidate 4 (Slot 4)", isBackup: false },
  { index: 5, slotId: "slot_backup", role: "RESERVED_BACKUP", label: "Reserved Backup / Fallback", isBackup: true },
];

export const DEFAULT_PROVIDER_LIMITS = {
  llm: {
    rpm: 30,
    rph: 1000,
    rpd: 14400,
    tpm: 6000,
    tpd: 500000,
  },
  whisper: {
    rpm: 20,
    rph: 600,
    rpd: 7200,
    audioSecondsPerHour: 7200, // 2 hours of audio per hour
    audioSecondsPerDay: 28800, // 8 hours of audio per day
  },
  safetyThresholdRatio: 0.85,
};

export const REQUEST_PRIORITIES = {
  live_evaluation: 1,
  answer_save: 2,
  report_synthesis: 3,
  studio_improvement: 4,
};

export const MODEL_PROVIDER_LIMITS = {
  "openai/gpt-oss-20b": {
    rpm: 10,
    rph: 100,
    rpd: 100,
    tpm: 8000,
    tpd: 200000,
  },
  "openai/gpt-oss-120b": {
    rpm: 10,
    rph: 100,
    rpd: 100,
    tpm: 8000,
    tpd: 200000,
  },
  "llama-3.3-70b-versatile": {
    rpm: 30,
    rph: 1000,
    rpd: 1000,
    tpm: 12000,
    tpd: 100000,
  },
  "llama-3.1-8b-instant": {
    rpm: 30,
    rph: 1000,
    rpd: 14400,
    tpm: 6000,
    tpd: 500000,
  },
  "whisper-large-v3-turbo": {
    rpm: 20,
    rph: 600,
    rpd: 2000,
    audioSecondsPerHour: 7200,
    audioSecondsPerDay: 28800,
  },
  "canopylabs/orpheus-v1-english": {
    rpm: 10,
    rph: 100,
    rpd: 100,
    tpm: 1200,
    tpd: 3600,
  },
};

export const DEFAULT_APPLICATION_GUARDRAILS = {
  hourlyRequestsLimit: 600,
  hourlyTokensLimit: 180000,
  liveReserveHeadroomRatio: 0.25, // Keep 25% capacity headroom reserved for live interviews
  studioMaxRequestsPerHourPerInterview: 20,
  reservationTtlMs: 45000,
  reportLockTtlMs: 30000,
};

export const DEFAULT_LEASE_CONFIG = {
  activeHeartbeatTimeoutMs: 60000, // 60s without heartbeat/activity => abandoned
  maxActiveSlotDurationMs: 660000, // 11m lease supports up to 8m Expert interviews + report buffer
  queueHeartbeatTimeoutMs: 25000, // 25s without queue-status poll => left queue
};

/**
 * Parses Groq reset header strings like "2m30s", "12s", "500ms", or numeric seconds -> milliseconds
 */
export function parseResetDurationMs(rawValue) {
  if (rawValue === null || rawValue === undefined || rawValue === "") return null;
  if (typeof rawValue === "number" && !Number.isNaN(rawValue)) {
    return Math.max(1000, rawValue * 1000);
  }
  const str = String(rawValue).trim().toLowerCase();
  if (/^\d+(\.\d+)?$/.test(str)) {
    return Math.max(1000, Math.ceil(parseFloat(str) * 1000));
  }
  let totalMs = 0;
  const hMatch = str.match(/(\d+(?:\.\d+)?)h/);
  const mMatch = str.match(/(\d+(?:\.\d+)?)m(?!s)/);
  const sMatch = str.match(/(\d+(?:\.\d+)?)s/);
  const msMatch = str.match(/(\d+(?:\.\d+)?)ms/);
  if (hMatch) totalMs += parseFloat(hMatch[1]) * 3600000;
  if (mMatch) totalMs += parseFloat(mMatch[1]) * 60000;
  if (sMatch) totalMs += parseFloat(sMatch[1]) * 1000;
  if (msMatch) totalMs += parseFloat(msMatch[1]);
  return totalMs > 0 ? Math.ceil(totalMs) : null;
}

function createEmptyCooldowns() {
  return {
    minuteUntil: 0,
    hourUntil: 0,
    dayUntil: 0,
    tokenMinuteUntil: 0,
    tokenDayUntil: 0,
    audioHourUntil: 0,
    audioDayUntil: 0,
    ttsMinuteUntil: 0,
    ttsDayUntil: 0,
  };
}

function createInitialKeyState(i) {
  return {
    index: i,
    role: KEY_ROLES[i - 1].role,
    isBackup: KEY_ROLES[i - 1].isBackup,
    configured: true,
    organizationId: "default_groq_org",
    projectId: "default_groq_project",
    status: "AVAILABLE", // AVAILABLE, IN_USE, APPROACHING_LIMIT, COOLDOWN, DISABLED, ERROR
    lastStatusReason: "Initial state",
    cooldowns: createEmptyCooldowns(),
    providerLimits: {
      remainingRequests: null,
      limitRequests: null,
      remainingTokens: null,
      limitTokens: null,
      resetRequestsMs: null,
      resetTokensMs: null,
    },
    usageLogs: [], // { timestamp, service: 'llm'|'whisper', tokens, audioSeconds, success }
  };
}

export class CentralizedRateLimitAndQueueManager {
  constructor(options = {}) {
    this.nowFn = typeof options.nowFn === "function" ? options.nowFn : () => Date.now();
    this.leaseConfig = {
      ...DEFAULT_LEASE_CONFIG,
      ...(options.leaseConfig || {}),
    };

    this.maxQueueCapacity = Math.max(5, Number(options.maxQueueCapacity || MAX_QUEUE_CAPACITY) || MAX_QUEUE_CAPACITY);
    this.maxQueuedPerCandidate = Math.max(1, Number(options.maxQueuedPerCandidate || 3) || 3);

    // Pool A: Four Groq Legacy Slots (unchanged behavior)
    this.activeSlots = new Map([
      ["slot_1", null],
      ["slot_2", null],
      ["slot_3", null],
      ["slot_4", null],
    ]);

    // Pool B: Six Multi-Provider Slots (Gemini + Cloudflare + optional OpenRouter fallback)
    this.multiProviderSlots = new Map(MULTI_PROVIDER_SLOT_IDS.map((id) => [id, null]));
    this.multiProviderRegistry = new MultiProviderRegistry({ nowFn: this.nowFn });

    this.waitingQueue = []; // Global FIFO array of { ticketId, sessionId, candidateId, user, courseId, moduleId, enqueuedAt, lastActivityAt, status, assignedEngine, assignedSlot, sessionLease, requiredEngine }
    this.admittedCandidates = new Map(); // sessionId -> { slotId, keyIndex, engine, ticketId, sessionLease, admittedAt }

    // Per-key tracking (indices 1..5)
    this.keyStates = new Map();
    for (let i = 1; i <= 5; i++) {
      this.keyStates.set(i, createInitialKeyState(i));
    }

    // Separate Organization-wide and Project-wide cooldown maps (never bypassed by key rotation)
    this.organizationCooldowns = new Map(); // orgId -> { cooldowns, reason, updatedAt }
    this.projectCooldowns = new Map(); // projectId -> { cooldowns, reason, updatedAt }

    // Cross-worker token & request pre-reservations, model limits, and separate report/studio queues
    this.pendingReservations = new Map(); // reservationId -> { id, keyIndex, organizationId, serviceType, model, estimatedTokens, priority, operationType, createdAt, expiresAt }
    this.modelLimits = new Map(); // `${orgId}:${model}` -> { rpm, tpm, rpd, tpd, updatedAt }
    this.applicationGuardrails = {
      ...DEFAULT_APPLICATION_GUARDRAILS,
      ...(options.applicationGuardrails || {}),
    };
    this.applicationUsageLogs = []; // { timestamp, operationType, priority, tokens, success }
    this.reportLocks = new Map(); // interviewId -> { interviewId, lockOwner, acquiredAt, expiresAt }
    this.reportJobs = new Map(); // interviewId -> { interviewId, status, retryCount, nextRetryAt, lastError, updatedAt }
    this.studioUsageByInterview = new Map(); // interviewId -> number[] timestamps
    this.atomicRateBuckets = new Map(); // bucketKey -> { count, expiresAt }
    this.activeClientInstances = new Map(); // sessionId -> { clientInstanceId, lastSeenAt, mode }
    this.integrityRecords = new Map(); // sessionId -> { violations: [], counters: {}, violationsCount: 0, consent: null, updatedAt }

    this.metrics = {
      totalInterviewRequests: 0,
      admittedInterviews: 0,
      queuedInterviews: 0,
      rejectedQueueFull: 0,
      completedInterviews: 0,
      reapedAbandonedSlots: 0,
      reapedAbandonedQueueEntries: 0,
      fallbackEvents: 0,
      fallbackNoticesIssued: 0,
      skippedOrgWideRotations: 0,
      rateLimitHits: 0,
      orgWideRateLimitHits: 0,
      projectWideRateLimitHits: 0,
      perKeyRateLimitHits: 0,
      quotaReservationsGranted: 0,
      quotaReservationsDenied: 0,
      hourlyGuardrailHits: 0,
      reportGenerationLocksGranted: 0,
      reportGenerationLocksRejected: 0,
    };

    // Async mutex lock for atomic single-isolate execution
    this.isLocked = false;
    this.lockQueue = [];
  }

  /**
   * Atomic single-active-client lease per interview session (prevents concurrent tabs/devices
   * from racing past KV eventual consistency). Executed inside single-threaded DO isolate or mutex.
   */
  async claimClientInstance({ sessionId, clientInstanceId, mode = null, staleMs = 45000 }) {
    if (!sessionId || !clientInstanceId) {
      return { allowed: true, conflict: false, skipped: true };
    }
    await this.acquireLock();
    try {
      const now = this.now();
      const safeStaleMs = Math.max(5000, Number(staleMs) || 45000);

      // Prune stale leases opportunistically so DO memory stays bounded
      if (this.activeClientInstances.size > 500) {
        for (const [sid, entry] of this.activeClientInstances.entries()) {
          if (!entry || now - (Number(entry.lastSeenAt) || 0) > safeStaleMs * 2) {
            this.activeClientInstances.delete(sid);
          }
        }
      }

      const existing = this.activeClientInstances.get(sessionId);
      const isStale = !existing || !existing.lastSeenAt || now - Number(existing.lastSeenAt) > safeStaleMs;

      if (!existing || existing.clientInstanceId === clientInstanceId || isStale) {
        const reclaimed = Boolean(existing && existing.clientInstanceId !== clientInstanceId && isStale);
        const nextMode = mode === "text" || mode === "voice" ? mode : existing?.mode || null;
        this.activeClientInstances.set(sessionId, {
          clientInstanceId,
          lastSeenAt: now,
          mode: nextMode,
        });
        return {
          allowed: true,
          conflict: false,
          reclaimed,
          lastSeenAt: now,
          mode: nextMode,
        };
      }

      return {
        allowed: false,
        conflict: true,
        status: 409,
        code: "SESSION_CONFLICT",
        activeMode: existing.mode || null,
        message: "This interview session is currently active in another browser tab or device. Please close the other window to continue here.",
      };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Atomically releases the active client lease for a session.
   * Only releases when clientInstanceId matches (or forceRelease when session ends).
   */
  async releaseClientInstance({ sessionId, clientInstanceId = null, force = false }) {
    if (!sessionId) return { released: false };
    await this.acquireLock();
    try {
      const existing = this.activeClientInstances.get(sessionId);
      if (!existing) return { released: false };
      if (!force && clientInstanceId && existing.clientInstanceId !== clientInstanceId) {
        return { released: false, conflict: true };
      }
      this.activeClientInstances.delete(sessionId);
      return { released: true };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Strongly consistent, burst-safe integrity event recording inside DO
   * (eliminates Cloudflare KV's 1-write/sec-per-key limit when media drops or tabs switch rapidly).
   */
  async recordIntegrityEventAtomic({
    sessionId,
    event,
    clientEventId = null,
    incidentId = null,
    dedupeWindowMs = 3000,
    maxEvents = 100,
  }) {
    if (!sessionId || !event) return { ok: false };
    await this.acquireLock();
    try {
      const now = Number(event.timestamp) || this.now();
      let rec = this.integrityRecords.get(sessionId);
      if (!rec) {
        rec = { violations: [], counters: {}, violationsCount: 0, consent: null, proctoringPolicy: null, updatedAt: now };
        this.integrityRecords.set(sessionId, rec);
      }

      const isDuplicate = rec.violations.some((existing) => {
        if (clientEventId && existing?.clientEventId === clientEventId) return true;
        if (incidentId && existing?.incidentId === incidentId && existing?.type === event.type) return true;
        if (
          !incidentId &&
          dedupeWindowMs > 0 &&
          existing?.type === event.type &&
          now - (Number(existing?.timestamp) || 0) < dedupeWindowMs
        ) {
          return true;
        }
        return false;
      });

      if (isDuplicate) {
        return {
          ok: true,
          deduplicated: true,
          event: null,
          violationsCount: rec.violationsCount,
          violations: rec.violations,
          counters: rec.counters,
          consent: rec.consent,
          proctoringPolicy: rec.proctoringPolicy || null,
        };
      }

      rec.violations.push(event);
      if (rec.violations.length > maxEvents) {
        rec.violations = rec.violations.slice(-maxEvents);
      }
      rec.counters[event.type] = (Number(rec.counters[event.type]) || 0) + 1;
      rec.violationsCount = (Number(rec.violationsCount) || 0) + 1;
      rec.updatedAt = now;

      return {
        ok: true,
        deduplicated: false,
        event,
        violationsCount: rec.violationsCount,
        violations: rec.violations,
        counters: rec.counters,
        consent: rec.consent,
        proctoringPolicy: rec.proctoringPolicy || null,
      };
    } finally {
      this.releaseLock();
    }
  }

  async recordIntegrityConsentAtomic({ sessionId, consent }) {
    if (!sessionId) return { ok: false };
    await this.acquireLock();
    try {
      const now = this.now();
      let rec = this.integrityRecords.get(sessionId);
      if (!rec) {
        rec = { violations: [], counters: {}, violationsCount: 0, consent: null, proctoringPolicy: null, updatedAt: now };
        this.integrityRecords.set(sessionId, rec);
      }
      rec.consent = consent;
      rec.updatedAt = now;
      return { ok: true, consent: rec.consent };
    } finally {
      this.releaseLock();
    }
  }

  async setProctoringPolicyAtomic({ sessionId, policy }) {
    if (!sessionId || !policy) return { ok: false };
    await this.acquireLock();
    try {
      const now = this.now();
      let rec = this.integrityRecords.get(sessionId);
      if (!rec) {
        rec = { violations: [], counters: {}, violationsCount: 0, consent: null, proctoringPolicy: null, updatedAt: now };
        this.integrityRecords.set(sessionId, rec);
      }
      rec.proctoringPolicy = policy;
      rec.updatedAt = now;
      return { ok: true, proctoringPolicy: rec.proctoringPolicy };
    } finally {
      this.releaseLock();
    }
  }

  async updateIntegrityEventReviewAtomic({ sessionId, eventId, reviewStatus, reviewNote = null, reviewedBy = "admin" }) {
    if (!sessionId || !eventId || !reviewStatus) return { ok: false, notFound: true };
    await this.acquireLock();
    try {
      const rec = this.integrityRecords.get(sessionId);
      if (!rec || !Array.isArray(rec.violations)) {
        return { ok: false, notFound: true };
      }
      const target = rec.violations.find((evt) => evt?.id === eventId);
      if (!target) {
        return { ok: false, notFound: true };
      }
      target.reviewStatus = reviewStatus;
      target.reviewNote = typeof reviewNote === "string" ? reviewNote.trim().slice(0, 300) : null;
      target.reviewedAt = new Date(this.now()).toISOString();
      target.reviewedBy = typeof reviewedBy === "string" ? reviewedBy.slice(0, 64) : "admin";
      rec.updatedAt = this.now();
      return {
        ok: true,
        event: target,
        violations: rec.violations,
        counters: rec.counters,
        consent: rec.consent,
        proctoringPolicy: rec.proctoringPolicy || null,
      };
    } finally {
      this.releaseLock();
    }
  }

  async purgeIntegrityEvidenceAtomic({ sessionId }) {
    if (!sessionId) return { ok: false };
    await this.acquireLock();
    try {
      const existed = this.integrityRecords.has(sessionId);
      if (existed) {
        const prev = this.integrityRecords.get(sessionId);
        this.integrityRecords.set(sessionId, {
          violations: [],
          counters: {},
          violationsCount: 0,
          consent: prev?.consent || null,
          proctoringPolicy: prev?.proctoringPolicy || null,
          purgedAt: new Date(this.now()).toISOString(),
          updatedAt: this.now(),
        });
      }
      return { ok: true, purged: existed };
    } finally {
      this.releaseLock();
    }
  }

  getIntegrityStateAtomic(sessionId) {
    if (!sessionId) return null;
    const rec = this.integrityRecords.get(sessionId);
    if (!rec) return null;
    return {
      violations: rec.violations,
      counters: rec.counters,
      violationsCount: rec.violationsCount,
      consent: rec.consent,
      proctoringPolicy: rec.proctoringPolicy || null,
      purgedAt: rec.purgedAt || null,
      updatedAt: rec.updatedAt,
    };
  }

  /**
   * Atomic sliding-window bucket incrementer (executed inside single-threaded DO isolate or mutex)
   */
  async checkAtomicBucket({ namespace, key, maxRequests, windowSeconds, increment = true }) {
    await this.acquireLock();
    try {
      const now = this.now();
      const windowMs = Math.max(1000, Number(windowSeconds || 60) * 1000);
      const bucket = Math.floor(now / windowMs);
      const fullKey = `${namespace}:${key}:${bucket}`;

      // Opportunistically prune expired buckets
      if (this.atomicRateBuckets.size > 1500) {
        for (const [k, v] of this.atomicRateBuckets.entries()) {
          if (!v || v.expiresAt <= now) this.atomicRateBuckets.delete(k);
        }
      }

      const existing = this.atomicRateBuckets.get(fullKey);
      const current = existing && existing.expiresAt > now ? existing.count : 0;
      if (current >= maxRequests) {
        const resetMs = (bucket + 1) * windowMs - now;
        return {
          allowed: false,
          count: current,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil(resetMs / 1000)),
        };
      }

      const nextCount = increment ? current + 1 : current;
      if (increment) {
        this.atomicRateBuckets.set(fullKey, {
          count: nextCount,
          expiresAt: (bucket + 1) * windowMs + 5000,
        });
      }
      return {
        allowed: true,
        count: nextCount,
        remaining: Math.max(0, maxRequests - nextCount),
        retryAfterSeconds: 0,
      };
    } finally {
      this.releaseLock();
    }
  }

  now() {
    return this.nowFn();
  }

  async acquireLock() {
    if (!this.isLocked) {
      this.isLocked = true;
      return;
    }
    return new Promise((resolve) => {
      this.lockQueue.push(resolve);
    });
  }

  releaseLock() {
    if (this.lockQueue.length > 0) {
      const next = this.lockQueue.shift();
      next();
    } else {
      this.isLocked = false;
    }
  }

  /**
   * Serializes coordinator state for Cloudflare Durable Object storage persistence
   */
  exportState() {
    return {
      maxQueueCapacity: this.maxQueueCapacity,
      activeSlots: Array.from(this.activeSlots.entries()),
      multiProviderSlots: Array.from(this.multiProviderSlots.entries()),
      multiProviderState: this.multiProviderRegistry.exportState(),
      waitingQueue: this.waitingQueue,
      admittedCandidates: Array.from(this.admittedCandidates.entries()),
      keyStates: Array.from(this.keyStates.entries()),
      organizationCooldowns: Array.from(this.organizationCooldowns.entries()),
      projectCooldowns: Array.from(this.projectCooldowns.entries()),
      pendingReservations: Array.from(this.pendingReservations.entries()),
      modelLimits: Array.from(this.modelLimits.entries()),
      applicationUsageLogs: this.applicationUsageLogs.slice(-500),
      reportLocks: Array.from(this.reportLocks.entries()),
      reportJobs: Array.from(this.reportJobs.entries()),
      studioUsageByInterview: Array.from(this.studioUsageByInterview.entries()),
      atomicRateBuckets: Array.from(this.atomicRateBuckets.entries()).filter(([, v]) => v && v.expiresAt > this.now()).slice(-2000),
      activeClientInstances: Array.from(this.activeClientInstances.entries())
        .filter(([, v]) => v && this.now() - (Number(v.lastSeenAt) || 0) <= 120000)
        .slice(-1000),
      integrityRecords: Array.from(this.integrityRecords.entries()).slice(-500),
      metrics: { ...this.metrics },
    };
  }

  /**
   * Restores coordinator state from Durable Object storage snapshot
   */
  importState(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return;
    if (snapshot.maxQueueCapacity) {
      this.maxQueueCapacity = Math.max(5, Number(snapshot.maxQueueCapacity) || MAX_QUEUE_CAPACITY);
    }
    if (Array.isArray(snapshot.activeSlots)) {
      this.activeSlots = new Map(snapshot.activeSlots);
    }
    if (Array.isArray(snapshot.multiProviderSlots)) {
      this.multiProviderSlots = new Map(snapshot.multiProviderSlots);
      for (const id of MULTI_PROVIDER_SLOT_IDS) {
        if (!this.multiProviderSlots.has(id)) this.multiProviderSlots.set(id, null);
      }
    }
    if (snapshot.multiProviderState) {
      this.multiProviderRegistry.importState(snapshot.multiProviderState);
    }
    if (Array.isArray(snapshot.waitingQueue)) {
      this.waitingQueue = snapshot.waitingQueue;
    }
    if (Array.isArray(snapshot.admittedCandidates)) {
      this.admittedCandidates = new Map(snapshot.admittedCandidates);
    }
    if (Array.isArray(snapshot.keyStates)) {
      this.keyStates = new Map(snapshot.keyStates);
    }
    if (Array.isArray(snapshot.organizationCooldowns)) {
      this.organizationCooldowns = new Map(snapshot.organizationCooldowns);
    }
    if (Array.isArray(snapshot.projectCooldowns)) {
      this.projectCooldowns = new Map(snapshot.projectCooldowns);
    }
    if (Array.isArray(snapshot.pendingReservations)) {
      this.pendingReservations = new Map(snapshot.pendingReservations);
    }
    if (Array.isArray(snapshot.modelLimits)) {
      this.modelLimits = new Map(snapshot.modelLimits);
    }
    if (Array.isArray(snapshot.applicationUsageLogs)) {
      this.applicationUsageLogs = snapshot.applicationUsageLogs;
    }
    if (Array.isArray(snapshot.reportLocks)) {
      this.reportLocks = new Map(snapshot.reportLocks);
    }
    if (Array.isArray(snapshot.atomicRateBuckets)) {
      const now = this.now();
      this.atomicRateBuckets = new Map(
        snapshot.atomicRateBuckets.filter(([, v]) => v && v.expiresAt > now)
      );
    }
    if (Array.isArray(snapshot.activeClientInstances)) {
      const now = this.now();
      this.activeClientInstances = new Map(
        snapshot.activeClientInstances.filter(([, v]) => v && now - (Number(v.lastSeenAt) || 0) <= 120000)
      );
    }
    if (Array.isArray(snapshot.integrityRecords)) {
      this.integrityRecords = new Map(snapshot.integrityRecords.filter(([k, v]) => k && v));
    }
    if (Array.isArray(snapshot.reportJobs)) {
      this.reportJobs = new Map(snapshot.reportJobs);
    }
    if (Array.isArray(snapshot.studioUsageByInterview)) {
      this.studioUsageByInterview = new Map(snapshot.studioUsageByInterview);
    }
    if (snapshot.metrics) {
      this.metrics = { ...this.metrics, ...snapshot.metrics };
    }
  }

  /**
   * Synchronizes key configuration status & optional per-key org/project IDs from Worker env secrets
   */
  syncEnvironmentMetadata(env) {
    if (!env) return;
    if (env.MAX_QUEUE_CAPACITY !== undefined && env.MAX_QUEUE_CAPACITY !== null && String(env.MAX_QUEUE_CAPACITY).trim() !== "") {
      const parsedCap = Number(env.MAX_QUEUE_CAPACITY);
      if (Number.isFinite(parsedCap) && parsedCap >= 5) {
        this.maxQueueCapacity = Math.floor(parsedCap);
      }
    }
    this.multiProviderRegistry.syncFromEnv(env);
    for (let i = 1; i <= 5; i++) {
      const state = this.keyStates.get(i);
      if (!state) continue;
      const secretVal = env[`GROQ_API_KEY_${i}`];
      if (secretVal !== undefined) {
        const isConfigured = typeof secretVal === "string" && secretVal.trim().length > 0;
        state.configured = isConfigured;
        if (!isConfigured) {
          state.status = "DISABLED";
          state.lastStatusReason = `Secret GROQ_API_KEY_${i} not configured`;
        } else if (state.status === "DISABLED") {
          state.status = "AVAILABLE";
          state.lastStatusReason = "Secret configured";
        }
      }
      if (env[`GROQ_ORG_ID_${i}`]) {
        state.organizationId = String(env[`GROQ_ORG_ID_${i}`]).trim();
      } else if (env.GROQ_ORG_ID) {
        state.organizationId = String(env.GROQ_ORG_ID).trim();
      }
      if (env[`GROQ_PROJECT_ID_${i}`]) {
        state.projectId = String(env[`GROQ_PROJECT_ID_${i}`]).trim();
      } else if (env.GROQ_PROJECT_ID) {
        state.projectId = String(env.GROQ_PROJECT_ID).trim();
      }
    }
  }

  pruneUsageLogs(keyIndex) {
    const state = this.keyStates.get(keyIndex);
    if (!state) return;
    const dayAgo = this.now() - 86400000;
    state.usageLogs = state.usageLogs.filter((log) => log.timestamp > dayAgo);
  }

  calculateRollingUsage(keyIndex) {
    this.pruneUsageLogs(keyIndex);
    const state = this.keyStates.get(keyIndex);
    if (!state) {
      return { rpm: 0, rph: 0, rpd: 0, tpm: 0, tpd: 0, audioHour: 0, audioDay: 0, llmRpm: 0, whisperRpm: 0 };
    }

    const now = this.now();
    const minuteAgo = now - 60000;
    const hourAgo = now - 3600000;
    const dayAgo = now - 86400000;

    let rpm = 0, rph = 0, rpd = 0;
    let tpm = 0, tpd = 0;
    let audioHour = 0, audioDay = 0;
    let llmRpm = 0, whisperRpm = 0;

    for (const log of state.usageLogs) {
      if (log.timestamp > dayAgo) {
        audioDay += log.audioSeconds || 0;
        const isBillable = log.success !== false;
        const isLlm = !log.service || log.service === "llm";
        if (isBillable && isLlm) {
          rpd++;
          tpd += log.tokens || 0;
        }

        if (log.timestamp > hourAgo) {
          if (isBillable && isLlm) rph++;
          audioHour += log.audioSeconds || 0;

          if (log.timestamp > minuteAgo) {
            if (isBillable) {
              rpm++;
              tpm += log.tokens || 0;
            }
            if (log.service === "whisper") whisperRpm++;
            else if (isBillable) llmRpm++;
          }
        }
      }
    }

    return { rpm, rph, rpd, tpm, tpd, audioHour, audioDay, llmRpm, whisperRpm };
  }

  /**
   * Clears expired timers from a cooldown object without clearing still-active timers
   */
  _clearExpiredCooldowns(cds, now) {
    if (!cds) return;
    if (cds.minuteUntil <= now) cds.minuteUntil = 0;
    if (cds.hourUntil <= now) cds.hourUntil = 0;
    if (cds.dayUntil <= now) cds.dayUntil = 0;
    if (cds.tokenMinuteUntil <= now) cds.tokenMinuteUntil = 0;
    if (cds.tokenDayUntil <= now) cds.tokenDayUntil = 0;
    if (cds.audioHourUntil <= now) cds.audioHourUntil = 0;
    if (cds.audioDayUntil <= now) cds.audioDayUntil = 0;
    if ((cds.ttsMinuteUntil || 0) <= now) cds.ttsMinuteUntil = 0;
    if ((cds.ttsDayUntil || 0) <= now) cds.ttsDayUntil = 0;
  }

  _collectActiveCooldownReasons(cds, now, serviceType = "all") {
    if (!cds) return [];
    const reasons = [];
    if (serviceType === "tts") {
      if ((cds.ttsMinuteUntil || 0) > now) {
        reasons.push(`TTS RPM (${Math.ceil((cds.ttsMinuteUntil - now) / 1000)}s)`);
      }
      if ((cds.ttsDayUntil || 0) > now) {
        reasons.push(`TTS RPD (${Math.ceil((cds.ttsDayUntil - now) / 1000)}s)`);
      }
      return reasons;
    }
    if (cds.minuteUntil > now) {
      reasons.push(`minute RPM (${Math.ceil((cds.minuteUntil - now) / 1000)}s)`);
    }
    if (cds.hourUntil > now) {
      reasons.push(`hourly RPH (${Math.ceil((cds.hourUntil - now) / 1000)}s)`);
    }
    if (cds.dayUntil > now) {
      reasons.push(`daily RPD (${Math.ceil((cds.dayUntil - now) / 1000)}s)`);
    }
    if (serviceType === "all" || serviceType === "llm") {
      if (cds.tokenMinuteUntil > now) {
        reasons.push(`token TPM (${Math.ceil((cds.tokenMinuteUntil - now) / 1000)}s)`);
      }
      if (cds.tokenDayUntil > now) {
        reasons.push(`token TPD (${Math.ceil((cds.tokenDayUntil - now) / 1000)}s)`);
      }
    }
    if (serviceType === "all" || serviceType === "whisper") {
      if (cds.audioHourUntil > now) {
        reasons.push(`audio hourly (${Math.ceil((cds.audioHourUntil - now) / 1000)}s)`);
      }
      if (cds.audioDayUntil > now) {
        reasons.push(`audio daily (${Math.ceil((cds.audioDayUntil - now) / 1000)}s)`);
      }
    }
    return reasons;
  }

  /**
   * Checks whether an organization or project scope has an active cooldown for the serviceType
   */
  getScopeCooldownStatus(keyIndex, serviceType = "all") {
    const state = this.keyStates.get(keyIndex);
    if (!state) return { blocked: false, scope: null, reasons: [], maxUntil: 0 };

    const now = this.now();
    const orgEntry = this.organizationCooldowns.get(state.organizationId);
    if (orgEntry) {
      this._clearExpiredCooldowns(orgEntry.cooldowns, now);
      const orgReasons = this._collectActiveCooldownReasons(orgEntry.cooldowns, now, serviceType);
      if (orgReasons.length > 0) {
        const maxUntil = this._maxActiveUntil(orgEntry.cooldowns, serviceType);
        return {
          blocked: true,
          scope: "organization",
          scopeId: state.organizationId,
          reasons: orgReasons,
          maxUntil,
        };
      }
    }

    const projEntry = this.projectCooldowns.get(state.projectId);
    if (projEntry) {
      this._clearExpiredCooldowns(projEntry.cooldowns, now);
      const projReasons = this._collectActiveCooldownReasons(projEntry.cooldowns, now, serviceType);
      if (projReasons.length > 0) {
        const maxUntil = this._maxActiveUntil(projEntry.cooldowns, serviceType);
        return {
          blocked: true,
          scope: "project",
          scopeId: state.projectId,
          reasons: projReasons,
          maxUntil,
        };
      }
    }

    return { blocked: false, scope: null, reasons: [], maxUntil: 0 };
  }

  _maxActiveUntil(cds, serviceType = "all") {
    if (!cds) return 0;
    if (serviceType === "tts") {
      return Math.max(0, cds.ttsMinuteUntil || 0, cds.ttsDayUntil || 0);
    }
    const vals = [cds.minuteUntil, cds.hourUntil, cds.dayUntil];
    if (serviceType === "all" || serviceType === "llm") {
      vals.push(cds.tokenMinuteUntil, cds.tokenDayUntil);
    }
    if (serviceType === "all" || serviceType === "whisper") {
      vals.push(cds.audioHourUntil, cds.audioDayUntil);
    }
    return Math.max(0, ...vals);
  }

  /**
   * Refreshes the status of a key by evaluating per-key AND org/project cooldowns + rolling usage.
   * Performs automatic cooldown recovery once timers expire.
   */
  evaluateKeyStatus(keyIndex, serviceType = "all") {
    const state = this.keyStates.get(keyIndex);
    if (!state) return "ERROR";
    if (!state.configured || state.status === "DISABLED") {
      state.status = "DISABLED";
      return "DISABLED";
    }
    if (state.status === "ERROR") return "ERROR";

    const now = this.now();

    // Clear expired individual timers (independent of still-active timers)
    this._clearExpiredCooldowns(state.cooldowns, now);

    // 1. Check Organization / Project-Wide Cooldowns first
    const scopeCheck = this.getScopeCooldownStatus(keyIndex, serviceType);
    if (scopeCheck.blocked) {
      state.status = "COOLDOWN";
      state.lastStatusReason = `${scopeCheck.scope} limit (${scopeCheck.scopeId}): ${scopeCheck.reasons.join(", ")}`;
      return "COOLDOWN";
    }

    // 2. Check Per-Key Cooldowns
    const keyReasons = this._collectActiveCooldownReasons(state.cooldowns, now, serviceType);
    if (keyReasons.length > 0) {
      state.status = "COOLDOWN";
      state.lastStatusReason = `Per-key cooldown: ${keyReasons.join(", ")}`;
      return "COOLDOWN";
    }

    // 3. Evaluate rolling usage against safety thresholds
    const usage = this.calculateRollingUsage(keyIndex);
    const limits = DEFAULT_PROVIDER_LIMITS;
    const thresh = limits.safetyThresholdRatio;

    const isApproachingLLM =
      (serviceType === "all" || serviceType === "llm") &&
      (usage.rpm >= limits.llm.rpm * thresh ||
        usage.tpm >= limits.llm.tpm * thresh ||
        usage.rpd >= limits.llm.rpd * thresh ||
        usage.tpd >= limits.llm.tpd * thresh);

    const isApproachingWhisper =
      (serviceType === "all" || serviceType === "whisper") &&
      (usage.audioHour >= limits.whisper.audioSecondsPerHour * thresh ||
        usage.audioDay >= limits.whisper.audioSecondsPerDay * thresh);

    if (isApproachingLLM || isApproachingWhisper) {
      state.status = "APPROACHING_LIMIT";
      state.lastStatusReason = `Approaching limit: RPM ${usage.rpm}/${limits.llm.rpm}, TPM ${usage.tpm}/${limits.llm.tpm}, Audio ${usage.audioHour}/${limits.whisper.audioSecondsPerHour}s`;
      return "APPROACHING_LIMIT";
    }

    // 4. Check if currently bound to an active interview slot
    let inUse = false;
    for (const [, sessionData] of this.activeSlots.entries()) {
      if (sessionData && sessionData.assignedKeyIndex === keyIndex) {
        inUse = true;
        break;
      }
    }

    // Automatic recovery from COOLDOWN / APPROACHING_LIMIT back to IN_USE or AVAILABLE
    state.status = inUse ? "IN_USE" : "AVAILABLE";
    state.lastStatusReason = inUse ? "Assigned to active interview" : "Ready for requests";
    return state.status;
  }

  /**
   * Triggers a cooldown at the appropriate scope:
   * - scope: "key" | "organization" | "project"
   * - limitType: "minute" | "hour" | "day" | "tokenMinute" | "tokenDay" | "audioHour" | "audioDay"
   */
  triggerKeyCooldown({
    keyIndex,
    limitType = "minute",
    durationSeconds = 60,
    reason = "Rate limit reached",
    scope = null,
    isOrgWide = false,
    isProjectWide = false,
  }) {
    const state = this.keyStates.get(keyIndex);
    if (!state) return;

    const now = this.now();
    const durationMs = Math.max(1, durationSeconds) * 1000;
    const until = now + durationMs;

    const resolvedScope = scope || (isOrgWide ? "organization" : isProjectWide ? "project" : "key");

    const applyToCooldowns = (cds) => {
      if (limitType === "minute") cds.minuteUntil = Math.max(cds.minuteUntil, until);
      else if (limitType === "hour") cds.hourUntil = Math.max(cds.hourUntil, until);
      else if (limitType === "day") cds.dayUntil = Math.max(cds.dayUntil, until);
      else if (limitType === "tokenMinute" || limitType === "token") cds.tokenMinuteUntil = Math.max(cds.tokenMinuteUntil, until);
      else if (limitType === "tokenDay") cds.tokenDayUntil = Math.max(cds.tokenDayUntil, until);
      else if (limitType === "audioHour" || limitType === "audio") cds.audioHourUntil = Math.max(cds.audioHourUntil, until);
      else if (limitType === "audioDay") cds.audioDayUntil = Math.max(cds.audioDayUntil, until);
      else if (limitType === "ttsMinute") cds.ttsMinuteUntil = Math.max(cds.ttsMinuteUntil || 0, until);
      else if (limitType === "ttsDay") cds.ttsDayUntil = Math.max(cds.ttsDayUntil || 0, until);
    };

    this.metrics.rateLimitHits++;

    if (resolvedScope === "organization") {
      this.metrics.orgWideRateLimitHits++;
      const orgId = state.organizationId || "default_groq_org";
      let orgEntry = this.organizationCooldowns.get(orgId);
      if (!orgEntry) {
        orgEntry = { cooldowns: createEmptyCooldowns(), reason, updatedAt: now };
        this.organizationCooldowns.set(orgId, orgEntry);
      }
      applyToCooldowns(orgEntry.cooldowns);
      orgEntry.reason = reason;
      orgEntry.updatedAt = now;

      // Update status on every key belonging to this organization
      for (const [kIdx, kState] of this.keyStates.entries()) {
        if (kState.organizationId === orgId) {
          this.evaluateKeyStatus(kIdx);
        }
      }
    } else if (resolvedScope === "project") {
      this.metrics.projectWideRateLimitHits++;
      const projId = state.projectId || "default_groq_project";
      let projEntry = this.projectCooldowns.get(projId);
      if (!projEntry) {
        projEntry = { cooldowns: createEmptyCooldowns(), reason, updatedAt: now };
        this.projectCooldowns.set(projId, projEntry);
      }
      applyToCooldowns(projEntry.cooldowns);
      projEntry.reason = reason;
      projEntry.updatedAt = now;

      for (const [kIdx, kState] of this.keyStates.entries()) {
        if (kState.projectId === projId) {
          this.evaluateKeyStatus(kIdx);
        }
      }
    } else {
      // Strictly per-key limit
      this.metrics.perKeyRateLimitHits++;
      applyToCooldowns(state.cooldowns);
      if (!limitType.startsWith("tts")) {
        state.status = "COOLDOWN";
        state.lastStatusReason = `Per-key ${limitType} cooldown: ${reason}`;
      }
    }
  }

  /**
   * Marks a key as permanently errored / disabled (e.g., 401 invalid API key)
   */
  markKeyError(keyIndex, status = "ERROR", reason = "Authentication failed") {
    const state = this.keyStates.get(keyIndex);
    if (!state) return;
    state.status = status;
    state.lastStatusReason = reason;
  }

  /**
   * Parses Groq provider headers and error payloads to distinguish per-key vs org/project limits
   * and update exact RPM / TPM / Audio timers.
   */
  recordProviderResponse({
    keyIndex,
    status,
    headers = null,
    errorBodyText = "",
    serviceType = "llm",
    model = "openai/gpt-oss-20b",
    tokens = 0,
    audioSeconds = 0,
  }) {
    const state = this.keyStates.get(keyIndex);
    if (!state) return;

    const now = this.now();
    const success = status >= 200 && status < 300;

    state.usageLogs.push({
      timestamp: now,
      service: serviceType,
      model,
      tokens: Number(tokens) || 0,
      audioSeconds: Number(audioSeconds) || 0,
      success,
    });

    const getH = (name) => {
      if (!headers) return null;
      if (typeof headers.get === "function") return headers.get(name);
      return headers[name] || headers[name.toLowerCase()] || null;
    };

    // Detect dynamic organization / project identifiers from provider headers
    const headerOrg = getH("groq-organization") || getH("x-groq-organization") || getH("openai-organization") || getH("x-organization-id");
    if (headerOrg) state.organizationId = String(headerOrg).trim();

    const headerProj = getH("x-project-id") || getH("groq-project");
    if (headerProj) state.projectId = String(headerProj).trim();

    const remReq = getH("x-ratelimit-remaining-requests");
    const limReq = getH("x-ratelimit-limit-requests");
    const remTok = getH("x-ratelimit-remaining-tokens");
    const limTok = getH("x-ratelimit-limit-tokens");
    const resetReq = getH("x-ratelimit-reset-requests");
    const resetTok = getH("x-ratelimit-reset-tokens");
    const retryAfter = getH("retry-after");
    const scopeHeader = (getH("x-ratelimit-scope") || "").toLowerCase();

    if (serviceType === "llm") {
      if (remReq !== null || remTok !== null) {
        state.providerLimits.source = "llm";
        state.providerLimits.updatedAt = now;
      }
      if (remReq !== null) {
        state.providerLimits.remainingRequests = Number(remReq);
        state.providerLimits.requestsUpdatedAt = now;
      }
      if (limReq !== null) state.providerLimits.limitRequests = Number(limReq);
      if (remTok !== null) {
        state.providerLimits.remainingTokens = Number(remTok);
        state.providerLimits.tokensUpdatedAt = now;
      }
      if (limTok !== null) state.providerLimits.limitTokens = Number(limTok);
      if (resetReq !== null) state.providerLimits.resetRequestsMs = parseResetDurationMs(resetReq);
      if (resetTok !== null) state.providerLimits.resetTokensMs = parseResetDurationMs(resetTok);

      // Mirror provider-reported org limits to sibling keys sharing a confirmed Groq organization ID
      if (headerOrg || scopeHeader === "organization") {
        const targetOrg = state.organizationId || "default_groq_org";
        for (const [sibIdx, sibState] of this.keyStates.entries()) {
          if (sibIdx === keyIndex || !sibState) continue;
          if ((sibState.organizationId || "default_groq_org") === targetOrg) {
            if (remReq !== null || remTok !== null) {
              sibState.providerLimits.source = "llm";
              sibState.providerLimits.updatedAt = now;
            }
            if (remReq !== null) {
              sibState.providerLimits.remainingRequests = Number(remReq);
              sibState.providerLimits.requestsUpdatedAt = now;
            }
            if (limReq !== null) sibState.providerLimits.limitRequests = Number(limReq);
            if (remTok !== null) {
              sibState.providerLimits.remainingTokens = Number(remTok);
              sibState.providerLimits.tokensUpdatedAt = now;
            }
            if (limTok !== null) sibState.providerLimits.limitTokens = Number(limTok);
            if (resetReq !== null) sibState.providerLimits.resetRequestsMs = parseResetDurationMs(resetReq);
            if (resetTok !== null) sibState.providerLimits.resetTokensMs = parseResetDurationMs(resetTok);
          }
        }
      }

      // Track observed model-specific limits per organization (LLM only so TTS/Whisper never contaminate LLM budgets)
      if (limReq !== null || limTok !== null) {
        const modelKey = `${state.organizationId || "default_groq_org"}:${model || "openai/gpt-oss-20b"}`;
        const prevModelLim = this.modelLimits.get(modelKey) || {};
        const parsedReq = limReq !== null ? Number(limReq) : null;
        const parsedTok = limTok !== null ? Number(limTok) : null;
        this.modelLimits.set(modelKey, {
          ...prevModelLim,
          ...(parsedReq && parsedReq <= 120 ? { rpm: parsedReq } : parsedReq ? { rpd: parsedReq } : {}),
          ...(parsedTok && parsedTok <= 500000 ? { tpm: parsedTok } : parsedTok ? { tpd: parsedTok } : {}),
          updatedAt: now,
        });
      }
    }

    const lowerErr = (errorBodyText || "").toLowerCase();

    if (status === 401) {
      this.markKeyError(keyIndex, "ERROR", "Invalid or revoked API key (HTTP 401)");
      return;
    }

    if (status === 429 || (status === 403 && (lowerErr.includes("org") || lowerErr.includes("limit") || lowerErr.includes("quota")))) {
      const isOrgWide =
        scopeHeader === "organization" ||
        lowerErr.includes("organization") ||
        lowerErr.includes("org_") ||
        lowerErr.includes("org limit") ||
        lowerErr.includes("model_permission_blocked_org") ||
        lowerErr.includes("account");

      const isProjectWide =
        !isOrgWide &&
        (scopeHeader === "project" || lowerErr.includes("project limit") || lowerErr.includes("project_"));

      // Classify exact limit dimension
      let limitType = "minute";
      if (serviceType === "tts") {
        limitType =
          lowerErr.includes("requests per day") || lowerErr.includes("rpd") || lowerErr.includes("daily")
            ? "ttsDay"
            : "ttsMinute";
      } else if (serviceType === "whisper" || lowerErr.includes("audio") || lowerErr.includes("ash") || lowerErr.includes("asd")) {
        limitType = lowerErr.includes("per day") || lowerErr.includes("daily") || lowerErr.includes("asd")
          ? "audioDay"
          : "audioHour";
      } else if (lowerErr.includes("tokens per day") || lowerErr.includes("tpd") || lowerErr.includes("daily token")) {
        limitType = "tokenDay";
      } else if (lowerErr.includes("tokens per minute") || lowerErr.includes("tpm") || (remTok !== null && Number(remTok) === 0)) {
        limitType = "tokenMinute";
      } else if (lowerErr.includes("requests per day") || lowerErr.includes("rpd") || lowerErr.includes("daily")) {
        limitType = "day";
      } else if (lowerErr.includes("requests per hour") || lowerErr.includes("rph") || lowerErr.includes("hourly")) {
        limitType = "hour";
      }

      let durationSeconds = 60;
      if (retryAfter !== null && !Number.isNaN(Number(retryAfter))) {
        durationSeconds = Math.max(1, Number(retryAfter));
      } else if (limitType === "tokenMinute" && state.providerLimits.resetTokensMs) {
        durationSeconds = Math.ceil(state.providerLimits.resetTokensMs / 1000);
      } else if (state.providerLimits.resetRequestsMs) {
        durationSeconds = Math.ceil(state.providerLimits.resetRequestsMs / 1000);
      } else if (limitType === "day" || limitType === "tokenDay" || limitType === "audioDay") {
        durationSeconds = 3600; // minimum 1h backoff when daily quota exhausted without Retry-After
      }

      this.triggerKeyCooldown({
        keyIndex,
        limitType,
        durationSeconds,
        reason: `HTTP ${status} (${limitType})`,
        scope: isOrgWide ? "organization" : isProjectWide ? "project" : "key",
      });
      return;
    }

    this.evaluateKeyStatus(keyIndex);
  }

  _countActiveGroqSlots() {
    let count = 0;
    for (const val of this.activeSlots.values()) {
      if (val) count++;
    }
    return count;
  }

  _countActiveMultiProviderSlots() {
    let count = 0;
    for (const val of this.multiProviderSlots.values()) {
      if (val) count++;
    }
    return count;
  }

  _buildSessionLease(now, maxLeaseMs = null) {
    const durationMs = maxLeaseMs && Number(maxLeaseMs) > 0
      ? Number(maxLeaseMs)
      : this.leaseConfig.maxActiveSlotDurationMs;
    return {
      admittedAt: now,
      maxLeaseMs: durationMs,
      expiresAt: now + durationMs,
    };
  }

  _popOldestEligibleTicket(targetEngine) {
    const idx = this.waitingQueue.findIndex(
      (q) => !q.requiredEngine || q.requiredEngine === targetEngine
    );
    if (idx === -1) return null;
    const [ticket] = this.waitingQueue.splice(idx, 1);
    return ticket;
  }

  _admitTicketToGroqSlot(slotId, keyIndex, ticket, now) {
    const sessionLease = this._buildSessionLease(now, ticket.maxLeaseMs);
    const slotPayload = {
      slotId,
      engine: ENGINE_TYPES.GROQ_LEGACY,
      sessionId: ticket.sessionId,
      candidateId: ticket.candidateId,
      assignedKeyIndex: keyIndex,
      ticketId: ticket.ticketId || null,
      user: ticket.user,
      courseId: ticket.courseId,
      moduleId: ticket.moduleId,
      startedAt: now,
      lastActivityAt: now,
      maxLeaseMs: sessionLease.maxLeaseMs,
      sessionLease,
    };
    this.activeSlots.set(slotId, slotPayload);
    this.admittedCandidates.set(ticket.sessionId, {
      slotId,
      engine: ENGINE_TYPES.GROQ_LEGACY,
      keyIndex,
      ticketId: ticket.ticketId || null,
      sessionLease,
      admittedAt: now,
    });
    return {
      sessionId: ticket.sessionId,
      ticketId: ticket.ticketId || null,
      engine: ENGINE_TYPES.GROQ_LEGACY,
      slotId,
      assignedKeyIndex: keyIndex,
      sessionLease,
    };
  }

  _admitTicketToMultiProviderSlot(slotId, ticket, now) {
    const sessionLease = this._buildSessionLease(now, ticket.maxLeaseMs);
    const slotPayload = {
      slotId,
      engine: ENGINE_TYPES.MULTI_PROVIDER,
      sessionId: ticket.sessionId,
      candidateId: ticket.candidateId,
      assignedKeyIndex: null,
      ticketId: ticket.ticketId || null,
      user: ticket.user,
      courseId: ticket.courseId,
      moduleId: ticket.moduleId,
      startedAt: now,
      lastActivityAt: now,
      maxLeaseMs: sessionLease.maxLeaseMs,
      sessionLease,
    };
    this.multiProviderSlots.set(slotId, slotPayload);
    this.admittedCandidates.set(ticket.sessionId, {
      slotId,
      engine: ENGINE_TYPES.MULTI_PROVIDER,
      keyIndex: null,
      ticketId: ticket.ticketId || null,
      sessionLease,
      admittedAt: now,
    });
    return {
      sessionId: ticket.sessionId,
      ticketId: ticket.ticketId || null,
      engine: ENGINE_TYPES.MULTI_PROVIDER,
      slotId,
      assignedKeyIndex: null,
      sessionLease,
    };
  }

  _promoteWaitingQueueToFreeSlots(now) {
    const promoted = [];
    if (this.waitingQueue.length === 0) return promoted;

    // 1. Check Pool A (Groq) first
    const groqCap = this.computeDynamicActiveCapacity({
      workersAiAvailable: this.multiProviderRegistry.config.cfBindingConfigured,
    });
    let currentGroq = this._countActiveGroqSlots();
    if (currentGroq < groqCap.safeActiveCap) {
      for (let i = 1; i <= MAX_ACTIVE_INTERVIEWS && currentGroq < groqCap.safeActiveCap; i++) {
        const slotId = `slot_${i}`;
        if (this.activeSlots.get(slotId)) continue;
        const keyState = this.keyStates.get(i);
        const kStatus = keyState ? this.evaluateKeyStatus(i, "llm") : "AVAILABLE";
        if (keyState?.configured && (kStatus === "DISABLED" || kStatus === "ERROR")) continue;
        const ticket = this._popOldestEligibleTicket(ENGINE_TYPES.GROQ_LEGACY);
        if (!ticket) break;
        promoted.push(this._admitTicketToGroqSlot(slotId, i, ticket, now));
        this.evaluateKeyStatus(i);
        currentGroq++;
      }
    }

    // 2. Check Pool B (Multi-Provider) if queue still has tickets
    if (this.waitingQueue.length > 0 && this.multiProviderRegistry.isMultiProviderConfigured()) {
      let currentMp = this._countActiveMultiProviderSlots();
      for (const mpSlotId of MULTI_PROVIDER_SLOT_IDS) {
        if (this.waitingQueue.length === 0) break;
        if (this.multiProviderSlots.get(mpSlotId)) continue;
        const mpEval = this.multiProviderRegistry.evaluateAdmissionCapacity({
          activeMultiProviderCount: currentMp,
          maxMultiProviderSlots: MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
        });
        if (!mpEval.canAdmit) break;
        const ticket = this._popOldestEligibleTicket(ENGINE_TYPES.MULTI_PROVIDER);
        if (!ticket) break;
        promoted.push(this._admitTicketToMultiProviderSlot(mpSlotId, ticket, now));
        currentMp++;
      }
    }

    return promoted;
  }

  /**
   * Reaps abandoned/disconnected active interview slots and stale queue entries
   * WITHOUT removing legitimately active candidates whose heartbeats/activity are current.
   */
  reapStaleSessions() {
    const now = this.now();
    const { activeHeartbeatTimeoutMs, maxActiveSlotDurationMs, queueHeartbeatTimeoutMs } = this.leaseConfig;
    const reapedSlots = [];
    const autoAdmitted = [];

    // 1. Prune disconnected candidates from FIFO waiting queue first so dead tabs aren't promoted
    let reapedQueueCount = 0;
    const keptQueue = [];
    for (const qEntry of this.waitingQueue) {
      const lastSeen = qEntry.lastActivityAt || qEntry.enqueuedAt || now;
      if (now - lastSeen > queueHeartbeatTimeoutMs) {
        this.metrics.reapedAbandonedQueueEntries++;
        reapedQueueCount++;
      } else {
        keptQueue.push(qEntry);
      }
    }
    this.waitingQueue = keptQueue;

    // 2. Check Pool A (Groq) active slots for disconnected heartbeat timeout or hard max session lease
    for (const [slotId, sessionData] of this.activeSlots.entries()) {
      if (!sessionData) continue;

      const lastSeen = sessionData.lastActivityAt || sessionData.startedAt || now;
      const idleDuration = now - lastSeen;
      const totalDuration = now - (sessionData.startedAt || now);

      const isHeartbeatExpired = idleDuration > activeHeartbeatTimeoutMs;
      const isHardCapExpired = totalDuration > (sessionData.maxLeaseMs || maxActiveSlotDurationMs);

      if (isHeartbeatExpired || isHardCapExpired) {
        const freedKeyIndex = sessionData.assignedKeyIndex;
        this.activeSlots.set(slotId, null);
        this.admittedCandidates.delete(sessionData.sessionId);
        this.metrics.reapedAbandonedSlots++;
        reapedSlots.push({
          slotId,
          engine: ENGINE_TYPES.GROQ_LEGACY,
          sessionId: sessionData.sessionId,
          reason: isHeartbeatExpired ? "HEARTBEAT_TIMEOUT" : "MAX_LEASE_EXPIRED",
        });

        const keyState = this.keyStates.get(freedKeyIndex);
        const kStatus = keyState ? this.evaluateKeyStatus(freedKeyIndex, "llm") : "AVAILABLE";
        if (!keyState?.configured || (kStatus !== "DISABLED" && kStatus !== "ERROR")) {
          const nextCandidate = this._popOldestEligibleTicket(ENGINE_TYPES.GROQ_LEGACY);
          if (nextCandidate) {
            autoAdmitted.push(this._admitTicketToGroqSlot(slotId, freedKeyIndex, nextCandidate, now));
          }
        }

        this.evaluateKeyStatus(freedKeyIndex);
      }
    }

    // 3. Check Pool B (Multi-Provider) active slots for heartbeat timeout or hard max lease
    for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
      if (!sessionData) continue;

      const lastSeen = sessionData.lastActivityAt || sessionData.startedAt || now;
      const idleDuration = now - lastSeen;
      const totalDuration = now - (sessionData.startedAt || now);

      const isHeartbeatExpired = idleDuration > activeHeartbeatTimeoutMs;
      const isHardCapExpired = totalDuration > (sessionData.maxLeaseMs || maxActiveSlotDurationMs);

      if (isHeartbeatExpired || isHardCapExpired) {
        this.multiProviderSlots.set(mpSlotId, null);
        this.admittedCandidates.delete(sessionData.sessionId);
        this.metrics.reapedAbandonedSlots++;
        reapedSlots.push({
          slotId: mpSlotId,
          engine: ENGINE_TYPES.MULTI_PROVIDER,
          sessionId: sessionData.sessionId,
          reason: isHeartbeatExpired ? "HEARTBEAT_TIMEOUT" : "MAX_LEASE_EXPIRED",
        });

        const mpEval = this.multiProviderRegistry.evaluateAdmissionCapacity({
          activeMultiProviderCount: this._countActiveMultiProviderSlots(),
          maxMultiProviderSlots: MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
        });
        if (mpEval.canAdmit) {
          const nextCandidate = this._popOldestEligibleTicket(ENGINE_TYPES.MULTI_PROVIDER);
          if (nextCandidate) {
            autoAdmitted.push(this._admitTicketToMultiProviderSlot(mpSlotId, nextCandidate, now));
          }
        }
      }
    }

    // 4. Promote waiting tickets to any remaining eligible free slots
    const extraPromoted = this._promoteWaitingQueueToFreeSlots(now);
    autoAdmitted.push(...extraPromoted);

    return { reapedSlots, autoAdmitted, reapedQueueCount };
  }

  /**
   * Keeps an active session or queued candidate alive (prevents abandonment reaping)
   */
  async heartbeat({ sessionId }) {
    await this.acquireLock();
    try {
      const now = this.now();

      for (const [slotId, sessionData] of this.activeSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          sessionData.lastActivityAt = now;
          return {
            found: true,
            location: "ACTIVE_SLOT",
            engine: ENGINE_TYPES.GROQ_LEGACY,
            slotId,
            assignedKeyIndex: sessionData.assignedKeyIndex,
            serviceStatus: this.getExecutionKeyForSlot({
              slotId,
              assignedKeyIndex: sessionData.assignedKeyIndex,
            }),
          };
        }
      }

      for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          sessionData.lastActivityAt = now;
          return {
            found: true,
            location: "ACTIVE_SLOT",
            engine: ENGINE_TYPES.MULTI_PROVIDER,
            slotId: mpSlotId,
            assignedKeyIndex: null,
          };
        }
      }

      const qIdx = this.waitingQueue.findIndex((q) => q.sessionId === sessionId);
      if (qIdx !== -1) {
        this.waitingQueue[qIdx].lastActivityAt = now;
        return {
          found: true,
          location: "WAITING_QUEUE",
          ticketId: this.waitingQueue[qIdx].ticketId || null,
          queuePosition: qIdx + 1,
          candidatesAhead: qIdx,
        };
      }

      return { found: false };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Extends active lease limit safely when candidate unlocks Keep Going (e.g., 3m -> 6m/7m/8m)
   */
  async updateSessionLease({ sessionId, maxLeaseMs }) {
    await this.acquireLock();
    try {
      const now = this.now();
      for (const [slotId, sessionData] of this.activeSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          sessionData.lastActivityAt = now;
          if (maxLeaseMs && Number(maxLeaseMs) > 0) {
            sessionData.maxLeaseMs = Math.max(Number(sessionData.maxLeaseMs || 0), Number(maxLeaseMs));
            if (sessionData.sessionLease) {
              sessionData.sessionLease.maxLeaseMs = sessionData.maxLeaseMs;
              sessionData.sessionLease.expiresAt = sessionData.startedAt + sessionData.maxLeaseMs;
            }
          }
          return { updated: true, slotId, engine: ENGINE_TYPES.GROQ_LEGACY, maxLeaseMs: sessionData.maxLeaseMs };
        }
      }
      for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          sessionData.lastActivityAt = now;
          if (maxLeaseMs && Number(maxLeaseMs) > 0) {
            sessionData.maxLeaseMs = Math.max(Number(sessionData.maxLeaseMs || 0), Number(maxLeaseMs));
            if (sessionData.sessionLease) {
              sessionData.sessionLease.maxLeaseMs = sessionData.maxLeaseMs;
              sessionData.sessionLease.expiresAt = sessionData.startedAt + sessionData.maxLeaseMs;
            }
          }
          return { updated: true, slotId: mpSlotId, engine: ENGINE_TYPES.MULTI_PROVIDER, maxLeaseMs: sessionData.maxLeaseMs };
        }
      }
      return { updated: false };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Returns fresh provider-reported remaining LLM limits, clearing expired readings once their
   * reset window elapses so a past burst/TTS dip can never permanently deadlock safeActiveCap at 0.
   */
  _getFreshProviderLimits(state, now = this.now()) {
    const pl = state?.providerLimits;
    if (!pl) return { remainingRequests: null, remainingTokens: null };

    // Legacy untagged records written by pre-fix builds may contain TTS/Whisper headers
    // that poisoned LLM slot capacity (up to 24h lockouts). Clear them once; synthetic unit
    // tests without `updatedAt` are preserved unchanged.
    if (pl.updatedAt && pl.source !== "llm") {
      pl.remainingRequests = null;
      pl.remainingTokens = null;
      pl.requestsUpdatedAt = null;
      pl.tokensUpdatedAt = null;
      pl.resetRequestsMs = null;
      pl.resetTokensMs = null;
      pl.updatedAt = null;
      return { remainingRequests: null, remainingTokens: null };
    }

    const reqUpdatedAt = pl.requestsUpdatedAt ?? pl.updatedAt ?? null;
    const tokUpdatedAt = pl.tokensUpdatedAt ?? pl.updatedAt ?? null;
    const reqResetMs = Math.min(86400000, Number(pl.resetRequestsMs) > 0 ? Number(pl.resetRequestsMs) : 300000);
    const tokResetMs = Math.min(3600000, Number(pl.resetTokensMs) > 0 ? Number(pl.resetTokensMs) : 60000);

    let remainingRequests = pl.remainingRequests;
    if (remainingRequests !== null && reqUpdatedAt && now > reqUpdatedAt + reqResetMs) {
      pl.remainingRequests = null;
      pl.requestsUpdatedAt = null;
      remainingRequests = null;
    }

    let remainingTokens = pl.remainingTokens;
    if (remainingTokens !== null && tokUpdatedAt && now > tokUpdatedAt + tokResetMs) {
      pl.remainingTokens = null;
      pl.tokensUpdatedAt = null;
      remainingTokens = null;
    }

    return { remainingRequests, remainingTokens };
  }

  /**
   * Computes dynamic concurrency admission cap based on live unique-org RPM/TPM/RPD/TPD headroom.
   * Never multiplies shared organization quota by key count.
   */
  computeDynamicActiveCapacity({
    model = "openai/gpt-oss-20b",
    workersAiAvailable = false,
  } = {}) {
    const now = this.now();
    this._pruneExpiredReservationsAndLocks(now);
    const safetyRatio = DEFAULT_PROVIDER_LIMITS.safetyThresholdRatio || 0.85;

    const orgBuckets = new Map();
    const configuredOperationalKeys = [];
    for (let i = 1; i <= MAX_ACTIVE_INTERVIEWS; i++) {
      const state = this.keyStates.get(i);
      if (!state || !state.configured) continue;
      configuredOperationalKeys.push(i);
      const status = this.evaluateKeyStatus(i, "llm");
      if (status === "DISABLED" || status === "ERROR") continue;
      const orgId = state.organizationId || "default_groq_org";
      const scopeStatus = this.getScopeCooldownStatus(i, "llm");
      if (!orgBuckets.has(orgId)) {
        orgBuckets.set(orgId, {
          orgId,
          healthyKeyCount: 0,
          blocked: scopeStatus.blocked,
          minRemTokens: null,
          minRemRequests: null,
        });
      }
      const bucket = orgBuckets.get(orgId);
      if (status !== "COOLDOWN" && !scopeStatus.blocked) {
        bucket.healthyKeyCount++;
      } else if (scopeStatus.blocked) {
        bucket.blocked = true;
      }
      const fresh = this._getFreshProviderLimits(state, now);
      if (fresh.remainingTokens !== null) {
        bucket.minRemTokens =
          bucket.minRemTokens === null
            ? fresh.remainingTokens
            : Math.min(bucket.minRemTokens, fresh.remainingTokens);
      }
      if (fresh.remainingRequests !== null) {
        bucket.minRemRequests =
          bucket.minRemRequests === null
            ? fresh.remainingRequests
            : Math.min(bucket.minRemRequests, fresh.remainingRequests);
      }
    }

    const physicalSlotCeiling = configuredOperationalKeys.length > 0
      ? Math.min(MAX_ACTIVE_INTERVIEWS, configuredOperationalKeys.length)
      : MAX_ACTIVE_INTERVIEWS;

    // If zero keys explicitly flagged configured in synthetic tests yet, allow default cap unless org usage throttles
    const effectiveBucketCount = orgBuckets.size;
    if (effectiveBucketCount === 0) {
      return {
        safeActiveCap: MAX_ACTIVE_INTERVIEWS,
        configuredSlotCeiling: MAX_ACTIVE_INTERVIEWS,
        uniqueHealthyOrgs: 1,
        constrainingDimension: "default_nominal",
      };
    }

    let safeByTpmTotal = 0;
    let safeByRpmTotal = 0;
    let safeByDailyTotal = 0;
    let uniqueHealthyOrgs = 0;
    let anyDailyBlocked = false;

    for (const bucket of orgBuckets.values()) {
      const orgUsage = this.calculateOrganizationUsage(bucket.orgId, "llm");
      const effLimits = this.getEffectiveModelLimits(bucket.orgId, model, "llm");

      if (bucket.healthyKeyCount === 0 || bucket.blocked) {
        const orgCd = this.organizationCooldowns.get(bucket.orgId);
        if (orgCd && (orgCd.cooldowns.dayUntil > now || orgCd.cooldowns.tokenDayUntil > now)) {
          anyDailyBlocked = true;
        }
        continue;
      }

      uniqueHealthyOrgs++;
      const maxTpm = Math.floor(effLimits.tpm * safetyRatio);
      const maxRpm = Math.floor(effLimits.rpm * safetyRatio);
      const maxTpd = Math.floor(effLimits.tpd * safetyRatio);
      const maxRpd = Math.floor(effLimits.rpd * safetyRatio);

      const headerTpmAvail = bucket.minRemTokens !== null ? bucket.minRemTokens : maxTpm;
      const availTpm = Math.min(Math.max(0, maxTpm - orgUsage.tpm), headerTpmAvail);
      const availRpm = Math.max(0, maxRpm - orgUsage.rpm);
      const availTpd = Math.max(0, maxTpd - orgUsage.tpd);
      const headerRpdAvail = bucket.minRemRequests !== null ? bucket.minRemRequests : maxRpd;
      const availRpd = Math.min(Math.max(0, maxRpd - orgUsage.rpd), headerRpdAvail);

      // Reserve burst buffer (~1600 TPM, 2 RPM) before computing safe active candidates (~1300 TPM / ~1.3 RPM each)
      safeByTpmTotal +=
        orgUsage.tpm === 0 && bucket.minRemTokens === null
          ? physicalSlotCeiling
          : availTpm >= 1300
          ? Math.floor(Math.max(0, availTpm - (availTpm > 3200 ? 1600 : 0)) / 1300)
          : 0;
      safeByRpmTotal +=
        orgUsage.rpm === 0
          ? physicalSlotCeiling
          : availRpm >= 2
          ? Math.floor(Math.max(1, availRpm - 1) / 1.3)
          : 0;
      safeByDailyTotal +=
        availTpd >= 6500 && availRpd >= 8
          ? Math.max(1, Math.min(Math.floor(availTpd / 7500), Math.floor(availRpd / 8)))
          : 0;
    }

    if (uniqueHealthyOrgs === 0) {
      return {
        safeActiveCap: anyDailyBlocked && workersAiAvailable ? 2 : 0,
        configuredSlotCeiling: physicalSlotCeiling,
        uniqueHealthyOrgs: 0,
        constrainingDimension: anyDailyBlocked && workersAiAvailable ? "workers_ai_daily_fallback" : "org_cooldown",
      };
    }

    const dynamicRaw = Math.min(physicalSlotCeiling, safeByTpmTotal, safeByRpmTotal, safeByDailyTotal);
    const workersAiDailyLane = dynamicRaw === 0 && safeByDailyTotal === 0 && workersAiAvailable;
    const constrainingDimension = workersAiDailyLane
      ? "workers_ai_daily_fallback"
      : dynamicRaw === safeByDailyTotal
      ? "daily_quota"
      : dynamicRaw === safeByTpmTotal
      ? "tpm"
      : dynamicRaw === safeByRpmTotal
      ? "rpm"
      : "physical_slots";

    return {
      safeActiveCap: workersAiDailyLane ? 2 : Math.max(0, Math.min(MAX_ACTIVE_INTERVIEWS, dynamicRaw)),
      configuredSlotCeiling: physicalSlotCeiling,
      uniqueHealthyOrgs,
      constrainingDimension,
    };
  }

  /**
   * Atomic Hybrid Interview Slot Request:
   * - Reaps stale abandoned sessions first
   * - Pool A (4 slots): `groq_legacy` checked FIRST (unchanged behavior)
   * - Pool B (6 slots): `multi_provider` (Gemini + Cloudflare) checked when Pool A is occupied and quota/health permit
   * - Global FIFO Waiting Queue: configurable capacity (default 100; removed hardcoded 5-candidate cap)
   */
  async requestInterviewSlot({
    sessionId,
    candidateId,
    user = null,
    courseId = "ai-engineering",
    moduleId = "all",
    maxLeaseMs = null,
    workersAiAvailable = false,
    requiredEngine = null,
  }) {
    await this.acquireLock();
    try {
      this.reapStaleSessions();
      this.metrics.totalInterviewRequests++;
      const now = this.now();
      const capacityEval = this.computeDynamicActiveCapacity({ workersAiAvailable });
      const effectiveGroqActiveLimit = capacityEval.safeActiveCap;

      // 1. Existing active Pool A (Groq) slot holder (idempotent, immutable engine)
      for (const [slotId, sessionData] of this.activeSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          sessionData.lastActivityAt = now;
          if (maxLeaseMs && Number(maxLeaseMs) > 0) {
            sessionData.maxLeaseMs = Math.max(Number(sessionData.maxLeaseMs || 0), Number(maxLeaseMs));
            if (sessionData.sessionLease) {
              sessionData.sessionLease.maxLeaseMs = sessionData.maxLeaseMs;
              sessionData.sessionLease.expiresAt = sessionData.startedAt + sessionData.maxLeaseMs;
            }
          }
          const keyIndex = sessionData.assignedKeyIndex;
          this.evaluateKeyStatus(keyIndex);
          return {
            status: "ADMITTED",
            engine: ENGINE_TYPES.GROQ_LEGACY,
            slotId,
            assignedKeyIndex: keyIndex,
            role: KEY_ROLES[keyIndex - 1].role,
            isBackup: false,
            sessionLease: sessionData.sessionLease || this._buildSessionLease(sessionData.startedAt, sessionData.maxLeaseMs),
            dynamicCapacity: capacityEval,
            message: "Active Groq interview slot retained.",
          };
        }
      }

      // 1b. Existing active Pool B (Multi-Provider) slot holder (idempotent, immutable engine)
      for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          sessionData.lastActivityAt = now;
          if (maxLeaseMs && Number(maxLeaseMs) > 0) {
            sessionData.maxLeaseMs = Math.max(Number(sessionData.maxLeaseMs || 0), Number(maxLeaseMs));
            if (sessionData.sessionLease) {
              sessionData.sessionLease.maxLeaseMs = sessionData.maxLeaseMs;
              sessionData.sessionLease.expiresAt = sessionData.startedAt + sessionData.maxLeaseMs;
            }
          }
          return {
            status: "ADMITTED",
            engine: ENGINE_TYPES.MULTI_PROVIDER,
            slotId: mpSlotId,
            assignedKeyIndex: null,
            role: mpSlotId.toUpperCase(),
            isBackup: false,
            sessionLease: sessionData.sessionLease || this._buildSessionLease(sessionData.startedAt, sessionData.maxLeaseMs),
            dynamicCapacity: capacityEval,
            message: "Active multi-provider interview slot retained.",
          };
        }
      }

      // 2. Recently admitted from queue (verify slot is actually still held by this session)
      if (this.admittedCandidates.has(sessionId)) {
        const adm = this.admittedCandidates.get(sessionId);
        this.admittedCandidates.delete(sessionId);
        const admEngine = adm.engine || ENGINE_TYPES.GROQ_LEGACY;
        const slotMap = admEngine === ENGINE_TYPES.MULTI_PROVIDER ? this.multiProviderSlots : this.activeSlots;
        const slotData = slotMap.get(adm.slotId);
        if (slotData && slotData.sessionId === sessionId) {
          slotData.lastActivityAt = now;
          if (maxLeaseMs && Number(maxLeaseMs) > 0) {
            slotData.maxLeaseMs = Math.max(Number(slotData.maxLeaseMs || 0), Number(maxLeaseMs));
            if (slotData.sessionLease) {
              slotData.sessionLease.maxLeaseMs = slotData.maxLeaseMs;
              slotData.sessionLease.expiresAt = slotData.startedAt + slotData.maxLeaseMs;
            }
          }
          return {
            status: "ADMITTED",
            engine: admEngine,
            slotId: adm.slotId,
            assignedKeyIndex: adm.keyIndex ?? null,
            ticketId: adm.ticketId || null,
            sessionLease: slotData.sessionLease || adm.sessionLease || null,
            role: admEngine === ENGINE_TYPES.MULTI_PROVIDER ? adm.slotId.toUpperCase() : KEY_ROLES[adm.keyIndex - 1].role,
            isBackup: false,
            dynamicCapacity: capacityEval,
            message: "Admitted from waiting queue.",
          };
        }
      }

      // 3. Pool A (Groq Legacy Slots 1..4) checked FIRST
      const currentGroqActiveCount = this._countActiveGroqSlots();
      if (requiredEngine !== ENGINE_TYPES.MULTI_PROVIDER && currentGroqActiveCount < effectiveGroqActiveLimit) {
        for (let i = 1; i <= MAX_ACTIVE_INTERVIEWS; i++) {
          const slotId = `slot_${i}`;
          if (!this.activeSlots.get(slotId)) {
            const keyState = this.keyStates.get(i);
            const kStatus = keyState ? this.evaluateKeyStatus(i, "llm") : "AVAILABLE";
            if (keyState?.configured && (kStatus === "DISABLED" || kStatus === "ERROR")) {
              continue;
            }
            const assignedKeyIndex = i;
            const sessionLease = this._buildSessionLease(now, maxLeaseMs);
            const slotPayload = {
              slotId,
              engine: ENGINE_TYPES.GROQ_LEGACY,
              sessionId,
              candidateId,
              assignedKeyIndex,
              user,
              courseId,
              moduleId,
              startedAt: now,
              lastActivityAt: now,
              maxLeaseMs: sessionLease.maxLeaseMs,
              sessionLease,
            };

            this.activeSlots.set(slotId, slotPayload);
            this.metrics.admittedInterviews++;
            this.evaluateKeyStatus(assignedKeyIndex);

            return {
              status: "ADMITTED",
              engine: ENGINE_TYPES.GROQ_LEGACY,
              slotId,
              assignedKeyIndex,
              sessionLease,
              role: KEY_ROLES[assignedKeyIndex - 1].role,
              isBackup: false,
              dynamicCapacity: capacityEval,
              message: `Allocated active interview slot ${slotId} with dedicated Key ${assignedKeyIndex}.`,
            };
          }
        }
      }

      // 4. Pool B (Multi-Provider Slots mp_slot_1..6) when Pool A is occupied/unavailable
      const currentMpActiveCount = this._countActiveMultiProviderSlots();
      const mpCapacityEval = this.multiProviderRegistry.evaluateAdmissionCapacity({
        activeMultiProviderCount: currentMpActiveCount,
        maxMultiProviderSlots: MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
        workersAiAvailable,
      });

      if (requiredEngine !== ENGINE_TYPES.GROQ_LEGACY && mpCapacityEval.canAdmit) {
        for (const mpSlotId of MULTI_PROVIDER_SLOT_IDS) {
          if (!this.multiProviderSlots.get(mpSlotId)) {
            const sessionLease = this._buildSessionLease(now, maxLeaseMs);
            const slotPayload = {
              slotId: mpSlotId,
              engine: ENGINE_TYPES.MULTI_PROVIDER,
              sessionId,
              candidateId,
              assignedKeyIndex: null,
              user,
              courseId,
              moduleId,
              startedAt: now,
              lastActivityAt: now,
              maxLeaseMs: sessionLease.maxLeaseMs,
              sessionLease,
            };

            this.multiProviderSlots.set(mpSlotId, slotPayload);
            this.metrics.admittedInterviews++;

            return {
              status: "ADMITTED",
              engine: ENGINE_TYPES.MULTI_PROVIDER,
              slotId: mpSlotId,
              assignedKeyIndex: null,
              sessionLease,
              role: mpSlotId.toUpperCase(),
              isBackup: false,
              dynamicCapacity: capacityEval,
              multiProviderCapacity: mpCapacityEval,
              message: `Allocated multi-provider interview slot ${mpSlotId} (Gemini + Cloudflare).`,
            };
          }
        }
      } else if (
        requiredEngine !== ENGINE_TYPES.GROQ_LEGACY &&
        this.multiProviderRegistry.isMultiProviderConfigured() &&
        !mpCapacityEval.canAdmit &&
        currentMpActiveCount < MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS
      ) {
        this.multiProviderRegistry.metrics.admissionChecksDeniedQuota++;
      }

      // 5. Already in waiting queue (idempotent by sessionId)
      const existingQueueIdx = this.waitingQueue.findIndex((q) => q.sessionId === sessionId);
      if (existingQueueIdx !== -1) {
        const existingTicket = this.waitingQueue[existingQueueIdx];
        existingTicket.lastActivityAt = now;
        const position = existingQueueIdx + 1;
        return {
          status: "QUEUED",
          waitingStatus: "WAITING",
          ticketId: existingTicket.ticketId || null,
          queuePosition: position,
          candidatesAhead: position - 1,
          queueTotal: this.waitingQueue.length,
          estimatedWaitSeconds: position * 45,
          dynamicCapacity: capacityEval,
          multiProviderCapacity: mpCapacityEval,
          message: `You are in the interview waiting queue (Position #${position}). You will be admitted automatically when a slot opens.`,
        };
      }

      // Anti-abuse protection: prevent single candidateId from flooding the FIFO queue
      if (candidateId) {
        const sameCandWaiting = this.waitingQueue.filter((q) => q.candidateId === candidateId).length;
        if (sameCandWaiting >= this.maxQueuedPerCandidate) {
          this.metrics.rejectedQueueFull++;
          return {
            status: "QUEUE_FULL",
            reason: "CANDIDATE_QUEUE_ABUSE_LIMIT",
            activeCount: currentGroqActiveCount + currentMpActiveCount,
            queueCount: this.waitingQueue.length,
            message: "You already have multiple sessions waiting in the queue. Please complete or cancel an existing waiting session first.",
          };
        }
      }

      // 6. Enqueue into Global FIFO Waiting Queue up to configurable maxQueueCapacity
      if (this.waitingQueue.length < this.maxQueueCapacity) {
        const ticketId =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? `qt_${crypto.randomUUID()}`
            : `qt_${now}_${Math.random().toString(36).slice(2, 10)}`;

        this.waitingQueue.push({
          ticketId,
          sessionId,
          candidateId,
          user,
          courseId,
          moduleId,
          maxLeaseMs: maxLeaseMs ? Number(maxLeaseMs) : null,
          requiredEngine: requiredEngine || null,
          enqueuedAt: now,
          lastActivityAt: now,
          status: "WAITING",
          assignedEngine: null,
          assignedSlot: null,
          sessionLease: null,
        });
        this.metrics.queuedInterviews++;
        const position = this.waitingQueue.length;
        const totalActive = currentGroqActiveCount + currentMpActiveCount;
        return {
          status: "QUEUED",
          waitingStatus: "WAITING",
          ticketId,
          queuePosition: position,
          candidatesAhead: position - 1,
          queueTotal: this.waitingQueue.length,
          estimatedWaitSeconds: position * 45,
          dynamicCapacity: capacityEval,
          multiProviderCapacity: mpCapacityEval,
          message: totalActive > 0
            ? `All active interview slots (${totalActive}) are currently occupied. You have been added to the waiting queue (Position #${position}).`
            : `All interview slots are temporarily paused while AI capacity resets (Position #${position}). You will be admitted automatically as soon as capacity opens.`,
        };
      }

      // 7. Configurable Queue Capacity Reached
      this.metrics.rejectedQueueFull++;
      return {
        status: "QUEUE_FULL",
        activeCount: currentGroqActiveCount + currentMpActiveCount,
        dynamicActiveCap: effectiveGroqActiveLimit + mpCapacityEval.safeSlotCap,
        queueCount: this.waitingQueue.length,
        dynamicCapacity: capacityEval,
        message: "All interview slots and the waiting queue are currently full. Please try again in a few minutes.",
      };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Release active slot (Pool A or Pool B) & automatically admit oldest eligible FIFO candidate
   */
  async releaseInterviewSlot({ sessionId }) {
    await this.acquireLock();
    try {
      this.reapStaleSessions();
      const now = this.now();
      let freedSlotId = null;
      let freedEngine = null;
      let freedKeyIndex = null;

      for (const [slotId, sessionData] of this.activeSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          freedSlotId = slotId;
          freedEngine = ENGINE_TYPES.GROQ_LEGACY;
          freedKeyIndex = sessionData.assignedKeyIndex;
          this.activeSlots.set(slotId, null);
          this.metrics.completedInterviews++;
          break;
        }
      }

      if (!freedSlotId) {
        for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
          if (sessionData && sessionData.sessionId === sessionId) {
            freedSlotId = mpSlotId;
            freedEngine = ENGINE_TYPES.MULTI_PROVIDER;
            this.multiProviderSlots.set(mpSlotId, null);
            this.metrics.completedInterviews++;
            break;
          }
        }
      }

      this.admittedCandidates.delete(sessionId);

      if (!freedSlotId) {
        const qIdx = this.waitingQueue.findIndex((q) => q.sessionId === sessionId);
        if (qIdx !== -1) {
          this.waitingQueue.splice(qIdx, 1);
          return { released: true, removedFromQueue: true, message: "Removed from waiting queue." };
        }
        return { released: false, message: "Session was not holding an active slot." };
      }

      let nextAdmitted = null;
      if (freedEngine === ENGINE_TYPES.GROQ_LEGACY) {
        const keyState = this.keyStates.get(freedKeyIndex);
        const kStatus = keyState ? this.evaluateKeyStatus(freedKeyIndex, "llm") : "AVAILABLE";
        if (!keyState?.configured || (kStatus !== "DISABLED" && kStatus !== "ERROR")) {
          const nextCandidate = this._popOldestEligibleTicket(ENGINE_TYPES.GROQ_LEGACY);
          if (nextCandidate) {
            nextAdmitted = this._admitTicketToGroqSlot(freedSlotId, freedKeyIndex, nextCandidate, now);
          }
        }
        this.evaluateKeyStatus(freedKeyIndex);
      } else if (freedEngine === ENGINE_TYPES.MULTI_PROVIDER) {
        const mpEval = this.multiProviderRegistry.evaluateAdmissionCapacity({
          activeMultiProviderCount: this._countActiveMultiProviderSlots(),
          maxMultiProviderSlots: MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
        });
        if (mpEval.canAdmit) {
          const nextCandidate = this._popOldestEligibleTicket(ENGINE_TYPES.MULTI_PROVIDER);
          if (nextCandidate) {
            nextAdmitted = this._admitTicketToMultiProviderSlot(freedSlotId, nextCandidate, now);
          }
        }
      }

      // Ensure any remaining eligible free slot across EITHER pool drains FIFO waiting queue
      const extraPromoted = this._promoteWaitingQueueToFreeSlots(now);
      if (!nextAdmitted && extraPromoted.length > 0) {
        nextAdmitted = extraPromoted[0];
      }

      return {
        released: true,
        freedSlotId,
        freedEngine,
        freedKeyIndex,
        nextAdmitted,
        promoted: [nextAdmitted, ...extraPromoted.filter((p) => p !== nextAdmitted)].filter(Boolean),
      };
    } finally {
      this.releaseLock();
    }
  }

  async getQueueStatus(sessionId) {
    await this.acquireLock();
    try {
      const reapRes = this.reapStaleSessions();
      let mutated = Boolean(
        (reapRes?.reapedSlots?.length || 0) > 0 ||
          (reapRes?.autoAdmitted?.length || 0) > 0 ||
          (reapRes?.reapedQueueCount || 0) > 0
      );
      const now = this.now();
      const ACTIVITY_PERSIST_INTERVAL_MS = 15000;

      if (this.admittedCandidates.has(sessionId)) {
        const adm = this.admittedCandidates.get(sessionId);
        const admEngine = adm.engine || ENGINE_TYPES.GROQ_LEGACY;
        const slotMap = admEngine === ENGINE_TYPES.MULTI_PROVIDER ? this.multiProviderSlots : this.activeSlots;
        const slotData = slotMap.get(adm.slotId);
        if (slotData && slotData.sessionId === sessionId) {
          const prevSeen = slotData.lastActivityAt || 0;
          slotData.lastActivityAt = now;
          if (now - prevSeen >= ACTIVITY_PERSIST_INTERVAL_MS) mutated = true;
          this._lastQueueStatusMutated = mutated;
          return {
            status: "ADMITTED",
            engine: admEngine,
            slotId: adm.slotId,
            assignedKeyIndex: adm.keyIndex ?? null,
            ticketId: adm.ticketId || null,
            sessionLease: slotData.sessionLease || adm.sessionLease || null,
            message: "You have been admitted to an interview slot!",
          };
        }
        // Stale admission entry whose slot was already reaped/released
        this.admittedCandidates.delete(sessionId);
        mutated = true;
      }

      for (const [slotId, sessionData] of this.activeSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          const prevSeen = sessionData.lastActivityAt || 0;
          sessionData.lastActivityAt = now;
          if (now - prevSeen >= ACTIVITY_PERSIST_INTERVAL_MS) mutated = true;
          this._lastQueueStatusMutated = mutated;
          return {
            status: "ADMITTED",
            engine: ENGINE_TYPES.GROQ_LEGACY,
            slotId,
            assignedKeyIndex: sessionData.assignedKeyIndex,
            ticketId: sessionData.ticketId || null,
            sessionLease: sessionData.sessionLease || null,
            message: "Active interview slot confirmed.",
          };
        }
      }

      for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
        if (sessionData && sessionData.sessionId === sessionId) {
          const prevSeen = sessionData.lastActivityAt || 0;
          sessionData.lastActivityAt = now;
          if (now - prevSeen >= ACTIVITY_PERSIST_INTERVAL_MS) mutated = true;
          this._lastQueueStatusMutated = mutated;
          return {
            status: "ADMITTED",
            engine: ENGINE_TYPES.MULTI_PROVIDER,
            slotId: mpSlotId,
            assignedKeyIndex: null,
            ticketId: sessionData.ticketId || null,
            sessionLease: sessionData.sessionLease || null,
            message: "Active interview slot confirmed.",
          };
        }
      }

      const qIdx = this.waitingQueue.findIndex((q) => q.sessionId === sessionId);
      if (qIdx !== -1) {
        const prevSeen = this.waitingQueue[qIdx].lastActivityAt || 0;
        this.waitingQueue[qIdx].lastActivityAt = now;
        if (now - prevSeen >= ACTIVITY_PERSIST_INTERVAL_MS) mutated = true;
        this._lastQueueStatusMutated = mutated;
        const position = qIdx + 1;
        return {
          status: "QUEUED",
          waitingStatus: "WAITING",
          ticketId: this.waitingQueue[qIdx].ticketId || null,
          queuePosition: position,
          candidatesAhead: position - 1,
          queueTotal: this.waitingQueue.length,
          estimatedWaitSeconds: position * 45,
          message: `Position #${position} in waiting queue. Please remain on this screen.`,
        };
      }

      this._lastQueueStatusMutated = mutated;
      return {
        status: "NOT_FOUND",
        message: "No active slot or queue entry for this session.",
      };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Resolves slot assignment for a sessionId (also updates activity timestamp)
   */
  getSlotForSession(sessionId) {
    if (!sessionId) return null;
    for (const [slotId, sessionData] of this.activeSlots.entries()) {
      if (sessionData && sessionData.sessionId === sessionId) {
        sessionData.lastActivityAt = this.now();
        return {
          slotId,
          engine: ENGINE_TYPES.GROQ_LEGACY,
          assignedKeyIndex: sessionData.assignedKeyIndex,
        };
      }
    }
    for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
      if (sessionData && sessionData.sessionId === sessionId) {
        sessionData.lastActivityAt = this.now();
        return {
          slotId: mpSlotId,
          engine: ENGINE_TYPES.MULTI_PROVIDER,
          assignedKeyIndex: null,
        };
      }
    }
    return null;
  }

  /**
   * Determines execution plan for an interview slot & service type:
   * 1. Evaluates primary key (1..4) for requested serviceType ('llm' or 'whisper').
   * 2. If primary key is unavailable:
   *    - Marks notificationRequired = true BEFORE any fallback runs!
   *    - Checks if primary failed due to organization/project shared limit.
   *    - Only switches to reserved Backup Key 5 if Key 5 is NOT on the same blocked org/project
   *      and Key 5 itself is healthy.
   *    - Otherwise skips redundant Groq key rotation and routes directly to secondary fallback
   *      (Workers AI / deterministic rubric).
   */
  getExecutionKeyForSlot({ slotId = null, sessionId = null, assignedKeyIndex = null, serviceType = "llm" }) {
    let primaryKeyIdx = assignedKeyIndex;
    if (!primaryKeyIdx && sessionId) {
      const slotInfo = this.getSlotForSession(sessionId);
      if (slotInfo) {
        primaryKeyIdx = slotInfo.assignedKeyIndex;
      }
    }
    if (!primaryKeyIdx && slotId) {
      primaryKeyIdx = parseInt(String(slotId).replace("slot_", ""), 10);
    }
    if (!primaryKeyIdx || primaryKeyIdx < 1 || primaryKeyIdx > 4) {
      primaryKeyIdx = 1;
    }

    const primaryState = this.keyStates.get(primaryKeyIdx);
    const primaryStatus = this.evaluateKeyStatus(primaryKeyIdx, serviceType);
    const now = this.now();

    const isPrimaryUsable = primaryStatus === "AVAILABLE" || primaryStatus === "IN_USE";
    if (isPrimaryUsable) {
      return {
        keyIndex: primaryKeyIdx,
        primaryKeyIndex: primaryKeyIdx,
        isFallback: false,
        isBackupKey: false,
        skipGroqRotation: false,
        status: primaryStatus,
        notificationRequired: false,
        notificationMessage: null,
      };
    }

    // Primary key is in COOLDOWN, APPROACHING_LIMIT, DISABLED, or ERROR.
    // Notification MUST be prepared BEFORE fallback is attempted.
    this.metrics.fallbackNoticesIssued++;
    this.metrics.fallbackEvents++;

    const primaryScopeCheck = this.getScopeCooldownStatus(primaryKeyIdx, serviceType);
    const backupState = this.keyStates.get(5);
    const backupStatus = this.evaluateKeyStatus(5, serviceType);
    const backupScopeCheck = this.getScopeCooldownStatus(5, serviceType);

    const sharesBlockedOrgOrProject =
      primaryScopeCheck.blocked &&
      ((primaryScopeCheck.scope === "organization" && backupState?.organizationId === primaryScopeCheck.scopeId) ||
        (primaryScopeCheck.scope === "project" && backupState?.projectId === primaryScopeCheck.scopeId));

    if (sharesBlockedOrgOrProject || backupScopeCheck.blocked) {
      // Do NOT blindly try Key 5 when org/project quota is shared and exhausted!
      this.metrics.skippedOrgWideRotations++;
      return {
        keyIndex: null,
        primaryKeyIndex: primaryKeyIdx,
        isFallback: true,
        isBackupKey: false,
        skipGroqRotation: true,
        scopeBlocked: primaryScopeCheck.scope || backupScopeCheck.scope,
        status: "COOLDOWN",
        notificationRequired: true,
        notificationMessage: CANDIDATE_COOLDOWN_NOTIFICATION,
        fallbackType: "LOCAL_RUBRIC_WORKERS_AI",
        expectedResetSeconds: Math.max(
          5,
          Math.ceil(((primaryScopeCheck.maxUntil || backupScopeCheck.maxUntil) - now) / 1000)
        ),
      };
    }

    if (backupStatus === "AVAILABLE" || backupStatus === "IN_USE") {
      return {
        keyIndex: 5,
        primaryKeyIndex: primaryKeyIdx,
        isFallback: true,
        isBackupKey: true,
        skipGroqRotation: false,
        status: backupStatus,
        notificationRequired: true,
        notificationMessage: CANDIDATE_COOLDOWN_NOTIFICATION,
        fallbackType: "RESERVED_KEY_5",
      };
    }

    // Backup key 5 is also unavailable
    return {
      keyIndex: null,
      primaryKeyIndex: primaryKeyIdx,
      isFallback: true,
      isBackupKey: false,
      skipGroqRotation: true,
      status: backupStatus,
      notificationRequired: true,
      notificationMessage: CANDIDATE_COOLDOWN_NOTIFICATION,
      fallbackType: "LOCAL_RUBRIC_WORKERS_AI",
      expectedResetSeconds: Math.max(
        5,
        Math.ceil((this._maxActiveUntil(primaryState?.cooldowns, serviceType) - now) / 1000)
      ),
    };
  }

  _pruneExpiredReservationsAndLocks(now = this.now()) {
    for (const [resId, res] of this.pendingReservations.entries()) {
      if (!res || res.expiresAt <= now) {
        this.pendingReservations.delete(resId);
      }
    }
    for (const [interviewId, lock] of this.reportLocks.entries()) {
      if (!lock || lock.expiresAt <= now) {
        this.reportLocks.delete(interviewId);
      }
    }
    const hourAgo = now - 3600000;
    this.applicationUsageLogs = this.applicationUsageLogs.filter((l) => l.timestamp > hourAgo);
  }

  getEffectiveModelLimits(organizationId = "default_groq_org", model = "openai/gpt-oss-20b", serviceType = "llm") {
    const base =
      MODEL_PROVIDER_LIMITS[model] ||
      (serviceType === "whisper" ? DEFAULT_PROVIDER_LIMITS.whisper : DEFAULT_PROVIDER_LIMITS.llm);
    const observed = this.modelLimits.get(`${organizationId}:${model}`) || {};
    return {
      rpm: observed.rpm || base.rpm || DEFAULT_PROVIDER_LIMITS.llm.rpm,
      rph: observed.rph || base.rph || DEFAULT_PROVIDER_LIMITS.llm.rph,
      rpd: observed.rpd || base.rpd || DEFAULT_PROVIDER_LIMITS.llm.rpd,
      tpm: observed.tpm || base.tpm || DEFAULT_PROVIDER_LIMITS.llm.tpm,
      tpd: observed.tpd || base.tpd || DEFAULT_PROVIDER_LIMITS.llm.tpd,
      audioSecondsPerHour: base.audioSecondsPerHour || DEFAULT_PROVIDER_LIMITS.whisper.audioSecondsPerHour,
      audioSecondsPerDay: base.audioSecondsPerDay || DEFAULT_PROVIDER_LIMITS.whisper.audioSecondsPerDay,
    };
  }

  calculateOrganizationUsage(organizationId = "default_groq_org", serviceType = null) {
    const now = this.now();
    this._pruneExpiredReservationsAndLocks(now);
    const minuteAgo = now - 60000;
    const hourAgo = now - 3600000;
    const dayAgo = now - 86400000;

    let rpm = 0;
    let rph = 0;
    let rpd = 0;
    let tpm = 0;
    let tpd = 0;
    let ash = 0;
    let asd = 0;
    let reservedRpm = 0;
    let reservedTpm = 0;
    let reservedAudioSec = 0;

    for (const [kIdx, state] of this.keyStates.entries()) {
      if ((state.organizationId || "default_groq_org") !== organizationId) continue;
      this.pruneUsageLogs(kIdx);
      for (const log of state.usageLogs) {
        if (serviceType && log.service !== serviceType) continue;
        if (log.success === false) continue;
        if (log.timestamp > dayAgo) {
          rpd++;
          tpd += log.tokens || 0;
          asd += log.audioSeconds || 0;
          if (log.timestamp > hourAgo) {
            rph++;
            ash += log.audioSeconds || 0;
            if (log.timestamp > minuteAgo) {
              rpm++;
              tpm += log.tokens || 0;
            }
          }
        }
      }
    }

    for (const res of this.pendingReservations.values()) {
      if (res.organizationId === organizationId && (!serviceType || res.serviceType === serviceType)) {
        reservedRpm++;
        reservedTpm += res.estimatedTokens || 0;
        reservedAudioSec += res.estimatedAudioSeconds || 0;
      }
    }

    return {
      rpm: rpm + reservedRpm,
      rph: rph + reservedRpm,
      rpd: rpd + reservedRpm,
      tpm: tpm + reservedTpm,
      tpd: tpd + reservedTpm,
      ash: ash + reservedAudioSec,
      asd: asd + reservedAudioSec,
      reservedRpm,
      reservedTpm,
      reservedAudioSec,
    };
  }

  calculateApplicationHourlyUsage() {
    const now = this.now();
    this._pruneExpiredReservationsAndLocks(now);
    const hourAgo = now - 3600000;
    let requests = 0;
    let tokens = 0;

    for (const log of this.applicationUsageLogs) {
      if (log.timestamp > hourAgo) {
        requests++;
        tokens += log.tokens || 0;
      }
    }
    for (const res of this.pendingReservations.values()) {
      requests++;
      tokens += res.estimatedTokens || 0;
    }
    return {
      requests,
      tokens,
      hourlyRequestsLimit: this.applicationGuardrails.hourlyRequestsLimit,
      hourlyTokensLimit: this.applicationGuardrails.hourlyTokensLimit,
    };
  }

  /**
   * Checks & reserves per-key, organization-wide, model-specific, and application-hourly
   * capacity BEFORE sending a Groq request.
   * Priority tiers:
   * - live_evaluation / answer_save: full access up to safety threshold
   * - report_synthesis / studio_improvement: preserves liveReserveHeadroomRatio (25%)
   *   for active interview candidates and never steals reserved Key 5.
   */
  async reserveQuota({
    keyIndex = null,
    sessionId = null,
    slotId = null,
    assignedKeyIndex = null,
    serviceType = "llm",
    model = "openai/gpt-oss-20b",
    estimatedTokens = 600,
    priority = "live_evaluation",
    operationType = "evaluation",
    allowBackupKey = true,
  } = {}) {
    await this.acquireLock();
    try {
      const now = this.now();
      this._pruneExpiredReservationsAndLocks(now);

      const isBackgroundPriority =
        priority === "report_synthesis" || priority === "studio_improvement";
      const headroomFactor = isBackgroundPriority
        ? 1 - (this.applicationGuardrails.liveReserveHeadroomRatio || 0.25)
        : 1.0;

      // 1. Check application-wide hourly guardrail
      const hourlyUsage = this.calculateApplicationHourlyUsage();
      const maxHourlyReq = Math.floor(hourlyUsage.hourlyRequestsLimit * headroomFactor);
      const maxHourlyTok = Math.floor(hourlyUsage.hourlyTokensLimit * headroomFactor);
      if (hourlyUsage.requests + 1 > maxHourlyReq || hourlyUsage.tokens + estimatedTokens > maxHourlyTok) {
        this.metrics.hourlyGuardrailHits++;
        this.metrics.quotaReservationsDenied++;
        return {
          allowed: false,
          reason: "Application hourly usage guardrail reached; preserving headroom for live interviews.",
          fallbackRecommended: true,
          skipGroqRotation: true,
          retryAfterSeconds: 60,
          reservationId: null,
        };
      }

      // 2. Resolve candidate keys in priority order
      let candidateIndices = [];
      if (keyIndex && keyIndex >= 1 && keyIndex <= 5) {
        candidateIndices = [keyIndex];
      } else if (sessionId || slotId || assignedKeyIndex) {
        const plan = this.getExecutionKeyForSlot({
          slotId,
          sessionId,
          assignedKeyIndex,
          serviceType,
        });
        if (plan.keyIndex) candidateIndices.push(plan.keyIndex);
        if (allowBackupKey && !plan.skipGroqRotation && !candidateIndices.includes(5)) {
          candidateIndices.push(5);
        }
      } else {
        // Unbound calls (report synthesis / studio): check primary pool 1..4 only (reserve Key 5 for live interviews)
        for (let k = 1; k <= 4; k++) candidateIndices.push(k);
        if (allowBackupKey && !isBackgroundPriority) candidateIndices.push(5);
      }

      for (const kIdx of candidateIndices) {
        const state = this.keyStates.get(kIdx);
        if (!state) continue;
        if (isBackgroundPriority && state.isBackup && !keyIndex) continue;

        const keyStatus = this.evaluateKeyStatus(kIdx, serviceType);
        if (keyStatus === "DISABLED" || keyStatus === "ERROR" || keyStatus === "COOLDOWN") {
          continue;
        }
        if (isBackgroundPriority && keyStatus === "APPROACHING_LIMIT") {
          continue;
        }

        const orgId = state.organizationId || "default_groq_org";
        const orgScope = this.getScopeCooldownStatus(kIdx, serviceType);
        if (orgScope.blocked) continue;

        const orgUsage = this.calculateOrganizationUsage(orgId, serviceType);
        const effLimits = this.getEffectiveModelLimits(orgId, model, serviceType);
        const safetyRatio = DEFAULT_PROVIDER_LIMITS.safetyThresholdRatio * headroomFactor;

        if (serviceType === "llm" || serviceType === "tts") {
          const maxRpm = Math.max(1, Math.floor(effLimits.rpm * safetyRatio));
          const maxTpm = Math.max(500, Math.floor(effLimits.tpm * safetyRatio));
          const maxRpd = Math.max(1, Math.floor(effLimits.rpd * safetyRatio));
          const maxTpd = Math.max(1000, Math.floor(effLimits.tpd * safetyRatio));

          if (
            orgUsage.rpm + 1 > maxRpm ||
            orgUsage.tpm + estimatedTokens > maxTpm ||
            orgUsage.rpd + 1 > maxRpd ||
            orgUsage.tpd + estimatedTokens > maxTpd
          ) {
            continue;
          }

          if (serviceType === "llm") {
            // Respect provider-reported remaining headers (clearing headers past their reset window)
            const freshLimits = this._getFreshProviderLimits(state, now);
            const freshRemReq = freshLimits.remainingRequests;
            const freshRemTok = freshLimits.remainingTokens;
            const liveReqReserve = isBackgroundPriority ? 2 : 0;
            const liveTokReserve = isBackgroundPriority ? 2000 : 0;
            if (freshRemReq !== null && freshRemReq <= liveReqReserve) {
              continue;
            }
            if (freshRemTok !== null && freshRemTok < estimatedTokens + liveTokReserve) {
              continue;
            }
          }
        } else if (serviceType === "whisper") {
          const maxRpm = Math.max(1, Math.floor(effLimits.rpm * safetyRatio));
          const maxRpd = Math.max(1, Math.floor(effLimits.rpd * safetyRatio));
          const maxAsh = Math.max(60, Math.floor(effLimits.audioSecondsPerHour * safetyRatio));
          const maxAsd = Math.max(120, Math.floor(effLimits.audioSecondsPerDay * safetyRatio));
          const estAudio = Number(arguments[0]?.audioDurationSec || 25);

          if (
            orgUsage.rpm + 1 > maxRpm ||
            orgUsage.rpd + 1 > maxRpd ||
            orgUsage.ash + estAudio > maxAsh ||
            orgUsage.asd + estAudio > maxAsd
          ) {
            continue;
          }
        }

        // Eligible key found — create atomic reservation
        const reservationId = `qres_${now}_${kIdx}_${Math.random().toString(36).slice(2, 8)}`;
        this.pendingReservations.set(reservationId, {
          id: reservationId,
          keyIndex: kIdx,
          organizationId: orgId,
          serviceType,
          model,
          estimatedTokens: serviceType === "llm" ? Number(estimatedTokens) || 0 : 0,
          estimatedAudioSeconds: serviceType === "whisper" ? Number(arguments[0]?.audioDurationSec || 25) : 0,
          priority,
          operationType,
          createdAt: now,
          expiresAt: now + (this.applicationGuardrails.reservationTtlMs || 45000),
        });
        this.metrics.quotaReservationsGranted++;

        return {
          allowed: true,
          reservationId,
          keyIndex: kIdx,
          organizationId: orgId,
          isBackupKey: Boolean(state.isBackup),
          fallbackRecommended: false,
          skipGroqRotation: false,
        };
      }

      this.metrics.quotaReservationsDenied++;
      return {
        allowed: false,
        reason: "No Groq key within organization/model safety quota for this priority tier.",
        fallbackRecommended: true,
        skipGroqRotation: true,
        retryAfterSeconds: 30,
        reservationId: null,
      };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Reconciles a quota reservation against actual provider response & token usage.
   */
  async reconcileQuota({
    reservationId = null,
    keyIndex = null,
    status = 200,
    headers = null,
    errorBodyText = "",
    serviceType = "llm",
    model = "openai/gpt-oss-20b",
    actualTokens = null,
    audioSeconds = 0,
    priority = "live_evaluation",
    operationType = "evaluation",
  } = {}) {
    await this.acquireLock();
    try {
      let resolvedKeyIdx = keyIndex;
      let estimatedTokens = 0;

      if (reservationId && this.pendingReservations.has(reservationId)) {
        const res = this.pendingReservations.get(reservationId);
        resolvedKeyIdx = resolvedKeyIdx || res.keyIndex;
        estimatedTokens = res.estimatedTokens || 0;
        this.pendingReservations.delete(reservationId);
      }

      if (status === 0) {
        return { ok: true, released: true, keyIndex: resolvedKeyIdx };
      }

      const ok = status >= 200 && status < 300;
      const recordedTokens =
        actualTokens !== null && actualTokens !== undefined
          ? Number(actualTokens) || 0
          : ok
          ? estimatedTokens
          : 0;

      if (resolvedKeyIdx) {
        this.recordProviderResponse({
          keyIndex: resolvedKeyIdx,
          status,
          headers,
          errorBodyText,
          serviceType,
          model,
          tokens: recordedTokens,
          audioSeconds,
        });
      }

      this.applicationUsageLogs.push({
        timestamp: this.now(),
        operationType,
        priority,
        tokens: recordedTokens,
        success: ok,
      });

      return { ok: true, recordedTokens, keyIndex: resolvedKeyIdx };
    } finally {
      this.releaseLock();
    }
  }

  async acquireReportGenerationLock({ interviewId, lockOwner = "worker", ttlMs = null } = {}) {
    await this.acquireLock();
    try {
      const now = this.now();
      this._pruneExpiredReservationsAndLocks(now);
      const existing = this.reportLocks.get(interviewId);
      if (existing && existing.expiresAt > now) {
        this.metrics.reportGenerationLocksRejected++;
        return {
          acquired: false,
          holder: existing.lockOwner,
          expiresAt: existing.expiresAt,
        };
      }
      const lock = {
        interviewId,
        lockOwner,
        acquiredAt: now,
        expiresAt: now + (ttlMs || this.applicationGuardrails.reportLockTtlMs || 30000),
      };
      this.reportLocks.set(interviewId, lock);
      this.metrics.reportGenerationLocksGranted++;
      return { acquired: true, lock };
    } finally {
      this.releaseLock();
    }
  }

  async releaseReportGenerationLock({ interviewId } = {}) {
    await this.acquireLock();
    try {
      this.reportLocks.delete(interviewId);
      return { released: true };
    } finally {
      this.releaseLock();
    }
  }

  async recordReportJobStatus({
    interviewId,
    status = "processing",
    retryCount = 0,
    nextRetryAt = null,
    lastError = null,
  } = {}) {
    await this.acquireLock();
    try {
      const job = {
        interviewId,
        status,
        retryCount,
        nextRetryAt,
        lastError,
        updatedAt: this.now(),
      };
      this.reportJobs.set(interviewId, job);
      return job;
    } finally {
      this.releaseLock();
    }
  }

  getReportJobStatus(interviewId) {
    return this.reportJobs.get(interviewId) || null;
  }

  async checkAndRecordStudioRateLimit({ interviewId } = {}) {
    await this.acquireLock();
    try {
      const now = this.now();
      const hourAgo = now - 3600000;
      const limit = this.applicationGuardrails.studioMaxRequestsPerHourPerInterview || 20;
      const logs = (this.studioUsageByInterview.get(interviewId) || []).filter((ts) => ts > hourAgo);
      if (logs.length >= limit) {
        return {
          allowed: false,
          remaining: 0,
          limit,
          retryAfterSeconds: Math.max(10, Math.ceil((logs[0] + 3600000 - now) / 1000)),
        };
      }
      logs.push(now);
      this.studioUsageByInterview.set(interviewId, logs);
      return {
        allowed: true,
        remaining: Math.max(0, limit - logs.length),
        limit,
      };
    } finally {
      this.releaseLock();
    }
  }

  async reserveMultiProviderGemini(payload = {}) {
    await this.acquireLock();
    try {
      return this.multiProviderRegistry.reserveGeminiCall(payload);
    } finally {
      this.releaseLock();
    }
  }

  async reconcileMultiProviderGemini(payload = {}) {
    await this.acquireLock();
    try {
      return this.multiProviderRegistry.reconcileGeminiCall(payload);
    } finally {
      this.releaseLock();
    }
  }

  async reserveMultiProviderOpenRouter(payload = {}) {
    await this.acquireLock();
    try {
      return this.multiProviderRegistry.reserveOpenRouterCall(payload);
    } finally {
      this.releaseLock();
    }
  }

  async recordOpenRouterOutcome(payload = {}) {
    await this.acquireLock();
    try {
      return this.multiProviderRegistry.recordOpenRouterOutcome(payload);
    } finally {
      this.releaseLock();
    }
  }

  async reserveMultiProviderCloudflare(payload = {}) {
    await this.acquireLock();
    try {
      return this.multiProviderRegistry.reserveCloudflareCall(payload);
    } finally {
      this.releaseLock();
    }
  }

  async reconcileMultiProviderCloudflare(payload = {}) {
    await this.acquireLock();
    try {
      return this.multiProviderRegistry.reconcileCloudflareCall(payload);
    } finally {
      this.releaseLock();
    }
  }

  getSystemMetrics() {
    const reapRes = this.reapStaleSessions();
    this._lastMetricsMutated = Boolean(
      (reapRes?.reapedSlots?.length || 0) > 0 ||
        (reapRes?.autoAdmitted?.length || 0) > 0 ||
        (reapRes?.reapedQueueCount || 0) > 0
    );
    const now = this.now();

    const activeInterviews = [];
    for (const [slotId, sessionData] of this.activeSlots.entries()) {
      if (sessionData) {
        activeInterviews.push({
          slotId,
          engine: ENGINE_TYPES.GROQ_LEGACY,
          assignedKeyIndex: sessionData.assignedKeyIndex,
          maskedKey: `Key #${sessionData.assignedKeyIndex} (Slot ${sessionData.assignedKeyIndex})`,
          sessionId: sessionData.sessionId,
          candidateId: sessionData.candidateId,
          startedAt: sessionData.startedAt,
          lastActivityAt: sessionData.lastActivityAt,
          idleSeconds: Math.floor((now - (sessionData.lastActivityAt || sessionData.startedAt)) / 1000),
          durationSeconds: Math.floor((now - sessionData.startedAt) / 1000),
        });
      }
    }

    const activeMultiProviderInterviews = [];
    for (const [mpSlotId, sessionData] of this.multiProviderSlots.entries()) {
      if (sessionData) {
        activeMultiProviderInterviews.push({
          slotId: mpSlotId,
          engine: ENGINE_TYPES.MULTI_PROVIDER,
          assignedKeyIndex: null,
          sessionId: sessionData.sessionId,
          candidateId: sessionData.candidateId,
          startedAt: sessionData.startedAt,
          lastActivityAt: sessionData.lastActivityAt,
          idleSeconds: Math.floor((now - (sessionData.lastActivityAt || sessionData.startedAt)) / 1000),
          durationSeconds: Math.floor((now - sessionData.startedAt) / 1000),
        });
      }
    }

    const queueEntries = this.waitingQueue.map((q, idx) => ({
      ticketId: q.ticketId || null,
      position: idx + 1,
      candidatesAhead: idx,
      status: q.status || "WAITING",
      sessionId: q.sessionId,
      candidateId: q.candidateId,
      waitDurationSeconds: Math.floor((now - q.enqueuedAt) / 1000),
      idleSeconds: Math.floor((now - (q.lastActivityAt || q.enqueuedAt)) / 1000),
    }));

    const keyMetrics = [];
    for (let i = 1; i <= 5; i++) {
      const state = this.keyStates.get(i);
      this.evaluateKeyStatus(i);
      const usage = this.calculateRollingUsage(i);
      const cds = state.cooldowns;

      keyMetrics.push({
        index: i,
        role: KEY_ROLES[i - 1].role,
        label: KEY_ROLES[i - 1].label,
        isBackup: KEY_ROLES[i - 1].isBackup,
        configured: state.configured,
        organizationId: state.organizationId,
        projectId: state.projectId,
        status: state.status,
        reason: state.lastStatusReason,
        rollingUsage: usage,
        providerLimits: state.providerLimits,
        limits: DEFAULT_PROVIDER_LIMITS,
        cooldowns: {
          minuteActive: cds.minuteUntil > now,
          minuteRemainingSec: Math.max(0, Math.ceil((cds.minuteUntil - now) / 1000)),
          hourActive: cds.hourUntil > now,
          hourRemainingSec: Math.max(0, Math.ceil((cds.hourUntil - now) / 1000)),
          dayActive: cds.dayUntil > now,
          dayRemainingSec: Math.max(0, Math.ceil((cds.dayUntil - now) / 1000)),
          tokenMinuteActive: cds.tokenMinuteUntil > now,
          tokenMinuteRemainingSec: Math.max(0, Math.ceil((cds.tokenMinuteUntil - now) / 1000)),
          tokenDayActive: cds.tokenDayUntil > now,
          tokenDayRemainingSec: Math.max(0, Math.ceil((cds.tokenDayUntil - now) / 1000)),
          audioHourActive: cds.audioHourUntil > now,
          audioHourRemainingSec: Math.max(0, Math.ceil((cds.audioHourUntil - now) / 1000)),
          audioDayActive: cds.audioDayUntil > now,
          audioDayRemainingSec: Math.max(0, Math.ceil((cds.audioDayUntil - now) / 1000)),
        },
      });
    }

    const organizationScopes = [];
    for (const [orgId, orgEntry] of this.organizationCooldowns.entries()) {
      this._clearExpiredCooldowns(orgEntry.cooldowns, now);
      const reasons = this._collectActiveCooldownReasons(orgEntry.cooldowns, now, "all");
      organizationScopes.push({
        organizationId: orgId,
        active: reasons.length > 0,
        reasons,
        remainingSec: Math.max(0, Math.ceil((this._maxActiveUntil(orgEntry.cooldowns, "all") - now) / 1000)),
      });
    }

    const projectScopes = [];
    for (const [projectId, projEntry] of this.projectCooldowns.entries()) {
      this._clearExpiredCooldowns(projEntry.cooldowns, now);
      const reasons = this._collectActiveCooldownReasons(projEntry.cooldowns, now, "all");
      projectScopes.push({
        projectId,
        active: reasons.length > 0,
        reasons,
        remainingSec: Math.max(0, Math.ceil((this._maxActiveUntil(projEntry.cooldowns, "all") - now) / 1000)),
      });
    }

    const dynamicCapacity = this.computeDynamicActiveCapacity();
    const mpCapacity = this.multiProviderRegistry.evaluateAdmissionCapacity({
      activeMultiProviderCount: activeMultiProviderInterviews.length,
      maxMultiProviderSlots: MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
    });
    const combinedActive = activeInterviews.length + activeMultiProviderInterviews.length;

    return {
      timestamp: now,
      systemCapacity: {
        maxActive: MAX_TOTAL_ACTIVE_INTERVIEWS,
        maxGroqActive: MAX_ACTIVE_INTERVIEWS,
        maxMultiProviderActive: MAX_MULTI_PROVIDER_ACTIVE_INTERVIEWS,
        dynamicMaxActive: dynamicCapacity.safeActiveCap + mpCapacity.safeSlotCap,
        dynamicGroqMaxActive: dynamicCapacity.safeActiveCap,
        dynamicMultiProviderMaxActive: mpCapacity.safeSlotCap,
        currentActive: combinedActive,
        currentGroqActive: activeInterviews.length,
        currentMultiProviderActive: activeMultiProviderInterviews.length,
        maxQueue: this.maxQueueCapacity,
        currentQueue: queueEntries.length,
        totalConcurrentCapacity: MAX_TOTAL_ACTIVE_INTERVIEWS + this.maxQueueCapacity,
        dynamicConcurrency: dynamicCapacity,
        multiProviderCapacity: mpCapacity,
      },
      activeInterviews: [...activeInterviews, ...activeMultiProviderInterviews],
      activeGroqInterviews: activeInterviews,
      activeMultiProviderInterviews,
      waitingQueue: queueEntries,
      keyStates: keyMetrics,
      multiProviderRegistry: this.multiProviderRegistry.getSnapshotMetrics(),
      organizationLimits: organizationScopes,
      projectLimits: projectScopes,
      applicationHourlyUsage: this.calculateApplicationHourlyUsage(),
      activeReservationsCount: this.pendingReservations.size,
      activeReportLocksCount: this.reportLocks.size,
      reportJobsCount: this.reportJobs.size,
      totals: { ...this.metrics },
    };
  }
}

// Local / fallback singleton for standalone unit tests or non-DO environments
export const rateLimitManager = new CentralizedRateLimitAndQueueManager();

/**
 * Unified Coordinator Client:
 * Routes all coordination calls to the global Cloudflare Durable Object (INTERVIEW_COORDINATOR)
 * when running in Cloudflare Workers (ensuring atomic cross-instance coordination),
 * or falls back cleanly to the in-process rateLimitManager during local Node unit tests.
 */
export function getCoordinatorClient(env = null) {
  if (env?.INTERVIEW_COORDINATOR) {
    const doId = env.INTERVIEW_COORDINATOR.idFromName("global-interview-coordinator-v1");
    const stub = env.INTERVIEW_COORDINATOR.get(doId);

    const callDO = async (action, payload = {}) => {
      // Pass secret-presence flags + non-secret org/project metadata (NEVER passing raw key strings over DO RPC)
      const envMeta = {};
      for (let i = 1; i <= 5; i++) {
        envMeta[`GROQ_KEY_${i}_CONFIGURED`] = Boolean(env[`GROQ_API_KEY_${i}`] && String(env[`GROQ_API_KEY_${i}`]).trim());
        if (env[`GROQ_ORG_ID_${i}`]) envMeta[`GROQ_ORG_ID_${i}`] = env[`GROQ_ORG_ID_${i}`];
        if (env[`GROQ_PROJECT_ID_${i}`]) envMeta[`GROQ_PROJECT_ID_${i}`] = env[`GROQ_PROJECT_ID_${i}`];
      }
      if (env.GROQ_ORG_ID) envMeta.GROQ_ORG_ID = env.GROQ_ORG_ID;
      if (env.GROQ_PROJECT_ID) envMeta.GROQ_PROJECT_ID = env.GROQ_PROJECT_ID;
      if (env.MAX_QUEUE_CAPACITY !== undefined) envMeta.MAX_QUEUE_CAPACITY = env.MAX_QUEUE_CAPACITY;
      envMeta.multiProvider = buildMultiProviderEnvMeta(env);

      const res = await stub.fetch("https://coordinator.internal/rpc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload, envMeta }),
      });
      return await res.json();
    };

    return {
      isDistributed: true,
      requestInterviewSlot: (payload) => callDO("requestInterviewSlot", payload),
      releaseInterviewSlot: (payload) => callDO("releaseInterviewSlot", payload),
      getQueueStatus: (sessionId) => callDO("getQueueStatus", { sessionId }),
      heartbeat: (payload) => callDO("heartbeat", payload),
      updateSessionLease: (payload) => callDO("updateSessionLease", payload),
      getExecutionKeyForSlot: (payload) => callDO("getExecutionKeyForSlot", payload),
      recordProviderResponse: (payload) => callDO("recordProviderResponse", payload),
      triggerKeyCooldown: (payload) => callDO("triggerKeyCooldown", payload),
      markKeyError: (keyIndex, status, reason) => callDO("markKeyError", { keyIndex, status, reason }),
      reserveQuota: (payload) => callDO("reserveQuota", payload),
      reconcileQuota: (payload) => callDO("reconcileQuota", payload),
      reserveMultiProviderGemini: (payload) => callDO("reserveMultiProviderGemini", payload),
      reconcileMultiProviderGemini: (payload) => callDO("reconcileMultiProviderGemini", payload),
      reserveMultiProviderOpenRouter: (payload) => callDO("reserveMultiProviderOpenRouter", payload),
      recordOpenRouterOutcome: (payload) => callDO("recordOpenRouterOutcome", payload),
      reserveMultiProviderCloudflare: (payload) => callDO("reserveMultiProviderCloudflare", payload),
      reconcileMultiProviderCloudflare: (payload) => callDO("reconcileMultiProviderCloudflare", payload),
      acquireReportGenerationLock: (payload) => callDO("acquireReportGenerationLock", payload),
      releaseReportGenerationLock: (payload) => callDO("releaseReportGenerationLock", payload),
      recordReportJobStatus: (payload) => callDO("recordReportJobStatus", payload),
      getReportJobStatus: (interviewId) => callDO("getReportJobStatus", { interviewId }),
      checkAndRecordStudioRateLimit: (payload) => callDO("checkAndRecordStudioRateLimit", payload),
      checkAtomicBucket: (payload) => callDO("checkAtomicBucket", payload),
      claimClientInstance: (payload) => callDO("claimClientInstance", payload),
      releaseClientInstance: (payload) => callDO("releaseClientInstance", payload),
      recordIntegrityEventAtomic: (payload) => callDO("recordIntegrityEventAtomic", payload),
      recordIntegrityConsentAtomic: (payload) => callDO("recordIntegrityConsentAtomic", payload),
      setProctoringPolicyAtomic: (payload) => callDO("setProctoringPolicyAtomic", payload),
      updateIntegrityEventReviewAtomic: (payload) => callDO("updateIntegrityEventReviewAtomic", payload),
      purgeIntegrityEvidenceAtomic: (payload) => callDO("purgeIntegrityEvidenceAtomic", payload),
      getIntegrityStateAtomic: (sessionId) => callDO("getIntegrityStateAtomic", { sessionId }),
      getSystemMetrics: () => callDO("getSystemMetrics", {}),
      reapStaleSessions: () => callDO("reapStaleSessions", {}),
    };
  }

  // Fallback to local singleton (e.g., Node unit tests)
  rateLimitManager.syncEnvironmentMetadata(env);
  return {
    isDistributed: false,
    requestInterviewSlot: (payload) => rateLimitManager.requestInterviewSlot(payload),
    releaseInterviewSlot: (payload) => rateLimitManager.releaseInterviewSlot(payload),
    getQueueStatus: (sessionId) => rateLimitManager.getQueueStatus(sessionId),
    heartbeat: (payload) => rateLimitManager.heartbeat(payload),
    updateSessionLease: (payload) => rateLimitManager.updateSessionLease(payload),
    getExecutionKeyForSlot: (payload) => Promise.resolve(rateLimitManager.getExecutionKeyForSlot(payload)),
    recordProviderResponse: (payload) => {
      rateLimitManager.recordProviderResponse(payload);
      return Promise.resolve({ ok: true });
    },
    triggerKeyCooldown: (payload) => {
      rateLimitManager.triggerKeyCooldown(payload);
      return Promise.resolve({ ok: true });
    },
    markKeyError: (keyIndex, status, reason) => {
      rateLimitManager.markKeyError(keyIndex, status, reason);
      return Promise.resolve({ ok: true });
    },
    reserveQuota: (payload) => rateLimitManager.reserveQuota(payload),
    reconcileQuota: (payload) => rateLimitManager.reconcileQuota(payload),
    reserveMultiProviderGemini: (payload) => rateLimitManager.reserveMultiProviderGemini(payload),
    reconcileMultiProviderGemini: (payload) => rateLimitManager.reconcileMultiProviderGemini(payload),
    reserveMultiProviderOpenRouter: (payload) => rateLimitManager.reserveMultiProviderOpenRouter(payload),
    recordOpenRouterOutcome: (payload) => rateLimitManager.recordOpenRouterOutcome(payload),
    reserveMultiProviderCloudflare: (payload) => rateLimitManager.reserveMultiProviderCloudflare(payload),
    reconcileMultiProviderCloudflare: (payload) => rateLimitManager.reconcileMultiProviderCloudflare(payload),
    acquireReportGenerationLock: (payload) => rateLimitManager.acquireReportGenerationLock(payload),
    releaseReportGenerationLock: (payload) => rateLimitManager.releaseReportGenerationLock(payload),
    recordReportJobStatus: (payload) => rateLimitManager.recordReportJobStatus(payload),
    getReportJobStatus: (interviewId) => Promise.resolve(rateLimitManager.getReportJobStatus(interviewId)),
    checkAndRecordStudioRateLimit: (payload) => rateLimitManager.checkAndRecordStudioRateLimit(payload),
    checkAtomicBucket: (payload) => rateLimitManager.checkAtomicBucket(payload),
    claimClientInstance: (payload) => rateLimitManager.claimClientInstance(payload),
    releaseClientInstance: (payload) => rateLimitManager.releaseClientInstance(payload),
    recordIntegrityEventAtomic: (payload) => rateLimitManager.recordIntegrityEventAtomic(payload),
    recordIntegrityConsentAtomic: (payload) => rateLimitManager.recordIntegrityConsentAtomic(payload),
    setProctoringPolicyAtomic: (payload) => rateLimitManager.setProctoringPolicyAtomic(payload),
    updateIntegrityEventReviewAtomic: (payload) => rateLimitManager.updateIntegrityEventReviewAtomic(payload),
    purgeIntegrityEvidenceAtomic: (payload) => rateLimitManager.purgeIntegrityEvidenceAtomic(payload),
    getIntegrityStateAtomic: (sessionId) => Promise.resolve(rateLimitManager.getIntegrityStateAtomic(sessionId)),
    getSystemMetrics: () => Promise.resolve(rateLimitManager.getSystemMetrics()),
    reapStaleSessions: () => Promise.resolve(rateLimitManager.reapStaleSessions()),
  };
}
