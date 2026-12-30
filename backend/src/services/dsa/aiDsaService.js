/**
 * PrepSpaces DSA Arena — AI Real-World Problem Generator & Progressive Hints.
 *
 * ZERO-BUDGET COMPLIANCE:
 * - Reuses existing free-tier `callMultiProviderTextLlm()` (Gemini 3.5 Flash-Lite).
 * - Never calls paid providers (OpenRouter remains permanently disabled).
 * - Caches hints in D1 (`dsa_ai_hint_cache`) so repeated requests cost 0 tokens.
 * - AI-generated problems start in `validation_pending` and MUST pass
 *   `verifyProblemReferenceSolutions()` before an admin can publish them.
 * - AI NEVER marks a student submission as Accepted.
 */

import { callMultiProviderTextLlm } from "../geminiClient.js";
import {
  getProblemForHints,
  getCachedHint,
  saveCachedHint,
  getTopicBySlug,
  createGenerationJob,
  updateGenerationJob,
  insertDraftProblemBundle,
  countSimilarProblemTitle,
  countGenerationJobsSince,
  getDsaAiUsageSummary,
  getProblemStatusAdmin,
  getProblemForExecution,
  markProblemLanguageVerified,
  updateProblemStatusAdmin,
} from "../../repositories/dsaRepository.js";
import { checkAndIncrementRateLimit } from "../storageService.js";
import {
  SUPPORTED_LANGUAGES,
  VERDICTS,
  DSA_LIMITS,
  generateId,
  slugifyTitle,
  safeJsonParse,
} from "./dsaConstants.js";
import { resolveCodeExecutionProvider } from "./codeExecutionProvider.js";
import { assembleExecutableSource, compareOutputs } from "./harnessService.js";

const HINT_LEVEL_LABELS = {
  1: "Conceptual Hint",
  2: "Algorithmic Direction",
  3: "Specific Guidance",
  4: "Detailed Explanation",
};

function parseJsonBlock(text = "") {
  const raw = String(text || "").trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : raw;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Generates or retrieves a cached progressive hint (Levels 1..4) for a problem.
 * Falls back cleanly to curated problem hints if Gemini quota is unavailable.
 */
export async function getProgressiveHint(env, { userId = null, problemId, level = 1, language = null, code = "", question = "" }) {
  const safeLevel = Math.min(4, Math.max(1, Math.floor(Number(level) || 1)));
  const problem = await getProblemForHints(env, problemId);
  if (!problem) {
    return { ok: false, status: 404, error: "Not Found", message: "Published problem not found." };
  }

  const isGeneric = !code.trim() && !question.trim();
  const conceptKey = isGeneric ? "general" : "custom";

  // 1. Check shared D1 cache first for generic level hints (0 AI tokens spent, never rate-limited)
  if (isGeneric) {
    const cached = await getCachedHint(env, problemId, safeLevel, conceptKey);
    if (cached?.content) {
      return {
        ok: true,
        hint: { ...cached.content, level: safeLevel, label: HINT_LEVEL_LABELS[safeLevel], cached: true },
      };
    }
  }

  // 2. Enforce isolated per-user DSA AI hint quotas (preserves interview AI capacity)
  if (userId) {
    const dayKey = new Date().toISOString().slice(0, 10);
    const minCheck = await checkAndIncrementRateLimit(`dsa:ai:hint_min:${userId}`, DSA_LIMITS.AI_HINTS_PER_USER_PER_MINUTE, 60, env).catch(() => ({ allowed: true }));
    if (!minCheck.allowed) {
      return { ok: false, status: 429, error: "Too Many Requests", message: "Hint rate limit reached. Please wait a minute." };
    }
    const dayCheck = await checkAndIncrementRateLimit(`dsa:ai:hint_day:${userId}:${dayKey}`, DSA_LIMITS.AI_HINTS_PER_USER_PER_DAY, 86400, env).catch(() => ({ allowed: true }));
    if (!dayCheck.allowed) {
      return { ok: false, status: 429, error: "Too Many Requests", message: "Daily AI hint limit reached. Curated hints remain available tomorrow." };
    }
  }

  // 3. Try free-tier Gemini via existing multi-provider adapter
  const hasGeminiKey = Boolean(env?.GEMINI_API_KEY || env?.GEMINI_API_KEY_1 || env?.GEMINI_API_KEY_2 || env?.GEMINI_API_KEY_3);
  if (hasGeminiKey) {
    try {
      const systemPrompt = `You are a PrepSpaces DSA tutor. Return ONLY concise JSON with keys: {"message": string, "concept": string, "complexityNote": string}.
Strict rules:
- Level 1: subtle conceptual hint ONLY. Do NOT reveal the algorithm name or full solution.
- Level 2: algorithmic direction / data structure hint. Do NOT give complete code.
- Level 3: specific step-by-step approach & edge cases. Do NOT give full copy-paste code.
- Level 4: detailed walkthrough with time & space complexity explanation.
- Never claim a submission passed or failed officially.`;

      const userPrompt = `Problem: ${problem.title} (${problem.topicName}, ${problem.difficulty})
Description: ${problem.description.slice(0, 1200)}
Expected Time: ${problem.expectedTimeComplexity} | Space: ${problem.expectedSpaceComplexity}
Requested Hint Level: ${safeLevel} (${HINT_LEVEL_LABELS[safeLevel]})
${language ? `Student Language: ${language}` : ""}
${code.trim() ? `Student Attempt (untrusted, analyze for possible logical bugs without writing the whole solution):\n${code.slice(0, 2000)}` : ""}
${question.trim() ? `Student Question: ${question.slice(0, 300)}` : ""}`;

      const llmRes = await callMultiProviderTextLlm({
        systemPrompt,
        userPrompt,
        env,
        estimatedTokens: 700,
        maxOutputTokens: 512,
        temperature: 0.3,
        operationType: "dsa_hint",
        timeoutMs: 10_000,
      });

      const parsed = llmRes?.parsed || parseJsonBlock(llmRes?.rawText || llmRes?.text || llmRes?.content || "");
      if (parsed?.message) {
        const payload = {
          message: String(parsed.message).slice(0, 2500),
          concept: String(parsed.concept || problem.topicName).slice(0, 200),
          complexityNote: String(parsed.complexityNote || `Target: ${problem.expectedTimeComplexity} time, ${problem.expectedSpaceComplexity} space.`).slice(0, 300),
          source: "ai",
        };
        if (isGeneric) {
          await saveCachedHint(env, problemId, safeLevel, conceptKey, payload, llmRes?.modelUsed || llmRes?.model || "gemini").catch(() => {});
        }
        return {
          ok: true,
          hint: { ...payload, level: safeLevel, label: HINT_LEVEL_LABELS[safeLevel], cached: false },
        };
      }
    } catch (err) {
      console.warn("[AiDsaService] Gemini hint fallback:", err?.message || err);
    }
  }

  // 3. Deterministic curated hint fallback (always available at ₹0 cost)
  const curatedList = Array.isArray(problem.hints) ? problem.hints : [];
  const fallbackText =
    curatedList[safeLevel - 1] ||
    curatedList[curatedList.length - 1] ||
    `Focus on how ${problem.topicName} techniques reduce redundant work while satisfying all constraints.`;

  const fallbackPayload = {
    message: fallbackText,
    concept: problem.topicName,
    complexityNote:
      safeLevel >= 3
        ? `Expected complexity: ${problem.expectedTimeComplexity || "optimal"} time, ${problem.expectedSpaceComplexity || "minimal"} space.`
        : "Try analyzing the brute-force bottleneck first.",
    source: "curated",
  };

  return {
    ok: true,
    hint: { ...fallbackPayload, level: safeLevel, label: HINT_LEVEL_LABELS[safeLevel], cached: false },
  };
}

/**
 * Admin: Generate a structured real-world or standard DSA problem draft using Gemini.
 * Never publishes automatically — always lands in `validation_pending`.
 */
export async function generateDsaProblemDraft(env, params) {
  const topic = await getTopicBySlug(env, params.topicSlug);
  if (!topic) {
    return { ok: false, status: 404, error: "Not Found", message: `Topic '${params.topicSlug}' does not exist.` };
  }

  // Enforce isolated daily DSA generation cap so interview AI quota is never exhausted
  const todayStart = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
  const usedToday = await countGenerationJobsSince(env, todayStart);
  if (usedToday >= DSA_LIMITS.AI_GENERATIONS_PER_DAY) {
    return {
      ok: false,
      status: 429,
      error: "Too Many Requests",
      message: `Daily DSA AI generation limit reached (${DSA_LIMITS.AI_GENERATIONS_PER_DAY}/day).`,
    };
  }

  const jobId = await createGenerationJob(env, {
    requestedBy: params.requestedBy || "admin",
    topicSlug: topic.slug,
    subtopic: params.subtopic || null,
    difficulty: params.difficulty,
    problemType: params.problemType,
    scenarioCategory: params.scenarioCategory || null,
    learningObjective: params.learningObjective || null,
    providerName: "gemini",
    modelName: env?.GEMINI_PRIMARY_MODEL || "gemini-3.5-flash-lite",
  });

  const hasGeminiKey = Boolean(env?.GEMINI_API_KEY || env?.GEMINI_API_KEY_1 || env?.GEMINI_API_KEY_2 || env?.GEMINI_API_KEY_3);
  if (!hasGeminiKey) {
    await updateGenerationJob(env, jobId, {
      status: "failed",
      errorMessage: "Gemini API key is not configured in this environment.",
      isTerminal: true,
    });
    return {
      ok: false,
      status: 503,
      jobId,
      error: "Service Unavailable",
      message: "Gemini API key is not configured. Configure GEMINI_API_KEY to enable AI problem generation.",
    };
  }

  try {
    await updateGenerationJob(env, jobId, { status: "generating" });

    const systemPrompt = `You are a senior algorithms problem author for PrepSpaces.
Return ONLY valid JSON describing ONE original coding problem with stdin/stdout trusted drivers for java, python, cpp, and javascript.
Required JSON keys:
title, realWorldScenario (null for standard), description, inputDescription, outputDescription,
constraints (string[]), examples ({input,output,explanation}[]), hints (4 progressive strings),
expectedTimeComplexity, expectedSpaceComplexity, tags (string[]),
comparisonMode ("exact"|"whitespace_normalized"|"numeric_tolerance"|"unordered_array"),
languages: array of 4 objects ({language, functionSignature, starterCode, trustedDriver, referenceSolution}),
testCases: array of >=5 objects ({isHidden: boolean, category, input, expectedOutput, explanation}).
Every real-world scenario must map to a genuine algorithmic problem.`;

    const userPrompt = `Topic: ${topic.name} (${topic.slug})
Subtopic: ${params.subtopic || "core"}
Difficulty: ${params.difficulty}
Type: ${params.problemType}
Scenario Category: ${params.scenarioCategory || (params.problemType === "real_world" ? "Cloud Computing" : "none")}
Learning Objective: ${params.learningObjective || "Solidify algorithmic reasoning and edge-case handling"}`;

    const llmRes = await callMultiProviderTextLlm({
      systemPrompt,
      userPrompt,
      env,
      estimatedTokens: 2800,
      maxOutputTokens: 3500,
      temperature: 0.35,
      operationType: "dsa_problem_generation",
      timeoutMs: 25_000,
    });

    const parsed = llmRes?.parsed || parseJsonBlock(llmRes?.rawText || llmRes?.text || llmRes?.content || "");
    if (!parsed || !parsed.title || !parsed.description || !Array.isArray(parsed.testCases) || !Array.isArray(parsed.languages)) {
      await updateGenerationJob(env, jobId, {
        status: "validation_failed",
        errorMessage: "AI output failed structured schema validation.",
        isTerminal: true,
      });
      return { ok: false, status: 502, jobId, error: "Bad Gateway", message: "AI returned malformed problem JSON." };
    }

    const dupCount = await countSimilarProblemTitle(env, parsed.title);
    if (dupCount > 0) {
      await updateGenerationJob(env, jobId, {
        status: "validation_failed",
        errorMessage: `Duplicate problem title detected: ${parsed.title}`,
        isTerminal: true,
      });
      return { ok: false, status: 409, jobId, error: "Conflict", message: "Generated title duplicates an existing problem." };
    }

    const refMap = {};
    const langBundles = [];
    for (const lang of SUPPORTED_LANGUAGES) {
      const entry = parsed.languages.find((l) => String(l?.language || "").toLowerCase() === lang);
      if (!entry || !entry.starterCode || !entry.referenceSolution) continue;
      refMap[lang] = entry.referenceSolution;
      langBundles.push({
        language: lang,
        starterCode: entry.starterCode,
        functionSignature: entry.functionSignature || "",
        trustedDriver: entry.trustedDriver || "",
      });
    }

    if (langBundles.length < 4) {
      await updateGenerationJob(env, jobId, {
        status: "validation_failed",
        errorMessage: `Expected all 4 language templates/solutions; got ${langBundles.length}.`,
        isTerminal: true,
      });
      return { ok: false, status: 502, jobId, error: "Bad Gateway", message: "Generated problem is missing one or more required languages." };
    }

    const problemId = generateId("prob");
    const slug = `${slugifyTitle(parsed.title)}-${problemId.slice(-5)}`;
    const problemCode = `AI-${problemId.slice(-5).toUpperCase()}`;

    await insertDraftProblemBundle(env, {
      id: problemId,
      slug,
      problemCode,
      title: String(parsed.title).slice(0, 140),
      difficulty: params.difficulty,
      problemType: params.problemType,
      primaryTopicId: topic.id,
      relatedTopicSlugs: [],
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 10) : [topic.slug],
      scenarioCategory: params.scenarioCategory || null,
      realWorldScenario: parsed.realWorldScenario || null,
      description: String(parsed.description),
      inputDescription: String(parsed.inputDescription || "Standard input."),
      outputDescription: String(parsed.outputDescription || "Standard output."),
      constraints: Array.isArray(parsed.constraints) ? parsed.constraints : [],
      examples: Array.isArray(parsed.examples) ? parsed.examples : [],
      hints: Array.isArray(parsed.hints) ? parsed.hints.slice(0, 4) : [],
      expectedTimeComplexity: String(parsed.expectedTimeComplexity || ""),
      expectedSpaceComplexity: String(parsed.expectedSpaceComplexity || ""),
      comparisonMode: ["exact", "whitespace_normalized", "numeric_tolerance", "unordered_array"].includes(parsed.comparisonMode)
        ? parsed.comparisonMode
        : "whitespace_normalized",
      referenceSolutions: refMap,
      status: "validation_pending",
      generationJobId: jobId,
      languages: langBundles,
      testCases: parsed.testCases.map((tc) => ({
        isHidden: Boolean(tc.isHidden),
        category: tc.category || (tc.isHidden ? "normal" : "sample"),
        input: String(tc.input ?? ""),
        expectedOutput: String(tc.expectedOutput ?? ""),
        explanation: tc.explanation || null,
      })),
    });

    await updateGenerationJob(env, jobId, {
      status: "awaiting_review",
      problemId,
      tokensEstimated: Number(llmRes?.tokenUsage?.total_tokens || 2800),
      modelName: llmRes?.modelUsed || llmRes?.model || null,
      isTerminal: true,
    });

    return { ok: true, jobId, problemId, slug, problemCode, status: "validation_pending" };
  } catch (err) {
    await updateGenerationJob(env, jobId, {
      status: "failed",
      errorMessage: err?.message || "Generation failed.",
      isTerminal: true,
    });
    return { ok: false, status: 502, jobId, error: "Bad Gateway", message: "AI problem generation failed." };
  }
}

/**
 * Runs every language's trusted reference solution against ALL test cases
 * using the configured CodeExecutionProvider. Only moves the problem to
 * `verified` if all 4 languages pass 100% of test cases.
 */
export async function verifyProblemReferenceSolutions(env, problemId, actorId = "admin") {
  const adminRow = await getProblemStatusAdmin(env, problemId);
  if (!adminRow) {
    return { ok: false, status: 404, error: "Not Found", message: "Problem not found." };
  }
  const refSolutions = safeJsonParse(adminRow.reference_solutions_json, {});
  const provider = resolveCodeExecutionProvider(env);
  if (!provider.isConfigured) {
    return {
      ok: false,
      status: 503,
      error: "Service Unavailable",
      message: "No execution provider is configured to verify reference solutions.",
    };
  }

  const languageReports = {};
  let allPassed = true;

  for (const lang of SUPPORTED_LANGUAGES) {
    const refCode = refSolutions[lang];
    const ctx = await getProblemForExecution(env, problemId, lang, { includeHidden: true });
    if (!refCode || !ctx?.languageConfig || !ctx.testCases.length) {
      languageReports[lang] = { ok: false, passed: 0, total: ctx?.testCases?.length || 0, reason: "Missing reference solution, driver, or test cases." };
      allPassed = false;
      await markProblemLanguageVerified(env, problemId, lang, false);
      continue;
    }

    const assembled = assembleExecutableSource(lang, refCode, ctx.languageConfig.trustedDriver);
    let passed = 0;
    let firstFailure = null;
    for (const tc of ctx.testCases) {
      const exec = await provider.execute({
        language: lang,
        sourceCode: assembled,
        stdin: tc.input,
        expectedOutput: tc.expectedOutput,
        timeLimitMs: ctx.timeLimitMs,
        memoryLimitKb: ctx.memoryLimitKb,
      });
      const ok = exec.verdict === VERDICTS.ACCEPTED && compareOutputs(exec.stdout, tc.expectedOutput, ctx.comparisonMode, ctx.numericTolerance);
      if (ok) {
        passed++;
      } else if (!firstFailure) {
        firstFailure = { verdict: exec.verdict, caseOrder: tc.order, error: exec.errorMessage || exec.compileOutput || exec.stderr || null };
      }
    }

    const langOk = passed === ctx.testCases.length;
    await markProblemLanguageVerified(env, problemId, lang, langOk);
    languageReports[lang] = { ok: langOk, passed, total: ctx.testCases.length, firstFailure };
    if (!langOk) allPassed = false;
  }

  const nextStatus = allPassed ? "verified" : "validation_failed";
  await updateProblemStatusAdmin(env, problemId, nextStatus, actorId, "verify_reference_solutions", {
    provider: provider.name,
    allPassed,
    languageReports,
  });

  return {
    ok: true,
    problemId,
    status: nextStatus,
    allPassed,
    provider: provider.name,
    languageReports,
  };
}

/**
 * Admin: Trigger a bounded batch of AI problem drafts (max 5 per request, daily cap enforced).
 */
export async function generateDsaProblemBatch(env, items = [], requestedBy = "admin") {
  const list = Array.isArray(items) ? items.slice(0, DSA_LIMITS.AI_BATCH_MAX_SIZE) : [];
  if (!list.length) {
    return { ok: false, status: 400, error: "Bad Request", message: "Batch items array is required." };
  }
  const results = [];
  for (const item of list) {
    const res = await generateDsaProblemDraft(env, { ...item, requestedBy });
    results.push(res);
    if (res.status === 429 || res.status === 503) break;
  }
  return {
    ok: true,
    requested: list.length,
    succeeded: results.filter((r) => r.ok).length,
    results,
  };
}

export async function getAiUsageReport(env) {
  return await getDsaAiUsageSummary(env);
}
