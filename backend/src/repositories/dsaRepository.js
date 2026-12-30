/**
 * PrepSpaces DSA Arena — D1 Data Access Repository.
 *
 * SECURITY INVARIANTS:
 * 1. Always uses prepared SQL statements with bound parameters.
 * 2. Public/student queries NEVER select `reference_solutions_json`, `trusted_driver`,
 *    or `dsa_test_cases` rows where `is_hidden = 1`.
 * 3. User-owned tables (`dsa_submissions`, `dsa_code_drafts`, `dsa_bookmarks`,
 *    `dsa_user_problem_progress`) always scope reads/writes by `user_id`.
 * 4. Fails closed with `DsaStorageError` (503) when D1 binding is missing.
 */

import { hasD1Binding } from "../services/storageService.js";
import { safeJsonParse, generateId, DSA_LIMITS } from "../services/dsa/dsaConstants.js";

export class DsaStorageError extends Error {
  constructor(message = "DSA database binding (SUBSCRIPTIONS_DB) is unavailable.") {
    super(message);
    this.name = "DsaStorageError";
    this.code = "DSA_STORAGE_UNAVAILABLE";
    this.status = 503;
  }
}

export function requireD1(env) {
  if (!hasD1Binding(env)) {
    throw new DsaStorageError();
  }
  return env.SUBSCRIPTIONS_DB;
}

function nowIso() {
  return new Date().toISOString();
}

function escapeLike(str = "") {
  return String(str).replace(/[\\%_]/g, "\\$&");
}

function formatTopicRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    subtopics: safeJsonParse(row.subtopics_json, []),
    sortOrder: Number(row.sort_order || 0),
    icon: row.icon || "code",
    totalProblems: Number(row.total_problems || 0),
    standardCount: Number(row.standard_count || 0),
    realWorldCount: Number(row.real_world_count || 0),
    interviewChallengeCount: Number(row.interview_challenge_count || 0),
    solvedCount: Number(row.solved_count || 0),
    attemptedCount: Number(row.attempted_count || 0),
  };
}

function formatPublicProblemSummary(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    problemCode: row.problem_code,
    title: row.title,
    difficulty: row.difficulty,
    problemType: row.problem_type,
    topicId: row.primary_topic_id,
    topicSlug: row.topic_slug || null,
    topicName: row.topic_name || null,
    relatedTopicSlugs: safeJsonParse(row.related_topic_slugs_json, []),
    tags: safeJsonParse(row.tags_json, []),
    scenarioCategory: row.scenario_category || null,
    expectedTimeComplexity: row.expected_time_complexity || "",
    expectedSpaceComplexity: row.expected_space_complexity || "",
    validationStatus: row.validation_status || "awaiting_execution_validation",
    validatedLanguages: safeJsonParse(row.validated_languages_json, []),
    isDailyChallenge: Boolean(row.is_daily_challenge),
    dailyChallengeDate: row.daily_challenge_date || null,
    languages: row.languages_csv ? String(row.languages_csv).split(",").filter(Boolean) : [],
    userStatus: row.user_status || "unsolved",
    isBookmarked: Boolean(row.is_bookmarked),
    publishedAt: row.published_at || null,
  };
}

// ============================================================
// TOPICS
// ============================================================

export async function listTopicsWithProgress(env, userId = null) {
  const db = requireD1(env);
  const res = await db
    .prepare(
      `SELECT
         t.id, t.slug, t.name, t.description, t.subtopics_json, t.sort_order, t.icon,
         COUNT(DISTINCT p.id) AS total_problems,
         COUNT(DISTINCT CASE WHEN p.problem_type = 'standard' THEN p.id END) AS standard_count,
         COUNT(DISTINCT CASE WHEN p.problem_type = 'real_world' THEN p.id END) AS real_world_count,
         COUNT(DISTINCT CASE WHEN p.problem_type = 'interview_challenge' THEN p.id END) AS interview_challenge_count,
         COUNT(DISTINCT CASE WHEN up.status = 'solved' THEN p.id END) AS solved_count,
         COUNT(DISTINCT CASE WHEN up.status = 'attempted' THEN p.id END) AS attempted_count
       FROM dsa_topics t
       LEFT JOIN dsa_problems p
         ON p.primary_topic_id = t.id AND p.status = 'published'
       LEFT JOIN dsa_user_problem_progress up
         ON up.problem_id = p.id AND up.user_id = ?1
       WHERE t.is_active = 1
       GROUP BY t.id
       ORDER BY t.sort_order ASC, t.name ASC`
    )
    .bind(userId || "__anon__")
    .all();

  return (res?.results || []).map(formatTopicRow);
}

export async function getTopicBySlug(env, slug, userId = null) {
  const db = requireD1(env);
  const row = await db
    .prepare(
      `SELECT
         t.id, t.slug, t.name, t.description, t.subtopics_json, t.sort_order, t.icon,
         COUNT(DISTINCT p.id) AS total_problems,
         COUNT(DISTINCT CASE WHEN p.problem_type = 'standard' THEN p.id END) AS standard_count,
         COUNT(DISTINCT CASE WHEN p.problem_type = 'real_world' THEN p.id END) AS real_world_count,
         COUNT(DISTINCT CASE WHEN p.problem_type = 'interview_challenge' THEN p.id END) AS interview_challenge_count,
         COUNT(DISTINCT CASE WHEN up.status = 'solved' THEN p.id END) AS solved_count,
         COUNT(DISTINCT CASE WHEN up.status = 'attempted' THEN p.id END) AS attempted_count
       FROM dsa_topics t
       LEFT JOIN dsa_problems p
         ON p.primary_topic_id = t.id AND p.status = 'published'
       LEFT JOIN dsa_user_problem_progress up
         ON up.problem_id = p.id AND up.user_id = ?2
       WHERE t.slug = ?1 AND t.is_active = 1
       GROUP BY t.id`
    )
    .bind(slug, userId || "__anon__")
    .first();

  return formatTopicRow(row);
}

// ============================================================
// PROBLEMS (PUBLIC / STUDENT SAFE PROJECTIONS)
// ============================================================

export async function listPublishedProblems(env, filters = {}, userId = null) {
  const db = requireD1(env);
  const page = Math.max(1, Math.floor(Number(filters.page) || 1));
  const pageSize = Math.min(
    DSA_LIMITS.MAX_PAGE_SIZE,
    Math.max(1, Math.floor(Number(filters.pageSize) || DSA_LIMITS.DEFAULT_PAGE_SIZE))
  );
  const offset = (page - 1) * pageSize;

  const where = ["p.status = 'published'"];
  const params = [userId || "__anon__"];
  let idx = 2;

  if (filters.topic) {
    where.push(`(t.slug = ?${idx} OR p.related_topic_slugs_json LIKE ?${idx + 1} ESCAPE '\\')`);
    params.push(filters.topic, `%"${escapeLike(filters.topic)}"%`);
    idx += 2;
  }
  if (filters.difficulty) {
    where.push(`p.difficulty = ?${idx}`);
    params.push(filters.difficulty);
    idx += 1;
  }
  if (filters.type) {
    where.push(`p.problem_type = ?${idx}`);
    params.push(filters.type);
    idx += 1;
  }
  if (filters.language) {
    where.push(
      `EXISTS (SELECT 1 FROM dsa_problem_languages plf WHERE plf.problem_id = p.id AND plf.language = ?${idx})`
    );
    params.push(filters.language);
    idx += 1;
  }
  if (filters.search) {
    const q = `%${escapeLike(String(filters.search).trim())}%`;
    where.push(
      `(p.title LIKE ?${idx} ESCAPE '\\' OR p.problem_code LIKE ?${idx} ESCAPE '\\' OR p.tags_json LIKE ?${idx} ESCAPE '\\' OR COALESCE(p.scenario_category, '') LIKE ?${idx} ESCAPE '\\')`
    );
    params.push(q);
    idx += 1;
  }
  if (filters.status === "solved") {
    where.push(`up.status = 'solved'`);
  } else if (filters.status === "attempted") {
    where.push(`up.status = 'attempted'`);
  } else if (filters.status === "unsolved") {
    where.push(`(up.status IS NULL OR up.status = 'viewed')`);
  } else if (filters.status === "bookmarked") {
    where.push(`bm.problem_id IS NOT NULL`);
  }

  const whereSql = where.join(" AND ");

  const countRow = await db
    .prepare(
      `SELECT COUNT(DISTINCT p.id) AS total
       FROM dsa_problems p
       INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
       LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
       LEFT JOIN dsa_bookmarks bm ON bm.problem_id = p.id AND bm.user_id = ?1
       WHERE ${whereSql}`
    )
    .bind(...params)
    .first();

  const total = Number(countRow?.total || 0);

  const listParams = [...params, pageSize, offset];
  const rows = await db
    .prepare(
      `SELECT
         p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
         p.primary_topic_id, p.related_topic_slugs_json, p.tags_json,
         p.scenario_category, p.expected_time_complexity, p.expected_space_complexity,
         p.validation_status, p.validated_languages_json,
         p.is_daily_challenge, p.daily_challenge_date, p.published_at,
         t.slug AS topic_slug, t.name AS topic_name,
         COALESCE(up.status, 'unsolved') AS user_status,
         CASE WHEN bm.problem_id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked,
         (SELECT GROUP_CONCAT(pl.language) FROM dsa_problem_languages pl WHERE pl.problem_id = p.id) AS languages_csv
       FROM dsa_problems p
       INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
       LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
       LEFT JOIN dsa_bookmarks bm ON bm.problem_id = p.id AND bm.user_id = ?1
       WHERE ${whereSql}
       ORDER BY p.is_daily_challenge DESC, p.problem_code ASC
       LIMIT ?${idx} OFFSET ?${idx + 1}`
    )
    .bind(...listParams)
    .all();

  return {
    items: (rows?.results || []).map(formatPublicProblemSummary),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

/**
 * Returns PUBLIC problem detail ONLY.
 * Explicitly excludes `reference_solutions_json`, `trusted_driver`, and hidden test cases.
 */
export async function getPublicProblemBySlug(env, slug, userId = null) {
  const db = requireD1(env);
  const row = await db
    .prepare(
      `SELECT
         p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
         p.primary_topic_id, p.related_topic_slugs_json, p.tags_json,
         p.scenario_category, p.real_world_scenario,
         p.description, p.input_description, p.output_description,
         p.constraints_json, p.examples_json, p.hints_json,
         p.expected_time_complexity, p.expected_space_complexity,
         p.execution_contract_json, p.comparison_mode,
         p.validation_status, p.validated_languages_json, p.validation_notes,
         p.is_daily_challenge, p.daily_challenge_date,
         p.time_limit_ms, p.memory_limit_kb, p.published_at,
         t.slug AS topic_slug, t.name AS topic_name,
         COALESCE(up.status, 'unsolved') AS user_status,
         CASE WHEN bm.problem_id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked
       FROM dsa_problems p
       INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
       LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?2
       LEFT JOIN dsa_bookmarks bm ON bm.problem_id = p.id AND bm.user_id = ?2
       WHERE p.slug = ?1 AND p.status = 'published'`
    )
    .bind(slug, userId || "__anon__")
    .first();

  if (!row) return null;

  const [langRows, publicTests] = await Promise.all([
    db
      .prepare(
        `SELECT language, starter_code, function_signature, is_verified
         FROM dsa_problem_languages
         WHERE problem_id = ?1
         ORDER BY language ASC`
      )
      .bind(row.id)
      .all(),
    db
      .prepare(
        `SELECT id, case_order, category, input_data, expected_output, explanation
         FROM dsa_test_cases
         WHERE problem_id = ?1 AND is_hidden = 0
         ORDER BY case_order ASC`
      )
      .bind(row.id)
      .all(),
  ]);

  const templates = {};
  const signatures = {};
  const languages = [];
  for (const l of langRows?.results || []) {
    languages.push(l.language);
    templates[l.language] = l.starter_code;
    signatures[l.language] = l.function_signature;
  }

  return {
    id: row.id,
    slug: row.slug,
    problemCode: row.problem_code,
    title: row.title,
    difficulty: row.difficulty,
    problemType: row.problem_type,
    topicId: row.primary_topic_id,
    topicSlug: row.topic_slug,
    topicName: row.topic_name,
    relatedTopicSlugs: safeJsonParse(row.related_topic_slugs_json, []),
    tags: safeJsonParse(row.tags_json, []),
    scenarioCategory: row.scenario_category || null,
    realWorldScenario: row.real_world_scenario || null,
    description: row.description,
    inputDescription: row.input_description,
    outputDescription: row.output_description,
    constraints: safeJsonParse(row.constraints_json, []),
    examples: safeJsonParse(row.examples_json, []),
    hintCount: safeJsonParse(row.hints_json, []).length,
    expectedTimeComplexity: row.expected_time_complexity || "",
    expectedSpaceComplexity: row.expected_space_complexity || "",
    executionContract: safeJsonParse(row.execution_contract_json, {}),
    comparisonMode: row.comparison_mode,
    validationStatus: row.validation_status || "awaiting_execution_validation",
    validatedLanguages: safeJsonParse(row.validated_languages_json, []),
    validationNotes: row.validation_notes || null,
    isDailyChallenge: Boolean(row.is_daily_challenge),
    dailyChallengeDate: row.daily_challenge_date || null,
    timeLimitMs: Number(row.time_limit_ms || DSA_LIMITS.DEFAULT_TIME_LIMIT_MS),
    memoryLimitKb: Number(row.memory_limit_kb || DSA_LIMITS.DEFAULT_MEMORY_LIMIT_KB),
    languages,
    starterCode: templates,
    functionSignatures: signatures,
    publicTestCases: (publicTests?.results || []).map((tc) => ({
      id: tc.id,
      order: Number(tc.case_order || 0),
      category: tc.category,
      input: tc.input_data,
      expectedOutput: tc.expected_output,
      explanation: tc.explanation || null,
    })),
    userStatus: row.user_status || "unsolved",
    isBookmarked: Boolean(row.is_bookmarked),
    publishedAt: row.published_at || null,
  };
}

/**
 * INTERNAL SERVER-ONLY helper: loads problem execution contract, trusted driver,
 * and test cases (including hidden tests). MUST NEVER be serialized directly to a client.
 */
export async function getProblemForExecution(env, problemId, language, { includeHidden = false } = {}) {
  const db = requireD1(env);
  const problem = await db
    .prepare(
      `SELECT id, slug, title, comparison_mode, numeric_tolerance,
              execution_contract_json, time_limit_ms, memory_limit_kb, status
       FROM dsa_problems
       WHERE id = ?1`
    )
    .bind(problemId)
    .first();

  if (!problem) return null;

  const langRow = await db
    .prepare(
      `SELECT language, starter_code, function_signature, trusted_driver, is_verified
       FROM dsa_problem_languages
       WHERE problem_id = ?1 AND language = ?2`
    )
    .bind(problemId, language)
    .first();

  const testsQuery = includeHidden
    ? db
        .prepare(
          `SELECT id, case_order, is_hidden, category, input_data, expected_output, explanation
           FROM dsa_test_cases
           WHERE problem_id = ?1
           ORDER BY is_hidden ASC, case_order ASC`
        )
        .bind(problemId)
    : db
        .prepare(
          `SELECT id, case_order, is_hidden, category, input_data, expected_output, explanation
           FROM dsa_test_cases
           WHERE problem_id = ?1 AND is_hidden = 0
           ORDER BY case_order ASC`
        )
        .bind(problemId);

  const testRows = await testsQuery.all();

  return {
    id: problem.id,
    slug: problem.slug,
    title: problem.title,
    status: problem.status,
    comparisonMode: problem.comparison_mode,
    numericTolerance: problem.numeric_tolerance,
    executionContract: safeJsonParse(problem.execution_contract_json, {}),
    timeLimitMs: Number(problem.time_limit_ms || DSA_LIMITS.DEFAULT_TIME_LIMIT_MS),
    memoryLimitKb: Number(problem.memory_limit_kb || DSA_LIMITS.DEFAULT_MEMORY_LIMIT_KB),
    languageConfig: langRow
      ? {
          language: langRow.language,
          starterCode: langRow.starter_code,
          functionSignature: langRow.function_signature,
          trustedDriver: langRow.trusted_driver,
          isVerified: Boolean(langRow.is_verified),
        }
      : null,
    testCases: (testRows?.results || []).map((t) => ({
      id: t.id,
      order: Number(t.case_order || 0),
      isHidden: Boolean(t.is_hidden),
      category: t.category,
      input: t.input_data,
      expectedOutput: t.expected_output,
      explanation: t.explanation || null,
    })),
  };
}

/**
 * INTERNAL SERVER-ONLY helper for hints / AI assistance (reads curated hints + public description).
 */
export async function getProblemForHints(env, problemId) {
  const db = requireD1(env);
  const row = await db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.difficulty, p.problem_type,
              p.description, p.real_world_scenario, p.constraints_json,
              p.hints_json, p.expected_time_complexity, p.expected_space_complexity,
              t.name AS topic_name, t.slug AS topic_slug
       FROM dsa_problems p
       INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
       WHERE p.id = ?1 AND p.status = 'published'`
    )
    .bind(problemId)
    .first();
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    difficulty: row.difficulty,
    problemType: row.problem_type,
    topicName: row.topic_name,
    topicSlug: row.topic_slug,
    description: row.description,
    realWorldScenario: row.real_world_scenario || null,
    constraints: safeJsonParse(row.constraints_json, []),
    hints: safeJsonParse(row.hints_json, []),
    expectedTimeComplexity: row.expected_time_complexity || "",
    expectedSpaceComplexity: row.expected_space_complexity || "",
  };
}

export async function getCachedHint(env, problemId, hintLevel, conceptKey = "general") {
  const db = requireD1(env);
  const row = await db
    .prepare(
      `SELECT content_json, model_name, created_at
       FROM dsa_ai_hint_cache
       WHERE problem_id = ?1 AND hint_level = ?2 AND concept_key = ?3`
    )
    .bind(problemId, hintLevel, conceptKey)
    .first();
  if (!row) return null;
  return {
    content: safeJsonParse(row.content_json, null),
    modelName: row.model_name || null,
    createdAt: row.created_at,
  };
}

export async function saveCachedHint(env, problemId, hintLevel, conceptKey, content, modelName = null) {
  const db = requireD1(env);
  const id = generateId("hint");
  await db
    .prepare(
      `INSERT INTO dsa_ai_hint_cache (id, problem_id, hint_level, concept_key, content_json, model_name)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT(problem_id, hint_level, concept_key) DO UPDATE SET
         content_json = excluded.content_json,
         model_name = excluded.model_name,
         created_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
    )
    .bind(id, problemId, hintLevel, conceptKey, JSON.stringify(content), modelName)
    .run();
}

// ============================================================
// SUBMISSIONS & EXECUTION RESULTS
// ============================================================

export async function createSubmission(env, payload) {
  const db = requireD1(env);
  const id = payload.id || generateId("sub");
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO dsa_submissions (
         id, user_id, problem_id, language, mode, source_code, custom_stdin,
         status, passed_count, total_count, provider_name, idempotency_key, created_at, updated_at
       ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'queued', 0, ?8, ?9, ?10, ?11, ?11)`
    )
    .bind(
      id,
      payload.userId,
      payload.problemId,
      payload.language,
      payload.mode,
      payload.sourceCode,
      payload.customStdin ?? null,
      Number(payload.totalCount || 0),
      payload.providerName || null,
      payload.idempotencyKey || null,
      ts
    )
    .run();

  return id;
}

export async function findSubmissionByIdempotency(env, userId, idempotencyKey) {
  if (!idempotencyKey) return null;
  const db = requireD1(env);
  return await db
    .prepare(`SELECT id, status FROM dsa_submissions WHERE user_id = ?1 AND idempotency_key = ?2`)
    .bind(userId, idempotencyKey)
    .first();
}

export async function enqueueExecutionJob(env, submissionId) {
  const db = requireD1(env);
  const id = generateId("job");
  const ts = nowIso();
  await db
    .prepare(
      `INSERT OR IGNORE INTO dsa_execution_jobs (id, submission_id, status, attempts, max_attempts, created_at, updated_at)
       VALUES (?1, ?2, 'pending', 0, 3, ?3, ?3)`
    )
    .bind(id, submissionId, ts)
    .run();
}

export async function claimExecutionJob(env, submissionId, workerToken) {
  const db = requireD1(env);
  const ts = nowIso();
  const lockExpiry = new Date(Date.now() + 60_000).toISOString();
  const info = await db
    .prepare(
      `UPDATE dsa_execution_jobs
       SET status = 'claimed', attempts = attempts + 1, worker_token = ?2, locked_until = ?3, updated_at = ?4
       WHERE submission_id = ?1
         AND (status = 'pending' OR (status = 'claimed' AND locked_until < ?4))
         AND attempts < max_attempts`
    )
    .bind(submissionId, workerToken, lockExpiry, ts)
    .run();
  return Number(info?.meta?.changes || 0) > 0;
}

export async function completeExecutionJob(env, submissionId, status = "completed", lastError = null) {
  const db = requireD1(env);
  await db
    .prepare(
      `UPDATE dsa_execution_jobs
       SET status = ?2, last_error = ?3, locked_until = NULL, updated_at = ?4
       WHERE submission_id = ?1`
    )
    .bind(submissionId, status, lastError, nowIso())
    .run();
}

export async function updateSubmissionStatus(env, submissionId, update) {
  const db = requireD1(env);
  const ts = nowIso();
  await db
    .prepare(
      `UPDATE dsa_submissions
       SET status = ?2,
           passed_count = COALESCE(?3, passed_count),
           total_count = COALESCE(?4, total_count),
           runtime_ms = COALESCE(?5, runtime_ms),
           memory_kb = COALESCE(?6, memory_kb),
           error_summary = ?7,
           provider_name = COALESCE(?8, provider_name),
           provider_job_id = COALESCE(?9, provider_job_id),
           updated_at = ?10,
           completed_at = CASE WHEN ?11 = 1 THEN ?10 ELSE completed_at END
       WHERE id = ?1`
    )
    .bind(
      submissionId,
      update.status,
      update.passedCount ?? null,
      update.totalCount ?? null,
      update.runtimeMs ?? null,
      update.memoryKb ?? null,
      update.errorSummary ?? null,
      update.providerName ?? null,
      update.providerJobId ?? null,
      ts,
      update.isTerminal ? 1 : 0
    )
    .run();
}

export async function replaceSubmissionResults(env, submissionId, results = []) {
  const db = requireD1(env);
  await db.prepare(`DELETE FROM dsa_submission_results WHERE submission_id = ?1`).bind(submissionId).run();
  if (!results.length) return;

  const stmts = results.map((r, i) =>
    db
      .prepare(
        `INSERT INTO dsa_submission_results (
           id, submission_id, test_case_id, case_order, is_hidden, verdict,
           runtime_ms, memory_kb, input_preview, stdout_sanitized, expected_sanitized, stderr_sanitized
         ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
      )
      .bind(
        generateId("res"),
        submissionId,
        r.testCaseId || null,
        Number(r.order ?? i + 1),
        r.isHidden ? 1 : 0,
        r.verdict,
        r.runtimeMs ?? null,
        r.memoryKb ?? null,
        r.isHidden ? null : (r.inputPreview ?? null),
        r.isHidden ? null : (r.stdoutSanitized ?? null),
        r.isHidden ? null : (r.expectedSanitized ?? null),
        r.stderrSanitized ?? null
      )
  );
  await db.batch(stmts);
}

export async function getSubmissionForUser(env, submissionId, userId) {
  const db = requireD1(env);
  const sub = await db
    .prepare(
      `SELECT s.id, s.user_id, s.problem_id, s.language, s.mode, s.source_code, s.custom_stdin,
              s.status, s.passed_count, s.total_count, s.runtime_ms, s.memory_kb,
              s.error_summary, s.provider_name, s.created_at, s.updated_at, s.completed_at,
              p.slug AS problem_slug, p.title AS problem_title, p.problem_code
       FROM dsa_submissions s
       INNER JOIN dsa_problems p ON p.id = s.problem_id
       WHERE s.id = ?1 AND s.user_id = ?2`
    )
    .bind(submissionId, userId)
    .first();

  if (!sub) return null;

  const resRows = await db
    .prepare(
      `SELECT case_order, is_hidden, verdict, runtime_ms, memory_kb,
              input_preview, stdout_sanitized, expected_sanitized, stderr_sanitized
       FROM dsa_submission_results
       WHERE submission_id = ?1
       ORDER BY case_order ASC`
    )
    .bind(submissionId)
    .all();

  return {
    id: sub.id,
    problemId: sub.problem_id,
    problemSlug: sub.problem_slug,
    problemTitle: sub.problem_title,
    problemCode: sub.problem_code,
    language: sub.language,
    mode: sub.mode,
    sourceCode: sub.source_code,
    customStdin: sub.custom_stdin,
    status: sub.status,
    passedCount: Number(sub.passed_count || 0),
    totalCount: Number(sub.total_count || 0),
    runtimeMs: sub.runtime_ms !== null && sub.runtime_ms !== undefined ? Number(sub.runtime_ms) : null,
    memoryKb: sub.memory_kb !== null && sub.memory_kb !== undefined ? Number(sub.memory_kb) : null,
    errorSummary: sub.error_summary || null,
    providerName: sub.provider_name || null,
    createdAt: sub.created_at,
    updatedAt: sub.updated_at,
    completedAt: sub.completed_at || null,
    results: (resRows?.results || []).map((r) => ({
      order: Number(r.case_order || 0),
      isHidden: Boolean(r.is_hidden),
      verdict: r.verdict,
      runtimeMs: r.runtime_ms !== null && r.runtime_ms !== undefined ? Number(r.runtime_ms) : null,
      memoryKb: r.memory_kb !== null && r.memory_kb !== undefined ? Number(r.memory_kb) : null,
      // Defense-in-depth: never return hidden case data even if accidentally populated
      input: r.is_hidden ? null : r.input_preview,
      stdout: r.is_hidden ? null : r.stdout_sanitized,
      expectedOutput: r.is_hidden ? null : r.expected_sanitized,
      stderr: r.is_hidden && r.verdict !== "compilation_error" ? null : r.stderr_sanitized,
    })),
  };
}

export async function listUserProblemSubmissions(env, userId, problemId, limit = 20) {
  const db = requireD1(env);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const res = await db
    .prepare(
      `SELECT id, language, mode, status, passed_count, total_count, runtime_ms, memory_kb,
              error_summary, created_at, completed_at
       FROM dsa_submissions
       WHERE user_id = ?1 AND problem_id = ?2
       ORDER BY created_at DESC
       LIMIT ?3`
    )
    .bind(userId, problemId, safeLimit)
    .all();

  return (res?.results || []).map((s) => ({
    id: s.id,
    language: s.language,
    mode: s.mode,
    status: s.status,
    passedCount: Number(s.passed_count || 0),
    totalCount: Number(s.total_count || 0),
    runtimeMs: s.runtime_ms !== null && s.runtime_ms !== undefined ? Number(s.runtime_ms) : null,
    memoryKb: s.memory_kb !== null && s.memory_kb !== undefined ? Number(s.memory_kb) : null,
    errorSummary: s.error_summary || null,
    createdAt: s.created_at,
    completedAt: s.completed_at || null,
  }));
}

export async function countRecentUserSubmissions(env, userId, sinceIso) {
  const db = requireD1(env);
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM dsa_submissions WHERE user_id = ?1 AND created_at >= ?2`
    )
    .bind(userId, sinceIso)
    .first();
  return Number(row?.cnt || 0);
}

// ============================================================
// STUDENT PROGRESS, STREAKS, DRAFTS & BOOKMARKS
// ============================================================

export async function markProblemViewed(env, userId, problemId) {
  const db = requireD1(env);
  const ts = nowIso();
  await db
    .prepare(
      `INSERT OR IGNORE INTO dsa_user_problem_progress (user_id, problem_id, status, first_viewed_at, updated_at)
       VALUES (?1, ?2, 'viewed', ?3, ?3)`
    )
    .bind(userId, problemId, ts)
    .run();
}

export async function recordSubmissionProgress(env, userId, problemId, language, verdict, runtimeMs = null, memoryKb = null) {
  const db = requireD1(env);
  const ts = nowIso();
  const isAccepted = verdict === "accepted";
  const isInfra = verdict === "internal_execution_error";

  const existing = await db
    .prepare(
      `SELECT status, attempts_count, accepted_count, failed_count, best_runtime_ms, best_memory_kb, best_language, first_attempted_at, first_solved_at
       FROM dsa_user_problem_progress WHERE user_id = ?1 AND problem_id = ?2`
    )
    .bind(userId, problemId)
    .first();

  if (!existing) {
    await db
      .prepare(
        `INSERT INTO dsa_user_problem_progress (
           user_id, problem_id, status, attempts_count, accepted_count, failed_count,
           best_language, best_runtime_ms, best_memory_kb, last_language,
           first_viewed_at, first_attempted_at, first_solved_at, last_submission_at, updated_at
         ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11, ?12, ?11, ?11)`
      )
      .bind(
        userId,
        problemId,
        isAccepted ? "solved" : isInfra ? "viewed" : "attempted",
        isInfra ? 0 : 1,
        isAccepted ? 1 : 0,
        isAccepted || isInfra ? 0 : 1,
        isAccepted ? language : null,
        isAccepted ? runtimeMs : null,
        isAccepted ? memoryKb : null,
        language,
        ts,
        isAccepted ? ts : null
      )
      .run();
    return;
  }

  const nextStatus = existing.status === "solved" || isAccepted ? "solved" : isInfra ? existing.status : "attempted";
  const betterRuntime =
    isAccepted &&
    runtimeMs !== null &&
    (existing.best_runtime_ms === null || existing.best_runtime_ms === undefined || runtimeMs < Number(existing.best_runtime_ms));

  await db
    .prepare(
      `UPDATE dsa_user_problem_progress
       SET status = ?3,
           attempts_count = attempts_count + ?4,
           accepted_count = accepted_count + ?5,
           failed_count = failed_count + ?6,
           best_language = ?7,
           best_runtime_ms = ?8,
           best_memory_kb = ?9,
           last_language = ?10,
           first_attempted_at = COALESCE(first_attempted_at, ?11),
           first_solved_at = COALESCE(first_solved_at, ?12),
           last_submission_at = ?11,
           updated_at = ?11
       WHERE user_id = ?1 AND problem_id = ?2`
    )
    .bind(
      userId,
      problemId,
      nextStatus,
      isInfra ? 0 : 1,
      isAccepted ? 1 : 0,
      isAccepted || isInfra ? 0 : 1,
      betterRuntime ? language : existing.best_language || (isAccepted ? language : null),
      betterRuntime ? runtimeMs : existing.best_runtime_ms ?? (isAccepted ? runtimeMs : null),
      betterRuntime ? memoryKb : existing.best_memory_kb ?? (isAccepted ? memoryKb : null),
      language,
      ts,
      isAccepted ? ts : null
    )
    .run();
}

function computeStreakDays(dateStrings = []) {
  const uniqueDays = Array.from(new Set(dateStrings.map((d) => String(d).slice(0, 10)))).sort().reverse();
  if (!uniqueDays.length) return 0;

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);
  if (uniqueDays[0] !== today && uniqueDays[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = Date.parse(`${uniqueDays[i - 1]}T00:00:00Z`);
    const curr = Date.parse(`${uniqueDays[i]}T00:00:00Z`);
    if (prev - curr === 86400_000) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export async function getStudentProgressOverview(env, userId) {
  const db = requireD1(env);

  const [totalsRow, diffRows, subStatsRow, activityRows, recentRows, bookmarkedRows, dailyRow, topicRows] =
    await Promise.all([
      db
        .prepare(
          `SELECT
             COUNT(DISTINCT p.id) AS total_available,
             COUNT(DISTINCT CASE WHEN up.status = 'solved' THEN p.id END) AS solved_count,
             COUNT(DISTINCT CASE WHEN up.status = 'attempted' THEN p.id END) AS attempted_count
           FROM dsa_problems p
           LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
           WHERE p.status = 'published'`
        )
        .bind(userId)
        .first(),
      db
        .prepare(
          `SELECT
             p.difficulty,
             COUNT(DISTINCT p.id) AS total,
             COUNT(DISTINCT CASE WHEN up.status = 'solved' THEN p.id END) AS solved
           FROM dsa_problems p
           LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
           WHERE p.status = 'published'
           GROUP BY p.difficulty`
        )
        .bind(userId)
        .all(),
      db
        .prepare(
          `SELECT
             COUNT(*) AS total_submissions,
             SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) AS accepted_submissions,
             SUM(CASE WHEN status NOT IN ('accepted','queued','processing','internal_execution_error') THEN 1 ELSE 0 END) AS failed_submissions
           FROM dsa_submissions
           WHERE user_id = ?1 AND mode = 'submit'`
        )
        .bind(userId)
        .first(),
      db
        .prepare(
          `SELECT DISTINCT substr(created_at, 1, 10) AS day
           FROM dsa_submissions
           WHERE user_id = ?1 AND mode = 'submit' AND status = 'accepted'
           ORDER BY day DESC
           LIMIT 365`
        )
        .bind(userId)
        .all(),
      db
        .prepare(
          `SELECT p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
                  t.slug AS topic_slug, t.name AS topic_name,
                  up.status AS user_status, up.last_language, up.best_language,
                  up.attempts_count, up.last_submission_at, up.first_solved_at
           FROM dsa_user_problem_progress up
           INNER JOIN dsa_problems p ON p.id = up.problem_id AND p.status = 'published'
           INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
           WHERE up.user_id = ?1
           ORDER BY COALESCE(up.last_submission_at, up.updated_at) DESC
           LIMIT 10`
        )
        .bind(userId)
        .all(),
      db
        .prepare(
          `SELECT p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
                  t.slug AS topic_slug, t.name AS topic_name,
                  COALESCE(up.status, 'unsolved') AS user_status
           FROM dsa_bookmarks bm
           INNER JOIN dsa_problems p ON p.id = bm.problem_id AND p.status = 'published'
           INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
           LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
           WHERE bm.user_id = ?1
           ORDER BY bm.created_at DESC
           LIMIT 10`
        )
        .bind(userId)
        .all(),
      db
        .prepare(
          `SELECT p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
                  p.scenario_category, t.slug AS topic_slug, t.name AS topic_name,
                  COALESCE(up.status, 'unsolved') AS user_status
           FROM dsa_problems p
           INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
           LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
           WHERE p.status = 'published'
           ORDER BY p.is_daily_challenge DESC, p.daily_challenge_date DESC, p.problem_code ASC
           LIMIT 1`
        )
        .bind(userId)
        .first(),
      listTopicsWithProgress(env, userId),
    ]);

  const totalAvailable = Number(totalsRow?.total_available || 0);
  const solvedCount = Number(totalsRow?.solved_count || 0);
  const attemptedCount = Number(totalsRow?.attempted_count || 0);
  const unsolvedCount = Math.max(0, totalAvailable - solvedCount - attemptedCount);

  const byDifficulty = { beginner: { total: 0, solved: 0 }, intermediate: { total: 0, solved: 0 }, advanced: { total: 0, solved: 0 }, expert: { total: 0, solved: 0 } };
  for (const r of diffRows?.results || []) {
    byDifficulty[r.difficulty] = { total: Number(r.total || 0), solved: Number(r.solved || 0) };
  }

  // Recommend unsolved problems prioritizing topics with lowest completion
  const recRows = await db
    .prepare(
      `SELECT p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
              p.scenario_category, t.slug AS topic_slug, t.name AS topic_name,
              COALESCE(up.status, 'unsolved') AS user_status
       FROM dsa_problems p
       INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
       LEFT JOIN dsa_user_problem_progress up ON up.problem_id = p.id AND up.user_id = ?1
       WHERE p.status = 'published' AND (up.status IS NULL OR up.status != 'solved')
       ORDER BY
         CASE up.status WHEN 'attempted' THEN 0 ELSE 1 END ASC,
         CASE p.difficulty WHEN 'beginner' THEN 0 WHEN 'intermediate' THEN 1 WHEN 'advanced' THEN 2 ELSE 3 END ASC,
         p.problem_code ASC
       LIMIT 5`
    )
    .bind(userId)
    .all();

  return {
    summary: {
      totalAvailable,
      solvedCount,
      attemptedCount,
      unsolvedCount,
      totalSubmissions: Number(subStatsRow?.total_submissions || 0),
      acceptedSubmissions: Number(subStatsRow?.accepted_submissions || 0),
      failedSubmissions: Number(subStatsRow?.failed_submissions || 0),
      streakDays: computeStreakDays((activityRows?.results || []).map((r) => r.day)),
    },
    byDifficulty,
    dailyChallenge: dailyRow
      ? {
          id: dailyRow.id,
          slug: dailyRow.slug,
          problemCode: dailyRow.problem_code,
          title: dailyRow.title,
          difficulty: dailyRow.difficulty,
          problemType: dailyRow.problem_type,
          scenarioCategory: dailyRow.scenario_category || null,
          topicSlug: dailyRow.topic_slug,
          topicName: dailyRow.topic_name,
          userStatus: dailyRow.user_status,
        }
      : null,
    recentlyAttempted: (recentRows?.results || []).map((r) => ({
      id: r.id,
      slug: r.slug,
      problemCode: r.problem_code,
      title: r.title,
      difficulty: r.difficulty,
      problemType: r.problem_type,
      topicSlug: r.topic_slug,
      topicName: r.topic_name,
      userStatus: r.user_status,
      lastLanguage: r.last_language || null,
      bestLanguage: r.best_language || null,
      attemptsCount: Number(r.attempts_count || 0),
      lastSubmissionAt: r.last_submission_at || null,
      firstSolvedAt: r.first_solved_at || null,
    })),
    recommended: (recRows?.results || []).map((r) => ({
      id: r.id,
      slug: r.slug,
      problemCode: r.problem_code,
      title: r.title,
      difficulty: r.difficulty,
      problemType: r.problem_type,
      scenarioCategory: r.scenario_category || null,
      topicSlug: r.topic_slug,
      topicName: r.topic_name,
      userStatus: r.user_status,
    })),
    bookmarked: (bookmarkedRows?.results || []).map((r) => ({
      id: r.id,
      slug: r.slug,
      problemCode: r.problem_code,
      title: r.title,
      difficulty: r.difficulty,
      problemType: r.problem_type,
      topicSlug: r.topic_slug,
      topicName: r.topic_name,
      userStatus: r.user_status,
    })),
    topics: topicRows,
  };
}

export async function saveCodeDraft(env, userId, problemId, language, code) {
  const db = requireD1(env);
  const ts = nowIso();
  const id = generateId("draft");
  await db
    .prepare(
      `INSERT INTO dsa_code_drafts (id, user_id, problem_id, language, code, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6)
       ON CONFLICT(user_id, problem_id, language) DO UPDATE SET
         code = excluded.code,
         updated_at = excluded.updated_at`
    )
    .bind(id, userId, problemId, language, code, ts)
    .run();
  return { problemId, language, updatedAt: ts };
}

export async function getCodeDrafts(env, userId, problemId) {
  const db = requireD1(env);
  const res = await db
    .prepare(
      `SELECT language, code, updated_at
       FROM dsa_code_drafts
       WHERE user_id = ?1 AND problem_id = ?2`
    )
    .bind(userId, problemId)
    .all();

  const drafts = {};
  for (const row of res?.results || []) {
    drafts[row.language] = { code: row.code, updatedAt: row.updated_at };
  }
  return drafts;
}

export async function addBookmark(env, userId, problemId) {
  const db = requireD1(env);
  await db
    .prepare(
      `INSERT OR IGNORE INTO dsa_bookmarks (user_id, problem_id) VALUES (?1, ?2)`
    )
    .bind(userId, problemId)
    .run();
}

export async function removeBookmark(env, userId, problemId) {
  const db = requireD1(env);
  await db
    .prepare(`DELETE FROM dsa_bookmarks WHERE user_id = ?1 AND problem_id = ?2`)
    .bind(userId, problemId)
    .run();
}

// ============================================================
// ADMIN — PROBLEM MANAGEMENT, AUDIT & AI GENERATION JOBS
// ============================================================

export async function createGenerationJob(env, job) {
  const db = requireD1(env);
  const id = job.id || generateId("gen");
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO dsa_generation_jobs (
         id, requested_by, topic_slug, subtopic, difficulty, problem_type,
         scenario_category, learning_objective, status, provider_name, model_name, created_at, updated_at
       ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'queued', ?9, ?10, ?11, ?11)`
    )
    .bind(
      id,
      job.requestedBy,
      job.topicSlug,
      job.subtopic || null,
      job.difficulty,
      job.problemType,
      job.scenarioCategory || null,
      job.learningObjective || null,
      job.providerName || "gemini",
      job.modelName || null,
      ts
    )
    .run();
  return id;
}

export async function updateGenerationJob(env, jobId, patch) {
  const db = requireD1(env);
  await db
    .prepare(
      `UPDATE dsa_generation_jobs
       SET status = COALESCE(?2, status),
           problem_id = COALESCE(?3, problem_id),
           tokens_estimated = COALESCE(?4, tokens_estimated),
           error_message = ?5,
           model_name = COALESCE(?6, model_name),
           metadata_json = COALESCE(?7, metadata_json),
           updated_at = ?8,
           completed_at = CASE WHEN ?9 = 1 THEN ?8 ELSE completed_at END
       WHERE id = ?1`
    )
    .bind(
      jobId,
      patch.status ?? null,
      patch.problemId ?? null,
      patch.tokensEstimated ?? null,
      patch.errorMessage ?? null,
      patch.modelName ?? null,
      patch.metadata ? JSON.stringify(patch.metadata) : null,
      nowIso(),
      patch.isTerminal ? 1 : 0
    )
    .run();
}

export async function listGenerationJobs(env, limit = 30) {
  const db = requireD1(env);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 30));
  const res = await db
    .prepare(
      `SELECT id, requested_by, topic_slug, subtopic, difficulty, problem_type,
              scenario_category, status, provider_name, model_name, tokens_estimated,
              problem_id, error_message, created_at, updated_at, completed_at
       FROM dsa_generation_jobs
       ORDER BY created_at DESC
       LIMIT ?1`
    )
    .bind(safeLimit)
    .all();
  return res?.results || [];
}

export async function listProblemsForAdminReview(env, statusFilter = null, limit = 50) {
  const db = requireD1(env);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
  const stmt = statusFilter
    ? db
        .prepare(
          `SELECT p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
                  p.scenario_category, p.status, p.ai_generated, p.created_at, p.updated_at,
                  t.slug AS topic_slug, t.name AS topic_name,
                  (SELECT COUNT(*) FROM dsa_test_cases tc WHERE tc.problem_id = p.id) AS test_case_count,
                  (SELECT COUNT(*) FROM dsa_problem_languages pl WHERE pl.problem_id = p.id AND pl.is_verified = 1) AS verified_lang_count
           FROM dsa_problems p
           INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
           WHERE p.status = ?1
           ORDER BY p.updated_at DESC
           LIMIT ?2`
        )
        .bind(statusFilter, safeLimit)
    : db
        .prepare(
          `SELECT p.id, p.slug, p.problem_code, p.title, p.difficulty, p.problem_type,
                  p.scenario_category, p.status, p.ai_generated, p.created_at, p.updated_at,
                  t.slug AS topic_slug, t.name AS topic_name,
                  (SELECT COUNT(*) FROM dsa_test_cases tc WHERE tc.problem_id = p.id) AS test_case_count,
                  (SELECT COUNT(*) FROM dsa_problem_languages pl WHERE pl.problem_id = p.id AND pl.is_verified = 1) AS verified_lang_count
           FROM dsa_problems p
           INNER JOIN dsa_topics t ON t.id = p.primary_topic_id
           WHERE p.status IN ('draft','validation_pending','validation_failed','awaiting_review','verified')
           ORDER BY p.updated_at DESC
           LIMIT ?1`
        )
        .bind(safeLimit);

  const res = await stmt.all();
  return res?.results || [];
}

export async function insertDraftProblemBundle(env, bundle) {
  const db = requireD1(env);
  const ts = nowIso();
  const problemId = bundle.id || generateId("prob");

  const stmts = [
    db
      .prepare(
        `INSERT INTO dsa_problems (
           id, slug, problem_code, title, difficulty, problem_type, primary_topic_id,
           related_topic_slugs_json, tags_json, scenario_category, real_world_scenario,
           description, input_description, output_description, constraints_json, examples_json,
           hints_json, expected_time_complexity, expected_space_complexity,
           execution_contract_json, comparison_mode, reference_solutions_json,
           status, ai_generated, generation_job_id, time_limit_ms, memory_limit_kb, created_by, created_at, updated_at
         ) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20,?21,?22,?23,1,?24,?25,?26,?27,?28,?28)`
      )
      .bind(
        problemId,
        bundle.slug,
        bundle.problemCode,
        bundle.title,
        bundle.difficulty,
        bundle.problemType,
        bundle.primaryTopicId,
        JSON.stringify(bundle.relatedTopicSlugs || []),
        JSON.stringify(bundle.tags || []),
        bundle.scenarioCategory || null,
        bundle.realWorldScenario || null,
        bundle.description,
        bundle.inputDescription,
        bundle.outputDescription,
        JSON.stringify(bundle.constraints || []),
        JSON.stringify(bundle.examples || []),
        JSON.stringify(bundle.hints || []),
        bundle.expectedTimeComplexity || "",
        bundle.expectedSpaceComplexity || "",
        JSON.stringify(bundle.executionContract || {}),
        bundle.comparisonMode || "whitespace_normalized",
        JSON.stringify(bundle.referenceSolutions || {}),
        bundle.status || "validation_pending",
        bundle.generationJobId || null,
        Number(bundle.timeLimitMs || DSA_LIMITS.DEFAULT_TIME_LIMIT_MS),
        Number(bundle.memoryLimitKb || DSA_LIMITS.DEFAULT_MEMORY_LIMIT_KB),
        bundle.createdBy || "ai-generator",
        ts
      ),
  ];

  for (const lang of bundle.languages || []) {
    stmts.push(
      db
        .prepare(
          `INSERT INTO dsa_problem_languages (id, problem_id, language, starter_code, function_signature, trusted_driver, is_verified, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7, ?7)`
        )
        .bind(
          generateId("pl"),
          problemId,
          lang.language,
          lang.starterCode,
          lang.functionSignature || "",
          lang.trustedDriver || "",
          ts
        )
    );
  }

  for (let i = 0; i < (bundle.testCases || []).length; i++) {
    const tc = bundle.testCases[i];
    stmts.push(
      db
        .prepare(
          `INSERT INTO dsa_test_cases (id, problem_id, case_order, is_hidden, category, input_data, expected_output, explanation)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
        .bind(
          generateId("tc"),
          problemId,
          i + 1,
          tc.isHidden ? 1 : 0,
          tc.category || (tc.isHidden ? "normal" : "sample"),
          String(tc.input ?? ""),
          String(tc.expectedOutput ?? ""),
          tc.explanation || null
        )
    );
  }

  await db.batch(stmts);
  return problemId;
}

export async function getProblemStatusAdmin(env, problemId) {
  const db = requireD1(env);
  return await db
    .prepare(`SELECT id, status, title, slug, reference_solutions_json FROM dsa_problems WHERE id = ?1`)
    .bind(problemId)
    .first();
}

export async function updateProblemStatusAdmin(env, problemId, nextStatus, actorId, action, details = {}) {
  const db = requireD1(env);
  const current = await db
    .prepare(`SELECT status FROM dsa_problems WHERE id = ?1`)
    .bind(problemId)
    .first();
  if (!current) return null;
  const ts = nowIso();
  await db.batch([
    db
      .prepare(
        `UPDATE dsa_problems
         SET status = ?2,
             published_at = CASE WHEN ?2 = 'published' THEN COALESCE(published_at, ?3) ELSE published_at END,
             updated_at = ?3
         WHERE id = ?1`
      )
      .bind(problemId, nextStatus, ts),
    db
      .prepare(
        `INSERT INTO dsa_problem_audit (id, problem_id, action, actor_id, from_status, to_status, details_json, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
      )
      .bind(generateId("aud"), problemId, action, actorId, current.status, nextStatus, JSON.stringify(details), ts),
  ]);
  return { id: problemId, fromStatus: current.status, toStatus: nextStatus };
}

export async function markProblemLanguageVerified(env, problemId, language, isVerified) {
  const db = requireD1(env);
  await db
    .prepare(
      `UPDATE dsa_problem_languages SET is_verified = ?3, updated_at = ?4 WHERE problem_id = ?1 AND language = ?2`
    )
    .bind(problemId, language, isVerified ? 1 : 0, nowIso())
    .run();
}

export async function findProblemIdBySlugOrId(env, idOrSlug) {
  const db = requireD1(env);
  const row = await db
    .prepare(`SELECT id, slug, status FROM dsa_problems WHERE id = ?1 OR slug = ?1 LIMIT 1`)
    .bind(idOrSlug)
    .first();
  return row || null;
}

export async function countSimilarProblemTitle(env, title) {
  const db = requireD1(env);
  const row = await db
    .prepare(`SELECT COUNT(*) AS cnt FROM dsa_problems WHERE lower(title) = lower(?1)`)
    .bind(String(title || "").trim())
    .first();
  return Number(row?.cnt || 0);
}

export async function countGenerationJobsSince(env, sinceIso) {
  const db = requireD1(env);
  const row = await db
    .prepare(`SELECT COUNT(*) AS cnt FROM dsa_generation_jobs WHERE created_at >= ?1`)
    .bind(sinceIso)
    .first();
  return Number(row?.cnt || 0);
}

export async function getDsaAiUsageSummary(env) {
  const db = requireD1(env);
  const todayStart = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
  const [todayRow, allRow, hintCacheRow] = await Promise.all([
    db
      .prepare(
        `SELECT COUNT(*) AS jobs,
                COALESCE(SUM(tokens_estimated), 0) AS tokens_estimated,
                SUM(CASE WHEN status IN ('failed','validation_failed') THEN 1 ELSE 0 END) AS failed_jobs
         FROM dsa_generation_jobs WHERE created_at >= ?1`
      )
      .bind(todayStart)
      .first(),
    db
      .prepare(
        `SELECT COUNT(*) AS jobs,
                COALESCE(SUM(tokens_estimated), 0) AS tokens_estimated
         FROM dsa_generation_jobs`
      )
      .first(),
    db.prepare(`SELECT COUNT(*) AS cached_hints FROM dsa_ai_hint_cache`).first(),
  ]);

  return {
    today: {
      generationJobs: Number(todayRow?.jobs || 0),
      failedJobs: Number(todayRow?.failed_jobs || 0),
      tokensEstimated: Number(todayRow?.tokens_estimated || 0),
      dailyLimit: DSA_LIMITS.AI_GENERATIONS_PER_DAY,
    },
    allTime: {
      generationJobs: Number(allRow?.jobs || 0),
      tokensEstimated: Number(allRow?.tokens_estimated || 0),
      cachedHints: Number(hintCacheRow?.cached_hints || 0),
    },
  };
}
