/**
 * Shared Question Schema Builder & Hydrator for PrepSpaces Expanded Interview Banks.
 * Guarantees every question satisfies Section 7 schema:
 * - id, categoryId, companyId (optional), moduleId, subtopicId, subtopic
 * - difficulty, experienceLevel, interviewRound, questionType
 * - question, expectedAnswer, expectedPoints, context, keywords, followUp
 * - practicalScenario (where relevant), codingTestCases (where relevant)
 */

const DIFF_TO_EXP = {
  easy: "beginner",
  medium: "intermediate",
  hard: "advanced",
  expert: "expert",
};

function slugifyId(str = "") {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Hydrates a compact question tuple or object into the full interview question schema.
 * Compact tuple format:
 * [difficulty, questionType, round, subtopic, question, expectedAnswer, keywords, followUp, extra?]
 * where extra (optional) can contain: { points, scenario, testCases, experienceLevel }
 */
export function buildModuleQuestions(categoryId, moduleId, items = [], companyId = null) {
  const prefix = companyId ? `${companyId}_${moduleId}` : `${categoryId}_${moduleId}`;
  return items.map((item, idx) => {
    if (!Array.isArray(item)) {
      const diff = item.difficulty || "medium";
      const points = item.expectedPoints || (item.expectedAnswer ? [item.expectedAnswer] : []);
      return {
        id: item.id || `${prefix}_${String(idx + 1).padStart(3, "0")}`,
        categoryId,
        ...(companyId ? { companyId } : {}),
        moduleId,
        subtopicId: item.subtopicId || slugifyId(item.subtopic || moduleId),
        subtopic: item.subtopic || moduleId,
        topic: item.subtopic || moduleId,
        difficulty: diff,
        experienceLevel: item.experienceLevel || DIFF_TO_EXP[diff] || "intermediate",
        interviewRound: item.interviewRound || "technical",
        questionType: item.questionType || "conceptual",
        question: item.question,
        expectedAnswer: item.expectedAnswer || points.join("; "),
        expectedPoints: points,
        context: item.context || `Expected focus areas: ${points.join("; ")}.`,
        keywords: item.keywords || [],
        followUp: item.followUp || null,
        ...(item.practicalScenario ? { practicalScenario: item.practicalScenario } : {}),
        ...(item.codingTestCases ? { codingTestCases: item.codingTestCases } : {}),
      };
    }

    const [
      difficulty,
      questionType,
      interviewRound,
      subtopic,
      question,
      expectedAnswer,
      keywords,
      followUp,
      extra = {},
    ] = item;

    const points =
      Array.isArray(extra.points) && extra.points.length > 0
        ? extra.points
        : expectedAnswer
            .split(/;\s+|\.\s+(?=[A-Z])/)
            .map((s) => s.trim().replace(/\.$/, ""))
            .filter((s) => s.length > 8);

    const resolvedPoints = points.length > 0 ? points : [expectedAnswer];

    return {
      id: `${prefix}_${String(idx + 1).padStart(3, "0")}`,
      categoryId,
      ...(companyId ? { companyId } : {}),
      moduleId,
      subtopicId: slugifyId(subtopic || moduleId),
      subtopic: subtopic || moduleId,
      topic: subtopic || moduleId,
      difficulty: difficulty || "medium",
      experienceLevel: extra.experienceLevel || DIFF_TO_EXP[difficulty] || "intermediate",
      interviewRound: interviewRound || "technical",
      questionType: questionType || "conceptual",
      question,
      expectedAnswer,
      expectedPoints: resolvedPoints,
      context: `Expected focus areas: ${resolvedPoints.join("; ")}.`,
      keywords: Array.isArray(keywords) ? keywords : [],
      followUp: followUp || null,
      ...(extra.scenario ? { practicalScenario: extra.scenario } : {}),
      ...(extra.testCases ? { codingTestCases: extra.testCases } : {}),
    };
  });
}

export function hydrateDomainBank(rawMap) {
  const out = {};
  for (const [catId, modulesMap] of Object.entries(rawMap)) {
    out[catId] = {};
    for (const [modId, items] of Object.entries(modulesMap)) {
      out[catId][modId] = buildModuleQuestions(catId, modId, items, null);
    }
  }
  return out;
}

export function hydrateCompanyBanks(companyMap) {
  const out = {};
  for (const [compId, modulesMap] of Object.entries(companyMap)) {
    out[compId] = {};
    for (const [modId, items] of Object.entries(modulesMap)) {
      out[compId][modId] = buildModuleQuestions("company-specific", modId, items, compId);
    }
  }
  return out;
}
