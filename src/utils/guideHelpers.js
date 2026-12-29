/**
 * Lightweight zero-catalog guide lookup helper.
 * Extracted from interviewParams.js so ConceptDetail and ConceptCategoryHub do not pull
 * the ~239 KB decoded courseInterviewConfig / expandedInterviewCatalog bundle.
 */
import { INTERVIEW_GUIDES } from "../data/seoContent.js";

export const TOPIC_TO_GUIDE_SLUG = {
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

export function getRelatedGuidesForTopic(trackId = "ai-engineering") {
  const preferredSlug = TOPIC_TO_GUIDE_SLUG[trackId] || "ai-interview-preparation-guide";
  const primary = INTERVIEW_GUIDES.find((g) => g.slug === preferredSlug);
  const secondary = INTERVIEW_GUIDES.find((g) => g.slug === "how-ai-mock-interviews-work");
  const fallback = INTERVIEW_GUIDES.find((g) => g.slug === "technical-interview-preparation-roadmap");
  const picks = [primary, secondary, fallback, ...INTERVIEW_GUIDES].filter(Boolean);
  const seen = new Set();
  return picks
    .filter((g) => {
      if (seen.has(g.slug)) return false;
      seen.add(g.slug);
      return true;
    })
    .slice(0, 2);
}
