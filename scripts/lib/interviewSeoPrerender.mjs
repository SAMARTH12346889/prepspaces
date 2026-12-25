import {
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
  INTERVIEW_GROUP_LABELS,
} from "../../backend/src/seo/urlRegistry.js";

function escapeHtmlLocal(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Renders the crawlable directory of all 111 categories & 28 curated modules for /ai-interview.
 */
export function renderInterviewDirectoryHtml() {
  const groupHtml = Object.entries(INTERVIEW_GROUP_LABELS)
    .map(([groupKey, groupTitle]) => {
      const items = INTERVIEW_CATEGORY_ROUTES.filter((r) => r.group === groupKey);
      if (items.length === 0) return "";
      const links = items
        .map(
          (i) =>
            `<li><a href="${escapeHtmlLocal(i.path)}" style="color: #111111; text-decoration: none; font-weight: 600;">${escapeHtmlLocal(i.shortTitle)}</a></li>`
        )
        .join("");
      return `<div style="margin-bottom: 1.1rem;">
        <h3 style="font-size: 1rem; font-weight: 700; color: #111111; margin: 0 0 0.45rem;">${escapeHtmlLocal(groupTitle)} (${items.length})</h3>
        <ul style="display: grid; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); gap: 0.45rem 1rem; list-style: none; padding: 0; margin: 0; font-size: 0.875rem;">${links}</ul>
      </div>`;
    })
    .filter(Boolean)
    .join("");

  const modulesLinks = INTERVIEW_CURATED_MODULE_ROUTES.map(
    (m) =>
      `<li><a href="${escapeHtmlLocal(m.path)}" style="color: #111111; text-decoration: none; font-weight: 600;">${escapeHtmlLocal(m.h1)}</a></li>`
  ).join("");

  return `<section aria-labelledby="complete-interview-directory" style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
    <h2 id="complete-interview-directory" style="font-size: 1.4rem; font-weight: 800; color: #111111; margin: 0 0 0.5rem;">Explore All ${INTERVIEW_CATEGORY_ROUTES.length} AI Mock Interview Categories &amp; Company Tracks</h2>
    <p style="font-size: 0.92rem; color: #555555; margin: 0 0 1.25rem;">Browse every technical language, frontend/backend framework, database, QA tool, mobile stack, specialization, HR/behavioral mode, and company simulation page.</p>
    ${groupHtml}
    <div style="margin-top: 1.25rem; border-top: 1px solid #E5E5E5; padding-top: 1rem;">
      <h3 style="font-size: 1rem; font-weight: 700; color: #111111; margin: 0 0 0.5rem;">Deep-Dive Interview Module Guides (${INTERVIEW_CURATED_MODULE_ROUTES.length})</h3>
      <ul style="display: grid; grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr)); gap: 0.45rem 1rem; list-style: none; padding: 0; margin: 0; font-size: 0.85rem;">${modulesLinks}</ul>
    </div>
  </section>`;
}

/**
 * Renders full rich semantic HTML for any /ai-interview/... category, company, or module SEO page.
 */
export function renderInterviewSeoPageHtml(page, breadcrumbHtml) {
  if (!page) return "";

  const takeawaysHtml = (page.keyTakeaways || [])
    .map((item) => `<li>${escapeHtmlLocal(item)}</li>`)
    .join("");

  const disclaimerHtml =
    page.isCompany && page.overview?.disclaimer
      ? `<aside style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 0.85rem; padding: 0.85rem 1rem; font-size: 0.85rem; color: #78350f; margin-top: 1rem;"><strong>Independent Simulation Notice:</strong> ${escapeHtmlLocal(page.overview.disclaimer)}</aside>`
      : "";

  const deepDiveHtml =
    page.isModule && page.conceptDeepDive
      ? `<section style="background: #111111; color: #FAFAFA; border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.15rem; font-weight: 800; color: #FF6B2C; margin: 0 0 0.5rem;">Deep Technical Mechanics &amp; Trade-Offs</h2>
          <p style="font-size: 0.92rem; line-height: 1.6; margin: 0 0 0.65rem;">${escapeHtmlLocal(page.conceptDeepDive.mechanics)}</p>
          ${page.conceptDeepDive.complexityOrTradeoffs ? `<p style="font-size: 0.88rem; color: #d6d3d1; margin: 0 0 0.45rem;"><strong>Trade-Offs:</strong> ${escapeHtmlLocal(page.conceptDeepDive.complexityOrTradeoffs)}</p>` : ""}
          ${page.conceptDeepDive.whenToUse ? `<p style="font-size: 0.88rem; color: #d6d3d1; margin: 0;"><strong>When to Use:</strong> ${escapeHtmlLocal(page.conceptDeepDive.whenToUse)}</p>` : ""}
        </section>`
      : "";

  const mistakesHtml =
    page.isModule && Array.isArray(page.commonMistakes) && page.commonMistakes.length > 0
      ? `<section style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.15rem; font-weight: 800; color: #881337; margin: 0 0 0.5rem;">Common Candidate Mistakes &amp; Red Flags</h2>
          <ul style="line-height: 1.65; color: #4c0519; padding-left: 1.25rem; margin: 0;">
            ${page.commonMistakes.map((m) => `<li>${escapeHtmlLocal(m)}</li>`).join("")}
          </ul>
        </section>`
      : "";

  const prepLevelsHtml = (page.prepLevels || [])
    .map(
      (lvl) =>
        `<div style="background: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 0.85rem; padding: 0.9rem;">
          <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: #111111;">${escapeHtmlLocal(lvl.level)}</div>
          <p style="font-size: 0.9rem; font-weight: 700; color: #111111; margin: 0.25rem 0;">${escapeHtmlLocal(lvl.focus)}</p>
          <p style="font-size: 0.82rem; color: #555555; margin: 0;">${escapeHtmlLocal(lvl.outcome)}</p>
        </div>`
    )
    .join("");

  const roundsTableId = `${page.slug}-rounds-table`;
  const roundsRowsHtml = (page.roundsBreakdown || [])
    .map(
      (r) =>
        `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtmlLocal(r.stage)}</th><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtmlLocal(r.focus)}</td><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtmlLocal(r.targetSignal)}</td></tr>`
    )
    .join("");

  const modulesHtml =
    !page.isModule && Array.isArray(page.modules) && page.modules.length > 0
      ? `<section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 0.85rem;">Practice Modules in ${escapeHtmlLocal(page.shortTitle)} (${page.modules.length} Modules)</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr)); gap: 0.85rem;">
            ${page.modules
              .map(
                (mod) =>
                  `<article style="background: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 0.9rem; padding: 0.9rem;">
                    <h3 style="font-size: 0.95rem; font-weight: 700; color: #111111; margin: 0 0 0.3rem;">${escapeHtmlLocal(mod.title)}</h3>
                    <p style="font-size: 0.82rem; color: #555555; margin: 0 0 0.55rem;">${escapeHtmlLocal(mod.description)}</p>
                    <p style="font-size: 0.8rem; font-weight: 700; margin: 0;">
                      <a href="${escapeHtmlLocal(mod.practiceUrl)}" style="color: #111111; text-decoration: none;">Practice Module &rarr;</a>
                      ${mod.seoPath ? ` &bull; <a href="${escapeHtmlLocal(mod.seoPath)}" style="color: #111111; text-decoration: underline;">Study Guide</a>` : ""}
                    </p>
                  </article>`
              )
              .join("")}
          </div>
        </section>`
      : "";

  const questionsHtml = (page.questions || [])
    .map((q, idx) => {
      const codeHeadingId = `${page.slug}-q-${idx}-code`;
      const basePracticeUrl = page.internalLinks?.startPracticeUrl || "/interview";
      const joinChar = basePracticeUrl.includes("?") ? "&" : "?";
      const qPracticeUrl = `${basePracticeUrl}${joinChar}focus=${encodeURIComponent(
        String(q.question || "").slice(0, 140)
      )}`;
      const codeBlock = q.codeExample?.code
        ? `<div style="background: #111111; color: #FAFAFA; border-radius: 0.8rem; padding: 0.9rem; margin: 0.75rem 0;">
            <div id="${escapeHtmlLocal(codeHeadingId)}" style="font-size: 0.75rem; font-weight: 700; color: #FF6B2C; margin-bottom: 0.45rem;">${escapeHtmlLocal(q.codeExample.title || "Reference Code Example")} (${escapeHtmlLocal(q.codeExample.language || "code")})</div>
            <pre tabindex="0" role="region" aria-labelledby="${escapeHtmlLocal(codeHeadingId)}" style="overflow-x: auto; margin: 0; font-size: 0.82rem;"><code>${escapeHtmlLocal(q.codeExample.code)}</code></pre>
          </div>`
        : "";
      const followUps =
        Array.isArray(q.followUps) && q.followUps.length > 0
          ? `<ul style="font-size: 0.85rem; color: #555555; padding-left: 1.2rem; margin: 0.5rem 0 0;">${q.followUps.map((f) => `<li>${escapeHtmlLocal(f)}</li>`).join("")}</ul>`
          : "";
      const extraFieldsHtml = [
        q.whatEvaluatorsTest ? `<p style="font-size: 0.86rem; color: #555555; margin: 0 0 0.35rem;"><strong>What Interviewers Test:</strong> ${escapeHtmlLocal(q.whatEvaluatorsTest)}</p>` : "",
        q.strongDemonstrates ? `<p style="font-size: 0.86rem; color: #065f46; margin: 0 0 0.35rem;"><strong>What a Strong Answer Demonstrates:</strong> ${escapeHtmlLocal(q.strongDemonstrates)}</p>` : "",
        Array.isArray(q.commonMistakes) && q.commonMistakes.length > 0 ? `<p style="font-size: 0.86rem; color: #9f1239; margin: 0 0 0.35rem;"><strong>Common Mistakes:</strong> ${escapeHtmlLocal(q.commonMistakes.join(" | "))}</p>` : "",
        q.answerComparison?.weak ? `<p style="font-size: 0.85rem; color: #9f1239; margin: 0 0 0.25rem;"><strong>Weak Answer (Illustrative):</strong> ${escapeHtmlLocal(q.answerComparison.weak)}</p>` : "",
        q.answerComparison?.strong ? `<p style="font-size: 0.85rem; color: #065f46; margin: 0 0 0.35rem;"><strong>Strong Answer (Illustrative):</strong> ${escapeHtmlLocal(q.answerComparison.strong)}</p>` : "",
      ].filter(Boolean).join("");
      return `<article style="background: #F4F4F5; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.25rem; margin-bottom: 1rem;">
        <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #111111; margin: 0 0 0.3rem;">${escapeHtmlLocal(q.difficulty || "Core")} &bull; Question ${idx + 1}</p>
        <h3 style="font-size: 1.08rem; font-weight: 700; color: #111111; margin: 0 0 0.65rem;">${escapeHtmlLocal(q.question)}</h3>
        <div style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 0.85rem; margin-bottom: 0.65rem;">
          <p style="font-size: 0.92rem; color: #111111; line-height: 1.6; margin: 0;"><strong>Model Answer:</strong> ${escapeHtmlLocal(q.answer)}</p>
        </div>
        <p style="font-size: 0.88rem; color: #555555; margin: 0 0 0.4rem;"><strong>Why Interviewers Ask This:</strong> ${escapeHtmlLocal(q.explanation)}</p>
        ${q.practicalExample ? `<p style="font-size: 0.88rem; color: #555555; margin: 0 0 0.4rem;"><strong>Practical Scenario:</strong> ${escapeHtmlLocal(q.practicalExample)}</p>` : ""}
        ${extraFieldsHtml}
        ${codeBlock}
        ${followUps}
        <p style="margin: 0.65rem 0 0; font-size: 0.85rem; font-weight: 700;"><a href="${escapeHtmlLocal(qPracticeUrl)}" style="color: #111111; text-decoration: none;">Practice this question live with AI &rarr;</a></p>
      </article>`;
    })
    .join("");

  const rubricTableId = `${page.slug}-rubric-table`;
  const rubricRowsHtml = (page.mockInterviewGuide?.rubricItems || [])
    .map(
      (item) =>
        `<tr><th scope="row" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left;">${escapeHtmlLocal(item.label)}</th><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; font-weight: 700; color: #111111;">${escapeHtmlLocal(item.scale)}</td><td style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; color: #555555;">${escapeHtmlLocal(item.description)}</td></tr>`
    )
    .join("");

  const faqsHtml = (page.faqs || [])
    .map(
      (faq) =>
        `<div style="padding: 0.85rem 0; border-bottom: 1px solid #E5E5E5;">
          <h3 style="font-size: 1rem; font-weight: 700; color: #111111; margin: 0 0 0.35rem;">${escapeHtmlLocal(faq.question)}</h3>
          <p style="font-size: 0.92rem; line-height: 1.6; color: #555555; margin: 0;">${escapeHtmlLocal(faq.answer)}</p>
        </div>`
    )
    .join("");

  const relatedLinksHtml = [
    page.internalLinks?.parentCategory
      ? `<li><a href="${escapeHtmlLocal(page.internalLinks.parentCategory.path)}" style="color: #111111; font-weight: 700;">Parent Track: ${escapeHtmlLocal(page.internalLinks.parentCategory.title)}</a></li>`
      : "",
    ...(page.internalLinks?.relatedInterviews || []).map(
      (rel) =>
        `<li><a href="${escapeHtmlLocal(rel.path)}" style="color: #111111; font-weight: 600;">${escapeHtmlLocal(rel.shortTitle)}</a> (${escapeHtmlLocal(rel.groupLabel)})</li>`
    ),
  ]
    .filter(Boolean)
    .join("");

  const resourceLinksHtml = [
    page.internalLinks?.courseRoute
      ? `<li><a href="${escapeHtmlLocal(page.internalLinks.courseRoute)}" style="color: #111111; font-weight: 700;">Structured Course Curriculum</a></li>`
      : "",
    page.internalLinks?.conceptRoute
      ? `<li><a href="${escapeHtmlLocal(page.internalLinks.conceptRoute)}" style="color: #111111; font-weight: 600;">Concept Deep-Dive Article</a></li>`
      : "",
    page.internalLinks?.conceptHubRoute
      ? `<li><a href="${escapeHtmlLocal(page.internalLinks.conceptHubRoute)}" style="color: #111111; font-weight: 600;">Concept Knowledge Hub</a></li>`
      : "",
    ...(page.internalLinks?.guideRoutes || []).map(
      (gp) =>
        `<li><a href="${escapeHtmlLocal(gp)}" style="color: #111111; font-weight: 600;">Guide: ${escapeHtmlLocal(gp.replace("/guides/", "").replace(/-/g, " "))}</a></li>`
    ),
    ...(page.authoritativeSources || []).map(
      (src) =>
        `<li><a href="${escapeHtmlLocal(src.url)}" target="_blank" rel="noopener noreferrer" style="color: #555555;">${escapeHtmlLocal(src.label)}</a></li>`
    ),
  ]
    .filter(Boolean)
    .join("");

  return `<div id="root">
    <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 70rem; margin: 0 auto; padding: 2rem 1.5rem; color: #111111; background-color: #FAFAFA;">
      <header style="margin-bottom: 1.75rem;">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.25rem; border-bottom: 1px solid #E5E5E5; padding-bottom: 0.85rem;">
          <a href="/" style="font-weight: 800; font-size: 1.2rem; color: #111111; text-decoration: none;">PrepSpaces Interview</a>
          <nav aria-label="Primary Interview Navigation" style="display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.88rem; font-weight: 600;">
            <a href="/ai-interview" style="color: #111111; text-decoration: none;">All ${INTERVIEW_CATEGORY_ROUTES.length} Interview Tracks</a>
            <a href="/guides" style="color: #555555; text-decoration: none;">Study Guides</a>
            <a href="${escapeHtmlLocal(page.internalLinks?.startPracticeUrl || "/interview")}" style="color: #111111; text-decoration: none;">Practice Free</a>
          </nav>
        </div>
        ${breadcrumbHtml}
        <div style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem;">
          <p style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: #111111; margin: 0 0 0.45rem;">${escapeHtmlLocal(page.groupLabel)} &bull; Updated ${escapeHtmlLocal(page.lastUpdated)}</p>
          <h1 style="font-size: 2.1rem; font-weight: 800; color: #111111; line-height: 1.2; margin: 0 0 0.5rem;">${escapeHtmlLocal(page.h1)}</h1>
          <p style="font-size: 0.82rem; color: #555555; margin: 0 0 1rem;">Reviewed by ${escapeHtmlLocal(page.reviewerAttribution)}${page.bankQuestionCount ? ` &bull; ${page.bankQuestionCount}+ calibrated practice prompts` : ""}</p>
          <div style="background: #F4F4F5; border: 1px solid #E5E5E5; border-left: 4px solid #111111; border-radius: 0.9rem; padding: 1rem 1.25rem; margin-bottom: 1.25rem;">
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #111111; margin: 0 0 0.35rem;">Quick Interview Answer</p>
            <p style="font-size: 1rem; line-height: 1.65; color: #111111; font-weight: 500; margin: 0 0 0.6rem;">${escapeHtmlLocal(page.directAnswer)}</p>
            ${takeawaysHtml ? `<ul style="font-size: 0.88rem; color: #555555; padding-left: 1.25rem; margin: 0;">${takeawaysHtml}</ul>` : ""}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem;">
            <a href="${escapeHtmlLocal(page.internalLinks?.startPracticeUrl || "/interview")}" style="padding: 0.75rem 1.4rem; font-weight: 700; color: white; background: #111111; border-radius: 0.75rem; text-decoration: none;">Start Free ${escapeHtmlLocal(page.shortTitle)} AI Mock &rarr;</a>
            <a href="#top-questions" style="padding: 0.75rem 1.4rem; font-weight: 700; color: #111111; background: #FAFAFA; border: 1px solid #D4D4D8; border-radius: 0.75rem; text-decoration: none;">Read Sample Q&amp;As (${(page.questions || []).length})</a>
          </div>
          ${disclaimerHtml}
        </div>
      </header>

      <main>
        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 0.85rem;">What ${escapeHtmlLocal(page.shortTitle)} Interviews Evaluate</h2>
          <p style="font-size: 0.95rem; line-height: 1.6; color: #555555; margin: 0 0 0.65rem;"><strong>Definition:</strong> ${escapeHtmlLocal(page.overview?.definition)}</p>
          <p style="font-size: 0.95rem; line-height: 1.6; color: #555555; margin: 0 0 0.65rem;"><strong>Why It Matters:</strong> ${escapeHtmlLocal(page.overview?.whyImportant)}</p>
          <p style="font-size: 0.95rem; line-height: 1.6; color: #555555; margin: 0 0 1rem;"><strong>Target Audience:</strong> ${escapeHtmlLocal(page.overview?.targetAudience)}</p>
          ${deepDiveHtml}
          ${mistakesHtml}
          <p style="font-size: 0.85rem; color: #555555; margin: 0 0 1rem;"><strong>Supported Roles:</strong> ${escapeHtmlLocal((page.overview?.supportedRoles || []).join(", "))}</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 0.75rem;">${prepLevelsHtml}</div>
        </section>

        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 id="${escapeHtmlLocal(roundsTableId)}" style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 0.85rem;">${escapeHtmlLocal(page.shortTitle)} Interview Rounds &amp; Evaluation Signals</h2>
          <div tabindex="0" role="region" aria-labelledby="${escapeHtmlLocal(roundsTableId)}" style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
              <caption style="text-align: left; font-size: 0.82rem; color: #555555; margin-bottom: 0.5rem;">Interview round stages and signals evaluated for ${escapeHtmlLocal(page.shortTitle)}.</caption>
              <thead>
                <tr>
                  <th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #FAFAFA;">Round</th>
                  <th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #FAFAFA;">Technical Focus</th>
                  <th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #FAFAFA;">Hiring Signal</th>
                </tr>
              </thead>
              <tbody>${roundsRowsHtml}</tbody>
            </table>
          </div>
        </section>

        ${modulesHtml}

        <section id="top-questions" style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 1rem;">Top ${escapeHtmlLocal(page.shortTitle)} Interview Questions &amp; Explanations</h2>
          ${questionsHtml}
        </section>

        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 id="${escapeHtmlLocal(rubricTableId)}" style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 0.65rem;">How ${escapeHtmlLocal(page.shortTitle)} AI Mock Interviews Are Scored</h2>
          <p style="font-size: 0.92rem; color: #555555; margin: 0 0 0.85rem;">${escapeHtmlLocal(page.mockInterviewGuide?.guestTrial)} &bull; ${escapeHtmlLocal(page.mockInterviewGuide?.modalities)}</p>
          <div tabindex="0" role="region" aria-labelledby="${escapeHtmlLocal(rubricTableId)}" style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
              <caption style="text-align: left; font-size: 0.82rem; color: #555555; margin-bottom: 0.5rem;">0–100 (0–4) rubric evaluation axes for ${escapeHtmlLocal(page.shortTitle)}.</caption>
              <thead>
                <tr>
                  <th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #FAFAFA;">Criterion</th>
                  <th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #FAFAFA;">Scale</th>
                  <th scope="col" style="padding: 0.65rem; border-bottom: 1px solid #E5E5E5; text-align: left; background: #FAFAFA;">What Scores 3–4 (75–100%)</th>
                </tr>
              </thead>
              <tbody>${rubricRowsHtml}</tbody>
            </table>
          </div>
        </section>

        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          <h2 style="font-size: 1.35rem; font-weight: 800; color: #111111; margin: 0 0 0.5rem;">Frequently Asked Questions About ${escapeHtmlLocal(page.shortTitle)} Interviews</h2>
          ${faqsHtml}
        </section>

        <section style="background: white; border: 1px solid #E5E5E5; border-radius: 0.75rem; padding: 1.75rem;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: #111111; margin: 0 0 0.75rem;">Related Interview Tracks, Study Guides &amp; References</h2>
          <ul style="line-height: 1.75; padding-left: 1.25rem; margin: 0 0 1rem;">${relatedLinksHtml}</ul>
          <ul style="line-height: 1.75; padding-left: 1.25rem; margin: 0;">${resourceLinksHtml}</ul>
        </section>
      </main>
    </div>
  </div>`;
}
