import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { BASE_URL, routeMeta as staticRouteMeta } from "../../src/data/routeMeta.js";
import { CONCEPT_CATEGORIES, ALL_CONCEPTS } from "../../src/data/conceptsIndex.js";
import { INTERVIEW_GUIDES } from "../../src/data/seoContent.js";
import { PREPSPACES_COURSES } from "../../src/config/courseInterviewConfig.js";
import {
  ALL_INTERVIEW_SEO_ROUTES,
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
  INTERVIEW_SEO_REDIRECT_ALIASES,
  EDITORIAL_LAST_UPDATED,
  getAllInterviewSeoRouteMeta,
} from "../../backend/src/seo/urlRegistry.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PROJECT_ROOT = path.resolve(__dirname, "..", "..");

export const TRACK_DEFINITIONS = [
  {
    id: "ai-engineering",
    title: "AI Engineering & Generative AI",
    route: "/learning/ai",
    modulePrefix: "/learning/ai/",
    featuredRoutes: ["/courses/generative-ai"],
    tagline: "Foundations, Python, LLMs, Transformers, LoRA, RAG & Autonomous Agents",
  },
  {
    id: "system-design",
    title: "System Design Masterclass",
    route: "/learning/system-design",
    modulePrefix: "/learning/system-design/",
    featuredRoutes: [],
    tagline: "Capacity Estimation, Caching, Sharding, Raft Consensus, Kafka & Scale",
  },
  {
    id: "operating-systems",
    title: "Operating Systems Master Course",
    route: "/learning/os",
    modulePrefix: "/learning/os/",
    featuredRoutes: [],
    tagline: "Kernel Internals, Processes, CPU Scheduling, Virtual Memory & Filesystems",
  },
  {
    id: "computer-networks",
    title: "Computer Networks & Internet",
    route: "/learning/networks",
    modulePrefix: "/learning/networks/",
    featuredRoutes: [],
    tagline: "OSI/TCP-IP, IPv4/IPv6, BGP Routing, TCP Congestion, QUIC, DNS & TLS 1.3",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Masterclass",
    route: "/learning/cybersecurity",
    modulePrefix: "/learning/cybersecurity/",
    featuredRoutes: [],
    tagline: "STRIDE Threat Modeling, OWASP Top 10, IAM, PKI Cryptography & Defense",
  },
  {
    id: "cloud",
    title: "Cloud Computing & Systems",
    route: "/learning/cloud",
    modulePrefix: "/learning/cloud/",
    featuredRoutes: [],
    tagline: "Enterprise Architecture Across AWS, Azure, GCP, VPCs, IAM & FinOps",
  },
  {
    id: "devops",
    title: "DevOps & SRE Track",
    route: "/learning/devops",
    modulePrefix: "/learning/devops/",
    featuredRoutes: [],
    tagline: "Linux, Git, Docker, Kubernetes, Terraform, CI/CD, GitOps & SRE SLOs",
  },
  {
    id: "blockchain",
    title: "Blockchain & Web3 Engineering",
    route: "/courses/blockchain",
    modulePrefix: "/learning/blockchain/",
    featuredRoutes: [],
    tagline: "Cryptography, Bitcoin, Ethereum EVM, Solidity, DeFi, Layer 2 & Solana",
  },
  {
    id: "data-engineering",
    title: "Data Engineering Master Course",
    route: "/courses/data-engineering",
    modulePrefix: "/learning/data-engineering/",
    featuredRoutes: [],
    tagline: "Pipelines, SQL, ETL/ELT, CDC, Spark, Kafka, Airflow, dbt & Lakehouses",
  },
  {
    id: "machine-learning",
    title: "Machine Learning Master Course",
    route: "/courses/machine-learning",
    modulePrefix: "/learning/machine-learning/",
    featuredRoutes: [],
    tagline: "NumPy, Pandas, Regression, Ensembles, XGBoost, Optuna, SHAP & Capstone",
  },
  {
    id: "backend-engineering",
    title: "Backend Engineering Master Course",
    route: "/courses/backend-engineering",
    modulePrefix: "/learning/backend-engineering/",
    featuredRoutes: [],
    tagline: "HTTP/APIs, Spring Boot, Persistence, Auth, Caching, Testing & Observability",
  },
  {
    id: "frontend-engineering",
    title: "Frontend Engineering Master Course",
    route: "/courses/frontend-engineering",
    modulePrefix: "/learning/frontend-engineering/",
    featuredRoutes: [],
    tagline: "Web Architecture, Semantic HTML, CSS, TypeScript, React, Next.js & SEO",
  },
  {
    id: "data-analytics",
    title: "Data Analytics & Business Intelligence",
    route: "/learning/data-analytics",
    modulePrefix: "/learning/data-analytics/",
    featuredRoutes: [],
    tagline: "Excel, Power Query, SQL, Python, Power BI, DAX, Tableau & Decision Intelligence",
  },
  {
    id: "data-science",
    title: "Data Science & Statistical Computing",
    route: "/learning/data-science",
    modulePrefix: "/learning/data-science/",
    featuredRoutes: [],
    tagline: "Statistical Reasoning, Probability, Hypothesis Testing, Causal Inference & Bayesian ML",
  },
];

const UTILITY_REDIRECT_ALIASES = {
  "/signin": "/login",
  "/signup": "/register",
  "/privacy": "/privacy-policy",
  "/terms": "/terms-of-service",
  "/courses": "/learning",
};

const NOINDEX_SPA_PREFIXES = ["/dashboard", "/interview", "/login", "/register"];

function normalizeRoute(routePath) {
  const cleaned = String(routePath || "/").trim();
  if (cleaned === "" || cleaned === "/") return "/";
  return cleaned.replace(/\/+$/, "");
}

function getCanonicalPath(routePath, meta) {
  if (!meta?.canonical) return normalizeRoute(routePath);
  const raw = meta.canonical.startsWith(BASE_URL)
    ? meta.canonical.slice(BASE_URL.length)
    : meta.canonical;
  return normalizeRoute(raw || "/");
}

function buildCombinedRouteMeta() {
  const merged = { ...staticRouteMeta };

  merged["/concepts"] = {
    title: `Concept Library (${CONCEPT_CATEGORIES.length} Hubs, ${ALL_CONCEPTS.length} Guides) | PrepSpaces`,
    description: `Browse ${ALL_CONCEPTS.length} concise engineering concept lessons across ${CONCEPT_CATEGORIES.length} hubs covering Java, OS, Networks, Security, AI, Cloud, Data, and ML.`,
    canonical: `${BASE_URL}/concepts`,
    robots:
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  };

  for (const cat of CONCEPT_CATEGORIES) {
    merged[cat.route] = {
      title: cat.metaTitle,
      description: cat.description,
      canonical: `${BASE_URL}${cat.route}`,
      robots:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    };
  }

  for (const concept of ALL_CONCEPTS) {
    merged[concept.route] = {
      title: concept.metaTitle,
      description: concept.description,
      canonical: `${BASE_URL}${concept.route}`,
      robots:
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    };
  }

  Object.assign(merged, getAllInterviewSeoRouteMeta());

  return merged;
}

function parseAppComponentMap(appSrc) {
  const compToFile = new Map();

  for (const m of appSrc.matchAll(/import\s+(\w+)\s+from\s+["']([^"']+)["'];/g)) {
    const compName = m[1];
    const relImport = m[2];
    if (!relImport.startsWith(".")) continue;
    compToFile.set(compName, resolveSrcImport(relImport));
  }

  for (const m of appSrc.matchAll(
    /const\s+(\w+)\s*=\s*(?:React\.lazy|lazyWithRetry|lazy)\(\s*\(\)\s*=>\s*import\(\s*["']([^"']+)["']\s*\)[^;]*\);/g
  )) {
    const compName = m[1];
    const relImport = m[2];
    compToFile.set(compName, resolveSrcImport(relImport));
  }

  return compToFile;
}

function resolveSrcImport(relImport) {
  const candidates = [
    path.resolve(PROJECT_ROOT, "src", `${relImport}.jsx`),
    path.resolve(PROJECT_ROOT, "src", `${relImport}.js`),
    path.resolve(PROJECT_ROOT, "src", relImport, "index.jsx"),
    path.resolve(PROJECT_ROOT, "src", relImport),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      return path.relative(PROJECT_ROOT, cand).replace(/\\/g, "/");
    }
  }
  return path.relative(PROJECT_ROOT, candidates[0]).replace(/\\/g, "/");
}

function parseAppRoutes(appSrc) {
  const routes = [];
  const regex = /<Route\s+path="([^"]+)"\s+element=\{([\s\S]*?)\}\s*\/>/g;
  for (const m of appSrc.matchAll(regex)) {
    const routePath = normalizeRoute(m[1]);
    const expr = m[2].replace(/\s+/g, " ").trim();
    const isNavigate = expr.includes("<Navigate");
    const compMatch = expr.match(/<([A-Z]\w+)/);
    const componentName = isNavigate ? null : compMatch?.[1] || null;
    routes.push({ path: routePath, expr, isNavigate, componentName });
  }
  return routes;
}

function getGitFileDates() {
  const fileDates = new Map();
  try {
    const out = execFileSync(
      "git",
      ["log", "--format=__COMMIT__%cs", "--name-only"],
      {
        cwd: PROJECT_ROOT,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
      }
    );
    let currentDate = null;
    for (const rawLine of out.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("__COMMIT__")) {
        currentDate = line.slice("__COMMIT__".length);
      } else if (currentDate) {
        const normalized = line.replace(/\\/g, "/");
        if (!fileDates.has(normalized)) {
          fileDates.set(normalized, currentDate);
        }
      }
    }
  } catch {
    // Fallback gracefully if git is unavailable
  }
  return fileDates;
}

function findLatestDate(filePaths, gitDates, fallbackDate = "2026-11-30") {
  let latest = "";
  for (const fp of filePaths) {
    const d = gitDates.get(fp);
    if (d && d > latest) latest = d;
  }
  return latest || fallbackDate;
}

export function buildSiteManifest() {
  const allRouteMeta = buildCombinedRouteMeta();
  const appSrc = fs.readFileSync(path.join(PROJECT_ROOT, "src/App.jsx"), "utf8");
  const compToFile = parseAppComponentMap(appSrc);
  const appRoutes = parseAppRoutes(appSrc);
  const gitDates = getGitFileDates();

  const routeToComponentFile = new Map();
  const canonicalByComponent = new Map();

  for (const r of appRoutes) {
    if (r.componentName && compToFile.has(r.componentName)) {
      routeToComponentFile.set(r.path, compToFile.get(r.componentName));
    }
  }

  const canonicalIndexableRoutes = [];
  const noindexRoutes = [];
  const aliasMap = new Map();

  // 1. Process all entries in unified routeMeta
  for (const [rawRoute, meta] of Object.entries(allRouteMeta)) {
    const routePath = normalizeRoute(rawRoute);
    const canonicalPath = getCanonicalPath(routePath, meta);
    const isNoindex = Boolean(meta.robots && meta.robots.includes("noindex"));

    if (routePath === "/interview/results") {
      noindexRoutes.push({ path: routePath, meta });
      continue;
    }

    if (canonicalPath !== routePath) {
      aliasMap.set(routePath, canonicalPath);
      continue;
    }

    if (isNoindex) {
      noindexRoutes.push({ path: routePath, meta });
      continue;
    }

    canonicalIndexableRoutes.push({ path: routePath, meta });
  }

  // Register canonical path -> React component expression (prefer track/module exact route)
  const routeToAppCompExpr = new Map();
  for (const r of appRoutes) {
    if (!r.isNavigate && !r.path.includes("*") && !r.path.includes(":")) {
      if (!routeToAppCompExpr.has(r.path)) {
        routeToAppCompExpr.set(r.path, r.expr);
      }
    }
  }

  const indexablePathSet = new Set(canonicalIndexableRoutes.map((r) => r.path));
  for (const r of appRoutes) {
    if (indexablePathSet.has(r.path) && !r.isNavigate && !canonicalByComponent.has(r.expr)) {
      // Prefer /learning/* over /courses/* only if component doesn't have /courses/* canonical
      canonicalByComponent.set(r.expr, r.path);
    }
  }

  // Prefer the actual track hub /learning/.. or /courses/.. intelligently when component maps to both hub + module 1
  for (const r of appRoutes) {
    if (indexablePathSet.has(r.path) && r.path.startsWith("/learning/")) {
      canonicalByComponent.set(r.expr, r.path);
    }
  }

  // 2. Collect legacy App.jsx aliases + utility aliases not already in aliasMap
  for (const [alias, target] of Object.entries({
    ...UTILITY_REDIRECT_ALIASES,
    ...INTERVIEW_SEO_REDIRECT_ALIASES,
  })) {
    if (!aliasMap.has(alias) && alias !== target) {
      aliasMap.set(alias, target);
    }
  }

  for (const r of appRoutes) {
    if (r.path === "/" || r.path.includes("*") || r.path.includes(":")) continue;
    if (indexablePathSet.has(r.path)) continue;
    if (noindexRoutes.some((n) => n.path === r.path)) continue;
    if (aliasMap.has(r.path)) continue;
    if (r.isNavigate) {
      const navMatch = r.expr.match(/to="([^"]+)"/);
      if (navMatch) aliasMap.set(r.path, normalizeRoute(navMatch[1]));
      continue;
    }
    const target = canonicalByComponent.get(r.expr);
    if (target && target !== r.path) {
      aliasMap.set(r.path, target);
    }
  }

  // Resolve transitive chains so every alias points directly to final canonical destination (1 hop)
  for (const [alias, target] of aliasMap.entries()) {
    let curr = target;
    const visited = new Set([alias]);
    while (aliasMap.has(curr) && !visited.has(curr)) {
      visited.add(curr);
      curr = aliasMap.get(curr);
    }
    aliasMap.set(alias, curr);
  }

  // 3. Assign real git lastmod + priority/changefreq to every canonical indexable route
  const conceptSources = [
    "src/data/conceptsIndex.js",
    "src/data/concepts/conceptsJavaOs.js",
    "src/data/concepts/conceptsNetSec.js",
    "src/data/concepts/conceptsAiCloud.js",
    "src/data/concepts/conceptsDevopsSysDesign.js",
    "src/data/concepts/conceptsFrontend.js",
    "src/data/concepts/conceptsBackendData.js",
    "src/data/concepts/conceptsMlBlockchain.js",
    "src/data/concepts/conceptsDataScienceAnalytics.js",
  ];
  const conceptUpdatedMap = new Map(ALL_CONCEPTS.map((c) => [c.route, c.updatedAt]));

  const sitemapEntries = canonicalIndexableRoutes.map(({ path: routePath, meta }) => {
    const candidateFiles = [];
    const compFile = routeToComponentFile.get(routePath);
    if (compFile) candidateFiles.push(compFile);

    if (routePath === "/guides" || routePath.startsWith("/guides/")) {
      candidateFiles.push("src/data/seoContent.js", "src/Pages/GuideArticle.jsx", "src/Pages/GuidesHub.jsx");
    } else if (routePath === "/ai-interview" || routePath === "/about") {
      candidateFiles.push("src/data/seoContent.js", "backend/src/seo/urlRegistry.js");
    } else if (routePath.startsWith("/ai-interview/")) {
      candidateFiles.push(
        "src/Componets/AIInterviewSeoView.jsx",
        "backend/src/seo/urlRegistry.js",
        "backend/src/seo/seoPageAssembler.js",
        "backend/src/seo/seoContentBuilder.js"
      );
    } else if (routePath === "/concepts" || routePath.startsWith("/concepts/")) {
      candidateFiles.push(...conceptSources, "src/Pages/ConceptsHub.jsx", "src/Pages/ConceptCategoryHub.jsx", "src/Pages/ConceptDetail.jsx");
    } else if (routePath.startsWith("/learning/data-science")) {
      candidateFiles.push("src/Componets/DataScienceModuleLayout.jsx", "src/data/data-science-curriculum/modules.json");
    } else if (routePath.startsWith("/learning/data-analytics")) {
      candidateFiles.push("src/data/data-analytics-curriculum/modules.json");
    } else if (routePath.includes("backend-engineering")) {
      candidateFiles.push("src/Componets/BackendCurriculumRenderer.jsx");
    } else if (routePath.includes("frontend-engineering")) {
      candidateFiles.push("src/Componets/FrontendCurriculumRenderer.jsx");
    }

    let lastmod = findLatestDate(
      candidateFiles,
      gitDates,
      routePath.startsWith("/ai-interview/") ? EDITORIAL_LAST_UPDATED : "2026-11-30"
    );
    if (conceptUpdatedMap.has(routePath)) {
      const cDate = conceptUpdatedMap.get(routePath);
      if (cDate && cDate > lastmod) lastmod = cDate;
    }

    let priority = "0.85";
    let changefreq = "weekly";
    if (routePath === "/") {
      priority = "1.0";
      changefreq = "daily";
    } else if (routePath === "/ai-interview" || routePath === "/learning") {
      priority = "0.95";
    } else if (routePath.startsWith("/ai-interview/")) {
      const isDeepModule = INTERVIEW_CURATED_MODULE_ROUTES.some((m) => m.path === routePath);
      priority = isDeepModule ? "0.85" : "0.9";
      changefreq = isDeepModule ? "monthly" : "weekly";
    } else if (
      routePath === "/about" ||
      routePath === "/guides" ||
      routePath === "/concepts" ||
      /^\/concepts\/[^/]+$/.test(routePath) ||
      TRACK_DEFINITIONS.some((t) => t.route === routePath)
    ) {
      priority = "0.9";
    } else if (routePath.startsWith("/guides/") || routePath.startsWith("/concepts/")) {
      priority = "0.85";
      changefreq = "monthly";
    } else if (routePath === "/privacy-policy" || routePath === "/terms-of-service") {
      priority = "0.4";
      changefreq = "yearly";
    }

    const canonicalUrl = meta.canonical || `${BASE_URL}${routePath}`;
    return {
      path: routePath,
      loc: canonicalUrl,
      title: meta.title,
      description: meta.description,
      lastmod,
      changefreq,
      priority,
    };
  });

  // 4. Build Track Directory (exact 14 canonical tracks & exact module counts)
  const tracks = TRACK_DEFINITIONS.map((t) => {
    const matchedModules = canonicalIndexableRoutes.filter((r) => {
      if (r.path === t.route) return true;
      if (r.path.startsWith(t.modulePrefix)) return true;
      return false;
    });

    // Exclude separate hub route from module list when track has distinct sub-route modules
    const modules = matchedModules
      .filter((m) => !(m.path === t.route && (t.route.startsWith("/courses/") || t.route === "/learning/devops")))
      .map((m) => ({
        path: m.path,
        title: m.meta.title.split("—")[0].split("–")[0].split("|")[0].trim(),
        description: m.meta.description,
      }));

    return {
      id: t.id,
      title: t.title,
      route: t.route,
      modulePrefix: t.modulePrefix,
      tagline: t.tagline,
      featuredRoutes: t.featuredRoutes,
      moduleCount: modules.length,
      modules,
    };
  });

  const interviewTrackCount = PREPSPACES_COURSES.length;
  const interviewModuleCount = PREPSPACES_COURSES.reduce(
    (sum, c) => sum + c.modules.filter((m) => m.id !== "all").length,
    0
  );
  const totalTrackModules = tracks.reduce((sum, t) => sum + t.moduleCount, 0);

  const counts = {
    trackCount: tracks.length,
    moduleCount: totalTrackModules,
    interviewTrackCount,
    interviewModuleCount,
    interviewSeoCategoryCount: INTERVIEW_CATEGORY_ROUTES.length,
    interviewSeoModuleCount: INTERVIEW_CURATED_MODULE_ROUTES.length,
    interviewSeoTotalCount: ALL_INTERVIEW_SEO_ROUTES.length,
    conceptCategoryCount: CONCEPT_CATEGORIES.length,
    conceptCount: ALL_CONCEPTS.length,
    guideCount: INTERVIEW_GUIDES.length,
    indexablePageCount: canonicalIndexableRoutes.length,
    prerenderedPageCount:
      canonicalIndexableRoutes.length +
      noindexRoutes.filter((n) => n.path !== "/interview/results").length,
  };

  // 5. Generate Cloudflare _redirects rules within limits (<=2000 static, <=100 dynamic)
  const redirectLines = [];
  const dynamicRules = [];
  const staticRules = [];

  // Exceptions where /learn/<track> -> /courses/<track> or module canonical MUST come before /learn/* -> /learning/:splat (1-hop 301)
  const directLearnOverrides = new Map([
    ["/learn/blockchain", "/courses/blockchain"],
    ["/learn/blockchain-technology", "/courses/blockchain"],
    ["/learn/data-engineering", "/courses/data-engineering"],
    ["/learn/machine-learning", "/courses/machine-learning"],
    ["/learn/backend-engineering", "/courses/backend-engineering"],
    ["/learn/frontend-engineering", "/courses/frontend-engineering"],
    ["/learn/devops", "/learning/devops"],
    ["/learn/ai-engineering", "/learning/ai"],
    ["/learn/operating-systems", "/learning/os"],
    ["/learn/computer-networks", "/learning/networks"],
    ["/learn/os/intro", "/learning/os"],
    ["/learn/networks/intro", "/learning/networks"],
    ["/learn/system-design/intro", "/learning/system-design"],
    ["/learn/cybersecurity/intro", "/learning/cybersecurity"],
  ]);
  for (const [alias, target] of aliasMap.entries()) {
    if (alias.startsWith("/learn/") && target !== `/learning/${alias.slice("/learn/".length)}`) {
      directLearnOverrides.set(alias, target);
    }
  }
  for (const [alias, target] of [...directLearnOverrides.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    staticRules.push(`${alias} ${target} 301`);
  }

  staticRules.push("/learn /learning 301");
  dynamicRules.push("/learn/* /learning/:splat 301");

  const seoAliasSet = new Set(
    Object.entries(allRouteMeta)
      .filter(([p, m]) => {
        const can = getCanonicalPath(p, m);
        return can !== normalizeRoute(p) && normalizeRoute(p) !== "/interview/results";
      })
      .map(([p]) => normalizeRoute(p))
  );

  const sortedAliases = [...aliasMap.entries()]
    .filter(([alias]) => !alias.startsWith("/learn/") && alias !== "/learn")
    .sort(([a], [b]) => {
      const aSeo = seoAliasSet.has(a) ? 0 : 1;
      const bSeo = seoAliasSet.has(b) ? 0 : 1;
      return aSeo - bSeo || a.localeCompare(b);
    });

  // Stay safely below Cloudflare 2000 static rule quota
  const maxRedirectStaticSlots = 1900;
  for (const [alias, target] of sortedAliases) {
    if (staticRules.length >= maxRedirectStaticSlots) break;
    staticRules.push(`${alias} ${target} 301`);
  }

  // Explicit SPA fallbacks (noindex app sub-routes ONLY - NO catch-all /* /index.html 200!)
  // Note: /dashboard, /login, /register, and /interview have direct prerendered .html files.
  for (const prefix of NOINDEX_SPA_PREFIXES) {
    const htmlTarget = `${prefix}.html`;
    dynamicRules.push(`${prefix}/* ${htmlTarget} 200`);
  }

  redirectLines.push(
    "# Generated by PrepSpaces build pipeline (Phase 1+)",
    "# 1. Explicit track overrides before /learn/* splat",
    ...staticRules,
    "# 2. Dynamic legacy /learn/* and app SPA fallbacks (noindex routes only)",
    ...dynamicRules
  );

  return {
    baseUrl: BASE_URL,
    allRouteMeta,
    canonicalIndexableRoutes,
    noindexRoutes,
    aliasMap,
    seoAliasMap: new Map(
      [...seoAliasSet].map((a) => [a, aliasMap.get(a)])
    ),
    sitemapEntries,
    routeToComponentFile,
    tracks,
    counts,
    redirectStats: {
      staticRuleCount: staticRules.length,
      dynamicRuleCount: dynamicRules.length,
    },
    redirectsContent: redirectLines.join("\n") + "\n",
  };
}
