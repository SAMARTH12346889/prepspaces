/**
 * Course Content Service for PrepSpaces Frontend.
 * Retrieves course catalogs, module structures, and quiz data from the Cloudflare Workers backend.
 * Features versioned in-memory + sessionStorage caching, request deduplication,
 * AbortController timeout/cancellation safety, and explicit forceRefresh support.
 */

import {
  Shield,
  Network,
  Terminal,
  Cloud,
  Cpu,
  Globe,
  Brain,
  Bot,
  Sparkles,
  Blocks,
  Database,
  Coffee,
  BarChart3,
  LineChart,
} from "lucide-react";

const API_BASE = (
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  "https://api.prepspaces.com"
).replace(/\/+$/, "");

// Bump CACHE_VERSION whenever module payload schemas or UI contracts change
const CACHE_VERSION = "v2";
const CACHE_PREFIX = `prepspaces_content_cache_${CACHE_VERSION}_`;
const LEGACY_CACHE_PREFIX = "prepspaces_content_cache_";
const CACHE_TTL_MS = 3600000; // 1 hour
const DEFAULT_TIMEOUT_MS = 12000;

// In-memory content cache & in-flight promise deduplication
const contentCache = new Map();
const inFlightRequests = new Map();

// One-time cleanup of older unversioned sessionStorage cache entries
let legacyCleaned = false;
function cleanupLegacyCacheEntries() {
  if (legacyCleaned || typeof window === "undefined") return;
  legacyCleaned = true;
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(LEGACY_CACHE_PREFIX) && !key.startsWith(CACHE_PREFIX)) {
        sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

function getFromSessionStorage(key) {
  if (typeof window === "undefined") return null;
  cleanupLegacyCacheEntries();
  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || parsed.version !== CACHE_VERSION) {
      sessionStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      sessionStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    return parsed.data ?? null;
  } catch {
    return null;
  }
}

function saveToSessionStorage(key, data) {
  if (typeof window === "undefined" || !data) return;
  try {
    sessionStorage.setItem(
      `${CACHE_PREFIX}${key}`,
      JSON.stringify({ version: CACHE_VERSION, timestamp: Date.now(), data })
    );
  } catch {
    // Ignore quota errors
  }
}

export function clearCourseContentCache() {
  contentCache.clear();
  if (typeof window !== "undefined") {
    try {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith(LEGACY_CACHE_PREFIX)) {
          sessionStorage.removeItem(key);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }
}

// Icon mapping from backend string identifiers to Lucide-React icons
const ICON_MAP = {
  Shield,
  Network,
  Terminal,
  Cloud,
  Cpu,
  Globe,
  Brain,
  Bot,
  Sparkles,
  Blocks,
  Database,
  Coffee,
  BarChart3,
  LineChart,
};

function hydrateCourseIcons(course) {
  if (!course) return course;
  const iconComponent =
    typeof course.icon === "string" ? ICON_MAP[course.icon] || Globe : course.icon;
  return {
    ...course,
    icon: iconComponent,
  };
}

function createAbortError() {
  const err = new DOMException("Request aborted", "AbortError");
  return err;
}

function withCallerSignal(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(createAbortError());
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(createAbortError());
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (err) => {
        signal.removeEventListener("abort", onAbort);
        reject(err);
      }
    );
  });
}

/**
 * Fetcher with versioned cache, deduplication, timeout protection, and caller cancellation.
 * Caller AbortSignal rejects only that caller's view so shared in-flight requests finish safely.
 */
async function fetchWithCache(endpoint, options = {}) {
  const { forceRefresh = false, signal = null, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const cacheKey = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  if (signal?.aborted) {
    throw createAbortError();
  }

  if (!forceRefresh) {
    // 1. Instant Memory Cache Hit
    if (contentCache.has(cacheKey)) {
      return contentCache.get(cacheKey);
    }

    // 2. Instant Session Storage Hit (version-stamped)
    const sessionCached = getFromSessionStorage(cacheKey);
    if (sessionCached) {
      contentCache.set(cacheKey, sessionCached);
      return sessionCached;
    }

    // 3. In-flight Request Deduplication (shared promise, isolated caller abort)
    if (inFlightRequests.has(cacheKey)) {
      return withCallerSignal(inFlightRequests.get(cacheKey), signal);
    }
  }

  const url = `${API_BASE}${cacheKey}`;

  const requestPromise = (async () => {
    const controller = new AbortController();
    let timedOut = false;
    const timerId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
        ...(forceRefresh ? { cache: "no-store" } : {}),
      });

      if (!response.ok) {
        console.warn(`[courseContentService] HTTP ${response.status} fetching ${url}`);
        return null;
      }

      const data = await response.json();
      if (!data) return null;
      contentCache.set(cacheKey, data);
      saveToSessionStorage(cacheKey, data);
      return data;
    } catch (error) {
      if (timedOut) {
        console.warn(`[courseContentService] Timeout after ${timeoutMs}ms fetching ${url}`);
      } else {
        console.warn(`[courseContentService] Network error fetching ${url}:`, error.message);
      }
      // On explicit forceRefresh, never mask a failure with stale data
      if (forceRefresh) return null;
      return contentCache.get(cacheKey) || null;
    } finally {
      clearTimeout(timerId);
      if (inFlightRequests.get(cacheKey) === requestPromise) {
        inFlightRequests.delete(cacheKey);
      }
    }
  })();

  if (!forceRefresh) {
    inFlightRequests.set(cacheKey, requestPromise);
  }

  return withCallerSignal(requestPromise, signal);
}

/**
 * Retrieve the full catalog of courses.
 * GET /api/courses
 */
export async function getCoursesCatalog(options) {
  const result = await fetchWithCache("/api/courses", options);
  if (!result || !Array.isArray(result.courses)) {
    return null;
  }
  return result.courses.map(hydrateCourseIcons);
}

/**
 * Retrieve metadata for a specific course.
 * GET /api/courses/:courseId
 */
export async function getCourseMetadata(courseId, options) {
  const course = await fetchWithCache(`/api/courses/${courseId}`, options);
  return hydrateCourseIcons(course);
}

/**
 * Retrieve modules array for a specific course.
 * GET /api/courses/:courseId/modules
 */
export async function getCourseModules(courseId, options) {
  const result = await fetchWithCache(`/api/courses/${courseId}/modules`, options);
  return result?.modules || null;
}

/**
 * Retrieve full module payload (content, quizzes, scenarios, commands).
 * GET /api/courses/:courseId/modules/:moduleId
 */
export async function getModuleContent(courseId, moduleId, options) {
  return await fetchWithCache(`/api/courses/${courseId}/modules/${moduleId}`, options);
}

/**
 * Retrieve quiz questions for a module.
 * GET /api/courses/:courseId/modules/:moduleId/quiz
 */
export async function getModuleQuiz(courseId, moduleId, options) {
  const result = await fetchWithCache(`/api/courses/${courseId}/modules/${moduleId}/quiz`, options);
  return result?.quiz || null;
}

/**
 * Synchronously retrieves cached module data for the EXACT requested courseId/moduleId.
 */
export function getSynchronousCachedModule(courseId, moduleId) {
  if (!courseId || !moduleId) return null;
  const cacheKey = `/api/courses/${courseId}/modules/${moduleId}`;
  if (contentCache.has(cacheKey)) {
    return contentCache.get(cacheKey);
  }
  const sessionCached = getFromSessionStorage(cacheKey);
  if (sessionCached) {
    contentCache.set(cacheKey, sessionCached);
    return sessionCached;
  }
  return null;
}

/**
 * Synchronously retrieves cached modules list for immediate initial component render.
 */
export function getSynchronousCachedCourseModules(courseId) {
  if (!courseId) return null;
  const cacheKey = `/api/courses/${courseId}/modules`;
  if (contentCache.has(cacheKey)) {
    return contentCache.get(cacheKey)?.modules || null;
  }
  const sessionCached = getFromSessionStorage(cacheKey);
  return sessionCached?.modules || null;
}

/**
 * Synchronously retrieves cached course catalog for immediate initial component render.
 */
export function getSynchronousCachedCatalog() {
  const cacheKey = "/api/courses";
  if (contentCache.has(cacheKey)) {
    const mem = contentCache.get(cacheKey);
    return Array.isArray(mem?.courses) ? mem.courses.map(hydrateCourseIcons) : null;
  }
  const sessionCached = getFromSessionStorage(cacheKey);
  if (sessionCached && Array.isArray(sessionCached.courses)) {
    return sessionCached.courses.map(hydrateCourseIcons);
  }
  return null;
}

export default {
  getCoursesCatalog,
  getCourseMetadata,
  getCourseModules,
  getModuleContent,
  getModuleQuiz,
  getSynchronousCachedModule,
  getSynchronousCachedCourseModules,
  getSynchronousCachedCatalog,
  clearCourseContentCache,
};
