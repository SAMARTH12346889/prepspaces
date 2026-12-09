/**
 * PrepSpaces Course & Module Catalog Mapper
 *
 * Maps identified weak topics, missed concepts, and interview modules strictly
 * to real, verified PrepSpaces courses, modules, lessons, and routes in VERIFIED_COURSE_CATALOG.
 * Never invents courses, module names, or URLs.
 */

import { VERIFIED_COURSE_CATALOG } from "../data/courseCatalogRegistry.js";
import { PREPSPACES_COURSES, normalizeModuleId } from "../config/courseInterviewConfig.js";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "when", "what", "how",
  "why", "does", "are", "your", "about", "between", "which", "where", "more", "than",
  "using", "used", "explain", "describe", "core", "concepts", "practical", "trade",
  "offs", "production", "systems", "system", "engineering", "fundamentals", "module",
]);

function tokenize(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9+.#-]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

/**
 * Resolves a course's module from any interview moduleId (e.g. "M11", "rag-architecture", "caching")
 * to its real entry in VERIFIED_COURSE_CATALOG.
 */
export function resolveVerifiedModule(courseId, moduleId) {
  const course = VERIFIED_COURSE_CATALOG[courseId];
  if (!course || !Array.isArray(course.modules)) return null;
  if (!moduleId || moduleId === "all") return null;

  const norm = normalizeModuleId(moduleId, courseId);
  const lowerRaw = String(moduleId).trim().toLowerCase();
  const lowerNorm = String(norm).trim().toLowerCase();

  // Direct id or route slug match
  let found = course.modules.find(
    (m) =>
      m.id.toLowerCase() === lowerRaw ||
      m.id.toLowerCase() === lowerNorm ||
      (m.route && m.route.toLowerCase().endsWith(`/${lowerRaw}`))
  );
  if (found) return found;

  // Match M01..M24 numeric index via courseInterviewConfig slug or index
  const mMatch = String(norm).match(/^M(\d{2})$/i);
  if (mMatch) {
    const idx = parseInt(mMatch[1], 10);
    found = course.modules.find((m) => m.index === idx);
    if (found) return found;
  }

  // Match via courseInterviewConfig slug
  const interviewCourse = PREPSPACES_COURSES.find((c) => c.id === courseId);
  if (interviewCourse) {
    const cfgMod = interviewCourse.modules.find(
      (m) => m.id.toLowerCase() === lowerNorm || m.id.toLowerCase() === lowerRaw
    );
    if (cfgMod?.slug) {
      found = course.modules.find((m) => m.id.toLowerCase() === cfgMod.slug.toLowerCase());
      if (found) return found;
    }
  }

  return null;
}

/**
 * Finds the matching interview moduleId (for /interview?courseId=...&moduleId=...)
 * corresponding to a catalog module.
 */
export function resolveInterviewPracticeParams(courseId, verifiedModule) {
  const interviewCourse = PREPSPACES_COURSES.find((c) => c.id === courseId);
  if (!interviewCourse) {
    return {
      courseId: "ai-engineering",
      moduleId: "all",
      interviewRoute: "/interview?courseId=ai-engineering&moduleId=all",
    };
  }
  if (!verifiedModule) {
    return {
      courseId: interviewCourse.id,
      moduleId: "all",
      interviewRoute: `/interview?courseId=${encodeURIComponent(interviewCourse.id)}&moduleId=all`,
    };
  }

  const targetId = String(verifiedModule.id || verifiedModule.moduleId || "").toLowerCase();
  const targetIndex = verifiedModule.index ?? verifiedModule.moduleIndex;

  const bySlug = interviewCourse.modules.find(
    (m) =>
      String(m.id || "").toLowerCase() === targetId ||
      (m.slug && String(m.slug).toLowerCase() === targetId)
  );
  if (bySlug) {
    return {
      courseId: interviewCourse.id,
      moduleId: bySlug.id,
      interviewRoute: `/interview?courseId=${encodeURIComponent(interviewCourse.id)}&moduleId=${encodeURIComponent(bySlug.id)}`,
    };
  }

  if (interviewCourse.id === "ai-engineering" && targetIndex) {
    const mId = `M${String(targetIndex).padStart(2, "0")}`;
    return {
      courseId: "ai-engineering",
      moduleId: mId,
      interviewRoute: `/interview?courseId=ai-engineering&moduleId=${encodeURIComponent(mId)}`,
    };
  }

  return {
    courseId: interviewCourse.id,
    moduleId: "all",
    interviewRoute: `/interview?courseId=${encodeURIComponent(interviewCourse.id)}&moduleId=all`,
  };
}

/**
 * Scores how strongly a verified module matches a set of gap/topic tokens.
 */
function scoreModuleRelevance(mod, targetTokens, primaryCourseId, modCourseId, explicitModHit) {
  let score = explicitModHit ? 10 : 0;
  if (modCourseId === primaryCourseId) score += 2;

  const modText = `${mod.name} ${mod.id} ${(mod.lessons || []).join(" ")}`.toLowerCase();
  const modTokens = new Set(tokenize(modText));

  for (const tok of targetTokens) {
    if (modTokens.has(tok)) {
      score += 3;
    } else if (tok.length >= 4 && modText.includes(tok)) {
      score += 1.5;
    }
  }
  return score;
}

/**
 * Builds an actionable, catalog-grounded Personal Improvement Plan
 * from weak questions, concept analysis, and interview context.
 */
export function buildCatalogImprovementPlan({
  courseId = "ai-engineering",
  moduleId = "all",
  answerEvaluations = [],
  conceptAnalysis = {},
}) {
  const primaryCourse = VERIFIED_COURSE_CATALOG[courseId] || VERIFIED_COURSE_CATALOG["ai-engineering"];
  const gapConcepts = [
    ...(conceptAnalysis.knowledge_gaps || []),
    ...(conceptAnalysis.partially_understood_concepts || []),
  ];

  // Collect weak/partial questions ordered by lowest score first (excluding technical failures unless no other gaps)
  const sortedWeakQuestions = [...answerEvaluations]
    .filter((q) => !q.excluded_from_score && (q.score_100 === null || q.score_100 < 80))
    .sort((a, b) => (a.score_100 ?? 50) - (b.score_100 ?? 50));

  const recommendedMap = new Map();

  // 1. Direct module hits from weak/partial questions
  for (const q of sortedWeakQuestions) {
    const qMod = resolveVerifiedModule(courseId, q.moduleId || moduleId);
    const topicText = [
      q.topic,
      q.moduleTitle,
      ...(q.missing_concepts || q.missedPoints || []),
    ]
      .filter(Boolean)
      .join(" ");
    const targetTokens = new Set(tokenize(topicText));

    if (qMod) {
      const key = `${primaryCourse.id}:${qMod.id}`;
      const existing = recommendedMap.get(key);
      const priorityRank = (q.score_100 ?? 50) < 50 ? 1 : 2;
      const matchingLessons = (qMod.lessons || []).filter((l) =>
        tokenize(l).some((t) => targetTokens.has(t))
      );

      if (!existing) {
        recommendedMap.set(key, {
          courseId: primaryCourse.id,
          courseTitle: primaryCourse.title,
          courseRoute: primaryCourse.route,
          moduleId: qMod.id,
          moduleIndex: qMod.index,
          moduleName: qMod.name,
          moduleRoute: qMod.route,
          lessons: matchingLessons.length > 0 ? matchingLessons : (qMod.lessons || []).slice(0, 3),
          questionCount: qMod.questionCount || 0,
          priorityLevel: priorityRank === 1 ? "High Priority" : "Reinforce Depth",
          priorityScore: 20 - priorityRank * 2 + (100 - (q.score_100 ?? 50)) / 20,
          relatedQuestions: [`Q${q.questionNumber}`],
          focusConcepts: (q.missing_concepts || q.missedPoints || []).slice(0, 3),
          rationale:
            (q.score_100 ?? 0) < 50
              ? `Addresses fundamental gaps observed in Q${q.questionNumber} (${q.topic || qMod.name}).`
              : `Deepens partial understanding and production trade-offs from Q${q.questionNumber}.`,
        });
      } else {
        if (!existing.relatedQuestions.includes(`Q${q.questionNumber}`)) {
          existing.relatedQuestions.push(`Q${q.questionNumber}`);
        }
        for (const c of (q.missing_concepts || q.missedPoints || []).slice(0, 2)) {
          if (!existing.focusConcepts.includes(c) && existing.focusConcepts.length < 4) {
            existing.focusConcepts.push(c);
          }
        }
        existing.priorityScore += 3;
      }
    }
  }

  // 2. Semantic catalog search across primary course (and adjacent courses if needed) for remaining gaps
  if (recommendedMap.size < 3) {
    const gapTokens = new Set(
      tokenize(
        gapConcepts
          .map((g) => `${g.concept || ""} ${g.recommended_topic || ""} ${g.missing_detail || ""}`)
          .join(" ")
      )
    );
    if (gapTokens.size === 0 && moduleId && moduleId !== "all") {
      const explicitMod = resolveVerifiedModule(courseId, moduleId);
      if (explicitMod) {
        for (const t of tokenize(explicitMod.name)) gapTokens.add(t);
      }
    }

    const candidates = [];
    for (const mod of primaryCourse.modules || []) {
      const key = `${primaryCourse.id}:${mod.id}`;
      if (recommendedMap.has(key)) continue;
      const rel = scoreModuleRelevance(mod, gapTokens, courseId, primaryCourse.id, false);
      if (rel > 2 || recommendedMap.size === 0) {
        candidates.push({ course: primaryCourse, mod, rel });
      }
    }
    candidates.sort((a, b) => b.rel - a.rel || (a.mod.index || 0) - (b.mod.index || 0));

    for (const cand of candidates.slice(0, Math.max(0, 4 - recommendedMap.size))) {
      const key = `${cand.course.id}:${cand.mod.id}`;
      recommendedMap.set(key, {
        courseId: cand.course.id,
        courseTitle: cand.course.title,
        courseRoute: cand.course.route,
        moduleId: cand.mod.id,
        moduleIndex: cand.mod.index,
        moduleName: cand.mod.name,
        moduleRoute: cand.mod.route,
        lessons: (cand.mod.lessons || []).slice(0, 3),
        questionCount: cand.mod.questionCount || 0,
        priorityLevel: "Recommended Module",
        priorityScore: cand.rel,
        relatedQuestions: [],
        focusConcepts: gapConcepts.slice(0, 2).map((g) => g.concept).filter(Boolean),
        rationale: `Strengthens foundational mastery in ${cand.mod.name} within ${cand.course.title}.`,
      });
    }
  }

  // Sort recommended modules logically: High Priority first, then by curriculum module index
  const recommendedModules = Array.from(recommendedMap.values())
    .sort((a, b) => {
      if (a.priorityLevel === "High Priority" && b.priorityLevel !== "High Priority") return -1;
      if (b.priorityLevel === "High Priority" && a.priorityLevel !== "High Priority") return 1;
      return (a.moduleIndex || 99) - (b.moduleIndex || 99);
    })
    .slice(0, 5)
    .map((m, idx) => {
      const practice = resolveInterviewPracticeParams(m.courseId, m);
      return {
        step: idx + 1,
        courseId: m.courseId,
        courseTitle: m.courseTitle,
        courseRoute: m.courseRoute,
        moduleId: m.moduleId,
        moduleIndex: m.moduleIndex,
        moduleName: m.moduleName,
        moduleRoute: m.moduleRoute,
        lessons: m.lessons,
        questionCount: m.questionCount,
        priorityLevel: m.priorityLevel,
        relatedQuestions: m.relatedQuestions,
        focusConcepts: m.focusConcepts,
        rationale: m.rationale,
        practiceInterviewRoute: practice.interviewRoute,
      };
    });

  // Build priority topics list
  const priorityTopics = gapConcepts.slice(0, 5).map((g, idx) => {
    const matchedMod =
      recommendedModules.find((rm) =>
        (g.question_numbers || []).some((qn) => rm.relatedQuestions.includes(`Q${qn}`))
      ) || recommendedModules[0] || null;

    return {
      order: idx + 1,
      topic: g.concept || g.recommended_topic,
      severity: g.severity || (g.category === "gap" ? "high" : "medium"),
      reason: g.missing_detail || g.evidence || "Needs deeper accuracy and practical trade-off coverage.",
      questionRefs: (g.question_numbers || []).map((n) => `Q${n}`),
      moduleName: matchedMod?.moduleName || primaryCourse.title,
      moduleRoute: matchedMod?.moduleRoute || primaryCourse.route,
    };
  });

  // Build targeted practice exercises grounded in actual modules and missed concepts
  const targetedExercises = recommendedModules.slice(0, 4).map((mod, idx) => ({
    id: `ex_${idx + 1}`,
    title:
      mod.focusConcepts.length > 0
        ? `Drill: ${mod.focusConcepts[0]}`
        : `Complete ${mod.moduleName} Assessment`,
    description:
      mod.questionCount > 0
        ? `Review the ${mod.moduleName} material${mod.lessons?.length ? ` (${mod.lessons[0]})` : ""} and complete the ${mod.questionCount}-question module quiz, then practice explaining trade-offs aloud in the Answer Improvement Studio.`
        : `Review ${mod.moduleName} and practice answering ${mod.relatedQuestions.join(", ") || "core questions"} using the Answer Improvement Studio.`,
    moduleName: mod.moduleName,
    moduleRoute: mod.moduleRoute,
    relatedQuestions: mod.relatedQuestions,
  }));

  // Build suggested next mock interview practice options
  const nextInterviewPractice = [];
  if (recommendedModules.length > 0) {
    const topTarget = recommendedModules[0];
    nextInterviewPractice.push({
      title: `Targeted Drill: ${topTarget.moduleName}`,
      description: `Focused mock interview on your highest-priority gap area in ${topTarget.courseTitle}.`,
      courseId: topTarget.courseId,
      moduleId: resolveInterviewPracticeParams(topTarget.courseId, topTarget).moduleId,
      route: topTarget.practiceInterviewRoute,
    });
  }
  nextInterviewPractice.push({
    title: `Full ${primaryCourse.title} Retake`,
    description: `Re-test breadth and retention across all modules in ${primaryCourse.title}.`,
    courseId: primaryCourse.id,
    moduleId: "all",
    route: `/interview?courseId=${encodeURIComponent(primaryCourse.id)}&moduleId=all`,
  });

  return {
    course_id: primaryCourse.id,
    course_title: primaryCourse.title,
    course_route: primaryCourse.route,
    priority_topics: priorityTopics,
    recommended_modules: recommendedModules,
    targeted_exercises: targetedExercises,
    next_interview_practice: nextInterviewPractice,
    study_sequence: recommendedModules.map((m) => ({
      step: m.step,
      label: m.moduleName,
      courseTitle: m.courseTitle,
      route: m.moduleRoute,
      goal: m.rationale,
    })),
  };
}
