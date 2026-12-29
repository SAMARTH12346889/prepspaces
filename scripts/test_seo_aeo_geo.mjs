import fs from "fs";
import path from "path";
import assert from "assert";
import { fileURLToPath } from "url";
import { buildSiteManifest } from "./lib/routeManifest.mjs";
import {
  ALL_INTERVIEW_SEO_ROUTES,
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
} from "../backend/src/seo/urlRegistry.js";
import { interviewRouter } from "../backend/src/routes/interviewRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const publicDir = path.resolve(projectRoot, "public");
const distDir = path.resolve(projectRoot, "dist");

const manifest = buildSiteManifest();

function walkHtml(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkHtml(full));
    else if (entry.name.endsWith(".html")) results.push(full);
  }
  return results;
}

function walkSrc(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkSrc(full));
    else if (/\.(js|jsx)$/.test(entry.name)) results.push(full);
  }
  return results;
}

function extractVisibleWords(html) {
  const rootMatch = html.match(/<div id="root">([\s\S]*?)<\/body>/i);
  const body = rootMatch ? rootMatch[1] : html;
  const text = body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.split(" ").filter(Boolean) : [];
}

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}: ${err.message}`);
    failed++;
  }
}

async function checkAsync(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ ${name}: ${err.message}`);
    failed++;
  }
}

console.log("=== SEO / AEO / GEO & SCHEMA VALIDATION SUITE ===\n");

const allHtmlFiles = walkHtml(distDir);
const routeHtmlFiles = allHtmlFiles.filter(
  (file) => path.relative(distDir, file).replace(/\\/g, "/") !== "404.html"
);
const titleMap = new Map();
const descMap = new Map();
const canonicalMap = new Map();
let totalJsonLdBlocks = 0;
const jsonLdErrors = [];
const h1Invalid = [];

for (const file of routeHtmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/);
  const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"\s*\/>/);
  const robMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"\s*\/>/);

  if (!titleMatch) throw new Error(`Missing <title> in ${rel}`);
  if (!descMatch) throw new Error(`Missing description in ${rel}`);
  if (!canMatch) throw new Error(`Missing canonical in ${rel}`);
  if (!robMatch) throw new Error(`Missing robots in ${rel}`);

  titleMap.set(titleMatch[1], (titleMap.get(titleMatch[1]) || []).concat(rel));
  descMap.set(descMatch[1], (descMap.get(descMatch[1]) || []).concat(rel));
  canonicalMap.set(canMatch[1], (canonicalMap.get(canMatch[1]) || []).concat(rel));

  const scripts = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  for (const s of scripts) {
    totalJsonLdBlocks++;
    try {
      JSON.parse(s[1]);
    } catch (e) {
      jsonLdErrors.push({ rel, err: e.message });
    }
  }

  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) h1Invalid.push({ rel, h1Count });
}

check(
  `Prerendered HTML bundle contains all ${manifest.counts.prerenderedPageCount} route pages cleanly`,
  () => {
    assert.strictEqual(routeHtmlFiles.length, manifest.counts.prerenderedPageCount);
  }
);

check("dist/404.html exists, is noindex, has one <h1>, zero canonical, and core nav links", () => {
  const notFoundPath = path.join(distDir, "404.html");
  assert.ok(fs.existsSync(notFoundPath), "Missing dist/404.html");
  const h = fs.readFileSync(notFoundPath, "utf8");
  assert.ok(/<meta\s+name="robots"\s+content="noindex/i.test(h), "404.html must be noindex");
  assert.ok(!/<link\s+rel="canonical"/i.test(h), "404.html must not emit canonical tag");
  assert.strictEqual((h.match(/<h1[\s>]/g) || []).length, 1);
  for (const target of ["/", "/ai-interview", "/learning", "/concepts"]) {
    assert.ok(h.includes(`href="${target}"`), `404.html missing link to ${target}`);
  }
});

check("Homepage (/) prerenders 300+ visible words, 1 <h1>, FAQPage (4 Qs), all 14 tracks, and concise meta", () => {
  const homeHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const words = extractVisibleWords(homeHtml);
  assert.ok(words.length >= 300, `Expected >= 300 visible words on /, got ${words.length}`);
  assert.strictEqual((homeHtml.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(homeHtml.includes("What is PrepSpaces?"), "Homepage must include 'What is PrepSpaces?'");
  assert.ok(homeHtml.includes('href="/ai-interview"'), "Homepage must link to /ai-interview");
  assert.ok(homeHtml.includes('href="/concepts"'), "Homepage must link to /concepts");
  assert.ok(homeHtml.includes('href="/guides"'), "Homepage must link to /guides");
  for (const t of manifest.tracks) {
    assert.ok(homeHtml.includes(`href="${t.route}"`), `Homepage missing link to track ${t.route}`);
  }
  const titleMatch = homeHtml.match(/<title>([^<]+)<\/title>/);
  const descMatch = homeHtml.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/);
  assert.ok(titleMatch[1].length <= 60, `Homepage title too long (${titleMatch[1].length})`);
  assert.ok(descMatch[1].length <= 155, `Homepage description too long (${descMatch[1].length})`);
  const schemas = [...homeHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  const faq = schemas.find((s) => s["@type"] === "FAQPage");
  assert.ok(faq && faq.mainEntity.length === 4, "Homepage must emit FAQPage with 4 questions");
});

check("Every HTML file has valid JSON-LD syntax", () => {
  assert.strictEqual(jsonLdErrors.length, 0, JSON.stringify(jsonLdErrors));
  assert.ok(totalJsonLdBlocks > 600, `Expected > 600 JSON-LD scripts, got ${totalJsonLdBlocks}`);
});

check("Zero duplicate <title>, <meta description>, or canonical URLs across dist", () => {
  const dupTitles = [...titleMap.entries()].filter(([, v]) => v.length > 1);
  const dupDescs = [...descMap.entries()].filter(([, v]) => v.length > 1);
  const dupCans = [...canonicalMap.entries()].filter(([, v]) => v.length > 1);
  assert.strictEqual(dupTitles.length, 0, JSON.stringify(dupTitles));
  assert.strictEqual(dupDescs.length, 0, JSON.stringify(dupDescs));
  assert.strictEqual(dupCans.length, 0, JSON.stringify(dupCans));
});

check("Every prerendered page (including /) has exactly 1 semantic <h1>", () => {
  assert.strictEqual(h1Invalid.length, 0, JSON.stringify(h1Invalid));
});

check("/ai-interview contains SoftwareApplication, FAQPage (8 Qs), WebPage, BreadcrumbList", () => {
  const aiHtml = fs.readFileSync(path.join(distDir, "ai-interview.html"), "utf8");
  const schemas = [...aiHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  const types = schemas.map((s) => s["@type"]);
  assert.ok(types.includes("WebPage"));
  assert.ok(types.includes("SoftwareApplication"));
  assert.ok(types.includes("FAQPage"));
  assert.ok(types.includes("BreadcrumbList"));
  assert.ok(!types.includes("Course"), "Must not emit Course schema on /ai-interview");
  const faq = schemas.find((s) => s["@type"] === "FAQPage");
  assert.strictEqual(faq.mainEntity.length, 8);
  assert.ok(!aiHtml.includes("Coming soon to PrepSpaces"));
});

check("/about contains AboutPage and authoritative external citations", () => {
  const aboutHtml = fs.readFileSync(path.join(distDir, "about.html"), "utf8");
  const schemas = [...aboutHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  assert.ok(schemas.some((s) => s["@type"] === "AboutPage"));
  assert.ok(aboutHtml.includes("https://csrc.nist.gov"));
  assert.ok(aboutHtml.includes("https://owasp.org"));
});

check(`/guides hub and all ${manifest.counts.guideCount} guide articles emit CollectionPage / Article + og:type=article`, () => {
  const hubHtml = fs.readFileSync(path.join(distDir, "guides.html"), "utf8");
  const hubSchemas = [...hubHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  const coll = hubSchemas.find((s) => s["@type"] === "CollectionPage");
  assert.ok(coll);
  assert.strictEqual(coll.mainEntity.itemListElement.length, manifest.counts.guideCount);

  for (const item of coll.mainEntity.itemListElement) {
    const slugPath = item.url.replace("https://prepspaces.com/", "") + ".html";
    const artHtml = fs.readFileSync(path.join(distDir, slugPath), "utf8");
    assert.ok(artHtml.includes('<meta property="og:type" content="article" />'), `Missing article og:type in ${slugPath}`);
    const artSchemas = [...artHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
      JSON.parse(m[1])
    );
    assert.ok(artSchemas.some((s) => s["@type"] === "Article"), `Missing Article schema in ${slugPath}`);
    assert.ok(!artSchemas.some((s) => s["@type"] === "Course"), `Unexpected Course schema in ${slugPath}`);
  }
});

check("Utility routes (/login, /register, /dashboard, /interview) are noindex and have zero Course schema", () => {
  for (const u of ["login.html", "register.html", "dashboard.html", "interview.html"]) {
    const h = fs.readFileSync(path.join(distDir, u), "utf8");
    assert.ok(h.includes('content="noindex, follow"'), `${u} should be noindex, follow`);
    assert.ok(!h.includes('"@type":"Course"'), `${u} must not emit Course schema`);
  }
  const intHtml = fs.readFileSync(path.join(distDir, "interview.html"), "utf8");
  assert.ok(!intHtml.includes("Coming soon"), "/interview prerender must not claim Coming soon");
});

check(`Concept Library hub, ${manifest.counts.conceptCategoryCount} category hubs, and ${manifest.counts.conceptCount} concept lessons emit valid crawlable HTML & Article schemas`, () => {
  const hubHtml = fs.readFileSync(path.join(distDir, "concepts.html"), "utf8");
  const hubSchemas = [...hubHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  const coll = hubSchemas.find((s) => s["@type"] === "CollectionPage");
  assert.ok(coll);
  assert.strictEqual(coll.mainEntity.itemListElement.length, manifest.counts.conceptCategoryCount);

  let checkedConcepts = 0;
  for (const catItem of coll.mainEntity.itemListElement) {
    const catFile = catItem.url.replace("https://prepspaces.com/", "") + ".html";
    const catHtml = fs.readFileSync(path.join(distDir, catFile), "utf8");
    const catSchemas = [...catHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
      JSON.parse(m[1])
    );
    const catColl = catSchemas.find((s) => s["@type"] === "CollectionPage");
    assert.ok(catColl, `Missing CollectionPage schema on ${catFile}`);
    assert.ok(catColl.mainEntity.itemListElement.length >= 5, `Expected >= 5 concepts on ${catFile}`);

    for (const cItem of catColl.mainEntity.itemListElement) {
      const cFile = cItem.url.replace("https://prepspaces.com/", "") + ".html";
      const cHtml = fs.readFileSync(path.join(distDir, cFile), "utf8");
      assert.ok(cHtml.includes('<meta property="og:type" content="article" />'), `Missing article og:type on ${cFile}`);
      assert.ok(cHtml.includes("Common Mistakes"), `Missing Common Mistakes section on ${cFile}`);
      assert.ok(cHtml.includes("Interview Questions"), `Missing Interview Questions section on ${cFile}`);
      const cSchemas = [...cHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
        JSON.parse(m[1])
      );
      const art = cSchemas.find((s) => s["@type"] === "Article");
      assert.ok(art, `Missing Article schema on ${cFile}`);
      assert.strictEqual(art.image, "https://prepspaces.com/og-cover.png", `Concept Article missing image on ${cFile}`);
      assert.ok(art.dateModified, `Concept Article missing dateModified on ${cFile}`);
      assert.ok(cSchemas.some((s) => s["@type"] === "BreadcrumbList"), `Missing BreadcrumbList on ${cFile}`);
      assert.ok(!cSchemas.some((s) => s["@type"] === "Course"), `Unexpected Course schema on ${cFile}`);
      checkedConcepts++;
    }
  }
  assert.strictEqual(checkedConcepts, manifest.counts.conceptCount);
});

const sitemapLocs = (() => {
  const sm = fs.readFileSync(path.join(distDir, "sitemap.xml"), "utf8");
  return [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
})();
const sitemapPathSet = new Set(
  sitemapLocs.map((loc) => loc.replace("https://prepspaces.com", "") || "/")
);

check(
  `sitemap.xml exists ONLY in dist/, uses real git lastmod dates, and matches ${manifest.counts.indexablePageCount} indexable HTML files`,
  () => {
    assert.ok(!fs.existsSync(path.join(publicDir, "sitemap.xml")), "Stale public/sitemap.xml must be deleted");
    const sm = fs.readFileSync(path.join(distDir, "sitemap.xml"), "utf8");
    assert.strictEqual(sitemapLocs.length, manifest.counts.indexablePageCount);
    assert.strictEqual(new Set(sitemapLocs).size, sitemapLocs.length);
    const lastmods = [...sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    assert.strictEqual(lastmods.length, sitemapLocs.length);
    assert.ok(new Set(lastmods).size >= 3, "lastmod must reflect real git history, not one uniform build date");
    assert.ok(!sitemapLocs.some((u) => u.includes("/learning/java") || u.includes("/courses/java")));
    assert.ok(!sitemapLocs.some((u) => u.endsWith("/login") || u.endsWith("/dashboard") || u.endsWith("/interview")));

    for (const loc of sitemapLocs) {
      const relPath = loc.replace("https://prepspaces.com", "");
      const targetFile = relPath === "/" ? "index.html" : `${relPath.replace(/^\/+/, "")}.html`;
      assert.ok(fs.existsSync(path.join(distDir, targetFile)), `Missing dist HTML for sitemap URL ${loc} -> ${targetFile}`);
    }
  }
);

check("llms.txt and llms-full.txt are generated cleanly in dist/ with 100% sitemap URLs and zero mojibake", () => {
  assert.ok(!fs.existsSync(path.join(publicDir, "llms.txt")), "Stale public/llms.txt must be deleted");
  assert.ok(!fs.existsSync(path.join(publicDir, "llms-full.txt")), "Stale public/llms-full.txt must be deleted");

  const sitemapSet = new Set(sitemapLocs);
  for (const name of ["llms.txt", "llms-full.txt"]) {
    const content = fs.readFileSync(path.join(distDir, name), "utf8");
    assert.ok(!content.includes("â€”") && !content.includes("â€™"), `UTF-8 mojibake detected in ${name}`);
    assert.ok(!content.includes("/learning/java") && !content.includes("/courses/java"), `Dead /java link in ${name}`);
    const urls = [...new Set([...content.matchAll(/https:\/\/prepspaces\.com(?:\/[^\s)>\]]*)?/g)].map((m) => m[0]))];
    const filteredUrls = urls.filter(
      (u) => !u.endsWith("/llms.txt") && !u.endsWith("/llms-full.txt") && !u.endsWith("/sitemap.xml")
    );
    assert.ok(filteredUrls.length > 20, `Expected > 20 URLs in ${name}`);
    for (const u of filteredUrls) {
      const normalizedUrl = u === "https://prepspaces.com" ? "https://prepspaces.com/" : u;
      assert.ok(sitemapSet.has(normalizedUrl), `${name} contains non-sitemap URL: ${u}`);
      const relPath = normalizedUrl.replace("https://prepspaces.com", "") || "/";
      const distFile = relPath === "/" ? "index.html" : `${relPath.replace(/^\/+/, "")}.html`;
      assert.ok(fs.existsSync(path.join(distDir, distFile)), `${name} URL missing in dist/: ${u}`);
    }
  }

  const llmsFull = fs.readFileSync(path.join(distDir, "llms-full.txt"), "utf8");
  for (const required of [
    "https://prepspaces.com/concepts/java/jvm",
    "https://prepspaces.com/courses/backend-engineering",
    "https://prepspaces.com/courses/frontend-engineering",
    "https://prepspaces.com/learning/data-science",
  ]) {
    assert.ok(llmsFull.includes(required), `llms-full.txt missing ${required}`);
  }
});

check("_redirects removes soft-404 catch-all, emits 301s for aliases, and stays within Cloudflare rule limits", () => {
  const redir = fs.readFileSync(path.join(distDir, "_redirects"), "utf8");
  assert.ok(!/^\s*\/\*\s+/m.test(redir), "Catch-all /* rule must NOT exist in _redirects");
  const lines = redir
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  const staticCount = lines.filter((l) => !l.includes("*") && !l.includes(":splat")).length;
  const dynamicCount = lines.length - staticCount;
  assert.ok(staticCount <= 2000, `Static rules (${staticCount}) exceed Cloudflare 2000 limit`);
  assert.ok(dynamicCount <= 100, `Dynamic rules (${dynamicCount}) exceed Cloudflare 100 limit`);

  const hasSplatLearnRule = lines.includes("/learn/* /learning/:splat 301");
  for (const [alias, target] of manifest.seoAliasMap.entries()) {
    const coveredBySplat =
      hasSplatLearnRule &&
      alias.startsWith("/learn/") &&
      target === `/learning/${alias.slice("/learn/".length)}`;
    assert.ok(
      coveredBySplat || redir.includes(`${alias} ${target} 301`),
      `Missing 301 redirect in _redirects for ${alias} -> ${target}`
    );
  }
  for (const prefix of ["/dashboard/*", "/interview/*", "/login/*", "/register/*"]) {
    assert.ok(redir.includes(prefix), `Missing explicit SPA fallback ${prefix} in _redirects`);
  }
});

check("dist/_headers sets asset cache, text/plain utf-8, Permissions-Policy, security headers & CSP", () => {
  const headers = fs.readFileSync(path.join(distDir, "_headers"), "utf8");
  assert.ok(headers.includes("Cache-Control: public, max-age=31536000, immutable"));
  assert.ok(headers.includes("/llms.txt"));
  assert.ok(headers.includes("/llms-full.txt"));
  assert.ok(headers.includes("Content-Type: text/plain; charset=utf-8"));
  assert.ok(
    headers.includes("Permissions-Policy: camera=(self), microphone=(self), display-capture=(self), geolocation=()") ||
      headers.includes("Permissions-Policy: camera=(self), microphone=(self), geolocation=()")
  );
  assert.ok(
    headers.includes("Content-Security-Policy:") ||
      headers.includes("Content-Security-Policy-Report-Only:")
  );
});

check("Zero internal href/to links in src/ or dist/ point to aliases or missing routes", () => {
  const utilityAllow = new Set(["/dashboard", "/interview", "/interview/results", "/login", "/register"]);
  const badDistLinks = [];

  for (const file of allHtmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, "/");
    const html = fs.readFileSync(file, "utf8");
    const rootIdx = html.indexOf('<div id="root">');
    const bodyHtml = rootIdx !== -1 ? html.slice(rootIdx) : html;
    for (const m of bodyHtml.matchAll(/\bhref="(\/[^"]*)"/g)) {
      const target = (m[1] || "").split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
      if (target.startsWith("/assets/") || /\.(png|ico|svg|xml|txt|css|js)$/i.test(target)) continue;
      if (!sitemapPathSet.has(target) && !utilityAllow.has(target)) {
        badDistLinks.push({ rel, target });
      }
    }
  }
  assert.strictEqual(badDistLinks.length, 0, `Bad links in dist/: ${JSON.stringify(badDistLinks.slice(0, 10))}`);

  const badSrcLinks = [];
  for (const file of walkSrc(path.join(projectRoot, "src"))) {
    const rel = path.relative(projectRoot, file).replace(/\\/g, "/");
    if (
      rel === "src/data/routeMeta.js" ||
      rel === "src/App.jsx" ||
      rel === "src/services/analyticsService.js" ||
      rel === "src/data/generatedManifest.js"
    ) {
      continue;
    }
    const text = fs.readFileSync(file, "utf8");
    const patterns = [
      /<(?:Link|TrackedLink)\b[^>]*?\bto=["'](\/[^"']*)["']/gs,
      /<a\b[^>]*?\bhref=["'](\/[^"']*)["']/gs,
      /\bnavigate\(\s*["'](\/[^"']*)["']/g,
      /\b(?:route|overviewPath|secondaryTo|to):\s*["'](\/[^"']*)["']/g,
    ];
    for (const rx of patterns) {
      for (const m of text.matchAll(rx)) {
        const target = (m[1] || "").split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
        if (target.startsWith("/api/") || target.startsWith("/assets/")) continue;
        if (!sitemapPathSet.has(target) && !utilityAllow.has(target)) {
          badSrcLinks.push({ rel, target });
        }
      }
    }
  }
  assert.strictEqual(badSrcLinks.length, 0, `Bad links in src/: ${JSON.stringify(badSrcLinks.slice(0, 10))}`);
});

check("robots.txt and BingSiteAuth.xml are valid in dist/", () => {
  const robots = fs.readFileSync(path.join(distDir, "robots.txt"), "utf8");
  assert.ok(robots.includes("Sitemap: https://prepspaces.com/sitemap.xml"));
  assert.ok(robots.includes("User-agent: GPTBot"));
  assert.ok(robots.includes("User-agent: PerplexityBot"));
  assert.ok(fs.existsSync(path.join(distDir, "BingSiteAuth.xml")));
});

check("Phase 2 SXO: entry pages, track pages, concepts, guides & modules expose mock CTAs and Sample report", () => {
  const entryPages = [
    "index.html",
    "ai-interview.html",
    "learning.html",
    "learning/system-design.html",
    "courses/data-engineering.html",
  ];
  for (const rel of entryPages) {
    const html = fs.readFileSync(path.join(distDir, rel), "utf8");
    assert.ok(
      html.includes("Start Mock Interview") || html.includes("Start an Interview"),
      `Missing hero mock CTA on ${rel}`
    );
    assert.ok(
      html.includes("Browse courses") || html.includes("Explore Courses") || html.includes("Free Courses"),
      `Missing secondary browse courses CTA on ${rel}`
    );
  }

  for (const rel of ["index.html", "ai-interview.html"]) {
    const html = fs.readFileSync(path.join(distDir, rel), "utf8");
    assert.ok(html.includes("Sample report"), `Missing Sample report preview on ${rel}`);
    assert.ok(html.includes("Answer Question 1 before signing in"), `Missing Question 1 instruction copy on ${rel}`);
  }

  const conceptHtml = fs.readFileSync(
    path.join(distDir, "concepts/system-design/cache-aside-vs-write-through.html"),
    "utf8"
  );
  assert.ok(conceptHtml.includes("Start Practice"), "Missing PracticeCTA under Direct Definition");
  assert.ok(conceptHtml.includes("Practice this question out loud with AI"), "Missing inline question PracticeCTA");

  const guideHtml = fs.readFileSync(
    path.join(distDir, "guides/ai-interview-preparation-guide.html"),
    "utf8"
  );
  assert.ok(guideHtml.includes("Start Practice"), "Missing PracticeCTA next to Key Takeaways on guide");

  const moduleHtml = fs.readFileSync(path.join(distDir, "learning/cloud/compute.html"), "utf8");
  assert.ok(moduleHtml.includes("Take a mock interview on this module"), "Missing module-end mock CTA");
  assert.ok(moduleHtml.includes("Practice this question out loud with AI"), "Missing inline module question PracticeCTA");
});

check("Phase 2 SXO: AdSense omitted from utility routes, /interview open for guest Q1 trial, zero auto-mic on mount", () => {
  const rootHtml = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
  assert.ok(!rootHtml.includes("pagead2.googlesyndication.com"), "Static index.html must not eagerly block head with AdSense");

  for (const u of ["login.html", "register.html", "dashboard.html", "interview.html"]) {
    const html = fs.readFileSync(path.join(distDir, u), "utf8");
    assert.ok(!html.includes("pagead2.googlesyndication.com"), `AdSense script must not be statically present on ${u}`);
  }

  const adService = fs.readFileSync(path.join(projectRoot, "src/services/adSenseService.js"), "utf8");
  for (const blocked of ["/login", "/register", "/dashboard", "/interview"]) {
    assert.ok(adService.includes(`"${blocked}"`), `adSenseService must explicitly exclude ${blocked}`);
  }

  const appJsx = fs.readFileSync(path.join(projectRoot, "src/App.jsx"), "utf8");
  assert.ok(!/<Route\s+path="\/interview"[^>]*element=\{\s*<ProtectedRoute>/.test(appJsx), "/interview must allow unauthenticated guest Q1 access");
  assert.ok(/<Route\s+path="\/interview"\s+element=\{\s*<InterviewRoom\s*\/>\s*\}/.test(appJsx), "/interview renders InterviewRoom without ProtectedRoute wrapper");

  const roomJsx = fs.readFileSync(path.join(projectRoot, "src/Pages/InterviewRoom.jsx"), "utf8");
  assert.ok(roomJsx.includes('useState("preflight")'), "InterviewRoom must start on Course Selection (preflight) tab, never interview tab");
  assert.ok(
    roomJsx.includes("Use text instead") ||
      (roomJsx.includes("Text mode") && roomJsx.includes("No mic or camera")),
    "InterviewRoom must support zero-permission Text-Only mode"
  );
  assert.ok(
    roomJsx.includes("Before We Ask for Microphone Access") ||
      (roomJsx.includes("Camera &amp; microphone check") && roomJsx.includes("checks both devices before starting")),
    "InterviewRoom must show pre-permission explanation"
  );
  assert.ok(
    roomJsx.includes("Sign in with Google to save the full report and continue.") ||
      roomJsx.includes("Sign in to save the full report and continue"),
    "InterviewRoom must render guest Q1 gate"
  );
  assert.ok(roomJsx.includes("Keep going"), "InterviewRoom must allow extending past 3-question sprint");
  assert.ok(!/useEffect\(\(\)\s*=>\s*\{\s*startCamera\(\);/s.test(roomJsx), "InterviewRoom must NOT auto-request camera/mic on mount");

  const seoContent = fs.readFileSync(path.join(projectRoot, "src/data/seoContent.js"), "utf8");
  assert.ok(!seoContent.includes("7-question voice interview"), "seoContent.js should reflect 3-question default sprint + guest Q1 access");
  assert.ok(!seoContent.includes("camera and microphone check"), "seoContent.js should not claim mandatory camera check");
  assert.ok(roomJsx.includes("DEFAULT_SESSION_DURATION_SECONDS = 180"), "InterviewRoom default sprint timer must be 180 seconds (3 min)");
  assert.ok(!roomJsx.includes("~5 min"), "InterviewRoom must not show 5 min sprint copy");
  assert.ok(!seoContent.includes("~5 min") && !seoContent.includes("~5 minute"), "seoContent.js must not show 5 min interview sprint copy");
});

check("Phase 4.1: All titles <=60 chars, descriptions <=155 chars, zero keywords meta, 1200x630 og-cover.png, non-duplicated alt", () => {
  const ogPublic = path.join(publicDir, "og-cover.png");
  const ogDist = path.join(distDir, "og-cover.png");
  assert.ok(fs.existsSync(ogPublic), "Missing public/og-cover.png");
  assert.ok(fs.existsSync(ogDist), "Missing dist/og-cover.png");
  const pngBuf = fs.readFileSync(ogPublic);
  assert.strictEqual(pngBuf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Invalid PNG header on og-cover.png");
  assert.strictEqual(pngBuf.readUInt32BE(16), 1200, "og-cover.png must be 1200px wide");
  assert.strictEqual(pngBuf.readUInt32BE(20), 630, "og-cover.png must be 630px high");

  const decodeEntities = (s) =>
    s
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");

  const overTitle = [];
  const overDesc = [];
  const withKeywords = [];
  const dupSuffixAlt = [];
  const wrongOgImg = [];

  for (const file of routeHtmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, "/");
    const html = fs.readFileSync(file, "utf8");
    const t = decodeEntities(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "");
    const d = decodeEntities(html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/)?.[1] || "");
    if (t.length > 60) overTitle.push({ rel, len: t.length, t });
    if (d.length > 155) overDesc.push({ rel, len: d.length, d });
    if (/<meta\s+name="keywords"/i.test(html)) withKeywords.push(rel);
    const ogAlt = html.match(/<meta\s+property="og:image:alt"\s+content="([^"]*)"\s*\/>/)?.[1] || "";
    const twAlt = html.match(/<meta\s+name="twitter:image:alt"\s+content="([^"]*)"\s*\/>/)?.[1] || "";
    if (/(—|\|)\s*PrepSpaces\s*(—|\|)\s*PrepSpaces/i.test(ogAlt) || /(—|\|)\s*PrepSpaces\s*(—|\|)\s*PrepSpaces/i.test(twAlt)) {
      dupSuffixAlt.push(rel);
    }
    const ogImg = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"\s*\/>/)?.[1] || "";
    const twImg = html.match(/<meta\s+name="twitter:image"\s+content="([^"]*)"\s*\/>/)?.[1] || "";
    if (ogImg !== "https://prepspaces.com/og-cover.png" || twImg !== "https://prepspaces.com/og-cover.png") {
      wrongOgImg.push({ rel, ogImg, twImg });
    }
  }

  assert.strictEqual(overTitle.length, 0, `Titles > 60 chars: ${JSON.stringify(overTitle.slice(0, 10))}`);
  assert.strictEqual(overDesc.length, 0, `Descriptions > 155 chars: ${JSON.stringify(overDesc.slice(0, 10))}`);
  assert.strictEqual(withKeywords.length, 0, `<meta name="keywords"> present in: ${withKeywords.slice(0, 10)}`);
  assert.strictEqual(dupSuffixAlt.length, 0, `Duplicate PrepSpaces alt suffix in: ${dupSuffixAlt.slice(0, 10)}`);
  assert.strictEqual(wrongOgImg.length, 0, `Non og-cover.png image in: ${JSON.stringify(wrongOgImg.slice(0, 5))}`);
});

check("Phase 4.2: Track hubs emit Course+Offer, module subpages emit TechArticle isPartOf, canonical breadcrumbs, valid FAQPage & sameAs", () => {
  const trackHubRoutes = new Set(manifest.tracks.map((t) => t.route));

  for (const t of manifest.tracks) {
    const hubFile = `${t.route.replace(/^\/+/, "")}.html`;
    const html = fs.readFileSync(path.join(distDir, hubFile), "utf8");
    const schemas = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
      JSON.parse(m[1])
    );
    const course = schemas.find((s) => s["@type"] === "Course");
    assert.ok(course, `Track hub ${t.route} missing Course schema`);
    assert.strictEqual(course.offers?.price, "0", `Track hub ${t.route} Course missing free price Offer`);
    assert.strictEqual(course.offers?.priceCurrency, "USD", `Track hub ${t.route} Course missing USD currency`);
    assert.strictEqual(course.offers?.category, "Free", `Track hub ${t.route} Course missing Free category`);
    assert.strictEqual(course.provider?.name, "PrepSpaces", `Track hub ${t.route} missing provider`);
  }

  let checkedModuleSchemas = 0;
  for (const t of manifest.tracks) {
    for (const mod of t.modules) {
      if (trackHubRoutes.has(mod.path)) continue;
      const modFile = `${mod.path.replace(/^\/+/, "")}.html`;
      const html = fs.readFileSync(path.join(distDir, modFile), "utf8");
      const schemas = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
        JSON.parse(m[1])
      );
      assert.ok(!schemas.some((s) => s["@type"] === "Course"), `Module page ${mod.path} must NOT repeat Course schema`);
      const tech = schemas.find((s) => s["@type"] === "TechArticle");
      assert.ok(tech, `Module page ${mod.path} missing TechArticle schema`);
      assert.strictEqual(tech.isPartOf?.["@type"], "Course", `Module ${mod.path} TechArticle missing isPartOf Course`);
      assert.strictEqual(tech.isPartOf?.url, `https://prepspaces.com${t.route}`, `Module ${mod.path} isPartOf must point to track hub ${t.route}`);
      assert.ok(tech.author && tech.datePublished && tech.dateModified && tech.image, `Module ${mod.path} TechArticle incomplete`);
      checkedModuleSchemas++;
    }
  }
  assert.ok(checkedModuleSchemas > 200, `Expected >200 module subpage TechArticles, got ${checkedModuleSchemas}`);

  // Data Analytics must not emit mismatched FAQPage unless matching Q&As are visible on the page
  const daHtml = fs.readFileSync(path.join(distDir, "learning/data-analytics.html"), "utf8");
  const daSchemas = [...daHtml.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  assert.ok(!daSchemas.some((s) => s["@type"] === "FAQPage"), "Data Analytics must not emit mismatched FAQPage JSON-LD");

  // Validate ALL BreadcrumbList item URLs are canonical indexable URLs and sameAs is strictly official Instagram
  for (const file of routeHtmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, "/");
    const html = fs.readFileSync(file, "utf8");
    const schemas = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) =>
      JSON.parse(m[1])
    );
    for (const s of schemas) {
      if (s["@type"] === "BreadcrumbList") {
        for (const item of s.itemListElement || []) {
          const p = item.item.replace("https://prepspaces.com", "") || "/";
          assert.ok(sitemapPathSet.has(p), `Non-canonical breadcrumb item ${item.item} in ${rel}`);
        }
      }
      if (Array.isArray(s.sameAs)) {
        assert.deepStrictEqual(s.sameAs, ["https://www.instagram.com/prepspaces/"], `Unexpected sameAs in ${rel}`);
      }
      if (s["@type"] === "Article") {
        assert.strictEqual(s.image, "https://prepspaces.com/og-cover.png", `Article schema missing image in ${rel}`);
        assert.ok(s.dateModified, `Article schema missing dateModified in ${rel}`);
      }
    }
  }
});

check("Phase 4.3 & 4.4: All 285 modules have real bundled HTML, dedicated legal/utility templates, and manifest-driven counts", () => {
  const genericModules = [];
  for (const t of manifest.tracks) {
    for (const mod of t.modules) {
      const modFile = `${mod.path.replace(/^\/+/, "")}.html`;
      const html = fs.readFileSync(path.join(distDir, modFile), "utf8");
      if (
        html.includes("Theoretical Foundations: University-informed") ||
        html.includes("Core Engineering Competencies") ||
        html.includes("Direct Definition:")
      ) {
        genericModules.push(mod.path);
      }
      const words = extractVisibleWords(html);
      assert.ok(words.length >= 120, `Module ${mod.path} appears thin (${words.length} visible words)`);
    }
  }
  assert.strictEqual(genericModules.length, 0, `Generic boilerplate detected in: ${genericModules.slice(0, 10)}`);

  for (const legalFile of ["privacy-policy.html", "terms-of-service.html"]) {
    const html = fs.readFileSync(path.join(distDir, legalFile), "utf8");
    assert.ok(!html.includes("Engineering Curriculum"), `${legalFile} must not include Engineering Curriculum badge`);
    assert.ok(!html.includes("Interactive Module"), `${legalFile} must not include Interactive Module badge`);
    assert.ok(extractVisibleWords(html).length >= 300, `${legalFile} missing real legal copy`);
  }

  for (const utilFile of ["login.html", "register.html", "dashboard.html", "interview.html"]) {
    const html = fs.readFileSync(path.join(distDir, utilFile), "utf8");
    assert.ok(!html.includes("Engineering Curriculum"), `${utilFile} must not include Engineering Curriculum badge`);
    assert.ok(!html.includes("Interactive Module"), `${utilFile} must not include Interactive Module badge`);
  }

  // Verify no outdated hardcoded navigation labels or contradictory course counts remain
  for (const rel of ["ai-interview.html", "concepts.html", "guides.html"]) {
    const html = fs.readFileSync(path.join(distDir, rel), "utf8");
    assert.ok(!/>10 Courses</.test(html), `${rel} still contains hardcoded 10 Courses nav link`);
  }
  const guidesHtml = fs.readFileSync(path.join(distDir, "guides/technical-interview-preparation-roadmap.html"), "utf8");
  assert.ok(!guidesHtml.includes("Browse All 10 Masterclasses"), "Guide still says 10 Masterclasses");
});

check("Phase 5.1: All FAQ and Q&A accordion answers stay in React DOM (AccordionPanel) & prerendered HTML", () => {
  const aiPageSrc = fs.readFileSync(path.join(projectRoot, "src/Pages/AIInterviewLanding.jsx"), "utf8");
  const conceptPageSrc = fs.readFileSync(path.join(projectRoot, "src/Pages/ConceptDetail.jsx"), "utf8");
  const accordionPanelSrc = fs.readFileSync(path.join(projectRoot, "src/Componets/AccordionPanel.jsx"), "utf8");

  assert.ok(accordionPanelSrc.includes('isOpen ? undefined : "until-found"'), "AccordionPanel must use hidden=\"until-found\"");
  assert.ok(accordionPanelSrc.includes("beforematch"), "AccordionPanel must listen for beforematch");
  assert.ok(
    aiPageSrc.includes("<AccordionPanel") || aiPageSrc.includes("<Disclosure"),
    "AIInterviewLanding must render FAQ answers in DOM via AccordionPanel or native <details> Disclosure"
  );
  assert.ok(!/\{isOpen\s*&&\s*\(\s*<p/.test(aiPageSrc), "AIInterviewLanding must not unmount closed FAQ answers");
  assert.ok(conceptPageSrc.includes("<AccordionPanel"), "ConceptDetail must render Q&A answers via AccordionPanel");
  assert.ok(!/\{isOpen\s*&&\s*\(\s*<p/.test(conceptPageSrc), "ConceptDetail must not unmount closed Q&A answers");

  // Verify no module Q&A accordions unmount answers cleanly (skip navigation chrome like SiteHeader dropdown menus)
  const unmountedQaFiles = [];
  for (const file of walkSrc(path.join(projectRoot, "src/Componets"))) {
    if (path.basename(file) === "SiteHeader.jsx") continue;
    const src = fs.readFileSync(file, "utf8");
    if (
      /\{(?:isOpen|isExpanded|expandedQA\[[^\]]+\]|expandedQa\[[^\]]+\]|openMasteryIndex\s*===|expandedInterviewQuestion\s*===|expandedInterviewId\s*===|openInterviewId\s*===)\s*&&\s*\(/.test(
        src
      )
    ) {
      unmountedQaFiles.push(path.relative(projectRoot, file));
    }
  }
  assert.strictEqual(unmountedQaFiles.length, 0, `Conditional Q&A unmounting remains in: ${unmountedQaFiles.join(", ")}`);

  // Verify prerendered HTML contains ALL AI FAQ answers and module Q&A answers directly
  const aiHtml = fs.readFileSync(path.join(distDir, "ai-interview.html"), "utf8");
  assert.ok(aiHtml.includes("Question 1 free"), "Prerendered /ai-interview missing FAQ text");
  assert.ok(aiHtml.includes("All 10 flagship engineering interview tracks"), "Prerendered /ai-interview missing last FAQ answer");

  const modAiSystemsHtml = fs.readFileSync(path.join(distDir, "learning/system-design/ai-systems.html"), "utf8");
  assert.ok(modAiSystemsHtml.includes("KV-cache"), "Prerendered AI Systems module missing Q&A content");
  assert.ok(modAiSystemsHtml.length > 8000, "Prerendered AI Systems module should contain extracted Q&A answers");
});

check("Phase 5.2 – 5.6: Answer-first, accessible tables, freshness/reviewer + TODO, 2-way clusters, AEO guides & 15 Concept Hubs", () => {
  assert.strictEqual(manifest.counts.conceptCategoryCount, 15, `Expected 15 concept hubs, got ${manifest.counts.conceptCategoryCount}`);
  assert.strictEqual(manifest.counts.conceptCount, 82, `Expected 82 concepts, got ${manifest.counts.conceptCount}`);
  assert.strictEqual(manifest.counts.guideCount, 8, `Expected 8 guides, got ${manifest.counts.guideCount}`);

  // 1. New AEO guide pages & /about entity page
  for (const rel of [
    "about.html",
    "ai-interview.html",
    "guides/ai-mock-interview-scoring-rubric.html",
    "guides/prepspaces-vs-traditional-mock-interviews.html",
  ]) {
    const html = fs.readFileSync(path.join(distDir, rel), "utf8");
    assert.ok(html.includes("Last updated:"), `Missing Last updated on ${rel}`);
    assert.ok(html.includes("Reviewed by PrepSpaces Engineering Team"), `Missing reviewer attribution on ${rel}`);
    assert.ok(html.includes("<table") && html.includes('tabindex="0"') && html.includes('scope="col"'), `Missing accessible table on ${rel}`);
    assert.ok(html.includes("<ol"), `Missing ordered <ol> steps on ${rel}`);
    assert.ok(!html.includes("AggregateRating"), `No fake AggregateRating allowed on ${rel}`);
  }

  const aboutHtml = fs.readFileSync(path.join(distDir, "about.html"), "utf8");
  assert.ok(aboutHtml.includes("What Is PrepSpaces?"), "/about missing What Is PrepSpaces entity section");

  const rubricHtml = fs.readFileSync(path.join(distDir, "guides/ai-mock-interview-scoring-rubric.html"), "utf8");
  for (const crit of ["Technical Accuracy", "Problem-Solving", "Completeness &amp; Depth", "Practical Application", "Communication Clarity"]) {
    assert.ok(rubricHtml.includes(crit), `Scoring rubric guide missing criterion ${crit}`);
  }

  // 2. Data Science & Data Analytics Concept Hubs & Lessons in dist/, sitemap.xml, llms.txt
  const sitemapXml = fs.readFileSync(path.join(distDir, "sitemap.xml"), "utf8");
  const llmsTxt = fs.readFileSync(path.join(distDir, "llms.txt"), "utf8");
  for (const pathUrl of [
    "/concepts/data-science",
    "/concepts/data-science/ab-testing-statistical-power",
    "/concepts/data-analytics",
    "/concepts/data-analytics/sql-window-functions",
    "/guides/ai-mock-interview-scoring-rubric",
    "/guides/prepspaces-vs-traditional-mock-interviews",
  ]) {
    assert.ok(sitemapXml.includes(`https://prepspaces.com${pathUrl}`), `Missing ${pathUrl} in sitemap.xml`);
    const file = path.join(distDir, `${pathUrl.slice(1)}.html`);
    assert.ok(fs.existsSync(file), `Missing prerendered HTML for ${pathUrl}`);
  }
  assert.ok(llmsTxt.includes("/concepts/data-science"), "Missing Data Science hub in llms.txt");
  assert.ok(llmsTxt.includes("/concepts/data-analytics"), "Missing Data Analytics hub in llms.txt");

  // 3. Two-way clusters & TODO editorial marker
  const dsConceptHtml = fs.readFileSync(
    path.join(distDir, "concepts/data-science/ab-testing-statistical-power.html"),
    "utf8"
  );
  assert.ok(dsConceptHtml.includes("/learning/data-science/experimental-design-ab-testing"), "Concept missing link to module");
  assert.ok(dsConceptHtml.includes("/guides/ai-mock-interview-scoring-rubric"), "Concept missing link to guide");
  assert.ok(dsConceptHtml.includes("Reviewed by PrepSpaces Engineering Team"), "Concept missing reviewer attribution");

  const contentShellSrc = fs.readFileSync(path.join(projectRoot, "src/Componets/ContentExperienceShell.jsx"), "utf8");
  assert.ok(contentShellSrc.includes('"data-analytics": "data-analytics"'), "ContentExperienceShell missing data-analytics cluster mapping");
  assert.ok(contentShellSrc.includes('"data-science": "data-science"'), "ContentExperienceShell missing data-science cluster mapping");

  const seoContentSrc = fs.readFileSync(path.join(projectRoot, "src/data/seoContent.js"), "utf8");
  assert.ok(seoContentSrc.includes("TODO(editorial)"), "Missing Rule 4 editorial TODO marker for founder/reviewer bio");
});

check("Phase 6: All 141 AI Interview category, role, company & module SEO pages + pilot depth + redirect alias", () => {
  assert.strictEqual(INTERVIEW_CATEGORY_ROUTES.length, 113, "Expected 113 category, role & company landing pages");
  assert.strictEqual(INTERVIEW_CURATED_MODULE_ROUTES.length, 28, "Expected 28 curated deep module pages");
  assert.strictEqual(ALL_INTERVIEW_SEO_ROUTES.length, 141, "Expected 141 total AI interview SEO routes");

  const aiHubHtml = fs.readFileSync(path.join(distDir, "ai-interview.html"), "utf8");
  const sitemapXml = fs.readFileSync(path.join(distDir, "sitemap.xml"), "utf8");
  const llmsTxt = fs.readFileSync(path.join(distDir, "llms.txt"), "utf8");
  const llmsFullTxt = fs.readFileSync(path.join(distDir, "llms-full.txt"), "utf8");
  const redirectsTxt = fs.readFileSync(path.join(distDir, "_redirects"), "utf8");

  assert.ok(
    redirectsTxt.includes("/ai-interview/database/sql-dmbs /ai-interview/database/sql-dbms 301"),
    "Missing 301 redirect rule for /ai-interview/database/sql-dmbs"
  );
  assert.ok(
    fs.existsSync(path.join(distDir, "ai-interview/database/sql-dbms.html")),
    "Missing canonical /ai-interview/database/sql-dbms.html"
  );

  for (const entry of ALL_INTERVIEW_SEO_ROUTES) {
    const htmlPath = path.join(distDir, `${entry.path.slice(1)}.html`);
    assert.ok(fs.existsSync(htmlPath), `Missing prerendered HTML for ${entry.path}`);
    assert.ok(sitemapXml.includes(`<loc>https://prepspaces.com${entry.path}</loc>`), `Missing ${entry.path} in sitemap.xml`);
    assert.ok(aiHubHtml.includes(`href="${entry.path}"`), `/ai-interview hub missing internal link to ${entry.path}`);
    assert.ok(llmsFullTxt.includes(`https://prepspaces.com${entry.path}`), `llms-full.txt missing ${entry.path}`);

    const html = fs.readFileSync(htmlPath, "utf8");
    assert.ok(html.includes("Quick Interview Answer"), `${entry.path} missing extractable Quick Interview Answer`);
    assert.ok(html.includes('aria-label="Breadcrumb"'), `${entry.path} missing accessible Breadcrumb nav`);
    assert.ok(!html.includes('"@type":"Course"'), `${entry.path} must not emit Course JSON-LD`);
    assert.ok(!html.includes('"@type":"AggregateRating"'), `${entry.path} must not emit AggregateRating`);
    if (entry.group === "companies") {
      assert.ok(
        html.includes("Independent Simulation Notice") && html.includes("not affiliated"),
        `Company page ${entry.path} missing non-affiliation simulation notice`
      );
    }
  }

  for (const catEntry of INTERVIEW_CATEGORY_ROUTES) {
    assert.ok(llmsTxt.includes(`https://prepspaces.com${catEntry.path}`), `llms.txt missing ${catEntry.path}`);
  }
});

await checkAsync("Phase 6 API: Backend GET /seo/manifest and GET /seo/page return 200 & valid payloads", async () => {
  const mRes = await interviewRouter.request("http://localhost/seo/manifest");
  assert.strictEqual(mRes.status, 200);
  const mJson = await mRes.json();
  assert.strictEqual(mJson.totalSeoPages, 141);

  const pRes = await interviewRouter.request("http://localhost/seo/page?path=/ai-interview/companies/google");
  assert.strictEqual(pRes.status, 200);
  const pJson = await pRes.json();
  assert.strictEqual(pJson.page.companyId, "google");
  assert.ok(pJson.page.questions.length >= 6);

  const aRes = await interviewRouter.request("http://localhost/seo/page?path=/ai-interview/database/sql-dmbs");
  assert.strictEqual(aRes.status, 200);
  const aJson = await aRes.json();
  assert.strictEqual(aJson.isRedirectAlias, true);
  assert.strictEqual(aJson.redirectTo, "/ai-interview/database/sql-dbms");

  for (const pilotPath of [
    "/ai-interview/software-engineer",
    "/ai-interview/backend-developer",
    "/ai-interview/companies/tcs",
    "/ai-interview/companies/infosys",
  ]) {
    const pilotRes = await interviewRouter.request(`http://localhost/seo/page?path=${encodeURIComponent(pilotPath)}`);
    assert.strictEqual(pilotRes.status, 200, `Pilot route ${pilotPath} must resolve via API`);
    const pilotJson = await pilotRes.json();
    assert.ok(
      (pilotJson.page?.questions || []).length >= 20,
      `Pilot route ${pilotPath} must contain >= 20 questions, got ${(pilotJson.page?.questions || []).length}`
    );
  }
});

console.log(`\n==============================================`);
console.log(`TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`==============================================`);
if (failed > 0) process.exit(1);
