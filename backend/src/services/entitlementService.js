/**
 * Centralized PrepSpaces Entitlement & Interview Quota Service.
 *
 * Single source of truth for:
 * - `getUserEntitlements(userId, env, options)`
 * - Basic vs Premium level access checks
 * - Atomic daily & monthly/billing-period interview start reservation
 * - Safe rollback/release when an interview fails before successfully starting
 * - Reconciliation with existing legacy interview sessions in PREPSPACES_DB KV
 * - Report feature permission resolution
 * - Course access permission resolution
 * - Controlled development/test Premium grant & revoke (hard-blocked in production)
 */

import {
  PLAN_CODES,
  PLANS,
  getPlanConfig,
  resolveBasicSelectedCourseIds,
  resolvePriceConfig,
  getUtcDayKey,
  getUtcMonthBounds,
  buildPremiumPeriodKey,
} from "../config/subscriptionConfig.js";
import { normalizeExperienceLevel } from "../config/interviewTaxonomy.js";
import {
  getCurrentSubscriptionRecord,
  upsertUserSubscription,
  revokeActiveSubscriptions,
  getUsageCounts,
  getUsageEventBySession,
  insertReconciledUsageIfMissing,
  atomicReserveUsageEvent,
  markUsageConsumed,
  markUsageReleased,
  listExpiredReservedUsageEvents,
  resolveAbandonedReservation,
  getCreditAdjustmentsTotal,
  addCreditAdjustment,
  hasD1Binding,
  assertSubscriptionStorageAvailable,
  SubscriptionStorageError,
} from "./subscriptionRepository.js";
import { getUserSessionsIndex, getInterviewSessionRecord } from "./storageService.js";

export { SubscriptionStorageError };

// Reservations still stuck in `reserved` beyond this TTL are reconciled against the session record
// so Worker crashes between reserve() and confirm()/release() NEVER permanently consume user credits.
export const RESERVATION_TTL_MS = 2 * 60 * 1000; // 2 minutes

// In-process promise queue per user so concurrent reserve calls inside one isolate never interleave async reconciliation
const perUserMutex = new Map();

async function withUserLock(userId, fn) {
  const key = String(userId || "__anon__");
  const prev = perUserMutex.get(key) || Promise.resolve();
  let release;
  const next = new Promise((resolve) => {
    release = resolve;
  });
  perUserMutex.set(key, prev.then(() => next));
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (perUserMutex.get(key) === next) {
      perUserMutex.delete(key);
    }
  }
}

function isSubscriptionCurrentlyValid(sub, nowMs) {
  if (!sub || sub.plan_code !== PLAN_CODES.PREMIUM) return false;
  if (sub.status !== "active" && sub.status !== "trialing") return false;
  if (!sub.current_period_end) return true;
  const endMs = Date.parse(sub.current_period_end);
  return Number.isFinite(endMs) && endMs > nowMs;
}

/**
 * Reconciles legacy started interview sessions from existing PREPSPACES_DB KV
 * into the `interview_usage_events` ledger for the active period so existing users
 * cannot double-spend or lose usage history on rollout.
 *
 * Only counts sessions that actually transitioned past PENDING (`startedAt` set or
 * status ACTIVE/COMPLETED) — never counts previews/page visits!
 */
export async function reconcileLegacyStartedSessions(userId, env, { periodKey, periodStartMs, periodEndMs, planCode } = {}) {
  if (!userId || !env?.PREPSPACES_DB) return 0;

  let sessionsIndex = [];
  try {
    sessionsIndex = await getUserSessionsIndex(`auth:${userId}`, env);
  } catch {
    return 0;
  }
  if (!Array.isArray(sessionsIndex) || sessionsIndex.length === 0) return 0;

  let reconciledCount = 0;
  for (const item of sessionsIndex) {
    const sid = item?.id;
    if (!sid) continue;

    // Fast skip if already tracked in usage ledger
    const existingUsage = await getUsageEventBySession(sid, env);
    if (existingUsage) continue;

    const status = String(item?.status || "").toUpperCase();
    // Skip obviously unstarted summaries quickly, verify details for everything else
    let fullSess = null;
    try {
      fullSess = await getInterviewSessionRecord(sid, env);
    } catch {
      continue;
    }
    if (!fullSess) continue;

    // Only count sessions that ACTUALLY started (never PENDING previews)
    const effectiveStatus = String(fullSess.status || status || "").toUpperCase();
    const startedAtMs = Number(fullSess.startedAt || 0);
    const didStart =
      startedAtMs > 0 || effectiveStatus === "ACTIVE" || effectiveStatus === "COMPLETED";
    if (!didStart) continue;

    // Skip guest-only sessions that weren't owned by this authenticated user
    if (fullSess.ownerAuthUserId && fullSess.ownerAuthUserId !== userId) continue;

    const refTs = startedAtMs > 0 ? startedAtMs : Number(fullSess.createdAt || 0);
    if (!refTs) continue;
    if (periodStartMs && refTs < periodStartMs) continue;
    if (periodEndMs && refTs >= periodEndMs) continue;

    const level = normalizeExperienceLevel(fullSess.experienceLevel || fullSess.level || "beginner");
    const inserted = await insertReconciledUsageIfMissing(
      {
        user_id: userId,
        session_id: sid,
        plan_code: planCode || PLAN_CODES.BASIC,
        experience_level: level,
        period_key: periodKey,
        day_key: getUtcDayKey(refTs),
        reserved_at: new Date(refTs).toISOString(),
        metadata: { source: "legacy_kv_reconciliation", sessionStatus: effectiveStatus },
      },
      env
    );
    if (inserted) reconciledCount++;
  }
  return reconciledCount;
}

/**
 * Recovers stale `reserved` usage events left behind if a Worker crashed or timed out
 * between quota reservation and session start confirmation/rollback.
 * - If the session actually became ACTIVE/COMPLETED (`startedAt > 0`), promote to `consumed`.
 * - Otherwise (still PENDING, missing, or unstarted), release the reservation to restore credit.
 */
export async function reconcileAbandonedReservations(userId, env, nowMs = Date.now()) {
  if (!userId) return { promoted: 0, released: 0 };
  const cutoffIso = new Date(nowMs - RESERVATION_TTL_MS).toISOString();
  const stale = await listExpiredReservedUsageEvents(userId, cutoffIso, env, 50);
  if (stale.length === 0) return { promoted: 0, released: 0 };

  let promoted = 0;
  let released = 0;
  for (const ev of stale) {
    let sess = null;
    if (env?.PREPSPACES_DB) {
      try {
        sess = await getInterviewSessionRecord(ev.session_id, env);
      } catch {
        // KV read error: leave reservation alone until next reconciliation rather than wrongly refunding/charging
        continue;
      }
    }
    const status = String(sess?.status || "").toUpperCase();
    const startedAtMs = Number(sess?.startedAt || 0);
    const didStart = startedAtMs > 0 || status === "ACTIVE" || status === "COMPLETED";

    if (didStart) {
      const ok = await resolveAbandonedReservation(
        {
          sessionId: ev.session_id,
          action: "consume",
          consumedAtIso: new Date(startedAtMs || Date.parse(ev.reserved_at) || nowMs).toISOString(),
          nowMs,
        },
        env
      );
      if (ok) promoted++;
    } else {
      const ok = await resolveAbandonedReservation(
        {
          sessionId: ev.session_id,
          action: "release",
          releaseReason: "abandoned_reservation_expired",
          nowMs,
        },
        env
      );
      if (ok) released++;
    }
  }
  return { promoted, released };
}

/**
 * Centralized entitlement lookup required by Phase 1 specification.
 *
 * All existing users automatically receive Basic access unless they have a
 * valid, non-expired Premium subscription record.
 */
export async function getUserEntitlements(userId, env = null, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const skipReconcile = Boolean(options.skipReconcile);
  const dayKey = getUtcDayKey(nowMs);
  const monthBounds = getUtcMonthBounds(nowMs);

  const selectedCourseIds = resolveBasicSelectedCourseIds(env);

  if (!userId) {
    const basic = PLANS.basic;
    return {
      userId: null,
      isAuthenticated: false,
      plan: basic.code,
      planName: basic.name,
      subscriptionStatus: "free",
      billingInterval: "none",
      region: null,
      currency: null,
      provider: "none",
      isTestGrant: false,
      storageBackend: hasD1Binding(env) ? "d1" : "memory",
      allowedExperienceLevels: [...basic.allowedExperienceLevels],
      monthlyInterviewAllowance: basic.monthlyInterviewLimit,
      bonusCredits: 0,
      effectiveInterviewAllowance: basic.monthlyInterviewLimit,
      usedInterviewCount: 0,
      remainingInterviewCount: basic.monthlyInterviewLimit,
      dailyInterviewLimit: basic.dailyInterviewLimit,
      dailyUsedCount: 0,
      dailyRemainingCount: basic.dailyInterviewLimit,
      quotaPeriodType: basic.quotaPeriodType,
      periodKey: monthBounds.periodKey,
      periodStart: monthBounds.periodStart,
      periodEnd: monthBounds.periodEnd,
      subscriptionExpiresAt: null,
      expiresAt: null,
      reportTier: basic.reportTier,
      reportPermissions: { ...basic.reportPermissions },
      coursePermissions: {
        scope: basic.courseAccessScope,
        allCoursesAllowed: true,
        selectedCourseIds,
        note: basic.courseAccessNote || "All currently published courses are open to read during Phase 1.",
      },
      interviewQuota: {
        periodType: basic.quotaPeriodType,
        periodKey: monthBounds.periodKey,
        periodStart: monthBounds.periodStart,
        periodEnd: monthBounds.periodEnd,
        monthlyAllowance: basic.monthlyInterviewLimit,
        bonusCredits: 0,
        effectiveAllowance: basic.monthlyInterviewLimit,
        usedCount: 0,
        remainingCount: basic.monthlyInterviewLimit,
        dailyLimit: basic.dailyInterviewLimit,
        dailyUsedCount: 0,
        dailyRemainingCount: basic.dailyInterviewLimit,
      },
    };
  }

  // Fail closed in deployed/non-test environments if D1 binding (SUBSCRIPTIONS_DB) is absent
  assertSubscriptionStorageAvailable(env);

  const sub = await getCurrentSubscriptionRecord(userId, env, nowMs);
  const hasValidPremium = isSubscriptionCurrentlyValid(sub, nowMs);
  const planCode = hasValidPremium ? PLAN_CODES.PREMIUM : PLAN_CODES.BASIC;
  const plan = getPlanConfig(planCode);

  let periodKey = monthBounds.periodKey;
  let periodStart = monthBounds.periodStart;
  let periodEnd = monthBounds.periodEnd;
  let subscriptionStatus = "free";

  if (hasValidPremium) {
    periodKey = buildPremiumPeriodKey(sub);
    periodStart = sub.current_period_start;
    periodEnd = sub.current_period_end || null;
    subscriptionStatus = sub.status;
  } else if (sub && (sub.status === "expired" || sub.status === "cancelled" || sub.status === "revoked" || sub.status === "past_due")) {
    subscriptionStatus = sub.status;
  }

  if (!skipReconcile) {
    await reconcileAbandonedReservations(userId, env, nowMs);
    await reconcileLegacyStartedSessions(userId, env, {
      periodKey,
      periodStartMs: Date.parse(periodStart) || 0,
      periodEndMs: periodEnd ? Date.parse(periodEnd) : null,
      planCode,
    });
  }

  const [counts, bonusCredits] = await Promise.all([
    getUsageCounts({ userId, periodKey, dayKey }, env),
    getCreditAdjustmentsTotal({ userId, periodKey, nowMs }, env),
  ]);

  const effectiveAllowance = Math.max(0, plan.monthlyInterviewLimit + bonusCredits);
  const remainingInterviewCount = Math.max(0, effectiveAllowance - counts.periodUsed);
  const dailyLimit = plan.dailyInterviewLimit;
  const dailyRemainingCount =
    dailyLimit === null ? null : Math.max(0, dailyLimit - counts.dayUsed);

  const reportPermissions = { ...plan.reportPermissions };
  const coursePermissions = {
    scope: plan.courseAccessScope,
    allCoursesAllowed: plan.courseAccessScope === "all",
    selectedCourseIds: plan.courseAccessScope === "all" ? null : selectedCourseIds,
  };

  return {
    userId,
    isAuthenticated: true,
    plan: plan.code,
    planName: plan.name,
    subscriptionStatus,
    billingInterval: hasValidPremium ? sub.billing_interval || "monthly" : "none",
    region: hasValidPremium ? sub.region || null : null,
    currency: hasValidPremium ? sub.currency || null : null,
    provider: hasValidPremium ? sub.provider || "none" : sub?.provider || "none",
    isTestGrant: Boolean(hasValidPremium && sub.is_test_grant),
    storageBackend: hasD1Binding(env) ? "d1" : "memory",
    allowedExperienceLevels: [...plan.allowedExperienceLevels],
    monthlyInterviewAllowance: plan.monthlyInterviewLimit,
    bonusCredits,
    effectiveInterviewAllowance: effectiveAllowance,
    usedInterviewCount: counts.periodUsed,
    remainingInterviewCount,
    dailyInterviewLimit: dailyLimit,
    dailyUsedCount: counts.dayUsed,
    dailyRemainingCount,
    quotaPeriodType: plan.quotaPeriodType,
    periodKey,
    periodStart,
    periodEnd,
    subscriptionExpiresAt: hasValidPremium ? sub.current_period_end || null : null,
    expiresAt: hasValidPremium ? sub.current_period_end || null : null,
    reportTier: plan.reportTier,
    reportPermissions,
    coursePermissions,
    interviewQuota: {
      periodType: plan.quotaPeriodType,
      periodKey,
      periodStart,
      periodEnd,
      monthlyAllowance: plan.monthlyInterviewLimit,
      bonusCredits,
      effectiveAllowance,
      usedCount: counts.periodUsed,
      remainingCount: remainingInterviewCount,
      dailyLimit,
      dailyUsedCount: counts.dayUsed,
      dailyRemainingCount,
    },
  };
}

/**
 * Checks whether an experience level is allowed for the user's current plan.
 */
export async function checkExperienceLevelAccess({ userId, experienceLevel, env, nowMs = Date.now() }) {
  const normalized = normalizeExperienceLevel(experienceLevel || "beginner");
  const entitlements = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
  const allowed = entitlements.allowedExperienceLevels.includes(normalized);
  if (allowed) {
    return { allowed: true, experienceLevel: normalized, entitlements };
  }
  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);
  return {
    allowed: false,
    status: 403,
    code: "LEVEL_LOCKED",
    requiredPlan: PLAN_CODES.PREMIUM,
    upgradeRequired: true,
    experienceLevel: normalized,
    message: `${label} interviews require PrepSpaces Premium. Upgrade to unlock Intermediate, Advanced, and Expert levels.`,
    entitlements,
  };
}

/**
 * Atomically checks level + daily limit + monthly/billing-period limit and reserves
 * exactly ONE interview credit for `sessionId` right before starting the interview.
 *
 * Guarantees:
 * - Duplicate start calls for the same `sessionId` return `alreadyCharged: true` with NO extra deduction.
 * - Concurrent calls for different sessions cannot exceed Basic (1/day, 5/month) or Premium (10/period).
 * - Never charges for page visits, session creation, queued waiting, or rejected attempts.
 */
export async function reserveInterviewStart({ userId, sessionId, experienceLevel, env, nowMs = Date.now() }) {
  if (!userId || !sessionId) {
    return { allowed: true, skipped: true };
  }

  return await withUserLock(userId, async () => {
    const normalizedLevel = normalizeExperienceLevel(experienceLevel || "beginner");
    const dayKey = getUtcDayKey(nowMs);

    // 0. Fail closed in deployed/non-test environments if D1 binding is missing
    assertSubscriptionStorageAvailable(env);

    // 0b. Recover any abandoned `reserved` rows left behind by prior Worker crashes
    await reconcileAbandonedReservations(userId, env, nowMs);

    // 1. Check idempotency BEFORE quota checks so restarting/retrying an already-started session succeeds cleanly
    const existing = await getUsageEventBySession(sessionId, env);
    if (existing && (existing.status === "reserved" || existing.status === "consumed" || existing.status === "reconciled")) {
      const entitlements = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
      return {
        allowed: true,
        alreadyCharged: true,
        usageEvent: existing,
        entitlements,
      };
    }

    // 2. Load fresh entitlements (handles expiry + legacy KV reconciliation)
    const entitlements = await getUserEntitlements(userId, env, { nowMs });

    // 3. Enforce experience level restriction
    if (!entitlements.allowedExperienceLevels.includes(normalizedLevel)) {
      const label = normalizedLevel.charAt(0).toUpperCase() + normalizedLevel.slice(1);
      return {
        allowed: false,
        status: 403,
        code: "LEVEL_LOCKED",
        requiredPlan: PLAN_CODES.PREMIUM,
        upgradeRequired: true,
        experienceLevel: normalizedLevel,
        message: `${label} interviews require PrepSpaces Premium. Upgrade to unlock Intermediate, Advanced, and Expert levels.`,
        entitlements,
      };
    }

    // 4. Atomically reserve credit in repository (D1 conditional INSERT / synchronous memory lock)
    const reservation = await atomicReserveUsageEvent(
      {
        userId,
        sessionId,
        planCode: entitlements.plan,
        experienceLevel: normalizedLevel,
        periodKey: entitlements.periodKey,
        dayKey,
        periodLimit: entitlements.effectiveInterviewAllowance,
        dailyLimit: entitlements.dailyInterviewLimit,
        metadata: { quotaPeriodType: entitlements.quotaPeriodType },
        nowMs,
      },
      env
    );

    if (reservation.reserved) {
      const updatedEntitlements = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
      return {
        allowed: true,
        alreadyCharged: Boolean(reservation.alreadyCharged),
        usageEvent: reservation.event,
        entitlements: updatedEntitlements,
      };
    }

    if (reservation.reason === "DAILY_LIMIT_REACHED") {
      return {
        allowed: false,
        status: 429,
        code: "DAILY_LIMIT_REACHED",
        requiredPlan: PLAN_CODES.PREMIUM,
        upgradeRequired: true,
        message: `You have reached the Basic plan limit of ${entitlements.dailyInterviewLimit} interview per day. Try again tomorrow or upgrade to Premium for up to 10 interviews per billing period.`,
        entitlements,
      };
    }

    return {
      allowed: false,
      status: 429,
      code: "MONTHLY_LIMIT_REACHED",
      requiredPlan: entitlements.plan === PLAN_CODES.BASIC ? PLAN_CODES.PREMIUM : null,
      upgradeRequired: entitlements.plan === PLAN_CODES.BASIC,
      message:
        entitlements.plan === PLAN_CODES.PREMIUM
          ? `You have used all ${entitlements.effectiveInterviewAllowance} interviews in your current Premium billing period.`
          : `You have used all ${entitlements.effectiveInterviewAllowance} interviews for this calendar month on the Basic plan. Upgrade to Premium for 10 interviews across all experience levels.`,
      entitlements,
    };
  });
}

export async function confirmInterviewStartConsumed({ sessionId, env, nowMs = Date.now() }) {
  if (!sessionId) return null;
  return await markUsageConsumed(sessionId, env, nowMs);
}

export async function releaseInterviewStartReservation({ sessionId, reason = "start_failed", env, nowMs = Date.now() }) {
  if (!sessionId) return null;
  return await markUsageReleased(sessionId, env, { reason, nowMs });
}

/**
 * Checks if a course is included in the user's plan.
 */
export function isCourseAllowedForEntitlements(courseId, entitlements) {
  if (!entitlements || !courseId) return false;
  if (entitlements.coursePermissions?.allCoursesAllowed) return true;
  const list = entitlements.coursePermissions?.selectedCourseIds || [];
  return list.includes(String(courseId).toLowerCase());
}

/**
 * Strict allowlist projection for interview reports returned to Basic users.
 * Guarantees NO Premium-only evaluation breakdowns, skill-gap details, rubric snapshots,
 * reference answers, or token telemetry ever leak over direct API calls.
 */
export function applyReportEntitlements(report, entitlements) {
  if (!report || typeof report !== "object") return report;
  const perms = entitlements?.reportPermissions || PLANS.basic.reportPermissions;

  if (perms.detailedReport) {
    return {
      ...report,
      access_tier: PLAN_CODES.PREMIUM,
      report_permissions: { ...perms },
    };
  }

  return {
    report_id: report.report_id || null,
    interview_id: report.interview_id || null,
    course_id: report.course_id || null,
    course_title: report.course_title || null,
    module_id: report.module_id || null,
    module_name: report.module_name || null,
    interview_date: report.interview_date || null,
    duration_seconds: report.duration_seconds ?? null,
    experience_level: report.experience_level || "beginner",
    completion_status: report.completion_status || null,
    overall_score: report.overall_score ?? null,
    overall_rating_0_4: report.overall_rating_0_4 ?? null,
    grade: report.grade || null,
    performance_band: report.performance_band || null,
    score_status: report.score_status || null,
    evaluated_questions_count: report.evaluated_questions_count ?? 0,
    unanswered_questions_count: report.unanswered_questions_count ?? 0,
    technical_failure_count: report.technical_failure_count ?? 0,
    total_questions_count: report.total_questions_count ?? 0,
    planned_questions_count: report.planned_questions_count ?? 0,
    performance_summary: report.performance_summary || null,
    strengths: Array.isArray(report.strengths) ? report.strengths.slice(0, 3) : [],
    improvement_areas: Array.isArray(report.improvement_areas) ? report.improvement_areas.slice(0, 3) : [],
    report_status: report.report_status || null,
    created_at: report.created_at || null,
    updated_at: report.updated_at || null,
    access_tier: PLAN_CODES.BASIC,
    report_permissions: { ...perms },
    answer_evaluations: [],
    questions: [],
    answers: [],
    questionBreakdown: [],
    concept_analysis: {
      locked: true,
      required_plan: PLAN_CODES.PREMIUM,
      strong_concepts: [],
      partially_understood_concepts: [],
      knowledge_gaps: [],
      unverified_concepts: [],
      insufficient_evidence_notice: "Upgrade to Premium to unlock detailed skill-gap analysis.",
    },
    improvement_plan: {
      locked: true,
      required_plan: PLAN_CODES.PREMIUM,
      recommended_modules: [],
      summary: "Upgrade to Premium to unlock your personalized improvement plan.",
    },
  };
}

/**
 * Strips Premium-only per-question evaluation fields for authenticated Basic users
 * returned from `POST /api/interviews/:id/answers`. Guest Q1 preview is NOT passed here.
 */
export function sanitizeEvaluationForBasic(evaluation) {
  if (!evaluation || typeof evaluation !== "object") return evaluation;
  return {
    questionId: evaluation.questionId || null,
    questionNumber: evaluation.questionNumber ?? null,
    topic: evaluation.topic || null,
    answer_status: evaluation.answer_status || null,
    score_100: evaluation.score_100 ?? null,
    rating_0_4: evaluation.rating_0_4 ?? null,
    rating_label: evaluation.rating_label || null,
    excluded_from_score: Boolean(evaluation.excluded_from_score),
    access_tier: PLAN_CODES.BASIC,
    detailed_feedback_locked: true,
    required_plan: PLAN_CODES.PREMIUM,
  };
}

/**
 * Sanitizes an interview session payload for authenticated Basic users so neither
 * `session.report` nor `session.answers` can leak full Premium evaluation data via `GET /api/interviews/:id`.
 */
export function sanitizeSessionForEntitlements(session, entitlements) {
  if (!session || typeof session !== "object") return session;
  const perms = entitlements?.reportPermissions || PLANS.basic.reportPermissions;
  if (perms.detailedReport) return session;

  const sanitized = { ...session };
  if (sanitized.report) {
    sanitized.report = applyReportEntitlements(sanitized.report, entitlements);
  }
  if (Array.isArray(sanitized.answers)) {
    sanitized.answers = sanitized.answers.map((ans) => sanitizeEvaluationForBasic(ans));
  }
  return sanitized;
}

/**
 * Controlled DEV/TEST-only mechanism for granting Premium access locally or in automated tests.
 * Hard-blocked whenever `ENVIRONMENT === "production"`.
 */
export async function grantDevTestPremium(
  {
    userId,
    billingInterval = "monthly",
    region = "IN",
    durationDays = null,
    periodStartIso = null,
    periodEndIso = null,
    reason = "controlled_dev_test_grant",
    grantedBy = "dev_test_admin",
    env,
    nowMs = Date.now(),
  } = {}
) {
  if (String(env?.ENVIRONMENT || "").toLowerCase() === "production") {
    throw new Error("DEV_TEST_GRANT_FORBIDDEN_IN_PRODUCTION");
  }
  if (!userId) {
    throw new Error("userId is required to grant test Premium access.");
  }

  const normInterval = String(billingInterval).toLowerCase() === "yearly" ? "yearly" : "monthly";
  const normRegion = String(region).toUpperCase() === "GLOBAL" ? "GLOBAL" : "IN";
  const priceCfg = resolvePriceConfig({ planCode: "premium", region: normRegion, billingInterval: normInterval });
  const days = durationDays !== null ? Number(durationDays) : priceCfg?.durationDays || 30;
  const startMs = periodStartIso ? Date.parse(periodStartIso) : nowMs;
  const endMs = periodEndIso ? Date.parse(periodEndIso) : startMs + days * 86400 * 1000;

  const sub = await upsertUserSubscription(
    {
      user_id: userId,
      plan_code: PLAN_CODES.PREMIUM,
      status: "active",
      billing_interval: normInterval,
      region: normRegion,
      currency: priceCfg?.currency || (normRegion === "IN" ? "INR" : "USD"),
      provider: "dev_test",
      current_period_start: new Date(startMs).toISOString(),
      current_period_end: new Date(endMs).toISOString(),
      is_test_grant: true,
      metadata: {
        reason,
        grantedBy,
        environment: env?.ENVIRONMENT || "development",
        note: "Test grant only — not a live payment.",
      },
    },
    env,
    nowMs
  );

  const entitlements = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
  return { subscription: sub, entitlements };
}

export async function revokeDevTestPremium({ userId, reason = "dev_test_revoked", env, nowMs = Date.now() } = {}) {
  if (String(env?.ENVIRONMENT || "").toLowerCase() === "production") {
    throw new Error("DEV_TEST_REVOKE_FORBIDDEN_IN_PRODUCTION");
  }
  if (!userId) throw new Error("userId is required.");
  const res = await revokeActiveSubscriptions(userId, env, { reason, nowMs });
  const entitlements = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
  return { ...res, entitlements };
}

export async function adjustUserInterviewCredits(
  { userId, delta, reason, source = "dev_test", referenceId = null, createdBy = "admin", expiresAt = null, env, nowMs = Date.now() } = {}
) {
  if (!userId) throw new Error("userId is required.");
  const ent = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
  const result = await addCreditAdjustment(
    {
      user_id: userId,
      period_key: ent.periodKey,
      delta,
      reason,
      source,
      reference_id: referenceId,
      created_by: createdBy,
      expires_at: expiresAt,
    },
    env,
    nowMs
  );
  const updatedEntitlements = await getUserEntitlements(userId, env, { nowMs, skipReconcile: true });
  return { ...result, entitlements: updatedEntitlements };
}
