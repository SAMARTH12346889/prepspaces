import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";

const CoreTracksSeoPage = React.lazy(() => import("../Pages/seo/CoreTracksSeoPage"));
const ProgrammingSeoPage = React.lazy(() => import("../Pages/seo/ProgrammingSeoPage"));
const FrontendBackendSeoPage = React.lazy(() => import("../Pages/seo/FrontendBackendSeoPage"));
const DbQaMobileSeoPage = React.lazy(() => import("../Pages/seo/DbQaMobileSeoPage"));
const SpecGeneralSeoPage = React.lazy(() => import("../Pages/seo/SpecGeneralSeoPage"));
const CompaniesGlobalSeoPage = React.lazy(() => import("../Pages/seo/CompaniesGlobalSeoPage"));
const CompaniesIndianSeoPage = React.lazy(() => import("../Pages/seo/CompaniesIndianSeoPage"));
const CuratedModulesSeoPage = React.lazy(() => import("../Pages/seo/CuratedModulesSeoPage"));
const NotFound = React.lazy(() => import("../Pages/NotFound"));

const GLOBAL_COMPANY_SLUGS = new Set([
  "google",
  "amazon",
  "microsoft",
  "meta",
  "apple",
  "netflix",
  "nvidia",
  "adobe",
  "oracle",
  "salesforce",
  "ibm",
  "uber",
  "atlassian",
  "cisco",
  "intel",
]);

let cachedRouteMap = null;
let routeMapPromise = null;

function loadInterviewRouteMap() {
  if (cachedRouteMap) return Promise.resolve(cachedRouteMap);
  if (!routeMapPromise) {
    routeMapPromise = import("../../backend/src/seo/urlRegistry.js").then((mod) => {
      const map = new Map();
      for (const entry of [
        ...(mod.INTERVIEW_CATEGORY_ROUTES || []),
        ...(mod.INTERVIEW_CURATED_MODULE_ROUTES || []),
      ]) {
        map.set(entry.path.replace(/\/+$/, ""), entry);
      }
      cachedRouteMap = map;
      return map;
    });
  }
  return routeMapPromise;
}

function renderEntry(entry) {
  if (!entry) return <NotFound />;
  if (entry.moduleId) return <CuratedModulesSeoPage />;
  if (entry.group === "core") return <CoreTracksSeoPage />;
  if (entry.group === "programming") return <ProgrammingSeoPage />;
  if (entry.group === "frontend" || entry.group === "backend") return <FrontendBackendSeoPage />;
  if (entry.group === "database" || entry.group === "testing" || entry.group === "mobile") {
    return <DbQaMobileSeoPage />;
  }
  if (entry.group === "specializations" || entry.group === "general") return <SpecGeneralSeoPage />;
  if (entry.group === "companies") {
    return GLOBAL_COMPANY_SLUGS.has(entry.slug) ? (
      <CompaniesGlobalSeoPage />
    ) : (
      <CompaniesIndianSeoPage />
    );
  }
  return <CoreTracksSeoPage />;
}

/**
 * Parameterized router for all /ai-interview/* SEO category & curated-module routes.
 * Keeps urlRegistry.js (155 KB) completely out of the initial entry bundle while
 * preserving 100% of existing canonical URLs and slice-page code splitting.
 */
export default function InterviewSeoRouter() {
  const { pathname } = useLocation();
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const [routeMap, setRouteMap] = useState(cachedRouteMap);

  useEffect(() => {
    let active = true;
    if (!routeMap) {
      loadInterviewRouteMap().then((map) => {
        if (active) setRouteMap(map);
      });
    }
    return () => {
      active = false;
    };
  }, [routeMap]);

  if (!routeMap) {
    return <ModuleLoadingSkeleton />;
  }

  return renderEntry(routeMap.get(cleanPath) || null);
}
