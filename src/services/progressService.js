import { API_BASE_URL } from "../config/auth";
import { getStoredToken, buildAuthHeaders } from "./authService";
import { getCoursesCatalog } from "./courseContentService";
import { trackEvent } from "./analyticsService";
import generatedManifest from "../data/generatedManifest.js";

const GUEST_PROGRESS_KEY = "prepspaces_guest_progress";
const LAST_OPENED_MODULE_KEY = "prepspaces_last_opened_module";
export const PROGRESS_UPDATED_EVENT = "prepspaces_progress_updated";

const TRACK_STYLE_MAP = {
  "ai-engineering": { icon: "Brain", tag: "Artificial Intelligence", color: "from-stone-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "system-design": { icon: "Network", tag: "Architecture", color: "from-zinc-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "operating-systems": { icon: "Cpu", tag: "Core Systems", color: "from-zinc-900 to-amber-600", badgeColor: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  "computer-networks": { icon: "Globe", tag: "Networking", color: "from-zinc-900 to-emerald-600", badgeColor: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  cybersecurity: { icon: "Shield", tag: "Security", color: "from-zinc-900 to-rose-600", badgeColor: "bg-rose-500/10 text-rose-600 border-rose-500/20" },
  devops: { icon: "Terminal", tag: "Infrastructure", color: "from-zinc-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  cloud: { icon: "Cloud", tag: "Cloud Systems", color: "from-zinc-900 to-amber-600", badgeColor: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  blockchain: { icon: "Blocks", tag: "Decentralized Systems", color: "from-zinc-900 via-stone-900 to-amber-700", badgeColor: "bg-amber-500/10 text-amber-700 border-amber-500/20" },
  "data-engineering": { icon: "Database", tag: "Data Systems", color: "from-stone-900 via-orange-950 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "machine-learning": { icon: "Sparkles", tag: "Machine Learning", color: "from-stone-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "backend-engineering": { icon: "Server", tag: "Backend Systems", color: "from-stone-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "frontend-engineering": { icon: "Globe", tag: "Frontend Systems", color: "from-stone-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "data-analytics": { icon: "BarChart3", tag: "Data Analytics & BI", color: "from-stone-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  "data-science": { icon: "LineChart", tag: "Data Science", color: "from-stone-900 to-orange-600", badgeColor: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
};

const DEFAULT_CATALOG = (generatedManifest.tracks || []).map((t) => {
  const style = TRACK_STYLE_MAP[t.id] || TRACK_STYLE_MAP["ai-engineering"];
  return {
    id: t.id,
    title: t.title,
    tagline: t.tagline,
    description: t.tagline,
    icon: style.icon,
    route: t.route,
    tag: style.tag,
    color: style.color,
    badgeColor: style.badgeColor,
    totalModules: t.moduleCount || 24,
  };
});

/**
 * Read local/guest progress from localStorage
 */
export function getLocalProgress() {
  try {
    const raw = localStorage.getItem(GUEST_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Save local progress to localStorage
 */
function setLocalProgress(progressObj) {
  try {
    localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progressObj));
  } catch (err) {
    console.error("[progressService] Failed to write local progress:", err);
  }
}

/**
 * Notify all UI components that progress changed
 */
function emitProgressUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  }
}

export function getLastOpenedModule() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_OPENED_MODULE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.courseId && parsed?.moduleRoute) {
        return parsed;
      }
    }
  } catch {
    // fallback below
  }
  const recent = getSynchronousInitialProgress()?.summary?.recentlyStudied;
  if (recent?.courseId && recent?.currentModuleId) {
    return {
      courseId: recent.courseId,
      moduleId: recent.currentModuleId,
      moduleName: recent.currentModuleName || recent.currentModuleId,
      moduleRoute: recent.currentModuleRoute || recent.route,
      openedAt: recent.lastAccessedAt,
    };
  }
  return null;
}

/**
 * Synchronously persist which course & module was most recently opened so
 * returning to /learning highlights the exact module immediately without delay.
 */
export function recordLastOpenedModule(courseId, { moduleId, moduleName, moduleRoute } = {}) {
  if (typeof window === "undefined" || !courseId || !moduleId) return;

  const prevSummary = getLastOpenedModule();
  const isChanged =
    !prevSummary ||
    prevSummary.courseId !== courseId ||
    prevSummary.moduleId !== moduleId ||
    (moduleRoute && prevSummary.moduleRoute !== moduleRoute);

  const nowIso = new Date().toISOString();
  const local = getLocalProgress();
  const currentCourse = local[courseId] || {
    courseId,
    completedModuleIds: [],
  };
  currentCourse.currentModuleId = moduleId;
  if (moduleName) currentCourse.currentModuleName = moduleName;
  if (moduleRoute) currentCourse.currentModuleRoute = moduleRoute;
  currentCourse.lastAccessedAt = nowIso;
  local[courseId] = currentCourse;
  setLocalProgress(local);

  try {
    localStorage.setItem(
      LAST_OPENED_MODULE_KEY,
      JSON.stringify({
        courseId,
        moduleId,
        moduleName: moduleName || currentCourse.currentModuleName || moduleId,
        moduleRoute: moduleRoute || currentCourse.currentModuleRoute || "/",
        openedAt: nowIso,
      })
    );
  } catch {
    // ignore storage errors
  }

  if (isChanged) {
    emitProgressUpdate();
  }
}

/**
 * Synchronous initial state for instant hydration & rendering
 */
export function getSynchronousInitialProgress() {
  const localProg = getLocalProgress();
  const catalog = DEFAULT_CATALOG;

  let totalCompletedModules = 0;
  let totalAvailableModules = 0;
  let enrolledCoursesCount = 0;
  let completedCoursesCount = 0;

  const courseCards = catalog.map((course) => {
    const lp = localProg[course.id] || {};
    const completedList = Array.isArray(lp.completedModuleIds) ? lp.completedModuleIds : [];
    const totalMods = course.totalModules || 24;
    const completedCount = completedList.length;
    const pct = Math.min(100, Math.round((completedCount / totalMods) * 100));

    totalCompletedModules += completedCount;
    totalAvailableModules += totalMods;

    let status = "not-started";
    if (pct === 100) {
      status = "completed";
      completedCoursesCount++;
      enrolledCoursesCount++;
    } else if (completedCount > 0 || lp.currentModuleId || lp.lastAccessedAt) {
      status = "in-progress";
      enrolledCoursesCount++;
    }

    return {
      courseId: course.id,
      title: course.title,
      tagline: course.tagline,
      description: course.description,
      icon: course.icon,
      route: course.route,
      tag: course.tag,
      color: course.color,
      badgeColor: course.badgeColor,
      totalModules: totalMods,
      completedModules: completedCount,
      completedModuleIds: completedList,
      progressPercentage: pct,
      currentModuleId: lp.currentModuleId || null,
      currentModuleName: lp.currentModuleName || null,
      currentModuleRoute: lp.currentModuleRoute || course.route,
      lastAccessedAt: lp.lastAccessedAt || null,
      status,
    };
  });

  const withActivity = courseCards
    .filter((c) => c.lastAccessedAt)
    .sort((a, b) => new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime());

  const recentlyStudied = withActivity.length > 0 ? withActivity[0] : null;

  const overallPercentage =
    totalAvailableModules > 0
      ? Math.min(100, Math.round((totalCompletedModules / totalAvailableModules) * 100))
      : 0;

  return {
    success: true,
    isGuest: true,
    summary: {
      totalCourses: catalog.length,
      enrolledCourses: enrolledCoursesCount,
      completedCourses: completedCoursesCount,
      totalCompletedModules,
      totalAvailableModules,
      overallPercentage,
      recentlyStudied,
    },
    courses: courseCards,
  };
}

// In-flight deduplication and memory cache for student dashboard progress
let pendingDashboardPromise = null;
let lastDashboardData = null;
let lastDashboardTime = 0;
const DASHBOARD_CACHE_TTL = 15000; // 15 seconds

/**
 * Fetch progress for all courses:
 * - If logged in, fetches from Cloudflare Workers backend and updates local cache.
 * - If guest, generates full course cards using local progress and catalog.
 */
export async function getStudentDashboardProgress(token = getStoredToken(), forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && lastDashboardData && (now - lastDashboardTime < DASHBOARD_CACHE_TTL)) {
    return lastDashboardData;
  }

  if (pendingDashboardPromise) {
    return await pendingDashboardPromise;
  }

  pendingDashboardPromise = (async () => {
    try {
      // If user is authenticated, retrieve from server
      if (token) {
        try {
          const res = await fetch(`${API_BASE_URL}/api/progress`, {
            method: "GET",
            credentials: "include",
            headers: buildAuthHeaders(token),
          });

          if (res.ok) {
            const data = await res.json();
            if (data.success && data.courses) {
              // Cache to local for instant offline display
              const localCache = {};
              data.courses.forEach((c) => {
                localCache[c.courseId] = c;
              });
              setLocalProgress(localCache);
              lastDashboardData = data;
              lastDashboardTime = Date.now();
              return data;
            }
          }
        } catch (err) {
          console.warn("[progressService] Server progress fetch failed, falling back to local:", err);
        }
      }

      // Guest / Offline fallback: Compute from catalog + local storage
      let catalog = (await getCoursesCatalog());
      if (!Array.isArray(catalog) || catalog.length === 0) {
        catalog = DEFAULT_CATALOG;
      }
      const localProg = getLocalProgress();

      let totalCompletedModules = 0;
      let totalAvailableModules = 0;
      let enrolledCoursesCount = 0;
      let completedCoursesCount = 0;

      const courseCards = catalog.map((course) => {
        const lp = localProg[course.id] || {};
        const completedList = Array.isArray(lp.completedModuleIds) ? lp.completedModuleIds : [];
        const totalMods = course.totalModules || 24;
        const completedCount = completedList.length;
        const pct = Math.min(100, Math.round((completedCount / totalMods) * 100));

        totalCompletedModules += completedCount;
        totalAvailableModules += totalMods;

        let status = "not-started";
        if (pct === 100) {
          status = "completed";
          completedCoursesCount++;
          enrolledCoursesCount++;
        } else if (completedCount > 0 || lp.currentModuleId || lp.lastAccessedAt) {
          status = "in-progress";
          enrolledCoursesCount++;
        }

        return {
          courseId: course.id,
          title: course.title,
          tagline: course.tagline,
          description: course.description,
          icon: course.icon,
          route: course.route,
          tag: course.tag,
          color: course.color,
          badgeColor: course.badgeColor,
          totalModules: totalMods,
          completedModules: completedCount,
          completedModuleIds: completedList,
          progressPercentage: pct,
          currentModuleId: lp.currentModuleId || null,
          currentModuleName: lp.currentModuleName || null,
          currentModuleRoute: lp.currentModuleRoute || course.route,
          lastAccessedAt: lp.lastAccessedAt || null,
          status,
        };
      });

      const withActivity = courseCards
        .filter((c) => c.lastAccessedAt)
        .sort((a, b) => new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime());

      const recentlyStudied = withActivity.length > 0 ? withActivity[0] : null;

      const overallPercentage =
        totalAvailableModules > 0
          ? Math.min(100, Math.round((totalCompletedModules / totalAvailableModules) * 100))
          : 0;

      const fallbackResult = {
        success: true,
        isGuest: !token,
        summary: {
          totalCourses: catalog.length,
          enrolledCourses: enrolledCoursesCount,
          completedCourses: completedCoursesCount,
          totalCompletedModules,
          totalAvailableModules,
          overallPercentage,
          recentlyStudied,
        },
        courses: courseCards,
      };

      lastDashboardData = fallbackResult;
      lastDashboardTime = Date.now();
      return fallbackResult;
    } finally {
      pendingDashboardPromise = null;
    }
  })();

  return await pendingDashboardPromise;
}

/**
 * Record module visit or completion:
 * - Updates local storage immediately
 * - If user is logged in, syncs to backend
 * - Emits event to instantly refresh UI
 */
export async function recordModuleProgress(
  courseId,
  { moduleId, moduleName, moduleRoute, completed = undefined },
  token = getStoredToken()
) {
  if (!courseId) return;

  // 1. Update local progress immediately
  const local = getLocalProgress();
  const currentCourse = local[courseId] || {
    courseId,
    completedModuleIds: [],
  };

  const completedSet = new Set(currentCourse.completedModuleIds || []);
  if (completed === true && moduleId) {
    completedSet.add(moduleId);
  } else if (completed === false && moduleId) {
    completedSet.delete(moduleId);
  }

  const prevModId = currentCourse.currentModuleId;
  const isModuleChanged = moduleId && prevModId !== moduleId;
  const isCompletionChanged = completed !== undefined;
  const prevCompletedIds = Array.isArray(currentCourse.completedModuleIds)
    ? currentCourse.completedModuleIds
    : [];
  const wasNewCourse = !prevModId && prevCompletedIds.length === 0;
  const wasAlreadyCompleted = Boolean(moduleId && prevCompletedIds.includes(moduleId));

  if (wasNewCourse) {
    trackEvent("course_started", { topic: courseId });
  }
  if (isModuleChanged) {
    trackEvent("module_started", { topic: courseId, module_id: moduleId });
  }
  if (completed === true && !wasAlreadyCompleted) {
    trackEvent("module_completed", { topic: courseId, module_id: moduleId });
  }

  const completedList = Array.from(completedSet);
  currentCourse.completedModuleIds = completedList;
  if (moduleId) currentCourse.currentModuleId = moduleId;
  if (moduleName) currentCourse.currentModuleName = moduleName;
  if (moduleRoute) currentCourse.currentModuleRoute = moduleRoute;
  currentCourse.lastAccessedAt = new Date().toISOString();

  local[courseId] = currentCourse;
  setLocalProgress(local);

  try {
    if (moduleId && moduleRoute) {
      localStorage.setItem(
        LAST_OPENED_MODULE_KEY,
        JSON.stringify({
          courseId,
          moduleId,
          moduleName: moduleName || currentCourse.currentModuleName || moduleId,
          moduleRoute,
          openedAt: currentCourse.lastAccessedAt,
        })
      );
    }
  } catch {
    // ignore storage errors
  }

  // Guard: Only emit global progress update when completion or current module actually changes,
  // preventing cascading re-fetch loops on simple re-renders.
  if (isModuleChanged || isCompletionChanged) {
    emitProgressUpdate();
  }

  // 2. If authenticated, update server
  if (token) {
    try {
      fetch(`${API_BASE_URL}/api/progress/${courseId}`, {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders(token, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          moduleId,
          moduleName,
          moduleRoute,
          completed,
        }),
      }).catch((err) => console.warn("[progressService] Async server update failed:", err));
    } catch (err) {
      console.warn("[progressService] Network error updating progress:", err);
    }
  }
}

/**
 * Synchronize local progress into the student account on login
 */
export async function syncLocalProgressToServer(token) {
  if (!token) return;
  const local = getLocalProgress();
  if (Object.keys(local).length === 0) return;

  try {
    const res = await fetch(`${API_BASE_URL}/api/progress/sync`, {
      method: "POST",
      credentials: "include",
      headers: buildAuthHeaders(token, {
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ localProgress: local }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.synced) {
        // Merge synced results back
        const updated = { ...local, ...data.synced };
        setLocalProgress(updated);
        emitProgressUpdate();
      }
    }
  } catch (err) {
    console.error("[progressService] Progress synchronization failed:", err);
  }
}
