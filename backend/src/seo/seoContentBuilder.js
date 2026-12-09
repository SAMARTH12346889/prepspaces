/**
 * Complete Server-Side & Build-Time SEO/AEO/GEO Content Registry & Builder.
 * Powers:
 * - Backend endpoints: GET /api/interviews/seo/manifest & GET /api/interviews/seo/page
 * - Build-time static HTML prerenderer, sitemap.xml, and llms.txt generators
 */
import {
  ALL_INTERVIEW_SEO_ROUTES,
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
  INTERVIEW_GROUP_LABELS,
  INTERVIEW_SEO_REDIRECT_ALIASES,
  resolveInterviewSeoRoute,
} from "./urlRegistry.js";
import { assembleInterviewSeoPage } from "./seoPageAssembler.js";
import { CORE_TRACKS_SEO } from "./data/coreTracks.js";
import { PROGRAMMING_SEO } from "./data/programmingLanguages.js";
import { FRONTEND_BACKEND_SEO } from "./data/frontendBackend.js";
import { DB_QA_MOBILE_SEO } from "./data/databaseTestingMobile.js";
import { SPECIALIZATIONS_GENERAL_SEO } from "./data/specializationsGeneral.js";
import { COMPANIES_GLOBAL_SEO } from "./data/companiesGlobal.js";
import { COMPANIES_INDIAN_SEO } from "./data/companiesIndian.js";
import { CURATED_MODULES_SEO } from "./data/curatedModules.js";
import { getModuleBankList } from "../data/expandedInterviewBank.js";

const ALL_AUTHORED_RECORDS = {
  ...CORE_TRACKS_SEO,
  ...PROGRAMMING_SEO,
  ...FRONTEND_BACKEND_SEO,
  ...DB_QA_MOBILE_SEO,
  ...SPECIALIZATIONS_GENERAL_SEO,
  ...COMPANIES_GLOBAL_SEO,
  ...COMPANIES_INDIAN_SEO,
  ...CURATED_MODULES_SEO,
};

const PAGE_CACHE = new Map();

/**
 * Returns full hydrated SEO/AEO/GEO page payload for any registered /ai-interview/... path.
 */
export function getInterviewSeoPage(pathname) {
  const resolved = resolveInterviewSeoRoute(pathname);
  if (!resolved) return null;
  if (resolved.isRedirectAlias) {
    return {
      isRedirectAlias: true,
      redirectTo: resolved.redirectTo,
      page: null,
    };
  }

  const { entry } = resolved;
  if (!PAGE_CACHE.has(entry.path)) {
    const authored = ALL_AUTHORED_RECORDS[entry.path];
    if (!authored) return null;
    const assembled = assembleInterviewSeoPage(entry, authored);
    if (!assembled) return null;
    const bankCount = getModuleBankList(entry.categoryId, entry.moduleId || "all", entry.companyId).length;
    assembled.bankQuestionCount = bankCount > 0 ? bankCount : (assembled.modules?.length || 0) * 10;
    PAGE_CACHE.set(entry.path, assembled);
  }

  return {
    isRedirectAlias: false,
    redirectTo: null,
    page: PAGE_CACHE.get(entry.path),
  };
}

/**
 * Returns all 139 assembled SEO pages for static build prerendering and validation.
 */
export function getAllInterviewSeoPages() {
  const list = [];
  for (const entry of ALL_INTERVIEW_SEO_ROUTES) {
    const res = getInterviewSeoPage(entry.path);
    if (res?.page) list.push(res.page);
  }
  return list;
}

/**
 * Returns structured manifest grouped by interview type for navigation, discovery, and /api/interviews/seo/manifest.
 */
export function getInterviewSeoManifest() {
  const groups = {};
  for (const [key, label] of Object.entries(INTERVIEW_GROUP_LABELS)) {
    groups[key] = {
      id: key,
      label,
      items: [],
    };
  }

  for (const entry of INTERVIEW_CATEGORY_ROUTES) {
    const bucket = groups[entry.group];
    if (!bucket) continue;
    bucket.items.push({
      path: entry.path,
      slug: entry.slug,
      shortTitle: entry.shortTitle,
      h1: entry.h1,
      metaTitle: entry.metaTitle,
      metaDescription: entry.metaDescription,
      categoryId: entry.categoryId,
      companyId: entry.companyId || null,
      courseRoute: entry.courseRoute || null,
      conceptHubRoute: entry.conceptHubRoute || null,
    });
  }

  const moduleGuides = INTERVIEW_CURATED_MODULE_ROUTES.map((m) => ({
    path: m.path,
    parentPath: m.parentPath,
    slug: m.slug,
    shortTitle: m.shortTitle,
    h1: m.h1,
    metaTitle: m.metaTitle,
    metaDescription: m.metaDescription,
    categoryId: m.categoryId,
    companyId: m.companyId || null,
    moduleId: m.moduleId,
  }));

  return {
    totalCategoriesAndCompanies: INTERVIEW_CATEGORY_ROUTES.length,
    totalCuratedModules: INTERVIEW_CURATED_MODULE_ROUTES.length,
    totalSeoPages: ALL_INTERVIEW_SEO_ROUTES.length,
    redirectAliases: { ...INTERVIEW_SEO_REDIRECT_ALIASES },
    groups: Object.values(groups),
    moduleGuides,
  };
}
