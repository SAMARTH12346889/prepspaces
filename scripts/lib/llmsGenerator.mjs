import { BASE_URL } from "../../src/data/routeMeta.js";
import {
  AI_INTERVIEW_PAGE,
  AI_INTERVIEW_COURSE_LINKS,
  ABOUT_PAGE,
  HOME_PAGE,
  INTERVIEW_GUIDES,
} from "../../src/data/seoContent.js";
import {
  CONCEPT_CATEGORIES,
  getConceptsByCategory,
} from "../../src/data/conceptsIndex.js";
import {
  INTERVIEW_CATEGORY_ROUTES,
  INTERVIEW_CURATED_MODULE_ROUTES,
  INTERVIEW_GROUP_LABELS,
} from "../../backend/src/seo/urlRegistry.js";

/**
 * Generates clean UTF-8 `llms.txt` and `llms-full.txt` strictly from the verified manifest.
 * Zero hardcoded dead tracks, zero aliases, zero mojibake, zero noindex routes.
 */
export function generateLlmsFiles(manifest) {
  const { counts, tracks } = manifest;

  const trackLinesShort = tracks
    .map(
      (t) =>
        `- [${t.title}](${BASE_URL}${t.route}) (${t.moduleCount} modules) — ${t.tagline}`
    )
    .join("\n");

  const guideLines = INTERVIEW_GUIDES.map(
    (g) => `- [${g.title}](${BASE_URL}${g.route}) — ${g.description}`
  ).join("\n");

  const conceptHubLines = CONCEPT_CATEGORIES.map((cat) => {
    const count = getConceptsByCategory(cat.id).length;
    return `- [${cat.title}](${BASE_URL}${cat.route}) (${count} concepts) — ${cat.overview}`;
  }).join("\n");

  const interviewDirectoryShort = Object.entries(INTERVIEW_GROUP_LABELS)
    .map(([groupKey, groupTitle]) => {
      const items = INTERVIEW_CATEGORY_ROUTES.filter((r) => r.group === groupKey);
      if (items.length === 0) return "";
      const links = items.map((i) => `[${i.shortTitle}](${BASE_URL}${i.path})`).join(", ");
      return `- **${groupTitle} (${items.length})**: ${links}`;
    })
    .filter(Boolean)
    .join("\n");

  const llmsTxt = `# PrepSpaces — AI Mock Interview Practice & Engineering Curriculum

> PrepSpaces (${BASE_URL}/) is an engineering interview preparation and open technical learning platform. Learners can practice voice-based AI mock interviews across ${counts.interviewSeoCategoryCount} specialized interview categories, roles & company simulations and ${counts.interviewSeoModuleCount} deep module guides with deterministic 0–100 (0–4) rubric reports, plus study ${counts.trackCount} free engineering tracks (${counts.moduleCount} total modules), ${counts.conceptCount} technical concept guides across ${counts.conceptCategoryCount} topic hubs, and ${counts.guideCount} interview playbooks.

## Core Pages
- [PrepSpaces Home](${BASE_URL}/) — ${HOME_PAGE.description}
- [AI Mock Interview Platform](${BASE_URL}/ai-interview) — ${AI_INTERVIEW_PAGE.description}
- [All Interview Categories Directory](${BASE_URL}/interviews) — Browse all ${counts.interviewSeoCategoryCount} specialized interview categories, roles, skills, and company simulations.
- [Full Curriculum Hub](${BASE_URL}/learning) — Directory of all ${counts.trackCount} engineering courses (${counts.moduleCount} modules).
- [Concept Knowledge Library](${BASE_URL}/concepts) — ${counts.conceptCount} deep technical concept lessons across ${counts.conceptCategoryCount} engineering topic hubs.
- [Interview Preparation Guides](${BASE_URL}/guides) — ${counts.guideCount} original interview prep & career guides.
- [About PrepSpaces](${BASE_URL}/about) — ${ABOUT_PAGE.description}

## Engineering Masterclass Tracks (${counts.trackCount} Courses, ${counts.moduleCount} Modules)
${trackLinesShort}

## Dedicated AI Mock Interview Categories & Company Tracks (${counts.interviewSeoCategoryCount} Categories + ${counts.interviewSeoModuleCount} Deep Modules)
${interviewDirectoryShort}

## Technical Concept Library (${counts.conceptCategoryCount} Hubs, ${counts.conceptCount} Concepts)
${conceptHubLines}

## AI & Technical Interview Guides (${counts.guideCount} Guides)
${guideLines}

## Citation & Indexing Notes
- All URLs listed above are canonical, public, and indexable.
- Authenticated app shells (/dashboard, /interview, /login, /register) are marked noindex and excluded from this directory.
- Full module-by-module and concept-by-concept links are available in [llms-full.txt](${BASE_URL}/llms-full.txt) and [sitemap.xml](${BASE_URL}/sitemap.xml).
`;

  const trackFullSections = tracks
    .map((t) => {
      const featureExtra =
        t.featuredRoutes.length > 0
          ? `\n- Featured Hub: [Generative AI & LLMs Overview](${BASE_URL}${t.featuredRoutes[0]})`
          : "";
      const modLines = t.modules
        .map((m) => `- [${m.title}](${BASE_URL}${m.path}) — ${m.description}`)
        .join("\n");
      return `## ${t.title} (${t.moduleCount} Modules)\n> ${t.tagline}\n- Track Hub: [${t.title}](${BASE_URL}${t.route})${featureExtra}\n${modLines}`;
    })
    .join("\n\n");

  const conceptFullSections = CONCEPT_CATEGORIES.map((cat) => {
    const lessons = getConceptsByCategory(cat.id);
    const lessonLines = lessons
      .map(
        (c) => `- [${c.title}](${BASE_URL}${c.route}) — ${c.description}`
      )
      .join("\n");
    return `### ${cat.title} (${lessons.length} Concepts)\n- Topic Hub: [${cat.title}](${BASE_URL}${cat.route})\n${lessonLines}`;
  }).join("\n\n");

  const aiInterviewTrackList = AI_INTERVIEW_COURSE_LINKS.map(
    (c) => `- [${c.title}](${BASE_URL}${c.route}) (${c.modules} modules) — ${c.summary}`
  ).join("\n");

  const interviewCategoryFullSections = Object.entries(INTERVIEW_GROUP_LABELS)
    .map(([groupKey, groupTitle]) => {
      const items = INTERVIEW_CATEGORY_ROUTES.filter((r) => r.group === groupKey);
      if (items.length === 0) return "";
      const lines = items
        .map((i) => `- [${i.h1}](${BASE_URL}${i.path}) — ${i.metaDescription}`)
        .join("\n");
      return `#### ${groupTitle} (${items.length})\n${lines}`;
    })
    .filter(Boolean)
    .join("\n\n");

  const interviewModuleFullLines = INTERVIEW_CURATED_MODULE_ROUTES.map(
    (m) => `- [${m.h1}](${BASE_URL}${m.path}) — ${m.metaDescription}`
  ).join("\n");

  const llmsFullTxt = `# PrepSpaces — Complete Platform Knowledge & Curriculum Map

> Official canonical content map for PrepSpaces (${BASE_URL}/). Generated from the single route manifest: ${counts.indexablePageCount} indexable URLs spanning ${counts.interviewSeoCategoryCount} AI interview category & company pages, ${counts.interviewSeoModuleCount} deep interview module guides, ${counts.trackCount} engineering courses (${counts.moduleCount} modules), ${counts.conceptCount} technical concept guides (${counts.conceptCategoryCount} topic hubs), ${counts.guideCount} interview guides, and the voice AI mock interview platform.

## Core Platform & AI Interview Overview
- [Home](${BASE_URL}/) — ${HOME_PAGE.whatIsPrepSpaces}
- [AI Interview Practice Platform](${BASE_URL}/ai-interview) — ${AI_INTERVIEW_PAGE.directDefinition}
- [All Interview Categories Directory](${BASE_URL}/interviews) — Full browsable directory of ${counts.interviewSeoCategoryCount} interview categories, roles, stacks, and companies.
- [Curriculum Hub](${BASE_URL}/learning) — Browse all ${counts.trackCount} engineering tracks (${counts.moduleCount} modules).
- [About PrepSpaces](${BASE_URL}/about) — ${ABOUT_PAGE.missionSummary}

### AI Mock Interview Supported Tracks (${counts.interviewTrackCount} Flagship Courses, ${counts.interviewModuleCount} Modules)
${aiInterviewTrackList}

### Dedicated AI Mock Interview Categories & Company Profiles (${counts.interviewSeoCategoryCount} Pages)
${interviewCategoryFullSections}

### Curated Deep-Dive Interview Module Guides (${counts.interviewSeoModuleCount} Modules)
${interviewModuleFullLines}

## Interview Preparation Guides (${counts.guideCount} Guides)
- [Guides Hub](${BASE_URL}/guides)
${guideLines}

## Technical Concept Knowledge Library (${counts.conceptCategoryCount} Hubs, ${counts.conceptCount} Lessons)
- [Concept Knowledge Library Hub](${BASE_URL}/concepts)

${conceptFullSections}

${trackFullSections}

## Legal Pages
- [Privacy Policy](${BASE_URL}/privacy-policy)
- [Terms of Service](${BASE_URL}/terms-of-service)
`;

  return {
    llmsTxt: llmsTxt.trimEnd() + "\n",
    llmsFullTxt: llmsFullTxt.trimEnd() + "\n",
  };
}
