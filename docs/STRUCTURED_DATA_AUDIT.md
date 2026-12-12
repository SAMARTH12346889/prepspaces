# Structured Data & Schema.org Audit Report

**Property:** https://prepspaces.com  
**Date:** December 12, 2026  

---

## 1. Schema Inventory Verified Across Built Site (`[Verified Finding]`)
Inspected via `index.html`, `src/utils/seoSchema.js`, and automated validation across all **549** prerendered `.html` pages in `dist/` (`scripts/test_seo_aeo_geo.mjs` — `26/26` checks passed):

| Schema Type | Routes Applied | Status & Accuracy Check |
|---|---|---|
| `Organization` | Global (`#organization` in `index.html` + subpages) | Valid JSON-LD. **Fixed:** `description` updated from stale `72 concept lessons` -> `82 concept lessons`. `sameAs` remains strictly verified Instagram (`["https://www.instagram.com/prepspaces/"]`). |
| `WebSite` | Homepage `/` ONLY | Emitted solely on `/` (removed from subpages cleanly in `scripts/prerender.js:273`). |
| `WebPage` | Public indexable routes (`/` + hubs + subpages) | Clean canonical URLs, `isPartOf`, and descriptions `<= 155` chars. |
| `SoftwareApplication` | `/ai-interview` | Valid JSON-LD (`Offer price=0 USD Free`). **Fixed:** updated `featureList` from `"automated 1-10 rubric scoring"` to `"weighted 0–100 (0–4) rubric scoring"`. |
| `AboutPage` | `/about` | Valid JSON-LD matching visible mission & platform specification table. |
| `Course` (+ free `Offer`) | 14 track hubs (`/learning/*`, `/courses/*`) ONLY | Verified zero duplicate `Course` schema on module subpages or `/ai-interview/*` pages. |
| `TechArticle` | 271 curriculum module subpages + 141 `/ai-interview/*` pages | Links `isPartOf` to parent track / entity cleanly; uses valid `og-cover.png` image and non-fabricated attribution. |
| `Article` / `CollectionPage` | `/guides`, 8 guide articles, `/concepts`, 15 category hubs, 82 concept lessons | Verified `og:type=article`, `image`, `datePublished`, `dateModified`. |
| `FAQPage` | `/`, `/ai-interview`, `/ai-interview/*` (where visible FAQs render) | Strictly paired to visible DOM FAQs rendered in React/static HTML (`hidden="until-found"`). Zero mismatch schemas on pages lacking visible Q&As (`Data Analytics` confirmed). |
| `BreadcrumbList` | All public content routes | 100% of breadcrumb `item` URLs verified canonical and present in `sitemap.xml`. |
| `AggregateRating` / `Review` | **NONE** | Explicitly excluded (`assert.ok(!html.includes('"@type":"AggregateRating"'))`) to avoid fabricated ratings. |
| Utility `noindex` routes | `/login`, `/register`, `/dashboard`, `/interview`, `/interview/results` | Structured data omitted cleanly (`meta robots: noindex, follow`). |

---

## 2. Changes Implemented & Not Implemented
- **Implemented:** Fixed `Organization` stale `72` count (`index.html`), fixed `SoftwareApplication.featureList` rubric scale (`src/utils/seoSchema.js`), synchronized visible + `FAQPage` text across `/`, `/ai-interview`, `/guides/*`, and `backend/src/seo/urlRegistry.js` to `0–100 (0–4)`.
- **Not Implemented:** No `Person` author schema emitted yet (`TODO(editorial)`), no `HowTo` markup added merely for rich results, and no external social URLs invented in `sameAs`.

## 3. Remaining Blockers & Validation Steps
1. **Rich Results Test:** After deploying `dist/` to Cloudflare Pages, validate live URLs (`/`, `/ai-interview`, `/ai-interview/software-engineer`, `/ai-interview/companies/tcs`, `/guides/ai-mock-interview-scoring-rubric`) in Google Rich Results Test and Schema Markup Validator.
2. **Author `Person` Schema:** Add real `Person` JSON-LD once founder/reviewer credentials and LinkedIn URL are supplied.
