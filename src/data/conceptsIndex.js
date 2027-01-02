/**
 * Central PrepSpaces Concept Knowledge Library Index.
 * Connects Layer 3 (Concepts) <-> Layer 2 (Modules) <-> Layer 1 (Courses) + AI Mock Interviews.
 */
import { CONCEPTS_JAVA_OS } from "./concepts/conceptsJavaOs.js";
import { CONCEPTS_NET_SEC } from "./concepts/conceptsNetSec.js";
import { CONCEPTS_AI_CLOUD } from "./concepts/conceptsAiCloud.js";
import { CONCEPTS_DEVOPS_SYSDESIGN } from "./concepts/conceptsDevopsSysDesign.js";
import { CONCEPTS_FRONTEND } from "./concepts/conceptsFrontend.js";
import { CONCEPTS_BACKEND_DATA } from "./concepts/conceptsBackendData.js";
import { CONCEPTS_ML_BLOCKCHAIN } from "./concepts/conceptsMlBlockchain.js";
import { CONCEPTS_DATA_SCIENCE_ANALYTICS } from "./concepts/conceptsDataScienceAnalytics.js";
import { CONCEPTS_DSA } from "./concepts/conceptsDsa.js";
import generatedManifest from "./generatedManifest.js";

const trackCountById = new Map(
  (generatedManifest.tracks || []).map((t) => [t.id, t.moduleCount])
);
const modsLabel = (id, fallback) => `${trackCountById.get(id) || fallback} Modules`;

export const CONCEPT_CATEGORIES = [
  {
    id: "java",
    route: "/concepts/java",
    title: "Java & JVM Internals",
    shortTitle: "Java",
    metaTitle: "Java & JVM Internals Concepts | PrepSpaces",
    description:
      "Study Java & JVM internals: runtime memory, G1GC/ZGC collection, HashMap treeification, multithreading, and Java Memory Model interview prep.",
    overview:
      "Master runtime internals, memory fences, collections mechanics, and concurrency models tested in backend software engineering interviews.",
    companionCourse: { title: "Operating Systems Masterclass", route: "/learning/os" },
  },
  {
    id: "os",
    route: "/concepts/os",
    title: "Operating Systems Concepts",
    shortTitle: "Operating Systems",
    metaTitle: "Operating Systems Concepts Library | PrepSpaces",
    description:
      "Review Operating Systems interview concepts: processes vs threads, virtual memory & TLB paging, Coffman deadlocks, scheduling, and mutexes.",
    overview:
      "Core computer science kernel abstractions bridging hardware architecture, POSIX syscalls, concurrency primitives, and Linux diagnostics.",
    companionCourse: { title: "Operating Systems Masterclass (24 Modules)", route: "/learning/os" },
  },
  {
    id: "networks",
    route: "/concepts/networks",
    title: "Computer Networks Concepts",
    shortTitle: "Networks",
    metaTitle: "Computer Networks Concepts Library | PrepSpaces",
    description:
      "Review Computer Networks concepts: TCP vs UDP, recursive DNS & DNSSEC, HTTP vs HTTPS TLS 1.3, OSI vs TCP/IP models, and CIDR subnetting.",
    overview:
      "Trace every hop across physical cables, Ethernet switching, IPv4 CIDR subnets, transport congestion windows, and encrypted application protocols.",
    companionCourse: { title: "Computer Networks Masterclass (24 Modules)", route: "/learning/networks" },
  },
  {
    id: "cybersecurity",
    route: "/concepts/cybersecurity",
    title: "Cybersecurity Concepts",
    shortTitle: "Cybersecurity",
    metaTitle: "Cybersecurity Concepts Library | PrepSpaces",
    description:
      "Master core security concepts: SQL injection, XSS prevention, JWT & OAuth 2.0 PKCE security, STRIDE threat modeling, and CSRF vs SSRF.",
    overview:
      "Understand root-cause exploitation mechanics paired directly with parameterized queries, CSP, token signing hygiene, and zero-trust architecture.",
    companionCourse: { title: "Cybersecurity Masterclass (24 Modules)", route: "/learning/cybersecurity" },
  },
  {
    id: "ai",
    route: "/concepts/ai",
    title: "AI Engineering & LLM Concepts",
    shortTitle: "AI Engineering",
    metaTitle: "AI & LLM Engineering Concepts | PrepSpaces",
    description:
      "Master production AI & LLM concepts: RAG architecture, Transformer self-attention, LoRA/QLoRA fine-tuning, HNSW embeddings, and KV cache.",
    overview:
      "Bridge deep learning attention math directly to production retrieval, vector search, efficient fine-tuning, and low-latency GPU serving.",
    companionCourse: { title: "AI Engineering & Generative AI Course (24 Modules)", route: "/learning/ai" },
  },
  {
    id: "cloud",
    route: "/concepts/cloud",
    title: "Cloud Computing Concepts",
    shortTitle: "Cloud",
    metaTitle: "Cloud Computing Concepts Library | PrepSpaces",
    description:
      "Master cloud interview concepts: VPC subnets & NAT, IAM least privilege, serverless cold starts, S3 vs EBS vs EFS storage, and RTO/RPO.",
    overview:
      "Architect isolated private cloud networks, least-privilege IAM roles, serverless V8/Firecracker runtimes, storage tiers, and disaster recovery topologies.",
    companionCourse: { title: "Cloud Computing Track (13 Modules)", route: "/learning/cloud" },
  },
  {
    id: "devops",
    route: "/concepts/devops",
    title: "DevOps & SRE Concepts",
    shortTitle: "DevOps & SRE",
    metaTitle: "DevOps & SRE Concepts Library | PrepSpaces",
    description:
      "Learn DevOps & SRE concepts: containers vs VMs, Kubernetes probes & pods, Blue-Green vs Canary rollouts, Terraform locking, and error budgets.",
    overview:
      "Connect kernel namespaces and container orchestration cleanly with declarative IaC state safety, progressive delivery, and error-budget engineering.",
    companionCourse: { title: "DevOps & SRE Track (12 Modules)", route: "/learning/devops" },
  },
  {
    id: "system-design",
    route: "/concepts/system-design",
    title: "System Design Concepts",
    shortTitle: "System Design",
    metaTitle: "System Design Concepts Library | PrepSpaces",
    description:
      "Learn distributed system design concepts: consistent hashing, CAP/PACELC theorems, rate limiting, cache-aside vs write-through, and Raft.",
    overview:
      "Internalize horizontal partitioning, replication quorums, distributed consensus, caching stampede protection, and traffic shaping for scale.",
    companionCourse: { title: "System Design Masterclass (24 Modules)", route: "/learning/system-design" },
  },
  {
    id: "frontend",
    route: "/concepts/frontend",
    title: "Modern Web & Frontend Engineering",
    shortTitle: "Frontend",
    metaTitle: "Frontend Engineering Concepts Library | PrepSpaces",
    description:
      "Review frontend engineering concepts: critical rendering path, ARIA accessibility, Flexbox/Grid, closures, TypeScript, React, and Web Vitals.",
    overview:
      "Deep-dive web platform and React architecture concepts covering browser rendering, type safety, state management, and production performance.",
    companionCourse: { title: `Modern Web & Frontend Engineering (${modsLabel("frontend-engineering", 14)})`, route: "/courses/frontend-engineering" },
  },
  {
    id: "backend",
    route: "/concepts/backend",
    title: "Backend Engineering & APIs",
    shortTitle: "Backend",
    metaTitle: "Backend Engineering Concepts Library | PrepSpaces",
    description:
      "Review backend engineering concepts: REST API idempotency, clean architecture, B-Tree indexing & ACID, Redis caching, rate limits, and tracing.",
    overview:
      "Production server engineering concepts covering HTTP semantics, database internals, caching strategies, resilience patterns, and distributed tracing.",
    companionCourse: { title: `Backend Engineering (${modsLabel("backend-engineering", 11)})`, route: "/courses/backend-engineering" },
  },
  {
    id: "data-engineering",
    route: "/concepts/data-engineering",
    title: "Data Engineering & Pipelines",
    shortTitle: "Data Eng",
    metaTitle: "Data Engineering Concepts Library | PrepSpaces",
    description:
      "Learn data engineering concepts: ETL vs ELT pipelines, Apache Kafka, Spark shuffles, star schema modeling, Lakehouse tables, and Airflow/dbt.",
    overview:
      "Modern batch and streaming data platform fundamentals from event ingestion and distributed compute to warehouse modeling and orchestration.",
    companionCourse: { title: `Data Engineering (${modsLabel("data-engineering", 23)})`, route: "/courses/data-engineering" },
  },
  {
    id: "machine-learning",
    route: "/concepts/machine-learning",
    title: "Machine Learning & Modeling",
    shortTitle: "ML",
    metaTitle: "Machine Learning Concepts Library | PrepSpaces",
    description:
      "Review ML interview concepts: linear regression & OLS, Ridge/Lasso penalties, precision-recall & ROC-AUC, XGBoost, and leak-free pipelines.",
    overview:
      "Core supervised learning algorithms, bias-variance tradeoffs, evaluation metrics, and leakage-free production ML workflows.",
    companionCourse: { title: `Machine Learning (${modsLabel("machine-learning", 24)})`, route: "/courses/machine-learning" },
  },
  {
    id: "blockchain",
    route: "/concepts/blockchain",
    title: "Blockchain & Web3 Engineering",
    shortTitle: "Blockchain",
    metaTitle: "Blockchain & Web3 Concepts Library | PrepSpaces",
    description:
      "Study Web3 & blockchain concepts: PoW vs PoS consensus, EVM gas mechanics, Solidity reentrancy defense, Layer 2 rollups, and DeFi AMMs.",
    overview:
      "Decentralized protocol internals spanning consensus, EVM execution, smart contract security, Layer 2 scaling, and DeFi primitives.",
    companionCourse: { title: `Blockchain Development (${modsLabel("blockchain", 24)})`, route: "/courses/blockchain" },
  },
  {
    id: "data-analytics",
    route: "/concepts/data-analytics",
    title: "Data Analytics & BI Concepts",
    shortTitle: "Data Analytics",
    metaTitle: "Data Analytics & BI Concepts | PrepSpaces",
    description:
      "Learn Data Analytics & BI concepts: SQL window functions, KPI cohort retention, DAX row vs filter context, star schemas, and Pandas EDA.",
    overview:
      "Decision intelligence and analytics engineering fundamentals bridging SQL windowing, Power BI VertiPaq star modeling, DAX, and executive KPIs.",
    companionCourse: { title: `Data Analytics Master Course (${modsLabel("data-analytics", 24)})`, route: "/learning/data-analytics" },
  },
  {
    id: "data-science",
    route: "/concepts/data-science",
    title: "Data Science & Statistics Concepts",
    shortTitle: "Data Science",
    metaTitle: "Data Science & Statistics Concepts | PrepSpaces",
    description:
      "Master Data Science & Statistics concepts: A/B statistical power, Bayesian posteriors, causal inference DAGs, p-values, and ARIMA time series.",
    overview:
      "Applied statistical inference and experimentation fundamentals from frequentist testing and causal identification to Bayesian and time series modeling.",
    companionCourse: { title: `Data Science & Statistics (${modsLabel("data-science", 15)})`, route: "/learning/data-science" },
  },
  {
    id: "dsa",
    route: "/concepts/dsa",
    title: "Data Structures, Algorithms & Core CS",
    shortTitle: "DSA & Core CS",
    metaTitle: "DSA, Algorithms & OOP Concepts Library | PrepSpaces",
    description:
      "Master Big-O complexity, recursion, backtracking, dynamic programming, binary search, sorting, graph traversal, trees, heaps, and OOP fundamentals.",
    overview:
      "Core problem-solving algorithms, data structures, complexity bounds, and software design foundations tested across coding and placement interviews.",
    companionCourse: { title: "DSA AI Mock Interview Track", route: "/ai-interview/specializations/data-structures-algorithms" },
  },
];

export const ALL_CONCEPTS = [
  ...CONCEPTS_JAVA_OS,
  ...CONCEPTS_NET_SEC,
  ...CONCEPTS_AI_CLOUD,
  ...CONCEPTS_DEVOPS_SYSDESIGN,
  ...CONCEPTS_FRONTEND,
  ...CONCEPTS_BACKEND_DATA,
  ...CONCEPTS_ML_BLOCKCHAIN,
  ...CONCEPTS_DATA_SCIENCE_ANALYTICS,
  ...CONCEPTS_DSA,
].map((c) => ({
  ...c,
  route: `/concepts/${c.category}/${c.slug}`,
}));

export function getConceptCategory(categoryId) {
  return CONCEPT_CATEGORIES.find((cat) => cat.id === categoryId) || null;
}

export function getConceptsByCategory(categoryId) {
  return ALL_CONCEPTS.filter((c) => c.category === categoryId);
}

export function getConceptByPath(categoryId, slug) {
  return ALL_CONCEPTS.find((c) => c.category === categoryId && c.slug === slug) || null;
}

export function resolveRelatedConcepts(concept) {
  if (!concept?.relatedConcepts?.length) return [];
  return concept.relatedConcepts
    .map((route) => ALL_CONCEPTS.find((c) => c.route === route))
    .filter(Boolean);
}
