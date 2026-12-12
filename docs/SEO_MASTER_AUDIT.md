# PrepSpaces — Master SEO, AEO & GEO Audit

**Target Property:** https://prepspaces.com  
**Date:** December 12, 2026  
**Scope:** End-to-end Technical SEO, Interview Landing Page Audit, AEO/GEO Architecture & Pilot Implementation Summary  

> **Epistemic Status & Separation Rules**
> - **Verified findings:** Observed directly in repository files, Vite/prerender build artifacts, `test_seo_aeo_geo.mjs` / `test_platform.mjs` / `test_interview_system.mjs`, live `curl.exe` HTTP responses, and `search_web` checks.
> - **Unverified assumptions / missing data:** Historical traffic prompt baseline (`~100–200` daily visits, `<5` signups/day) and uninspected live Google Search Console / GA4 / Cloudflare Bot-vs-Human dashboards.
> - **Changes implemented / not implemented:** Listed explicitly in each section and in `docs/SEO_IMPLEMENTATION_CHANGELOG.md`.
> - **Remaining blockers & Required founder decisions:** Highlighted explicitly in every report without inventing metrics, author names, or backlinks.

---

## 1. Architecture Verified (`[Verified Finding]`)
- **Frontend:** React `19.2.8`, React Router `7.18.2`, Tailwind CSS `4.3.3`, Vite `8.2.2` (`package.json`, `vite.config.js`).
- **Rendering & Crawlability:** Static HTML build prerendering via `npm run build` (`vite build && node scripts/prerender.js`). Initial HTML responses on live production (`/`, `/ai-interview`, `/ai-interview/companies/google`, `/ai-interview/programming/java`) return **HTTP 200** with full semantic HTML (`emptyRoot=False`), valid JSON-LD schemas, canonical `<link>`, and robots directives—not empty SPA `<div id="root"></div>` shells.
- **Backend & Hosting:** Frontend hosted on Cloudflare Pages (`_redirects`, `_headers`); API served via Cloudflare Workers using Hono ESM (`backend/src/index.js`).
- **Rendering Verdict:** Current Vite + static prerendering + Hono Workers architecture is already crawl-ready. **No framework rewrite (e.g., Next.js migration) is needed or recommended.**

---

## 2. Severity-Ranked Audit Findings & Status

| Severity | Finding | Evidence / File / URL | Business Impact | Resolution Status |
|---|---|---|---|---|
| **Critical** | **Zero third-party brand mentions, reviews, or external authority links** (`"PrepSpaces" -site:prepspaces.com` = 0 platform citations; collides with commercial kitchen `"prep spaces"`) | `search_web` (`2026-12-12`), `index.html:87` | Limits Page-1 non-branded Google rankings and prevents ChatGPT/Perplexity/Gemini recommendations | **Blocked externally** (Requires off-site distribution + official founder/social handles) |
| **Critical** | **Factual rubric contradiction (`1–10` claimed vs `0–4 / 0–100` scored)** + stale `"72 concept lessons"` / `"10 tracks"` copy | `scoringRubrics.js` (`0–4 / 0–100`) vs `SampleInterviewReport.jsx` (`82 / 100 · 3.3 / 4`) vs `seoSchema.js`, `seoContent.js`, `index.html`, 139 SEO pages | Contradicts visible Sample Report right on the same page; hurts AEO/GEO trust | **Fixed** across `index.html`, schema, guides, `urlRegistry`, `seoPageAssembler`, and all 141 SEO pages |
| **High** | **`662.47 KB` (`167.31 KB` gzip) `vendor-icons` JS preloaded on every HTML page** | `src/utils/iconMap.js` (`import * as LucideIcons from "lucide-react"`) | Bloated initial mobile JS parse & preload waterfall | **Fixed** — explicit icon registry reduced `vendor-icons` by **91.2%** (`662.47 KB` -> `58.25 KB`!) |
| **High** | **Missing high-intent Role Mock Interview hubs** (`Software Engineer Mock Interview`, `Backend Developer Mock Interview`) & **thin `4–6` Q&As** on priority pages (`tcs`, `infosys`) | `backend/src/seo/urlRegistry.js`, `backend/src/seo/data/*.js` | Zero landing targets for `"software engineer mock interview"` / `"backend developer mock interview"`, shallow fresher company pages | **Implemented (3 Pilots)** — launched `/ai-interview/software-engineer`, `/ai-interview/backend-developer`, upgraded `/companies/tcs` & `/companies/infosys` (20 Qs each, weak-vs-strong, zero dup routes) |
| **Medium** | **Skipped heading hierarchy (`H2 -> H4`, standalone `H3 -> H4`, footer `H4`) on Homepage `/`** | `src/Pages/Landingpage.jsx` | Weakens semantic document outline for screen readers and crawlers | **Fixed** cleanly (`H1 -> H2 -> H3`) with zero visual CSS changes |
| **Medium** | **Remaining `137` non-pilot `/ai-interview/*` pages still contain `4–6` Q&As** & share fallback `roundsBreakdown` boilerplate | `backend/src/seo/seoPageAssembler.js`, `data/*.js` | Shallow topical depth on high-competition language hubs (`/programming/java`, `/frontend/react`, `/companies/google`) | **Not implemented yet** (Phase 2 post-pilot content rollout per non-bulk constraint) |
| **Medium** | **`397.69 KB` `conceptsIndex` JS chunk preloaded on initial shell** (`132.59 KB` gzip) & Cloudflare HTML `cf-cache-status: DYNAMIC` | `dist/index.html`, `curl.exe` headers | Suboptimal edge TTFB/parse overhead on cold mobile visits | **Documented** in `TECHNICAL_SEO_FINDINGS.md` for careful deferred follow-up |
| **Low** | **Anonymous editorial attribution (`TODO(editorial)`) & single `Instagram` profile in `Organization.sameAs`** | `src/Pages/About.jsx:60`, `src/data/seoContent.js:22`, `index.html:87` | Limits author E-E-A-T & entity disambiguation | **Not invented** (Methodology/Editorial standards added; waiting on real founder details) |

---

## 3. Changes Not Implemented (Per Constraints)
- **Interview flow & timing untouched:** Kept `QUESTION_MIN_RESPONSE_SECONDS = 30`, Preflight flow, Q1 guest gate, `FeedbackModal` gate, and ephemeral in-memory reports untouched per Non-Negotiable Constraints #4 and #5.
- **No mass-generated thin pages:** Only 2 genuinely missing role hubs (`/ai-interview/software-engineer`, `/ai-interview/backend-developer`) were added; existing `/ai-interview/companies/tcs` and `/infosys` were upgraded in place to avoid duplicate routes.
- **No fabricated author bios, reviews, pass rates, or unverified `sameAs` links.**

## 4. Required Founder Decisions
1. **Founder / Editorial Author Identity:** Supply real founder/reviewer full name(s), concise credential bio, and real LinkedIn profile URL to replace `TODO(editorial)` (`src/data/seoContent.js:22`, `About.jsx:60`).
2. **Official Social / Community Profiles:** Confirm live URLs for LinkedIn Company Page, GitHub org (`prepspaces`), and YouTube (`@prepspaces`) before adding to `Organization.sameAs`.
3. **Analytics & Search Console Verification:** Provide access/exports from Google Search Console (`prepspaces.com`), GA4 (`G-N10P6557MZ`), and Cloudflare Web Analytics (human vs crawler breakdown).
4. **Optional Future Conversion Approval:** Confirm later if/when you want to test lower-friction UX changes inside `/interview` (outside this SEO scope).
