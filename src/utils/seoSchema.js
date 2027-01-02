import {
  BASE_URL,
  BRAND_INFO,
  HOME_PAGE,
  AI_INTERVIEW_PAGE,
  INTERVIEW_GUIDES,
  getGuideBySlug,
} from "../data/seoContent.js";
import generatedManifest from "../data/generatedManifest.js";
import { COURSE_SEO_ENRICHMENT } from "../data/courseSeoEnrichment.js";
import {
  EDITORIAL_LAST_UPDATED,
  EDITORIAL_PUBLISHED,
  resolveInterviewSeoRoute,
} from "../../backend/src/seo/urlRegistry.js";

export const OG_IMAGE_URL = `${BASE_URL}/og-cover.png`;

export function cleanEntityTitle(rawTitle) {
  return String(rawTitle || "")
    .split("—")[0]
    .split("–")[0]
    .split("|")[0]
    .trim();
}

export function buildOrgRef() {
  return {
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    "name": BRAND_INFO.name,
    "url": BRAND_INFO.url,
    "logo": {
      "@type": "ImageObject",
      "url": BRAND_INFO.logo,
    },
    "sameAs": [BRAND_INFO.instagram],
  };
}

/**
 * Find matching track definition and whether the exact route is that track's canonical Course hub.
 */
export function resolveTrackContext(pathname, tracks = generatedManifest.tracks || []) {
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";

  for (const track of tracks) {
    if (track.route === cleanPath) {
      return { track, isTrackHub: true };
    }
  }

  for (const track of tracks) {
    if (Array.isArray(track.featuredRoutes) && track.featuredRoutes.includes(cleanPath)) {
      return { track, isTrackHub: false };
    }
    if (track.modulePrefix && cleanPath.startsWith(track.modulePrefix)) {
      return { track, isTrackHub: false };
    }
  }

  // Fallback mapping for legacy prefix aliases
  const prefixMap = [
    ["/learning/ai/", "ai-engineering"],
    ["/learning/system-design/", "system-design"],
    ["/learning/os/", "operating-systems"],
    ["/learning/networks/", "computer-networks"],
    ["/learning/cybersecurity/", "cybersecurity"],
    ["/learning/cloud/", "cloud"],
    ["/learning/devops/", "devops"],
    ["/learning/blockchain/", "blockchain"],
    ["/learning/data-engineering/", "data-engineering"],
    ["/learning/machine-learning/", "machine-learning"],
    ["/learning/backend-engineering/", "backend-engineering"],
    ["/learning/frontend-engineering/", "frontend-engineering"],
    ["/learning/data-analytics/", "data-analytics"],
    ["/learning/data-science/", "data-science"],
  ];
  for (const [prefix, id] of prefixMap) {
    if (cleanPath.startsWith(prefix)) {
      const found = tracks.find((t) => t.id === id);
      if (found) return { track: found, isTrackHub: false };
    }
  }

  return { track: null, isTrackHub: false };
}

/**
 * Build canonical BreadcrumbList matching real canonical page titles and canonical URLs.
 */
export function buildBreadcrumbSchema(pathname, title, { tracks = generatedManifest.tracks || [], conceptsMod = null } = {}) {
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  if (cleanPath === "/") return null;

  const cleanCurrentTitle = cleanEntityTitle(title) || "Page";
  const itemListElement = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": `${BASE_URL}/`,
    },
  ];

  // 1. Guides
  if (cleanPath === "/guides") {
    itemListElement.push({ "@type": "ListItem", "position": 2, "name": "Interview Prep Guides", "item": `${BASE_URL}/guides` });
  } else if (cleanPath.startsWith("/guides/")) {
    itemListElement.push({ "@type": "ListItem", "position": 2, "name": "Interview Prep Guides", "item": `${BASE_URL}/guides` });
    itemListElement.push({ "@type": "ListItem", "position": 3, "name": cleanCurrentTitle, "item": `${BASE_URL}${cleanPath}` });
  }
  // 2. Concepts hub, category hubs, concept detail pages
  else if (cleanPath === "/concepts") {
    itemListElement.push({ "@type": "ListItem", "position": 2, "name": "Concept Library", "item": `${BASE_URL}/concepts` });
  } else if (cleanPath.startsWith("/concepts/")) {
    const parts = cleanPath.slice("/concepts/".length).split("/").filter(Boolean);
    itemListElement.push({ "@type": "ListItem", "position": 2, "name": "Concept Library", "item": `${BASE_URL}/concepts` });
    const cat = conceptsMod?.getConceptCategory?.(parts[0]);
    if (parts.length === 1) {
      itemListElement.push({
        "@type": "ListItem",
        "position": 3,
        "name": cat?.title || cleanCurrentTitle,
        "item": `${BASE_URL}/concepts/${parts[0]}`,
      });
    } else if (parts.length >= 2) {
      itemListElement.push({
        "@type": "ListItem",
        "position": 3,
        "name": cat?.title || parts[0],
        "item": `${BASE_URL}${cat?.route || `/concepts/${parts[0]}`}`,
      });
      itemListElement.push({
        "@type": "ListItem",
        "position": 4,
        "name": cleanCurrentTitle,
        "item": `${BASE_URL}${cleanPath}`,
      });
    }
  }
  // 3. Engineering tracks & module pages (guaranteed canonical intermediate track URLs!)
  else if (cleanPath === "/learning") {
    itemListElement.push({ "@type": "ListItem", "position": 2, "name": "Engineering Courses", "item": `${BASE_URL}/learning` });
  } else if (cleanPath.startsWith("/learning/") || cleanPath.startsWith("/courses/")) {
    const { track, isTrackHub } = resolveTrackContext(cleanPath, tracks);
    itemListElement.push({ "@type": "ListItem", "position": 2, "name": "Engineering Courses", "item": `${BASE_URL}/learning` });
    if (track && isTrackHub) {
      itemListElement.push({
        "@type": "ListItem",
        "position": 3,
        "name": track.title,
        "item": `${BASE_URL}${track.route}`,
      });
    } else if (track) {
      itemListElement.push({
        "@type": "ListItem",
        "position": 3,
        "name": track.title,
        "item": `${BASE_URL}${track.route}`,
      });
      itemListElement.push({
        "@type": "ListItem",
        "position": 4,
        "name": cleanCurrentTitle,
        "item": `${BASE_URL}${cleanPath}`,
      });
    } else {
      itemListElement.push({
        "@type": "ListItem",
        "position": 3,
        "name": cleanCurrentTitle,
        "item": `${BASE_URL}${cleanPath}`,
      });
    }
  }
  // 3b. /ai-interview/* categories, company simulations, and curated module deep-dives
  else if (cleanPath.startsWith("/ai-interview/")) {
    itemListElement.push({
      "@type": "ListItem",
      "position": 2,
      "name": "AI Interview Practice",
      "item": `${BASE_URL}/ai-interview`,
    });
    const resolved = resolveInterviewSeoRoute(cleanPath);
    const entry = resolved && !resolved.isRedirectAlias ? resolved.entry : null;
    if (entry?.parentPath) {
      const parentResolved = resolveInterviewSeoRoute(entry.parentPath);
      const parentEntry = parentResolved?.entry;
      if (parentEntry) {
        itemListElement.push({
          "@type": "ListItem",
          "position": 3,
          "name": parentEntry.shortTitle,
          "item": `${BASE_URL}${parentEntry.path}`,
        });
        itemListElement.push({
          "@type": "ListItem",
          "position": 4,
          "name": entry.shortTitle || cleanCurrentTitle,
          "item": `${BASE_URL}${entry.path}`,
        });
      } else {
        itemListElement.push({
          "@type": "ListItem",
          "position": 3,
          "name": entry.shortTitle || cleanCurrentTitle,
          "item": `${BASE_URL}${entry.path}`,
        });
      }
    } else {
      itemListElement.push({
        "@type": "ListItem",
        "position": 3,
        "name": entry?.shortTitle || cleanCurrentTitle,
        "item": `${BASE_URL}${entry?.path || cleanPath}`,
      });
    }
  }
  // 4. Top-level pages (/ai-interview, /about, /privacy-policy, /terms-of-service, etc.)
  else {
    itemListElement.push({
      "@type": "ListItem",
      "position": 2,
      "name": cleanCurrentTitle,
      "item": `${BASE_URL}${cleanPath}`,
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": itemListElement,
  };
}

/**
 * Compute authoritative Schema.org JSON-LD blocks keyed by script ID for any route.
 */
export function buildPageJsonLdMap(pathname, meta, {
  conceptsMod = null,
  tracks = generatedManifest.tracks || [],
  datePublished = "2026-11-01",
  dateModified = "2026-12-03",
} = {}) {
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const result = {};

  const isUtilityRoute =
    cleanPath === "/login" ||
    cleanPath === "/register" ||
    cleanPath === "/dashboard" ||
    cleanPath === "/interview" ||
    cleanPath === "/interview/results";

  if (isUtilityRoute || (meta?.robots && meta.robots.includes("noindex"))) {
    return result;
  }

  const orgRef = buildOrgRef();
  const cleanTitle = cleanEntityTitle(meta?.title);

  // 1. Homepage FAQPage (matches the 4 visible FAQs rendered on /)
  if (cleanPath === "/") {
    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
    };
    result["jsonld-faq"] = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": HOME_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": { "@type": "Answer", "text": faq.answer },
      })),
    };
    return result;
  }

  // 2. /ai-interview (WebPage + SoftwareApplication + FAQPage matching the 8 visible FAQs)
  if (cleanPath === "/ai-interview") {
    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "about": { "@type": "Thing", "name": "AI Interview Practice" },
      "publisher": orgRef,
    };
    result["jsonld-software-app"] = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "PrepSpaces AI Mock Interview Platform",
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Web Browser",
      "url": `${BASE_URL}/ai-interview`,
      "description": AI_INTERVIEW_PAGE.directDefinition,
      "image": OG_IMAGE_URL,
      "featureList": [
        `${BRAND_INFO.courseCount} technical interview tracks covering ${BRAND_INFO.moduleCount} interview modules`,
        `${BRAND_INFO.trackCount} full self-paced courses (${BRAND_INFO.totalModuleCount} modules total)`,
        `${BRAND_INFO.questionsPerSession} non-repeating technical interview questions per session`,
        "Spoken voice playback with visible text prompts",
        "Real-time voice transcription and weighted 0–100 (0–4) rubric scoring",
        "Question-by-question report with ideal expected answers",
      ],
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "category": "Free",
      },
      "publisher": orgRef,
    };
    result["jsonld-faq"] = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": AI_INTERVIEW_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": { "@type": "Answer", "text": faq.answer },
      })),
    };
    return result;
  }

  // 2b. /ai-interview/* dedicated SEO landing pages (WebPage + TechArticle; no fabricated Course/AggregateRating)
  if (cleanPath.startsWith("/ai-interview/")) {
    const resolved = resolveInterviewSeoRoute(cleanPath);
    const entry = resolved && !resolved.isRedirectAlias ? resolved.entry : null;
    if (!entry) return result;

    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "datePublished": EDITORIAL_PUBLISHED,
      "dateModified": EDITORIAL_LAST_UPDATED,
      "publisher": orgRef,
    };

    result["jsonld-techarticle"] = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "headline": cleanTitle || entry.h1,
      "description": meta.description,
      "url": meta.canonical,
      "image": OG_IMAGE_URL,
      "inLanguage": "en",
      "proficiencyLevel": entry.moduleId ? "Intermediate to Expert" : "Beginner to Expert",
      "datePublished": EDITORIAL_PUBLISHED,
      "dateModified": EDITORIAL_LAST_UPDATED,
      "author": orgRef,
      "publisher": orgRef,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": meta.canonical,
      },
      "isPartOf": {
        "@type": "WebPage",
        "@id": entry.parentPath ? `${BASE_URL}${entry.parentPath}` : `${BASE_URL}/ai-interview`,
      },
    };
    return result;
  }

  // 3. /about
  if (cleanPath === "/about") {
    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": orgRef,
    };
    return result;
  }

  // 4. /guides hub
  if (cleanPath === "/guides") {
    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": INTERVIEW_GUIDES.map((g, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": g.title,
          "url": `${BASE_URL}${g.route}`,
        })),
      },
    };
    return result;
  }

  // 5. /guides/:slug -> Article (with image, author, publisher, datePublished, dateModified)
  if (cleanPath.startsWith("/guides/")) {
    const slug = cleanPath.replace("/guides/", "");
    const guide = getGuideBySlug(slug);
    if (guide) {
      result["jsonld-article"] = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": guide.title,
        "description": guide.description,
        "image": OG_IMAGE_URL,
        "articleSection": guide.category,
        "datePublished": guide.publishedDate,
        "dateModified": guide.updatedDate || dateModified || guide.publishedDate,
        "inLanguage": "en",
        "mainEntityOfPage": { "@type": "WebPage", "@id": `${BASE_URL}${guide.route}` },
        "author": orgRef,
        "publisher": orgRef,
      };
    }
    return result;
  }

  // 6. /concepts hub
  if (cleanPath === "/concepts" && conceptsMod) {
    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": conceptsMod.CONCEPT_CATEGORIES.map((cat, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": cat.title,
          "url": `${BASE_URL}${cat.route}`,
        })),
      },
    };
    return result;
  }

  // 7. /concepts/:cat & /concepts/:cat/:slug
  if (cleanPath.startsWith("/concepts/") && conceptsMod) {
    const parts = cleanPath.slice("/concepts/".length).split("/").filter(Boolean);
    if (parts.length === 1) {
      const cat = conceptsMod.getConceptCategory(parts[0]);
      if (cat) {
        const catConcepts = conceptsMod.getConceptsByCategory(cat.id);
        result["jsonld-webpage"] = {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": meta.title,
          "description": meta.description,
          "url": meta.canonical,
          "isPartOf": { "@id": `${BASE_URL}/#website` },
          "mainEntity": {
            "@type": "ItemList",
            "itemListElement": catConcepts.map((c, idx) => ({
              "@type": "ListItem",
              "position": idx + 1,
              "name": c.title,
              "url": `${BASE_URL}${c.route}`,
            })),
          },
        };
        result["jsonld-definedtermset"] = {
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          "@id": `${BASE_URL}${cat.route}#defined-term-set`,
          "name": cat.title,
          "description": cat.description,
          "url": `${BASE_URL}${cat.route}`,
          "hasDefinedTerm": catConcepts.map((c) => ({
            "@type": "DefinedTerm",
            "name": c.title,
            "description": c.directAnswer || c.description,
            "url": `${BASE_URL}${c.route}`,
          })),
        };
      }
      return result;
    }
    if (parts.length === 2) {
      const concept = conceptsMod.getConceptByPath(parts[0], parts[1]);
      if (concept) {
        const parentCat = conceptsMod.getConceptCategory(concept.category);
        const relConcepts = conceptsMod.resolveRelatedConcepts
          ? conceptsMod.resolveRelatedConcepts(concept).slice(0, 5)
          : [];
        result["jsonld-techarticle"] = {
          "@context": "https://schema.org",
          "@type": "TechArticle",
          "headline": concept.title,
          "description": concept.description,
          "image": OG_IMAGE_URL,
          "articleSection": `${concept.category} / ${concept.subcategory}`,
          "proficiencyLevel": concept.difficulty || "Intermediate",
          "datePublished": concept.publishedAt,
          "dateModified": concept.updatedAt || dateModified,
          "inLanguage": "en",
          "mainEntityOfPage": { "@type": "WebPage", "@id": `${BASE_URL}${concept.route}` },
          "author": orgRef,
          "publisher": orgRef,
          "about": {
            "@type": "DefinedTerm",
            "name": concept.title,
            "description": concept.directAnswer || concept.description,
            "url": `${BASE_URL}${concept.route}`,
            ...(parentCat
              ? {
                  "inDefinedTermSet": {
                    "@type": "DefinedTermSet",
                    "@id": `${BASE_URL}${parentCat.route}#defined-term-set`,
                    "name": parentCat.title,
                    "url": `${BASE_URL}${parentCat.route}`,
                  },
                }
              : {}),
          },
          ...(relConcepts.length > 0
            ? {
                "mentions": relConcepts.map((rc) => ({
                  "@type": "Thing",
                  "name": rc.title,
                  "url": `${BASE_URL}${rc.route}`,
                })),
              }
            : {}),
          ...(concept.relatedCourse?.route
            ? {
                "isPartOf": concept.relatedCourse.route.startsWith("/ai-interview")
                  ? {
                      "@type": "WebPage",
                      "@id": `${BASE_URL}${concept.relatedCourse.route}`,
                      "name": concept.relatedCourse.title,
                      "url": `${BASE_URL}${concept.relatedCourse.route}`,
                    }
                  : {
                      "@type": "Course",
                      "@id": `${BASE_URL}${concept.relatedCourse.route}#course`,
                      "name": concept.relatedCourse.title,
                      "url": `${BASE_URL}${concept.relatedCourse.route}`,
                    },
              }
            : {}),
        };
        result["jsonld-definedterm"] = {
          "@context": "https://schema.org",
          "@type": "DefinedTerm",
          "@id": `${BASE_URL}${concept.route}#term`,
          "name": concept.title,
          "description": concept.directAnswer || concept.description,
          "url": `${BASE_URL}${concept.route}`,
          ...(parentCat
            ? {
                "inDefinedTermSet": {
                  "@type": "DefinedTermSet",
                  "@id": `${BASE_URL}${parentCat.route}#defined-term-set`,
                  "name": parentCat.title,
                  "url": `${BASE_URL}${parentCat.route}`,
                },
              }
            : {}),
        };
        if (Array.isArray(concept.interviewQuestions) && concept.interviewQuestions.length > 0) {
          result["jsonld-faq"] = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": concept.interviewQuestions.map((q) => ({
              "@type": "Question",
              "name": q.question,
              "acceptedAnswer": { "@type": "Answer", "text": q.answer },
            })),
          };
        }
      }
      return result;
    }
  }

  // 8. /learning directory hub
  if (cleanPath === "/learning") {
    result["jsonld-webpage"] = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": tracks.map((t, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": t.title,
          "url": `${BASE_URL}${t.route}`,
        })),
      },
    };
    return result;
  }

  // 9. Track Hubs (Course + Offer + FAQPage) vs Module Pages (TechArticle with isPartOf, about, mentions)
  if (cleanPath.startsWith("/learning/") || cleanPath.startsWith("/courses/")) {
    const { track, isTrackHub } = resolveTrackContext(cleanPath, tracks);
    const enrichment = track ? COURSE_SEO_ENRICHMENT[track.id] : null;
    if (track && isTrackHub) {
      const courseParts = Array.isArray(track.modules)
        ? track.modules.slice(0, 30).map((m) => ({
            "@type": "LearningResource",
            "name": m.title,
            "url": `${BASE_URL}${m.path}`,
          }))
        : [];
      result["jsonld-course"] = {
        "@context": "https://schema.org",
        "@type": "Course",
        "@id": `${BASE_URL}${track.route}#course`,
        "name": track.title,
        "description": enrichment?.directDefinition || meta.description,
        "url": `${BASE_URL}${track.route}`,
        "image": OG_IMAGE_URL,
        "educationalLevel": "University / Professional Systems Engineering",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        ...(enrichment?.timeRequired ? { "timeRequired": enrichment.timeRequired } : {}),
        ...(enrichment?.teaches?.length ? { "teaches": enrichment.teaches } : {}),
        ...(courseParts.length ? { "hasPart": courseParts } : {}),
        "provider": orgRef,
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "category": "Free",
        },
        "hasCourseInstance": {
          "@type": "CourseInstance",
          "courseMode": "Online",
        },
      };
      if (enrichment?.faqs?.length) {
        result["jsonld-faq"] = {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": enrichment.faqs.map((f) => ({
            "@type": "Question",
            "name": f.question,
            "acceptedAnswer": { "@type": "Answer", "text": f.answer },
          })),
        };
      }
    } else {
      const parentRef = track
        ? {
            "@type": "Course",
            "@id": `${BASE_URL}${track.route}#course`,
            "name": track.title,
            "url": `${BASE_URL}${track.route}`,
          }
        : undefined;

      result["jsonld-techarticle"] = {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": cleanTitle,
        "description": meta.description,
        "url": meta.canonical,
        "image": OG_IMAGE_URL,
        "inLanguage": "en",
        "proficiencyLevel": "Intermediate to Advanced",
        "datePublished": datePublished,
        "dateModified": dateModified,
        "author": orgRef,
        "publisher": orgRef,
        "about": {
          "@type": "Thing",
          "name": cleanTitle,
          ...(track ? { "description": `${track.title} module: ${meta.description}` } : {}),
        },
        ...(enrichment?.primaryReferences?.length
          ? {
              "mentions": enrichment.primaryReferences.slice(0, 4).map((ref) => ({
                "@type": "CreativeWork",
                "name": ref.title,
                "url": ref.url,
              })),
            }
          : {}),
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": meta.canonical,
        },
        ...(parentRef ? { "isPartOf": parentRef } : {}),
      };
    }
    return result;
  }

  // 10. Legal / other public pages (/privacy-policy, /terms-of-service)
  result["jsonld-webpage"] = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": meta.title,
    "description": meta.description,
    "url": meta.canonical,
    "isPartOf": { "@id": `${BASE_URL}/#website` },
  };
  return result;
}
