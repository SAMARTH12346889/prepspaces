/**
 * Tiny zero-dependency interview URL & role label helpers.
 * Extracted from interviewParams.js so Landingpage, PracticeCTA, SampleInterviewReport,
 * ModuleNav, etc. do not pull the ~250 KB courseInterviewConfig bundle onto non-interview routes.
 */
const ROLE_LABELS = {
  backend: "Backend Engineer",
  "backend-engineering": "Backend Engineer",
  frontend: "Frontend Engineer",
  "frontend-engineering": "Frontend Engineer",
  "system-design": "Systems Architect",
  "ai-engineering": "AI Engineer",
  ai: "AI Engineer",
  ml: "Machine Learning Engineer",
  "machine-learning": "Machine Learning Engineer",
  "data-engineering": "Data Engineer",
  "data-science": "Data Scientist",
  "data-analytics": "Data Analyst",
  "operating-systems": "Systems Engineer",
  os: "Systems Engineer",
  "computer-networks": "Network Engineer",
  networks: "Network Engineer",
  cybersecurity: "Security Engineer",
  devops: "DevOps / SRE Engineer",
  cloud: "Cloud Architect",
  blockchain: "Blockchain Engineer",
  java: "Java Backend Engineer",
};

export function getRoleLabelForTopic(topic = "") {
  const key = String(topic || "").trim().toLowerCase();
  return ROLE_LABELS[key] || (topic ? String(topic) : "Software Engineer");
}

export function buildInterviewUrl({
  target = "/interview",
  topic = "",
  role = "",
  course = "",
  company = "",
  moduleId = "",
  subtopicId = "",
  level = "",
  difficulty = "",
  round = "",
  mode = "",
  question = "",
} = {}) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (role) params.set("role", role);
  if (course) params.set("course", course);
  if (company) params.set("company", company);
  if (moduleId && moduleId !== "all") params.set("module", moduleId);
  if (subtopicId) params.set("subtopic", subtopicId);
  if (level) params.set("level", level);
  if (difficulty && difficulty !== "adaptive") params.set("difficulty", difficulty);
  if (round && round !== "all") params.set("round", round);
  if (mode) params.set("mode", mode);
  if (question) params.set("q", String(question).slice(0, 220));
  const qs = params.toString();
  return qs ? `${target}?${qs}` : target;
}
