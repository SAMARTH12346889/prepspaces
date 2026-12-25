import { useState, useEffect, useCallback, useRef } from "react";
import { getModuleContent, getSynchronousCachedModule } from "../services/courseContentService";
import { recordModuleProgress } from "../services/progressService";

/**
 * Race-safe React hook for loading course module content from the Cloudflare backend.
 * Guarantees:
 * - Atomic state keyed by `${courseId}:${moduleId}` so previous module content NEVER flashes
 * - Request cancellation (AbortController) + monotonic requestId guard so slow responses cannot overwrite newer ones
 * - Separate loading / success / error states (errors never silently fall back to another module's data)
 * - Genuine forceRefresh reload support bypassing stale cache
 */
export function useModuleContent(courseId, moduleId) {
  const resourceKey = courseId && moduleId ? `${courseId}:${moduleId}` : "";

  const [state, setState] = useState(() => {
    const cached = resourceKey ? getSynchronousCachedModule(courseId, moduleId) : null;
    return {
      key: resourceKey,
      data: cached,
      loading: Boolean(resourceKey) && !cached,
      error: null,
    };
  });

  const requestIdRef = useRef(0);
  const abortRef = useRef(null);
  const recordedRef = useRef(null);

  const recordVisit = useCallback((cId, mId, payload) => {
    const visitKey = `${cId}:${mId}`;
    if (recordedRef.current === visitKey) return;
    recordedRef.current = visitKey;
    recordModuleProgress(cId, {
      moduleId: mId,
      moduleName: payload?.name || mId,
      moduleRoute: payload?.route || (typeof window !== "undefined" ? window.location.pathname : ""),
      completed: undefined,
    });
  }, []);

  const loadContent = useCallback(
    async (forceRefresh = false) => {
      // Cancel any superseded request immediately
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }

      if (!courseId || !moduleId) {
        setState({ key: "", data: null, loading: false, error: null });
        return;
      }

      const key = `${courseId}:${moduleId}`;
      const myRequestId = ++requestIdRef.current;

      // Exact-key synchronous cache hit (never another module's data)
      if (!forceRefresh) {
        const cached = getSynchronousCachedModule(courseId, moduleId);
        if (cached) {
          setState({ key, data: cached, loading: false, error: null });
          recordVisit(courseId, moduleId, cached);
          return;
        }
      }

      // Immediately clear unrelated content and show loading skeleton
      setState({ key, data: null, loading: true, error: null });

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const payload = await getModuleContent(courseId, moduleId, {
          forceRefresh,
          signal: controller.signal,
        });

        // Ignore stale or superseded responses
        if (myRequestId !== requestIdRef.current || controller.signal.aborted) {
          return;
        }

        if (!payload) {
          throw new Error("We couldn't load this lesson right now. Please check your connection and retry.");
        }

        setState({ key, data: payload, loading: false, error: null });
        recordVisit(courseId, moduleId, payload);
      } catch (err) {
        if (err?.name === "AbortError" || myRequestId !== requestIdRef.current) {
          return;
        }
        console.error(`[useModuleContent] Error loading ${key}:`, err);
        setState({
          key,
          data: null,
          loading: false,
          error: err?.message || "Failed to load lesson content. Please check your network connection.",
        });
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [courseId, moduleId, recordVisit]
  );

  useEffect(() => {
    loadContent(false);
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [loadContent]);

  // Synchronous render-time key guard: NEVER leak previous module's data for even 1 frame
  const isCurrentKey = state.key === resourceKey;
  const syncFallback = !isCurrentKey && resourceKey ? getSynchronousCachedModule(courseId, moduleId) : null;

  return {
    data: isCurrentKey ? state.data : syncFallback,
    loading: isCurrentKey ? state.loading : Boolean(resourceKey) && !syncFallback,
    error: isCurrentKey ? state.error : null,
    reload: useCallback(() => loadContent(true), [loadContent]),
  };
}

export default useModuleContent;
