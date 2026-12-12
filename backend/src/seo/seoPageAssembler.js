/**
 * Lightweight, zero-question-bank assembler for PrepSpaces AI Interview SEO/AEO/GEO pages.
 * Runs safely in both browser React chunks (via slice-level imports) and Node/Worker backends.
 */
import {
  BASE_URL,
  EDITORIAL_LAST_UPDATED,
  EDITORIAL_PUBLISHED,
  INTERVIEW_GROUP_LABELS,
  getChildModulesForCategoryPath,
  resolveInterviewSeoRoute,
} from "./urlRegistry.js";
import {
  EXPERIENCE_LEVELS,
  getCourseById,
  getCompanyProfileById,
  getRolesForConfig,
  getRoundsForConfig,
  getRubricForConfig,
} from "../config/courseInterviewConfig.js";

const DEFAULT_GUIDES_BY_GROUP = {
  core: ["/guides/technical-interview-preparation-roadmap", "/guides/software-engineering-interview-guide"],
  programming: ["/guides/ai-interview-preparation-guide", "/guides/technical-interview-preparation-roadmap"],
  frontend: ["/guides/ai-interview-preparation-guide", "/guides/software-engineering-interview-guide"],
  backend: ["/guides/software-engineering-interview-guide", "/guides/ai-mock-interview-scoring-rubric"],
  database: ["/guides/software-engineering-interview-guide", "/guides/technical-interview-preparation-roadmap"],
  testing: ["/guides/ai-mock-interview-scoring-rubric", "/guides/ai-interview-preparation-guide"],
  mobile: ["/guides/software-engineering-interview-guide", "/guides/ai-interview-preparation-guide"],
  specializations: ["/guides/technical-interview-preparation-roadmap", "/guides/ai-mock-interview-scoring-rubric"],
  general: ["/guides/hr-and-behavioral-interview-questions", "/guides/interview-questions-for-freshers"],
  companies: ["/guides/prepspaces-vs-traditional-mock-interviews", "/guides/how-ai-mock-interviews-work"],
};

const RUBRIC_DESCRIPTIONS = {
  technical_accuracy: "Correctness of core computer science concepts, runtime mechanics, complexity bounds, protocols, SQL/API semantics, or architectural reasoning (30% weight).",
  problem_solving: "Logical diagnosis, decomposition, edge-case handling, and direct alignment with the interview prompt constraints (25% weight).",
  completeness_depth: "Coverage of essential mechanisms, concrete examples, failure modes, edge cases, and quantitative trade-offs (20% weight).",
  practical_application: "Real-world production impact, scalability boundaries, and applied engineering context instead of rote theory (15% weight).",
  communication_clarity: "Coherent flow from definition through execution and clear engineering phrasing without penalizing accents or minor grammar (10% weight).",
};

function buildInterviewLaunchUrl(entry, moduleId = null, extras = {}) {
  const params = new URLSearchParams();
  if (entry.companyId) {
    params.set("course", "company-specific");
    params.set("company", entry.companyId);
  } else {
    params.set("course", entry.categoryId);
  }
  const targetMod = moduleId || entry.moduleId;
  if (targetMod && targetMod !== "all") {
    params.set("module", targetMod);
  }
  const roleVal = extras.role || entry.launchRole;
  if (roleVal) params.set("role", roleVal);
  if (extras.round) params.set("round", extras.round);
  if (extras.level) params.set("level", extras.level);
  return `/interview?${params.toString()}`;
}

function buildBreadcrumbs(entry, parentEntry) {
  const crumbs = [
    { name: "Home", path: "/", url: `${BASE_URL}/` },
    { name: "AI Interview Practice", path: "/ai-interview", url: `${BASE_URL}/ai-interview` },
  ];
  if (parentEntry) {
    crumbs.push({
      name: parentEntry.shortTitle,
      path: parentEntry.path,
      url: `${BASE_URL}${parentEntry.path}`,
    });
  }
  crumbs.push({
    name: entry.shortTitle,
    path: entry.path,
    url: `${BASE_URL}${entry.path}`,
  });
  return crumbs;
}

export function assembleInterviewSeoPage(entry, authoredRecord) {
  if (!entry || !authoredRecord) return null;

  const isCompany = Boolean(entry.companyId);
  const isModule = Boolean(entry.moduleId);
  const companyProfile = isCompany ? getCompanyProfileById(entry.companyId) : null;
  const courseObj = getCourseById(entry.categoryId, entry.companyId);

  const parentResolved = entry.parentPath ? resolveInterviewSeoRoute(entry.parentPath) : null;
  const parentEntry = parentResolved?.entry || null;

  const roles = getRolesForConfig(entry.categoryId, entry.companyId);
  const rounds = getRoundsForConfig(entry.categoryId, entry.companyId, roles?.[0] || null);
  const rubricObj = getRubricForConfig({
    categoryId: entry.categoryId,
    subtype: courseObj?.subtype || (isCompany ? "company-specific" : "core-engineering"),
  });

  const childModuleEntries = !isModule ? getChildModulesForCategoryPath(entry.path) : [];
  const childModuleMap = new Map(childModuleEntries.map((m) => [m.moduleId, m.path]));

  const rawModules = (courseObj?.modules || []).filter((m) => m.id !== "all");
  const subtopicHints = authoredRecord.moduleSubtopics || {};

  const modules = rawModules.map((mod) => {
    const seoPath = childModuleMap.get(mod.id) || null;
    const hintList = subtopicHints[mod.id] || [];
    const catalogTopics = Array.isArray(mod.subtopics)
      ? mod.subtopics.map((s) => (typeof s === "string" ? s : s?.title)).filter(Boolean)
      : [];
    const mergedSubtopics = Array.from(new Set([...hintList, ...catalogTopics]));
    return {
      id: mod.id,
      title: mod.title,
      description: mod.description,
      round: mod.round || null,
      subtopics: mergedSubtopics,
      seoPath,
      practiceUrl: buildInterviewLaunchUrl(entry, mod.id),
    };
  });

  const relatedInterviews = (entry.relatedPaths || [])
    .map((relPath) => {
      const resolved = resolveInterviewSeoRoute(relPath);
      if (!resolved?.entry) return null;
      return {
        path: resolved.entry.path,
        title: resolved.entry.h1,
        shortTitle: resolved.entry.shortTitle,
        groupLabel: INTERVIEW_GROUP_LABELS[resolved.entry.group] || "Module Deep Dive",
      };
    })
    .filter(Boolean);

  const rubricItems = [
    ...Object.entries(RUBRIC_DESCRIPTIONS).map(([key, description]) => ({
      key,
      label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      scale: "0–4 (0–100%)",
      description,
    })),
    ...(rubricObj?.name && rubricObj?.focus
      ? [
          {
            key: rubricObj.id || "domain_focus",
            label: rubricObj.name,
            scale: "0–4 (0–100%)",
            description: rubricObj.focus,
          },
        ]
      : []),
  ];

  return {
    path: entry.path,
    canonicalUrl: `${BASE_URL}${entry.path}`,
    slug: entry.slug,
    group: entry.group || (parentEntry ? parentEntry.group : "module"),
    groupLabel: INTERVIEW_GROUP_LABELS[entry.group] || (parentEntry ? INTERVIEW_GROUP_LABELS[parentEntry.group] : "Interview Module Deep Dive"),
    subtype: entry.subtype || parentEntry?.subtype || "technical-specializations",
    categoryId: entry.categoryId,
    companyId: entry.companyId || null,
    moduleId: entry.moduleId || null,
    isCompany,
    isModule,
    shortTitle: entry.shortTitle,
    h1: entry.h1,
    metaTitle: entry.metaTitle,
    metaDescription: entry.metaDescription,
    publishedDate: authoredRecord.publishedDate || EDITORIAL_PUBLISHED,
    lastUpdated: authoredRecord.lastUpdated || EDITORIAL_LAST_UPDATED,
    reviewerAttribution: authoredRecord.reviewerAttribution || "PrepSpaces Engineering Curriculum Team",
    breadcrumbs: buildBreadcrumbs(entry, parentEntry),

    // AEO & GEO Extractable Block
    directAnswer: authoredRecord.directAnswer,
    keyTakeaways: authoredRecord.keyTakeaways || [],

    // Structured Sections
    overview: {
      definition: authoredRecord.definition,
      whyImportant: authoredRecord.whyImportant,
      targetAudience: authoredRecord.targetAudience,
      supportedRoles: roles,
      experienceLevels: EXPERIENCE_LEVELS.map((l) => l.label),
      companyGroup: companyProfile?.group || null,
      hiringFocus: companyProfile?.hiringFocus || null,
      disclaimer: isCompany
        ? companyProfile?.simulationDisclaimer ||
          `Independent PrepSpaces practice track tailored to publicly known ${entry.shortTitle} engineering expectations. PrepSpaces has no official affiliation with ${entry.shortTitle}.`
        : null,
    },

    prepLevels: authoredRecord.prepLevels || [],
    conceptDeepDive: authoredRecord.conceptDeepDive || null,
    commonMistakes: authoredRecord.commonMistakes || [],

    modules,
    childModules: childModuleEntries.map((m) => ({
      path: m.path,
      title: m.h1,
      shortTitle: m.shortTitle,
      moduleId: m.moduleId,
    })),

    questions: authoredRecord.questions || [],

    roundsBreakdown:
      authoredRecord.roundsBreakdown ||
      rounds.map((r) => {
        const label = r.label || r.title || r.id;
        return {
          stage: label,
          roundId: r.id,
          focus: r.description || `Assesses ${entry.shortTitle} capabilities under ${label.toLowerCase()} depth.`,
          targetSignal: `Verify ${entry.shortTitle} competence under structured ${label.toLowerCase()} follow-ups.`,
        };
      }),

    mockInterviewGuide: {
      startUrl: buildInterviewLaunchUrl(entry),
      practiceTip: authoredRecord.practiceTip || `Answer Question 1 free before signing in using Voice Mode or Text-Only Mode, then compare your explanation against the model answer and 0–100 (0–4) rubric breakdown.`,
      sessionFormat: "3-question AI sprint (approx. 3 min), with Keep going option up to 5–8 questions by seniority",
      guestTrial: "Question 1 evaluated immediately without login; sign in free with Google or email to continue Q2–Q3 and view your 5-section report",
      modalities: "Spoken Voice Mode (neural TTS + transient speech-to-text, camera optional off by default) or zero-permission Text-Only Mode",
      rubricItems,
      nonAffiliationNote: isCompany
        ? `All questions and evaluations on this page are independently authored PrepSpaces practice simulations and are not endorsed by ${entry.shortTitle}.`
        : null,
    },

    faqs: authoredRecord.faqs || [],

    internalLinks: {
      parentCategory: parentEntry ? { path: parentEntry.path, title: parentEntry.shortTitle, h1: parentEntry.h1 } : null,
      courseRoute: entry.courseRoute || parentEntry?.courseRoute || null,
      conceptHubRoute: entry.conceptHubRoute || parentEntry?.conceptHubRoute || null,
      conceptRoute: entry.conceptRoute || null,
      guideRoutes: DEFAULT_GUIDES_BY_GROUP[entry.group || parentEntry?.group || "core"] || [],
      relatedInterviews,
      startPracticeUrl: buildInterviewLaunchUrl(entry),
    },

    authoritativeSources: entry.sources || [],
  };
}
