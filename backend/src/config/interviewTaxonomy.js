/**
 * PrepSpaces AI Interview Taxonomy, Levels, Rounds, Roles, and Evaluation Rubrics
 * Backend source of truth shared across session orchestration, filtering, and AI grading.
 */

export const INTERVIEW_SUBTYPES = [
  { id: "core-engineering", label: "Core Engineering Tracks", group: "Technical", order: 1 },
  { id: "programming-languages", label: "Programming Languages", group: "Technical", order: 2 },
  { id: "frontend-development", label: "Frontend Development", group: "Technical", order: 3 },
  { id: "backend-development", label: "Backend Development", group: "Technical", order: 4 },
  { id: "databases", label: "Database Systems", group: "Technical", order: 5 },
  { id: "software-testing-qa", label: "Software Testing & QA", group: "Technical", order: 6 },
  { id: "mobile-development", label: "Mobile Development", group: "Technical", order: 7 },
  { id: "technical-specializations", label: "Technical Specializations", group: "Technical", order: 8 },
  { id: "general-role-modes", label: "General & Role-Based Modes", group: "Interview Modes", order: 9 },
  { id: "company-specific", label: "Company-Specific Interviews", group: "Company Simulations", order: 10 },
];

export const QUESTION_TIME_LIMIT_SECONDS = 60;
export const QUESTION_MIN_RESPONSE_SECONDS = 30;
export const DEFAULT_SPRINT_QUESTIONS = 3;
export const DEFAULT_SPRINT_DURATION_SECONDS = 180;
export const MAX_LEVEL_QUESTIONS = 8;

export const EXPERIENCE_LEVELS = [
  {
    id: "beginner",
    label: "Beginner",
    hint: "Core fundamentals",
    legacyId: "entry",
    aliases: ["entry", "fresher", "junior", "intern"],
    totalQuestions: 5,
    durationSeconds: 300,
    sprintQuestions: 3,
    keepGoingQuestions: 2,
    difficultyDistribution: { easy: 3, medium: 2, hard: 0 },
    slotDifficultySequence: ["easy", "easy", "medium", "easy", "medium"],
  },
  {
    id: "intermediate",
    label: "Intermediate",
    hint: "Practical trade-offs",
    legacyId: "mid",
    aliases: ["mid", "associate"],
    totalQuestions: 6,
    durationSeconds: 360,
    sprintQuestions: 3,
    keepGoingQuestions: 3,
    difficultyDistribution: { easy: 2, medium: 3, hard: 1 },
    slotDifficultySequence: ["easy", "medium", "easy", "medium", "medium", "hard"],
  },
  {
    id: "advanced",
    label: "Advanced",
    hint: "Scale & architecture",
    legacyId: "senior",
    aliases: ["senior", "lead"],
    totalQuestions: 7,
    durationSeconds: 420,
    sprintQuestions: 3,
    keepGoingQuestions: 4,
    difficultyDistribution: { easy: 1, medium: 3, hard: 3 },
    slotDifficultySequence: ["easy", "medium", "medium", "hard", "medium", "hard", "hard"],
  },
  {
    id: "expert",
    label: "Expert",
    hint: "Deep internals",
    legacyId: "senior",
    aliases: ["staff", "principal", "architect"],
    totalQuestions: 8,
    durationSeconds: 480,
    sprintQuestions: 3,
    keepGoingQuestions: 5,
    difficultyDistribution: { easy: 1, medium: 2, hard: 5 },
    slotDifficultySequence: ["easy", "medium", "hard", "medium", "hard", "hard", "hard", "hard"],
  },
];

export const DIFFICULTY_LEVELS = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
  { id: "expert", label: "Expert" },
];

export const INTERVIEW_ROUNDS = [
  { id: "screening", label: "Screening Round" },
  { id: "fundamentals", label: "Fundamentals Round" },
  { id: "technical", label: "Technical Round" },
  { id: "coding", label: "Coding Round" },
  { id: "problem-solving", label: "Problem-Solving Round" },
  { id: "advanced-technical", label: "Advanced Technical Round" },
  { id: "system-design", label: "System Design Round" },
  { id: "project-discussion", label: "Project Discussion Round" },
  { id: "hr", label: "HR Round" },
  { id: "behavioral", label: "Behavioral Round" },
  { id: "managerial", label: "Managerial Round" },
  { id: "final-mock", label: "Final Mock Interview" },
];

export const COMMON_JOB_ROLES = [
  "Software Development Engineer",
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "React Developer",
  "Data Engineer",
  "Data Analyst",
  "Machine Learning Engineer",
  "AI Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Site Reliability Engineer",
  "Cybersecurity Engineer",
  "QA Engineer",
  "Automation Test Engineer",
  "Android Developer",
  "iOS Developer",
  "Mobile App Developer",
  "Database Engineer",
  "Technical Support Engineer",
  "Product/Engineering Manager",
  "Intern / Graduate Engineer",
];

export const EVALUATION_RUBRICS = {
  "technical-coding": {
    id: "technical-coding",
    name: "Programming & Problem-Solving Rubric",
    focus: "Correctness of language semantics, time/space complexity, edge-case handling, memory safety, and idiomatic clean code.",
    domainTerms: [
      "complexity", "time", "space", "memory", "pointer", "reference", "thread", "async",
      "await", "mutex", "lock", "garbage", "heap", "stack", "generic", "interface", "class",
      "exception", "closure", "prototype", "borrow", "lifetime", "ownership", "coroutine",
      "immutable", "hash", "array", "tree", "graph", "dynamic", "recursion", "null", "stream"
    ],
  },
  "frontend-ui": {
    id: "frontend-ui",
    name: "Frontend, Browser & Accessibility Rubric",
    focus: "DOM/rendering lifecycle, component state and reactivity, SSR/hydration trade-offs, WCAG/ARIA semantics, and Core Web Vitals.",
    domainTerms: [
      "dom", "render", "state", "props", "hook", "effect", "context", "redux", "rxjs",
      "observable", "ssr", "ssg", "isr", "hydration", "css", "grid", "flexbox", "aria",
      "wcag", "screen", "keyboard", "focus", "semantic", "bundle", "memo", "router", "signal"
    ],
  },
  "backend-api": {
    id: "backend-api",
    name: "Backend & Distributed API Rubric",
    focus: "HTTP/API contracts, authN/authZ, ORM/query efficiency, concurrency/event loop, resilience, idempotency, and observability.",
    domainTerms: [
      "http", "rest", "graphql", "resolver", "middleware", "jwt", "oauth", "rbac", "orm",
      "jpa", "hibernate", "dependency", "injection", "transaction", "queue", "webhook",
      "rate", "limit", "cache", "idempotent", "gateway", "saga", "circuit", "breaker", "n+1"
    ],
  },
  "database-ops": {
    id: "database-ops",
    name: "Database & Storage Engineering Rubric",
    focus: "Relational modeling, indexing (B-Tree/GIN/HNSW), ACID/MVCC isolation, query plan tuning, replication, sharding, and backup recovery.",
    domainTerms: [
      "sql", "index", "btree", "join", "acid", "mvcc", "lock", "isolation", "explain",
      "partition", "replication", "shard", "aggregation", "pipeline", "redis", "eviction",
      "ttl", "cluster", "wal", "checkpoint", "backup", "recovery", "normalization", "schema"
    ],
  },
  "qa-testing": {
    id: "qa-testing",
    name: "Software Testing & Quality Engineering Rubric",
    focus: "Test strategy, locator resilience, synchronization vs flaky waits, mocking/interception, contract/schema validation, and load bottleneck triage.",
    domainTerms: [
      "test", "locator", "selector", "wait", "assertion", "fixture", "pom", "page",
      "mock", "intercept", "regression", "smoke", "sanity", "contract", "schema", "postman",
      "latency", "throughput", "jmeter", "gatling", "spike", "stress", "flaky", "ci", "coverage"
    ],
  },
  "mobile-engineering": {
    id: "mobile-engineering",
    name: "Mobile Architecture & Runtime Rubric",
    focus: "Lifecycle management, UI rendering threads, reactive state/coroutines/async, memory/ARC/leaks, offline persistence, and native bridging.",
    domainTerms: [
      "lifecycle", "activity", "compose", "viewmodel", "coroutine", "flow", "room", "hilt",
      "swiftui", "uikit", "arc", "retain", "cycle", "weak", "actor", "widget", "bloc",
      "riverpod", "dart", "isolate", "native", "bridge", "hermes", "offline", "push"
    ],
  },
  "infra-cloud-ml": {
    id: "infra-cloud-ml",
    name: "Systems, Cloud, DevOps, Data & AI Rubric",
    focus: "Production reliability, container/kernel isolation, declarative IaC, pipeline scalability, model drift/evaluation, and metric trade-offs.",
    domainTerms: [
      "container", "pod", "deployment", "ingress", "service", "namespace", "terraform", "state",
      "pipeline", "rollback", "canary", "blue", "green", "drift", "experiment", "feature",
      "warehouse", "etl", "dax", "kpi", "cnn", "transformer", "token", "embedding", "rag", "git"
    ],
  },
  "hr-behavioral": {
    id: "hr-behavioral",
    name: "HR, Behavioral & Communication Rubric",
    focus: "STAR structure (Situation, Task, Action, Result), ownership, self-awareness, conflict resolution, adaptability, and clear professional communication.",
    domainTerms: [
      "situation", "task", "action", "result", "team", "conflict", "stakeholder", "feedback",
      "challenge", "mistake", "learned", "goal", "strength", "weakness", "communication",
      "deadline", "priority", "collaborate", "ownership", "listen", "mentor", "impact", "project"
    ],
  },
  "managerial-leadership": {
    id: "managerial-leadership",
    name: "Managerial & Leadership Rubric",
    focus: "Strategic prioritization, team autonomy & mentoring, resource allocation, cross-functional alignment, risk/crisis handling, and measurable delivery.",
    domainTerms: [
      "team", "strategy", "roadmap", "prioritize", "delegate", "mentor", "coaching", "hire",
      "incident", "crisis", "stakeholder", "alignment", "delivery", "metric", "okr", "trade-off",
      "risk", "conflict", "accountability", "culture", "retention", "capacity", "budget", "scope"
    ],
  },
  "aptitude-reasoning": {
    id: "aptitude-reasoning",
    name: "Aptitude & Analytical Reasoning Rubric",
    focus: "Logical step-by-step deduction, quantitative accuracy, edge-case verification, pattern recognition, and clear articulation of assumptions.",
    domainTerms: [
      "ratio", "percentage", "probability", "permutation", "combination", "rate", "average",
      "profit", "loss", "sequence", "pattern", "assumption", "premise", "conclusion", "graph",
      "table", "growth", "calculate", "equation", "constraint", "logic", "deduce", "verify"
    ],
  },
  "company-simulation": {
    id: "company-simulation",
    name: "Company-Specific Simulation Rubric",
    focus: "Role-relevant technical accuracy, structured problem solving, production engineering trade-offs, and alignment with the selected round and company style (independent simulation).",
    domainTerms: [
      "complexity", "scale", "trade-off", "architecture", "test", "edge", "latency", "cache",
      "database", "api", "ownership", "customer", "situation", "action", "result", "impact",
      "project", "debugging", "design", "concurrency", "algorithm", "security", "metric"
    ],
  },
};

export function normalizeExperienceLevel(level = "intermediate") {
  const raw = String(level || "").trim().toLowerCase();
  if (!raw) return "intermediate";
  const direct = EXPERIENCE_LEVELS.find(
    (l) => l.id === raw || l.aliases.includes(raw)
  );
  return direct ? direct.id : "intermediate";
}

export function getExperienceBlueprint(experienceLevel = "intermediate") {
  const norm = normalizeExperienceLevel(experienceLevel);
  const found = EXPERIENCE_LEVELS.find((l) => l.id === norm) || EXPERIENCE_LEVELS[1];
  return {
    id: found.id,
    label: found.label,
    legacyId: found.legacyId,
    totalQuestions: found.totalQuestions,
    durationSeconds: found.durationSeconds,
    questionTimeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
    sprintQuestions: found.sprintQuestions ?? DEFAULT_SPRINT_QUESTIONS,
    sprintDurationSeconds: (found.sprintQuestions ?? DEFAULT_SPRINT_QUESTIONS) * QUESTION_TIME_LIMIT_SECONDS,
    keepGoingQuestions: found.keepGoingQuestions ?? Math.max(0, found.totalQuestions - DEFAULT_SPRINT_QUESTIONS),
    difficultyDistribution: { ...found.difficultyDistribution },
    slotDifficultySequence: [...found.slotDifficultySequence],
  };
}

export function mapDifficultyToTier(difficulty = "medium") {
  const d = String(difficulty || "medium").trim().toLowerCase();
  if (d === "easy") return "easy";
  if (d === "hard" || d === "expert") return "hard";
  return "medium";
}

export function toLegacyLevel(experienceLevel = "intermediate") {
  const norm = normalizeExperienceLevel(experienceLevel);
  const found = EXPERIENCE_LEVELS.find((l) => l.id === norm);
  return found?.legacyId || "mid";
}

export function normalizeDifficulty(difficulty = "") {
  const raw = String(difficulty || "").trim().toLowerCase();
  if (!raw || raw === "all" || raw === "adaptive") return "adaptive";
  const found = DIFFICULTY_LEVELS.find((d) => d.id === raw);
  return found ? found.id : "adaptive";
}

export function normalizeRoundId(round = "") {
  const raw = String(round || "").trim().toLowerCase();
  if (!raw || raw === "all" || raw === "auto") return "all";
  const found = INTERVIEW_ROUNDS.find(
    (r) => r.id === raw || r.label.toLowerCase() === raw
  );
  return found ? found.id : "all";
}

export function getRubricForConfig({ categoryId = "", subtype = "", interviewRound = "" } = {}) {
  const round = normalizeRoundId(interviewRound);
  if (round === "hr" || round === "behavioral") return EVALUATION_RUBRICS["hr-behavioral"];
  if (round === "managerial") return EVALUATION_RUBRICS["managerial-leadership"];
  if (round === "system-design") return EVALUATION_RUBRICS["infra-cloud-ml"];

  if (subtype === "company-specific" || categoryId === "company-specific" || String(categoryId).startsWith("company-")) {
    return EVALUATION_RUBRICS["company-simulation"];
  }
  if (subtype === "programming-languages" || categoryId === "data-structures-algorithms" || categoryId === "competitive-programming") {
    return EVALUATION_RUBRICS["technical-coding"];
  }
  if (subtype === "frontend-development") return EVALUATION_RUBRICS["frontend-ui"];
  if (subtype === "backend-development") return EVALUATION_RUBRICS["backend-api"];
  if (subtype === "databases") return EVALUATION_RUBRICS["database-ops"];
  if (subtype === "software-testing-qa") return EVALUATION_RUBRICS["qa-testing"];
  if (subtype === "mobile-development") return EVALUATION_RUBRICS["mobile-engineering"];
  if (categoryId === "hr-interview" || categoryId === "behavioral-interview" || categoryId === "communication-skills-interview") {
    return EVALUATION_RUBRICS["hr-behavioral"];
  }
  if (categoryId === "managerial-interview" || categoryId === "leadership-interview") {
    return EVALUATION_RUBRICS["managerial-leadership"];
  }
  if (categoryId === "aptitude-logical-reasoning-interview") {
    return EVALUATION_RUBRICS["aptitude-reasoning"];
  }
  if (categoryId === "resume-based-interview" || categoryId === "project-based-interview" || categoryId === "internship-interview" || categoryId === "fresher-interview" || categoryId === "experienced-professional-interview") {
    return EVALUATION_RUBRICS["technical-coding"];
  }
  return EVALUATION_RUBRICS["infra-cloud-ml"];
}
