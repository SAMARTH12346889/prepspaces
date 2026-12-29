import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { recordRouteNavigation } from "../services/analyticsService";
import { scheduleAdSenseForRoute } from "../services/adSenseService";
import { BRAND_INFO } from "../data/seoContent";

const MANAGED_JSONLD_IDS = [
  "jsonld-breadcrumbs",
  "jsonld-course",
  "jsonld-webpage",
  "jsonld-software-app",
  "jsonld-faq",
  "jsonld-article",
  "jsonld-techarticle",
];

let seoDepsPromise = null;
function loadSeoDeps() {
  if (!seoDepsPromise) {
    seoDepsPromise = Promise.all([
      import("../data/routeMeta"),
      import("../../backend/src/seo/urlRegistry.js"),
      import("../utils/seoSchema"),
    ]).then(([routeMetaMod, urlRegistryMod, seoSchemaMod]) => ({
      BASE_URL: routeMetaMod.BASE_URL,
      routeMeta: routeMetaMod.routeMeta,
      interviewSeoRouteMeta: urlRegistryMod.getAllInterviewSeoRouteMeta(),
      OG_IMAGE_URL: seoSchemaMod.OG_IMAGE_URL,
      buildBreadcrumbSchema: seoSchemaMod.buildBreadcrumbSchema,
      buildPageJsonLdMap: seoSchemaMod.buildPageJsonLdMap,
    }));
  }
  return seoDepsPromise;
}

function updateMetaTag(attributeName, attributeValue, content) {
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function removeMetaTag(attributeName, attributeValue) {
  const existing = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (existing) existing.remove();
}

function updateCanonicalUrl(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

function setJsonLd(id, data) {
  const existing = document.getElementById(id);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement("script");
  if (!existing) {
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.text = JSON.stringify(data);
}

function resolveRouteMeta(pathname, deps, conceptsMod = null) {
  const { BASE_URL, routeMeta, interviewSeoRouteMeta } = deps;

  if (routeMeta[pathname]) {
    return {
      meta: routeMeta[pathname],
      isArticle: pathname.startsWith("/guides/"),
    };
  }

  if (interviewSeoRouteMeta[pathname]) {
    return {
      meta: interviewSeoRouteMeta[pathname],
      isArticle: true,
    };
  }

  if (pathname === "/pricing") {
    return {
      isArticle: false,
      meta: {
        title: "Pricing — Basic & Premium Plans | PrepSpaces",
        description:
          "Compare PrepSpaces Basic (Free) and Premium plans for AI mock interviews, experience levels, detailed reports, and the Answer Improvement Studio.",
        canonical: `${BASE_URL}/pricing`,
      },
    };
  }

  if (pathname === "/concepts") {
    return {
      isArticle: false,
      meta: {
        title: `Concept Library (${BRAND_INFO.conceptCategoryCount} Hubs, ${BRAND_INFO.conceptCount} Guides) | PrepSpaces`,
        description: `Browse ${BRAND_INFO.conceptCount} concise engineering concept lessons across ${BRAND_INFO.conceptCategoryCount} hubs covering Java, OS, Networks, Security, AI, Cloud, Data, and ML.`,
        canonical: `${BASE_URL}/concepts`,
      },
    };
  }

  if (pathname.startsWith("/concepts/") && conceptsMod) {
    const parts = pathname.slice("/concepts/".length).split("/").filter(Boolean);
    if (parts.length === 1) {
      const cat = conceptsMod.getConceptCategory(parts[0]);
      if (cat) {
        return {
          isArticle: false,
          meta: {
            title: cat.metaTitle,
            description: cat.description,
            canonical: `${BASE_URL}${cat.route}`,
          },
        };
      }
    } else if (parts.length === 2) {
      const concept = conceptsMod.getConceptMetaByPath(parts[0], parts[1]);
      if (concept) {
        return {
          isArticle: true,
          meta: {
            title: concept.metaTitle,
            description: concept.description,
            canonical: `${BASE_URL}${concept.route}`,
          },
        };
      }
    }
  }

  return {
    isArticle: false,
    meta: {
      title: "Page Not Found | PrepSpaces",
      description:
        "The requested PrepSpaces page could not be found. Browse AI interview practice guides or open engineering courses.",
      canonical: `${BASE_URL}${pathname}`,
      robots: "noindex, nofollow",
    },
  };
}

function applySeoToDocument(pathname, meta, isArticle, deps, conceptsMod = null, sendGtagConfig = true) {
  const { OG_IMAGE_URL, buildBreadcrumbSchema, buildPageJsonLdMap } = deps;

  document.title = meta.title;
  updateMetaTag("name", "description", meta.description);
  removeMetaTag("name", "keywords");
  updateMetaTag(
    "name",
    "robots",
    meta.robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  );
  updateCanonicalUrl(meta.canonical);

  updateMetaTag("property", "og:title", meta.title);
  updateMetaTag("property", "og:description", meta.description);
  updateMetaTag("property", "og:url", meta.canonical);
  updateMetaTag("property", "og:type", isArticle ? "article" : "website");
  updateMetaTag("property", "og:site_name", "PrepSpaces");
  updateMetaTag("property", "og:image", OG_IMAGE_URL);
  updateMetaTag("property", "og:image:width", "1200");
  updateMetaTag("property", "og:image:height", "630");
  updateMetaTag("property", "og:image:alt", meta.title);

  updateMetaTag("name", "twitter:card", "summary_large_image");
  updateMetaTag("name", "twitter:url", meta.canonical);
  updateMetaTag("name", "twitter:title", meta.title);
  updateMetaTag("name", "twitter:description", meta.description);
  updateMetaTag("name", "twitter:image", OG_IMAGE_URL);
  updateMetaTag("name", "twitter:image:alt", meta.title);

  const schemaMap = buildPageJsonLdMap(pathname, meta, { conceptsMod });
  const breadcrumbs =
    meta.robots && meta.robots.includes("noindex")
      ? null
      : buildBreadcrumbSchema(pathname, meta.title, { conceptsMod });

  if (breadcrumbs) {
    schemaMap["jsonld-breadcrumbs"] = breadcrumbs;
  }

  for (const id of MANAGED_JSONLD_IDS) {
    setJsonLd(id, schemaMap[id] || null);
  }

  if (sendGtagConfig && typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("config", "G-N10P6557MZ", {
      page_path: pathname,
      page_title: meta.title,
      page_location: window.location.href,
    });
  }
}

/**
 * Checks whether the current prerendered HTML document already has valid SEO tags
 * matching the current route pathname so initial load avoids loading routeMeta + urlRegistry.
 */
function hasMatchingPrerenderedMeta(pathname) {
  if (typeof document === "undefined") return false;
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
  const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
  if (!canonical || !desc) return false;
  try {
    const canPath = new URL(canonical).pathname.replace(/\/+$/, "") || "/";
    return canPath === pathname;
  } catch {
    return false;
  }
}

/**
 * SeoManager Component
 * Lazily loads routeMeta, urlRegistry, and seoSchema only on SPA route transitions
 * (or when prerendered meta is missing), keeping ~300 KB out of the initial JS entry shell.
 */
export default function SeoManager() {
  const location = useLocation();
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    let active = true;
    const pathname = location.pathname.replace(/\/+$/, "") || "/";
    const isInitial = isFirstMountRef.current;
    isFirstMountRef.current = false;

    recordRouteNavigation(pathname);
    scheduleAdSenseForRoute(pathname);

    // On initial mount, prerendered HTML already holds exact title/meta/canonical/JSON-LD
    // AND /gtag-init.js already sent the initial gtag("config") event (H5).
    if (isInitial && hasMatchingPrerenderedMeta(pathname)) {
      return () => {
        active = false;
      };
    }

    const needsConcepts = pathname.startsWith("/concepts/");
    Promise.all([
      loadSeoDeps(),
      needsConcepts ? import("../data/conceptsMeta") : Promise.resolve(null),
    ])
      .then(([deps, conceptsMod]) => {
        if (!active) return;
        const { meta, isArticle } = resolveRouteMeta(pathname, deps, conceptsMod);
        applySeoToDocument(pathname, meta, isArticle, deps, conceptsMod, !isInitial);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [location.pathname]);

  return null;
}
