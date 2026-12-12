# Technical SEO Findings & Verification Report

**Property:** https://prepspaces.com  
**Date:** December 12, 2026  

---

## 1. Verified Findings (`[Verified Finding]`)

### A. Crawling, Indexing & Sitemaps
- **Production URLs Revalidated:**
  - `https://prepspaces.com/sitemap.xml` -> `HTTP 200` (`543` `<loc>` URLs prior to this update -> **`545` indexable URLs / `549` prerendered HTML files** post-implementation including `/ai-interview/software-engineer` and `/ai-interview/backend-developer`).
  - `https://prepspaces.com/robots.txt` -> `HTTP 200`, explicitly permits `/` and blocks `/api/` and `/dashboard` for `Googlebot`, `Google-Extended`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Claude-Web`, `Applebot`, `Applebot-Extended`, `*`. Note: `/interview`, `/login`, `/register` return `200` with `<meta name="robots" content="noindex, follow" />` cleanly excluded from `sitemap.xml`.
  - Live redirect checks verified **single-hop** normalization: `https://prepspaces.com/ai-interview/companies/google/` -> `308 Permanent Redirect` to `/ai-interview/companies/google`; `https://prepspaces.com/ai-interview/database/sql-dmbs` -> `301 Moved Permanently` -> `/ai-interview/database/sql-dbms`.
  - `_redirects` rule count after build: **`1,245` static, `5` dynamic** (within Cloudflare Pages' 2,000 static / 100 splat limit).
  - Real `lastmod` timestamps derived via git commit history in `scripts/lib/routeManifest.mjs` rather than faking build timestamps on unmodified pages.

### B. Heading Hierarchy & Semantic HTML Fixes Implemented
- Fixed skipped heading levels in `src/Pages/Landingpage.jsx` (`H2 -> H4` on Flagship Track cards -> `H3`; standalone `H3 -> H4` in Explore card -> `H2 -> H3`; standalone `H3 Ready to start learning?` -> `H2`; footer `H4` labels -> `H2` keeping identical Tailwind visual styling).
- Fixed hardcoded `"111 Interview Tracks"` & `"111 Categories"` strings in `src/Componets/AIInterviewSeoView.jsx` and `src/Pages/AIInterviewLanding.jsx` to derive dynamically from `INTERVIEW_CATEGORY_ROUTES.length`.

### C. JavaScript Delivery & Performance Optimization
- **Verified Root Bottleneck Fixed:** `src/utils/iconMap.js` previously executed `import * as LucideIcons from "lucide-react"`, causing Vite to bundle the entire Lucide icon library into `dist/assets/vendor-icons-CBuhSj4b.js` (**`662.47 KB` raw / `167.31 KB` gzip**) and `<link rel="modulepreload">` it on every page.
  - **Fix Implemented:** Replaced wildcard import with explicit named imports for all **57** icons used across `backend/content/*.json`, `Cloud*.jsx`, `Dashboard.jsx`, and `Learning.jsx`.
  - **Measured Bundle Outcome:** `vendor-icons` shrank from **`662.47 KB` -> `58.25 KB` (`-91.2%` / `-604.22 KB` raw JS)**.
- **Lab vs Field Data Distinction (`[Missing Data]`):** Bundle reductions above are **build/lab measurements** (`dist/assets/`). Real-user Chrome UX Report (CrUX) field metrics (**LCP <= 2.5s, INP <= 200ms, CLS <= 0.1**) and Lighthouse mobile traces must still be verified after deploying this build to production.
- **Remaining Performance Observation (Not Modified Yet):** `conceptsIndex` (`397.69 KB` / `132.59 KB` gzip) still appears in initial `dist/index.html` modulepreloads due to Vite bundling shared dynamic chunks across `ModuleNav` / `GuidesHub` / `SeoManager`, and production HTML serves `Cf-Cache-Status: DYNAMIC`. Recommend splitting concept index summaries from full lesson bodies in a future optimization pass and testing Cloudflare Page Cache rules for anonymous HTML.

### D. Remaining Blockers & Founder Action Items
1. Re-run Google Search Console URL Inspection + Lighthouse/PageSpeed Insights on `https://prepspaces.com/`, `/ai-interview`, and `/ai-interview/software-engineer` **after deploying** the updated `dist/` bundle.
2. Verify `Indexed` vs `Excluded` counts across all **545** submitted sitemap URLs in GSC & Bing Webmaster Tools.
