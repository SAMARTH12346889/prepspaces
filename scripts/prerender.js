import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import {
  AI_INTERVIEW_PAGE,
  AI_INTERVIEW_COURSE_LINKS,
  ABOUT_PAGE,
  AUTHORITATIVE_CITATIONS,
  HOME_PAGE,
  INTERVIEW_GUIDES,
  BRAND_INFO,
  getGuideBySlug,
} from "../src/data/seoContent.js";
import { COURSE_SEO_ENRICHMENT } from "../src/data/courseSeoEnrichment.js";
import * as conceptsModule from "../src/data/conceptsIndex.js";
import {
  OG_IMAGE_URL,
  buildBreadcrumbSchema,
  buildPageJsonLdMap,
  resolveTrackContext,
  cleanEntityTitle,
} from "../src/utils/seoSchema.js";
import { buildSiteManifest } from "./lib/routeManifest.mjs";
import { writeGeneratedManifest } from "./sync_manifest.mjs";
import { generateLlmsFiles } from "./lib/llmsGenerator.mjs";
import { createModuleContentRenderer } from "./lib/moduleContentRenderer.mjs";
import {
  renderInterviewDirectoryHtml,
  renderInterviewSeoPageHtml,
} from "./lib/interviewSeoPrerender.mjs";
import { getInterviewSeoPage } from "../backend/src/seo/seoContentBuilder.js";
import { getRelatedGuidesForTopic } from "../src/utils/interviewParams.js";

const {
  CONCEPT_CATEGORIES,
  ALL_CONCEPTS,
  getConceptCategory,
  getConceptByPath,
  getConceptsByCategory,
  resolveRelatedConcepts,
} = conceptsModule;

const TRACK_TO_CONCEPT_CATEGORY = {
  "operating-systems": "os",
  "computer-networks": "networks",
  cybersecurity: "cybersecurity",
  "ai-engineering": "ai",
  cloud: "cloud",
  devops: "devops",
  "system-design": "system-design",
  "frontend-engineering": "frontend",
  "backend-engineering": "backend",
  "data-engineering": "data-engineering",
  "machine-learning": "machine-learning",
  blockchain: "blockchain",
  "data-analytics": "data-analytics",
  "data-science": "data-science",
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineHtml(str) {
  return escapeHtml(str)
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`\n]+)`/g, "<code>$1</code>");
}

function renderBreadcrumbHtml(breadcrumbSchema) {
  if (!breadcrumbSchema?.itemListElement?.length) return "";
  const items = breadcrumbSchema.itemListElement;
  const listItems = items
    .map((item, idx) => {
      const href = item.item.replace("https://prepspaces.com", "") || "/";
      const sep = idx > 0 ? `<span aria-hidden="true" style="margin: 0 0.45rem; color: #6B6B6B;">/</span>` : "";
      if (idx === items.length - 1) {
        return `<li style="display: inline-flex; align-items: center;">${sep}<a href="${escapeHtml(href)}" aria-current="page" style="color: #111111; font-weight: 600; text-decoration: none;">${escapeHtml(item.name)}</a></li>`;
      }
      return `<li style="display: inline-flex; align-items: center;">${sep}<a href="${escapeHtml(href)}" style="color: #111111; text-decoration: none; font-weight: 600;">${escapeHtml(item.name)}</a></li>`;
    })
    .join("");
  return `<nav aria-label="Breadcrumb" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #6B6B6B;"><ol style="display: flex; flex-wrap: wrap; list-style: none; padding: 0; margin: 0;">${listItems}</ol></nav>`;
}

function removeSubfolderIndexHtml(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const subIndex = path.join(fullPath, "index.html");
      if (fs.existsSync(subIndex)) {
        fs.unlinkSync(subIndex);
      }
      removeSubfolderIndexHtml(fullPath);
    }
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.resolve(projectRoot, "dist");
const BASE_URL = "https://prepspaces.com";

// Preserve clean Vite build shell outside dist/ so repeated prerender runs are idempotent without polluting dist/
const templatePath = path.resolve(distDir, "index.html");
const savedTemplatePath = path.join(os.tmpdir(), "prepspaces-vite-template.html");
const staleDistTemplate = path.resolve(distDir, ".vite-template");
if (fs.existsSync(staleDistTemplate)) fs.unlinkSync(staleDistTemplate);
if (!fs.existsSync(templatePath)) {
  console.error("Error: dist/index.html not found. Run 'vite build' first.");
  process.exit(1);
}

const rawIndexHtml = fs.readFileSync(templatePath, "utf8");
let template;
if (rawIndexHtml.includes("<div id=\"root\"></div>")) {
  template = rawIndexHtml;
  fs.writeFileSync(savedTemplatePath, template, "utf8");
} else if (fs.existsSync(savedTemplatePath)) {
  template = fs.readFileSync(savedTemplatePath, "utf8");
} else {
  console.error("Error: dist/index.html is already prerendered and cached template is missing. Run 'vite build' first.");
  process.exit(1);
}
const manifest = buildSiteManifest();
writeGeneratedManifest(manifest);

const routeMeta = manifest.allRouteMeta;
const lastmodByRoute = new Map(
  manifest.sitemapEntries.map((entry) => [entry.path, entry.lastmod])
);
const { renderComponentFile } = createModuleContentRenderer(projectRoot);

console.log(`Loaded ${Object.keys(routeMeta).length} route definitions for prerendering.`);
removeSubfolderIndexHtml(distDir);

let generatedCount = 0;

for (const [rawRoute, meta] of Object.entries(routeMeta)) {
  const route = rawRoute || "/";
  if (route === "" || route === "/interview/results") continue;

  // Skip non-canonical aliases to avoid duplicate content
  if (meta.canonical && meta.canonical !== `${BASE_URL}${route}`) {
    continue;
  }

  const cleanRoute = route === "/" ? "" : route.replace(/^\/+/, "");
  const targetFile =
    route === "/"
      ? path.resolve(distDir, "index.html")
      : path.resolve(distDir, `${cleanRoute}.html`);
  fs.mkdirSync(path.dirname(targetFile), { recursive: true });

  const cleanTitle = cleanEntityTitle(meta.title);
  const pathParts = route.split("/").filter(Boolean);
  const isNoindex = Boolean(meta.robots && meta.robots.includes("noindex"));

  const isGuideArticle = route.startsWith("/guides/");
  const matchedGuide = isGuideArticle ? getGuideBySlug(route.replace("/guides/", "")) : null;
  const conceptParts = route.startsWith("/concepts/")
    ? route.slice("/concepts/".length).split("/").filter(Boolean)
    : [];
  const matchedConceptCategory =
    conceptParts.length === 1 ? getConceptCategory(conceptParts[0]) : null;
  const matchedConcept =
    conceptParts.length === 2 ? getConceptByPath(conceptParts[0], conceptParts[1]) : null;
  const isArticleLike = Boolean(matchedGuide || matchedConcept || route.startsWith("/ai-interview/"));

  // Build Breadcrumbs & Schema JSON-LD from unified shared builder
  const breadcrumbSchema = isNoindex
    ? null
    : buildBreadcrumbSchema(route, meta.title, {
        tracks: manifest.tracks,
        conceptsMod: conceptsModule,
      });

  const schemaMap = buildPageJsonLdMap(route, meta, {
    conceptsMod: conceptsModule,
    tracks: manifest.tracks,
    datePublished: "2026-11-01",
    dateModified: lastmodByRoute.get(route) || "2026-12-03",
  });
  if (breadcrumbSchema) {
    schemaMap["jsonld-breadcrumbs"] = breadcrumbSchema;
  }

  // Head Meta Replacements (Phase 4.1: <=60 title, <=155 desc, zero meta keywords, og-cover.png, non-duplicated alt)
  let html = template;
  const escTitle = escapeHtml(meta.title);
  const escDesc = escapeHtml(meta.description);

  html = html.replace(/<title>.*?<\/title>/, () => `<title>${escTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta name="description" content="${escDesc}" />`
  );
  // Ensure any stale keywords tag is removed
  html = html.replace(/\s*<meta\s+name="keywords"\s+content="[\s\S]*?"\s*\/>\r?\n?/g, "\n");

  if (html.includes('<link rel="canonical"')) {
    html = html.replace(
      /<link rel="canonical"\s+href=".*?"\s*\/>/,
      () => `<link rel="canonical" href="${meta.canonical}" />`
    );
  } else {
    html = html.replace("</head>", `    <link rel="canonical" href="${meta.canonical}" />\n  </head>`);
  }

  const robotsContent =
    meta.robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  html = html.replace(
    /<meta\s+name="robots"\s+content=".*?"\s*\/>/,
    () => `<meta name="robots" content="${robotsContent}" />`
  );

  // Open Graph & Twitter Tags
  html = html.replace(
    /<meta\s+property="og:type"\s+content=".*?"\s*\/>/,
    () => `<meta property="og:type" content="${isArticleLike ? "article" : "website"}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta property="og:title" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta property="og:description" content="${escDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta property="og:url" content="${meta.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta property="og:image" content="${OG_IMAGE_URL}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta property="og:image:alt" content="${escTitle}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta name="twitter:title" content="${escTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta name="twitter:description" content="${escDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta name="twitter:url" content="${meta.canonical}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta name="twitter:image" content="${OG_IMAGE_URL}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[\s\S]*?"\s*\/>/,
    () => `<meta name="twitter:image:alt" content="${escTitle}" />`
  );

  // Dynamic Organization schema description synchronized with manifest counts
  html = html.replace(
    /"description":\s*"Free voice AI mock interview practice[^"]*"/,
    () =>
      `"description": ${JSON.stringify(
        `Free voice AI mock interview practice across ${manifest.counts.interviewTrackCount} interview tracks (${manifest.counts.interviewModuleCount} interview modules) and open technical curriculum spanning ${manifest.counts.trackCount} courses, ${manifest.counts.moduleCount} modules, and ${manifest.counts.conceptCount} concept lessons.`
      )}`
  );

  // Remove WebSite structured data from subpages (Google requires WebSite ONLY on homepage)
  if (route !== "/") {
    html = html.replace(
      /<script\s+type="application\/ld\+json"\s+id="schema-website">[\s\S]*?<\/script>\s*/,
      ""
    );
  }

  // Remove Organization schema on noindex utility pages if clean
  const schemaScripts = Object.entries(schemaMap).map(
    ([id, obj]) => `<script type="application/ld+json" id="${id}">${JSON.stringify(obj)}</script>`
  );
  if (schemaScripts.length) {
    html = html.replace(
      "</head>",
      `\n    <!-- Structured Data JSON-LD -->\n    ${schemaScripts.join("\n    ")}\n  </head>`
    );
  }

  // Body Semantic HTML Generation
  let semanticContent = "";
  const breadcrumbHtml = renderBreadcrumbHtml(breadcrumbSchema);

  if (route === "/") {
    const trackLinksHtml = manifest.tracks
      .map(
        (t) =>
          `<article style="background: #ffffff; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.15rem;"><h3 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 0.35rem;"><a href="${t.route}" style="color: #111111; text-decoration: none;">${escapeHtml(t.title)}</a></h3><p style="font-size: 0.875rem; color: #555555; margin: 0 0 0.5rem;">${escapeHtml(t.tagline)}</p><span style="font-size: 0.8rem; font-weight: 700; color: #111111;">${t.moduleCount} modules</span></article>`
      )
      .join("");
    const homeFaqHtml = HOME_PAGE.faqs
      .map(
        (faq) =>
          `<article style="background: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1rem;"><h3 style="font-size: 1rem; font-weight: 700; color: #111111; margin: 0 0 0.35rem;">${escapeHtml(faq.question)}</h3><p style="font-size: 0.92rem; color: #555555; line-height: 1.6; margin: 0;">${escapeHtml(faq.answer)}</p></article>`
      )
      .join("");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        <header style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding-bottom: 1.25rem; border-bottom: 1px solid #E5E5E5; margin-bottom: 1.75rem;">
          <a href="/" style="font-weight: 800; font-size: 1.25rem; color: #111111; text-decoration: none;">PrepSpaces</a>
          <nav aria-label="Primary Navigation" style="display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.9rem; font-weight: 600;">
            <a href="/ai-interview" style="color: #111111; text-decoration: none;">AI Interviews</a>
            <a href="/interviews" style="color: #555555; text-decoration: none;">Interview Directory</a>
            <a href="/learning" style="color: #555555; text-decoration: none;">Courses (${manifest.counts.trackCount})</a>
            <a href="/concepts" style="color: #555555; text-decoration: none;">Concepts (${manifest.counts.conceptCount})</a>
            <a href="/guides" style="color: #555555; text-decoration: none;">Guides (${manifest.counts.guideCount})</a>
            <a href="/about" style="color: #555555; text-decoration: none;">About</a>
          </nav>
        </header>
        <main>
          <section style="background: #FFFFFF; border: 1px solid #E5E5E5; color: #111111; border-radius: 0.75rem; padding: 2rem; margin-bottom: 1.5rem;">
            <p style="display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; font-weight: 500; color: #555555; margin: 0 0 0.75rem;"><span aria-hidden="true" style="width: 6px; height: 6px; border-radius: 9999px; background: #FF6B2C; display: inline-block;"></span>${manifest.counts.trackCount} Tracks &bull; ${manifest.counts.moduleCount} Modules &bull; AI Interviews</p>
            <h1 style="font-size: 2.25rem; font-weight: 700; letter-spacing: -0.025em; line-height: 1.15; margin: 0 0 0.85rem; color: #111111;">${escapeHtml(HOME_PAGE.h1)}</h1>
            <p style="font-size: 1rem; line-height: 1.65; color: #555555; max-width: 48rem; margin: 0 0 1.25rem;">${escapeHtml(HOME_PAGE.whatIsPrepSpaces)}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
              <a href="/interview?topic=system-design&role=backend" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; border-radius: 0.5rem; background: #111111; color: #FFFFFF; font-weight: 600; font-size: 0.92rem; text-decoration: none;">Start an Interview &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; border-radius: 0.5rem; background: #FFFFFF; color: #111111; border: 1px solid #E5E5E5; font-weight: 600; font-size: 0.92rem; text-decoration: none;">Explore Courses</a>
            </div>
            <p style="font-size: 0.8125rem; color: #6B6B6B; margin: 0.75rem 0 0;">Answer Question 1 before signing in</p>
          </section>
          <section style="background: #ffffff; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 2rem;">
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #111111; margin: 0 0 0.4rem;">Sample report</p>
            <h2 style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 0.5rem;">Preview the Feedback You Get After Answering (Sample score: 82 / 100 · 3.3 / 4)</h2>
            <p style="font-size: 0.92rem; color: #555555; margin: 0 0 0.75rem;">Prompt: &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;</p>
            <p style="font-size: 0.9rem; color: #166534; margin: 0 0 0.35rem;"><strong>Strengths identified:</strong> Correctly tied cache-aside to lazy population on read-heavy paths; mentioned TTL jitter and single-flight request coalescing.</p>
            <p style="font-size: 0.9rem; color: #92400e; margin: 0;"><strong>Missing concepts &amp; what to improve:</strong> State stale-read recovery behavior when write-path invalidation fails and quantify write-through latency vs strong consistency needs. 5-section report unlocks: 01 Overall Performance, 02 Question Analysis, 03 Skill Gap Analysis, 04 Improvement Studio, 05 Personal Plan.</p>
          </section>
          <section style="margin-bottom: 2rem;">
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #111111; margin: 0 0 0.75rem;">All ${manifest.counts.trackCount} Engineering Tracks (${manifest.counts.moduleCount} Modules)</h2>
            <p style="font-size: 0.95rem; color: #555555; margin: 0 0 1rem;">Browse our full computer science, systems, data, and AI curriculum alongside the <a href="/concepts" style="color: #111111; font-weight: 700;">Concept Knowledge Library (${manifest.counts.conceptCount} lessons)</a> and <a href="/guides" style="color: #111111; font-weight: 700;">Interview Prep Guides (${manifest.counts.guideCount} articles)</a>.</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem;">${trackLinksHtml}</div>
          </section>
          <section style="background: #ffffff; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 2rem;">
            <h2 style="font-size: 1.4rem; font-weight: 800; color: #111111; margin: 0 0 1rem;">Frequently Asked Questions</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">${homeFaqHtml}</div>
          </section>
        </main>
        <footer style="border-top: 1px solid #E5E5E5; padding-top: 1.25rem; font-size: 0.85rem; color: #555555; display: flex; flex-wrap: wrap; gap: 1rem;">
          <a href="/ai-interview" style="color: #555555;">AI Interview Practice</a>
          <a href="/interviews" style="color: #555555;">All Interview Categories</a>
          <a href="/learning" style="color: #555555;">Curriculum Hub</a>
          <a href="/concepts" style="color: #555555;">Concepts Library</a>
          <a href="/guides" style="color: #555555;">Interview Guides</a>
          <a href="/about" style="color: #555555;">About</a>
          <a href="/privacy-policy" style="color: #555555;">Privacy Policy</a>
          <a href="/terms-of-service" style="color: #555555;">Terms of Service</a>
        </footer>
      </div>
    </div>`;
  } else if (route === "/learning") {
    const curriculumCardsHtml = manifest.tracks
      .map(
        (t) =>
          `<div style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.5rem;">
            <h2 style="font-size: 1.15rem; font-weight: 700; color: #111111; margin-bottom: 0.5rem;"><a href="${t.route}" style="color: #111111; text-decoration: none;">${escapeHtml(t.title)}</a></h2>
            <p style="font-size: 0.875rem; color: #555555; line-height: 1.5; margin-bottom: 1rem;">${t.moduleCount} Modules: ${escapeHtml(t.tagline)}</p>
            <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
              <a href="${t.route}" style="font-size: 0.875rem; font-weight: 700; color: #111111; text-decoration: none;">Start module 1 &rarr;</a>
              <a href="/interview?topic=${encodeURIComponent(t.id)}" style="font-size: 0.875rem; font-weight: 600; color: #555555; text-decoration: none;">Try Mock Q1</a>
            </div>
          </div>`
      )
      .join("\n");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <header style="margin-bottom: 2rem;">
          <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 9999px; margin-bottom: 1rem;">Open Engineering Curriculum &bull; ${manifest.counts.trackCount} Tracks &bull; ${manifest.counts.moduleCount} Modules</span>
          <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #111111;">Structured Technical Learning Tracks</h1>
          <p style="font-size: 1.125rem; line-height: 1.6; color: #555555; max-width: 56rem; margin-bottom: 1.25rem;">${escapeHtml(meta.description)}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 0.65rem;">
            <a href="/interview?topic=system-design&role=backend" style="display: inline-flex; align-items: center; padding: 0.75rem 1.4rem; font-size: 0.9rem; font-weight: 700; color: white; background-color: #111111; border-radius: 0.75rem; text-decoration: none;">Start Mock Interview &rarr;</a>
            <a href="#tracks-grid" style="display: inline-flex; align-items: center; padding: 0.75rem 1.4rem; font-size: 0.9rem; font-weight: 700; color: #111111; background-color: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Browse courses</a>
          </div>
          <p style="font-size: 0.85rem; color: #555555; margin: 0;">Answer Question 1 before signing in</p>
        </header>
        <main>
          <div id="tracks-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
            ${curriculumCardsHtml}
            <div style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.5rem;">
              <h2 style="font-size: 1.15rem; font-weight: 700; color: #111111; margin-bottom: 0.5rem;"><a href="/ai-interview" style="color: #111111; text-decoration: none;">AI Interview Practice Platform</a></h2>
              <p style="font-size: 0.875rem; color: #555555; line-height: 1.5; margin-bottom: 1rem;">Voice or zero-permission text 3-question sprints across ${manifest.counts.interviewTrackCount} interview tracks and ${manifest.counts.interviewModuleCount} modules — try Question 1 before signing in.</p>
              <a href="/ai-interview" style="font-size: 0.875rem; font-weight: 700; color: #111111; text-decoration: none;">Explore AI Interviews &rarr;</a>
            </div>
            <div style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.5rem;">
              <h2 style="font-size: 1.15rem; font-weight: 700; color: #111111; margin-bottom: 0.5rem;"><a href="/concepts" style="color: #111111; text-decoration: none;">Concept Knowledge Library</a></h2>
              <p style="font-size: 0.875rem; color: #555555; line-height: 1.5; margin-bottom: 1rem;">${manifest.counts.conceptCount} focused engineering concept guides across ${manifest.counts.conceptCategoryCount} technical hubs.</p>
              <a href="/concepts" style="font-size: 0.875rem; font-weight: 700; color: #111111; text-decoration: none;">Explore Concepts &rarr;</a>
            </div>
          </div>
          <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/" style="color: #555555; font-weight: 700;">PrepSpaces Home</a>
            <a href="/guides" style="color: #555555; font-weight: 700;">Interview Prep Guides</a>
          </nav>
        </main>
      </div>
    </div>`;
  } else if (route === "/ai-interview") {
    const stepsHtml = AI_INTERVIEW_PAGE.howItWorksSteps
      .map((s) => `<li><strong>Step ${s.step} — ${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`)
      .join("");
    const coursesHtml = AI_INTERVIEW_COURSE_LINKS
      .map((c) => `<li><a href="${c.route}" style="color: #111111; font-weight: 600;">${escapeHtml(c.title)} (${c.modules} Modules)</a> — ${escapeHtml(c.summary)}</li>`)
      .join("");
    const rubricRowsHtml = AI_INTERVIEW_PAGE.rubricCriteria
      .map(
        (r) =>
          `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtml(r.criterion)}</th><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; font-weight: 700; color: #111111;">${escapeHtml(r.scale)}</td><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtml(r.whatIsChecked)}</td></tr>`
      )
      .join("");
    const compHeadersHtml = AI_INTERVIEW_PAGE.comparisonTable.headers
      .map((h) => `<th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">${escapeHtml(h)}</th>`)
      .join("");
    const compRowsHtml = AI_INTERVIEW_PAGE.comparisonTable.rows
      .map(
        (row) =>
          `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtml(row[0])}</th>${row
            .slice(1)
            .map((c) => `<td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtml(c)}</td>`)
            .join("")}</tr>`
      )
      .join("");
    const faqHtml = AI_INTERVIEW_PAGE.faqs
      .map((f) => `<section style="margin-bottom: 1rem;"><h3 style="font-size: 1rem; font-weight: 700; color: #111111;">${escapeHtml(f.question)}</h3><p style="font-size: 0.95rem; line-height: 1.6; color: #555555;">${escapeHtml(f.answer)}</p></section>`)
      .join("");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <header style="margin-bottom: 2rem;">
          <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem;">AI Interview Practice Across ${manifest.counts.interviewSeoCategoryCount}+ Engineering, Role &amp; Company Tracks</h1>
          <p style="font-size: 0.8rem; color: #6B6B6B; margin-bottom: 0.65rem;">Last updated: ${escapeHtml(BRAND_INFO.lastUpdated)} &bull; ${escapeHtml(BRAND_INFO.reviewerAttribution)}</p>
          <p style="font-size: 1.05rem; line-height: 1.6; color: #555555; margin-bottom: 1rem;">${escapeHtml(AI_INTERVIEW_PAGE.directDefinition)}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 0.65rem;">
            <a href="/interview?topic=system-design&role=backend" style="padding: 0.75rem 1.5rem; font-weight: 700; color: white; background: #111111; border-radius: 0.75rem; text-decoration: none;">Start Mock Interview &rarr;</a>
            <a href="/learning" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #111111; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Browse ${manifest.counts.trackCount} courses</a>
          </div>
          <p style="font-size: 0.85rem; color: #555555; margin: 0;">Answer Question 1 before signing in</p>
        </header>
        <main>
          <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #111111; margin: 0 0 0.4rem;">Sample report</p>
            <h2 style="font-size: 1.3rem; font-weight: 800; margin: 0 0 0.5rem;">Preview the Feedback You Get After Answering (Sample score: 82 / 100 · 3.3 / 4)</h2>
            <p style="font-size: 0.92rem; color: #555555; margin: 0 0 0.5rem;"><strong>Prompt:</strong> &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;</p>
            <p style="font-size: 0.9rem; color: #166534; margin: 0 0 0.3rem;"><strong>Strengths identified:</strong> Correctly tied cache-aside to lazy population on read-heavy paths; mentioned TTL jitter and single-flight coalescing.</p>
            <p style="font-size: 0.9rem; color: #92400e; margin: 0;"><strong>Missing concepts &amp; what to improve:</strong> State stale-read recovery behavior after write invalidation failure and write-through latency trade-offs. 5-section report unlocks: 01 Overall Performance, 02 Question Analysis, 03 Skill Gap Analysis, 04 Improvement Studio, 05 Personal Plan.</p>
          </section>
          <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">How Do Online AI Mock Interviews Work on PrepSpaces?</h2>
            <ol style="line-height: 1.75; color: #555555; padding-left: 1.25rem; margin-bottom: 1.5rem;">${stepsHtml}</ol>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">${manifest.counts.interviewTrackCount} Unlocked Technical Interview Tracks (${manifest.counts.interviewModuleCount} Interview Modules)</h2>
            <ul style="line-height: 1.75; color: #555555; padding-left: 1.25rem; margin-bottom: 1.5rem;">${coursesHtml}</ul>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">How Are Answers Scored on the 0–100 (0–4) Rubric?</h2>
            <div style="overflow-x: auto; margin-bottom: 1.5rem;" tabindex="0"><table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;"><thead><tr><th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">Criterion</th><th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">Scale</th><th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">What Evaluators Check</th></tr></thead><tbody>${rubricRowsHtml}</tbody></table></div>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">How Does PrepSpaces Compare to Traditional Mock Interviews?</h2>
            <div style="overflow-x: auto; margin-bottom: 1.5rem;" tabindex="0"><table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;"><thead><tr>${compHeadersHtml}</tr></thead><tbody>${compRowsHtml}</tbody></table></div>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">Frequently Asked Questions About AI Interviews</h2>
            ${faqHtml}
          </article>
          ${renderInterviewDirectoryHtml()}
          <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/interview?topic=system-design&role=backend" style="padding: 0.75rem 1.5rem; font-weight: 700; color: white; background: #111111; border-radius: 0.75rem; text-decoration: none;">Start Mock Interview</a>
            <a href="/learning" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #111111; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Browse courses</a>
            <a href="/guides/ai-mock-interview-scoring-rubric" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #111111; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">0–100 (0–4) Scoring Rubric</a>
            <a href="/guides/prepspaces-vs-traditional-mock-interviews" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #111111; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">PrepSpaces vs Traditional Mocks</a>
            <a href="/guides" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #111111; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">All Interview Guides</a>
          </nav>
        </main>
      </div>
    </div>`;
  } else if (route.startsWith("/ai-interview/")) {
    const resolvedSeo = getInterviewSeoPage(route);
    semanticContent = resolvedSeo?.page
      ? renderInterviewSeoPageHtml(resolvedSeo.page, breadcrumbHtml)
      : "";
  } else if (route === "/about") {
    const workflowHtml = ABOUT_PAGE.whatIsPrepSpacesEntity.workflowSteps
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");
    const factsRowsHtml = ABOUT_PAGE.platformFacts
      .map(
        (f) =>
          `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtml(f.label)}</th><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtml(f.value)}</td></tr>`
      )
      .join("");
    const pillarsHtml = ABOUT_PAGE.pillars
      .map((p) => `<section style="margin-bottom: 1rem;"><h2 style="font-size: 1.25rem; font-weight: 700; color: #111111;">${escapeHtml(p.title)}</h2><p style="font-size: 0.95rem; line-height: 1.6; color: #555555;">${escapeHtml(p.detail)}</p></section>`)
      .join("");
    const citesHtml = AUTHORITATIVE_CITATIONS
      .map((c) => `<li><a href="${c.url}" rel="noopener noreferrer">${escapeHtml(c.title)}</a> (${escapeHtml(c.publisher)}) — ${escapeHtml(c.context)}</li>`)
      .join("");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.5rem;">About PrepSpaces: AI Interview Practice &amp; Systems Engineering Education</h1>
        <p style="font-size: 0.82rem; color: #6B6B6B; margin-bottom: 0.85rem;">Last updated: ${escapeHtml(BRAND_INFO.lastUpdated)} &bull; ${escapeHtml(BRAND_INFO.reviewerAttribution)}</p>
        <p style="font-size: 1.05rem; line-height: 1.6; color: #555555; margin-bottom: 1.25rem;">${escapeHtml(ABOUT_PAGE.missionSummary)}</p>
        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.3rem; font-weight: 800; color: #111111; margin-bottom: 0.5rem;">${escapeHtml(ABOUT_PAGE.whatIsPrepSpacesEntity.heading)}</h2>
          <p style="font-size: 0.95rem; line-height: 1.6; color: #555555; margin-bottom: 0.75rem;">${escapeHtml(ABOUT_PAGE.whatIsPrepSpacesEntity.summary)}</p>
          <ol style="line-height: 1.75; color: #555555; padding-left: 1.25rem;">${workflowHtml}</ol>
        </section>
        <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          ${pillarsHtml}
          <h2 style="font-size: 1.25rem; font-weight: 700; margin-top: 1.25rem; margin-bottom: 0.65rem;">Verified Platform Specifications</h2>
          <div style="overflow-x: auto; margin-bottom: 1.25rem;" tabindex="0"><table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;"><thead><tr><th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">Attribute</th><th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">Verified Specification</th></tr></thead><tbody>${factsRowsHtml}</tbody></table></div>
          <h2 style="font-size: 1.25rem; font-weight: 700; margin-top: 1.25rem;">Curriculum Standards &amp; References</h2>
          <ul style="line-height: 1.75; color: #555555; padding-left: 1.25rem;">${citesHtml}</ul>
        </article>
        <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
          <a href="/ai-interview" style="color: #111111; font-weight: 700;">AI Interview Practice</a>
          <a href="/learning" style="color: #111111; font-weight: 700;">${manifest.counts.trackCount} Engineering Tracks</a>
          <a href="/concepts" style="color: #111111; font-weight: 700;">${manifest.counts.conceptCount} Concept Guides</a>
          <a href="/guides" style="color: #111111; font-weight: 700;">Interview Guides</a>
        </nav>
      </div>
    </div>`;
  } else if (route === "/guides") {
    const guidesListHtml = INTERVIEW_GUIDES
      .map((g) => `<article style="margin-bottom: 1.25rem;"><h2 style="font-size: 1.2rem; font-weight: 700;"><a href="${g.route}" style="color: #111111; text-decoration: none;">${escapeHtml(g.title)}</a></h2><p style="font-size: 0.95rem; color: #555555;">${escapeHtml(g.description)}</p></article>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem;">AI Interview &amp; Technical Preparation Guides</h1>
        <p style="font-size: 1.05rem; color: #555555; margin-bottom: 1.5rem;">${escDesc}</p>
        <main style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem;">${guidesListHtml}</main>
      </div>
    </div>`;
  } else if (matchedGuide) {
    const stepsHtml = matchedGuide.steps?.length
      ? `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.2rem; font-weight: 700; color: #111111; margin-bottom: 0.5rem;">Step-by-Step Action Checklist</h2><ol style="line-height: 1.75; color: #555555; padding-left: 1.35rem;">${matchedGuide.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol></section>`
      : "";
    const tablesHtml = matchedGuide.tables?.length
      ? matchedGuide.tables
          .map(
            (tbl) =>
              `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.2rem; font-weight: 700; color: #111111; margin-bottom: 0.5rem;">${escapeHtml(tbl.heading)}</h2><div style="overflow-x: auto;" tabindex="0"><table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;"><thead><tr>${tbl.headers
                .map((h) => `<th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #F4F4F5;">${escapeHtml(h)}</th>`)
                .join("")}</tr></thead><tbody>${tbl.rows
                .map(
                  (row) =>
                    `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtml(row[0])}</th>${row
                      .slice(1)
                      .map((c) => `<td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtml(c)}</td>`)
                      .join("")}</tr>`
                )
                .join("")}</tbody></table></div></section>`
          )
          .join("")
      : "";
    const sectionsHtml = matchedGuide.sections
      .map((sec) => `<section style="margin-bottom: 1.25rem;"><h2 style="font-size: 1.25rem; font-weight: 700; color: #111111;">${escapeHtml(sec.heading)}</h2>${sec.paragraphs.map((p) => `<p style="font-size: 0.95rem; line-height: 1.65; color: #555555;">${escapeHtml(p)}</p>`).join("")}</section>`)
      .join("");
    const takeawaysHtml = matchedGuide.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    const relConcepts = (matchedGuide.relatedConcepts || [])
      .map((r) => ALL_CONCEPTS.find((c) => c.route === r))
      .filter(Boolean);
    const relClusterHtml =
      relConcepts.length > 0 || matchedGuide.relatedModules?.length
        ? `<section style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #E5E5E5;"><h2 style="font-size: 1.15rem; font-weight: 700;">Connected Concept Deep Dives &amp; Course Modules</h2><ul style="line-height: 1.75; padding-left: 1.25rem;">${relConcepts
            .map((c) => `<li><a href="${escapeHtml(c.route)}" style="color: #111111; font-weight: 600;">${escapeHtml(c.title)}</a></li>`)
            .join("")}${(matchedGuide.relatedModules || [])
            .map((m) => `<li><a href="${escapeHtml(m.route)}" style="color: #555555; font-weight: 600;">${escapeHtml(m.title)}</a></li>`)
            .join("")}</ul></section>`
        : "";
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 64rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 2rem;">
          <p style="font-size: 0.8rem; color: #6B6B6B; margin-bottom: 0.5rem;">Last updated: ${escapeHtml(matchedGuide.updatedDate || matchedGuide.publishedDate)} &bull; ${escapeHtml(matchedGuide.reviewedBy || BRAND_INFO.reviewerAttribution)}</p>
          <h1 style="font-size: 2rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem;">${escapeHtml(matchedGuide.title)}</h1>
          <p style="font-size: 1rem; color: #555555; margin-bottom: 1.25rem;">${escapeHtml(matchedGuide.directAnswer)}</p>
          <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.5rem;">Key Takeaways</h2>
          <ul style="line-height: 1.7; color: #555555; padding-left: 1.25rem; margin-bottom: 1rem;">${takeawaysHtml}</ul>
          <p style="margin-bottom: 1.5rem;"><a href="/interview?topic=${escapeHtml(matchedGuide.slug)}" style="display: inline-flex; padding: 0.65rem 1.2rem; border-radius: 0.75rem; background: #111111; color: #ffffff; font-weight: 700; text-decoration: none;">Start Practice &rarr;</a></p>
          ${stepsHtml}
          ${tablesHtml}
          ${sectionsHtml}
          ${relClusterHtml}
          <nav style="margin-top: 1.5rem; display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/ai-interview" style="color: #111111; font-weight: 700;">Explore AI Interview Practice</a>
            <a href="/guides" style="color: #111111; font-weight: 700;">All Interview Guides</a>
          </nav>
        </article>
      </div>
    </div>`;
  } else if (route === "/interviews") {
    const dirBody = renderInterviewDirectoryHtml();
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem;">Interview categories</h1>
        <p style="font-size: 1rem; color: #555555; margin-bottom: 1.5rem;">${escDesc}</p>
        ${dirBody}
      </div>
    </div>`;
  } else if (route === "/learning/devops") {
    const devopsTrack = (manifest.tracks || []).find((t) => t.id === "devops");
    const devopsSeo = COURSE_SEO_ENRICHMENT.devops;
    const devopsGuides = getRelatedGuidesForTopic("devops").slice(0, 4);
    const modItems = (devopsTrack?.modules || [])
      .map(
        (m, idx) =>
          `<li style="margin-bottom: 0.65rem;"><a href="${escapeHtml(m.path)}" style="color: #111111; font-weight: 600;">${String(idx + 1).padStart(2, "0")}. ${escapeHtml(m.title)}</a> — ${escapeHtml(m.description)}</li>`
      )
      .join("\n");
    const takeawaysHtml = devopsSeo.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join("");
    const compTableHtml = devopsSeo.comparisonTable
      ? `<section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.25rem; font-weight: 800; margin: 0 0 0.75rem;">${escapeHtml(devopsSeo.comparisonTable.heading)}</h2>
          <div style="overflow-x: auto;" tabindex="0"><table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
            <thead><tr>${devopsSeo.comparisonTable.headers.map((h) => `<th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; background: #F4F4F5; text-align: left;">${escapeHtml(h)}</th>`).join("")}</tr></thead>
            <tbody>${devopsSeo.comparisonTable.rows.map((row) => `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtml(row[0])}</th>${row.slice(1).map((c) => `<td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>
        </section>`
      : "";
    const faqHtml = devopsSeo.faqs
      .map((f) => `<div style="margin-bottom: 1rem;"><h3 style="font-size: 1.05rem; font-weight: 700; color: #111111; margin: 0 0 0.35rem;">${escapeHtml(f.question)}</h3><p style="font-size: 0.95rem; line-height: 1.6; color: #555555; margin: 0;">${escapeHtml(f.answer)}</p></div>`)
      .join("");
    const refsHtml = devopsSeo.primaryReferences
      .map((r) => `<li><a href="${escapeHtml(r.url)}" rel="noopener noreferrer" style="color: #111111; font-weight: 600;">${escapeHtml(r.title)}</a> (${escapeHtml(r.publisher)})</li>`)
      .join("");
    const guidesHtml = devopsGuides
      .map((g) => `<li><a href="${escapeHtml(g.route)}" style="color: #111111; font-weight: 600;">${escapeHtml(g.title)}</a></li>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <header style="margin-bottom: 2rem;">
          <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 9999px; margin-bottom: 1rem;">DevOps &amp; SRE Track &bull; Course Hub (${devopsTrack?.modules?.length || 12} Modules)</span>
          <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.5rem;">DevOps &amp; SRE Track (${devopsTrack?.modules?.length || 12} Modules)</h1>
          <p style="font-size: 0.82rem; color: #6B6B6B; margin-bottom: 0.85rem;">Last updated: ${escapeHtml(BRAND_INFO.lastUpdated)} &bull; ${escapeHtml(BRAND_INFO.reviewerAttribution)}</p>
          <p style="font-size: 1.05rem; line-height: 1.65; color: #333333; max-width: 56rem; margin-bottom: 0.75rem;">${escapeHtml(devopsSeo.directDefinition)}</p>
          <p style="font-size: 0.98rem; line-height: 1.6; color: #555555; max-width: 56rem; margin-bottom: 1.25rem;">${escDesc}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem;">
            <a href="/learning/devops/linux" style="display: inline-flex; padding: 0.7rem 1.35rem; border-radius: 0.75rem; background: #111111; color: #ffffff; font-weight: 700; text-decoration: none;">Start Module 1 &rarr;</a>
            <a href="${escapeHtml(devopsSeo.interviewRoute)}" style="display: inline-flex; padding: 0.7rem 1.35rem; border-radius: 0.75rem; background: white; border: 1px solid #E5E5E5; color: #111111; font-weight: 700; text-decoration: none;">${escapeHtml(devopsSeo.interviewLabel)}</a>
          </div>
        </header>
        <main>
          <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.25rem; font-weight: 800; margin: 0 0 0.65rem;">Key Takeaways</h2>
            <ul style="line-height: 1.75; color: #444444; padding-left: 1.35rem; margin: 0;">${takeawaysHtml}</ul>
          </section>
          <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.25rem; font-weight: 800; margin: 0 0 0.75rem;">DevOps &amp; SRE Syllabus (${devopsTrack?.modules?.length || 12} Modules)</h2>
            <ol style="line-height: 1.8; color: #555555; padding-left: 1.35rem; margin: 0;">${modItems}</ol>
          </article>
          ${compTableHtml}
          <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.25rem; font-weight: 800; margin: 0 0 0.85rem;">Frequently Asked Questions</h2>
            ${faqHtml}
          </section>
          <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.25rem; font-weight: 800; margin: 0 0 0.65rem;">Authoritative Primary References</h2>
            <ul style="line-height: 1.75; color: #444444; padding-left: 1.35rem; margin: 0 0 1rem;">${refsHtml}</ul>
            <h2 style="font-size: 1.15rem; font-weight: 700; margin: 0 0 0.5rem;">Related Prep Guides</h2>
            <ul style="line-height: 1.75; color: #444444; padding-left: 1.35rem; margin: 0;">${guidesHtml}</ul>
          </section>
          <nav aria-label="Related DevOps resources" style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/concepts/devops" style="padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #111111; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">DevOps &amp; SRE Concepts</a>
            <a href="${escapeHtml(devopsSeo.interviewRoute)}" style="padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: white; background: #111111; border-radius: 0.75rem; text-decoration: none;">${escapeHtml(devopsSeo.interviewLabel)}</a>
            <a href="/learning" style="padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #555555; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">All ${manifest.counts.trackCount} Courses</a>
            <a href="/guides" style="padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #555555; background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Interview Guides</a>
          </nav>
        </main>
      </div>
    </div>`;
  } else if (route === "/concepts") {
    const catCardsHtml = CONCEPT_CATEGORIES.map(
      (cat) =>
        `<article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.25rem;"><h2 style="font-size: 1.15rem; font-weight: 700;"><a href="${cat.route}" style="color: #111111;">${escapeHtml(cat.title)}</a></h2><p style="font-size: 0.9rem; color: #555555;">${escapeHtml(cat.overview)}</p></article>`
    ).join("");
    const allConceptLinksHtml = ALL_CONCEPTS.map(
      (c) => `<li><a href="${c.route}" style="color: #111111; font-weight: 600;">${escapeHtml(c.title)}</a> (${escapeHtml(c.subcategory)})</li>`
    ).join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem; line-height: 1.15;">Concepts Library</h1>
        <p style="font-size: 1rem; color: #555555; margin-bottom: 0.75rem; max-width: 42rem; line-height: 1.625;">${ALL_CONCEPTS.length} concise engineering reference guides across ${CONCEPT_CATEGORIES.length} topic hubs. Free to read — no sign-in needed.</p>
        <p style="font-size: 0.8125rem; color: #555555; margin-bottom: 1.5rem;">Note: Java &amp; JVM is currently a concepts-only hub (14 full tracks + 1 concepts-only hub).</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 2rem;">${catCardsHtml}</div>
        <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem;">
          <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.75rem;">All ${ALL_CONCEPTS.length} Technical Concepts</h2>
          <ul style="line-height: 1.8; color: #555555; padding-left: 1.25rem;">${allConceptLinksHtml}</ul>
        </article>
      </div>
    </div>`;
  } else if (matchedConceptCategory) {
    const catConcepts = getConceptsByCategory(matchedConceptCategory.id);
    const catGuides = getRelatedGuidesForTopic(matchedConceptCategory.id);
    const itemsHtml = catConcepts
      .map(
        (c) => `<article style="margin-bottom: 1.25rem;"><h2 style="font-size: 1.2rem; font-weight: 700;"><a href="${c.route}" style="color: #111111;">${escapeHtml(c.title)}</a></h2><p style="font-size: 0.95rem; color: #555555;">${escapeHtml(c.description)}</p></article>`
      )
      .join("");
    const catGuidesHtml = catGuides
      .map((g) => `<li><a href="${escapeHtml(g.route)}" style="color: #111111; font-weight: 600;">${escapeHtml(g.title)}</a></li>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.5rem;">${escapeHtml(matchedConceptCategory.title)}</h1>
        <p style="font-size: 0.8rem; color: #6B6B6B; margin-bottom: 0.75rem;">Last updated: ${escapeHtml(BRAND_INFO.lastUpdated)} &bull; ${escapeHtml(BRAND_INFO.reviewerAttribution)}</p>
        <p style="font-size: 1.05rem; color: #555555; margin-bottom: 1.5rem;">${escapeHtml(matchedConceptCategory.description)}</p>
        <main style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">${itemsHtml}</main>
        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 1.5rem;"><h2 style="font-size: 1.15rem; font-weight: 700;">Recommended Interview Guides</h2><ul style="line-height: 1.75; padding-left: 1.25rem;">${catGuidesHtml}</ul></section>
        <nav style="margin-top: 1.5rem; display: flex; gap: 1rem; flex-wrap: wrap;"><a href="${matchedConceptCategory.companionCourse.route}">${escapeHtml(matchedConceptCategory.companionCourse.title)}</a> <a href="/ai-interview">AI Interview Practice</a></nav>
      </div>
    </div>`;
  } else if (matchedConcept) {
    const catObj = getConceptCategory(matchedConcept.category);
    const conceptGuides = (matchedConcept.relatedGuides || [])
      .map((r) => INTERVIEW_GUIDES.find((g) => g.route === r))
      .filter(Boolean);
    const resolvedConceptGuides =
      conceptGuides.length > 0 ? conceptGuides : getRelatedGuidesForTopic(matchedConcept.category);
    const relatedGuidesHtml = resolvedConceptGuides
      .map((g) => `<li><a href="${escapeHtml(g.route)}" style="color: #111111; font-weight: 600;">${escapeHtml(g.title)}</a></li>`)
      .join("");
    const sectionsHtml = matchedConcept.sections
      .map(
        (sec) =>
          `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.25rem; font-weight: 700; color: #111111;">${escapeHtml(sec.heading)}</h2>${sec.paragraphs
            .map((p) => `<p style="font-size: 0.95rem; line-height: 1.65; color: #555555;">${formatInlineHtml(p)}</p>`)
            .join("")}${
            sec.bullets?.length
              ? `<ul style="line-height: 1.7; color: #555555; padding-left: 1.25rem;">${sec.bullets
                  .map((b) => `<li>${formatInlineHtml(b)}</li>`)
                  .join("")}</ul>`
              : ""
          }</section>`
      )
      .join("");
    const codeHtml = matchedConcept.codeExample
      ? `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.2rem; font-weight: 700;">${escapeHtml(matchedConcept.codeExample.title)}</h2><pre style="background: #111111; color: #FAFAFA; padding: 1rem; border-radius: 0.75rem; overflow-x: auto;"><code>${escapeHtml(matchedConcept.codeExample.code)}</code></pre><p style="font-size: 0.92rem; color: #555555;">${escapeHtml(matchedConcept.codeExample.explanation)}</p></section>`
      : "";
    const conceptTableHtml = matchedConcept.comparisonTable?.headers?.length
      ? `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.2rem; font-weight: 700;">${escapeHtml(matchedConcept.comparisonTable.heading)}</h2><div style="overflow-x: auto;" tabindex="0"><table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;"><thead><tr>${matchedConcept.comparisonTable.headers.map((h) => `<th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; background: #F4F4F5; text-align: left;">${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${(matchedConcept.comparisonTable.rows || []).map((row) => `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtml(row[0])}</th>${row.slice(1).map((cell) => `<td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`
      : "";
    const conceptRefsHtml = matchedConcept.references?.length
      ? `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.2rem; font-weight: 700;">Authoritative Primary References</h2><ul style="line-height: 1.7; color: #555555; padding-left: 1.25rem;">${matchedConcept.references.map((r) => `<li><a href="${escapeHtml(r.url)}" rel="noopener noreferrer" style="color: #111111; font-weight: 600;">${escapeHtml(r.title)}</a></li>`).join("")}</ul></section>`
      : "";
    const mistakesHtml = matchedConcept.commonMistakes
      .map((m) => `<li><strong>Mistake:</strong> ${escapeHtml(m.mistake)} <strong>Fix:</strong> ${escapeHtml(m.correction)}</li>`)
      .join("");
    const qaHtml = matchedConcept.interviewQuestions
      .map((q) => `<section style="margin-bottom: 1rem;"><h3 style="font-size: 1rem; font-weight: 700;">${escapeHtml(q.question)}</h3><p style="font-size: 0.95rem; color: #555555; margin-bottom: 0.35rem;">${escapeHtml(q.answer)}</p><a href="${escapeHtml(matchedConcept.practiceAction.to)}" style="font-size: 0.85rem; font-weight: 700; color: #111111; text-decoration: none;">Practice this question out loud with AI &rarr;</a></section>`)
      .join("");
    const relatedConceptsHtml = resolveRelatedConcepts(matchedConcept)
      .map((rc) => `<li><a href="${rc.route}" style="color: #111111; font-weight: 600;">${escapeHtml(rc.title)}</a></li>`)
      .join("");
    const relatedModulesHtml = matchedConcept.relatedModules
      .map((rm) => `<li><a href="${rm.route}" style="color: #111111;">${escapeHtml(rm.title)}</a></li>`)
      .join("");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 2rem;">
          <p style="font-size: 0.8rem; color: #6B6B6B;">Category: ${escapeHtml(catObj.title)} &bull; Subcategory: ${escapeHtml(matchedConcept.subcategory)} &bull; Published: ${matchedConcept.publishedAt} &bull; Last updated: ${matchedConcept.updatedAt} &bull; ${escapeHtml(BRAND_INFO.reviewerAttribution)}</p>
          <h1 style="font-size: 2rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem;">${escapeHtml(matchedConcept.title)}</h1>
          <p style="font-size: 1rem; color: #555555; margin-bottom: 1rem;">${formatInlineHtml(matchedConcept.directAnswer)}</p>
          <p style="margin-bottom: 1.25rem;"><a href="${escapeHtml(matchedConcept.practiceAction.to)}" style="display: inline-flex; padding: 0.65rem 1.2rem; border-radius: 0.75rem; background: #111111; color: #ffffff; font-weight: 700; text-decoration: none;">Start Practice &rarr;</a></p>
          ${sectionsHtml}
          ${conceptTableHtml}
          ${codeHtml}
          <section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.25rem; font-weight: 700;">Common Mistakes</h2><ul style="line-height: 1.7; color: #555555; padding-left: 1.25rem;">${mistakesHtml}</ul></section>
          <section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.25rem; font-weight: 700;">Interview Questions</h2>${qaHtml}</section>
          ${conceptRefsHtml}
          <section><h2 style="font-size: 1.2rem; font-weight: 700;">Connected Course, Modules, Guides &amp; Concepts</h2>
            <p><a href="${matchedConcept.relatedCourse.route}" style="color: #111111; font-weight: 700;">Course: ${escapeHtml(matchedConcept.relatedCourse.title)}</a> | <a href="${matchedConcept.practiceAction.to}" style="color: #111111; font-weight: 700;">${escapeHtml(matchedConcept.practiceAction.label)}</a></p>
            <ul>${relatedModulesHtml}</ul>
            <h3 style="font-size: 1rem; font-weight: 700;">Related Technical Concepts</h3>
            <ul>${relatedConceptsHtml}</ul>
            <h3 style="font-size: 1rem; font-weight: 700;">Matching Interview Guides</h3>
            <ul>${relatedGuidesHtml}</ul>
          </section>
        </article>
      </div>
    </div>`;
  } else if (route === "/privacy-policy" || route === "/terms-of-service") {
    const legalFile =
      route === "/privacy-policy" ? "src/Pages/PrivacyPolicy.jsx" : "src/Pages/TermsOfService.jsx";
    const legalBodyHtml = await renderComponentFile(legalFile);
    const legalHeading = route === "/privacy-policy" ? "Privacy Policy" : "Terms of Service";

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 58rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <header style="margin-bottom: 1.75rem;">
          <h1 style="font-size: 2.25rem; font-weight: 800; color: #111111; margin-bottom: 0.5rem;">${legalHeading}</h1>
          <p style="font-size: 1rem; color: #555555; line-height: 1.6;">${escDesc}</p>
        </header>
        <main style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 2rem; margin-bottom: 1.5rem;">
          ${legalBodyHtml}
        </main>
        <footer style="font-size: 0.875rem; color: #555555; display: flex; flex-wrap: wrap; gap: 1rem;">
          <a href="/" style="color: #111111; font-weight: 600;">PrepSpaces Home</a>
          <a href="/privacy-policy" style="color: #555555;">Privacy Policy</a>
          <a href="/terms-of-service" style="color: #555555;">Terms of Service</a>
          <a href="/learning" style="color: #555555;">Courses</a>
        </footer>
      </div>
    </div>`;
  } else if (route === "/interview") {
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 48rem; margin: 4rem auto; padding: 2rem 1.5rem; text-align: center; color: #111111;">
        <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 1rem;">AI Technical Interview Studio</h1>
        <p style="font-size: 1rem; color: #555555; margin-bottom: 2rem;">Try Question 1 without logging in (voice mode or zero-permission text-only mode) across ${manifest.counts.interviewTrackCount} engineering interview tracks (${manifest.counts.interviewModuleCount} interview modules; ${manifest.counts.trackCount} full courses on PrepSpaces). Sign in with Google after Question 1 to save your full report.</p>
        <a href="/ai-interview" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #111111; border-radius: 0.75rem; text-decoration: none;">Explore AI Interview Practice &rarr;</a>
      </div>
    </div>`;
  } else if (route === "/login" || route === "/register" || route === "/dashboard") {
    const utilityHeadings = {
      "/login": "Sign In to PrepSpaces",
      "/register": "Create Your PrepSpaces Account",
      "/dashboard": "Student Progress & Learning Dashboard",
    };
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 44rem; margin: 4rem auto; padding: 2rem 1.5rem; color: #111111;">
        <h1 style="font-size: 2rem; font-weight: 800; color: #111111; margin-bottom: 0.75rem;">${utilityHeadings[route]}</h1>
        <p style="font-size: 1rem; line-height: 1.6; color: #555555; margin-bottom: 1.5rem;">${escDesc}</p>
        <nav style="display: flex; flex-wrap: wrap; gap: 0.85rem;">
          <a href="/ai-interview" style="padding: 0.7rem 1.35rem; font-weight: 700; color: #ffffff; background: #111111; border-radius: 0.75rem; text-decoration: none;">Try AI Interview</a>
          <a href="/learning" style="padding: 0.7rem 1.35rem; font-weight: 700; color: #111111; background: #ffffff; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Browse ${manifest.counts.trackCount} Courses</a>
          <a href="/" style="padding: 0.7rem 1.35rem; font-weight: 700; color: #555555; background: #ffffff; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Home</a>
        </nav>
      </div>
    </div>`;
  } else {
    // Course Hub OR Individual Module Page (Phase 4.3: REAL extracted bundled lesson HTML!)
    const { track, isTrackHub } = resolveTrackContext(route, manifest.tracks);
    const compFile = manifest.routeToComponentFile.get(route);
    const extractedLessonHtml = compFile ? await renderComponentFile(compFile) : "";

    const trackTitle = track?.title || "PrepSpaces Course";
    const trackRoute = track?.route || "/learning";
    const trackId = track?.id || (pathParts[1] || "system-design");
    const conceptCatId = TRACK_TO_CONCEPT_CATEGORY[trackId];
    const conceptCatObj = conceptCatId ? getConceptCategory(conceptCatId) : null;
    const isInterviewSupported = AI_INTERVIEW_COURSE_LINKS.some((c) => c.id === trackId);
    const interviewTopic = isInterviewSupported ? trackId : "system-design";
    const enrichment = COURSE_SEO_ENRICHMENT[trackId] || null;
    const interviewHref = enrichment?.interviewRoute || `/ai-interview/${interviewTopic}`;
    const interviewLabel = enrichment?.interviewLabel || `${trackTitle} AI Mock Interview`;
    const relatedGuidesList = getRelatedGuidesForTopic(trackId).slice(0, 3);
    const hubTakeawaysHtml =
      isTrackHub && enrichment?.keyTakeaways?.length
        ? `<section style="margin-bottom: 1.5rem; padding: 1.25rem; background: #FAFAFA; border: 1px solid #E5E5E5; border-radius: 0.75rem;">
            <h2 style="font-size: 1.2rem; font-weight: 800; color: #111111; margin: 0 0 0.6rem;">Key Takeaways</h2>
            <ul style="line-height: 1.7; color: #444444; padding-left: 1.35rem; margin: 0;">${enrichment.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join("")}</ul>
          </section>`
        : "";
    const hubFaqHtml =
      isTrackHub && enrichment?.faqs?.length
        ? `<section style="margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid #E5E5E5;">
            <h2 style="font-size: 1.25rem; font-weight: 800; color: #111111; margin: 0 0 0.85rem;">Frequently Asked Questions</h2>
            ${enrichment.faqs.map((f) => `<div style="margin-bottom: 0.9rem;"><h3 style="font-size: 1rem; font-weight: 700; color: #111111; margin: 0 0 0.25rem;">${escapeHtml(f.question)}</h3><p style="font-size: 0.95rem; line-height: 1.6; color: #555555; margin: 0;">${escapeHtml(f.answer)}</p></div>`).join("")}
          </section>`
        : "";
    const primaryRefsHtml = enrichment?.primaryReferences?.length
      ? `<section style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid #E5E5E5;">
          <h2 style="font-size: 1.15rem; font-weight: 800; color: #111111; margin: 0 0 0.6rem;">Authoritative Primary References</h2>
          <ul style="line-height: 1.75; color: #444444; padding-left: 1.35rem; margin: 0;">
            ${enrichment.primaryReferences.map((r) => `<li><a href="${escapeHtml(r.url)}" rel="noopener noreferrer" style="color: #111111; font-weight: 600;">${escapeHtml(r.title)}</a> (${escapeHtml(r.publisher)})</li>`).join("")}
          </ul>
        </section>`
      : "";
    const relatedGuidesHtml = relatedGuidesList.length
      ? `<section style="margin-top: 1.25rem;">
          <h2 style="font-size: 1.1rem; font-weight: 700; color: #111111; margin: 0 0 0.45rem;">Recommended Interview Prep Guides</h2>
          <ul style="line-height: 1.7; color: #444444; padding-left: 1.35rem; margin: 0;">
            ${relatedGuidesList.map((g) => `<li><a href="${escapeHtml(g.route)}" style="color: #111111; font-weight: 600;">${escapeHtml(g.title)}</a></li>`).join("")}
          </ul>
        </section>`
      : "";

    const moduleDirectoryHtml =
      isTrackHub && track?.modules?.length
        ? `<section style="margin-bottom: 1.75rem; padding: 1.25rem; background: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 0.75rem;">
            <h2 style="font-size: 1.25rem; font-weight: 800; color: #111111; margin: 0 0 0.75rem;">${escapeHtml(trackTitle)} Syllabus (${track.moduleCount} Modules)</h2>
            <ol style="line-height: 1.75; color: #555555; padding-left: 1.35rem; margin: 0;">
              ${track.modules
                .map(
                  (m) =>
                    `<li><a href="${escapeHtml(m.path)}" style="color: #111111; font-weight: 600; text-decoration: none;">${escapeHtml(m.title)}</a> — ${escapeHtml(m.description)}</li>`
                )
                .join("\n")}
            </ol>
          </section>`
        : "";

    const lessonBodyHtml =
      extractedLessonHtml ||
      (track?.tagline
        ? `<p style="font-size: 1rem; color: #555555;">This unit is part of the ${escapeHtml(trackTitle)} curriculum (${escapeHtml(track.tagline)}).</p>`
        : "");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
        ${breadcrumbHtml}
        <header style="margin-bottom: 2rem;">
          <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 9999px; margin-bottom: 1rem;">${escapeHtml(trackTitle)} &bull; ${isTrackHub ? `Course Hub (${track?.moduleCount || ""} Modules)` : "Lesson &amp; Lab"}</span>
          <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 0.55rem; color: #111111;">${escapeHtml(cleanTitle)}</h1>
          <p style="font-size: 0.82rem; color: #6B6B6B; margin: 0 0 0.75rem;">Last updated: ${escapeHtml(BRAND_INFO.lastUpdated)} &bull; ${escapeHtml(BRAND_INFO.reviewerAttribution)}</p>
          ${isTrackHub && enrichment?.directDefinition ? `<p style="font-size: 1.05rem; line-height: 1.65; color: #333333; max-width: 56rem; margin-bottom: 0.75rem;">${escapeHtml(enrichment.directDefinition)}</p>` : ""}
          <p style="font-size: 1.02rem; line-height: 1.6; color: #555555; max-width: 56rem; margin-bottom: 1rem;">${escDesc}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 0.5rem;">
            <a href="${escapeHtml(interviewHref)}" style="display: inline-flex; align-items: center; padding: 0.7rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #111111; border-radius: 0.75rem; text-decoration: none;">${escapeHtml(interviewLabel)} &rarr;</a>
            <a href="${escapeHtml(isTrackHub ? "/learning" : trackRoute)}" style="display: inline-flex; align-items: center; padding: 0.7rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #111111; background-color: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">${isTrackHub ? "Browse courses" : `Browse ${escapeHtml(trackTitle)}`}</a>
          </div>
          <p style="font-size: 0.8rem; color: #555555; margin: 0;">Open lesson &bull; Voice or text Question 1 preview without login</p>
        </header>

        <main>
          <article style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
            ${hubTakeawaysHtml}
            ${moduleDirectoryHtml}
            ${lessonBodyHtml}
            ${hubFaqHtml}
            ${primaryRefsHtml}
            ${relatedGuidesHtml}
            <div style="background-color: #111111; color: #ffffff; border-radius: 0.75rem; padding: 1.25rem; margin-top: 2rem;">
              <h2 style="font-size: 1.1rem; font-weight: 800; color: #ffffff; margin: 0 0 0.4rem;">Take a mock interview on this module</h2>
              <p style="font-size: 0.875rem; color: #d6d3d1; margin: 0 0 0.85rem;">Apply what you studied aloud or by text — try Question 1 before signing in.</p>
              <a href="/interview?topic=${encodeURIComponent(interviewTopic)}" style="display: inline-flex; align-items: center; padding: 0.65rem 1.2rem; font-size: 0.85rem; font-weight: 700; color: #ffffff; background-color: #111111; border-radius: 0.65rem; text-decoration: none;">Practice this question out loud with AI &rarr;</a>
            </div>
          </article>

          <nav aria-label="Related course and concept navigation" style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="${escapeHtml(trackRoute)}" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #111111; border-radius: 0.75rem; text-decoration: none;">${escapeHtml(trackTitle)}</a>
            <a href="${escapeHtml(interviewHref)}" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #111111; background-color: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">${escapeHtml(interviewLabel)}</a>
            ${conceptCatObj ? `<a href="${escapeHtml(conceptCatObj.route)}" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #111111; background-color: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">${escapeHtml(conceptCatObj.title)}</a>` : ""}
            <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #555555; background-color: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">All ${manifest.counts.trackCount} Courses</a>
            <a href="/guides" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #555555; background-color: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">Interview Guides</a>
            <a href="https://www.instagram.com/prepspaces/" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; padding: 0.75rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #c2410c; background-color: #FAFAFA; border: 1px solid #E5E5E5; border-radius: 0.75rem; text-decoration: none;">@prepspaces on Instagram</a>
          </nav>
        </main>
      </div>
    </div>`;
  }

  html = html.replace(/<div id="root"><\/div>/, () => semanticContent);
  fs.writeFileSync(targetFile, html, "utf8");
  generatedCount++;
}

removeSubfolderIndexHtml(distDir);

const publicDir = path.resolve(projectRoot, "public");
["robots.txt", "BingSiteAuth.xml", "_headers", "_routes.json", "404.html"].forEach((file) => {
  const src = path.resolve(publicDir, file);
  const dest = path.resolve(distDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
});

for (const stalePublicFile of ["sitemap.xml", "llms.txt", "llms-full.txt"]) {
  const p = path.resolve(publicDir, stalePublicFile);
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
    console.log(`Removed stale hand-edited public/${stalePublicFile}`);
  }
}

fs.writeFileSync(path.resolve(publicDir, "_redirects"), manifest.redirectsContent, "utf8");
fs.writeFileSync(path.resolve(distDir, "_redirects"), manifest.redirectsContent, "utf8");
console.log(
  `Generated Cloudflare _redirects (${manifest.redirectStats.staticRuleCount} static, ${manifest.redirectStats.dynamicRuleCount} dynamic).`
);

const { llmsTxt, llmsFullTxt } = generateLlmsFiles(manifest);
fs.writeFileSync(path.resolve(distDir, "llms.txt"), llmsTxt, "utf8");
fs.writeFileSync(path.resolve(distDir, "llms-full.txt"), llmsFullTxt, "utf8");
console.log("Generated canonical llms.txt and llms-full.txt in dist/.");

const trackHubSet = new Set((manifest.tracks || []).map((t) => t.route));
const corePageSet = new Set(["/", "/learning", "/about", "/privacy-policy", "/terms-of-service"]);
const splitGroups = {
  "sitemap-pages.xml": manifest.sitemapEntries.filter((u) => corePageSet.has(u.path)),
  "sitemap-courses.xml": manifest.sitemapEntries.filter((u) => trackHubSet.has(u.path)),
  "sitemap-modules.xml": manifest.sitemapEntries.filter(
    (u) => !trackHubSet.has(u.path) && (u.path.startsWith("/learning/") || u.path.startsWith("/courses/"))
  ),
  "sitemap-concepts.xml": manifest.sitemapEntries.filter(
    (u) => u.path === "/concepts" || u.path.startsWith("/concepts/")
  ),
  "sitemap-interviews.xml": manifest.sitemapEntries.filter(
    (u) => u.path === "/ai-interview" || u.path === "/interviews" || u.path.startsWith("/ai-interview/")
  ),
  "sitemap-guides.xml": manifest.sitemapEntries.filter(
    (u) => u.path === "/guides" || u.path.startsWith("/guides/")
  ),
};

// Verify zero missing or duplicated URLs across split sitemaps
const assignedCount = Object.values(splitGroups).reduce((acc, arr) => acc + arr.length, 0);
if (assignedCount !== manifest.sitemapEntries.length) {
  console.warn(`Warning: split sitemap count (${assignedCount}) != total (${manifest.sitemapEntries.length})`);
}

for (const [filename, entries] of Object.entries(splitGroups)) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.resolve(distDir, filename), xml, "utf8");
}

const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(splitGroups)
  .map(([filename, entries]) => {
    const latest = entries.reduce((max, u) => (u.lastmod > max ? u.lastmod : max), "2026-11-30");
    return `  <sitemap>\n    <loc>${BASE_URL}/${filename}</loc>\n    <lastmod>${latest}</lastmod>\n  </sitemap>`;
  })
  .join("\n")}\n</sitemapindex>\n`;

fs.writeFileSync(path.resolve(distDir, "sitemap.xml"), sitemapIndexXml, "utf8");
    console.log(
  `Generated sitemap.xml index + 6 split sitemaps (${Object.entries(splitGroups)
    .map(([k, v]) => `${k}:${v.length}`)
    .join(", ")}) totaling ${assignedCount} URLs.`
);
console.log(`Successfully prerendered ${generatedCount} static pages with unique metadata and real semantic HTML into dist/.`);
