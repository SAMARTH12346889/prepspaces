import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Router,
  UNSAFE_createBrowserHistory,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import {
  normalizePathname,
  readCoursePageScroll,
  shouldReplaceNavigation,
} from "../utils/navigation";

/**
 * Custom BrowserRouter using UNSAFE_createBrowserHistory({ v5Compat: true }) so any
 * in-track module-to-module push or same-route search/hash push automatically converts
 * to history.replace, keeping React Router's internal index and action in sync.
 */
export function SmartBrowserRouter({ basename, children, useTransitions, window: windowProp }) {
  const rawHistoryRef = useRef(null);
  if (rawHistoryRef.current == null) {
    rawHistoryRef.current = UNSAFE_createBrowserHistory({
      window: windowProp,
      v5Compat: true,
    });
  }
  const rawHistory = rawHistoryRef.current;

  const smartNavigator = useMemo(
    () => ({
      get action() {
        return rawHistory.action;
      },
      get location() {
        return rawHistory.location;
      },
      createHref: (to) => rawHistory.createHref(to),
      createURL: (to) => rawHistory.createURL(to),
      encodeLocation: (to) => rawHistory.encodeLocation(to),
      listen: (fn) => rawHistory.listen(fn),
      go: (delta) => rawHistory.go(delta),
      back: () => rawHistory.back(),
      forward: () => rawHistory.forward(),
      replace: (to, state) => rawHistory.replace(to, state),
      push: (to, state) => {
        if (shouldReplaceNavigation(rawHistory.location, to, state)) {
          return rawHistory.replace(to, state);
        }
        return rawHistory.push(to, state);
      },
    }),
    [rawHistory]
  );

  const [state, setStateImpl] = useState({
    action: rawHistory.action,
    location: rawHistory.location,
  });

  const setState = useCallback(
    (newState) => {
      if (useTransitions === false) {
        setStateImpl(newState);
      } else {
        React.startTransition(() => setStateImpl(newState));
      }
    },
    [useTransitions]
  );

  useLayoutEffect(() => rawHistory.listen(setState), [rawHistory, setState]);

  return (
    <Router
      basename={basename}
      location={state.location}
      navigationType={state.action}
      navigator={smartNavigator}
      useTransitions={useTransitions}
    >
      {children}
    </Router>
  );
}

/**
 * Preserves course-catalog scroll when returning via Back/Forward (POP) or
 * "Back to course", while scrolling cleanly to top on fresh page & module visits.
 */
export function ScrollToTop() {
  const { pathname, state } = useLocation();
  const navigationType = useNavigationType();
  const prevPathRef = useRef(normalizePathname(pathname));

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    const cleanPath = normalizePathname(pathname);
    if (cleanPath === prevPathRef.current) return;
    prevPathRef.current = cleanPath;

    const returningToCoursePage =
      cleanPath === "/learning" &&
      (navigationType === "POP" || state?.restoreCourseScroll === true) &&
      readCoursePageScroll() > 0;

    if (returningToCoursePage) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, navigationType, state]);

  return null;
}
