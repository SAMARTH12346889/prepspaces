/**
 * Versioned Scoring Rubrics & Deterministic Calculation Engine for PrepSpaces
 *
 * Guarantees:
 * - Backend computes all question weighted scores, 0-4 scale ratings,
 *   skill breakdowns, and 0-100 overall scores deterministically.
 * - Category-specific rubrics: technical, coding, system_design, behavioral, hr, general.
 * - Versioned snapshots preserve historical reports against future rubric changes.
 * - Technical failures (recording / transcription / evaluation) are never penalized as 0.
 */

export const RUBRIC_VERSION = "2026.1";
export const PROMPT_VERSION = "2026.1";
export const REPORT_VERSION = "2.0.0";

export const ANSWER_STATUS = {
  GENERATED: "generated",
  PRESENTED: "presented",
  ANSWERED: "answered",
  TIMED_OUT: "timed_out",
  EVALUATION_PENDING: "evaluation_pending",
  EVALUATED: "evaluated",
  EVALUATION_FAILED: "evaluation_failed",
  UNANSWERED: "unanswered",
  RECORDING_FAILURE: "recording_failure",
  TRANSCRIPTION_FAILURE: "transcription_failure",
  EVALUATION_FAILURE: "evaluation_failure",
};

export const TECHNICAL_FAILURE_STATUSES = new Set([
  ANSWER_STATUS.RECORDING_FAILURE,
  ANSWER_STATUS.TRANSCRIPTION_FAILURE,
  ANSWER_STATUS.EVALUATION_FAILURE,
  ANSWER_STATUS.EVALUATION_FAILED,
]);

export const RATING_SCALE_0_4 = {
  0: {
    score: 0,
    label: "No valid answer or fundamentally incorrect",
    shortLabel: "Needs Foundation",
    tone: "rose",
  },
  1: {
    score: 1,
    label: "Very weak understanding",
    shortLabel: "Very Weak",
    tone: "rose",
  },
  2: {
    score: 2,
    label: "Partially correct",
    shortLabel: "Partially Correct",
    tone: "amber",
  },
  3: {
    score: 3,
    label: "Good understanding",
    shortLabel: "Good",
    tone: "orange",
  },
  4: {
    score: 4,
    label: "Strong, accurate and complete",
    shortLabel: "Strong",
    tone: "emerald",
  },
};

export const RUBRIC_CATEGORIES = {
  technical: {
    category: "technical",
    label: "Technical Interview",
    version: RUBRIC_VERSION,
    dimensions: [
      {
        key: "technical_accuracy",
        label: "Technical Accuracy",
        weight: 0.30,
        description: "Correctness of core concepts, definitions, mechanisms, and terminology.",
      },
      {
        key: "problem_solving",
        label: "Problem-Solving & Reasoning",
        weight: 0.25,
        description: "Logical causality, diagnosis, and structured analytical reasoning.",
      },
      {
        key: "completeness_depth",
        label: "Completeness & Depth",
        weight: 0.20,
        description: "Coverage of essential mechanisms, edge cases, constraints, and nuances.",
      },
      {
        key: "practical_application",
        label: "Practical Application",
        weight: 0.15,
        description: "Real-world trade-offs, production impact, and concrete usage context.",
      },
      {
        key: "communication_clarity",
        label: "Communication Clarity",
        weight: 0.10,
        description: "Coherent flow and clear explanation without penalizing accent or minor grammar.",
      },
    ],
  },
  coding: {
    category: "coding",
    label: "Coding & Algorithmic Interview",
    version: RUBRIC_VERSION,
    dimensions: [
      {
        key: "correctness_edge_cases",
        label: "Correctness & Edge Cases",
        weight: 0.30,
        description: "Algorithmic validity, boundary conditions, null/empty inputs, and invariants.",
      },
      {
        key: "problem_solving",
        label: "Problem-Solving & Approach",
        weight: 0.25,
        description: "Decomposition, data structure selection, and systematic step-by-step logic.",
      },
      {
        key: "complexity_efficiency",
        label: "Time & Space Complexity",
        weight: 0.20,
        description: "Asymptotic efficiency, optimization rationale, and memory considerations.",
      },
      {
        key: "code_clarity",
        label: "Implementation & Code Clarity",
        weight: 0.15,
        description: "Clean, readable structure, naming, and idiomatic implementation.",
      },
      {
        key: "communication_clarity",
        label: "Communication Clarity",
        weight: 0.10,
        description: "Articulation of thought process and walkthrough of examples.",
      },
    ],
  },
  system_design: {
    category: "system_design",
    label: "System Design Interview",
    version: RUBRIC_VERSION,
    dimensions: [
      {
        key: "architecture_scalability",
        label: "Architecture & Scalability",
        weight: 0.30,
        description: "Component boundaries, data flow, partitioning, caching, and horizontal scale.",
      },
      {
        key: "tradeoffs_reasoning",
        label: "Trade-Offs & Bottleneck Reasoning",
        weight: 0.25,
        description: "CAP/consistency choices, latency vs throughput, cost, and bottleneck diagnosis.",
      },
      {
        key: "completeness_depth",
        label: "Requirements & Completeness",
        weight: 0.20,
        description: "Functional/non-functional coverage, SLAs, storage/QPS modeling, and APIs.",
      },
      {
        key: "reliability_practicality",
        label: "Reliability & Production Readiness",
        weight: 0.15,
        description: "Fault tolerance, failover, backpressure, observability, and security boundaries.",
      },
      {
        key: "communication_clarity",
        label: "Communication Clarity",
        weight: 0.10,
        description: "Structured top-down system walkthrough without penalizing accent or minor grammar.",
      },
    ],
  },
  behavioral: {
    category: "behavioral",
    label: "Behavioral Interview",
    version: RUBRIC_VERSION,
    dimensions: [
      {
        key: "situation_star_structure",
        label: "STAR Structure & Context",
        weight: 0.25,
        description: "Clear framing of Situation, Task, Action, and measurable Result.",
      },
      {
        key: "ownership_impact",
        label: "Ownership & Measurable Impact",
        weight: 0.25,
        description: "Personal accountability, concrete actions taken, and tangible outcomes.",
      },
      {
        key: "decision_reasoning",
        label: "Decision & Conflict Reasoning",
        weight: 0.20,
        description: "Sound judgment under ambiguity, trade-offs, and stakeholder alignment.",
      },
      {
        key: "collaboration_reflection",
        label: "Collaboration & Learning",
        weight: 0.15,
        description: "Cross-team communication, empathy, and lessons internalized.",
      },
      {
        key: "communication_clarity",
        label: "Communication Clarity",
        weight: 0.15,
        description: "Concise storytelling and direct relevance to the prompt.",
      },
    ],
  },
  hr: {
    category: "hr",
    label: "HR & Culture Alignment Interview",
    version: RUBRIC_VERSION,
    dimensions: [
      {
        key: "role_alignment",
        label: "Role Alignment & Motivation",
        weight: 0.25,
        description: "Clarity of career goals, role motivation, and authentic preparation.",
      },
      {
        key: "self_awareness",
        label: "Self-Awareness & Growth",
        weight: 0.25,
        description: "Honest reflection on strengths, weaknesses, and feedback receptivity.",
      },
      {
        key: "professional_judgment",
        label: "Professional Judgment",
        weight: 0.20,
        description: "Ethical reasoning, reliability, and workplace problem handling.",
      },
      {
        key: "collaboration_fit",
        label: "Collaboration & Culture Fit",
        weight: 0.15,
        description: "Teamwork values, adaptability, and constructive communication.",
      },
      {
        key: "communication_clarity",
        label: "Communication Clarity",
        weight: 0.15,
        description: "Clear, composed, and articulate presentation without accent bias.",
      },
    ],
  },
  general: {
    category: "general",
    label: "General Engineering Interview",
    version: RUBRIC_VERSION,
    dimensions: [
      {
        key: "domain_accuracy",
        label: "Domain Accuracy",
        weight: 0.30,
        description: "Accuracy and soundness of core ideas presented.",
      },
      {
        key: "problem_solving",
        label: "Reasoning & Structure",
        weight: 0.25,
        description: "Logical progression and analytical rigor.",
      },
      {
        key: "completeness_depth",
        label: "Depth & Completeness",
        weight: 0.20,
        description: "Coverage of essential points and relevant nuances.",
      },
      {
        key: "practical_application",
        label: "Practical Grounding",
        weight: 0.15,
        description: "Concrete examples and practical applicability.",
      },
      {
        key: "communication_clarity",
        label: "Communication Clarity",
        weight: 0.10,
        description: "Clear, understandable delivery.",
      },
    ],
  },
};

export function isTechnicalFailureStatus(status) {
  return TECHNICAL_FAILURE_STATUSES.has(status);
}

/**
 * Resolves the appropriate rubric category for an interview or question.
 */
export function resolveInterviewCategory({ category = null, role = "", courseId = "", question = null } = {}) {
  const explicit = String(category || question?.rubricCategory || "").toLowerCase().trim();
  if (explicit && RUBRIC_CATEGORIES[explicit]) {
    return explicit;
  }

  const combined = [
    role,
    courseId,
    question?.questionCategory,
    question?.questionType,
    question?.topic,
    question?.questionText || question?.question || "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const questionSignal = [
    question?.questionCategory,
    question?.questionType,
    question?.topic,
    question?.questionText || question?.question || "",
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const hasSpecificQuestion = questionSignal.trim().length > 0;
  const isSystemDesignQuestion =
    /\b(system design|design a|design an|architect(?:ure|ing)?|scalable|scalability|multi-region|sharding|load balanc|high availability|qps|failover|disaster recovery|distributed system|url shortener|rate limiter|notification system|chat system|news feed)\b/.test(
      questionSignal
    );

  if (/\b(hr|human resources|culture fit|salary|why this company|career goals)\b/.test(combined)) {
    return "hr";
  }
  if (/\b(behavioral|tell me about a time|conflict|disagreement|star method|leadership)\b/.test(combined)) {
    return "behavioral";
  }
  if (
    question?.interviewRound === "system-design" ||
    isSystemDesignQuestion ||
    (courseId === "system-design" && !hasSpecificQuestion)
  ) {
    return "system_design";
  }
  if (
    /\b(coding|algorithm|leetcode|time complexity|space complexity|big-o|implement a function|write code|binary search|dynamic programming)\b/.test(
      combined
    )
  ) {
    return "coding";
  }
  if (courseId || combined.trim().length > 0) {
    return "technical";
  }
  return "general";
}

export function getRubricConfig(category = "technical") {
  const key = RUBRIC_CATEGORIES[category] ? category : "technical";
  const cfg = RUBRIC_CATEGORIES[key];
  return {
    category: cfg.category,
    label: cfg.label,
    version: cfg.version,
    dimensions: cfg.dimensions.map((d) => ({ ...d })),
  };
}

/**
 * Determines which dimensions of a rubric apply to a specific question & input mode,
 * re-normalizing weights so applicable weights always sum to 1.0.
 */
export function getApplicableDimensions(rubricConfig, question = {}, inputMode = "voice") {
  const dims = rubricConfig?.dimensions || RUBRIC_CATEGORIES.technical.dimensions;
  const explicitlyAllowed = Array.isArray(question?.applicableDimensions)
    ? new Set(question.applicableDimensions)
    : null;

  const qType = String(question?.questionCategory || question?.type || "").toLowerCase();
  const filtered = dims.filter((d) => {
    if (explicitlyAllowed && explicitlyAllowed.size > 0) {
      return explicitlyAllowed.has(d.key);
    }
    // For pure conceptual definition questions without practical/design context,
    // still evaluate practical_application if relevant, or keep all if standard.
    if (qType === "definition_only" && d.key === "practical_application") {
      return false;
    }
    if (qType === "theoretical" && d.key === "code_clarity") {
      return false;
    }
    return true;
  });

  const active = filtered.length > 0 ? filtered : dims;
  const weightSum = active.reduce((s, d) => s + (Number(d.weight) || 0), 0) || 1;
  return active.map((d) => ({
    ...d,
    normalizedWeight: Number(((Number(d.weight) || 0) / weightSum).toFixed(4)),
    applicable: true,
    inputMode,
  }));
}

/**
 * Normalizes a dimension score onto the 0..4 scale.
 * Accepts either 0..4 input or legacy 0..10 input (detected via scaleHint or > 4 value).
 */
const ECHO_STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "between", "by", "can", "could", "describe",
  "difference", "do", "does", "explain", "for", "from", "how", "i", "in", "into", "is", "it",
  "its", "me", "of", "on", "or", "please", "compare", "contrast", "relate", "tell", "that",
  "the", "their", "them", "they", "this", "to", "us", "using", "walk", "we", "what", "when", "where",
  "which", "who", "why", "will", "with", "would", "you", "your",
]);

function stemToken(token) {
  let t = token;
  if (t.length > 5 && t.endsWith("ing")) t = t.slice(0, -3);
  else if (t.length > 5 && t.endsWith("tion")) t = t.slice(0, -4);
  else if (t.length > 4 && t.endsWith("ed")) t = t.slice(0, -2);
  else if (t.length > 4 && t.endsWith("es")) t = t.slice(0, -2);
  else if (t.length > 3 && t.endsWith("s")) t = t.slice(0, -1);
  if (t.length > 4 && t.endsWith("e")) t = t.slice(0, -1);
  return t;
}

function normalizeTextTokens(str) {
  const clean = String(str || "")
    .toLowerCase()
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const tokens = clean ? clean.split(" ").filter(Boolean) : [];
  const content = tokens.filter((t) => !ECHO_STOPWORDS.has(t));
  const stemmedContent = content.map(stemToken);
  return { clean, tokens, content, stemmedContent };
}

function diceBigramSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const bigramsA = new Map();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
  }
  let matches = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) || 0;
    if (count > 0) {
      bigramsA.set(bg, count - 1);
      matches++;
    }
  }
  return (2 * matches) / (a.length + b.length - 2);
}

/**
 * Authoritatively detects whether a submitted candidate answer merely repeats or paraphrases
 * the interview question instead of answering it, without falsely rejecting real answers
 * that open with question terminology.
 */
export function detectQuestionEchoSubmission(answerText, questionOrText) {
  const rawAns = String(answerText || "").trim();
  if (!rawAns) return { isEcho: false, reason: null };

  const candidates = [];
  if (typeof questionOrText === "string") {
    candidates.push(questionOrText);
  } else if (questionOrText && typeof questionOrText === "object") {
    if (questionOrText.questionText) candidates.push(questionOrText.questionText);
    if (questionOrText.question) candidates.push(questionOrText.question);
    if (questionOrText.followUpQuestionText) candidates.push(questionOrText.followUpQuestionText);
  }

  // Strip wrapper phrases like "The question is:" or "You asked me:" or "Can you repeat"
  const strippedWrapper = rawAns
    .replace(/^(the\s+question(\s+is)?|question|you\s+asked(\s+me)?|repeating|can\s+you\s+repeat)\s*[:,-]?\s+/i, "")
    .trim();

  const ansParsed = normalizeTextTokens(strippedWrapper);
  if (ansParsed.tokens.length < 3) return { isEcho: false, reason: null };

  const startsInterrogatively = /^(what|why|how|when|where|which|who|explain|describe|tell|compare|contrast|define|can\s+you)\b/i.test(
    strippedWrapper
  );

  for (const qCandidate of candidates) {
    const qParsed = normalizeTextTokens(qCandidate);
    if (qParsed.tokens.length < 3) continue;

    // 1. Exact or normalized match
    if (ansParsed.clean === qParsed.clean) {
      return { isEcho: true, reason: "exact_question_repeat" };
    }

    const qStemSet = new Set(qParsed.stemmedContent);
    const ansFromQCount = ansParsed.stemmedContent.filter((s) => qStemSet.has(s)).length;
    const novelContent = ansParsed.stemmedContent.filter((s) => !qStemSet.has(s));
    const qCoverage = qParsed.stemmedContent.length > 0 ? ansFromQCount / qParsed.stemmedContent.length : 0;
    const ansFromQRatio = ansParsed.stemmedContent.length > 0 ? ansFromQCount / ansParsed.stemmedContent.length : 0;
    const dice = diceBigramSimilarity(ansParsed.clean, qParsed.clean);

    // 2. Question pasted inside answer with <= 3 novel explanation words
    if (ansParsed.clean.includes(qParsed.clean) && novelContent.length <= 3) {
      return { isEcho: true, reason: "contained_question_without_answer" };
    }

    // 3. Partial repeat (subset of the question) with no novel concepts added
    if (qParsed.clean.includes(ansParsed.clean) && ansParsed.tokens.length >= 4 && novelContent.length === 0) {
      return { isEcho: true, reason: "partial_question_repeat" };
    }

    // 4. High normalized similarity with minor wording tweaks and little/no novel answer
    if (dice >= 0.78 && novelContent.length <= 4) {
      return { isEcho: true, reason: "near_exact_paraphrase_echo" };
    }

    // 5. Paraphrased / slightly reworded repetition (especially interrogative framing or almost all tokens drawn from prompt)
    if (qCoverage >= 0.65 && ansFromQRatio >= 0.70 && novelContent.length <= 3) {
      if (startsInterrogatively || novelContent.length <= 2 || dice >= 0.60) {
        return { isEcho: true, reason: "paraphrased_question_echo" };
      }
    }
  }

  return { isEcho: false, reason: null };
}

/**
 * Generates a contextual, single-sentence follow-up question grounded in the candidate's missing concepts.
 */
export function generateContextualFollowUp(question = {}, missingConcepts = []) {
  const topic = question?.topic || question?.moduleTitle || "this topic";
  const topMissing = Array.isArray(missingConcepts) && missingConcepts.length > 0
    ? String(missingConcepts[0]).trim()
    : null;

  if (topMissing && topMissing.length >= 4) {
    return `Thank you for sharing that. Focusing specifically on "${topMissing}" within ${topic}, how does it affect trade-offs or failure modes in practice?`;
  }
  if (question?.followUp && typeof question.followUp === "string" && question.followUp.trim().length > 10) {
    return question.followUp.trim();
  }
  return `Building on your answer about ${topic}, what specific constraints, edge cases, or measurable trade-offs would determine your design in production?`;
}

export function normalizeDimensionTo04(rawVal, scaleHint = "0-4") {
  if (rawVal === null || rawVal === undefined || Number.isNaN(Number(rawVal))) return null;
  const num = Number(rawVal);
  if (scaleHint === "0-10" || (scaleHint === "auto" && num > 4)) {
    return Math.max(0, Math.min(4, Number(((num / 10) * 4).toFixed(2))));
  }
  return Math.max(0, Math.min(4, Number(num.toFixed(2))));
}

/**
 * Maps any question's dimension scores (0..4) + rubric weights into deterministic backend scores.
 */
export function computeWeightedQuestionScore({
  dimensionScores = {},
  rubricConfig,
  applicableDimensions = null,
  answerStatus = ANSWER_STATUS.EVALUATED,
  scaleHint = "0-4",
  question = {},
  inputMode = "voice",
}) {
  const activeDims = applicableDimensions || getApplicableDimensions(rubricConfig, question, inputMode);

  if (isTechnicalFailureStatus(answerStatus)) {
    return {
      answerStatus,
      excludedFromScore: true,
      rating04: null,
      ratingLabel: "Not scored due to technical failure",
      score100: null,
      weighted04: null,
      dimensionBreakdown: activeDims.map((d) => ({
        key: d.key,
        label: d.label,
        weight: d.normalizedWeight,
        score04: null,
        score100: null,
      })),
    };
  }

  if (answerStatus === ANSWER_STATUS.UNANSWERED || answerStatus === ANSWER_STATUS.TIMED_OUT) {
    return {
      answerStatus,
      excludedFromScore: false,
      rating04: 0,
      ratingLabel:
        answerStatus === ANSWER_STATUS.TIMED_OUT
          ? "Timed out (no response within 60s)"
          : RATING_SCALE_0_4[0].label,
      score100: 0,
      weighted04: 0,
      dimensionBreakdown: activeDims.map((d) => ({
        key: d.key,
        label: d.label,
        weight: d.normalizedWeight,
        score04: 0,
        score100: 0,
      })),
    };
  }

  let weightedSum = 0;
  let usedWeight = 0;
  const dimensionBreakdown = [];

  for (const dim of activeDims) {
    // Support lookup by exact dimension key or legacy 5-criteria aliases
    const raw =
      dimensionScores[dim.key] ??
      dimensionScores[mapToLegacyDimensionAlias(dim.key)] ??
      null;
    const val04 = normalizeDimensionTo04(raw, scaleHint);
    const effective04 = val04 !== null ? val04 : 2.0;

    weightedSum += effective04 * dim.normalizedWeight;
    usedWeight += dim.normalizedWeight;

    dimensionBreakdown.push({
      key: dim.key,
      label: dim.label,
      weight: dim.normalizedWeight,
      score04: Number(effective04.toFixed(2)),
      score100: Math.round((effective04 / 4) * 100),
    });
  }

  const weighted04 = usedWeight > 0 ? weightedSum / usedWeight : 0;
  const clamped04 = Math.max(0, Math.min(4, weighted04));
  const score100 = Math.max(0, Math.min(100, Math.round((clamped04 / 4) * 100)));
  const rating04 = Math.max(0, Math.min(4, Math.round(clamped04)));

  return {
    answerStatus: ANSWER_STATUS.EVALUATED,
    excludedFromScore: false,
    rating04,
    ratingLabel: RATING_SCALE_0_4[rating04]?.label || RATING_SCALE_0_4[2].label,
    score100,
    weighted04: Number(clamped04.toFixed(2)),
    dimensionBreakdown,
  };
}

function mapToLegacyDimensionAlias(dimKey) {
  switch (dimKey) {
    case "technical_accuracy":
    case "correctness_edge_cases":
    case "architecture_scalability":
    case "domain_accuracy":
      return "technical_correctness";
    case "problem_solving":
    case "tradeoffs_reasoning":
    case "decision_reasoning":
      return "relevance";
    case "completeness_depth":
    case "complexity_efficiency":
    case "situation_star_structure":
    case "role_alignment":
      return "depth";
    case "practical_application":
    case "code_clarity":
    case "reliability_practicality":
    case "ownership_impact":
    case "self_awareness":
      return "clarity";
    case "communication_clarity":
    case "collaboration_reflection":
    case "collaboration_fit":
    case "professional_judgment":
      return "communication";
    default:
      return dimKey;
  }
}

export function deriveGradeFromScore100(score100) {
  if (score100 === null || score100 === undefined) return "N/A";
  if (score100 >= 85) return "A";
  if (score100 >= 70) return "B";
  if (score100 >= 50) return "C";
  if (score100 >= 30) return "D";
  return "F";
}

export function derivePerformanceBand(score100) {
  if (score100 === null || score100 === undefined) {
    return "Insufficient Scorable Responses";
  }
  if (score100 >= 85) return "Strong Readiness";
  if (score100 >= 70) return "Good Foundation";
  if (score100 >= 50) return "Developing Competence";
  if (score100 >= 25) return "Needs Targeted Review";
  return "Foundational Gap";
}

/**
 * Deterministic backend calculation of overall interview score (0-100) and skill scores
 * from saved question-level evaluations.
 */
export function computeInterviewAggregateScores(answerEvaluations = [], rubricConfig = null) {
  const cfg = rubricConfig || getRubricConfig("technical");
  const scorable = [];
  const evaluatedOnly = [];
  let evaluatedCount = 0;
  let unansweredCount = 0;
  let timedOutCount = 0;
  let technicalFailureCount = 0;

  for (const item of answerEvaluations) {
    const status = item.answer_status || item.answerStatus || ANSWER_STATUS.EVALUATED;
    if (
      status === ANSWER_STATUS.EVALUATION_PENDING ||
      isTechnicalFailureStatus(status) ||
      item.excluded_from_score ||
      item.excludedFromScore
    ) {
      technicalFailureCount++;
      continue;
    }
    if (status === ANSWER_STATUS.TIMED_OUT) {
      timedOutCount++;
      scorable.push(item);
      continue;
    }
    if (status === ANSWER_STATUS.UNANSWERED) {
      unansweredCount++;
      scorable.push(item);
      continue;
    }
    evaluatedCount++;
    evaluatedOnly.push(item);
    scorable.push(item);
  }

  // Backward-compatible: if scorable is empty and no technical failures, return 0.
  // If technical failures prevented all questions from scoring, report scoreStatus = "unavailable"
  const hasScorable = scorable.length > 0;
  const extractItemScore100 = (item) => {
    const s100 =
      item.score_100 !== undefined && item.score_100 !== null
        ? Number(item.score_100)
        : item.rating_0_4 !== undefined && item.rating_0_4 !== null
        ? Math.round((Number(item.rating_0_4) / 4) * 100)
        : item.rating !== undefined && item.rating !== null
        ? Math.round((Number(item.rating) / 10) * 100)
        : 0;
    return Math.max(0, Math.min(100, s100));
  };
  const overallScore100 = hasScorable
    ? Math.round(scorable.reduce((sum, item) => sum + extractItemScore100(item), 0) / scorable.length)
    : 0;
  const answeredOnlyAverage100 =
    evaluatedOnly.length > 0
      ? Math.round(evaluatedOnly.reduce((sum, item) => sum + extractItemScore100(item), 0) / evaluatedOnly.length)
      : 0;

  const overallRating04 = hasScorable
    ? Number(((overallScore100 / 100) * 4).toFixed(2))
    : 0.0;

  // Aggregate skill scores across each rubric dimension
  const dimAccum = new Map();
  for (const dim of cfg.dimensions) {
    dimAccum.set(dim.key, {
      key: dim.key,
      label: dim.label,
      weight: dim.weight,
      description: dim.description,
      sum04: 0,
      count: 0,
    });
  }

  for (const item of scorable) {
    const breakdown = Array.isArray(item.dimension_breakdown)
      ? item.dimension_breakdown
      : Array.isArray(item.dimensionBreakdown)
      ? item.dimensionBreakdown
      : [];

    if (breakdown.length > 0) {
      for (const b of breakdown) {
        if (b.score04 === null || b.score04 === undefined) continue;
        if (!dimAccum.has(b.key)) {
          dimAccum.set(b.key, {
            key: b.key,
            label: b.label || b.key,
            weight: b.weight || 0.2,
            description: "",
            sum04: 0,
            count: 0,
          });
        }
        const entry = dimAccum.get(b.key);
        entry.sum04 += Number(b.score04);
        entry.count += 1;
      }
    } else if (item.scores && typeof item.scores === "object") {
      for (const dim of cfg.dimensions) {
        const raw = item.scores[dim.key] ?? item.scores[mapToLegacyDimensionAlias(dim.key)];
        const val04 = normalizeDimensionTo04(raw, "auto");
        if (val04 !== null) {
          const entry = dimAccum.get(dim.key);
          entry.sum04 += val04;
          entry.count += 1;
        }
      }
    }
  }

  const skillScores = [];
  for (const entry of dimAccum.values()) {
    const avg04 = entry.count > 0 ? Number((entry.sum04 / entry.count).toFixed(2)) : 0;
    const score100 = entry.count > 0 ? Math.round((avg04 / 4) * 100) : 0;
    skillScores.push({
      key: entry.key,
      label: entry.label,
      weight: entry.weight,
      description: entry.description,
      score04: avg04,
      score100,
      applicableQuestions: entry.count,
    });
  }

  const scoreStatus =
    !hasScorable && technicalFailureCount > 0
      ? "unavailable_technical_failure"
      : technicalFailureCount > 0
      ? "partial_technical_failure"
      : "complete";

  return {
    overall_score: overallScore100,
    overall_rating_0_4: overallRating04,
    grade: deriveGradeFromScore100(hasScorable ? overallScore100 : null),
    performance_band: derivePerformanceBand(hasScorable ? overallScore100 : null),
    skill_scores: skillScores,
    evaluated_questions_count: evaluatedCount,
    answered_questions_count: evaluatedCount,
    answered_only_average: answeredOnlyAverage100,
    unanswered_questions_count: unansweredCount + timedOutCount,
    timed_out_questions_count: timedOutCount,
    technical_failure_count: technicalFailureCount,
    total_questions_count: answerEvaluations.length,
    scorable_questions_count: scorable.length,
    score_status: scoreStatus,
  };
}

const KNOWN_TECH_ACRONYMS = new Set([
  "sql", "nosql", "jwt", "css", "scss", "html", "xml", "json", "yaml", "toml", "csv", "tsv",
  "aws", "gcp", "gke", "aks", "eks", "ecs", "rds", "sqs", "sns", "ses", "iam", "vpc", "cdn",
  "kms", "waf", "elb", "alb", "nlb", "dns", "tcp", "udp", "tls", "ssl", "ssh", "bgp", "nat",
  "vpn", "acl", "http", "https", "grpc", "rest", "crud", "k8s", "orm", "sdk", "cli", "api",
  "llm", "llms", "rag", "rrf", "nlp", "cnn", "rnn", "lstm", "hnsw", "ivf", "gpu", "cpu", "ram",
  "ssd", "hdd", "jvm", "jre", "jdk", "gc", "bfs", "dfs", "bst", "avl", "lru", "lfu", "fifo",
  "lifo", "mvc", "mvvm", "spa", "ssr", "ssg", "isr", "pwa", "dom", "ttl", "qps", "rps", "sla",
  "slo", "sli", "mttr", "mtbf", "rbac", "abac", "sso", "saml", "oidc", "cors", "csrf", "xss",
  "ssrf", "ddos", "rce", "dlq", "wal", "mvcc", "acid", "cqrs", "tdd", "bdd", "etl", "dbt",
  "iac", "cicd", "npm", "pip", "ide", "ast", "jit", "aot", "wasm", "oom", "pid", "crc", "sha",
  "aes", "rsa", "hmac", "sse", "rpc", "ipc", "pdf", "docx", "txt", "png", "jpg", "svg", "webp",
  "vad", "stt", "tts", "asr", "ocr", "ui", "ux", "pr", "mr", "mvp", "poc", "oop", "fp", "io",
  "os", "vm", "db", "dbms", "rdbms", "s3", "ec2", "2pc", "3pc", "cap", "ip", "id", "url", "uri",
]);

/**
 * Detects obvious keyboard-mashing, random consonant noise, or severely corrupted STT transcripts
 * (e.g. "GFCH HGJ JHJVG JH JHVHJ KB JV") so we never burn LLM tokens or grade noise as a real answer.
 */
export function detectGibberishOrCorruptedTranscript(transcript = "") {
  const raw = String(transcript || "").trim();
  if (!raw) return { isGibberish: false, reason: null };

  const tokens = raw
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9+#./-]+$/g, ""))
    .filter((t) => t.length > 0);
  if (tokens.length < 3) return { isGibberish: false, reason: null };

  const alphaTokens = tokens.filter((t) => /[a-zA-Z]/.test(t));
  if (alphaTokens.length === 0) {
    return { isGibberish: true, reason: "no_readable_words" };
  }

  let suspiciousCount = 0;
  let uniqueTokens = new Set();
  for (const tok of alphaTokens) {
    const low = tok.toLowerCase().replace(/[^a-z0-9]/g, "");
    uniqueTokens.add(low);
    if (!low) {
      suspiciousCount++;
      continue;
    }
    if (KNOWN_TECH_ACRONYMS.has(low)) continue;
    if (/^(?:i|a|to|of|in|on|at|by|is|it|as|be|or|an|we|do|go|no|so|if|my|up|us|me|he|vs)$/i.test(low)) continue;
    // Long repeated character runs like "aaaaaa" or "hhhhhh"
    if (/(.)\1{3,}/.test(low)) {
      suspiciousCount++;
      continue;
    }
    const letters = low.replace(/[^a-z]/g, "");
    const vowels = (letters.match(/[aeiouy]/g) || []).length;
    // Purely vowelless alphabetic token >= 2 chars that isn't a known tech acronym (e.g., "GFCH", "HGJ", "JH", "KB", "JV")
    if (letters.length >= 2 && vowels === 0) {
      suspiciousCount++;
      continue;
    }
    // 5+ consecutive consonants inside a token (excluding common English/tech clusters via relaxed check)
    if (letters.length >= 6 && /[bcdfghjklmnpqrstvwxz]{5,}/.test(letters)) {
      suspiciousCount++;
      continue;
    }
  }

  const ratio = suspiciousCount / alphaTokens.length;
  // Also catch extreme single-word repetition like "test test test test test"
  if (alphaTokens.length >= 4 && uniqueTokens.size === 1) {
    return { isGibberish: true, reason: "repeated_noise_token" };
  }
  if (alphaTokens.length >= 3 && ratio >= 0.65) {
    return { isGibberish: true, reason: "corrupted_or_unintelligible_transcript" };
  }
  return { isGibberish: false, reason: null };
}
