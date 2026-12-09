import {
  PREPSPACES_COURSES,
  ALL_INTERVIEW_CATEGORIES,
  COMPANY_PROFILES,
  getCourseById,
  getModuleById,
  normalizeExperienceLevel,
  toLegacyLevel,
  normalizeDifficulty,
  normalizeRoundId,
} from "../config/courseInterviewConfig.js";
import { INTERVIEW_GUIDES } from "../data/seoContent.js";
import generatedManifest from "../data/generatedManifest.js";

const ROLE_TO_COURSE = {
  backend: "system-design",
  "backend-engineering": "system-design",
  fullstack: "system-design",
  "full-stack": "system-design",
  architect: "system-design",
  "system-design": "system-design",
  systems: "operating-systems",
  os: "operating-systems",
  "operating-systems": "operating-systems",
  network: "computer-networks",
  networks: "computer-networks",
  "computer-networks": "computer-networks",
  security: "cybersecurity",
  cybersecurity: "cybersecurity",
  devops: "devops",
  sre: "devops",
  platform: "devops",
  cloud: "cloud",
  aws: "cloud",
  azure: "cloud",
  gcp: "cloud",
  ai: "ai-engineering",
  "ai-engineering": "ai-engineering",
  genai: "ai-engineering",
  llm: "ai-engineering",
  ml: "machine-learning",
  "machine-learning": "machine-learning",
  "data-science": "machine-learning",
  data: "data-engineering",
  "data-engineering": "data-engineering",
  analytics: "data-engineering",
  "data-analytics": "data-engineering",
  blockchain: "blockchain",
  web3: "blockchain",
  solidity: "blockchain",
  frontend: "system-design",
  "frontend-engineering": "system-design",
  java: "system-design",
};

const ROLE_LABELS = {
  backend: "Backend Engineer",
  "backend-engineering": "Backend Engineer",
  frontend: "Frontend Engineer",
  "frontend-engineering": "Frontend Engineer",
  "system-design": "Systems Architect",
  "ai-engineering": "AI Engineer",
  ai: "AI Engineer",
  ml: "Machine Learning Engineer",
  "machine-learning": "Machine Learning Engineer",
  "data-engineering": "Data Engineer",
  "data-science": "Data Scientist",
  "data-analytics": "Data Analyst",
  "operating-systems": "Systems Engineer",
  os: "Systems Engineer",
  "computer-networks": "Network Engineer",
  networks: "Network Engineer",
  cybersecurity: "Security Engineer",
  devops: "DevOps / SRE Engineer",
  cloud: "Cloud Architect",
  blockchain: "Blockchain Engineer",
  java: "Java Backend Engineer",
};

const TOPIC_TO_GUIDE_SLUG = {
  "system-design": "software-engineering-interview-guide",
  "operating-systems": "technical-interview-preparation-roadmap",
  os: "technical-interview-preparation-roadmap",
  "computer-networks": "technical-interview-preparation-roadmap",
  networks: "technical-interview-preparation-roadmap",
  "ai-engineering": "ai-interview-preparation-guide",
  ai: "ai-interview-preparation-guide",
  "machine-learning": "ai-interview-preparation-guide",
  cybersecurity: "technical-interview-preparation-roadmap",
  devops: "software-engineering-interview-guide",
  cloud: "software-engineering-interview-guide",
  "data-engineering": "software-engineering-interview-guide",
  blockchain: "software-engineering-interview-guide",
  "backend-engineering": "software-engineering-interview-guide",
  backend: "software-engineering-interview-guide",
  "frontend-engineering": "software-engineering-interview-guide",
  frontend: "software-engineering-interview-guide",
  java: "interview-questions-for-freshers",
  "data-analytics": "interview-questions-for-freshers",
  "data-science": "ai-mock-interview-scoring-rubric",
};

const TRACK_ROUTE_META = (generatedManifest.tracks || []).reduce((acc, track) => {
  acc[track.id] = track;
  return acc;
}, {});

function normalizeToken(val = "") {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findMatchingModule(course, rawTopic) {
  if (!course || !rawTopic) return null;
  const norm = normalizeToken(rawTopic);
  if (!norm || norm === "all" || norm === "general") return null;

  const byExactId = course.modules.find(
    (m) => String(m.id).toLowerCase() === norm || normalizeToken(m.slug) === norm
  );
  if (byExactId) return byExactId;

  const tokens = norm.split("-").filter((t) => t.length >= 3);
  if (tokens.length === 0) return null;

  let bestMod = null;
  let bestScore = 0;
  for (const mod of course.modules) {
    if (mod.id === "all") continue;
    const haystack = `${normalizeToken(mod.slug)} ${normalizeToken(mod.title)}`;
    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += tok.length;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMod = mod;
    }
  }
  return bestScore > 0 ? bestMod : null;
}

export function normalizeCourseId(rawCourse = "") {
  const norm = normalizeToken(rawCourse);
  if (!norm) return "";
  if (PREPSPACES_COURSES.some((c) => c.id === norm)) return norm;
  if (ALL_INTERVIEW_CATEGORIES.some((c) => c.id === norm)) return norm;
  if (norm === "company-specific") return "company-specific";
  if (COMPANY_PROFILES.some((comp) => comp.id === norm || comp.id === norm.replace(/^company-/, ""))) {
    return "company-specific";
  }
  return ROLE_TO_COURSE[norm] || "";
}

export function parseInterviewPrefillParams(search = "") {
  const params = new URLSearchParams(search || "");
  const rawTopic = (params.get("topic") || "").trim();
  const rawRole = (params.get("role") || "").trim();
  const rawCategory = (params.get("category") || "").trim();
  const rawCourse = (params.get("course") || rawCategory || "").trim();
  const rawCompany = (params.get("company") || "").trim();
  const rawModule = (params.get("module") || "").trim();
  const rawSubtopic = (params.get("subtopic") || "").trim();
  const rawLevel = normalizeToken(params.get("experience") || params.get("level") || "");
  const rawDifficulty = normalizeDifficulty(params.get("difficulty") || "");
  const rawRound = normalizeRoundId(params.get("round") || "");
  const rawMode = normalizeToken(params.get("mode") || "");
  const rawQuestion = (params.get("q") || params.get("question") || "").trim();
  const resumeGuest = params.get("resumeGuest") === "1";

  const explicitCompNorm = normalizeToken(rawCompany || rawCourse || rawTopic).replace(/^company-/, "");
  const matchedCompany = COMPANY_PROFILES.find(
    (c) => c.id === explicitCompNorm || normalizeToken(c.name) === explicitCompNorm
  );

  const roleCourse = normalizeCourseId(rawRole);
  const directCourse = normalizeCourseId(rawCourse);
  const topicAsCourse = normalizeCourseId(rawTopic);

  let resolvedCourseId = matchedCompany
    ? "company-specific"
    : directCourse || roleCourse || topicAsCourse || "ai-engineering";
  let companyId = matchedCompany ? matchedCompany.id : resolvedCourseId === "company-specific" ? COMPANY_PROFILES[0].id : null;
  let resolvedCourse = getCourseById(resolvedCourseId, companyId);
  let matchedModule = findMatchingModule(resolvedCourse, rawModule || rawTopic);

  // If topic mentions a specific module across another course (e.g. ?topic=caching&role=backend)
  // keep explicit course if module found inside it, else scan all courses for matching module
  if (!matchedModule && rawTopic && !topicAsCourse && !matchedCompany) {
    for (const course of ALL_INTERVIEW_CATEGORIES) {
      const candidate = findMatchingModule(course, rawTopic);
      if (candidate) {
        matchedModule = candidate;
        if (!directCourse) {
          resolvedCourseId = course.id;
          resolvedCourse = course;
        }
        break;
      }
    }
  }

  const experienceLevel = normalizeExperienceLevel(rawLevel || "intermediate");
  const level = toLegacyLevel(experienceLevel);

  const mode = rawMode === "text" || rawMode === "typed" ? "text" : rawMode === "voice" ? "voice" : null;
  const roleKey = normalizeToken(rawRole || rawCourse || resolvedCourseId);
  const roleLabel =
    rawRole ||
    ROLE_LABELS[roleKey] ||
    ROLE_LABELS[resolvedCourseId] ||
    (resolvedCourse?.roles && resolvedCourse.roles[0]) ||
    "Software Engineer";
  const topicLabel = matchedModule
    ? matchedModule.title.replace(/^M\d+:\s*/i, "")
    : rawTopic
    ? rawTopic.replace(/[-_]+/g, " ")
    : resolvedCourse.title;

  return {
    hasPrefill: Boolean(rawTopic || rawRole || rawCourse || rawCompany || rawModule || rawSubtopic || rawQuestion || rawMode),
    courseId: resolvedCourse.id,
    subtype: resolvedCourse.subtype || "core-engineering",
    companyId,
    courseTitle: resolvedCourse.title,
    moduleId: matchedModule?.id || "all",
    moduleTitle: matchedModule?.title || getModuleById(resolvedCourse.id, "all", companyId)?.title || resolvedCourse.title,
    subtopicId: rawSubtopic || null,
    level,
    experienceLevel,
    difficulty: rawDifficulty,
    interviewRound: rawRound,
    mode,
    roleLabel,
    topicLabel,
    promptFocusQuestion: rawQuestion,
    resumeGuest,
    rawQuery: params.toString(),
  };
}

export function buildInterviewUrl({
  target = "/interview",
  topic = "",
  role = "",
  course = "",
  company = "",
  moduleId = "",
  subtopicId = "",
  level = "",
  difficulty = "",
  round = "",
  mode = "",
  question = "",
} = {}) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (role) params.set("role", role);
  if (course) params.set("course", course);
  if (company) params.set("company", company);
  if (moduleId && moduleId !== "all") params.set("module", moduleId);
  if (subtopicId) params.set("subtopic", subtopicId);
  if (level) params.set("level", level);
  if (difficulty && difficulty !== "adaptive") params.set("difficulty", difficulty);
  if (round && round !== "all") params.set("round", round);
  if (mode) params.set("mode", mode);
  if (question) params.set("q", String(question).slice(0, 220));
  const qs = params.toString();
  return qs ? `${target}?${qs}` : target;
}

export function resolveTrackIdFromPathname(pathname = "/") {
  const clean = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  const parts = clean.split("/").filter(Boolean);
  if (parts.length < 2) return null;

  const seg = parts[1];
  const segMap = {
    os: "operating-systems",
    "operating-systems": "operating-systems",
    networks: "computer-networks",
    "computer-networks": "computer-networks",
    "system-design": "system-design",
    cybersecurity: "cybersecurity",
    cloud: "cloud",
    devops: "devops",
    ai: "ai-engineering",
    "ai-engineering": "ai-engineering",
    "generative-ai": "ai-engineering",
    blockchain: "blockchain",
    "data-engineering": "data-engineering",
    "machine-learning": "machine-learning",
    "backend-engineering": "backend-engineering",
    "frontend-engineering": "frontend-engineering",
    "data-analytics": "data-analytics",
    "data-science": "data-science",
  };
  return segMap[seg] || null;
}

export function getRelatedGuidesForTopic(trackId = "ai-engineering") {
  const preferredSlug = TOPIC_TO_GUIDE_SLUG[trackId] || "ai-interview-preparation-guide";
  const primary = INTERVIEW_GUIDES.find((g) => g.slug === preferredSlug);
  const secondary = INTERVIEW_GUIDES.find((g) => g.slug === "how-ai-mock-interviews-work");
  const fallback = INTERVIEW_GUIDES.find((g) => g.slug === "technical-interview-preparation-roadmap");
  const picks = [primary, secondary, fallback, ...INTERVIEW_GUIDES].filter(Boolean);
  const seen = new Set();
  return picks.filter((g) => {
    if (seen.has(g.slug)) return false;
    seen.add(g.slug);
    return true;
  }).slice(0, 2);
}

export function getTrackOverviewInfo(trackId) {
  return TRACK_ROUTE_META[trackId] || null;
}

export function getRoleLabelForTopic(topic = "") {
  const key = normalizeToken(topic);
  return ROLE_LABELS[key] || "Software Engineer";
}
