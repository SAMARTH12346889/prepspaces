import React, { createContext, useContext, useEffect, useRef, useCallback, useMemo } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import GENERATED_MANIFEST from "../data/generatedManifest.js";

const NavigationContext = createContext(null);

const COURSE_SCROLL_STORAGE_KEY = "prepspaces_course_page_scroll";

const TRACK_PREFIX_ALIASES = [
  { trackId: "ai-engineering", exact: ["/learning/ai", "/learning/ai-engineering", "/learn/ai", "/learn/ai-engineering", "/courses/artificial-intelligence", "/courses/generative-ai"], prefixes: ["/learning/ai/", "/learning/ai-engineering/", "/learn/ai/", "/learn/ai-engineering/", "/courses/ai/", "/courses/ai-engineering/", "/courses/generative-ai/"] },
  { trackId: "operating-systems", exact: ["/learning/os", "/learning/operating-systems", "/learn/os", "/learn/operating-systems", "/courses/os", "/courses/operating-systems"], prefixes: ["/learning/os/", "/learning/operating-systems/", "/learn/os/", "/learn/operating-systems/", "/courses/os/", "/courses/operating-systems/"] },
  { trackId: "computer-networks", exact: ["/learning/networks", "/learning/computer-networks", "/learn/networks", "/learn/computer-networks", "/courses/networks", "/courses/computer-networks"], prefixes: ["/learning/networks/", "/learning/computer-networks/", "/learn/networks/", "/learn/computer-networks/", "/courses/networks/", "/courses/computer-networks/"] },
  { trackId: "cybersecurity", exact: ["/learning/cybersecurity", "/learn/cybersecurity", "/courses/cybersecurity"], prefixes: ["/learning/cybersecurity/", "/learn/cybersecurity/", "/courses/cybersecurity/"] },
  { trackId: "system-design", exact: ["/learning/system-design", "/learn/system-design", "/courses/system-design"], prefixes: ["/learning/system-design/", "/learn/system-design/", "/courses/system-design/"] },
  { trackId: "devops", exact: ["/learning/devops", "/learn/devops", "/courses/devops"], prefixes: ["/learning/devops/", "/learn/devops/", "/courses/devops/"] },
  { trackId: "cloud", exact: ["/learning/cloud", "/learn/cloud", "/courses/cloud"], prefixes: ["/learning/cloud/", "/learn/cloud/", "/courses/cloud/"] },
  { trackId: "blockchain", exact: ["/learning/blockchain", "/learn/blockchain", "/courses/blockchain"], prefixes: ["/learning/blockchain/", "/learn/blockchain/", "/courses/blockchain/"] },
  { trackId: "data-engineering", exact: ["/learning/data-engineering", "/learn/data-engineering", "/courses/data-engineering"], prefixes: ["/learning/data-engineering/", "/learn/data-engineering/", "/courses/data-engineering/"] },
  { trackId: "machine-learning", exact: ["/learning/machine-learning", "/learning/ml", "/learn/machine-learning", "/courses/machine-learning", "/courses/ml"], prefixes: ["/learning/machine-learning/", "/learning/ml/", "/learn/machine-learning/", "/courses/machine-learning/", "/courses/ml/"] },
  { trackId: "backend-engineering", exact: ["/learning/backend-engineering", "/learning/backend", "/learn/backend-engineering", "/courses/backend-engineering", "/courses/backend"], prefixes: ["/learning/backend-engineering/", "/learning/backend/", "/learn/backend-engineering/", "/courses/backend-engineering/", "/courses/backend/"] },
  { trackId: "frontend-engineering", exact: ["/learning/frontend-engineering", "/learning/frontend", "/learn/frontend-engineering", "/courses/frontend-engineering", "/courses/frontend"], prefixes: ["/learning/frontend-engineering/", "/learning/frontend/", "/learn/frontend-engineering/", "/courses/frontend-engineering/", "/courses/frontend/"] },
  { trackId: "data-analytics", exact: ["/learning/data-analytics", "/learn/data-analytics", "/courses/data-analytics"], prefixes: ["/learning/data-analytics/", "/learn/data-analytics/", "/courses/data-analytics/"] },
  { trackId: "data-science", exact: ["/learning/data-science", "/learn/data-science", "/courses/data-science"], prefixes: ["/learning/data-science/", "/learn/data-science/", "/courses/data-science/"] },
];

const TRACK_MAP = new Map((GENERATED_MANIFEST.tracks || []).map((t) => [t.id, t]));

export function normalizePathname(rawPath = "/") {
  const pathOnly = String(rawPath || "/").split("?")[0].split("#")[0];
  const collapsed = pathOnly.replace(/\/+$/, "").toLowerCase();
  return collapsed || "/";
}

/**
 * Resolve any canonical or alias course/module URL to its canonical track metadata.
 * Returns null for non-module routes (/, /learning, /concepts, /guides, /interview, etc.).
 */
export function resolveTrackContext(pathname) {
  const p = normalizePathname(pathname);
  if (p === "/" || p === "/learning" || p === "/learn" || p === "/courses") {
    return null;
  }

  for (const rule of TRACK_PREFIX_ALIASES) {
    if (rule.exact.includes(p) || rule.prefixes.some((pre) => p.startsWith(pre))) {
      const track = TRACK_MAP.get(rule.trackId) || {
        id: rule.trackId,
        title: rule.trackId,
        route: rule.exact[0],
        modulePrefix: rule.prefixes[0],
      };
      return {
        track,
        trackId: track.id,
        canonicalTrackRoute: track.route,
        isTrackRoot: p === normalizePathname(track.route) || rule.exact.includes(p),
      };
    }
  }

  return null;
}

export function resolveTargetUrl(to, currentPathname = "/") {
  if (!to) {
    return { pathname: normalizePathname(currentPathname), search: "", hash: "", isExternal: false };
  }
  if (typeof to === "string") {
    if (/^(https?:|mailto:|tel:)/i.test(to)) {
      return { pathname: to, search: "", hash: "", isExternal: true };
    }
    if (to.startsWith("#")) {
      return { pathname: normalizePathname(currentPathname), search: "", hash: to, isExternal: false };
    }
    try {
      const base = `https://prepspaces.local${normalizePathname(currentPathname)}`;
      const parsed = new URL(to, base);
      return {
        pathname: normalizePathname(parsed.pathname),
        search: parsed.search || "",
        hash: parsed.hash || "",
        isExternal: false,
      };
    } catch {
      return { pathname: normalizePathname(to), search: "", hash: "", isExternal: false };
    }
  }
  return {
    pathname: normalizePathname(to.pathname || currentPathname),
    search: to.search || "",
    hash: to.hash || "",
    isExternal: false,
  };
}

/**
 * Returns true when transitioning between two modules inside the exact same course track.
 */
export function isSameTrackModuleTransition(currentPathname, targetTo) {
  const fromCtx = resolveTrackContext(currentPathname);
  if (!fromCtx) return false;
  const target = resolveTargetUrl(targetTo, currentPathname);
  if (target.isExternal) return false;
  const toCtx = resolveTrackContext(target.pathname);
  if (!toCtx) return false;
  return fromCtx.trackId === toCtx.trackId;
}

/**
 * Determines whether an in-app navigation should use replace instead of push.
 * - Module-to-module navigation within the same track -> replace
 * - Query/hash updates on the same pathname (tabs, sections, ?topic=X) -> replace
 * - External-to-module entry (Home, /learning, concepts, guides, search, cross-track) -> push
 */
export function shouldReplaceNavigation(currentLocation, targetTo, state = null) {
  if (state?.forcePush === true) return false;
  if (state?.forceReplace === true) return true;

  const currentPath = normalizePathname(currentLocation?.pathname || "/");
  const target = resolveTargetUrl(targetTo, currentPath);
  if (target.isExternal) return false;

  if (target.pathname === currentPath) {
    return true;
  }

  return isSameTrackModuleTransition(currentPath, targetTo);
}

export function saveCoursePageScroll(scrollY) {
  if (typeof window === "undefined") return;
  try {
    const val = Math.max(0, Math.round(Number(scrollY ?? window.scrollY) || 0));
    window.sessionStorage.setItem(COURSE_SCROLL_STORAGE_KEY, String(val));
  } catch {
    // ignore storage errors
  }
}

export function readCoursePageScroll() {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.sessionStorage.getItem(COURSE_SCROLL_STORAGE_KEY);
    const val = Number(raw);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

export function clearCoursePageScroll() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(COURSE_SCROLL_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Shared <Link> helper preserving real <a href> semantics while automatically
 * replacing history on module-to-module navigation within the same track.
 */
export function CourseModuleLink({ to, replace: explicitReplace, state, children, ...rest }) {
  const location = useLocation();
  const autoReplace = useMemo(
    () => Boolean(explicitReplace) || shouldReplaceNavigation(location, to, state),
    [explicitReplace, location, to, state]
  );

  return (
    <Link to={to} replace={autoReplace} state={state} {...rest}>
      {children}
    </Link>
  );
}

/**
 * Determine a logical hierarchy fallback when no in-app history entry exists
 * (e.g. direct URL visit, new tab, external referrer, or hard refresh).
 */
export function getContextualFallback(pathname) {
  const p = normalizePathname(pathname);
  if (!p || p === "/") return "/";

  const ctx = resolveTrackContext(p);
  if (ctx) {
    return ctx.isTrackRoot ? "/learning" : ctx.canonicalTrackRoute;
  }

  if (p.startsWith("/learning/") || p.startsWith("/learn/") || p.startsWith("/courses/")) {
    return "/learning";
  }

  if (p === "/learning" || p === "/learn") {
    return "/";
  }

  return "/";
}

export function NavigationProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  // In-app history stack tracker
  const historyStackRef = useRef([]);
  const isBackActionRef = useRef(false);

  useEffect(() => {
    const currentEntry = location.pathname + location.search;
    const stack = historyStackRef.current;

    if (isBackActionRef.current) {
      isBackActionRef.current = false;
      if (stack.length > 1) {
        stack.pop();
      }
    } else {
      if (stack.length === 0 || stack[stack.length - 1] !== currentEntry) {
        stack.push(currentEntry);
      }
    }
  }, [location.pathname, location.search]);

  // Intercept same-page hash anchors (<a href="#section-1">) globally so browser
  // never pushes hash fragments onto window.history while keeping real <a href>.
  useEffect(() => {
    if (typeof document === "undefined") return undefined;

    const handleHashAnchorClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const targetEl = event.target;
      const anchor = targetEl && typeof targetEl.closest === "function" ? targetEl.closest("a[href]") : null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || !rawHref.startsWith("#")) return;
      if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;

      event.preventDefault();
      const fragmentId = rawHref.slice(1);
      if (fragmentId) {
        const el = document.getElementById(decodeURIComponent(fragmentId));
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      const nextUrl = `${window.location.pathname}${window.location.search}${rawHref}`;
      window.history.replaceState(window.history.state, "", nextUrl);
    };

    document.addEventListener("click", handleHashAnchorClick);
    return () => document.removeEventListener("click", handleHashAnchorClick);
  }, []);

  const goBack = useCallback((explicitFallback) => {
    const historyIdx = window.history.state?.idx;
    const hasInAppStack = historyStackRef.current.length > 1;

    if (hasInAppStack || (typeof historyIdx === "number" && historyIdx > 0)) {
      isBackActionRef.current = true;
      navigate(-1);
    } else {
      const fallback = explicitFallback || getContextualFallback(location.pathname);
      navigate(fallback, { replace: true });
    }
  }, [navigate, location.pathname]);

  // Touch Swipe from Left Edge to Go Back (iOS & Android native feel)
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    let isEdgeSwipe = false;

    const handleTouchStart = (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      if (
        e.target &&
        typeof e.target.closest === "function" &&
        e.target.closest("button, a, input, select, textarea, [role='button'], [data-interactive]")
      ) {
        isEdgeSwipe = false;
        return;
      }
      const touch = e.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      isEdgeSwipe = touchStartX <= 36;
    };

    const handleTouchEnd = (e) => {
      if (!isEdgeSwipe || !e.changedTouches || e.changedTouches.length === 0) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = Math.abs(touch.clientY - touchStartY);

      if (deltaX >= 60 && deltaY < 80) {
        goBack();
      }
      isEdgeSwipe = false;
    };

    const handleTouchCancel = () => {
      isEdgeSwipe = false;
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, [goBack]);

  return (
    <NavigationContext.Provider value={{ goBack, historyStack: historyStackRef.current }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useSafeBack(defaultFallback) {
  const context = useContext(NavigationContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!context) {
    return {
      goBack: (customFallback) => {
        const historyIdx = window.history.state?.idx;
        const hasInAppHistory = typeof historyIdx === "number" && historyIdx > 0;
        if (hasInAppHistory) {
          navigate(-1);
        } else {
          const fallback = customFallback || defaultFallback || getContextualFallback(location.pathname);
          navigate(fallback, { replace: true });
        }
      },
    };
  }

  return {
    goBack: (customFallback) => context.goBack(customFallback || defaultFallback),
  };
}

/**
 * Hook to synchronize topic/lesson index with browser URL search parameters (?topic=X).
 * Always uses { replace: true } so tab/topic clicks never add browser history entries.
 */
export function useSyncedTopic(maxTopicsOrFallback = 100, defaultFallback) {
  const [searchParams, setSearchParams] = useSearchParams();
  const topicParam = searchParams.get("topic");

  const fallback = defaultFallback !== undefined
    ? defaultFallback
    : (maxTopicsOrFallback === 1
        ? 1
        : (Array.isArray(maxTopicsOrFallback)
            ? maxTopicsOrFallback[0]
            : (typeof maxTopicsOrFallback === "string" ? maxTopicsOrFallback : 0)));

  const max = typeof maxTopicsOrFallback === "number" && maxTopicsOrFallback > 1 ? maxTopicsOrFallback : 100;

  const selectedTopic = useMemo(() => {
    if (!topicParam) return fallback;
    if (/^\d+$/.test(topicParam)) {
      const n = parseInt(topicParam, 10);
      const min = typeof fallback === "number" ? Math.min(fallback, 0) : 0;
      return !isNaN(n) && n >= min && n <= max ? n : fallback;
    }
    return topicParam;
  }, [topicParam, max, fallback]);

  const setSelectedTopic = useCallback(
    (action) => {
      const nextValue = typeof action === "function" ? action(selectedTopic) : action;
      if (nextValue === selectedTopic) return;

      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (
            nextValue === fallback ||
            nextValue === 0 ||
            nextValue === "" ||
            nextValue === null ||
            nextValue === undefined
          ) {
            next.delete("topic");
          } else {
            next.set("topic", String(nextValue));
          }
          return next;
        },
        { replace: true }
      );
    },
    [selectedTopic, setSearchParams, fallback]
  );

  return [selectedTopic, setSelectedTopic];
}
