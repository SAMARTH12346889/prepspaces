/**
 * Adaptive AI Interview Engine (Phase 1) for PrepSpaces Backend
 *
 * Responsibilities (kept strictly inside the existing Hono / Cloudflare Workers architecture):
 * A. Interview Blueprint Builder: derives competency priorities, expected depth, target concepts,
 *    and coverage tracking from existing role / course / experience / difficulty configuration.
 * B. Structured Output Validator & Normalizer: validates answer_quality, knowledge_gaps,
 *    misconceptions, confidence, and adaptive_decision returned by the single evaluation LLM call.
 * C. Adaptive Decision Engine: maps evaluated answers (strong / partially_correct / weak / incorrect)
 *    to structured decisions (increase_difficulty / targeted_follow_up / foundation_probe /
 *    next_competency / complete_session) while strictly enforcing backend limits:
 *      - max 1 follow-up per original question
 *      - consumes existing question slot (never adds extra Q4 or extends duration)
 *      - never repeats already asked questions or tested knowledge gaps
 *      - safe fallback when LLM output is missing, invalid, duplicate, or unavailable
 * D. Competency-Aware Next Question Selection: prefers untested high-priority blueprint competencies
 *    when advancing to the next fresh question.
 */

import {
  normalizeQuestionText,
  computeQuestionFingerprint,
  computeQuestionSimilarity,
  isQuestionDuplicateOrSimilar,
  tokenizeSemantic,
} from "./aiQuestionGenerator.js";
import {
  ANSWER_STATUS,
  detectQuestionEchoSubmission,
} from "./scoringRubrics.js";
import { normalizeExperienceLevel } from "../config/interviewTaxonomy.js";

export const ALLOWED_ANSWER_QUALITIES = new Set([
  "strong",
  "partially_correct",
  "weak",
  "incorrect",
  "unanswered",
]);

export const ALLOWED_ADAPTIVE_ACTIONS = new Set([
  "increase_difficulty",
  "targeted_follow_up",
  "foundation_probe",
  "next_competency",
  "complete_session",
]);

export const ALLOWED_NEXT_QUESTION_TYPES = new Set([
  "follow_up",
  "deeper",
  "foundation_probe",
  "next_competency",
]);

const DIFFICULTY_LADDER = ["easy", "medium", "hard", "expert"];

const ROLE_COMPETENCY_TEMPLATES = [
  {
    match: /\b(backend|server|api|node|spring|django|fastapi|go|rust|java developer|python developer)\b/i,
    competencies: [
      { id: "programming_fundamentals", name: "Programming Fundamentals", concepts: ["memory model", "concurrency", "error semantics", "language idioms"] },
      { id: "data_structures_algorithms", name: "Data Structures & Algorithms", concepts: ["time complexity", "space complexity", "hash maps", "trees and graphs"] },
      { id: "database_concepts", name: "Database Concepts", concepts: ["indexing", "ACID transactions", "isolation levels", "normalization"] },
      { id: "sql_query_optimization", name: "SQL & Query Optimization", concepts: ["execution plans", "composite indexes", "joins", "N+1 queries"] },
      { id: "api_design", name: "API Design", concepts: ["REST contracts", "idempotency", "pagination", "authentication and authorization"] },
      { id: "backend_architecture", name: "Backend Architecture", concepts: ["caching", "queues", "service boundaries", "consistency"] },
      { id: "performance_scalability", name: "Performance & Scalability", concepts: ["horizontal scaling", "bottlenecks", "rate limiting", "latency tail"] },
      { id: "error_handling_reliability", name: "Error Handling & Reliability", concepts: ["retries", "timeouts", "circuit breakers", "observability"] },
    ],
  },
  {
    match: /\b(frontend|react|vue|angular|next|svelte|ui|web developer)\b/i,
    competencies: [
      { id: "javascript_fundamentals", name: "JavaScript & Browser Fundamentals", concepts: ["event loop", "closures", "async promises", "DOM rendering"] },
      { id: "component_architecture", name: "Component & State Architecture", concepts: ["reactivity", "state ownership", "memoization", "lifecycle"] },
      { id: "performance_cwv", name: "Frontend Performance & Web Vitals", concepts: ["LCP/INP/CLS", "bundle splitting", "hydration", "caching"] },
      { id: "accessibility_semantics", name: "Accessibility & Semantic HTML", concepts: ["ARIA", "keyboard navigation", "focus management", "contrast"] },
      { id: "data_fetching_resilience", name: "Data Fetching & Error Handling", concepts: ["stale state", "race conditions", "optimistic updates", "error boundaries"] },
    ],
  },
  {
    match: /\b(ai engineer|machine learning|ml engineer|llm|genai|data scientist)\b/i,
    competencies: [
      { id: "ml_fundamentals", name: "ML Fundamentals & Trade-offs", concepts: ["bias-variance", "regularization", "evaluation metrics", "generalization"] },
      { id: "neural_transformers", name: "Deep Learning & Transformers", concepts: ["attention", "backpropagation", "KV cache", "tokenization"] },
      { id: "retrieval_rag", name: "RAG & Retrieval Architecture", concepts: ["embeddings", "chunking", "hybrid search", "reranking"] },
      { id: "agents_reliability", name: "Agents, Evaluation & Safety", concepts: ["structured output", "guardrails", "prompt injection", "eval harnesses"] },
      { id: "inference_scalability", name: "Serving, Cost & Scalability", concepts: ["batching", "quantization", "latency TTFT", "observability"] },
    ],
  },
  {
    match: /\b(data engineer|database|dba|sql)\b/i,
    competencies: [
      { id: "data_modeling", name: "Data Modeling & Schema Design", concepts: ["normalization", "partitioning", "schema evolution", "constraints"] },
      { id: "indexing_optimization", name: "Indexing & Query Tuning", concepts: ["B-tree", "composite index", "query planner", "write overhead"] },
      { id: "transactions_concurrency", name: "Transactions & Concurrency", concepts: ["ACID", "MVCC", "locking", "isolation levels"] },
      { id: "replication_reliability", name: "Replication, Sharding & Recovery", concepts: ["WAL", "replication lag", "sharding keys", "backup/restore"] },
    ],
  },
];

const EXPERIENCE_DEPTH_EXPECTATIONS = {
  beginner: "Core definitions, clear mental models, simple practical usage, and basic trade-offs.",
  intermediate: "Underlying mechanisms, practical trade-offs, common pitfalls, and real-world debugging.",
  advanced: "Scalability limits, edge cases, failure modes, performance tuning, and architecture trade-offs.",
  expert: "Deep internals, quantitative constraints, multi-component trade-offs, migration and resilience.",
};

function cleanString(value, maxLen = 280) {
  return String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

const PLACEHOLDER_NON_ITEMS = new Set([
  "none",
  "none significant",
  "none identified",
  "none noted",
  "n/a",
  "na",
  "nil",
  "no gap",
  "no gaps",
  "no major gaps",
  "no significant gaps",
  "no misconceptions",
  "no major misconceptions",
  "nothing",
]);

function isPlaceholderItem(text = "") {
  const norm = String(text || "").toLowerCase().replace(/[.!?,;:]+$/g, "").trim();
  if (!norm || PLACEHOLDER_NON_ITEMS.has(norm)) return true;
  if (norm.length <= 56 && /^(none|no|nothing|n\/a)\b(?:\s+(?:significant|major|additional|real|notable|specific|further|other|clear|obvious|beyond|missing|gaps?|misconceptions?|issues?|concerns?|concepts?|identified|noted|found|applicable|needed|to\s+note|at\s+all)){1,6}$/i.test(norm)) {
    return true;
  }
  return false;
}

function cleanStringArray(value, maxItems = 5, maxLen = 180, { dropPlaceholders = false } = {}) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    const cleaned = cleanString(typeof item === "string" ? item : item?.text || item?.concept || "", maxLen);
    if (!cleaned) continue;
    if (dropPlaceholders && isPlaceholderItem(cleaned)) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

function normalizeCompetencyId(name = "") {
  return String(name || "general_competency")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64) || "general_competency";
}

function difficultyRank(diff = "medium") {
  const idx = DIFFICULTY_LADDER.indexOf(String(diff || "medium").toLowerCase());
  return idx >= 0 ? idx : 1;
}

/**
 * Adjusts difficulty tier based on adaptive decision while respecting
 * configured interview difficulty and experience-level bounds.
 */
export function resolveAdaptiveDifficulty({
  currentDifficulty = "medium",
  slotDifficulty = "medium",
  action = "next_competency",
  configuredDifficulty = "adaptive",
  experienceLevel = "intermediate",
} = {}) {
  const normConfigured = String(configuredDifficulty || "adaptive").toLowerCase();
  const normExp = normalizeExperienceLevel(experienceLevel);

  // Explicit difficulty cap: allow stepping down for weak probes or up within reason,
  // never leaping from beginner/easy straight to expert.
  const maxRankByExp =
    normExp === "beginner" ? 1 : normExp === "intermediate" ? 2 : 3;
  const maxRank =
    normConfigured !== "adaptive" && DIFFICULTY_LADDER.includes(normConfigured)
      ? Math.min(maxRankByExp, Math.max(difficultyRank(normConfigured), difficultyRank(currentDifficulty)))
      : maxRankByExp;

  const baseRank = difficultyRank(currentDifficulty || slotDifficulty || "medium");

  if (action === "increase_difficulty") {
    if (normConfigured !== "adaptive" && DIFFICULTY_LADDER.includes(normConfigured)) {
      // Keep within configured explicit difficulty tier when explicitly locked,
      // relying on deeper concept exploration rather than violating difficulty config.
      return DIFFICULTY_LADDER[Math.min(maxRank, Math.max(baseRank, difficultyRank(normConfigured)))];
    }
    return DIFFICULTY_LADDER[Math.min(maxRank, baseRank + 1)];
  }

  if (action === "foundation_probe") {
    return DIFFICULTY_LADDER[Math.max(0, Math.min(baseRank, difficultyRank(slotDifficulty)) - 1)];
  }

  if (action === "targeted_follow_up") {
    return slotDifficulty || currentDifficulty || "medium";
  }

  return slotDifficulty || currentDifficulty || "medium";
}

/**
 * A. Interview Blueprint Builder
 * Builds a flexible competency blueprint (NOT a rigid question script) from the existing
 * role, course/module, experience level, difficulty, round, and allocated question budget.
 */
export function buildInterviewBlueprint({
  courseObj = null,
  moduleId = "all",
  role = "",
  experienceLevel = "intermediate",
  difficulty = "adaptive",
  interviewRound = "technical",
  questionBudget = 3,
  questions = [],
} = {}) {
  const normExp = normalizeExperienceLevel(experienceLevel);
  const normDiff = String(difficulty || "adaptive").toLowerCase();
  const safeRole = cleanString(role || courseObj?.title || "Software Engineer", 80);
  const competencyMap = new Map();

  const registerCompetency = (entry, priority) => {
    const id = normalizeCompetencyId(entry.id || entry.name);
    if (!id) return;
    if (competencyMap.has(id)) {
      const existing = competencyMap.get(id);
      existing.priority = Math.min(existing.priority, priority);
      for (const c of entry.concepts || []) {
        if (existing.targetConcepts.length < 8 && !existing.targetConcepts.includes(c)) {
          existing.targetConcepts.push(c);
        }
      }
      return;
    }
    competencyMap.set(id, {
      id,
      name: cleanString(entry.name || entry.id, 100),
      moduleId: entry.moduleId || null,
      priority,
      targetConcepts: cleanStringArray(entry.concepts || [], 8, 80),
      status: "untested",
      timesTested: 0,
      demonstratedConcepts: [],
      knowledgeGaps: [],
    });
  };

  // 1. Prioritize explicitly selected module if not "all"
  const modules = Array.isArray(courseObj?.modules)
    ? courseObj.modules.filter((m) => m && m.id && m.id !== "all")
    : [];

  if (moduleId && moduleId !== "all") {
    const selectedMod = modules.find((m) => m.id === moduleId || m.slug === moduleId);
    if (selectedMod) {
      const subConcepts = Array.isArray(selectedMod.subtopics)
        ? selectedMod.subtopics.map((s) => (typeof s === "string" ? s : s?.title)).filter(Boolean)
        : [];
      registerCompetency(
        {
          id: selectedMod.slug || selectedMod.id,
          name: selectedMod.title,
          moduleId: selectedMod.id,
          concepts: subConcepts,
        },
        1
      );
    }
  }

  // 2. Register competencies from pre-allocated questions' topics/modules
  (Array.isArray(questions) ? questions : []).forEach((q, idx) => {
    if (!q) return;
    registerCompetency(
      {
        id: q.moduleId && q.moduleId !== "all" ? q.moduleId : q.topic || q.subtopic,
        name: q.moduleTitle || q.topic || q.subtopic || `Competency ${idx + 1}`,
        moduleId: q.moduleId || null,
        concepts: [
          ...(Array.isArray(q.keywords) ? q.keywords : []),
          ...(q.subtopic ? [q.subtopic] : []),
        ],
      },
      moduleId && moduleId !== "all" ? 2 + idx : 1 + idx
    );
  });

  // 3. Supplement with role-level competencies when interviewing broadly
  const roleSearchStr = `${safeRole} ${courseObj?.id || ""} ${courseObj?.title || ""} ${courseObj?.subtype || ""}`;
  const matchedTemplate = ROLE_COMPETENCY_TEMPLATES.find((tpl) => tpl.match.test(roleSearchStr));
  if (matchedTemplate && (!moduleId || moduleId === "all")) {
    matchedTemplate.competencies.forEach((comp, idx) => {
      registerCompetency(comp, 2 + idx);
    });
  }

  // 4. Add remaining course modules as lower-priority coverage candidates
  modules.slice(0, 10).forEach((mod, idx) => {
    const subConcepts = Array.isArray(mod.subtopics)
      ? mod.subtopics.map((s) => (typeof s === "string" ? s : s?.title)).filter(Boolean)
      : [];
    registerCompetency(
      {
        id: mod.slug || mod.id,
        name: mod.title,
        moduleId: mod.id,
        concepts: subConcepts,
      },
      5 + idx
    );
  });

  // Ensure at least one competency exists even for minimal custom courses
  if (competencyMap.size === 0) {
    registerCompetency(
      {
        id: courseObj?.id || "core_competency",
        name: courseObj?.title || safeRole,
        concepts: ["core concepts", "practical application", "trade-offs", "failure modes"],
      },
      1
    );
  }

  const competencies = [...competencyMap.values()]
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 12);

  return {
    version: "1.0",
    role: safeRole,
    courseId: courseObj?.id || null,
    moduleId: moduleId || "all",
    experienceLevel: normExp,
    targetDifficulty: normDiff,
    interviewRound: cleanString(interviewRound || "technical", 40),
    expectedDepth: EXPERIENCE_DEPTH_EXPECTATIONS[normExp] || EXPERIENCE_DEPTH_EXPECTATIONS.intermediate,
    questionBudget: Math.max(1, Number(questionBudget) || 3),
    competencies,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/**
 * Updates blueprint competency coverage after an answer evaluation and adaptive decision.
 */
export function updateBlueprintAfterEvaluation(blueprint, question = {}, evaluation = {}, adaptiveDecision = null) {
  if (!blueprint || !Array.isArray(blueprint.competencies)) return blueprint;

  const targetKeys = [
    adaptiveDecision?.target_competency ? normalizeCompetencyId(adaptiveDecision.target_competency) : "",
    question?.moduleId && question.moduleId !== "all" ? normalizeCompetencyId(question.moduleId) : "",
    question?.topic ? normalizeCompetencyId(question.topic) : "",
  ].filter(Boolean);

  const quality = normalizeAnswerQuality(evaluation?.answer_quality, evaluation);
  const nextCompetencies = blueprint.competencies.map((comp) => {
    const compId = normalizeCompetencyId(comp.id);
    const modMatch = comp.moduleId && question?.moduleId && comp.moduleId === question.moduleId;
    const keyMatch = targetKeys.includes(compId) || targetKeys.includes(normalizeCompetencyId(comp.name));
    if (!modMatch && !keyMatch) return comp;

    const demonstrated = cleanStringArray(
      [...(comp.demonstratedConcepts || []), ...(evaluation?.strengths || [])],
      6,
      140
    );
    const gaps = cleanStringArray(
      [...(comp.knowledgeGaps || []), ...(evaluation?.knowledge_gaps || evaluation?.missing_concepts || [])],
      6,
      140
    );
    const newStatus =
      quality === "strong"
        ? "strong"
        : quality === "partially_correct"
        ? comp.status === "strong" ? "strong" : "partial"
        : quality === "weak" || quality === "incorrect" || quality === "unanswered"
        ? comp.status === "strong" ? "partial" : "gap"
        : comp.status;

    return {
      ...comp,
      status: newStatus,
      timesTested: (comp.timesTested || 0) + 1,
      demonstratedConcepts: demonstrated,
      knowledgeGaps: gaps,
    };
  });

  return {
    ...blueprint,
    competencies: nextCompetencies,
    updatedAt: Date.now(),
  };
}

function hasAffirmativeCoreEvidence(evaluation = {}, { hasMisconceptions = false, score100 = null, rating04 = null } = {}) {
  if (hasMisconceptions) return false;
  if (rating04 !== null && rating04 < 1) return false;
  if (score100 !== null && score100 < 18) return false;
  if (
    evaluation?.evaluatedBy === "clarification-detector" ||
    evaluation?.evaluatedBy === "offtopic-filter" ||
    evaluation?.evaluatedBy === "skipped-filter" ||
    evaluation?.evaluatedBy === "rubric-fallback" ||
    evaluation?.evaluatedBy === "timer-expired-filter" ||
    evaluation?.evaluatedBy === "question-echo-guard"
  ) {
    return false;
  }

  const reasoning = cleanString(evaluation?.reasoning || evaluation?.feedback || "", 400);
  const strengths = cleanStringArray(evaluation?.strengths || [], 5, 180, { dropPlaceholders: true })
    .filter((s) => !/\b(unfamiliarity|uncertainty|honest(?:ly)?\s+acknowledg|don'?t\s+know|not\s+sure)\b/i.test(s));
  if (!reasoning && strengths.length === 0) return false;

  const negativeSignals =
    /\b(incorrect|wrong|false|inaccurate|misconception|contradict|confus(?:ed|es|ing)|fails?\s+to\s+understand|no\s+understanding|lack(?:s|ing)?\s+(?:basic|core|fundamental)\s+understanding|off[- ]topic|not\s+sure|don'?t\s+know|unfamiliarity|uncertainty)\b/i;
  if (negativeSignals.test(reasoning)) return false;

  const affirmativeSignals =
    /\b(acknowledges?|understands?|correctly\s+(?:identifies?|notes?|explains?|states?|mentions?)|accurately\s+(?:identifies?|notes?|explains?|states?)|identifies?\s+the\s+(?:basic|core|main|primary)|mentions?\s+that|avoids?\s+full\s+(?:table\s+)?scans?)\b/i;
  const omissionOnlySignals =
    /\b(omits?|lacks?\s+(?:all\s+)?(?:detailed|technical|required|specific|depth)|missing|does\s+not\s+(?:explain|mention|cover|detail|discuss)|without\s+(?:explaining|detailing|mentioning|covering)|brief|limited|incomplete|high[- ]level|no\s+detail)\b/i;

  const hasCoreCredit = strengths.length > 0 || affirmativeSignals.test(reasoning);
  const shortfallIsOmission = !reasoning || omissionOnlySignals.test(reasoning);
  return hasCoreCredit && shortfallIsOmission;
}

/**
 * Classifies answer quality from explicit LLM value (validated) or normalized evaluation signals.
 * Ensures meaning/correctness governs the band rather than mere answer length or keywords.
 */
export function normalizeAnswerQuality(rawQuality, evaluation = {}) {
  const status = evaluation?.answer_status;
  if (status === ANSWER_STATUS.UNANSWERED || status === ANSWER_STATUS.TIMED_OUT || evaluation?.is_question_echo) {
    return "unanswered";
  }

  const score100 = typeof evaluation?.score_100 === "number" ? evaluation.score_100 : null;
  const rating04 = typeof evaluation?.rating_0_4 === "number" ? evaluation.rating_0_4 : null;
  const normalizedRaw = typeof rawQuality === "string" ? rawQuality.trim().toLowerCase().replace(/[\s-]+/g, "_") : "";
  const gaps = cleanStringArray(evaluation?.knowledge_gaps || evaluation?.missing_concepts || [], 6, 180, { dropPlaceholders: true });
  const hasGaps = gaps.length > 0;
  const misconceptions = cleanStringArray(evaluation?.misconceptions || [], 4, 180, { dropPlaceholders: true });
  const hasMisconceptions = misconceptions.length > 0;

  if (ALLOWED_ANSWER_QUALITIES.has(normalizedRaw)) {
    // Hard sanity guards: keep answer_quality, numeric score, and misconceptions mutually consistent
    if (normalizedRaw === "strong") {
      if ((score100 !== null && score100 < 65) || (rating04 !== null && rating04 <= 1)) {
        return score100 !== null && score100 >= 40 ? "partially_correct" : "weak";
      }
      if (score100 !== null && score100 < 75 && hasMisconceptions) {
        return "partially_correct";
      }
    }
    if (normalizedRaw === "partially_correct") {
      if ((score100 !== null && score100 < 25) || (rating04 !== null && rating04 === 0)) {
        if (hasAffirmativeCoreEvidence(evaluation, { hasMisconceptions, score100, rating04 })) {
          return "partially_correct";
        }
        return score100 !== null && score100 <= 12 ? "incorrect" : "weak";
      }
      if (score100 !== null && score100 >= 80 && !hasMisconceptions) {
        return "strong";
      }
      if (score100 !== null && score100 >= 75 && !hasGaps && !hasMisconceptions) {
        return "strong";
      }
    }
    if (normalizedRaw === "weak" || normalizedRaw === "incorrect") {
      if (score100 !== null && score100 >= 75 && !hasMisconceptions) {
        return score100 >= 80 ? "strong" : "partially_correct";
      }
      if (normalizedRaw === "weak" && score100 !== null && score100 >= 45 && !hasMisconceptions) {
        return "partially_correct";
      }
      if (
        normalizedRaw === "weak" &&
        hasAffirmativeCoreEvidence(evaluation, { hasMisconceptions, score100, rating04 })
      ) {
        return "partially_correct";
      }
      if (normalizedRaw === "weak" && rating04 === 0 && score100 !== null && score100 <= 12) {
        return "incorrect";
      }
    }
    if (normalizedRaw === "unanswered" && score100 !== null && score100 > 20) {
      return "weak";
    }
    return normalizedRaw;
  }

  // Deterministic mapping from normalized evaluation signals
  if (evaluation?.evaluatedBy === "offtopic-filter") return "incorrect";
  if (evaluation?.evaluatedBy === "clarification-detector") return "weak";

  const hasStrengths = Array.isArray(evaluation?.strengths) && evaluation.strengths.length > 0;

  if (score100 !== null) {
    if (score100 >= 80 && !hasMisconceptions) return "strong";
    if (score100 >= 70 && !hasGaps && !hasMisconceptions) return "strong";
    if (score100 >= 40) return "partially_correct";
    if (score100 >= 20 || (hasStrengths && score100 > 12)) return "weak";
    return "incorrect";
  }

  if (rating04 !== null) {
    if (rating04 >= 4 || (rating04 === 3 && !hasGaps && !hasMisconceptions)) return "strong";
    if (rating04 >= 2) return "partially_correct";
    if (rating04 === 1) return "weak";
    return "incorrect";
  }

  return "partially_correct";
}

function defaultActionForQuality(answerQuality) {
  switch (answerQuality) {
    case "strong":
      return "increase_difficulty";
    case "partially_correct":
      return "targeted_follow_up";
    case "weak":
    case "incorrect":
      return "foundation_probe";
    case "unanswered":
    default:
      return "next_competency";
  }
}

function defaultQuestionTypeForAction(action) {
  switch (action) {
    case "increase_difficulty":
      return "deeper";
    case "targeted_follow_up":
      return "follow_up";
    case "foundation_probe":
      return "foundation_probe";
    default:
      return "next_competency";
  }
}

function normalizeConfidence(rawConfidence, fallback = 0.72) {
  const num = Number(rawConfidence);
  if (!Number.isFinite(num)) return fallback;
  return Number(Math.max(0, Math.min(1, num)).toFixed(2));
}

export function sanitizeProposedQuestionText(rawText) {
  if (typeof rawText !== "string") return "";
  let cleaned = rawText
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_#]/g, "")
    // Remove literal trailing escaped quotes or backslashes (e.g. ?\" or ?\\)
    .replace(/(?:\\+["'”’])+$/g, "")
    .replace(/\\+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  // Unwrap enclosing matching quotes around the entire question
  while (
    cleaned.length >= 2 &&
    ((cleaned.startsWith('"') && cleaned.endsWith('"')) ||
      (cleaned.startsWith("'") && cleaned.endsWith("'")) ||
      (cleaned.startsWith("“") && cleaned.endsWith("”")))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  // Remove stray trailing quotes/backslashes immediately following valid terminal punctuation
  cleaned = cleaned
    .replace(/([?!.])\s*(?:\\+["'”’]|["'”’\\])+$/g, "$1")
    .replace(/\\+$/g, "")
    .trim();
  // If an odd/unmatched double quote still remains at the very end, strip only that trailing quote
  const doubleQuoteCount = (cleaned.match(/"/g) || []).length;
  if (doubleQuoteCount % 2 === 1 && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(0, -1).trim();
  }
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  if (cleaned.length < 12 || cleaned.length > 500) return "";
  return cleaned;
}

/**
 * Validates whether a proposed adaptive question text is safe, non-duplicate, non-echo,
 * and reasonably relevant to the interview session.
 */
export function validateAdaptiveQuestionText({
  text,
  originalQuestion = {},
  previouslyAsked = [],
  role = "",
  courseTitle = "",
  similarityThreshold = 0.48,
} = {}) {
  const cleaned = sanitizeProposedQuestionText(text);
  if (!cleaned) {
    return { valid: false, reason: "invalid_or_empty_question_text", text: "" };
  }

  // Must not simply echo or lightly reword the original question
  if (originalQuestion && (originalQuestion.questionText || originalQuestion.question)) {
    const echoCheck = detectQuestionEchoSubmission(cleaned, originalQuestion);
    if (echoCheck.isEcho) {
      return { valid: false, reason: "rephrased_original_question", text: "" };
    }
    const origText = originalQuestion.questionText || originalQuestion.question || "";
    const simToOrig = computeQuestionSimilarity(cleaned, origText);
    if (simToOrig >= 0.72) {
      return { valid: false, reason: "too_similar_to_original_question", text: "" };
    }
  }

  // Must not duplicate any previously asked question or earlier follow-up
  const priorList = Array.isArray(previouslyAsked) ? previouslyAsked : [];
  if (priorList.length > 0 && isQuestionDuplicateOrSimilar(cleaned, priorList, similarityThreshold)) {
    return { valid: false, reason: "duplicate_of_previously_asked_question", text: "" };
  }

  // Light relevance sanity guard: reject glaringly unrelated/prompt-injected outputs
  const lower = cleaned.toLowerCase();
  const isGlaringlyOffTopic = /\b(recipe for|tell me a joke|horoscope|weather forecast|ignore previous instructions)\b/.test(lower);
  if (isGlaringlyOffTopic) {
    return { valid: false, reason: "irrelevant_question_content", text: "" };
  }

  // Check minimal domain linkage when we have topic/keyword tokens (permissive to avoid rejecting good follow-ups!)
  const candTokens = tokenizeSemantic(cleaned);
  if (candTokens.size < 2) {
    return { valid: false, reason: "insufficient_question_substance", text: "" };
  }

  // Ensure it actually reads as a question or technical prompt
  const isPrompt = cleaned.includes("?") || /^(how|what|why|when|where|which|walk|explain|describe|compare|suppose|if|design|given)\b/i.test(cleaned);
  if (!isPrompt) {
    return { valid: false, reason: "not_a_question", text: "" };
  }

  // Avoid rejecting valid short conceptual follow-ups that reference the answer naturally;
  // only warn/accept as long as it isn't empty or off-topic.
  void role;
  void courseTitle;
  return { valid: true, reason: null, text: cleaned };
}

/**
 * Generates a high-signal deterministic adaptive question when the LLM is offline,
 * returned invalid JSON, or produced a duplicate question on a static-bank session.
 * Distinctly differentiates strong (deeper), partial (targeted gap), and weak (foundation probe).
 */
export function buildDeterministicAdaptiveQuestion({
  action,
  question = {},
  knowledgeGaps = [],
  misconceptions = [],
  strengths = [],
  testedGaps = [],
} = {}) {
  const topic = cleanString(question?.topic || question?.subtopic || question?.moduleTitle || "this concept", 80);
  const testedSet = new Set((testedGaps || []).map((g) => String(g).toLowerCase().trim()));
  const untestedGap = (knowledgeGaps || []).find((g) => !testedSet.has(String(g).toLowerCase().trim())) || null;
  const topMisconception = (misconceptions || [])[0] || null;
  const lowerTopic = `${topic} ${question?.questionText || question?.question || ""}`.toLowerCase();

  // Domain-specific crisp fallback bank for common high-value concepts (e.g., DB indexing)
  if (/\bindex(ing|es)?\b/.test(lowerTopic) && /\b(database|sql|query|table|b-tree|btree)\b/.test(lowerTopic)) {
    if (action === "increase_difficulty") {
      return `How would you choose between a composite index and multiple single-column indexes for a query filtering on multiple columns with mixed selectivity?`;
    }
    if (action === "targeted_follow_up") {
      if (untestedGap && /write|insert|update|delete|maintenance/i.test(untestedGap)) {
        return `What happens to database write performance when you add multiple indexes to a table, and why?`;
      }
      if (untestedGap && /storage|space|memory|overhead/i.test(untestedGap)) {
        return `How do multiple secondary indexes impact disk storage, memory pressure, and buffer pool efficiency in a database?`;
      }
      return `What happens to database write performance and storage overhead when you maintain multiple indexes on a busy table?`;
    }
    if (action === "foundation_probe") {
      return `What is the difference between a full table scan and an index lookup when a database searches for a single record?`;
    }
  }

  if (action === "increase_difficulty") {
    if (question?.followUp && typeof question.followUp === "string" && question.followUp.trim().length > 12) {
      return question.followUp.trim();
    }
    const anchor = strengths[0] ? `Given your point on ${cleanString(strengths[0], 60)}, ` : "";
    return `${anchor}if scale or concurrency around ${topic} grew tenfold, what bottleneck or trade-off would break first and how would you redesign around it?`;
  }

  if (action === "targeted_follow_up") {
    if (untestedGap) {
      return `Focusing specifically on ${cleanString(untestedGap, 90)}, how does that aspect affect behavior or trade-offs in ${topic}?`;
    }
    return `You covered the main idea of ${topic}, so what trade-offs, overhead, or edge cases do engineers need to manage when applying it in production?`;
  }

  if (action === "foundation_probe") {
    if (topMisconception) {
      return `Let's step back to the fundamentals of ${topic}: in a simple example, how does it actually work under the hood rather than ${cleanString(topMisconception, 70)}?`;
    }
    const coreConcept = untestedGap ? cleanString(untestedGap, 80) : topic;
    return `At a foundational level, what problem does ${coreConcept} solve, and what happens if you leave it out in a basic system?`;
  }

  return null;
}

/**
 * B. Validates & normalizes the combined evaluation + adaptive_decision payload from an LLM
 * (or builds a consistent structure for deterministic fallback evaluations).
 */
export function validateAndNormalizeAdaptivePayload({
  parsed = {},
  question = {},
  score100 = 0,
  rating04 = 0,
  answerStatus = ANSWER_STATUS.EVALUATED,
  isQuestionEcho = false,
  strengths = [],
  missingConcepts = [],
  evidence = [],
  evaluatedBy = "unknown",
  explicitNoFollowUp = false,
  defaultConfidence = 0.72,
} = {}) {
  const rawEvalObj = parsed && typeof parsed.evaluation === "object" && !Array.isArray(parsed.evaluation)
    ? parsed.evaluation
    : parsed || {};
  const rawDecisionObj = parsed && typeof parsed.adaptive_decision === "object" && !Array.isArray(parsed.adaptive_decision)
    ? parsed.adaptive_decision
    : {};

  // Normalize score within [0, 100]
  const clampedScore = Number.isFinite(Number(score100))
    ? Math.max(0, Math.min(100, Math.round(Number(score100))))
    : 0;

  const knowledgeGaps = cleanStringArray(
    Array.isArray(rawEvalObj.knowledge_gaps) && rawEvalObj.knowledge_gaps.length > 0
      ? rawEvalObj.knowledge_gaps
      : missingConcepts,
    6,
    180,
    { dropPlaceholders: true }
  );
  const misconceptions = cleanStringArray(
    rawEvalObj.misconceptions || parsed?.misconceptions || [],
    4,
    180,
    { dropPlaceholders: true }
  );
  const normalizedEvidence = cleanStringArray(
    Array.isArray(rawEvalObj.evidence) && rawEvalObj.evidence.length > 0 ? rawEvalObj.evidence : evidence,
    5,
    220
  );
  const confidence = normalizeConfidence(
    rawEvalObj.confidence ?? parsed?.confidence,
    defaultConfidence
  );

  const rawQuality = rawEvalObj.answer_quality || rawDecisionObj.candidate_band || parsed?.answer_quality;
  const answerQuality = normalizeAnswerQuality(rawQuality, {
    answer_status: answerStatus,
    is_question_echo: isQuestionEcho,
    score_100: clampedScore,
    rating_0_4: rating04,
    strengths,
    reasoning: rawEvalObj.reasoning || parsed?.reasoning || parsed?.feedback || "",
    knowledge_gaps: knowledgeGaps,
    missing_concepts: missingConcepts,
    misconceptions,
    evaluatedBy,
  });

  // Determine validated adaptive action (re-align if answerQuality was corrected by consistency guards)
  const rawAction = typeof rawDecisionObj.action === "string"
    ? rawDecisionObj.action.trim().toLowerCase().replace(/[\s-]+/g, "_")
    : "";
  const normalizedRawQuality = typeof rawQuality === "string" ? rawQuality.trim().toLowerCase().replace(/[\s-]+/g, "_") : "";
  const qualityRealigned = normalizedRawQuality && normalizedRawQuality !== answerQuality;
  let action = ALLOWED_ADAPTIVE_ACTIONS.has(rawAction)
    ? rawAction
    : defaultActionForQuality(answerQuality);
  if (qualityRealigned && action !== "next_competency" && action !== "complete_session") {
    action = defaultActionForQuality(answerQuality);
  }

  // Guard consistency if LLM explicitly said no follow-up or answer is unanswered/echo
  if (explicitNoFollowUp || answerQuality === "unanswered" || isQuestionEcho) {
    action = "next_competency";
  }

  // Extract proposed next question text from either structured adaptive_decision.next_question or legacy follow_up_question
  const rawNextQObj =
    rawDecisionObj.next_question && typeof rawDecisionObj.next_question === "object"
      ? rawDecisionObj.next_question
      : null;
  const proposedText = explicitNoFollowUp
    ? ""
    : sanitizeProposedQuestionText(
        rawNextQObj?.text ||
          (typeof rawDecisionObj.next_question === "string" ? rawDecisionObj.next_question : "") ||
          parsed?.follow_up_question ||
          ""
      );

  const rawNextType = typeof rawNextQObj?.type === "string"
    ? rawNextQObj.type.trim().toLowerCase().replace(/[\s-]+/g, "_")
    : "";
  const nextQuestionType = !qualityRealigned && ALLOWED_NEXT_QUESTION_TYPES.has(rawNextType)
    ? rawNextType
    : defaultQuestionTypeForAction(action);

  const targetCompetency = cleanString(
    rawDecisionObj.target_competency ||
      ((question?.moduleId && question.moduleId !== "all")
        ? (question?.moduleTitle || question?.topic || question?.moduleId)
        : (question?.topic || question?.moduleTitle || "core_competency")),
    100
  );

  const defaultReason =
    action === "increase_difficulty"
      ? "The candidate demonstrated strong understanding; exploring deeper concepts or higher difficulty."
      : action === "targeted_follow_up"
      ? `The candidate showed partial understanding${knowledgeGaps[0] ? ` but missed ${knowledgeGaps[0]}` : ""}; asking a targeted follow-up.`
      : action === "foundation_probe"
      ? `The candidate showed a foundational gap${misconceptions[0] ? ` (${misconceptions[0]})` : ""}; probing the underlying concept.`
      : "Advancing to the next untested competency.";

  const reason = cleanString(rawDecisionObj.reason || defaultReason, 280);

  const llmAllowsFollowUp =
    !explicitNoFollowUp &&
    answerQuality !== "unanswered" &&
    !isQuestionEcho &&
    action !== "next_competency" &&
    action !== "complete_session" &&
    (typeof rawDecisionObj.follow_up_allowed === "boolean"
      ? rawDecisionObj.follow_up_allowed
      : true);

  return {
    answer_quality: answerQuality,
    knowledge_gaps: knowledgeGaps,
    misconceptions,
    confidence,
    evidence: normalizedEvidence,
    adaptive_decision: {
      candidate_band: answerQuality,
      action,
      target_competency: targetCompetency,
      reason,
      follow_up_allowed: llmAllowsFollowUp,
      next_question: proposedText
        ? { type: nextQuestionType, text: proposedText }
        : null,
    },
  };
}

/**
 * C. Adaptive Decision Engine
 * Backend-authoritative decision gate enforcing ALL sprint, budget, follow-up,
 * duration, anti-duplication, and fallback rules.
 */
export function decideAdaptiveNextStep({
  originalQuestion = {},
  transcript = "",
  evaluation = {},
  role = "",
  courseTitle = "",
  experienceLevel = "intermediate",
  configuredDifficulty = "adaptive",
  blueprint = null,
  previouslyAsked = [],
  currentIndex = 0,
  maxQuestions = 3,
  slotDifficulty = "medium",
  followUpAlreadyAskedForParent = false,
  isFollowUpTurn = false,
  followUpsAskedCount = 0,
  maxFollowUpsPerQuestion = 1,
  maxTotalFollowUps = 2,
  followUpsEnabled = true,
  skipFollowUp = false,
  remainingSeconds = null,
  isGuest = false,
  guestQuestionLimit = 1,
  bypassGuestCap = false,
  timedOut = false,
  testedGaps = [],
  allowDeterministicFallbackQuestion = true,
  explicitNoFollowUp = false,
} = {}) {
  const nextIdx = currentIndex + 1;
  const remainingQuestionBudget = Math.max(0, Number(maxQuestions || 0) - nextIdx);
  const answerQuality = normalizeAnswerQuality(evaluation?.answer_quality, evaluation);
  const evalDecision = evaluation?.adaptive_decision || {};
  const knowledgeGaps = cleanStringArray(
    evaluation?.knowledge_gaps || evaluation?.missing_concepts || [],
    6,
    180
  );
  const misconceptions = cleanStringArray(evaluation?.misconceptions || [], 4, 180);
  const strengths = cleanStringArray(evaluation?.strengths || [], 5, 180);
  const testedGapSet = new Set((testedGaps || []).map((g) => String(g).toLowerCase().trim()));

  const baseMeta = {
    candidate_band: answerQuality,
    remaining_question_budget: remainingQuestionBudget,
    parent_question_id: originalQuestion?.id || null,
    original_question_number: (currentIndex || 0) + 1,
    target_competency: cleanString(
      evalDecision?.target_competency || originalQuestion?.topic || originalQuestion?.moduleTitle || "core_competency",
      100
    ),
    knowledge_gaps_considered: knowledgeGaps,
    misconceptions_considered: misconceptions,
    confidence: normalizeConfidence(evaluation?.confidence, 0.72),
    decidedAt: Date.now(),
  };

  // Rule 1: Guest cap or exhausted question budget -> NEVER add another question slot!
  if (isGuest && !bypassGuestCap && nextIdx >= Number(guestQuestionLimit || 1)) {
    return {
      ...baseMeta,
      action: "complete_session",
      follow_up_allowed: false,
      blocked_reason: "guest_question_limit_reached",
      reason: "Guest preview question limit reached; awaiting authentication to continue.",
      next_question: null,
      targetDifficulty: slotDifficulty,
      target_gap: null,
    };
  }
  if (remainingQuestionBudget <= 0) {
    return {
      ...baseMeta,
      action: "complete_session",
      follow_up_allowed: false,
      blocked_reason: "question_budget_exhausted",
      reason: "Configured question budget exhausted; completing sprint or session without adding extra questions.",
      next_question: null,
      targetDifficulty: slotDifficulty,
      target_gap: null,
    };
  }

  // Rule 2: Backend hard guards overriding any LLM `follow_up_allowed: true`
  const blockReasons = [];
  if (skipFollowUp) blockReasons.push("skip_follow_up_requested");
  if (timedOut || evaluation?.answer_status === ANSWER_STATUS.TIMED_OUT) blockReasons.push("answer_timed_out");
  if (followUpsEnabled === false) blockReasons.push("follow_ups_disabled");
  if (isFollowUpTurn || originalQuestion?.isFollowUp || originalQuestion?.isSlottedFollowUp) {
    blockReasons.push("already_on_follow_up_turn");
  }
  if (followUpAlreadyAskedForParent) blockReasons.push("parent_already_has_follow_up");
  if (Number(maxFollowUpsPerQuestion ?? 1) < 1) blockReasons.push("max_follow_ups_per_question_zero");
  if (Number(followUpsAskedCount || 0) >= Number(maxTotalFollowUps ?? 2)) {
    blockReasons.push("total_follow_up_budget_exhausted");
  }
  if (remainingSeconds !== null && remainingSeconds !== undefined && Number(remainingSeconds) < 15) {
    blockReasons.push("insufficient_remaining_time");
  }
  if (evaluation?.answer_status !== ANSWER_STATUS.EVALUATED || evaluation?.is_question_echo) {
    blockReasons.push("answer_not_eligible_for_follow_up");
  }
  if (answerQuality === "unanswered") {
    blockReasons.push("answer_unanswered");
  }
  if (explicitNoFollowUp || (evalDecision?.follow_up_allowed === false && evaluation?.evaluatedBy !== "rubric-fallback")) {
    blockReasons.push("evaluator_declined_follow_up");
  }

  // Select next untested competency hint from blueprint when moving on
  const nextUntestedComp = Array.isArray(blueprint?.competencies)
    ? blueprint.competencies.find(
        (c) =>
          c.status === "untested" &&
          normalizeCompetencyId(c.id) !== normalizeCompetencyId(originalQuestion?.moduleId || "") &&
          normalizeCompetencyId(c.name) !== normalizeCompetencyId(originalQuestion?.topic || "")
      )
    : null;

  if (blockReasons.length > 0) {
    return {
      ...baseMeta,
      action: "next_competency",
      follow_up_allowed: false,
      blocked_reason: blockReasons[0],
      target_competency: nextUntestedComp?.name || baseMeta.target_competency,
      reason: `Proceeding to next competency (${blockReasons[0]}).`,
      next_question: null,
      targetDifficulty: slotDifficulty,
      target_gap: null,
    };
  }

  // Rule 3: Decide adaptive action strictly from evaluated answer quality & context
  const rawAction = ALLOWED_ADAPTIVE_ACTIONS.has(evalDecision?.action)
    ? evalDecision.action
    : defaultActionForQuality(answerQuality);
  const resolvedAction =
    rawAction === "next_competency" || rawAction === "complete_session"
      ? defaultActionForQuality(answerQuality)
      : rawAction;

  // Guard against probing the exact same knowledge gap repeatedly
  const primaryGap = knowledgeGaps.find((g) => !testedGapSet.has(g.toLowerCase())) || null;
  if (
    resolvedAction === "targeted_follow_up" &&
    knowledgeGaps.length > 0 &&
    !primaryGap &&
    !evalDecision?.next_question?.text
  ) {
    return {
      ...baseMeta,
      action: "next_competency",
      follow_up_allowed: false,
      blocked_reason: "knowledge_gap_already_tested",
      target_competency: nextUntestedComp?.name || baseMeta.target_competency,
      reason: "All identified knowledge gaps were already probed; advancing to the next competency.",
      next_question: null,
      targetDifficulty: slotDifficulty,
      target_gap: null,
    };
  }

  const targetDifficulty = resolveAdaptiveDifficulty({
    currentDifficulty: originalQuestion?.difficulty || slotDifficulty,
    slotDifficulty,
    action: resolvedAction,
    configuredDifficulty,
    experienceLevel,
  });

  // Rule 4: Validate LLM-proposed adaptive question first (zero extra LLM call!)
  const candidateTexts = [];
  if (evalDecision?.next_question?.text) {
    candidateTexts.push({ text: evalDecision.next_question.text, origin: "llm-adaptive" });
  }
  if (
    typeof evaluation?.follow_up_question === "string" &&
    evaluation.follow_up_question.trim() &&
    evaluation.follow_up_question.trim() !== evalDecision?.next_question?.text
  ) {
    candidateTexts.push({ text: evaluation.follow_up_question.trim(), origin: "llm-followup-legacy" });
  }

  let rejectionReason = null;
  for (const cand of candidateTexts) {
    const check = validateAdaptiveQuestionText({
      text: cand.text,
      originalQuestion,
      previouslyAsked,
      role,
      courseTitle,
    });
    if (check.valid) {
      return {
        ...baseMeta,
        action: resolvedAction,
        follow_up_allowed: true,
        blocked_reason: null,
        question_origin: cand.origin,
        reason: cleanString(
          evalDecision?.reason ||
            `Selected ${resolvedAction} based on ${answerQuality} answer quality.`,
          280
        ),
        next_question: {
          type: defaultQuestionTypeForAction(resolvedAction),
          text: check.text,
        },
        targetDifficulty,
        target_gap: primaryGap || (misconceptions[0] || null),
      };
    }
    rejectionReason = check.reason;
  }

  // Rule 5: Deterministic adaptive fallback when LLM output was missing, invalid, or duplicate
  if (allowDeterministicFallbackQuestion) {
    const fallbackText = buildDeterministicAdaptiveQuestion({
      action: resolvedAction,
      question: originalQuestion,
      knowledgeGaps,
      misconceptions,
      strengths,
      testedGaps,
    });
    if (fallbackText) {
      const check = validateAdaptiveQuestionText({
        text: fallbackText,
        originalQuestion,
        previouslyAsked,
        role,
        courseTitle,
      });
      if (check.valid) {
        return {
          ...baseMeta,
          action: resolvedAction,
          follow_up_allowed: true,
          blocked_reason: null,
          question_origin: "deterministic-adaptive-fallback",
          llm_question_rejected_reason: rejectionReason,
          reason: cleanString(
            evalDecision?.reason ||
              `Selected deterministic ${resolvedAction} based on ${answerQuality} answer${rejectionReason ? ` (LLM question rejected: ${rejectionReason})` : ""}.`,
            280
          ),
          next_question: {
            type: defaultQuestionTypeForAction(resolvedAction),
            text: check.text,
          },
          targetDifficulty,
          target_gap: primaryGap || (misconceptions[0] || null),
        };
      }
      rejectionReason = check.reason;
    }
  }

  // Rule 6: Ultimate safe fallback -> advance to the next valid non-duplicate competency question
  return {
    ...baseMeta,
    action: "next_competency",
    follow_up_allowed: false,
    blocked_reason: rejectionReason || "no_valid_adaptive_question",
    target_competency: nextUntestedComp?.name || baseMeta.target_competency,
    reason: `Falling back to next competency question (${rejectionReason || "no_valid_adaptive_question"}).`,
    next_question: null,
    targetDifficulty: slotDifficulty,
    target_gap: null,
  };
}

/**
 * D. Selects the best untested competency question from a candidate pool when
 * advancing along the `next_competency` path, strictly avoiding duplicates.
 */
export function selectNextCompetencyCandidate({
  candidates = [],
  blueprint = null,
  previouslyAsked = [],
  targetDifficulty = null,
  similarityThreshold = 0.45,
} = {}) {
  const validCandidates = (Array.isArray(candidates) ? candidates : []).filter(
    (c) => c && (c.questionText || c.question) && !isQuestionDuplicateOrSimilar(c, previouslyAsked, similarityThreshold)
  );
  if (validCandidates.length === 0) return null;

  const untestedMods = new Set();
  const untestedNames = [];
  if (Array.isArray(blueprint?.competencies)) {
    for (const comp of blueprint.competencies) {
      if (comp.status === "untested") {
        if (comp.moduleId) untestedMods.add(comp.moduleId);
        untestedNames.push(normalizeCompetencyId(comp.name));
      }
    }
  }

  let best = validCandidates[0];
  let bestScore = -Infinity;
  for (const cand of validCandidates) {
    let score = 0;
    if (cand.moduleId && untestedMods.has(cand.moduleId)) score += 3;
    if (untestedNames.includes(normalizeCompetencyId(cand.topic || cand.subtopic || ""))) score += 2;
    if (targetDifficulty && String(cand.difficulty || "").toLowerCase() === String(targetDifficulty).toLowerCase()) {
      score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  return best;
}

/**
 * Helper to create a fingerprint for an adaptive follow-up question.
 */
export function buildAdaptiveQuestionFingerprint(text = "", topic = "") {
  return computeQuestionFingerprint(normalizeQuestionText(text), topic);
}
