# PrepSpaces — 90-Day SEO, AEO & GEO Monitoring Plan

**Property:** https://prepspaces.com  
**Owner:** Engineering / Growth Lead  
**Cadence:** Weekly Telemetry Check + Monthly GEO Citation Audit  

---

## 1. Missing Baseline Telemetry (`[Unverified / Missing Data]`)
At implementation time, the following live dashboards were unavailable inside the repository environment:
- **Google Search Console (`GSC`)**: Total impressions, clicks, non-branded query positions, CTR, and exact `Indexed` vs `Excluded` counts across the `545` sitemap URLs.
- **Google Analytics 4 (`G-N10P6557MZ`)**: Event counts for `cta_view`, `cta_click`, `sign_up`, `login`, `interview_setup_started`, `interview_started`, `first_answer_submitted`, `interview_completed`, `feedback_viewed` (fires on report render), `course_started`, plus country and device splits.
- **Cloudflare Web Analytics**: Human vs bot/crawler split (essential so scraper hits on `llms.txt` / `/ai-interview/*` aren't mistaken for real student acquisition against the historical `~100–200` daily baseline).
- **CrUX / PageSpeed Insights**: Post-deployment mobile & desktop **LCP (target <= 2.5s), INP (target <= 200ms), CLS (target <= 0.1)** field telemetry.

---

## 2. 30 / 60 / 90-Day Verification Schedule

### Days 1–30: Post-Deploy Validation & Baseline Capture
1. Deploy updated `dist/` build to Cloudflare Pages (`npm run build` verified).
2. Submit/ping updated `https://prepspaces.com/sitemap.xml` (`545` URLs) in **Google Search Console** & **Bing Webmaster Tools**; request indexing on `/ai-interview/software-engineer`, `/ai-interview/backend-developer`, `/ai-interview/companies/tcs`, `/ai-interview/companies/infosys`, and `/guides/ai-mock-interview-scoring-rubric`.
3. Run **Google Rich Results Test** + **PageSpeed Insights** on those URLs to confirm valid JSON-LD and measure mobile CWV impact from the `-91.2%` `vendor-icons` reduction.
4. Configure GA4 Explorations funnel using **verified events only** (`cta_view` -> `cta_click` -> `interview_setup_started` -> `interview_started` -> `first_answer_submitted` -> `sign_up`/`login` -> `interview_completed` -> `feedback_viewed`), filtering out known bot sessions.
5. Supply founder/reviewer bio & official social URLs (`LinkedIn`, `GitHub`, `YouTube`) to resolve `TODO(editorial)` cleanly.

### Days 31–60: Pilot Performance & Priority Cohort Expansion
1. Inspect 30-day GSC query/click data on `/ai-interview/software-engineer`, `/backend-developer`, `/companies/tcs`, `/companies/infosys`, plus top existing pages (`/programming/java`, `/system-design`, `/frontend/react`).
2. Expand the **next 8–10 priority category/company pages** (Java, Python, React, System Design, SQL, Node.js, Google, Amazon, Behavioral) to 15–20 deep Q&As with weak-vs-strong comparisons using the exact `pilotSoftwareEngineer.js` blueprint.
3. Launch genuine off-site presence (GitHub open-source interview rubrics, Product Hunt / Hacker News educational showcase, official YouTube Shorts demos) and monitor referring domains in GSC Links.

### Days 61–90: Scale Winners & Split-Test Conversion Friction (With Approval)
1. Audit GA4 drop-off between `cta_click` -> `interview_setup_started` -> `first_answer_submitted` -> `sign_up` -> `interview_completed` to prioritize approved product conversion improvements.
2. Evaluate splitting `conceptsIndex` (`397.69 KB`) summary manifest vs lesson content if field mobile LCP/INP exceeds targets.

---

## 3. Monthly GEO Visibility Test Log (Template)
Run once monthly across **Google AI Overviews, ChatGPT Search, Perplexity, Gemini, and Bing Copilot** in clean incognito/API contexts. Never log a citation unless actually observed.

| Test Date | Platform | Exact Prompt Tested | PrepSpaces Appears? (Y/N) | Referenced URL | Competitors Cited | Citation Type (Link / Brand Mention) | Accuracy Check (0–100 rubric? Free Q1?) |
|---|---|---|---|---|---|---|---|
| `2026-12-12` *(Baseline)* | Google Search (`search_web`) | `site:prepspaces.com/ai-interview OR "PrepSpaces" "mock interview"` | **Yes** (Branded) | `prepspaces.com` | — | Direct index | **Inaccurate pre-fix** (snippet still showed legacy `1-10` rubric) |
| `2026-12-12` *(Baseline)* | Google Search (`search_web`) | `free AI mock interview practice software engineer` | **No** | — | HackerRank, AceInterview, Edesy, Interviews by AI, Mocklingo | None | N/A |
| `2026-12-12` *(Baseline)* | Google Search (`search_web`) | `"PrepSpaces" -site:prepspaces.com` | **No** *(0 platform mentions)* | — | Unrelated kitchen `"prep spaces"` | None | Needs external brand authority |
| *Monthly* | ChatGPT Search / Perplexity / Gemini / AIO | `"best free AI mock interview platform for software engineers"` | *TBD* | *TBD* | *TBD* | *TBD* | *TBD* |
| *Monthly* | ChatGPT Search / Perplexity / Gemini / AIO | `"free voice AI mock interview for backend developer"` | *TBD* | *TBD* | *TBD* | *TBD* | *TBD* |
| *Monthly* | ChatGPT Search / Perplexity / Gemini / AIO | `"how to prepare for TCS and Infosys fresher interviews with AI"` | *TBD* | *TBD* | *TBD* | *TBD* | *TBD* |
| *Monthly* | Bing Copilot / Google AIO | `"PrepSpaces AI mock interview scoring rubric"` | *TBD* | *TBD* | *TBD* | *TBD* | Verify `0–100 (0–4)` accuracy |
