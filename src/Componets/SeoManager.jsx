import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { recordRouteNavigation } from "../services/analyticsService";
import { scheduleAdSenseForRoute } from "../services/adSenseService";
import {
  AI_INTERVIEW_PAGE,
  HOME_PAGE,
  INTERVIEW_GUIDES,
  BRAND_INFO,
  getGuideBySlug,
} from "../data/seoContent";

import { BASE_URL, routeMeta } from "../data/routeMeta";

/**
 * Helper to update or create a `<meta>` tag by name or property
 */
function updateMetaTag(attributeName, attributeValue, content) {
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

/**
 * Helper to update or create `<link rel="canonical">`
 */
function updateCanonicalUrl(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

/**
 * Helper to inject or update BreadcrumbList JSON-LD on nested pages
 */
/**
 * Helper to inject or update Schema.org Course JSON-LD dynamically
 */
function updateCourseSchema(pathname, meta) {
  let script = document.getElementById("jsonld-course");
  const isCoursePage =
    pathname.startsWith("/learning/") ||
    pathname.startsWith("/courses/") ||
    pathname.startsWith("/learn/");

  if (!isCoursePage || pathname === "/learning" || pathname === "/learn") {
    if (script) script.remove();
    return;
  }

  const cleanTitle = meta.title.split("—")[0].split("–")[0].split("|")[0].trim();
  const courseData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": cleanTitle,
    "description": meta.description,
    "url": meta.canonical,
    "educationalLevel": "University / Professional Systems Engineering",
    "inLanguage": "en",
    "isAccessibleForFree": true,
    "provider": {
      "@type": "Organization",
      "name": "PrepSpaces",
      "url": "https://prepspaces.com",
      "sameAs": ["https://www.instagram.com/prepspaces/"]
    },
    "hasCourseInstance": {
      "@type": "CourseInstance",
      "courseMode": "Online",
      "courseWorkload": "PT2H",
    },
  };

  if (pathname.includes("data-analytics")) {
    courseData.teaches = [
      "Excel, spreadsheet analytics, PivotTables, and Power Query (M)",
      "Relational databases, SQL querying, joins, CTEs, window functions, and data validation",
      "Python, NumPy, Pandas data cleaning, EDA, and statistical modeling",
      "Dimensional modeling, star schemas, and analytical data design",
      "Power BI Desktop, DAX fundamentals, Time Intelligence, visual design, and Power BI Service (RLS, OLS, Gateways, Deployment Pipelines)",
      "Tableau Desktop, LOD expressions (FIXED/INCLUDE/EXCLUDE), Dashboard Actions, and Looker Studio",
      "Industry analytics across Marketing, Sales, Customer (RFM/CLV), Product, Finance, Operations, Supply Chain, HR, Healthcare, and E-Commerce",
      "Data Storytelling, Decision Intelligence (ROI, NPV, EMV, Linear Optimization), Responsible AI, Capstones, and PL-300 readiness"
    ];
  }
  if (pathname.includes("data-engineering")) {
    courseData.teaches = [
      "Data engineering lifecycle and architecture principles",
      "OLTP vs OLAP transactional and analytical system design",
      "Batch processing vs continuous event stream processing (Kafka, Spark)",
      "ETL vs ELT pipeline design and transformation patterns",
      "Data warehouses, data lakes, and modern lakehouses (Delta Lake, Apache Iceberg)",
      "Data quality dimensions: accuracy, completeness, consistency, validity, uniqueness, timeliness",
      "Hands-on data pipeline implementation in Python and Pandas"
    ];
  }
  if (pathname.includes("blockchain")) {
    courseData.teaches = [
      "Bitcoin architecture and UTXO transaction model",
      "Ethereum Virtual Machine (EVM) architecture and opcode execution",
      "Solidity programming, inheritance, and architectural patterns",
      "Smart contract security auditing, reentrancy defense, and formal verification",
      "DeFi protocols, automated market makers (AMM), and lending pools",
      "Layer 2 scaling, optimistic rollups, and zero-knowledge proofs",
      "Enterprise blockchain with Hyperledger Fabric and Go chaincode",
      "High-performance Solana development with Rust and Anchor"
    ];
  }

  setJsonLd("jsonld-course", courseData);
}

function setJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!data) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.text = JSON.stringify(data);
}

function updateBreadcrumbs(pathname, title) {
  if (pathname === "/" || pathname === "") {
    setJsonLd("jsonld-breadcrumbs", null);
    return;
  }

  const parts = pathname.split("/").filter(Boolean);
  const itemListElement = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": `${BASE_URL}/`,
    },
  ];

  let currentPath = "";
  parts.forEach((part, index) => {
    currentPath += `/${part}`;
    const cleanName =
      index === parts.length - 1
        ? title.split("—")[0].split("|")[0].trim()
        : part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ");

    itemListElement.push({
      "@type": "ListItem",
      "position": index + 2,
      "name": cleanName,
      "item": `${BASE_URL}${currentPath}`,
    });
  });

  setJsonLd("jsonld-breadcrumbs", {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": itemListElement,
  });
}

function updatePageSchemas(pathname, meta, conceptsMod = null) {
  // Remove previous page-specific schema nodes before applying current route's schema
  setJsonLd("jsonld-webpage", null);
  setJsonLd("jsonld-software-app", null);
  setJsonLd("jsonld-faq", null);
  setJsonLd("jsonld-article", null);
  setJsonLd("jsonld-techarticle", null);

  const isUtilityRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/dashboard" ||
    pathname === "/interview";

  if (isUtilityRoute || meta.robots === "noindex, nofollow") {
    return;
  }

  const orgRef = {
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

  if (pathname === "/") {
    setJsonLd("jsonld-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": HOME_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer,
        },
      })),
    });
    return;
  }

  if (pathname === "/ai-interview") {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "about": {
        "@type": "Thing",
        "name": "AI Interview Practice",
      },
      "publisher": orgRef,
    });
    setJsonLd("jsonld-software-app", {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "PrepSpaces AI Mock Interview Platform",
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Web Browser",
      "url": `${BASE_URL}/ai-interview`,
      "description": AI_INTERVIEW_PAGE.directDefinition,
      "featureList": [
        "10 technical engineering tracks covering 216 curriculum modules",
        "7 non-repeating technical interview questions per session",
        "Spoken voice playback with visible text prompts",
        "Real-time voice transcription and automated 1-10 rubric scoring",
        "Question-by-question report with ideal expected answers",
      ],
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "publisher": orgRef,
    });
    setJsonLd("jsonld-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": AI_INTERVIEW_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer,
        },
      })),
    });
    return;
  }

  if (pathname === "/about") {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": orgRef,
    });
    return;
  }

  if (pathname === "/guides") {
    setJsonLd("jsonld-webpage", {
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
    });
    return;
  }

  if (pathname.startsWith("/guides/")) {
    const slug = pathname.replace("/guides/", "");
    const guide = getGuideBySlug(slug);
    if (guide) {
      setJsonLd("jsonld-article", {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": guide.title,
        "description": guide.description,
        "articleSection": guide.category,
        "datePublished": guide.publishedDate,
        "dateModified": guide.publishedDate,
        "inLanguage": "en",
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${BASE_URL}${guide.route}`,
        },
        "author": orgRef,
        "publisher": orgRef,
      });
    }
    return;
  }

  if (pathname === "/concepts" && conceptsMod) {
    setJsonLd("jsonld-webpage", {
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
    });
    return;
  }

  if (pathname.startsWith("/concepts/") && conceptsMod) {
    const parts = pathname.slice("/concepts/".length).split("/").filter(Boolean);
    if (parts.length === 1) {
      const cat = conceptsMod.getConceptCategory(parts[0]);
      if (cat) {
        setJsonLd("jsonld-webpage", {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": meta.title,
          "description": meta.description,
          "url": meta.canonical,
          "isPartOf": { "@id": `${BASE_URL}/#website` },
          "mainEntity": {
            "@type": "ItemList",
            "itemListElement": conceptsMod.getConceptsByCategory(cat.id).map((c, idx) => ({
              "@type": "ListItem",
              "position": idx + 1,
              "name": c.title,
              "url": `${BASE_URL}${c.route}`,
            })),
          },
        });
      }
      return;
    }
    if (parts.length === 2) {
      const concept = conceptsMod.getConceptByPath(parts[0], parts[1]);
      if (concept) {
        setJsonLd("jsonld-article", {
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": concept.title,
          "description": concept.description,
          "articleSection": `${concept.category} / ${concept.subcategory}`,
          "datePublished": concept.publishedAt,
          "dateModified": concept.updatedAt,
          "inLanguage": "en",
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `${BASE_URL}${concept.route}`,
          },
          "author": orgRef,
          "publisher": orgRef,
        });
      }
      return;
    }
  }

  if (pathname === "/learning" || pathname === "/") {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": pathname === "/learning" ? "CollectionPage" : "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
    });
  }

  if (pathname.startsWith("/learning/data-analytics") || pathname.startsWith("/courses/data-analytics")) {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "about": {
        "@type": "Thing",
        "name": "Data Analytics & Business Intelligence",
      },
      "publisher": orgRef,
    });
    setJsonLd("jsonld-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What does the PrepSpaces Data Analytics & Business Intelligence course cover?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The 28-module curriculum covers Excel and Power Query, SQL (joins, CTEs, window functions), Python (NumPy, Pandas, EDA), Statistics & Forecasting, Dimensional Modeling, Power BI & Advanced DAX, Power BI Service (RLS, OLS, Gateways, Deployment Pipelines), Tableau & Looker Studio, 10-domain Industry Analytics, Decision Intelligence (ROI, NPV, EMV, Optimization), Responsible AI, and three end-to-end Capstone Projects."
          }
        },
        {
          "@type": "Question",
          "name": "Does the course prepare students for the Microsoft PL-300 Power BI Data Analyst exam?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Modules DA M18 through DA M24 and DA M28 cover all four PL-300 exam domains: Prepare the Data (25-30%), Model the Data (25-30%), Visualize and Analyze the Data (25-30%), and Manage and Secure Power BI (15-20%), including hands-on DAX, Star Schema, RLS/OLS, Gateways, and Deployment Pipelines."
          }
        },
        {
          "@type": "Question",
          "name": "What tools and languages are taught in the Data Analytics track?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students build production workflows across Microsoft Excel, Power Query, SQL (PostgreSQL/MySQL), Python (Pandas, NumPy, Matplotlib/Seaborn), Microsoft Power BI & DAX, Tableau Desktop & Cloud, Looker Studio, and GitHub."
          }
        },
        {
          "@type": "Question",
          "name": "Are the Data Analytics & BI modules and interactive workbenches free?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. All 28 modules, interactive workbenches, formula/code references, and module assessments in the PrepSpaces Data Analytics & BI curriculum are freely accessible online."
          }
        }
      ],
    });
  }
}

/**
 * Resolve runtime metadata dynamically for static routeMeta entries as well as
 * lazily loaded Concept Knowledge Library hubs and lesson routes.
 */
function resolveRouteMeta(pathname, conceptsMod = null) {
  if (routeMeta[pathname]) {
    return { meta: routeMeta[pathname], isArticle: pathname.startsWith("/guides/") };
  }

  if (pathname === "/concepts") {
    return {
      isArticle: false,
      meta: {
        title: "Concept Knowledge Library — Computer Science & Engineering Topics | PrepSpaces",
        description:
          "Browse 40+ standalone technical concept lessons across Java, Operating Systems, Computer Networks, Cybersecurity, AI Engineering, Cloud, DevOps, and System Design.",
        keywords: "PrepSpaces Concepts, computer science concepts, software engineering library, JVM, TCP vs UDP, RAG, SQL injection, Raft",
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
            keywords: cat.keywords,
            canonical: `${BASE_URL}${cat.route}`,
          },
        };
      }
    } else if (parts.length === 2) {
      const concept = conceptsMod.getConceptByPath(parts[0], parts[1]);
      if (concept) {
        return {
          isArticle: true,
          meta: {
            title: concept.metaTitle,
            description: concept.description,
            keywords: concept.keywords,
            canonical: `${BASE_URL}${concept.route}`,
          },
        };
      }
    }
  }

  return {
    isArticle: false,
    meta: {
      title: "Page Not Found — PrepSpaces",
      description: "The requested PrepSpaces page could not be found. Browse AI interview practice guides or open engineering courses.",
      canonical: `${BASE_URL}${pathname}`,
      robots: "noindex, nofollow",
    },
  };
}

function applySeoToDocument(pathname, meta, isArticle, conceptsMod = null) {
  document.title = meta.title;
  updateMetaTag("name", "description", meta.description);
  if (meta.keywords) {
    updateMetaTag("name", "keywords", meta.keywords);
  }
  updateMetaTag("name", "robots", meta.robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
  updateCanonicalUrl(meta.canonical);

  updateMetaTag("property", "og:title", meta.title);
  updateMetaTag("property", "og:description", meta.description);
  updateMetaTag("property", "og:url", meta.canonical);
  updateMetaTag("property", "og:type", isArticle ? "article" : "website");
  updateMetaTag("property", "og:site_name", "PrepSpaces");
  updateMetaTag("property", "og:image", `${BASE_URL}/logo-mark.png`);
  updateMetaTag("property", "og:image:alt", `${meta.title} — PrepSpaces`);

  updateMetaTag("name", "twitter:card", "summary_large_image");
  updateMetaTag("name", "twitter:url", meta.canonical);
  updateMetaTag("name", "twitter:title", meta.title);
  updateMetaTag("name", "twitter:description", meta.description);
  updateMetaTag("name", "twitter:image", `${BASE_URL}/logo-mark.png`);
  updateMetaTag("name", "twitter:image:alt", `${meta.title} — PrepSpaces`);

  updateBreadcrumbs(pathname, meta.title);
  updateCourseSchema(pathname, meta);
  updatePageSchemas(pathname, meta, conceptsMod);

  recordRouteNavigation(pathname);
  scheduleAdSenseForRoute(pathname);
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("config", "G-N10P6557MZ", {
      page_path: pathname,
      page_title: meta.title,
      page_location: window.location.href,
    });
  }
}

/**
 * SeoManager Component
 * Observes React Router pathname changes and updates document.title, meta descriptions,
 * canonical link tags, Open Graph, Twitter metadata, and Schema.org JSON-LD in real time.
 */
export default function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const pathname = location.pathname.replace(/\/+$/, "") || "/";

    if (pathname === "/concepts" || pathname.startsWith("/concepts/")) {
      import("../data/conceptsIndex").then((conceptsMod) => {
        if (!active) return;
        const { meta, isArticle } = resolveRouteMeta(pathname, conceptsMod);
        applySeoToDocument(pathname, meta, isArticle, conceptsMod);
      });
      return () => {
        active = false;
      };
    }

    const { meta, isArticle } = resolveRouteMeta(pathname, null);
    applySeoToDocument(pathname, meta, isArticle, null);
    return () => {
      active = false;
    };
  }, [location.pathname]);

  return null;
}
