/**
 * PrepSpaces DSA Arena — Shared Constants, Enums, and Validation Helpers.
 */

export const SUPPORTED_LANGUAGES = ["java", "python", "cpp", "javascript"];

export const LANGUAGE_LABELS = {
  java: "Java",
  python: "Python",
  cpp: "C++",
  javascript: "JavaScript",
};

export const DIFFICULTIES = ["beginner", "intermediate", "advanced", "expert"];

export const PROBLEM_TYPES = ["standard", "real_world", "interview_challenge"];

export const PROBLEM_STATUSES = [
  "draft",
  "generating",
  "validation_pending",
  "validation_failed",
  "awaiting_review",
  "verified",
  "published",
  "archived",
];

// Explicit Phase 4 Part E validation lifecycle (separate from catalog publication status).
export const PROBLEM_VALIDATION_STATUSES = [
  "draft",
  "content_validated",
  "awaiting_execution_validation",
  "execution_verified",
  "published",
];

export const VALIDATION_STATUS_LABELS = {
  draft: "Draft",
  content_validated: "Content Validated",
  awaiting_execution_validation: "Awaiting Execution Validation",
  execution_verified: "Execution Verified",
  published: "Published",
};

export const VERDICTS = {
  QUEUED: "queued",
  PROCESSING: "processing",
  ACCEPTED: "accepted",
  WRONG_ANSWER: "wrong_answer",
  TIME_LIMIT_EXCEEDED: "time_limit_exceeded",
  MEMORY_LIMIT_EXCEEDED: "memory_limit_exceeded",
  COMPILATION_ERROR: "compilation_error",
  RUNTIME_ERROR: "runtime_error",
  INTERNAL_EXECUTION_ERROR: "internal_execution_error",
};

export const VERDICT_LABELS = {
  queued: "Queued",
  processing: "Processing",
  accepted: "Accepted",
  wrong_answer: "Wrong Answer",
  time_limit_exceeded: "Time Limit Exceeded",
  memory_limit_exceeded: "Memory Limit Exceeded",
  compilation_error: "Compilation Error",
  runtime_error: "Runtime Error",
  internal_execution_error: "Internal Execution Error",
};

export const TERMINAL_VERDICTS = new Set([
  VERDICTS.ACCEPTED,
  VERDICTS.WRONG_ANSWER,
  VERDICTS.TIME_LIMIT_EXCEEDED,
  VERDICTS.MEMORY_LIMIT_EXCEEDED,
  VERDICTS.COMPILATION_ERROR,
  VERDICTS.RUNTIME_ERROR,
  VERDICTS.INTERNAL_EXECUTION_ERROR,
]);

export const SCENARIO_CATEGORIES = [
  "E-commerce",
  "Banking",
  "Payment Processing",
  "Food Delivery",
  "Logistics",
  "Healthcare Scheduling",
  "Social Media",
  "Search Engines",
  "Operating Systems",
  "Cloud Computing",
  "Networking",
  "Cybersecurity",
  "Gaming",
  "Database Systems",
  "Distributed Systems",
];

export const DSA_LIMITS = {
  // Combined source (40 KB) + customStdin (12 KB) + JSON envelope stays strictly <= 64 KB global bodyLimit
  MAX_SOURCE_BYTES: 40 * 1024, // 40 KB
  MAX_CUSTOM_STDIN_BYTES: 12 * 1024, // 12 KB
  MAX_OUTPUT_PREVIEW_BYTES: 8 * 1024, // 8 KB
  MAX_DRAFT_BYTES: 40 * 1024, // 40 KB
  MAX_PAGE_SIZE: 50,
  DEFAULT_PAGE_SIZE: 20,
  MAX_TIME_LIMIT_MS: 10000,
  DEFAULT_TIME_LIMIT_MS: 2000,
  MAX_MEMORY_LIMIT_KB: 524288, // 512 MB
  DEFAULT_MEMORY_LIMIT_KB: 262144, // 256 MB
  DEFAULT_STACK_LIMIT_KB: 65536, // 64 MB (KB, server-controlled)
  MAX_STACK_LIMIT_KB: 131072, // 128 MB
  DEFAULT_MAX_FILE_SIZE_KB: 1024, // 1 MB (KB, server-controlled)
  MAX_PROCESSES_AND_OR_THREADS: 32,
  SUBMISSIONS_PER_MINUTE_LIMIT: 10,
  // Isolated DSA AI quotas (prevents DSA from exhausting interview AI capacity)
  AI_HINTS_PER_USER_PER_MINUTE: 6,
  AI_HINTS_PER_USER_PER_DAY: 30,
  AI_GENERATIONS_PER_DAY: 20,
  AI_BATCH_MAX_SIZE: 5,
  // Cloudflare Queues free plan: 10,000 ops/day (~3 ops/msg = ~3,333 msgs/day), 24h retention
  QUEUE_MAX_RETRIES: 3,
  QUEUE_STALE_LOCK_MS: 120_000,
};

export function safeJsonParse(raw, fallback) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function generateId(prefix = "dsa") {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
      : Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
  return `${prefix}_${rand}`;
}

export function byteLength(str = "") {
  return new TextEncoder().encode(String(str || "")).length;
}

export function isValidSlug(value = "") {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,118}[a-z0-9]?$/.test(value);
}

export function isValidLanguage(value = "") {
  return SUPPORTED_LANGUAGES.includes(String(value || "").toLowerCase());
}

export function normalizeLanguage(value = "") {
  return String(value || "").trim().toLowerCase();
}

export function isValidDifficulty(value = "") {
  return DIFFICULTIES.includes(String(value || "").toLowerCase());
}

export function isValidProblemType(value = "") {
  return PROBLEM_TYPES.includes(String(value || "").toLowerCase());
}

export function sanitizeOutputText(text = "", maxBytes = DSA_LIMITS.MAX_OUTPUT_PREVIEW_BYTES) {
  const cleaned = String(text ?? "").replace(/\u0000/g, "");
  if (byteLength(cleaned) <= maxBytes) return cleaned;
  // Safely truncate by UTF-8 characters
  let out = cleaned.slice(0, maxBytes);
  while (byteLength(out) > maxBytes && out.length > 0) {
    out = out.slice(0, Math.floor(out.length * 0.9));
  }
  return `${out}\n... [output truncated]`;
}

export function slugifyTitle(title = "") {
  return String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}
