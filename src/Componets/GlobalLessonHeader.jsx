import React from "react";
import { useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import { inferPageType } from "../services/analyticsService";

/**
 * Shared route check so GlobalLessonHeader and ModuleLoadingSkeleton agree
 * and never mount two stacked SiteHeader bars during lazy route transitions.
 */
export function isGlobalLessonHeaderRoute(pathname) {
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const pageType = inferPageType(cleanPath);
  return (
    (pageType === "course_overview" || pageType === "course_module") &&
    cleanPath !== "/learning/devops"
  );
}

/**
 * Renders the single unified opaque SiteHeader at full viewport width for all
 * lesson pages (/learning/*, /courses/*), while leaving index/overview pages
 * that mount SiteHeader directly untouched (no double headers).
 */
export default function GlobalLessonHeader() {
  const { pathname } = useLocation();
  if (!isGlobalLessonHeaderRoute(pathname)) {
    return null;
  }
  return <SiteHeader ctaId="lesson_header_try_q1" />;
}
