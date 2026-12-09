/**
 * Storage Service for PrepSpaces Backend.
 * Uses Cloudflare Workers KV (binding: PREPSPACES_DB) for globally replicated,
 * low-latency storage with in-memory fallback for offline/test environments.
 */

// In-memory fallback cache for local dev / tests when KV is not attached
const memoryStore = new Map();

// Fast L1 in-isolate memory cache with TTL for Cloudflare Workers
const l1MemoryCache = new Map();
const L1_TTL_MS = 60000; // 60 seconds

function getL1(key) {
  const entry = l1MemoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    l1MemoryCache.delete(key);
    return null;
  }
  return entry.value;
}

function setL1(key, value, ttlMs = L1_TTL_MS) {
  l1MemoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

function deleteL1(key) {
  l1MemoryCache.delete(key);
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

  // Store user record and email index
  await store.put(`user:id:${user.id}`, user);
  await store.put(`user:email:${normEmail}`, { id: user.id });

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
  const store = await getStore(env);
  return await store.get(`session:${token}`, "json");
}

export async function deleteSession(token, env) {
  if (!token) return;
  const store = await getStore(env);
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

      // Strict ownership guard: skip records belonging to another authenticated user or another guest
      if (sess.ownerType === "authenticated" && sess.ownerAuthUserId && sess.ownerAuthUserId !== userId) {
        continue;
      }
      const belongsToGuest =
        guestIdSet.has(sess.guestSessionId) ||
        guestIdSet.has(sess.candidateId) ||
        guestIdSet.has(sess.migratedFromGuestId) ||
        (sess.ownerType === "anonymous" && explicitSessionIds.includes(sessId));

      if (!belongsToGuest && sess.ownerAuthUserId !== userId) {
        continue;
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
        migratedFromGuestId: sess.migratedFromGuestId || guestId,
        migratedAt: sess.migratedAt || nowIso,
      };

      if (updatedSession.report && typeof updatedSession.report === "object") {
        updatedSession.report = {
          ...updatedSession.report,
          owner_type: "authenticated",
          owner_user_id: userId,
          migrated_from_guest_id: updatedSession.report.migrated_from_guest_id || guestId,
        };
      }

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

      // If session already completed and has embedded report without separate report key, materialize it
      if (updatedSession.report?.report_id) {
        const existingRpt = await getInterviewReportRecord(sessId, env);
        if (!existingRpt) {
          await saveInterviewReportRecord(updatedSession.report, env);
        }
      }
    }

    // 4. Migrate Completed & Partial Interview Reports + Answer Improvement Studio records
    const candidateReportIds = Array.from(
      new Set([
        ...guestRptIdx.map((r) => r.interview_id),
        ...candRptIdx.map((r) => r.interview_id),
        ...candidateSessionIds,
      ].filter(Boolean))
    );

    for (const rptId of candidateReportIds) {
      const rpt = await getInterviewReportRecord(rptId, env);
      if (!rpt) continue;

      if (rpt.owner_type === "authenticated" && rpt.owner_user_id && rpt.owner_user_id !== userId) {
        continue;
      }

      const belongsToGuest =
        guestIdSet.has(rpt.guest_session_id) ||
        guestIdSet.has(rpt.candidate_id) ||
        guestIdSet.has(rpt.migrated_from_guest_id) ||
        migratedSessionIds.has(rptId);

      if (!belongsToGuest && rpt.owner_user_id !== userId) {
        continue;
      }

      const updatedRpt = {
        ...rpt,
        owner_type: "authenticated",
        owner_user_id: userId,
        migrated_from_guest_id: rpt.migrated_from_guest_id || guestId,
        updated_at: rpt.updated_at || nowIso,
      };

      await saveInterviewReportRecord(updatedRpt, env);
      await upsertUserReportsIndex(
        `auth:${userId}`,
        {
          report_id: updatedRpt.report_id,
          interview_id: updatedRpt.interview_id,
          course_id: updatedRpt.course_id,
          course_title: updatedRpt.course_title,
          module_name: updatedRpt.module_name,
          overall_score: updatedRpt.overall_score,
          overall_rating_0_4: updatedRpt.overall_rating_0_4,
          grade: updatedRpt.grade,
          report_status: updatedRpt.report_status,
          evaluated_questions_count: updatedRpt.evaluated_questions_count,
          interview_date: updatedRpt.interview_date,
        },
        env
      );

      if (!migratedReportIds.has(rptId)) {
        migratedReportIds.add(rptId);
        totalMigratedReports++;
      }

      // Migrate Answer Improvement Studio record metadata cleanly
      const studio = await getStudioRecord(rptId, env);
      const hasStudioContent =
        Object.keys(studio?.rewrites || {}).length > 0 ||
        Object.keys(studio?.retries || {}).length > 0;
      if (hasStudioContent) {
        await saveStudioRecord(
          rptId,
          {
            ...studio,
            owner_user_id: userId,
            migrated_from_guest_id: studio.migrated_from_guest_id || guestId,
          },
          env
        );
        totalMigratedStudio++;
      }
    }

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

export async function getInterviewReportRecord(interviewId, env) {
  if (!interviewId) return null;
  const store = await getStore(env, { bypassCache: true });
  return await store.get(`interview:report:${interviewId}`, "json");
}

export async function saveInterviewReportRecord(report, env) {
  if (!report?.interview_id) {
    throw new Error("Invalid report payload: interview_id is required");
  }
  const store = await getStore(env, { bypassCache: true });
  await store.put(`interview:report:${report.interview_id}`, report);
  return report;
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
  return Array.isArray(list) ? list : [];
}

export async function upsertUserReportsIndex(ownerKey, summaryItem, env) {
  if (!ownerKey || !summaryItem?.interview_id) return [];
  const store = await getStore(env, { bypassCache: true });
  const key = `interview:reports:user:${ownerKey}`;
  const existing = (await store.get(key, "json")) || [];
  const list = Array.isArray(existing) ? existing.filter((r) => r.interview_id !== summaryItem.interview_id) : [];
  list.unshift(summaryItem);
  const trimmed = list.slice(0, 50);
  await store.put(key, trimmed);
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
 * One-way SHA-256 hex digest helper so client IPs are never stored raw in KV or sessions.
 */
export async function hashIdentifier(rawValue = "") {
  const input = String(rawValue || "unknown");
  const bytes = new TextEncoder().encode(`pps_v1:${input}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

/**
 * Enforces server-side IP and device quotas on guest trial interview sessions.
 * Caps: 3 guest sessions/hour per IP, 6/day per IP, and 4/day per device.
 */
export async function checkAndIncrementGuestInterviewQuota({ ipHash, deviceId }, env) {
  const store = await getStore(env);
  const now = Date.now();
  const hourBucket = Math.floor(now / 3600000);
  const dayBucket = new Date(now).toISOString().slice(0, 10);

  const ipHourKey = `guest_quota:ip:${ipHash || "anon"}:h:${hourBucket}`;
  const ipDayKey = `guest_quota:ip:${ipHash || "anon"}:d:${dayBucket}`;
  const devDayKey = deviceId ? `guest_quota:dev:${deviceId}:d:${dayBucket}` : null;

  const [ipHourRaw, ipDayRaw, devDayRaw] = await Promise.all([
    store.get(ipHourKey, "json"),
    store.get(ipDayKey, "json"),
    devDayKey ? store.get(devDayKey, "json") : Promise.resolve(0),
  ]);

  const ipHourCount = Number(ipHourRaw?.count ?? ipHourRaw ?? 0) || 0;
  const ipDayCount = Number(ipDayRaw?.count ?? ipDayRaw ?? 0) || 0;
  const devDayCount = Number(devDayRaw?.count ?? devDayRaw ?? 0) || 0;

  if (ipHourCount >= 3) {
    return {
      allowed: false,
      reason: "ip_hourly_limit",
      retryAfterSeconds: 3600,
      message: "Guest trial limit reached for this network (max 3 per hour). Sign in with Google for unlimited practice.",
    };
  }
  if (ipDayCount >= 6) {
    return {
      allowed: false,
      reason: "ip_daily_limit",
      retryAfterSeconds: 86400,
      message: "Daily guest trial limit reached for this network. Sign in with Google to save your progress and continue.",
    };
  }
  if (devDayKey && devDayCount >= 4) {
    return {
      allowed: false,
      reason: "device_daily_limit",
      retryAfterSeconds: 86400,
      message: "Daily guest trial limit reached on this device. Sign in with Google to continue free mock interviews.",
    };
  }

  const putOptsHour = store.type === "kv" ? { expirationTtl: 7200 } : {};
  const putOptsDay = store.type === "kv" ? { expirationTtl: 90000 } : {};
  await Promise.all([
    store.put(ipHourKey, { count: ipHourCount + 1, updatedAt: now }, putOptsHour),
    store.put(ipDayKey, { count: ipDayCount + 1, updatedAt: now }, putOptsDay),
    devDayKey ? store.put(devDayKey, { count: devDayCount + 1, updatedAt: now }, putOptsDay) : Promise.resolve(),
  ]);

  return { allowed: true, ipHourCount: ipHourCount + 1, ipDayCount: ipDayCount + 1, devDayCount: devDayCount + 1 };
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
 * Exposes underlying store helper for lightweight decoupled services.
 */
export { getStore as getKvOrMemoryStore };
