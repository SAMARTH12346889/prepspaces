/**
 * Subscription Repository for PrepSpaces Backend.
 *
 * Primary backend: Cloudflare D1 (`env.SUBSCRIPTIONS_DB`, database `prepspaces-db`).
 * Fallback backend: Isolated, synchronous-atomic in-memory store for local Node
 * unit tests when no D1 binding is attached.
 *
 * Guarantees:
 * - Zero card details accepted or persisted.
 * - At most one active/trialing subscription per user.
 * - Unique `session_id` on `interview_usage_events` prevents duplicate deductions.
 * - Atomic conditional quota reservation prevents concurrent bursts from exceeding limits.
 * - Unique `(provider, provider_event_id)` prevents duplicate webhook processing.
 */

const ACTIVE_USAGE_STATUSES = new Set(["reserved", "consumed", "reconciled"]);

/**
 * Thrown whenever D1 (`env.SUBSCRIPTIONS_DB`) is required (production, staging,
 * or any non-test environment without explicit opt-in) and is missing or unusable.
 * Ensures deployed environments NEVER silently fall back to ephemeral memory.
 */
export class SubscriptionStorageError extends Error {
  constructor(message = "Subscription database binding (SUBSCRIPTIONS_DB) is not configured.") {
    super(message);
    this.name = "SubscriptionStorageError";
    this.code = "SUBSCRIPTION_STORAGE_UNAVAILABLE";
    this.status = 503;
  }
}

export function isDeployedEnvironment(env) {
  const e = String(env?.ENVIRONMENT || "").toLowerCase();
  return e === "production" || e === "staging";
}

export function isMemoryFallbackAllowed(env) {
  if (isDeployedEnvironment(env)) return false;
  const e = String(env?.ENVIRONMENT || "").toLowerCase();
  return e === "test" || env?.ALLOW_IN_MEMORY_SUBSCRIPTIONS === "true";
}

export function assertSubscriptionStorageAvailable(env) {
  if (hasD1Binding(env)) return "d1";
  if (isMemoryFallbackAllowed(env)) return "memory";
  throw new SubscriptionStorageError(
    isDeployedEnvironment(env)
      ? `SUBSCRIPTIONS_DB D1 binding is missing in ${env?.ENVIRONMENT} environment.`
      : "SUBSCRIPTIONS_DB D1 binding is missing. Bind local D1 via wrangler dev or set ENVIRONMENT=test."
  );
}

// Isolated in-memory stores keyed by env.PREPSPACES_DB (or fallback singleton for no-KV unit tests)
const memoryReposByKv = new WeakMap();
const fallbackMemoryRepo = createEmptyMemoryRepo();

function createEmptyMemoryRepo() {
  return {
    subscriptions: new Map(), // id -> row
    usageBySession: new Map(), // session_id -> row
    creditAdjustments: new Map(), // id -> row
    creditRefIndex: new Set(), // `${source}:${reference_id}`
    transactions: new Map(), // id -> row
    txProviderIndex: new Set(), // `${provider}:${provider_payment_id}`
    txIdempotencyIndex: new Set(), // idempotency_key
    webhooks: new Map(), // `${provider}:${provider_event_id}` -> row
  };
}

function getMemoryRepo(env) {
  if (!isMemoryFallbackAllowed(env)) {
    throw new SubscriptionStorageError(
      isDeployedEnvironment(env)
        ? `Refusing in-memory subscription storage in ${env?.ENVIRONMENT} environment.`
        : "SUBSCRIPTIONS_DB D1 binding is required outside test mode."
    );
  }
  const anchor = env?.PREPSPACES_DB;
  if (anchor && typeof anchor === "object") {
    let repo = memoryReposByKv.get(anchor);
    if (!repo) {
      repo = createEmptyMemoryRepo();
      memoryReposByKv.set(anchor, repo);
    }
    return repo;
  }
  return fallbackMemoryRepo;
}

export function resetMemorySubscriptionStore(env = null) {
  if (env?.PREPSPACES_DB && typeof env.PREPSPACES_DB === "object") {
    memoryReposByKv.delete(env.PREPSPACES_DB);
    return;
  }
  const repo = fallbackMemoryRepo;
  repo.subscriptions.clear();
  repo.usageBySession.clear();
  repo.creditAdjustments.clear();
  repo.creditRefIndex.clear();
  repo.transactions.clear();
  repo.txProviderIndex.clear();
  repo.txIdempotencyIndex.clear();
  repo.webhooks.clear();
}

export function hasD1Binding(env) {
  return Boolean(env?.SUBSCRIPTIONS_DB && typeof env.SUBSCRIPTIONS_DB.prepare === "function");
}

function safeJsonParse(raw, fallback = {}) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function sanitizeCardData(obj) {
  if (!obj || typeof obj !== "object") return {};
  const forbidden = /card|pan|cvv|cvc|expiry|exp_month|exp_year|number|iban|routing|account_number/i;
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (forbidden.test(k)) continue;
    clean[k] = v;
  }
  return clean;
}

function genId(prefix) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

// ---------------------------------------------------------------------------
// SUBSCRIPTIONS
// ---------------------------------------------------------------------------

/**
 * Returns the latest active/trialing/most-recent subscription row for a user.
 * Automatically marks expired active/trialing subscriptions as `expired` when detected.
 */
export async function getCurrentSubscriptionRecord(userId, env, nowMs = Date.now()) {
  if (!userId) return null;
  const nowIso = new Date(nowMs).toISOString();

  if (hasD1Binding(env)) {
    const db = env.SUBSCRIPTIONS_DB;
    const active = await db
      .prepare(
        `SELECT * FROM user_subscriptions
         WHERE user_id = ? AND status IN ('active', 'trialing')
         ORDER BY current_period_start DESC
         LIMIT 1`
      )
      .bind(userId)
      .first();

    if (active) {
      if (active.current_period_end && Date.parse(active.current_period_end) <= nowMs) {
        await db
          .prepare(
            `UPDATE user_subscriptions
             SET status = 'expired', updated_at = ?
             WHERE id = ? AND status IN ('active', 'trialing')`
          )
          .bind(nowIso, active.id)
          .run();
        return { ...active, status: "expired", updated_at: nowIso };
      }
      return active;
    }

    // Return latest non-active record so entitlement status accurately reports expired/revoked/cancelled
    return await db
      .prepare(
        `SELECT * FROM user_subscriptions
         WHERE user_id = ?
         ORDER BY updated_at DESC, created_at DESC
         LIMIT 1`
      )
      .bind(userId)
      .first();
  }

  const repo = getMemoryRepo(env);
  const allForUser = Array.from(repo.subscriptions.values())
    .filter((s) => s.user_id === userId)
    .sort((a, b) => Date.parse(b.updated_at || b.created_at) - Date.parse(a.updated_at || a.created_at));

  const active = allForUser.find((s) => s.status === "active" || s.status === "trialing");
  if (active) {
    if (active.current_period_end && Date.parse(active.current_period_end) <= nowMs) {
      active.status = "expired";
      active.updated_at = nowIso;
    }
    return { ...active };
  }
  return allForUser[0] ? { ...allForUser[0] } : null;
}

export async function upsertUserSubscription(sub, env, nowMs = Date.now()) {
  if (!sub?.user_id || !sub?.plan_code) {
    throw new Error("user_id and plan_code are required for subscription persistence");
  }
  const nowIso = new Date(nowMs).toISOString();
  const row = {
    id: sub.id || genId("sub"),
    user_id: String(sub.user_id),
    plan_code: sub.plan_code === "premium" ? "premium" : "basic",
    status: sub.status || "active",
    billing_interval: sub.billing_interval || "none",
    region: sub.region || null,
    currency: sub.currency || null,
    provider: sub.provider || "none",
    provider_customer_id: sub.provider_customer_id || null,
    provider_subscription_id: sub.provider_subscription_id || null,
    current_period_start: sub.current_period_start || nowIso,
    current_period_end: sub.current_period_end || null,
    cancel_at_period_end: sub.cancel_at_period_end ? 1 : 0,
    cancelled_at: sub.cancelled_at || null,
    is_test_grant: sub.is_test_grant ? 1 : 0,
    metadata_json: JSON.stringify(sanitizeCardData(safeJsonParse(sub.metadata_json || sub.metadata, {}))),
    created_at: sub.created_at || nowIso,
    updated_at: nowIso,
  };

  if (hasD1Binding(env)) {
    const db = env.SUBSCRIPTIONS_DB;
    const isActivating = row.status === "active" || row.status === "trialing";
    if (isActivating) {
      // Close any previous active/trialing subscription for this user to satisfy unique partial index
      await db
        .prepare(
          `UPDATE user_subscriptions
           SET status = 'revoked', updated_at = ?
           WHERE user_id = ? AND status IN ('active', 'trialing') AND id != ?`
        )
        .bind(nowIso, row.user_id, row.id)
        .run();
    }
    await db
      .prepare(
        `INSERT INTO user_subscriptions (
          id, user_id, plan_code, status, billing_interval, region, currency,
          provider, provider_customer_id, provider_subscription_id,
          current_period_start, current_period_end, cancel_at_period_end,
          cancelled_at, is_test_grant, metadata_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          plan_code = excluded.plan_code,
          status = excluded.status,
          billing_interval = excluded.billing_interval,
          region = excluded.region,
          currency = excluded.currency,
          provider = excluded.provider,
          provider_customer_id = excluded.provider_customer_id,
          provider_subscription_id = excluded.provider_subscription_id,
          current_period_start = excluded.current_period_start,
          current_period_end = excluded.current_period_end,
          cancel_at_period_end = excluded.cancel_at_period_end,
          cancelled_at = excluded.cancelled_at,
          is_test_grant = excluded.is_test_grant,
          metadata_json = excluded.metadata_json,
          updated_at = excluded.updated_at`
      )
      .bind(
        row.id,
        row.user_id,
        row.plan_code,
        row.status,
        row.billing_interval,
        row.region,
        row.currency,
        row.provider,
        row.provider_customer_id,
        row.provider_subscription_id,
        row.current_period_start,
        row.current_period_end,
        row.cancel_at_period_end,
        row.cancelled_at,
        row.is_test_grant,
        row.metadata_json,
        row.created_at,
        row.updated_at
      )
      .run();
    return row;
  }

  const repo = getMemoryRepo(env);
  if (row.status === "active" || row.status === "trialing") {
    for (const existing of repo.subscriptions.values()) {
      if (
        existing.user_id === row.user_id &&
        existing.id !== row.id &&
        (existing.status === "active" || existing.status === "trialing")
      ) {
        existing.status = "revoked";
        existing.updated_at = nowIso;
      }
    }
  }
  repo.subscriptions.set(row.id, { ...row });
  return row;
}

export async function revokeActiveSubscriptions(userId, env, { reason = "revoked", nowMs = Date.now() } = {}) {
  const nowIso = new Date(nowMs).toISOString();
  if (hasD1Binding(env)) {
    const db = env.SUBSCRIPTIONS_DB;
    const res = await db
      .prepare(
        `UPDATE user_subscriptions
         SET status = 'revoked', cancelled_at = ?, updated_at = ?,
             metadata_json = json_set(COALESCE(metadata_json, '{}'), '$.revokeReason', ?)
         WHERE user_id = ? AND status IN ('active', 'trialing')`
      )
      .bind(nowIso, nowIso, String(reason).slice(0, 200), userId)
      .run();
    return { revokedCount: res?.meta?.changes ?? 0 };
  }

  const repo = getMemoryRepo(env);
  let count = 0;
  for (const existing of repo.subscriptions.values()) {
    if (existing.user_id === userId && (existing.status === "active" || existing.status === "trialing")) {
      const meta = safeJsonParse(existing.metadata_json, {});
      meta.revokeReason = String(reason).slice(0, 200);
      existing.status = "revoked";
      existing.cancelled_at = nowIso;
      existing.metadata_json = JSON.stringify(meta);
      existing.updated_at = nowIso;
      count++;
    }
  }
  return { revokedCount: count };
}

// ---------------------------------------------------------------------------
// INTERVIEW USAGE LEDGER & ATOMIC QUOTA RESERVATION
// ---------------------------------------------------------------------------

export async function getUsageEventBySession(sessionId, env) {
  if (!sessionId) return null;
  if (hasD1Binding(env)) {
    return await env.SUBSCRIPTIONS_DB
      .prepare(`SELECT * FROM interview_usage_events WHERE session_id = ? LIMIT 1`)
      .bind(sessionId)
      .first();
  }
  const repo = getMemoryRepo(env);
  const found = repo.usageBySession.get(sessionId);
  return found ? { ...found } : null;
}

export async function getUsageCounts({ userId, periodKey, dayKey }, env) {
  if (!userId) return { periodUsed: 0, dayUsed: 0 };

  if (hasD1Binding(env)) {
    const db = env.SUBSCRIPTIONS_DB;
    const [periodRow, dayRow] = await Promise.all([
      db
        .prepare(
          `SELECT COALESCE(SUM(credits_used), 0) AS used
           FROM interview_usage_events
           WHERE user_id = ? AND period_key = ? AND status IN ('reserved', 'consumed', 'reconciled')`
        )
        .bind(userId, periodKey)
        .first(),
      dayKey
        ? db
            .prepare(
              `SELECT COALESCE(SUM(credits_used), 0) AS used
               FROM interview_usage_events
               WHERE user_id = ? AND day_key = ? AND status IN ('reserved', 'consumed', 'reconciled')`
            )
            .bind(userId, dayKey)
            .first()
        : Promise.resolve({ used: 0 }),
    ]);
    return {
      periodUsed: Number(periodRow?.used || 0),
      dayUsed: Number(dayRow?.used || 0),
    };
  }

  const repo = getMemoryRepo(env);
  let periodUsed = 0;
  let dayUsed = 0;
  for (const ev of repo.usageBySession.values()) {
    if (ev.user_id !== userId || !ACTIVE_USAGE_STATUSES.has(ev.status)) continue;
    const c = Number(ev.credits_used ?? 1);
    if (ev.period_key === periodKey) periodUsed += c;
    if (dayKey && ev.day_key === dayKey) dayUsed += c;
  }
  return { periodUsed, dayUsed };
}

export async function listUserUsageEvents(userId, env, limit = 50) {
  const safeLimit = Math.max(1, Math.min(200, Number(limit) || 50));
  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `SELECT id, user_id, session_id, plan_code, experience_level, status,
                period_key, day_key, credits_used, reserved_at, consumed_at,
                released_at, release_reason, reconciled_from_legacy
         FROM interview_usage_events
         WHERE user_id = ?
         ORDER BY reserved_at DESC
         LIMIT ?`
      )
      .bind(userId, safeLimit)
      .all();
    return Array.isArray(res?.results) ? res.results : [];
  }
  const repo = getMemoryRepo(env);
  return Array.from(repo.usageBySession.values())
    .filter((ev) => ev.user_id === userId)
    .sort((a, b) => Date.parse(b.reserved_at) - Date.parse(a.reserved_at))
    .slice(0, safeLimit)
    .map((ev) => ({ ...ev }));
}

export async function insertReconciledUsageIfMissing(event, env) {
  if (!event?.session_id || !event?.user_id) return false;
  const nowIso = event.reserved_at || new Date().toISOString();
  const row = {
    id: event.id || genId("use"),
    user_id: String(event.user_id),
    session_id: String(event.session_id),
    plan_code: event.plan_code === "premium" ? "premium" : "basic",
    experience_level: event.experience_level || "beginner",
    status: "reconciled",
    period_key: String(event.period_key),
    day_key: String(event.day_key),
    credits_used: 1,
    reserved_at: nowIso,
    consumed_at: nowIso,
    released_at: null,
    release_reason: null,
    reconciled_from_legacy: 1,
    metadata_json: JSON.stringify(sanitizeCardData(event.metadata || { source: "legacy_kv_reconciliation" })),
    created_at: nowIso,
    updated_at: nowIso,
  };

  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `INSERT OR IGNORE INTO interview_usage_events (
          id, user_id, session_id, plan_code, experience_level, status,
          period_key, day_key, credits_used, reserved_at, consumed_at,
          released_at, release_reason, reconciled_from_legacy, metadata_json,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1, ?, ?, ?)`
      )
      .bind(
        row.id,
        row.user_id,
        row.session_id,
        row.plan_code,
        row.experience_level,
        row.status,
        row.period_key,
        row.day_key,
        row.credits_used,
        row.reserved_at,
        row.consumed_at,
        row.metadata_json,
        row.created_at,
        row.updated_at
      )
      .run();
    return Boolean((res?.meta?.changes ?? 0) > 0);
  }

  const repo = getMemoryRepo(env);
  if (repo.usageBySession.has(row.session_id)) return false;
  repo.usageBySession.set(row.session_id, row);
  return true;
}

/**
 * Atomically checks both period quota and optional daily quota and inserts a `reserved` usage row.
 * - If `sessionId` already has an active row (`reserved` / `consumed` / `reconciled`), returns idempotent success.
 * - If `sessionId` was previously `released` (failed technical start), allows retry by re-reserving ONLY if quota permits.
 * - In D1, uses a single atomic conditional SQL statement (`INSERT ... SELECT ... WHERE`) so concurrent Worker isolates cannot overspend.
 */
export async function atomicReserveUsageEvent(
  {
    userId,
    sessionId,
    planCode,
    experienceLevel,
    periodKey,
    dayKey,
    periodLimit,
    dailyLimit = null,
    metadata = {},
    nowMs = Date.now(),
  },
  env
) {
  const nowIso = new Date(nowMs).toISOString();
  const safeMeta = JSON.stringify(sanitizeCardData(metadata));

  if (hasD1Binding(env)) {
    const db = env.SUBSCRIPTIONS_DB;
    const existing = await getUsageEventBySession(sessionId, env);
    if (existing && ACTIVE_USAGE_STATUSES.has(existing.status)) {
      return { reserved: true, alreadyCharged: true, event: existing };
    }

    const rowId = existing?.id || genId("use");

    if (existing && existing.status === "released") {
      // Atomic re-claim of a previously released reservation only when quota allows
      const res = await db
        .prepare(
          `UPDATE interview_usage_events
           SET status = 'reserved',
               plan_code = ?,
               experience_level = ?,
               period_key = ?,
               day_key = ?,
               credits_used = 1,
               reserved_at = ?,
               released_at = NULL,
               release_reason = NULL,
               metadata_json = ?,
               updated_at = ?
           WHERE session_id = ?
             AND status = 'released'
             AND (
               SELECT COALESCE(SUM(credits_used), 0)
               FROM interview_usage_events
               WHERE user_id = ? AND period_key = ? AND status IN ('reserved', 'consumed', 'reconciled')
             ) < ?
             AND (
               ? IS NULL OR (
                 SELECT COALESCE(SUM(credits_used), 0)
                 FROM interview_usage_events
                 WHERE user_id = ? AND day_key = ? AND status IN ('reserved', 'consumed', 'reconciled')
               ) < ?
             )`
        )
        .bind(
          planCode,
          experienceLevel,
          periodKey,
          dayKey,
          nowIso,
          safeMeta,
          nowIso,
          sessionId,
          userId,
          periodKey,
          periodLimit,
          dailyLimit,
          userId,
          dayKey,
          dailyLimit
        )
        .run();

      if ((res?.meta?.changes ?? 0) > 0) {
        const updated = await getUsageEventBySession(sessionId, env);
        return { reserved: true, alreadyCharged: false, event: updated };
      }
    } else {
      const res = await db
        .prepare(
          `INSERT OR IGNORE INTO interview_usage_events (
            id, user_id, session_id, plan_code, experience_level, status,
            period_key, day_key, credits_used, reserved_at, consumed_at,
            released_at, release_reason, reconciled_from_legacy, metadata_json,
            created_at, updated_at
          )
          SELECT ?, ?, ?, ?, ?, 'reserved', ?, ?, 1, ?, NULL, NULL, NULL, 0, ?, ?, ?
          WHERE (
            SELECT COALESCE(SUM(credits_used), 0)
            FROM interview_usage_events
            WHERE user_id = ? AND period_key = ? AND status IN ('reserved', 'consumed', 'reconciled')
          ) < ?
          AND (
            ? IS NULL OR (
              SELECT COALESCE(SUM(credits_used), 0)
              FROM interview_usage_events
              WHERE user_id = ? AND day_key = ? AND status IN ('reserved', 'consumed', 'reconciled')
            ) < ?
          )`
        )
        .bind(
          rowId,
          userId,
          sessionId,
          planCode,
          experienceLevel,
          periodKey,
          dayKey,
          nowIso,
          safeMeta,
          nowIso,
          nowIso,
          userId,
          periodKey,
          periodLimit,
          dailyLimit,
          userId,
          dayKey,
          dailyLimit
        )
        .run();

      if ((res?.meta?.changes ?? 0) > 0) {
        const inserted = await getUsageEventBySession(sessionId, env);
        return { reserved: true, alreadyCharged: false, event: inserted };
      }
    }

    // Either a duplicate concurrent call won the UNIQUE(session_id) race OR a limit was hit
    const after = await getUsageEventBySession(sessionId, env);
    if (after && ACTIVE_USAGE_STATUSES.has(after.status)) {
      return { reserved: true, alreadyCharged: true, event: after };
    }
    const counts = await getUsageCounts({ userId, periodKey, dayKey }, env);
    if (dailyLimit !== null && counts.dayUsed >= dailyLimit) {
      return { reserved: false, reason: "DAILY_LIMIT_REACHED", counts };
    }
    return { reserved: false, reason: "MONTHLY_LIMIT_REACHED", counts };
  }

  // Synchronous (no await!) atomic memory check-and-insert so Promise.all bursts never race
  const repo = getMemoryRepo(env);
  const existing = repo.usageBySession.get(sessionId);
  if (existing && ACTIVE_USAGE_STATUSES.has(existing.status)) {
    return { reserved: true, alreadyCharged: true, event: { ...existing } };
  }

  let periodUsed = 0;
  let dayUsed = 0;
  for (const ev of repo.usageBySession.values()) {
    if (ev.user_id !== userId || !ACTIVE_USAGE_STATUSES.has(ev.status)) continue;
    const c = Number(ev.credits_used ?? 1);
    if (ev.period_key === periodKey) periodUsed += c;
    if (ev.day_key === dayKey) dayUsed += c;
  }

  if (dailyLimit !== null && dayUsed >= dailyLimit) {
    return { reserved: false, reason: "DAILY_LIMIT_REACHED", counts: { periodUsed, dayUsed } };
  }
  if (periodUsed >= periodLimit) {
    return { reserved: false, reason: "MONTHLY_LIMIT_REACHED", counts: { periodUsed, dayUsed } };
  }

  const row = {
    id: existing?.id || genId("use"),
    user_id: userId,
    session_id: sessionId,
    plan_code: planCode,
    experience_level: experienceLevel,
    status: "reserved",
    period_key: periodKey,
    day_key: dayKey,
    credits_used: 1,
    reserved_at: nowIso,
    consumed_at: null,
    released_at: null,
    release_reason: null,
    reconciled_from_legacy: 0,
    metadata_json: safeMeta,
    created_at: existing?.created_at || nowIso,
    updated_at: nowIso,
  };
  repo.usageBySession.set(sessionId, row);
  return { reserved: true, alreadyCharged: false, event: { ...row } };
}

export async function markUsageConsumed(sessionId, env, nowMs = Date.now()) {
  if (!sessionId) return null;
  const nowIso = new Date(nowMs).toISOString();

  if (hasD1Binding(env)) {
    await env.SUBSCRIPTIONS_DB
      .prepare(
        `UPDATE interview_usage_events
         SET status = CASE WHEN status = 'reconciled' THEN 'reconciled' ELSE 'consumed' END,
             consumed_at = COALESCE(consumed_at, ?),
             updated_at = ?
         WHERE session_id = ? AND status IN ('reserved', 'consumed', 'reconciled')`
      )
      .bind(nowIso, nowIso, sessionId)
      .run();
    return await getUsageEventBySession(sessionId, env);
  }

  const repo = getMemoryRepo(env);
  const ev = repo.usageBySession.get(sessionId);
  if (!ev || ev.status === "released") return ev ? { ...ev } : null;
  if (ev.status === "reserved") ev.status = "consumed";
  ev.consumed_at = ev.consumed_at || nowIso;
  ev.updated_at = nowIso;
  return { ...ev };
}

export async function markUsageReleased(sessionId, env, { reason = "start_failed", nowMs = Date.now() } = {}) {
  if (!sessionId) return null;
  const nowIso = new Date(nowMs).toISOString();
  const safeReason = String(reason || "start_failed").slice(0, 200);

  if (hasD1Binding(env)) {
    await env.SUBSCRIPTIONS_DB
      .prepare(
        `UPDATE interview_usage_events
         SET status = 'released',
             released_at = COALESCE(released_at, ?),
             release_reason = ?,
             updated_at = ?
         WHERE session_id = ? AND status IN ('reserved', 'consumed')`
      )
      .bind(nowIso, safeReason, nowIso, sessionId)
      .run();
    return await getUsageEventBySession(sessionId, env);
  }

  const repo = getMemoryRepo(env);
  const ev = repo.usageBySession.get(sessionId);
  if (!ev || ev.status === "reconciled") return ev ? { ...ev } : null;
  ev.status = "released";
  ev.released_at = ev.released_at || nowIso;
  ev.release_reason = safeReason;
  ev.updated_at = nowIso;
  return { ...ev };
}

/**
 * Returns `reserved` usage events older than `cutoffIso` for safe crash recovery.
 */
export async function listExpiredReservedUsageEvents(userId, cutoffIso, env, limit = 50) {
  if (!userId || !cutoffIso) return [];
  const safeLimit = Math.max(1, Math.min(200, Number(limit) || 50));

  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `SELECT * FROM interview_usage_events
         WHERE user_id = ? AND status = 'reserved' AND reserved_at <= ?
         ORDER BY reserved_at ASC
         LIMIT ?`
      )
      .bind(userId, cutoffIso, safeLimit)
      .all();
    return Array.isArray(res?.results) ? res.results : [];
  }

  const repo = getMemoryRepo(env);
  const cutoffMs = Date.parse(cutoffIso);
  return Array.from(repo.usageBySession.values())
    .filter((ev) => ev.user_id === userId && ev.status === "reserved" && Date.parse(ev.reserved_at) <= cutoffMs)
    .sort((a, b) => Date.parse(a.reserved_at) - Date.parse(b.reserved_at))
    .slice(0, safeLimit)
    .map((ev) => ({ ...ev }));
}

/**
 * Atomically resolves a stale `reserved` row strictly guarded by `WHERE status = 'reserved'`
 * so concurrent recovery calls never overwrite an already-consumed or released event.
 */
export async function resolveAbandonedReservation(
  { sessionId, action, consumedAtIso = null, releaseReason = "abandoned_reservation_expired", nowMs = Date.now() },
  env
) {
  if (!sessionId || (action !== "consume" && action !== "release")) return false;
  const nowIso = new Date(nowMs).toISOString();
  const safeReason = String(releaseReason || "abandoned_reservation_expired").slice(0, 200);

  if (hasD1Binding(env)) {
    const res =
      action === "consume"
        ? await env.SUBSCRIPTIONS_DB
            .prepare(
              `UPDATE interview_usage_events
               SET status = 'consumed',
                   consumed_at = COALESCE(consumed_at, ?),
                   updated_at = ?
               WHERE session_id = ? AND status = 'reserved'`
            )
            .bind(consumedAtIso || nowIso, nowIso, sessionId)
            .run()
        : await env.SUBSCRIPTIONS_DB
            .prepare(
              `UPDATE interview_usage_events
               SET status = 'released',
                   released_at = COALESCE(released_at, ?),
                   release_reason = ?,
                   updated_at = ?
               WHERE session_id = ? AND status = 'reserved'`
            )
            .bind(nowIso, safeReason, nowIso, sessionId)
            .run();
    return Boolean((res?.meta?.changes ?? 0) > 0);
  }

  const repo = getMemoryRepo(env);
  const ev = repo.usageBySession.get(sessionId);
  if (!ev || ev.status !== "reserved") return false;
  if (action === "consume") {
    ev.status = "consumed";
    ev.consumed_at = ev.consumed_at || consumedAtIso || nowIso;
  } else {
    ev.status = "released";
    ev.released_at = ev.released_at || nowIso;
    ev.release_reason = safeReason;
  }
  ev.updated_at = nowIso;
  return true;
}

// ---------------------------------------------------------------------------
// CREDIT ADJUSTMENTS
// ---------------------------------------------------------------------------

export async function getCreditAdjustmentsTotal({ userId, periodKey, nowMs = Date.now() }, env) {
  if (!userId || !periodKey) return 0;
  const nowIso = new Date(nowMs).toISOString();

  if (hasD1Binding(env)) {
    const row = await env.SUBSCRIPTIONS_DB
      .prepare(
        `SELECT COALESCE(SUM(delta), 0) AS total
         FROM interview_credit_adjustments
         WHERE user_id = ? AND period_key = ?
           AND (expires_at IS NULL OR expires_at > ?)`
      )
      .bind(userId, periodKey, nowIso)
      .first();
    return Number(row?.total || 0);
  }

  const repo = getMemoryRepo(env);
  let total = 0;
  for (const adj of repo.creditAdjustments.values()) {
    if (adj.user_id !== userId || adj.period_key !== periodKey) continue;
    if (adj.expires_at && Date.parse(adj.expires_at) <= nowMs) continue;
    total += Number(adj.delta || 0);
  }
  return total;
}

export async function addCreditAdjustment(adj, env, nowMs = Date.now()) {
  const nowIso = new Date(nowMs).toISOString();
  const row = {
    id: adj.id || genId("cadj"),
    user_id: String(adj.user_id),
    period_key: String(adj.period_key),
    delta: Math.trunc(Number(adj.delta || 0)),
    reason: String(adj.reason || "manual_adjustment").slice(0, 240),
    source: String(adj.source || "dev_test").slice(0, 64),
    reference_id: adj.reference_id ? String(adj.reference_id).slice(0, 128) : null,
    created_by: adj.created_by ? String(adj.created_by).slice(0, 128) : null,
    expires_at: adj.expires_at || null,
    created_at: nowIso,
  };

  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `INSERT OR IGNORE INTO interview_credit_adjustments (
          id, user_id, period_key, delta, reason, source, reference_id, created_by, expires_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        row.id,
        row.user_id,
        row.period_key,
        row.delta,
        row.reason,
        row.source,
        row.reference_id,
        row.created_by,
        row.expires_at,
        row.created_at
      )
      .run();
    return { created: Boolean((res?.meta?.changes ?? 0) > 0), adjustment: row };
  }

  const repo = getMemoryRepo(env);
  const refKey = row.reference_id ? `${row.source}:${row.reference_id}` : null;
  if (refKey && repo.creditRefIndex.has(refKey)) {
    return { created: false, adjustment: row };
  }
  if (refKey) repo.creditRefIndex.add(refKey);
  repo.creditAdjustments.set(row.id, row);
  return { created: true, adjustment: row };
}

export async function listUserCreditAdjustments(userId, env, limit = 50) {
  const safeLimit = Math.max(1, Math.min(200, Number(limit) || 50));
  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `SELECT * FROM interview_credit_adjustments
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT ?`
      )
      .bind(userId, safeLimit)
      .all();
    return Array.isArray(res?.results) ? res.results : [];
  }
  const repo = getMemoryRepo(env);
  return Array.from(repo.creditAdjustments.values())
    .filter((a) => a.user_id === userId)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, safeLimit)
    .map((a) => ({ ...a }));
}

// ---------------------------------------------------------------------------
// PAYMENT TRANSACTIONS (NO CARD DATA)
// ---------------------------------------------------------------------------

export async function recordPaymentTransaction(tx, env, nowMs = Date.now()) {
  const nowIso = new Date(nowMs).toISOString();
  const row = {
    id: tx.id || genId("pay"),
    user_id: String(tx.user_id),
    subscription_id: tx.subscription_id || null,
    provider: String(tx.provider || "none"),
    provider_payment_id: tx.provider_payment_id || null,
    provider_order_id: tx.provider_order_id || null,
    plan_code: tx.plan_code === "premium" ? "premium" : "basic",
    billing_interval: tx.billing_interval === "yearly" ? "yearly" : "monthly",
    region: String(tx.region || "IN").toUpperCase() === "GLOBAL" ? "GLOBAL" : "IN",
    currency: String(tx.currency || "INR").toUpperCase() === "USD" ? "USD" : "INR",
    amount_minor: Math.max(0, Math.trunc(Number(tx.amount_minor || 0))),
    status: tx.status || "pending",
    failure_reason: tx.failure_reason || null,
    idempotency_key: tx.idempotency_key || null,
    metadata_json: JSON.stringify(sanitizeCardData(tx.metadata || {})),
    created_at: tx.created_at || nowIso,
    updated_at: nowIso,
  };

  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `INSERT OR IGNORE INTO payment_transactions (
          id, user_id, subscription_id, provider, provider_payment_id, provider_order_id,
          plan_code, billing_interval, region, currency, amount_minor, status,
          failure_reason, idempotency_key, metadata_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        row.id,
        row.user_id,
        row.subscription_id,
        row.provider,
        row.provider_payment_id,
        row.provider_order_id,
        row.plan_code,
        row.billing_interval,
        row.region,
        row.currency,
        row.amount_minor,
        row.status,
        row.failure_reason,
        row.idempotency_key,
        row.metadata_json,
        row.created_at,
        row.updated_at
      )
      .run();
    return { created: Boolean((res?.meta?.changes ?? 0) > 0), transaction: row };
  }

  const repo = getMemoryRepo(env);
  const provKey = row.provider_payment_id ? `${row.provider}:${row.provider_payment_id}` : null;
  if (provKey && repo.txProviderIndex.has(provKey)) return { created: false, transaction: row };
  if (row.idempotency_key && repo.txIdempotencyIndex.has(row.idempotency_key)) {
    return { created: false, transaction: row };
  }
  if (provKey) repo.txProviderIndex.add(provKey);
  if (row.idempotency_key) repo.txIdempotencyIndex.add(row.idempotency_key);
  repo.transactions.set(row.id, row);
  return { created: true, transaction: row };
}

export async function listUserPaymentTransactions(userId, env, limit = 50) {
  const safeLimit = Math.max(1, Math.min(200, Number(limit) || 50));
  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `SELECT id, user_id, subscription_id, provider, provider_payment_id, provider_order_id,
                plan_code, billing_interval, region, currency, amount_minor, status,
                failure_reason, created_at, updated_at
         FROM payment_transactions
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT ?`
      )
      .bind(userId, safeLimit)
      .all();
    return Array.isArray(res?.results) ? res.results : [];
  }
  const repo = getMemoryRepo(env);
  return Array.from(repo.transactions.values())
    .filter((tx) => tx.user_id === userId)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, safeLimit)
    .map((tx) => ({ ...tx }));
}

// ---------------------------------------------------------------------------
// WEBHOOK EVENT DEDUPLICATION
// ---------------------------------------------------------------------------

export async function claimWebhookEvent(
  { provider, providerEventId, eventType, payloadSha256, signatureVerified = false },
  env,
  nowMs = Date.now()
) {
  const nowIso = new Date(nowMs).toISOString();
  const row = {
    id: genId("whe"),
    provider: String(provider),
    provider_event_id: String(providerEventId),
    event_type: String(eventType || "unknown"),
    signature_verified: signatureVerified ? 1 : 0,
    processing_status: "received",
    payload_sha256: String(payloadSha256 || ""),
    error_message: null,
    received_at: nowIso,
    processed_at: null,
  };

  if (hasD1Binding(env)) {
    const res = await env.SUBSCRIPTIONS_DB
      .prepare(
        `INSERT OR IGNORE INTO webhook_events (
          id, provider, provider_event_id, event_type, signature_verified,
          processing_status, payload_sha256, error_message, received_at, processed_at
        ) VALUES (?, ?, ?, ?, ?, 'received', ?, NULL, ?, NULL)`
      )
      .bind(
        row.id,
        row.provider,
        row.provider_event_id,
        row.event_type,
        row.signature_verified,
        row.payload_sha256,
        row.received_at
      )
      .run();
    return { isDuplicate: (res?.meta?.changes ?? 0) === 0, event: row };
  }

  const repo = getMemoryRepo(env);
  const key = `${row.provider}:${row.provider_event_id}`;
  if (repo.webhooks.has(key)) {
    return { isDuplicate: true, event: { ...repo.webhooks.get(key) } };
  }
  repo.webhooks.set(key, row);
  return { isDuplicate: false, event: { ...row } };
}

export async function finishWebhookEvent(
  { provider, providerEventId, status = "processed", errorMessage = null },
  env,
  nowMs = Date.now()
) {
  const nowIso = new Date(nowMs).toISOString();
  if (hasD1Binding(env)) {
    await env.SUBSCRIPTIONS_DB
      .prepare(
        `UPDATE webhook_events
         SET processing_status = ?, error_message = ?, processed_at = ?
         WHERE provider = ? AND provider_event_id = ?`
      )
      .bind(status, errorMessage ? String(errorMessage).slice(0, 500) : null, nowIso, provider, providerEventId)
      .run();
    return;
  }
  const repo = getMemoryRepo(env);
  const existing = repo.webhooks.get(`${provider}:${providerEventId}`);
  if (existing) {
    existing.processing_status = status;
    existing.error_message = errorMessage ? String(errorMessage).slice(0, 500) : null;
    existing.processed_at = nowIso;
  }
}
