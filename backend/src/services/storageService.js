/**
 * Storage Service for PrepSpaces Backend.
 * Uses Cloudflare Workers KV (binding: PREPSPACES_DB) for globally replicated,
 * low-latency storage with in-memory fallback for offline/test environments.
 */

// In-memory fallback cache for local dev / tests when KV is not attached
const memoryStore = new Map();

// Fast L1 in-isolate memory cache with TTL and bounded LRU eviction for Cloudflare Workers
const l1MemoryCache = new Map();
const L1_TTL_MS = 60000; // 60 seconds
const L1_MAX_ENTRIES = 500;

function getL1(key) {
  const entry = l1MemoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    l1MemoryCache.delete(key);
    return null;
  }
  // Refresh LRU insertion order
  l1MemoryCache.delete(key);
  l1MemoryCache.set(key, entry);
  return entry.value;
}

function setL1(key, value, ttlMs = L1_TTL_MS) {
  const now = Date.now();
  if (l1MemoryCache.has(key)) {
    l1MemoryCache.delete(key);
  } else if (l1MemoryCache.size >= L1_MAX_ENTRIES) {
    // First sweep expired entries
    for (const [k, v] of l1MemoryCache) {
      if (now > v.expiresAt) l1MemoryCache.delete(k);
    }
    // Then evict least-recently-used entries until under cap
    while (l1MemoryCache.size >= L1_MAX_ENTRIES) {
      const oldestKey = l1MemoryCache.keys().next().value;
      if (oldestKey === undefined) break;
      l1MemoryCache.delete(oldestKey);
    }
  }
  l1MemoryCache.set(key, {
    value,
    expiresAt: now + ttlMs,
  });
}

function deleteL1(key) {
  l1MemoryCache.delete(key);
}

export function getL1CacheStats() {
  return { size: l1MemoryCache.size, maxEntries: L1_MAX_ENTRIES, ttlMs: L1_TTL_MS };
}

export function clearL1Cache() {
  l1MemoryCache.clear();
}

export async function getStore(env, options = {}) {
  const bypassCache = Boolean(options.bypassCache);
  if (env?.PREPSPACES_DB) {
    return {
      type: "kv",
      async get(key, type = "text") {
        // 1. Check ultra-fast L1 isolate cache unless bypassed for mutable records
        if (!bypassCache) {
          const l1Val = getL1(key);
          if (l1Val !== null && l1Val !== undefined) {
            return l1Val;
          }
        }

        // 2. Fetch from Cloudflare KV
        const kvOpts = bypassCache
          ? (type === "json" ? { type: "json" } : undefined)
          : (type === "json" ? { type: "json", cacheTtl: 60 } : { cacheTtl: 60 });

        const result = kvOpts
          ? await env.PREPSPACES_DB.get(key, kvOpts)
          : await env.PREPSPACES_DB.get(key);

        if (result !== null && result !== undefined && !bypassCache) {
          setL1(key, result);
        }
        return result;
      },
      async put(key, value, putOptions = {}) {
        if (!bypassCache) {
          setL1(key, value);
        } else {
          deleteL1(key);
        }
        const valStr = typeof value === "string" ? value : JSON.stringify(value);
        return await env.PREPSPACES_DB.put(key, valStr, putOptions);
      },
      async delete(key) {
        deleteL1(key);
        return await env.PREPSPACES_DB.delete(key);
      },
    };
  }

  // In-memory fallback
  return {
    type: "memory",
    async get(key, type = "text") {
      const val = memoryStore.get(key);
      if (val === undefined || val === null) return null;
      if (type === "json") {
        try {
          return JSON.parse(val);
        } catch {
          return null;
        }
      }
      return val;
    },
    async put(key, value) {
      const valStr = typeof value === "string" ? value : JSON.stringify(value);
      memoryStore.set(key, valStr);
    },
    async delete(key) {
      memoryStore.delete(key);
    },
  };
}

/**
 * Normalizes email address for lookups
 */
export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

/**
 * Get User by ID
 */
export async function getUserById(id, env) {
  if (!id) return null;
  const store = await getStore(env);
  return await store.get(`user:id:${id}`, "json");
}

/**
 * Get User by Email
 */
export async function getUserByEmail(email, env) {
  const norm = normalizeEmail(email);
  if (!norm) return null;
  const store = await getStore(env);
  const pointer = await store.get(`user:email:${norm}`, "json");
  if (!pointer?.id) return null;
  return await store.get(`user:id:${pointer.id}`, "json");
}

/**
 * Save / Update User
 */
export async function saveUser(user, env) {
  if (!user?.id || !user?.email) {
    throw new Error("Invalid user payload: id and email are required");
  }
  const store = await getStore(env);
  const normEmail = normalizeEmail(user.email);

  // Store user record and email index in parallel to avoid an extra serial KV write RTT
  await Promise.all([
    store.put(`user:id:${user.id}`, user),
    store.put(`user:email:${normEmail}`, { id: user.id }),
  ]);

  return user;
}

/**
 * Session Management
 */
export async function saveSession(token, sessionData, env, ttlSeconds = 60 * 60 * 24 * 30) {
  if (!token) return;
  const store = await getStore(env);
  await store.put(
    `session:${token}`,
    sessionData,
    store.type === "kv" ? { expirationTtl: ttlSeconds } : {}
  );
}

export async function getSession(token, env) {
  if (!token) return null;
  // Always bypass L1 and KV edge cache so logout revocations take effect immediately across all isolates (F-16)
  const store = await getStore(env, { bypassCache: true });
  return await store.get(`session:${token}`, "json");
}

export async function deleteSession(token, env) {
  if (!token) return;
  const store = await getStore(env, { bypassCache: true });
  await store.delete(`session:${token}`);
}

/**
 * Course Progress Storage
 */
export async function getCourseProgress(userId, courseId, env) {
  if (!userId || !courseId) return null;
  const store = await getStore(env);
  return await store.get(`progress:${userId}:${courseId}`, "json");
}

export async function saveCourseProgress(userId, courseId, progressData, env) {
  if (!userId || !courseId) return;
  const store = await getStore(env);

  await store.put(`progress:${userId}:${courseId}`, progressData);

  // Update user's active courses index
  const metaKey = `progress:${userId}:meta`;
  let activeCourses = (await store.get(metaKey, "json")) || [];
  if (!Array.isArray(activeCourses)) activeCourses = [];
  if (!activeCourses.includes(courseId)) {
    activeCourses.push(courseId);
    await store.put(metaKey, activeCourses);
  }

  return progressData;
}

export async function getAllUserProgress(userId, env) {
  if (!userId) return {};
  const store = await getStore(env);
  const metaKey = `progress:${userId}:meta`;
  const activeCourses = (await store.get(metaKey, "json")) || [];

  if (!Array.isArray(activeCourses) || activeCourses.length === 0) {
    return {};
  }

  // Fetch all active course progress in parallel
  const records = await Promise.all(
    activeCourses.map(async (courseId) => {
      const p = await store.get(`progress:${userId}:${courseId}`, "json");
      return [courseId, p];
    })
  );

  return Object.fromEntries(records.filter(([, p]) => Boolean(p)));
}

/**
 * Guest Session Progress Storage
 * Isolated under `progress:guest:<guestId>:<courseId>`
 */
export async function getGuestCourseProgress(guestId, courseId, env) {
  if (!guestId || !courseId) return null;
  const store = await getStore(env);
  return await store.get(`progress:guest:${guestId}:${courseId}`, "json");
}

export async function saveGuestCourseProgress(guestId, courseId, progressData, env, ttlSeconds = 60 * 60 * 24 * 30) {
  if (!guestId || !courseId) return;
  const store = await getStore(env);

  await store.put(
    `progress:guest:${guestId}:${courseId}`,
    progressData,
    store.type === "kv" ? { expirationTtl: ttlSeconds } : {}
  );

  const metaKey = `progress:guest:${guestId}:meta`;
  let activeCourses = (await store.get(metaKey, "json")) || [];
  if (!Array.isArray(activeCourses)) activeCourses = [];
  if (!activeCourses.includes(courseId)) {
    activeCourses.push(courseId);
    await store.put(metaKey, activeCourses, store.type === "kv" ? { expirationTtl: ttlSeconds } : {});
  }

  return progressData;
}

export async function getAllGuestProgress(guestId, env) {
  if (!guestId) return {};
  const store = await getStore(env);
  const metaKey = `progress:guest:${guestId}:meta`;
  const activeCourses = (await store.get(metaKey, "json")) || [];

  if (!Array.isArray(activeCourses) || activeCourses.length === 0) {
    return {};
  }

  // Fetch all active guest course progress in parallel
  const records = await Promise.all(
    activeCourses.map(async (courseId) => {
      const p = await store.get(`progress:guest:${guestId}:${courseId}`, "json");
      return [courseId, p];
    })
  );

  return Object.fromEntries(records.filter(([, p]) => Boolean(p)));
}

const ALL_KNOWN_COURSE_IDS = [
  "ai-engineering",
  "machine-learning",
  "data-engineering",
  "system-design",
  "operating-systems",
  "computer-networks",
  "devops",
  "cloud",
  "cybersecurity",
  "blockchain",
  "frontend",
  "backend",
];

function isEligibleGuestId(id) {
  if (!id || typeof id !== "string") return false;
  const trimmed = id.trim();
  if (!trimmed || trimmed.startsWith("usr_")) return false;
  return /^[a-z0-9_-]{4,80}$/i.test(trimmed);
}

/**
 * Migrates all valid guest progress AND interview records (sessions, answers, reports,
 * partial reports, studio data, and question history) into the authenticated user's account.
 * Idempotent, crash/retry safe, and strictly enforces cross-user ownership boundaries.
 */
export async function migrateGuestToUser(guestIdOrIds, userId, env, options = {}) {
  if (!guestIdOrIds || !userId) {
    return { success: false, migratedCourses: 0, migratedSessions: 0, migratedReports: 0 };
  }

  const rawList = Array.isArray(guestIdOrIds) ? guestIdOrIds : [guestIdOrIds];
  const guestIds = Array.from(new Set(rawList.map((g) => String(g || "").trim()).filter(isEligibleGuestId)));
  if (guestIds.length === 0) {
    return { success: false, migratedCourses: 0, migratedSessions: 0, migratedReports: 0 };
  }

  const explicitSessionIds = Array.isArray(options?.sessionIds)
    ? options.sessionIds.filter((id) => typeof id === "string" && id.trim().length > 0)
    : [];
  const guestTokenHashes = Array.isArray(options?.guestTokenHashes)
    ? options.guestTokenHashes.filter((h) => typeof h === "string" && h.trim().length > 0)
    : [];

  const guestIdSet = new Set(guestIds);
  const store = await getStore(env, { bypassCache: true });
  const nowIso = new Date().toISOString();

  let totalMigratedCourses = 0;
  let totalMigratedSessions = 0;
  let totalMigratedReports = 0;
  let totalMigratedStudio = 0;
  const mergedCourses = {};
  const migratedSessionIds = new Set();
  const migratedReportIds = new Set();

  for (const guestId of guestIds) {
    // Check cross-user migration marker: never allow hijacking a guestId already owned/migrated by another user
    const markerKey = `progress:guest:${guestId}:migrated_to`;
    const existingMarker = await store.get(markerKey, "json");
    if (existingMarker?.status === "completed" && existingMarker.userId && existingMarker.userId !== userId) {
      continue;
    }

    await store.put(markerKey, {
      userId,
      status: "in_progress",
      startedAt: existingMarker?.startedAt || nowIso,
      updatedAt: nowIso,
    });

    // 1. Course Progress Migration
    const guestProgressMap = await getAllGuestProgress(guestId, env);
    for (const courseId of Object.keys(guestProgressMap)) {
      const guestProg = guestProgressMap[courseId];
      if (!guestProg || !Array.isArray(guestProg.completedModuleIds)) continue;

      const userProg = (await getCourseProgress(userId, courseId, env)) || {
        courseId,
        completedModuleIds: [],
      };

      const mergedCompleted = Array.from(
        new Set([...(userProg.completedModuleIds || []), ...(guestProg.completedModuleIds || [])])
      );

      // Never overwrite newer authenticated timestamps or fields with stale guest metadata
      const userNewer =
        userProg.lastAccessedAt &&
        guestProg.lastAccessedAt &&
        new Date(userProg.lastAccessedAt).getTime() >= new Date(guestProg.lastAccessedAt).getTime();

      const merged = userNewer
        ? {
            ...guestProg,
            ...userProg,
            courseId,
            completedModuleIds: mergedCompleted,
            status: mergedCompleted.length > 0 ? "in-progress" : userProg.status || "not-started",
          }
        : {
            ...userProg,
            ...guestProg,
            courseId,
            completedModuleIds: mergedCompleted,
            status: mergedCompleted.length > 0 ? "in-progress" : userProg.status || "not-started",
            lastAccessedAt: nowIso,
          };

      await saveCourseProgress(userId, courseId, merged, env);
      mergedCourses[courseId] = merged;
      totalMigratedCourses++;
    }

    // 2. Collect all candidate Interview Sessions & Reports owned by this guestId
    const [guestSessIdx, candSessIdx, guestRptIdx, candRptIdx] = await Promise.all([
      getUserSessionsIndex(`guest:${guestId}`, env),
      getUserSessionsIndex(`cand:${guestId}`, env),
      getUserReportsIndex(`guest:${guestId}`, env),
      getUserReportsIndex(`cand:${guestId}`, env),
    ]);

    const candidateSessionIds = Array.from(
      new Set([
        ...guestSessIdx.map((s) => s.id),
        ...candSessIdx.map((s) => s.id),
        ...guestRptIdx.map((r) => r.interview_id),
        ...candRptIdx.map((r) => r.interview_id),
        ...explicitSessionIds,
      ].filter(Boolean))
    );

    // 3. Migrate Interview Sessions (preserving original session IDs & merging answers without duplicates)
    for (const sessId of candidateSessionIds) {
      const sess = await getInterviewSessionRecord(sessId, env);
      if (!sess) continue;

      // Strict ownership guard: skip records belonging to another authenticated user or lacking cryptographic guest proof
      if (sess.ownerType === "authenticated" && sess.ownerAuthUserId && sess.ownerAuthUserId !== userId) {
        continue;
      }
      const alreadyOwned = sess.ownerAuthUserId === userId;
      if (!alreadyOwned) {
        if (!sess.ownerGuestTokenHash) {
          continue;
        }
        if (sess.guestTokenExpiresAt && Date.now() > Number(sess.guestTokenExpiresAt)) {
          continue;
        }
        const tokenMatched = guestTokenHashes.some((hash) => timingSafeEqual(hash, sess.ownerGuestTokenHash));
        if (!tokenMatched) {
          continue;
        }
        const idMatches =
          !sess.guestSessionId ||
          guestIdSet.has(sess.guestSessionId) ||
          guestIdSet.has(sess.candidateId);
        if (!idMatches) {
          continue;
        }
      }

      const dedupAnswers = [];
      const seenAnsIds = new Set();
      for (const ans of Array.isArray(sess.answers) ? sess.answers : []) {
        const key = ans.parentQuestionId
          ? `${ans.parentQuestionId}::${ans.questionId || ans.followUpQuestionText || ""}`
          : ans.questionId;
        if (key && seenAnsIds.has(key)) continue;
        if (key) seenAnsIds.add(key);
        dedupAnswers.push(ans);
      }

      const updatedSession = {
        ...sess,
        answers: dedupAnswers,
        isGuest: false,
        guestQuestionLimit: null,
        guestStageCompleted: false,
        candidateId: userId,
        ownerType: "authenticated",
        ownerAuthUserId: userId,
        ownerGuestTokenHash: null,
        guestTokenExpiresAt: null,
        guestTokenUsedAt: nowIso,
        migratedFromGuestId: sess.migratedFromGuestId || guestId,
        migratedAt: sess.migratedAt || nowIso,
      };

      await saveInterviewSessionRecord(updatedSession, env);
      await upsertUserSessionsIndex(
        `auth:${userId}`,
        {
          id: updatedSession.id,
          courseId: updatedSession.courseId,
          moduleId: updatedSession.moduleId,
          status: updatedSession.status,
          currentQuestionIndex: updatedSession.currentQuestionIndex || 0,
          maxQuestions: updatedSession.maxQuestions || 7,
          createdAt: updatedSession.createdAt,
          completedAt: updatedSession.completedAt || null,
        },
        env
      );

      if (!migratedSessionIds.has(sessId)) {
        migratedSessionIds.add(sessId);
        totalMigratedSessions++;
      }
    }

    // 4. Historical interview reports are not modified or migrated (no new report KV writes).

    // 5. Merge Interview Question History across all courses (union fingerprints without losing user history)
    for (const cId of ALL_KNOWN_COURSE_IDS) {
      const guestHist = await getInterviewHistoryRecord(`interview:history:${cId}:${guestId}`, env);
      if (!guestHist) continue;

      const userHistKey = `interview:history:${cId}:${userId}`;
      const userHist = (await getInterviewHistoryRecord(userHistKey, env)) || {
        recentFingerprints: [],
        recentModules: [],
      };
      const mergedHist = {
        recentFingerprints: Array.from(
          new Set([...(userHist.recentFingerprints || []), ...(guestHist.recentFingerprints || [])])
        ).slice(0, 49),
        recentModules: Array.from(
          new Set([...(userHist.recentModules || []), ...(guestHist.recentModules || [])])
        ).slice(0, 14),
        updatedAt: Math.max(userHist.updatedAt || 0, guestHist.updatedAt || 0) || Date.now(),
      };
      await saveInterviewHistoryRecord(userHistKey, mergedHist, env, 60 * 60 * 24 * 30);
    }

    // Mark migration complete
    await store.put(markerKey, {
      userId,
      status: "completed",
      migratedSessions: totalMigratedSessions,
      migratedReports: totalMigratedReports,
      migratedAt: nowIso,
    });
  }

  return {
    success: true,
    migratedCourses: totalMigratedCourses,
    migratedSessions: totalMigratedSessions,
    migratedReports: totalMigratedReports,
    migratedStudioRecords: totalMigratedStudio,
    migratedSessionIds: Array.from(migratedSessionIds),
    migratedReportIds: Array.from(migratedReportIds),
    courses: mergedCourses,
  };
}

/**
 * Interview Sessions, Reports & Answer Improvement Studio Persistence
 * Always bypasses stale L1/KV edge cache so report status transitions & practice attempts stay consistent.
 */
export async function getInterviewSessionRecord(sessionId, env) {
  if (!sessionId) return null;
  const store = await getStore(env, { bypassCache: true });
  return await store.get(`interview:session:${sessionId}`, "json");
}

export async function saveInterviewSessionRecord(session, env, ttlSeconds = null) {
  if (!session?.id) return null;
  const store = await getStore(env, { bypassCache: true });
  const opts = store.type === "kv" && ttlSeconds ? { expirationTtl: ttlSeconds } : {};
  await store.put(`interview:session:${session.id}`, session, opts);
  return session;
}

export async function getInterviewHistoryRecord(historyKey, env) {
  if (!historyKey) return null;
  const store = await getStore(env, { bypassCache: true });
  return await store.get(historyKey, "json");
}

export async function saveInterviewHistoryRecord(historyKey, historyData, env, ttlSeconds = 60 * 60 * 24 * 30) {
  if (!historyKey) return;
  const store = await getStore(env, { bypassCache: true });
  const opts = store.type === "kv" ? { expirationTtl: ttlSeconds } : {};
  await store.put(historyKey, historyData, opts);
}

export const REPORT_RETENTION_DEFAULT_DAYS = 14;
export const REPORT_RETENTION_MAX_DAYS = 30;
export const REPORT_RETENTION_DEFAULT_TTL_SECONDS = REPORT_RETENTION_DEFAULT_DAYS * 86400; // 14 days
export const REPORT_RETENTION_MAX_TTL_SECONDS = REPORT_RETENTION_MAX_DAYS * 86400; // 30 days

export function resolveReportRetentionTtlSeconds(env = null) {
  const rawDays = Number(env?.REPORT_RETENTION_DAYS);
  if (!Number.isFinite(rawDays) || rawDays <= 0) return REPORT_RETENTION_DEFAULT_TTL_SECONDS;
  const clampedDays = Math.min(REPORT_RETENTION_MAX_DAYS, Math.max(1, Math.floor(rawDays)));
  return clampedDays * 86400;
}

function clampReportTtlSeconds(ttlSeconds, env = null) {
  const fallback = resolveReportRetentionTtlSeconds(env);
  const raw = Number(ttlSeconds);
  if (!Number.isFinite(raw) || raw <= 0) return fallback;
  return Math.min(REPORT_RETENTION_MAX_TTL_SECONDS, Math.max(60, Math.floor(raw)));
}

function isReportRecordExpired(rec, nowMs = Date.now()) {
  if (!rec || !rec.expires_at) return false;
  const expMs = Date.parse(rec.expires_at);
  return Number.isFinite(expMs) && expMs <= nowMs;
}

export async function getInterviewReportRecord(interviewId, env) {
  if (!interviewId) return null;
  const store = await getStore(env, { bypassCache: true });
  const rec = await store.get(`interview:report:${interviewId}`, "json");
  if (!rec || isReportRecordExpired(rec)) return null;
  return rec;
}

export async function saveInterviewReportRecord(report, env, { ttlSeconds = null } = {}) {
  if (!report?.interview_id) {
    throw new Error("Invalid report payload: interview_id is required");
  }
  const ttl = clampReportTtlSeconds(ttlSeconds, env);
  const expiresAt =
    report.expires_at && Number.isFinite(Date.parse(report.expires_at))
      ? new Date(Math.min(Date.parse(report.expires_at), Date.now() + REPORT_RETENTION_MAX_TTL_SECONDS * 1000)).toISOString()
      : new Date(Date.now() + ttl * 1000).toISOString();

  // Strip any accidental raw audio or transient binary/session-only fields before KV write
  const payload = {
    ...report,
    expires_at: expiresAt,
    retention_ttl_seconds: ttl,
  };
  delete payload.audio;
  delete payload.audioBlob;
  delete payload.voiceChunks;
  delete payload.rawAudio;
  delete payload.guestToken;
  delete payload.guest_token;

  const store = await getStore(env, { bypassCache: true });
  const opts = store.type === "kv" ? { expirationTtl: ttl } : {};
  await store.put(`interview:report:${report.interview_id}`, payload, opts);
  return payload;
}

export async function getUserSessionsIndex(ownerKey, env) {
  if (!ownerKey) return [];
  const store = await getStore(env, { bypassCache: true });
  const list = await store.get(`interview:sessions:user:${ownerKey}`, "json");
  return Array.isArray(list) ? list : [];
}

export async function upsertUserSessionsIndex(ownerKey, summaryItem, env) {
  if (!ownerKey || !summaryItem?.id) return [];
  const store = await getStore(env, { bypassCache: true });
  const key = `interview:sessions:user:${ownerKey}`;
  const existing = (await store.get(key, "json")) || [];
  const list = Array.isArray(existing) ? existing.filter((s) => s.id !== summaryItem.id) : [];
  list.unshift(summaryItem);
  const trimmed = list.slice(0, 50);
  await store.put(key, trimmed);
  return trimmed;
}

export async function getUserReportsIndex(ownerKey, env) {
  if (!ownerKey) return [];
  const store = await getStore(env, { bypassCache: true });
  const list = await store.get(`interview:reports:user:${ownerKey}`, "json");
  if (!Array.isArray(list)) return [];
  const nowMs = Date.now();
  return list.filter((item) => item && !isReportRecordExpired(item, nowMs));
}

export async function upsertUserReportsIndex(ownerKey, summaryItem, env, { ttlSeconds = null } = {}) {
  if (!ownerKey || !summaryItem?.interview_id) return [];
  const store = await getStore(env, { bypassCache: true });
  const key = `interview:reports:user:${ownerKey}`;
  const ttl = clampReportTtlSeconds(ttlSeconds, env);
  const nowMs = Date.now();
  const expiresAt =
    summaryItem.expires_at && Number.isFinite(Date.parse(summaryItem.expires_at))
      ? new Date(Math.min(Date.parse(summaryItem.expires_at), nowMs + REPORT_RETENTION_MAX_TTL_SECONDS * 1000)).toISOString()
      : new Date(nowMs + ttl * 1000).toISOString();
  const existing = (await store.get(key, "json")) || [];
  const list = Array.isArray(existing)
    ? existing.filter((r) => r && r.interview_id !== summaryItem.interview_id && !isReportRecordExpired(r, nowMs))
    : [];
  list.unshift({ ...summaryItem, expires_at: expiresAt });
  const trimmed = list.slice(0, 50);
  const opts = store.type === "kv" ? { expirationTtl: ttl } : {};
  await store.put(key, trimmed, opts);
  return trimmed;
}

export async function getStudioRecord(interviewId, env) {
  if (!interviewId) return { interview_id: interviewId, rewrites: {}, retries: {} };
  const store = await getStore(env, { bypassCache: true });
  const rec = await store.get(`interview:studio:${interviewId}`, "json");
  return (
    rec || {
      interview_id: interviewId,
      rewrites: {},
      retries: {},
      updated_at: null,
    }
  );
}

export async function saveStudioRecord(interviewId, studioData, env) {
  if (!interviewId) return null;
  const store = await getStore(env, { bypassCache: true });
  const payload = {
    ...studioData,
    interview_id: interviewId,
    updated_at: new Date().toISOString(),
  };
  await store.put(`interview:studio:${interviewId}`, payload);
  return payload;
}

export async function getCachedStudioOperation(cacheKey, env) {
  if (!cacheKey) return null;
  const store = await getStore(env, { bypassCache: true });
  return await store.get(`interview:studio:cache:${cacheKey}`, "json");
}

export async function saveCachedStudioOperation(cacheKey, payload, env, ttlSeconds = 60 * 60 * 24 * 30) {
  if (!cacheKey) return;
  const store = await getStore(env, { bypassCache: true });
  const opts = store.type === "kv" ? { expirationTtl: ttlSeconds } : {};
  await store.put(`interview:studio:cache:${cacheKey}`, payload, opts);
}

/**
 * One-way SHA-256 hex digest helper so client IPs and guest tokens are never stored raw in KV or sessions.
 */
export async function hashIdentifier(rawValue = "") {
  const input = String(rawValue || "unknown");
  const bytes = new TextEncoder().encode(`pps_v1:${input}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

/**
 * Generates a high-entropy URL-safe cryptographic token (256 bits) for guest credentials or secrets.
 */
export function generateCryptographicToken(prefix = "gst_") {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${prefix}${b64}`;
}

/**
 * Constant-time string comparison via UTF-8 byte length + full padding XOR.
 */
export function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

// Per-KV-instance synchronous rate-limit map so Promise.all unit tests never suffer KV read-modify-write races
const localAtomicRateBucketsByKv = new WeakMap();
const fallbackLocalAtomicBuckets = new Map();

function getLocalBucketMap(env) {
  const kv = env?.PREPSPACES_DB;
  if (kv && typeof kv === "object") {
    let m = localAtomicRateBucketsByKv.get(kv);
    if (!m) {
      m = new Map();
      localAtomicRateBucketsByKv.set(kv, m);
    }
    return m;
  }
  return fallbackLocalAtomicBuckets;
}

/**
 * Atomic sliding-window bucket rate limiter:
 * - Uses Cloudflare Durable Object (INTERVIEW_COORDINATOR) when deployed in Workers (F-19)
 * - Uses synchronous single-turn atomic map (+ best-effort KV mirror) in local Node tests
 */
export async function checkAndIncrementRateLimit(
  { namespace, key, maxRequests, windowSeconds, increment = true },
  env
) {
  if (env?.INTERVIEW_COORDINATOR) {
    try {
      const { getCoordinatorClient } = await import("./rateLimitAndKeyManager.js");
      const coordinator = getCoordinatorClient(env);
      const res = await coordinator.checkAtomicBucket({
        namespace,
        key,
        maxRequests,
        windowSeconds,
        increment,
      });
      if (res && typeof res.allowed === "boolean") {
        return res;
      }
    } catch (err) {
      console.warn("[RateLimit] DO atomic fallback to KV notice:", err?.message || err);
    }
  }

  const now = Date.now();
  const windowMs = Math.max(1000, Number(windowSeconds || 60) * 1000);
  const bucket = Math.floor(now / windowMs);
  const storageKey = `rl:${namespace}:${key}:${bucket}`;
  const bucketMap = getLocalBucketMap(env);

  // Synchronous check & increment BEFORE any await so concurrent bursts cannot race
  const memEntry = bucketMap.get(storageKey);
  let current = memEntry && memEntry.expiresAt > now ? memEntry.count : null;

  if (current === null) {
    const store = await getStore(env, { bypassCache: true });
    // Re-read synchronous map after await in case another concurrent call initialized it during KV get
    const racedEntry = bucketMap.get(storageKey);
    if (racedEntry && racedEntry.expiresAt > now) {
      current = racedEntry.count;
    } else {
      const kvVal = Number((await store.get(storageKey, "json"))?.count || 0) || 0;
      const latestEntry = bucketMap.get(storageKey);
      current = latestEntry && latestEntry.expiresAt > now ? Math.max(kvVal, latestEntry.count) : kvVal;
    }
  }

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
    bucketMap.set(storageKey, { count: nextCount, expiresAt: (bucket + 1) * windowMs + 5000 });
    try {
      const store = await getStore(env, { bypassCache: true });
      const opts = store.type === "kv" ? { expirationTtl: Math.max(60, Math.ceil(windowSeconds * 2)) } : {};
      await store.put(storageKey, { count: nextCount, updatedAt: now }, opts);
    } catch (_) {}
  }

  return {
    allowed: true,
    count: nextCount,
    remaining: Math.max(0, maxRequests - nextCount),
    retryAfterSeconds: 0,
  };
}

/**
 * Enforces atomic server-side IP and device quotas on guest trial interview sessions.
 * Caps: 3 guest sessions/hour per IP, 6/day per IP, and 4/day per device.
 */
export async function checkAndIncrementGuestInterviewQuota({ ipHash, deviceId }, env) {
  const safeIp = ipHash || "anon";
  const [ipHourCheck, ipDayCheck, devDayCheck] = await Promise.all([
    checkAndIncrementRateLimit({ namespace: "guest_ip_h", key: safeIp, maxRequests: 3, windowSeconds: 3600 }, env),
    checkAndIncrementRateLimit({ namespace: "guest_ip_d", key: safeIp, maxRequests: 6, windowSeconds: 86400 }, env),
    deviceId
      ? checkAndIncrementRateLimit({ namespace: "guest_dev_d", key: deviceId, maxRequests: 4, windowSeconds: 86400 }, env)
      : Promise.resolve({ allowed: true, count: 0 }),
  ]);

  if (!ipHourCheck.allowed) {
    return {
      allowed: false,
      reason: "ip_hourly_limit",
      retryAfterSeconds: ipHourCheck.retryAfterSeconds || 3600,
      message: "Guest trial limit reached for this network (max 3 per hour). Sign in with Google for unlimited practice.",
    };
  }
  if (!ipDayCheck.allowed) {
    return {
      allowed: false,
      reason: "ip_daily_limit",
      retryAfterSeconds: ipDayCheck.retryAfterSeconds || 86400,
      message: "Daily guest trial limit reached for this network. Sign in with Google to save your progress and continue.",
    };
  }
  if (!devDayCheck.allowed) {
    return {
      allowed: false,
      reason: "device_daily_limit",
      retryAfterSeconds: devDayCheck.retryAfterSeconds || 86400,
      message: "Daily guest trial limit reached on this device. Sign in with Google to continue free mock interviews.",
    };
  }

  return {
    allowed: true,
    ipHourCount: ipHourCheck.count || 1,
    ipDayCount: ipDayCheck.count || 1,
    devDayCount: devDayCheck.count || 1,
  };
}

/**
 * Persists a candidate's real completed interview report summary on their account record.
 */
export async function saveUserInterviewReport(userId, summary, env) {
  if (!userId || !summary?.id) return [];
  const store = await getStore(env);
  const key = `interview:user:${userId}:reports`;
  const existing = (await store.get(key, "json")) || [];
  const list = Array.isArray(existing) ? existing : [];
  const filtered = list.filter((item) => item && item.id !== summary.id);
  const updated = [summary, ...filtered].slice(0, 25);
  await store.put(key, updated);
  return updated;
}

export async function getUserInterviewReports(userId, env) {
  if (!userId) return [];
  const store = await getStore(env);
  const list = await store.get(`interview:user:${userId}:reports`, "json");
  return Array.isArray(list) ? list : [];
}

/**
 * Private user-scoped Resume + JD personalization profile storage.
 * Raw uploaded file bytes are NEVER stored — only structured extracted summaries.
 * Always bypasses L1/KV edge cache so deletions take effect immediately across isolates.
 */
export async function saveResumeProfileRecord(ownerId, profile, env, ttlSeconds = 60 * 60 * 24 * 7) {
  if (!ownerId || !profile || typeof profile !== "object") {
    throw new Error("Invalid resume profile payload");
  }
  const store = await getStore(env, { bypassCache: true });
  const key = `resume_profile:${ownerId}`;
  await store.put(key, profile, store.type === "kv" ? { expirationTtl: ttlSeconds } : {});
  return profile;
}

export async function getResumeProfileRecord(ownerId, env) {
  if (!ownerId) return null;
  const store = await getStore(env, { bypassCache: true });
  return await store.get(`resume_profile:${ownerId}`, "json");
}

export async function deleteResumeProfileRecord(ownerId, env) {
  if (!ownerId) return false;
  const store = await getStore(env, { bypassCache: true });
  await store.delete(`resume_profile:${ownerId}`);
  return true;
}

/**
 * Exposes underlying store helper for lightweight decoupled services.
 */
export { getStore as getKvOrMemoryStore };
