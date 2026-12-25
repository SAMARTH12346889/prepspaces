import React from "react";
import { useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import { inferPageType } from "../services/analyticsService";

/**
 * Renders the single unified opaque SiteHeader at full viewport width for all
 * 274 lesson pages (/learning/*, /courses/*), while leaving index/overview pages
 * that mount SiteHeader directly untouched (no double headers).
 */
export default function GlobalLessonHeader() {
  const { pathname } = useLocation();
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const pageType = inferPageType(cleanPath);

  const isLessonRoute =
    (pageType === "course_overview" || pageType === "course_module") &&
    cleanPath !== "/learning/devops";

  if (!isLessonRoute) {
    return null;
  }

  return <SiteHeader ctaId="lesson_header_try_q1" />;
}
