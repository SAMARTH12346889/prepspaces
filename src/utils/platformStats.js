import generatedManifest from "../data/generatedManifest.js";
import {
  DEFAULT_SPRINT_QUESTIONS,
  QUESTION_TIME_LIMIT_SECONDS,
  QUESTION_MIN_RESPONSE_SECONDS,
  EXPERIENCE_LEVELS,
} from "../../backend/src/config/interviewTaxonomy.js";

/**
 * Single source of truth for PrepSpaces platform facts, counts, and session rules.
 * Derived directly from generatedManifest.js and backend/src/config/interviewTaxonomy.js
 * so heroes, FAQs, About, scoring explanations, and CTAs never drift or contradict each other.
 */
export const PLATFORM_STATS = {
  // Courses & lessons
  trackCount: generatedManifest.counts.trackCount,
  moduleCount: generatedManifest.counts.moduleCount,

  // Full-course interview tracks (10 of the 14 courses)
  interviewTrackCount: generatedManifest.counts.interviewTrackCount,
  interviewModuleCount: generatedManifest.counts.interviewModuleCount,

  // Specialized interview categories / topics / profiles (SEO directory)
  interviewScenarioCount: generatedManifest.counts.interviewSeoCategoryCount,
  interviewDeepGuideCount: generatedManifest.counts.interviewSeoModuleCount,
  interviewTotalPagesCount: generatedManifest.counts.interviewSeoTotalCount,

  // Concepts & Guides
  conceptCount: generatedManifest.counts.conceptCount,
  conceptCategoryCount: generatedManifest.counts.conceptCategoryCount,
  guideCount: generatedManifest.counts.guideCount,
};

/**
 * Verified session, timing, access, and scoring rules.
 * Synced with backend/src/config/interviewTaxonomy.js and src/Pages/InterviewRoom.jsx.
 */
export const PLATFORM_SESSION_CONFIG = {
  defaultSprintQuestions: DEFAULT_SPRINT_QUESTIONS,
  questionTimeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
  minResponseSec: QUESTION_MIN_RESPONSE_SECONDS,
  experienceLevels: EXPERIENCE_LEVELS.map((lvl) => ({
    id: lvl.id,
    label: lvl.label,
    hint: lvl.hint,
    totalQuestions: lvl.totalQuestions,
    keepGoingQuestions: lvl.keepGoingQuestions,
  })),
  keepGoingMinTotal: Math.min(...EXPERIENCE_LEVELS.map((l) => l.totalQuestions)),
  keepGoingMaxTotal: Math.max(...EXPERIENCE_LEVELS.map((l) => l.totalQuestions)),
  scoringScaleLabel: "0–100 (0–4 per question)",
  guestAccessSummary:
    "Your first question is free—no sign-up required. Sign in afterward to save progress and continue past Question 1.",
  voiceModeSummary:
    "Voice/Video mode checks your microphone and camera before starting. Raw audio and video are not stored persistently.",
  textModeSummary: "Text mode needs no microphone or camera.",
  scoringWeights: [
    { label: "Technical Accuracy", weight: 30, weightLabel: "30%" },
    { label: "Problem-Solving & Reasoning", weight: 25, weightLabel: "25%" },
    { label: "Completeness & Depth", weight: 20, weightLabel: "20%" },
    { label: "Practical Application", weight: 15, weightLabel: "15%" },
    { label: "Communication Clarity", weight: 10, weightLabel: "10%" },
  ],
};

export const PLATFORM_SUMMARY_LINE = `${PLATFORM_STATS.trackCount} courses · ${PLATFORM_STATS.moduleCount} modules · ${PLATFORM_STATS.conceptCount} concepts · ${PLATFORM_STATS.guideCount} guides`;
export const PLATFORM_INTERVIEW_NOTE = `Mock interviews in ${PLATFORM_STATS.interviewTrackCount} of the ${PLATFORM_STATS.trackCount} courses`;

/**
 * Exact 10 core courses with dedicated mock interviews.
 */
export const INTERVIEW_TRACK_IDS = new Set([
  "ai-engineering",
  "system-design",
  "operating-systems",
  "computer-networks",
  "cybersecurity",
  "devops",
  "cloud",
  "machine-learning",
  "data-engineering",
  "blockchain",
]);

export function hasMockInterview(trackId) {
  return INTERVIEW_TRACK_IDS.has(trackId);
}

/**
 * Normalized slug mapping from track ID to canonical course overview URL.
 */
export const TRACK_OVERVIEW_ROUTES = {
  "ai-engineering": "/learning/ai",
  "system-design": "/learning/system-design",
  "operating-systems": "/learning/os",
  "computer-networks": "/learning/networks",
  cybersecurity: "/learning/cybersecurity",
  cloud: "/learning/cloud",
  devops: "/learning/devops",
  blockchain: "/courses/blockchain",
  "data-engineering": "/courses/data-engineering",
  "machine-learning": "/courses/machine-learning",
  "backend-engineering": "/courses/backend-engineering",
  "frontend-engineering": "/courses/frontend-engineering",
  "data-analytics": "/learning/data-analytics",
  "data-science": "/learning/data-science",
};

export const TRACK_MODULE_COUNTS = Object.fromEntries(
  (generatedManifest.tracks || []).map((t) => [t.id, t.moduleCount])
);

export function getTrackModuleCount(trackId) {
  return TRACK_MODULE_COUNTS[trackId] ?? 0;
}

export function normalizeTrackDisplayTitle(title = "") {
  return String(title || "")
    .replace(/\s+(Masterclass|Master Course|Track)\b/gi, "")
    .replace(/\s*&\s*Internet\b/i, "")
    .replace(/\s*&\s*Systems\b/i, "")
    .trim();
}

const GENERIC_MODULE_DESC_RE =
  /^Assesses core engineering concepts, practical implementation, and architectural trade-offs in\b/i;

/**
 * Omit repetitive boilerplate module descriptions when no unique text exists.
 */
export function cleanModuleDescription(description = "") {
  const trimmed = String(description || "").trim();
  if (!trimmed || GENERIC_MODULE_DESC_RE.test(trimmed)) return "";
  return trimmed;
}
