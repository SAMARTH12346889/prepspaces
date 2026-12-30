-- PrepSpaces DSA Arena — Additive Cloudflare D1 (SQLite) Migration
-- Target database: prepspaces-db (binding: SUBSCRIPTIONS_DB)
-- Safe & idempotent: all statements use IF NOT EXISTS / INSERT OR IGNORE.
-- Does NOT modify any existing PrepSpaces tables.

PRAGMA foreign_keys = ON;

-- 1. Topic hierarchy
CREATE TABLE IF NOT EXISTS dsa_topics (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  subtopics_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  icon TEXT NOT NULL DEFAULT 'code',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_dsa_topics_active_order
  ON dsa_topics(is_active, sort_order ASC);

-- 2. Problems catalog (reference_solutions_json NEVER exposed to public/student APIs)
CREATE TABLE IF NOT EXISTS dsa_problems (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  problem_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced', 'expert')),
  problem_type TEXT NOT NULL CHECK (problem_type IN ('standard', 'real_world', 'interview_challenge')),
  primary_topic_id TEXT NOT NULL REFERENCES dsa_topics(id) ON DELETE RESTRICT,
  related_topic_slugs_json TEXT NOT NULL DEFAULT '[]',
  tags_json TEXT NOT NULL DEFAULT '[]',
  scenario_category TEXT,
  real_world_scenario TEXT,
  description TEXT NOT NULL,
  input_description TEXT NOT NULL,
  output_description TEXT NOT NULL,
  constraints_json TEXT NOT NULL DEFAULT '[]',
  examples_json TEXT NOT NULL DEFAULT '[]',
  hints_json TEXT NOT NULL DEFAULT '[]',
  expected_time_complexity TEXT NOT NULL DEFAULT '',
  expected_space_complexity TEXT NOT NULL DEFAULT '',
  execution_contract_json TEXT NOT NULL DEFAULT '{}',
  comparison_mode TEXT NOT NULL DEFAULT 'whitespace_normalized'
    CHECK (comparison_mode IN ('exact', 'whitespace_normalized', 'numeric_tolerance', 'unordered_array')),
  numeric_tolerance REAL,
  reference_solutions_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'generating', 'validation_pending', 'validation_failed', 'awaiting_review', 'verified', 'published', 'archived')),
  is_daily_challenge INTEGER NOT NULL DEFAULT 0 CHECK (is_daily_challenge IN (0, 1)),
  daily_challenge_date TEXT,
  ai_generated INTEGER NOT NULL DEFAULT 0 CHECK (ai_generated IN (0, 1)),
  generation_job_id TEXT,
  time_limit_ms INTEGER NOT NULL DEFAULT 2000 CHECK (time_limit_ms BETWEEN 200 AND 15000),
  memory_limit_kb INTEGER NOT NULL DEFAULT 262144 CHECK (memory_limit_kb BETWEEN 16384 AND 1048576),
  created_by TEXT NOT NULL DEFAULT 'system',
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_dsa_problems_status_topic
  ON dsa_problems(status, primary_topic_id, difficulty);

CREATE INDEX IF NOT EXISTS idx_dsa_problems_status_type_diff
  ON dsa_problems(status, problem_type, difficulty);

CREATE INDEX IF NOT EXISTS idx_dsa_problems_daily
  ON dsa_problems(status, is_daily_challenge, daily_challenge_date DESC);

-- 3. Per-language starter templates & trusted server-side drivers (trusted_driver NEVER exposed)
CREATE TABLE IF NOT EXISTS dsa_problem_languages (
  id TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('java', 'python', 'cpp', 'javascript')),
  starter_code TEXT NOT NULL,
  function_signature TEXT NOT NULL,
  trusted_driver TEXT NOT NULL DEFAULT '',
  is_verified INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (problem_id, language)
);

CREATE INDEX IF NOT EXISTS idx_dsa_problem_languages_problem
  ON dsa_problem_languages(problem_id);

-- 4. Test cases (is_hidden=1 rows NEVER returned by public/student APIs)
CREATE TABLE IF NOT EXISTS dsa_test_cases (
  id TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  case_order INTEGER NOT NULL DEFAULT 0,
  is_hidden INTEGER NOT NULL DEFAULT 1 CHECK (is_hidden IN (0, 1)),
  category TEXT NOT NULL DEFAULT 'normal'
    CHECK (category IN ('sample', 'public_extra', 'normal', 'boundary', 'min_constraint', 'max_constraint', 'empty', 'duplicate', 'negative', 'overflow', 'adversarial', 'edge')),
  input_data TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  explanation TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_dsa_test_cases_problem_hidden
  ON dsa_test_cases(problem_id, is_hidden, case_order ASC);

-- 5. Student submissions (strictly scoped by user_id)
CREATE TABLE IF NOT EXISTS dsa_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('java', 'python', 'cpp', 'javascript')),
  mode TEXT NOT NULL CHECK (mode IN ('run', 'submit')),
  source_code TEXT NOT NULL,
  custom_stdin TEXT,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'processing', 'accepted', 'wrong_answer', 'time_limit_exceeded', 'memory_limit_exceeded', 'compilation_error', 'runtime_error', 'internal_execution_error')),
  passed_count INTEGER NOT NULL DEFAULT 0,
  total_count INTEGER NOT NULL DEFAULT 0,
  runtime_ms INTEGER,
  memory_kb INTEGER,
  error_summary TEXT,
  provider_name TEXT,
  provider_job_id TEXT,
  idempotency_key TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_dsa_submissions_user_problem
  ON dsa_submissions(user_id, problem_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_dsa_submissions_user_created
  ON dsa_submissions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_dsa_submissions_status
  ON dsa_submissions(status, created_at ASC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_dsa_submissions_idempotency
  ON dsa_submissions(user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- 6. Sanitized per-test-case execution results (hidden outputs/expected are NULL)
CREATE TABLE IF NOT EXISTS dsa_submission_results (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES dsa_submissions(id) ON DELETE CASCADE,
  test_case_id TEXT REFERENCES dsa_test_cases(id) ON DELETE SET NULL,
  case_order INTEGER NOT NULL DEFAULT 0,
  is_hidden INTEGER NOT NULL DEFAULT 1 CHECK (is_hidden IN (0, 1)),
  verdict TEXT NOT NULL
    CHECK (verdict IN ('accepted', 'wrong_answer', 'time_limit_exceeded', 'memory_limit_exceeded', 'compilation_error', 'runtime_error', 'internal_execution_error')),
  runtime_ms INTEGER,
  memory_kb INTEGER,
  input_preview TEXT,
  stdout_sanitized TEXT,
  expected_sanitized TEXT,
  stderr_sanitized TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_dsa_submission_results_sub
  ON dsa_submission_results(submission_id, case_order ASC);

-- 7. Student per-problem progress (derived strictly from real judge verdicts)
CREATE TABLE IF NOT EXISTS dsa_user_problem_progress (
  user_id TEXT NOT NULL,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'viewed' CHECK (status IN ('viewed', 'attempted', 'solved')),
  attempts_count INTEGER NOT NULL DEFAULT 0,
  accepted_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  best_language TEXT,
  best_runtime_ms INTEGER,
  best_memory_kb INTEGER,
  last_language TEXT,
  first_viewed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  first_attempted_at TEXT,
  first_solved_at TEXT,
  last_submission_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_dsa_user_progress_user_status
  ON dsa_user_problem_progress(user_id, status, updated_at DESC);

-- 8. Saved code drafts (isolated per user, problem, language)
CREATE TABLE IF NOT EXISTS dsa_code_drafts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('java', 'python', 'cpp', 'javascript')),
  code TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (user_id, problem_id, language)
);

CREATE INDEX IF NOT EXISTS idx_dsa_code_drafts_user_problem
  ON dsa_code_drafts(user_id, problem_id);

-- 9. Saved/bookmarked problems
CREATE TABLE IF NOT EXISTS dsa_bookmarks (
  user_id TEXT NOT NULL,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, problem_id)
);

CREATE INDEX IF NOT EXISTS idx_dsa_bookmarks_user
  ON dsa_bookmarks(user_id, created_at DESC);

-- 10. AI problem generation jobs (admin-controlled, quota-tracked)
CREATE TABLE IF NOT EXISTS dsa_generation_jobs (
  id TEXT PRIMARY KEY,
  requested_by TEXT NOT NULL,
  topic_slug TEXT NOT NULL,
  subtopic TEXT,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced', 'expert')),
  problem_type TEXT NOT NULL CHECK (problem_type IN ('standard', 'real_world', 'interview_challenge')),
  scenario_category TEXT,
  learning_objective TEXT,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'generating', 'validation_pending', 'validation_failed', 'awaiting_review', 'completed', 'failed')),
  provider_name TEXT,
  model_name TEXT,
  tokens_estimated INTEGER NOT NULL DEFAULT 0,
  problem_id TEXT REFERENCES dsa_problems(id) ON DELETE SET NULL,
  error_message TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_dsa_generation_jobs_status
  ON dsa_generation_jobs(status, created_at DESC);

-- 11. Verification & publishing audit trail
CREATE TABLE IF NOT EXISTS dsa_problem_audit (
  id TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_dsa_problem_audit_problem
  ON dsa_problem_audit(problem_id, created_at DESC);

-- 12. D1-backed async execution job queue (zero extra cost; duplicate-delivery safe)
CREATE TABLE IF NOT EXISTS dsa_execution_jobs (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL UNIQUE REFERENCES dsa_submissions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'completed', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  worker_token TEXT,
  locked_until TEXT,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_dsa_execution_jobs_status
  ON dsa_execution_jobs(status, locked_until, created_at ASC);

-- 13. Shared AI hint cache (preserves free-tier Gemini quota)
CREATE TABLE IF NOT EXISTS dsa_ai_hint_cache (
  id TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
  hint_level INTEGER NOT NULL CHECK (hint_level BETWEEN 1 AND 4),
  concept_key TEXT NOT NULL DEFAULT 'general',
  content_json TEXT NOT NULL,
  model_name TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (problem_id, hint_level, concept_key)
);

-- Seed all 22 initial DSA topics (idempotent)
INSERT OR IGNORE INTO dsa_topics (id, slug, name, description, subtopics_json, sort_order, icon) VALUES
  ('topic_arrays', 'arrays', 'Arrays', 'Master contiguous memory, traversal, in-place manipulation, intervals, and matrix problems.', '["Traversal","In-place Updates","Kadane Algorithm","Intervals","Matrices"]', 1, 'layout-grid'),
  ('topic_strings', 'strings', 'Strings', 'Solve pattern matching, parsing, palindromes, anagrams, and text transformation tasks.', '["Parsing","Palindromes","Anagrams","Pattern Matching","String Building"]', 2, 'type'),
  ('topic_hashing', 'hashing', 'Hashing', 'Use hash maps and sets to achieve O(1) lookups, frequency counting, and grouping.', '["Frequency Maps","Hash Sets","Grouping","Deduplication","Bijections"]', 3, 'hash'),
  ('topic_two_pointers', 'two-pointers', 'Two Pointers', 'Eliminate nested loops on sorted arrays, partitions, and sequence comparisons.', '["Opposite Ends","Fast & Slow","Partitioning","K-Sum"]', 4, 'git-compare'),
  ('topic_sliding_window', 'sliding-window', 'Sliding Window', 'Maintain dynamic or fixed contiguous windows for optimal subarray and substring queries.', '["Fixed Window","Variable Window","Monotonic Window","Rate Limiting"]', 5, 'sliders-horizontal'),
  ('topic_stack', 'stack', 'Stack', 'Model LIFO execution, balanced syntax, monotonic stacks, and expression evaluation.', '["LIFO","Monotonic Stack","Parentheses","Expression Eval"]', 6, 'layers'),
  ('topic_queue', 'queue', 'Queue', 'Handle FIFO scheduling, circular buffers, deques, and breadth-first workflows.', '["FIFO","Deque","Monotonic Queue","Circular Buffer"]', 7, 'list-ordered'),
  ('topic_linked_lists', 'linked-lists', 'Linked Lists', 'Manipulate singly and doubly linked nodes safely with pointer rewiring and cycle detection.', '["Reversal","Cycle Detection","Merge Sort","LRU Design"]', 8, 'link-2'),
  ('topic_binary_search', 'binary-search', 'Binary Search', 'Halve search spaces across sorted data, rotated arrays, and monotonic answer predicates.', '["Classic Search","Bounds","Rotated Arrays","Binary Search on Answer"]', 9, 'search'),
  ('topic_sorting', 'sorting', 'Sorting', 'Apply comparison and linear-time sorting algorithms, custom comparators, and merge patterns.', '["Merge Sort","Quickselect","Counting Sort","Custom Comparators"]', 10, 'arrow-up-down'),
  ('topic_recursion', 'recursion', 'Recursion', 'Decompose problems into base cases, recursive relations, and divide-and-conquer trees.', '["Base Cases","Divide & Conquer","Tail Recursion","Memoization Intro"]', 11, 'repeat'),
  ('topic_backtracking', 'backtracking', 'Backtracking', 'Explore combinatorial search spaces with constraint pruning for subsets and permutations.', '["Subsets","Permutations","Combinations","Constraint Pruning"]', 12, 'git-branch'),
  ('topic_trees', 'trees', 'Trees', 'Navigate hierarchical structures using DFS, BFS, path sums, and lowest common ancestors.', '["DFS Traversals","BFS Level Order","LCA","Path Problems","Serialization"]', 13, 'network'),
  ('topic_bst', 'binary-search-trees', 'Binary Search Trees', 'Exploit ordered tree invariants for validation, k-th element queries, and range pruning.', '["Validation","Kth Smallest","Inorder Successor","Range Queries"]', 14, 'workflow'),
  ('topic_heaps', 'heaps-and-priority-queues', 'Heaps and Priority Queues', 'Maintain running extrema, top-K streams, k-way merges, and greedy task schedulers.', '["Top K","Two Heaps","K-Way Merge","Scheduling"]', 15, 'triangle'),
  ('topic_graphs', 'graphs', 'Graphs', 'Model networks with BFS, DFS, shortest paths, topological sort, and minimum spanning trees.', '["BFS/DFS","Topological Sort","Dijkstra","MST","Bipartite"]', 16, 'share-2'),
  ('topic_greedy', 'greedy-algorithms', 'Greedy Algorithms', 'Prove local-to-global optimality for scheduling, interval covering, and resource allocation.', '["Interval Scheduling","Jump Games","Huffman","Resource Allocation"]', 17, 'zap'),
  ('topic_dp', 'dynamic-programming', 'Dynamic Programming', 'Optimize overlapping subproblems with top-down memoization and bottom-up state transitions.', '["1D DP","2D Grid DP","Knapsack","LIS/LCS","State Machine DP"]', 18, 'cpu'),
  ('topic_tries', 'tries', 'Tries', 'Build prefix trees for autocomplete, dictionary search, spell checking, and XOR queries.', '["Prefix Search","Word Dictionary","Autocomplete","Bitwise Trie"]', 19, 'folder-tree'),
  ('topic_bits', 'bit-manipulation', 'Bit Manipulation', 'Leverage bitwise operators, XOR invariants, masks, and compact state representations.', '["XOR Tricks","Bitmasks","Parity & Popcount","Power of Two"]', 20, 'binary'),
  ('topic_prefix_sums', 'prefix-sums', 'Prefix Sums', 'Precompute cumulative sums and difference arrays for O(1) range queries and subarrays.', '["1D Prefix","2D Prefix","Difference Array","Subarray Sum"]', 21, 'sigma'),
  ('topic_union_find', 'union-find', 'Union Find', 'Track dynamic connectivity with path compression and union by rank across disjoint sets.', '["Path Compression","Union by Rank","Components","Cycle Detection"]', 22, 'merge');
