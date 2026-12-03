import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  AI_INTERVIEW_PAGE,
  AI_INTERVIEW_COURSE_LINKS,
  ABOUT_PAGE,
  AUTHORITATIVE_CITATIONS,
  HOME_PAGE,
  INTERVIEW_GUIDES,
  BRAND_INFO,
  getGuideBySlug,
} from "../src/data/seoContent.js";
import {
  CONCEPT_CATEGORIES,
  ALL_CONCEPTS,
  getConceptCategory,
  getConceptByPath,
  getConceptsByCategory,
  resolveRelatedConcepts,
} from "../src/data/conceptsIndex.js";
import { buildSiteManifest } from "./lib/routeManifest.mjs";
import { writeGeneratedManifest } from "./sync_manifest.mjs";
import { generateLlmsFiles } from "./lib/llmsGenerator.mjs";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.resolve(projectRoot, "dist");

const BASE_URL = "https://prepspaces.com";

// Verify dist/index.html exists
const templatePath = path.resolve(distDir, "index.html");
if (!fs.existsSync(templatePath)) {
  console.error("Error: dist/index.html not found. Run 'vite build' first.");
  process.exit(1);
}

const template = fs.readFileSync(templatePath, "utf8");

const manifest = buildSiteManifest();
writeGeneratedManifest(manifest);
const routeMeta = manifest.allRouteMeta;

console.log(`Loaded ${Object.keys(routeMeta).length} route definitions for prerendering.`);

// Track names helper for breadcrumb labeling
function getTrackNameFromPath(subPath) {
  if (subPath.startsWith("/learning/system-design")) return "System Design";
  if (subPath.startsWith("/learning/cloud")) return "Cloud Computing";
  if (subPath.startsWith("/learning/devops")) return "DevOps & SRE";
  if (subPath.startsWith("/learning/os")) return "Operating Systems";
  if (subPath.startsWith("/learning/networks")) return "Computer Networks";
  if (subPath.startsWith("/learning/cybersecurity")) return "Cybersecurity";
  if (subPath.startsWith("/courses/generative-ai") || subPath.startsWith("/learning/ai/generative-ai")) return "Generative AI";
  if (subPath.startsWith("/courses/data-engineering") || subPath.startsWith("/learning/data-engineering")) return "Data Engineering";
  if (subPath.startsWith("/courses/backend-engineering") || subPath.startsWith("/learning/backend-engineering")) return "Backend Engineering";
  if (subPath.startsWith("/courses/frontend-engineering") || subPath.startsWith("/learning/frontend-engineering")) return "Frontend Engineering";
  if (subPath.startsWith("/courses/machine-learning") || subPath.startsWith("/learning/machine-learning")) return "Machine Learning";
  if (subPath.startsWith("/courses/blockchain") || subPath.startsWith("/learning/blockchain")) return "Blockchain Technology";
  if (subPath.startsWith("/learning/data-analytics")) return "Data Analytics & BI";
  if (subPath.startsWith("/learning/data-science")) return "Data Science & Statistics";
  if (subPath.startsWith("/learning/ai")) return "Artificial Intelligence";
  return "Engineering Curriculum";
}

// Clean up any legacy subfolder index.html files so Cloudflare Pages doesn't trigger 308 trailing-slash redirects
function removeSubfolderIndexHtml(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const subIndex = path.join(fullPath, "index.html");
      if (fs.existsSync(subIndex)) {
        fs.unlinkSync(subIndex);
      }
      removeSubfolderIndexHtml(fullPath);
    }
  }
}

removeSubfolderIndexHtml(distDir);

let generatedCount = 0;

for (const [rawRoute, meta] of Object.entries(routeMeta)) {
  const route = rawRoute || "/";
  if (route === "" || route === "/interview/results") continue;

  // Skip non-canonical aliases to avoid duplicate content & "Alternate page with proper canonical tag" issues
  if (meta.canonical && meta.canonical !== `${BASE_URL}${route}`) {
    continue;
  }

  const cleanRoute = route === "/" ? "" : route.replace(/^\/+/, "");
  // Output flat .html files (plus root index.html) so Cloudflare Pages serves them directly with 200 OK without trailing-slash 308 redirects
  const targetFile = route === "/"
    ? path.resolve(distDir, "index.html")
    : path.resolve(distDir, `${cleanRoute}.html`);
  const targetDir = path.dirname(targetFile);
  fs.mkdirSync(targetDir, { recursive: true });

  const cleanTitle = meta.title.split("—")[0].split("–")[0].split("|")[0].trim();
  const trackName = getTrackNameFromPath(route);
  const pathParts = route.split("/").filter(Boolean);

  // Generate breadcrumb list JSON-LD
  const breadcrumbItems = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": `${BASE_URL}/`,
    },
  ];

  let currentSubPath = "";
  pathParts.forEach((part, index) => {
    currentSubPath += `/${part}`;
    const name = index === pathParts.length - 1
      ? cleanTitle
      : part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ");

    breadcrumbItems.push({
      "@type": "ListItem",
      "position": index + 2,
      "name": name,
      "item": `${BASE_URL}${currentSubPath}`,
    });
  });

  const breadcrumbsJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbItems,
  });

  const isBlockchain = route.includes("blockchain");
  const isDataEngineering = route.includes("data-engineering");
  const isMachineLearning = route.includes("machine-learning") || route.includes("/ml");
  const isOperatingSystems = route.includes("/os") || route.includes("operating-systems");
  const isComputerNetworks = route.includes("network") || route.includes("networks");
  const isCybersecurity = route.includes("cybersecurity");
  const isSystemDesign = route.includes("system-design");
  const isDevOps = route.includes("devops");
  const isCloud = route.includes("/cloud");
  const isAiEngineering = route.includes("/ai") || route.includes("ai-engineering");
  const isJava = route.includes("/java");
  const courseJsonLdObj = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": cleanTitle,
    "description": meta.description,
    "url": meta.canonical,
    "educationalLevel": "University / Professional Systems Engineering",
    "inLanguage": "en",
    "isAccessibleForFree": true,
    "provider": {
      "@type": "Organization",
      "name": "PrepSpaces",
      "url": "https://prepspaces.com",
      "sameAs": [
        "https://www.instagram.com/prepspaces/"
      ]
    },
    "hasCourseInstance": {
      "@type": "CourseInstance",
      "courseMode": "Online",
      "courseWorkload": "PT2H",
    },
  };

  if (isBlockchain) {
    courseJsonLdObj.courseCode = "BC-ENG-101";
    courseJsonLdObj.teaches = [
      "Bitcoin architecture and UTXO transaction model",
      "Ethereum Virtual Machine (EVM) opcode execution and gas dynamics",
      "Solidity programming, inheritance, and design patterns",
      "Smart contract auditing, reentrancy attacks, and formal verification",
      "DeFi protocols, automated market makers (AMM), and lending pools",
      "Layer 2 scaling, optimistic rollups, and zero-knowledge proofs",
      "Decentralized oracle infrastructure with Chainlink price feeds",
      "Enterprise blockchain with Hyperledger Fabric and Go chaincode",
      "High-performance Solana development with Rust and Anchor"
    ];
  }

  if (isDataEngineering) {
    courseJsonLdObj.courseCode = "DE-ENG-101";
    courseJsonLdObj.teaches = [
      "Data engineering lifecycle and architecture principles",
      "OLTP vs OLAP transactional and analytical system design",
      "Batch processing vs continuous event stream processing (Kafka, Spark)",
      "ETL vs ELT pipeline design and transformation patterns",
      "Data warehouses, data lakes, and modern lakehouses (Delta Lake, Apache Iceberg)",
      "Data quality dimensions: accuracy, completeness, consistency, validity, uniqueness, timeliness",
      "Hands-on data pipeline implementation in Python and Pandas"
    ];
  }

  if (isMachineLearning) {
    courseJsonLdObj.courseCode = "ML-ENG-101";
    courseJsonLdObj.teaches = [
      "Python machine learning development environment, Jupyter, Google Colab, and reproducible random seeds",
      "NumPy ndarray architecture, memory buffer layouts, strides, vectorization, and matrix linear algebra",
      "Pandas DataFrames, data ingestion, missing value imputation, categorical encoding, and feature scaling",
      "Exploratory Data Analysis (EDA), distribution testing, correlation analysis, and outlier detection",
      "Ordinary Least Squares (OLS) Linear Regression, Normal Equation, and Gradient Descent optimization",
      "Regularization techniques: Ridge (L2 penalty), Lasso (L1 sparsity), and ElasticNet",
      "Logistic Regression, Sigmoid activation, log-loss cost function, and ROC-AUC classification evaluation",
      "Decision Trees (CART/ID3), Gini impurity, Shannon entropy, splitting criteria, and tree pruning",
      "Ensemble learning: Bootstrap Aggregating (Bagging), Random Forests, AdaBoost, Gradient Boosting, XGBoost, and LightGBM",
      "Support Vector Machines (SVM), hyperplanes, margin maximization, slack variables, and Kernel Trick (RBF)",
      "K-Nearest Neighbors (KNN), distance metrics, KD-Trees, Ball Trees, and Naive Bayes classifiers",
      "Cross-validation strategies (K-Fold, Stratified, TimeSeriesSplit), Precision, Recall, and F1-score",
      "Feature engineering: Polynomial features, interaction terms, target encoding, and mutual information selection",
      "Scikit-learn architecture: Estimators, Transformers, Predictors, ColumnTransformer, and production Pipelines",
      "Unsupervised learning: K-Means clustering, inertia, silhouette analysis, and DBSCAN density clustering",
      "Dimensionality reduction: Principal Component Analysis (PCA), Singular Value Decomposition (SVD), and t-SNE",
      "Anomaly detection: Isolation Forest, Local Outlier Factor (LOF), and class imbalance mitigation (SMOTE)",
      "Recommender systems: Collaborative filtering, matrix factorization (SVD), cosine similarity, and content filtering",
      "Time series analysis: Trend and seasonality decomposition, stationarity, ADF test, ACF/PACF, and ARIMA/SARIMA",
      "Probabilistic machine learning: Maximum Likelihood Estimation (MLE), MAP, and Gaussian Mixture Models (GMM)",
      "Statistical learning theory: Bias-variance tradeoff, VC dimension, structural risk minimization, and generalization bounds",
      "Hyperparameter optimization: Bayesian optimization with Optuna, and explainable AI with SHAP & PDP",
      "Production ML engineering: Experiment tracking, data drift, concept drift, and low-latency inference serving",
      "End-to-end Machine Learning Capstone: Business formulation, customer churn modeling, offline evaluation, and oral defense"
    ];
  }

  if (isOperatingSystems) {
    courseJsonLdObj.courseCode = "OS-ENG-101";
    courseJsonLdObj.teaches = [
      "Operating systems architecture, kernel rings, hardware abstraction, and privileged execution",
      "CPU scheduling algorithms: FCFS, SJF, Round Robin, Multilevel Feedback Queues (MLFQ), and Linux EEVDF",
      "Process lifecycle, task_struct (PCB), context switching, fork/execvp execution, and signals",
      "POSIX multithreading (pthreads), race conditions, mutexes, semaphores, and Coffman deadlock conditions",
      "Virtual memory, hardware MMU address translation, hierarchical page tables, and TLB hit rates",
      "Demand paging, minor/major page faults, working sets, thrashing, and page replacement algorithms (LRU, Clock)",
      "Filesystem architecture, inodes, dentries, extents, Virtual File System (VFS), and ext4/XFS internals",
      "Crash consistency, journaling, fsync semantics, copy-on-write, and disaster recovery validation",
      "Linux systems programming, POSIX IPC (pipes, Unix domain sockets, shared memory), and strace diagnostics",
      "Kernel internals with MIT xv6 on RISC-V, system-call dispatch, and operating systems engineering capstones"
    ];
  }

  if (isComputerNetworks) {
    courseJsonLdObj.courseCode = "NET-ENG-101";
    courseJsonLdObj.teaches = [
      "Computer networking fundamentals, physical transmission, and Shannon-Nyquist channel capacity",
      "OSI 7-layer and TCP/IP 4-layer network models, packet encapsulation, and Wireshark dissection",
      "Data Link layer, Ethernet frames, MAC address learning, 802.1Q VLAN trunking, and STP loop prevention",
      "IPv4/IPv6 addressing, subnetting math, CIDR notation, VLSM optimization, and NAT/PAT connection tracking",
      "Router architecture, Longest-Prefix Matching (LPM), RIB/FIB tables, OSPF link-state, and BGP interdomain routing",
      "Transport layer protocols: TCP 3-way handshake, sliding windows, flow/congestion control, and QUIC/HTTP-3",
      "Domain Name System (DNS) hierarchy, recursive resolution, wire headers, DoH/DoT encryption, and DNSSEC",
      "Application layer protocols: HTTP/1.1, HTTP/2 multiplexing, HTTP/3, TLS 1.3 handshake, and WebSockets",
      "Network security, stateful firewalls (nftables), Suricata IDS/IPS, Zero Trust architecture, and packet capture labs"
    ];
  }

  if (isCybersecurity) {
    courseJsonLdObj.courseCode = "SEC-ENG-101";
    courseJsonLdObj.teaches = [
      "Adversarial mindset, CIA triad, defense-in-depth, and NIST Cybersecurity Framework 2.0 (CSF)",
      "Architectural threat modeling using STRIDE, DREAD, attack trees, and trust boundary mapping",
      "Ethical hacking lifecycle, Rules of Engagement (RoE), legal scoping, and vulnerability disclosure",
      "OWASP Top 10 web vulnerabilities: SQL Injection, Cross-Site Scripting (XSS), CSRF, SSRF, and IDOR",
      "System internals security: Linux/Windows hardening, privilege escalation, ASLR, DEP, and process isolation",
      "Cryptography applied to security: AES-GCM, RSA, ECC, digital signatures, PKI, and key management",
      "Network defense, SIEM telemetry, Zeek/Suricata log analysis, incident response (NIST SP 800-61), and SOC triage"
    ];
  }

  if (isSystemDesign) {
    courseJsonLdObj.courseCode = "SD-ENG-101";
    courseJsonLdObj.teaches = [
      "Large-scale distributed systems principles, high availability, and architectural trade-off analysis",
      "Quantitative capacity estimation: QPS/RPS, bandwidth, RAM caching, and disk storage calculations",
      "Communication protocols: REST, gRPC, WebSockets, HTTP/2, HTTP/3, and message broker streaming",
      "Database systems: Relational B-Trees, LSM-Trees (NoSQL), horizontal sharding, and consistent hashing",
      "Distributed caching: Cache-Aside, Write-Through, Write-Behind, and cache stampede invalidation strategies",
      "Replication models: Single-leader, multi-leader, leaderless quorum consensus (R+W > N), and failover",
      "Distributed consensus: Paxos and Raft protocols, leader election, log replication, and split-brain mitigation",
      "Event streaming and messaging: Apache Kafka, RabbitMQ, consumer groups, partitions, and transactional outbox",
      "Distributed transactions: Two-Phase Commit (2PC), Saga pattern (choreography vs orchestration), and compensation",
      "Traffic management: L4/L7 load balancing, Token Bucket rate limiting, circuit breakers, and backpressure",
      "System design case studies: URL shortener, real-time messaging, activity feeds, Uber ride dispatch, and Netflix CDN"
    ];
  }

  if (isDevOps) {
    courseJsonLdObj.courseCode = "DO-ENG-101";
    courseJsonLdObj.teaches = [
      "Linux systems administration, shell scripting, systemd, memory management, and network troubleshooting",
      "Git internals: DAG commits, plumbing commands, trunk-based development, and rebase strategies",
      "Docker containerization: Multi-stage builds, Linux namespaces/cgroups isolation, and security scanning",
      "Kubernetes cluster architecture: Pods, Deployments, StatefulSets, Services, Ingress, and Helm charts",
      "Infrastructure as Code (IaC) with Terraform: State locking, modules, remote backends, and drift detection",
      "CI/CD pipeline automation: GitHub Actions, automated testing, quality gates, and GitOps deployments",
      "Zero-downtime deployment strategies: Blue/Green switching, Canary analysis, and automated rollbacks",
      "Site Reliability Engineering (SRE): Service Level Objectives (SLOs), SLIs, error budgets, and chaos engineering"
    ];
  }

  if (isCloud) {
    courseJsonLdObj.courseCode = "CC-ENG-101";
    courseJsonLdObj.teaches = [
      "Public cloud infrastructure architecture across AWS, Microsoft Azure, and Google Cloud Platform (GCP)",
      "Enterprise VPC networking, CIDR design, transit gateways, NAT gateways, and secure perimeters",
      "Cloud compute models: Virtual machines (EC2), autoscaling groups, container clusters, and serverless Lambda",
      "Cloud storage architectures: Object storage (S3), block volumes (EBS), and distributed file systems (EFS)",
      "Managed cloud database clusters: Aurora, DynamoDB, Cosmos DB, read replicas, and multi-region replication",
      "Well-Architected Framework: Reliability, security, performance efficiency, cost optimization, and operational excellence",
      "Cloud security: Least-privilege IAM policies, KMS encryption key management, and automated posture compliance",
      "Cloud economics and FinOps: Reserved instances, savings plans, rightsizing workloads, and cost allocation"
    ];
  }

  if (isAiEngineering) {
    courseJsonLdObj.courseCode = "AI-ENG-101";
    courseJsonLdObj.teaches = [
      "Artificial Intelligence mathematical foundations: Linear algebra, multivariable calculus, and probability",
      "Python for AI and numerical computation with NumPy vectorization and Pandas data transformation",
      "Deep learning and neural network architectures: Forward/backward propagation, activation functions, and optimizers",
      "Transformer architectures: Self-attention mechanism, multi-head attention, encoders, and decoders",
      "Large Language Models (LLMs): Pre-training, fine-tuning (LoRA, QLoRA), instruction tuning, and prompt engineering",
      "Retrieval-Augmented Generation (RAG): Dense vector embeddings, vector databases, chunking, and semantic reranking",
      "Autonomous AI agents: ReAct framework, tool calling, multi-agent coordination, memory buffers, and evaluation"
    ];
  }

  if (isJava) {
    courseJsonLdObj.courseCode = "JAVA-ENG-101";
    courseJsonLdObj.teaches = [
      "Java language foundations, JVM/JRE/JDK memory architecture, primitive types, operators, and control flow",
      "Object-Oriented Programming (OOP): Encapsulation, inheritance, polymorphism, abstraction, and SOLID principles",
      "Advanced Java: Generics (PECS), Collections Framework, Stream API pipelines, lambdas, and exception handling",
      "Data structures: Arrays, Strings, Singly/Doubly Linked Lists, Stacks, Queues, Deques, and Hash Tables",
      "Trees and Heaps: Binary Search Trees (BST), AVL balance rotations, Min/Max Binary Heaps, and PriorityQueues",
      "Graph algorithms: BFS, DFS, Dijkstra shortest path, Bellman-Ford, Floyd-Warshall, and Prim/Kruskal MST",
      "Dynamic programming: Memoization, bottom-up tabulation, 1D/2D DP, knapsack, LCS, and interval DP",
      "Algorithmic problem-solving patterns: Two Pointers, Sliding Window, Monotonic Stack, and Prefix Sums",
      "JVM internals: Garbage collection generational model, Java Memory Model (JMM), multithreading, and interview mastery"
    ];
  }

  const courseJsonLd = JSON.stringify(courseJsonLdObj);

  const techArticleJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": cleanTitle,
    "description": meta.description,
    "url": meta.canonical,
    "inLanguage": "en",
    "proficiencyLevel": "Intermediate to Advanced",
    "publisher": {
      "@type": "Organization",
      "name": "PrepSpaces",
      "url": "https://prepspaces.com",
      "logo": {
        "@type": "ImageObject",
        "url": "https://prepspaces.com/logo-mark.png",
      },
      "sameAs": [
        "https://www.instagram.com/prepspaces/"
      ]
    },
  });

  // Remove WebSite/Organization duplication checks and build page-accurate schemas
  const isCourseOrModuleRoute =
    route.startsWith("/learning/") ||
    route.startsWith("/courses/") ||
    route.startsWith("/learn/");
  const isUtilityRoute =
    route === "/interview" ||
    route === "/dashboard" ||
    route === "/login" ||
    route === "/register";
  const isGuideArticle = route.startsWith("/guides/");
  const matchedGuide = isGuideArticle ? getGuideBySlug(route.replace("/guides/", "")) : null;
  const conceptParts = route.startsWith("/concepts/") ? route.slice("/concepts/".length).split("/").filter(Boolean) : [];
  const matchedConceptCategory = route === "/concepts" ? null : (conceptParts.length === 1 ? getConceptCategory(conceptParts[0]) : null);
  const matchedConcept = conceptParts.length === 2 ? getConceptByPath(conceptParts[0], conceptParts[1]) : null;
  const isArticleLike = Boolean(matchedGuide || matchedConcept);

  const orgRef = {
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    "name": BRAND_INFO.name,
    "url": BRAND_INFO.url,
    "logo": {
      "@type": "ImageObject",
      "url": BRAND_INFO.logo,
    },
    "sameAs": [BRAND_INFO.instagram],
  };

  let html = template;

  // 1. Replace Title
  html = html.replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`);

  // 2. Replace Meta Description
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${meta.description.replace(/"/g, '&quot;')}" />`
  );

  // 2b. Inject or update Meta Keywords
  if (meta.keywords) {
    const kwTag = `<meta name="keywords" content="${meta.keywords.replace(/"/g, '&quot;')}" />`;
    if (html.includes('<meta name="keywords"')) {
      html = html.replace(/<meta\s+name="keywords"\s+content=".*?"\s*\/>/, kwTag);
    } else {
      html = html.replace('</head>', `    ${kwTag}\n  </head>`);
    }
  }

  // 3. Replace or inject Canonical Link
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link rel="canonical"\s+href=".*?"\s*\/>/, `<link rel="canonical" href="${meta.canonical}" />`);
  } else {
    html = html.replace('</head>', `    <link rel="canonical" href="${meta.canonical}" />\n  </head>`);
  }

  // 4. Update Robots Meta Tag
  html = html.replace(
    /<meta name="robots" content=".*?" \/>/,
    `<meta name="robots" content="${meta.robots}" />`
  );

  // 5. Update Open Graph Meta Tags
  html = html.replace(/<meta\s+property="og:type"\s+content=".*?"\s*\/>/, `<meta property="og:type" content="${isArticleLike ? "article" : "website"}" />`);
  html = html.replace(/<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:title" content="${meta.title.replace(/"/g, '&quot;')}" />`);
  html = html.replace(/<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:description" content="${meta.description.replace(/"/g, '&quot;')}" />`);
  html = html.replace(/<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:url" content="${meta.canonical}" />`);
  html = html.replace(/<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:image:alt" content="${meta.title.replace(/"/g, '&quot;')} — PrepSpaces" />`);

  // 6. Update Twitter Meta Tags
  html = html.replace(/<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:title" content="${meta.title.replace(/"/g, '&quot;')}" />`);
  html = html.replace(/<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:description" content="${meta.description.replace(/"/g, '&quot;')}" />`);
  html = html.replace(/<meta\s+name="twitter:url"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:url" content="${meta.canonical}" />`);
  html = html.replace(/<meta\s+name="twitter:image:alt"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:image:alt" content="${meta.title.replace(/"/g, '&quot;')} — PrepSpaces" />`);

  // 6b. Remove WebSite structured data from subpages (Google requires WebSite schema ONLY on the homepage)
  if (route !== "/") {
    html = html.replace(/<script\s+type="application\/ld\+json"\s+id="schema-website">[\s\S]*?<\/script>\s*/, '');
  }

  // 7. Inject Structured Data JSON-LD strictly matched to page type
  const extraSchemaScripts = route === "/"
    ? []
    : [`<script type="application/ld+json" id="jsonld-breadcrumbs">${breadcrumbsJsonLd}</script>`];

  if (route === "/") {
    const homeFaqJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": HOME_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": { "@type": "Answer", "text": faq.answer },
      })),
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-faq">${homeFaqJsonLd}</script>`);
  } else if (route === "/ai-interview") {
    const webPageJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "about": { "@type": "Thing", "name": "AI Interview Practice" },
      "publisher": orgRef,
    });
    const softwareAppJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "PrepSpaces AI Mock Interview Platform",
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Web Browser",
      "url": `${BASE_URL}/ai-interview`,
      "description": AI_INTERVIEW_PAGE.directDefinition,
      "featureList": [
        "10 technical engineering tracks covering 216 curriculum modules",
        "7 non-repeating technical interview questions per session",
        "Spoken voice playback with visible text prompts",
        "Real-time voice transcription and automated 1-10 rubric scoring",
        "Question-by-question report with ideal expected answers",
      ],
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "publisher": orgRef,
    });
    const faqJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": AI_INTERVIEW_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": { "@type": "Answer", "text": faq.answer },
      })),
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-webpage">${webPageJsonLd}</script>`);
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-software-app">${softwareAppJsonLd}</script>`);
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-faq">${faqJsonLd}</script>`);
  } else if (route === "/about") {
    const aboutJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": orgRef,
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-webpage">${aboutJsonLd}</script>`);
  } else if (route === "/guides") {
    const guidesHubJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": INTERVIEW_GUIDES.map((g, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": g.title,
          "url": `${BASE_URL}${g.route}`,
        })),
      },
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-webpage">${guidesHubJsonLd}</script>`);
  } else if (matchedGuide) {
    const articleJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": matchedGuide.title,
      "description": matchedGuide.description,
      "articleSection": matchedGuide.category,
      "datePublished": matchedGuide.publishedDate,
      "dateModified": matchedGuide.publishedDate,
      "inLanguage": "en",
      "mainEntityOfPage": { "@type": "WebPage", "@id": `${BASE_URL}${matchedGuide.route}` },
      "author": orgRef,
      "publisher": orgRef,
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-article">${articleJsonLd}</script>`);
  } else if (route === "/concepts") {
    const conceptsHubJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": CONCEPT_CATEGORIES.map((cat, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": cat.title,
          "url": `${BASE_URL}${cat.route}`,
        })),
      },
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-webpage">${conceptsHubJsonLd}</script>`);
  } else if (matchedConceptCategory) {
    const catConcepts = getConceptsByCategory(matchedConceptCategory.id);
    const catHubJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": catConcepts.map((c, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": c.title,
          "url": `${BASE_URL}${c.route}`,
        })),
      },
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-webpage">${catHubJsonLd}</script>`);
  } else if (matchedConcept) {
    const conceptArticleJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": matchedConcept.title,
      "description": matchedConcept.description,
      "articleSection": `${matchedConcept.category} / ${matchedConcept.subcategory}`,
      "datePublished": matchedConcept.publishedAt,
      "dateModified": matchedConcept.updatedAt,
      "inLanguage": "en",
      "mainEntityOfPage": { "@type": "WebPage", "@id": `${BASE_URL}${matchedConcept.route}` },
      "author": orgRef,
      "publisher": orgRef,
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-article">${conceptArticleJsonLd}</script>`);
  } else if (route === "/learning") {
    const collectionJsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
    });
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-webpage">${collectionJsonLd}</script>`);
  } else if (isCourseOrModuleRoute && !isUtilityRoute) {
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-course">${courseJsonLd}</script>`);
    extraSchemaScripts.push(`<script type="application/ld+json" id="jsonld-techarticle">${techArticleJsonLd}</script>`);
  }

  const schemaTags = `\n    <!-- Structured Data JSON-LD -->\n    ${extraSchemaScripts.join("\n    ")}\n  </head>`;
  html = html.replace('</head>', schemaTags);

  // 8. Inject Semantic Content inside <div id="root"></div> for zero-JS crawlers & AI Answer Engines
  const isCurriculumHub = route === "/learning";
  const isInterview = route === "/interview";
  const isAiCourse = route === "/courses/artificial-intelligence" || route === "/learning/ai";
  const isGenAiCourse = route === "/courses/generative-ai" || route === "/learning/ai/generative-ai";
  const isDataEngineeringCourse = route === "/courses/data-engineering" || route === "/learning/data-engineering";
  const isBlockchainCourse = route === "/courses/blockchain" || route === "/learning/blockchain";
  const isMachineLearningCourse = route === "/courses/machine-learning" || route === "/learning/machine-learning";
  let semanticContent = "";

  if (route === "/") {
    const trackLinksHtml = manifest.tracks
      .map(
        (t) =>
          `<article style="background: #ffffff; border: 1px solid #e7e3da; border-radius: 1rem; padding: 1.15rem;"><h3 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 0.35rem;"><a href="${t.route}" style="color: #ea580c; text-decoration: none;">${escapeHtml(t.title)}</a></h3><p style="font-size: 0.875rem; color: #57534e; margin: 0 0 0.5rem;">${escapeHtml(t.tagline)}</p><span style="font-size: 0.8rem; font-weight: 700; color: #18181b;">${t.moduleCount} modules</span></article>`
      )
      .join("");
    const homeFaqHtml = HOME_PAGE.faqs
      .map(
        (faq) =>
          `<article style="background: #faf8f4; border: 1px solid #e7e3da; border-radius: 1rem; padding: 1rem;"><h3 style="font-size: 1rem; font-weight: 700; color: #18181b; margin: 0 0 0.35rem;">${escapeHtml(faq.question)}</h3><p style="font-size: 0.92rem; color: #44403c; line-height: 1.6; margin: 0;">${escapeHtml(faq.answer)}</p></article>`
      )
      .join("");

    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 78rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <header style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding-bottom: 1.25rem; border-bottom: 1px solid #e7e3da; margin-bottom: 1.75rem;">
          <a href="/" style="font-weight: 800; font-size: 1.25rem; color: #18181b; text-decoration: none;">PrepSpaces</a>
          <nav aria-label="Primary Navigation" style="display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.9rem; font-weight: 600;">
            <a href="/ai-interview" style="color: #ea580c; text-decoration: none;">AI Interviews</a>
            <a href="/learning" style="color: #44403c; text-decoration: none;">Courses (${manifest.counts.trackCount})</a>
            <a href="/concepts" style="color: #44403c; text-decoration: none;">Concepts (${manifest.counts.conceptCount})</a>
            <a href="/guides" style="color: #44403c; text-decoration: none;">Guides (${manifest.counts.guideCount})</a>
            <a href="/about" style="color: #44403c; text-decoration: none;">About</a>
          </nav>
        </header>
        <main>
          <section style="background: #18181b; color: #ffffff; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem;">
            <p style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #fdba74; margin: 0 0 0.65rem;">${manifest.counts.trackCount} Tracks &bull; ${manifest.counts.moduleCount} Modules &bull; Free AI Interviews</p>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.2; margin: 0 0 0.85rem; color: #ffffff;">${escapeHtml(HOME_PAGE.h1)}</h1>
            <p style="font-size: 1rem; line-height: 1.65; color: #d6d3d1; max-width: 48rem; margin: 0 0 1.25rem;">${escapeHtml(HOME_PAGE.whatIsPrepSpaces)}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.85rem;">
              <a href="/interview?topic=system-design&role=backend" style="display: inline-flex; align-items: center; padding: 0.8rem 1.4rem; border-radius: 0.8rem; background: #f97316; color: #ffffff; font-weight: 700; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.8rem 1.4rem; border-radius: 0.8rem; background: rgba(255,255,255,0.1); color: #ffffff; border: 1px solid rgba(255,255,255,0.2); font-weight: 700; text-decoration: none;">Browse free courses</a>
            </div>
            <p style="font-size: 0.85rem; color: #a8a29e; margin: 0.75rem 0 0;">Free, no card needed &bull; Answer Question 1 before signing in</p>
          </section>
          <section style="background: #ffffff; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 1.75rem; margin-bottom: 2rem;">
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #ea580c; margin: 0 0 0.4rem;">Sample report</p>
            <h2 style="font-size: 1.35rem; font-weight: 800; color: #18181b; margin: 0 0 0.5rem;">Preview the Feedback You Get After Answering (Sample score: 8.0 / 10)</h2>
            <p style="font-size: 0.92rem; color: #44403c; margin: 0 0 0.75rem;">Prompt: &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;</p>
            <p style="font-size: 0.9rem; color: #166534; margin: 0 0 0.35rem;"><strong>Strengths identified:</strong> Correctly tied cache-aside to lazy population on read-heavy paths; mentioned TTL jitter and request coalescing.</p>
            <p style="font-size: 0.9rem; color: #92400e; margin: 0;"><strong>What to improve:</strong> State stale-read behavior on invalidation failure and write-through latency trade-offs.</p>
          </section>
          <section style="margin-bottom: 2rem;">
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #18181b; margin: 0 0 0.75rem;">All ${manifest.counts.trackCount} Engineering Tracks (${manifest.counts.moduleCount} Modules)</h2>
            <p style="font-size: 0.95rem; color: #44403c; margin: 0 0 1rem;">Browse our full computer science, systems, data, and AI curriculum alongside the <a href="/concepts" style="color: #ea580c; font-weight: 700;">Concept Knowledge Library (${manifest.counts.conceptCount} lessons)</a> and <a href="/guides" style="color: #ea580c; font-weight: 700;">Interview Prep Guides (${manifest.counts.guideCount} articles)</a>.</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem;">${trackLinksHtml}</div>
          </section>
          <section style="background: #ffffff; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 1.75rem; margin-bottom: 2rem;">
            <h2 style="font-size: 1.4rem; font-weight: 800; color: #18181b; margin: 0 0 1rem;">Frequently Asked Questions</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">${homeFaqHtml}</div>
          </section>
        </main>
        <footer style="border-top: 1px solid #e7e3da; padding-top: 1.25rem; font-size: 0.85rem; color: #57534e; display: flex; flex-wrap: wrap; gap: 1rem;">
          <a href="/ai-interview" style="color: #44403c;">AI Interview Practice</a>
          <a href="/learning" style="color: #44403c;">Curriculum Hub</a>
          <a href="/concepts" style="color: #44403c;">Concepts Library</a>
          <a href="/guides" style="color: #44403c;">Interview Guides</a>
          <a href="/about" style="color: #44403c;">About</a>
          <a href="/privacy-policy" style="color: #44403c;">Privacy Policy</a>
          <a href="/terms-of-service" style="color: #44403c;">Terms of Service</a>
        </footer>
      </div>
    </div>`;
  } else if (isDataEngineeringCourse) {
    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
          <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
            <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
            <a href="/learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Curriculum</a> &rarr; 
            <span style="color: #1c1917; font-weight: 600;">Data Engineering Master Course</span>
          </nav>
          <header style="margin-bottom: 2rem;">
            <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">Foundation Level &bull; Production Systems</span>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">Data Engineering Master Course | Pipelines, Lakehouses &amp; SQL</h1>
            <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem;">${meta.description}</p>
          </header>
          <main>
            <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem; color: #18181b;">Course Overview &amp; Engineering Foundations</h2>
              <div style="background-color: #fbf9f4; border-left: 4px solid #f97316; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 0.5rem;">
                <p style="font-size: 0.95rem; line-height: 1.6; color: #292524; margin: 0;"><strong>Direct Course Definition:</strong> Comprehensive, industry-aligned engineering course covering the full data engineering lifecycle, data pipeline architecture, OLTP vs OLAP workloads, batch vs continuous stream processing, ETL vs ELT pipelines, enterprise data warehouses, data lakes, modern lakehouses (Delta Lake, Apache Iceberg, Apache Hudi), data quality dimensions, and local Python pipeline development.</p>
              </div>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Curriculum Modules</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><strong><a href="/learning/data-engineering/intro" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 1: Introduction to Data Engineering and Data Systems</a></strong> &mdash; Foundations of data infrastructure, lifecycle, OLTP vs OLAP, batch vs stream, ETL vs ELT, warehouses, lakes, lakehouses, data quality dimensions, and practical Python pipeline.</li>
                <li><strong><a href="/learning/data-engineering/python" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 2: Python Programming for Data Engineering</a></strong> &mdash; Python fundamentals, OOP, generators, iterators, CSV/JSON/XML parsing, chunk processing, regex, logging, API extraction, SQLite/SQLAlchemy, Pandas, Polars, and Pytest.</li>
                <li><strong><a href="/learning/data-engineering/sql" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 3: Advanced SQL and Relational Database Systems</a></strong> &mdash; PostgreSQL architecture, normal forms 1NF/2NF/3NF, DDL/DML, multi-table joins, CTEs, recursive CTEs, window functions, views, stored procedures, triggers, ACID transactions, MVCC, and indexing optimization.</li>
                <li><strong><a href="/learning/data-engineering/data-modeling" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 4: Data Modeling and Database Design</a></strong> &mdash; Conceptual, logical, and physical modeling, ER diagrams, 1NF/2NF/3NF/BCNF normalization, Star and Snowflake schemas, fact table grain, Slowly Changing Dimensions (SCD Type 1 & 2), event-driven modeling, and schema evolution.</li>
                <li><strong><a href="/learning/data-engineering/internals" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 5: Database Internals and Performance Engineering</a></strong> &mdash; 8KB pages, buffer pool caching, B+ Trees vs LSM Trees vs Hash indexing, Bloom filters, cost-based query optimization, nested loop/hash/sort-merge joins, ACID transactions, MVCC tuple versioning, WAL crash recovery, table partitioning, and PostgreSQL performance tuning.</li>
                <li><strong><a href="/learning/data-engineering/data-formats" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 6: Data Formats, Serialization and Data Integration</a></strong> &mdash; Row vs columnar storage, CSV, JSON, XML, Apache Avro, Apache Parquet, Apache ORC, Apache Arrow in-memory, Protocol Buffers, compression codecs (Snappy, GZIP, ZSTD, LZ4), schema evolution, Confluent Schema Registry, REST API ingestion with cursor pagination, rate limits, webhooks, and data contracts.</li>
                <li><strong><a href="/learning/data-engineering/data-warehousing" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 7: Data Warehousing and Analytical Systems</a></strong> &mdash; Enterprise warehouses, OLAP architectures, multidimensional dimensional modeling, star/snowflake schemas, columnar storage engines, MPP parallel processing, partitioning, clustering, materialized views, analytical query optimization, and modern cloud warehouse internals (Snowflake, BigQuery, Redshift, ClickHouse).</li>
                <li><strong><a href="/learning/data-engineering/lakehouse" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 8: Data Lakes and Lakehouse Architecture</a></strong> &mdash; Cloud object storage (S3/ADLS/GCS), HDFS, Raw/Processed/Curated zones, Medallion Architecture (Bronze, Silver, Gold), Parquet/Avro/ORC, open table formats (Apache Iceberg, Delta Lake, Apache Hudi), ACID transactions, snapshot isolation, MVCC, time travel, schema and partition evolution, catalogs, small file compaction, and data governance.</li>
                <li><strong><a href="/learning/data-engineering/ingestion-cdc" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 9: Data Ingestion and Change Data Capture (CDC)</a></strong> &mdash; Batch & incremental ingestion, full loads vs incremental extraction, log-based CDC (MySQL Binlog, PostgreSQL WAL logical decoding), REST API ingestion (cursor pagination, rate limits, backoff), file/cloud discovery, Debezium, Kafka transport, watermarks, offsets, checkpointing, deduplication, idempotent upserts, DLQs, and backpressure.</li>
                <li><strong><a href="/learning/data-engineering/etl-batch" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 10: ETL, ELT and Batch Data Processing</a></strong> &mdash; ETL vs. ELT architectures, SQL/API/CDC extraction, transformations (cleansing, standardization, filtering, aggregation, joins, enrichment), loading strategies (full refresh, append, upsert/MERGE, partition overwrite), incremental processing with watermarks, late-arriving data, deduplication, idempotent pipeline design, failure recovery, data reconciliation with hash-based checksums, Airflow DAG orchestration, and distributed Spark batch processing.</li>
                <li><strong><a href="/learning/data-engineering/spark-processing" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 11: Distributed Data Processing with Apache Spark</a></strong> &mdash; Spark cluster architecture (Driver, Executors, Tasks), RDD lineage, DataFrames, Datasets, Spark SQL & Catalyst Optimizer (predicate pushdown, column pruning), narrow vs. wide transformations, lazy evaluation, data partitioning (repartition vs coalesce), shuffle mechanics, broadcast joins, memory management, data skew mitigation (salting, AQE), Spark UI performance tuning, Parquet internals, Delta Lake Medallion Architecture, and production pipelines.</li>
                <li><strong><a href="/learning/data-engineering/airflow-orchestration" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 12: Workflow Orchestration with Apache Airflow</a></strong> &mdash; Modern workflow automation, DAG mechanics, TaskFlow API (@task), Scheduler and Executor architectures (Local, Celery, Kubernetes), standard and provider operators, sensors and deferrable triggerers, conditional branching, trigger rules (none_failed_min_one_success), 5-field cron scheduling and data intervals, task retries, exponential backoff, idempotency, backfilling and catchup, dynamic task mapping (.expand / .partial), Variables, Connections, XCom metadata, secrets backends (Vault, AWS Secrets Manager), monitoring, alerts, data-aware scheduling (Airflow 3 Assets), production deployment, and Dagster Software-Defined Assets.</li>
                <li><strong><a href="/learning/data-engineering/analytics-engineering-dbt" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 13: Analytics Engineering and dbt</a></strong> &mdash; Modern Analytics Engineering principles, dbt Core & v2 architectures, modular 3-tier layering (staging, intermediate, marts), materializations (view, table, incremental, ephemeral, materialized view), SCD Type 2 snapshots, seeds, data testing (generic unique/not_null/accepted_values/relationships & custom singular assertions), Jinja templating, reusable macros, dbt-utils, model contracts, schema evolution, Slim CI/CD with state-based deferral, and Airflow orchestration.</li>
                <li><strong><a href="/learning/data-engineering/data-quality-lineage" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 14: Data Quality, Testing, Metadata and Lineage</a></strong> &mdash; Enterprise data quality engineering, dimensions of quality (accuracy, completeness, consistency, uniqueness, validity, timeliness, freshness, integrity, reliability), structural and statistical profiling, rule-based validation and DLQ quarantine separation, JSON schema evolution and schema registries, null vs empty string detection, window-based deduplication, referential integrity and orphan record detection, freshness lag formulas and SLAs, source-to-warehouse count and financial reconciliation, statistical Z-score and IQR anomaly detection, automated testing with Great Expectations, Soda, Deequ, and dbt tests, unit testing with pytest, pipeline idempotency, formal data contracts, technical/business/operational active metadata, data catalog architectures (DataHub, OpenMetadata), and column-level data lineage with blast radius impact analysis.</li>
                <li><strong><a href="/learning/data-engineering/distributed-systems" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 15: Distributed Systems for Data Engineers</a></strong> &mdash; Distributed computing architecture, client-server and multi-tier systems, synchronous vs asynchronous IPC, gRPC and REST APIs, serialization formats (JSON, Avro, Protobuf, Parquet), TCP/UDP protocols, distributed storage (HDFS, S3 object storage, Cassandra), data partitioning (range, hash, list, round-robin, sharding, skew mitigation), synchronous vs asynchronous replication, leader-follower architectures, failover and split-brain mitigation, consistency models (strong, eventual, read-your-writes, monotonic), CAP theorem, PACELC, quorum-based systems (R+W>N, majority voting), fault tolerance and checkpointing, heartbeats and failure detectors, consensus fundamentals (Raft algorithm, log replication, Paxos), distributed locks, leases, fencing tokens, exponential backoff with jitter, circuit breakers, reactive backpressure, Kafka consumer lag management, message delivery guarantees (at-most-once, at-least-once, exactly-once), idempotency keys, and distributed system reliability (SLIs, SLOs, SLAs, RPO, RTO).</li>
                <li><strong><a href="/learning/data-engineering/kafka-event-driven" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 16: Event-Driven Architecture and Apache Kafka</a></strong> &mdash; Event-driven architecture fundamentals, events vs commands, choreography vs orchestration, message brokers vs work queues, Apache Kafka architecture, KRaft controller quorum vs ZooKeeper, topic partitions as append-only logs, producers and consumers (confluent-kafka), consumer groups and partition assignment math, offset commits (earliest/latest/manual commits), per-partition ordering and partition keys, replication factor and in-sync replicas (ISR), min.insync.replicas, log retention and compaction (tombstone records), producer acknowledgements (acks=0, acks=1, acks=all), delivery semantics and idempotent producers, Confluent Schema Registry (BACKWARD, FORWARD, FULL, NONE compatibility), Avro and JSON serialization, Kafka Connect source and sink connectors, Log-based Change Data Capture (CDC) with Debezium, Dead-Letter Queues (DLQ) for poison messages, message replay workflows, Kafka security (SASL/PLAIN/SCRAM, TLS encryption, ACLs), real-time ingestion pipelines, log segments and zero-copy transfer internals, Kafka transactions (transactional.id, read_committed), consumer lag monitoring (Lag = LogEndOffset - CommittedOffset), and the Transactional Outbox pattern.</li>
                <li><strong><a href="/learning/data-engineering/stream-processing" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 17: Stream Processing and Real-Time Analytics</a></strong> &mdash; Stream processing foundations, batch vs stream processing, bounded vs unbounded datasets, Lambda and Kappa architectures, real-time processing pipeline layers, event time vs processing time vs ingestion time, windowing concepts (tumbling windows, sliding/hopping windows, session windows with dynamic inactivity gaps), watermarks and event-time progression (Watermark = max(EventTime) - AllowedDelay), out-of-order and late-arriving event handling (allowed lateness, side outputs, historical reconciliation), stateful stream processing (keyed state, operator state, RocksDB state backend, State TTL), stream-stream joins and time-bounded state retention, distributed checkpointing and savepoints, exactly-once end-to-end processing guarantees, Apache Flink architecture (JobManager, TaskManager, task slots, operator chaining), Spark Structured Streaming (micro-batch execution, Real-time mode, Kafka source integration, Append/Update/Complete output modes), and production real-time analytics dashboard design.</li>
                <li><strong><a href="/learning/data-engineering/cloud-data-engineering" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 18: Cloud Data Engineering and Cloud Platforms</a></strong> &mdash; Cloud computing foundations (elasticity vs scalability, IaaS vs PaaS vs SaaS), cloud infrastructure architecture (regions, availability zones, VPC networking, security groups vs network ACLs), Identity and Access Management (IAM least privilege, roles vs users, JSON policy design), cloud security & encryption (Shared Responsibility Model, KMS encryption at rest & in transit), AWS data ecosystem overview, Amazon S3 multi-tier data lake architecture (Landing, Raw, Trusted, Curated zones, lifecycle transition policies), AWS Glue (Data Catalog metadata repository, Crawlers, serverless PySpark ETL jobs), Amazon Athena (serverless SQL analytics, partition pruning, columnar scan optimization), Amazon Redshift (MPP architecture, Leader/Compute nodes, distribution styles KEY/EVEN/ALL, compound/interleaved sort keys, Redshift Serverless), Amazon EMR (managed Spark/Hadoop clusters, EC2 vs Serverless vs EKS), Amazon Kinesis (Data Streams, shards, partition keys, Firehose streaming delivery), cloud managed databases (RDS, Aurora, DynamoDB NoSQL, OLTP vs OLAP), cloud ETL vs ELT pipelines, serverless data architectures (AWS Lambda triggers, event-driven pipelines, cold starts), cloud cost optimization strategies, multi-cloud equivalence mapping across Microsoft Azure and Google Cloud, hands-on e-commerce platform capstone, and comprehensive interview questions.</li>
                <li><strong><a href="/learning/data-engineering/data-reliability-observability" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 21: Data Reliability, Observability and Performance Optimization</a></strong> &mdash; Comprehensive Data Reliability Engineering (DRE) foundations, software reliability vs data reliability, series system reliability modeling, fault tolerance and high availability, pipeline monitoring metrics (execution status, duration, processing rates, success percentage), the three telemetry pillars (structured JSON logs, metrics counters/gauges/histograms, distributed traces), the 5 pillars of data observability (Freshness, Volume, Distribution, Schema, Lineage), statistical volume anomaly detection with Z-scores, schema evolution and drift handling (additive vs breaking changes, schema registries), automated data quality testing and alert fatigue reduction, service level management (SLIs, SLOs, error budget exhaustion management, formal SLAs), incident management lifecycle and blameless postmortems, Root Cause Analysis (5 Whys and Fishbone diagrams), pipeline failure recovery (checkpointing, replay, historical backfills, dead-letter queues), exponential backoff retries with jitter and 3-state circuit breakers (Closed, Open, Half-Open), backup strategies and enterprise disaster recovery, Recovery Point Objective (RPO) and Recovery Time Objective (RTO) engineering, compute right-sizing and autoscaling, data skew remediation (salting, adaptive query execution), query performance tuning (partition pruning, early filtering, avoiding non-sargable functions, avoiding SELECT *), horizontal vs vertical scalability, stream backpressure handling, FinOps cost optimization (cost per million records), and the 19-point production readiness review (PRR) checklist.</li>
                <li><strong><a href="/learning/data-engineering/data-products-ai-serving" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 22: Data Products, Serving Architectures and AI Data Engineering</a></strong> &mdash; Comprehensive guide to enterprise data products, product-oriented data architecture, Data Mesh decentralized domain ownership, self-service data platforms, federated computational governance, data contracts, analytical data marts, star schema design, semantic layers (dbt Semantic Layer, Cube, Looker), OLTP vs OLAP workload characteristics and systems (ClickHouse, Snowflake, Redshift), high-concurrency Data APIs (FastAPI, GraphQL), in-memory caching architectures with Redis (Cache-Aside, Write-Through, TTL, and cache invalidation strategies), Reverse ETL data activation (Census, Hightouch), graph databases (Neo4j, Cypher relationship traversals), NoSQL architectures (Document, Key-Value, Wide-Column) and CAP theorem trade-offs, machine learning data engineering, feature engineering pipelines, feature store architecture (Feast, Tecton), offline historical storage vs online low-latency serving, training-serving skew prevention, point-in-time correctness (AS-OF joins) for data leakage prevention, AI data preparation pipelines, dense vector embeddings, vector databases (Qdrant, Pinecone, Chroma), cosine similarity search, Retrieval-Augmented Generation (RAG) ingestion workflows, incremental knowledge index refreshing, and AI data quality, security, and governance frameworks.</li>
                <li><strong><a href="/learning/data-engineering/system-design-capstone" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 23: Data Engineering System Design and Final Capstone</a></strong> &mdash; Complete data engineering system design, quantitative capacity estimation, batch vs streaming trade-offs, Change Data Capture (CDC), Medallion lakehouse modeling (Apache Iceberg, Parquet), Airflow orchestration, dbt analytical data marts, and the ShopSphere production e-commerce capstone.</li>
                <li><strong><a href="/learning/data-engineering/data-security-governance" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 20: Data Security, Governance and Privacy</a></strong> &mdash; Comprehensive enterprise data security lifecycle (at rest, in transit, in use, during sharing, and deletion), CIA Triad with cryptographic hash verification vs keyed HMAC-SHA256 pseudonymization, Zero Trust architecture (NIST SP 800-207) and Defense in Depth, automated data classification tiers (Public, Internal, Confidential, Restricted), PII and indirect quasi-identifier discovery with re-identification risk management, authentication (MFA, certificates, federation, IAM execution roles) vs authorization, RBAC vs dynamic ABAC policy engines, least privilege IAM policies with default deny, envelope encryption using AWS KMS (DEK vs KEK lifecycle, key rotation, KMS policies and grants), cloud secrets management (AWS Secrets Manager, SSM Parameter Store, HashiCorp Vault), static vs dynamic data masking (format-preserving masking, SQL masking views), privacy engineering (k-anonymity, l-diversity, token vaults, differential privacy), secure data sharing and data clean rooms, immutable access auditing with AWS CloudTrail and Amazon Macie, automated data retention and right-to-erasure workflows across distributed datastores with legal hold handling, multi-jurisdiction regulatory compliance (India's DPDP Act 2023, EU GDPR, California CCPA/CPRA, HIPAA Security Rule, PCI DSS), data governance frameworks (DAMA-DMBOK, NIST CSF 2.0 Govern function, ISO/IEC 27001/27701, SOC 2), RACI governance accountability (Data Owner, Data Steward, Data Custodian, Data Engineer), STRIDE threat modeling, and production-ready secure cloud data lake capstone.</li>
                <li><strong><a href="/learning/data-engineering/dataops-cicd" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 19: DataOps, Docker, CI/CD and Infrastructure as Code</a></strong> &mdash; Modern DataOps workflow, software engineering practices for data systems (modular code design, separation of responsibilities, idempotency, logging and metrics), Git version control and team collaboration (branching strategies, merge conflicts, pull requests, code reviews, .gitignore), Docker fundamentals and containerization (images vs containers vs VMs, Dockerfile instructions, multi-stage builds, layer caching, Docker Compose multi-container development stacks), environment isolation (development, staging, production), Continuous Integration and Continuous Deployment (CI vs Continuous Delivery vs Continuous Deployment, GitHub Actions workflow automation, runners, OIDC cloud authentication), automated pipeline testing (unit testing, integration testing, data quality checks, schema contract testing, testing pyramid), Infrastructure as Code with Terraform (declarative HCL, providers, resources, variables, init/plan/apply/destroy, remote state backends with S3 and DynamoDB locking, infrastructure drift detection, modules), configuration management, secrets management (environment variables, AWS Secrets Manager, Kubernetes Secrets), database schema migrations (versioning, safety rules, expand-and-contract zero-downtime migration strategy), production deployment strategies (recreate, rolling, blue-green, canary, shadow execution), rollback techniques and data recovery reconciliation, Kubernetes for data workloads (control plane, worker nodes, Pods, Jobs, CronJobs, ConfigMaps, resource requests and limits, OOMKilled recovery), and end-to-end DataOps capstone platform.</li>
              </ul>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Core Engineering Competencies</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><strong>Pipeline Architecture:</strong> Ingestion, cleaning, transformation, storage, serving, orchestration, monitoring, and governance.</li>
                <li><strong>Workload Segregation:</strong> OLTP operational databases vs OLAP analytical warehouses and dimensional modeling.</li>
                <li><strong>Processing Paradigms:</strong> Scheduled batch processing vs event-driven continuous stream processing with Kafka and Flink.</li>
                <li><strong>Lakehouse Infrastructure:</strong> Open columnar formats (Parquet), table formats (Iceberg, Delta Lake), and cloud warehouses (Snowflake, BigQuery).</li>
                <li><strong>Data Reliability:</strong> Idempotent operations, automated quality checks, dead-letter queues, backfills, and SLAs/SLOs.</li>
              </ul>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Related Systems Engineering Masterclasses</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><a href="/learning/system-design" style="color: #ea580c; text-decoration: none; font-weight: 600;">System Design Masterclass (24 Modules)</a> &mdash; Distributed consensus, database replication, caching, and message queues.</li>
                <li><a href="/learning/cloud" style="color: #ea580c; text-decoration: none; font-weight: 600;">Cloud Computing Architecture (13 Modules)</a> &mdash; AWS S3, Google Cloud Storage, Redshift, and cloud networking.</li>
                <li><a href="/learning/devops/linux" style="color: #ea580c; text-decoration: none; font-weight: 600;">DevOps &amp; SRE Track (12 Modules)</a> &mdash; Production infrastructure, Docker, Kubernetes, and CI/CD automation.</li>
                <li><a href="/learning/ai" style="color: #ea580c; text-decoration: none; font-weight: 600;">AI Engineering Masterclass (24 Modules)</a> &mdash; Data pipelines for AI, NumPy vectorization, and model serving.</li>
              </ul>
            </article>

            <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="/interview?topic=data-engineering&role=data-engineering" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="/learning/data-engineering/intro" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #18181b; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Start module 1 &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            </nav>
          </main>
        </div>
      </div>`;
  } else if (isBlockchainCourse) {
    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
          <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
            <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
            <a href="/learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Curriculum</a> &rarr; 
            <span style="color: #1c1917; font-weight: 600;">Blockchain Development Course</span>
          </nav>
          <header style="margin-bottom: 2rem;">
            <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">University-Informed Masterclass &bull; 24 Modules</span>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">Blockchain Development Course | Solidity, Web3 &amp; Smart Contracts</h1>
            <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem;">${meta.description}</p>
          </header>
          <main>
            <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem; color: #18181b;">Course Overview &amp; Educational Objectives</h2>
              <div style="background-color: #fbf9f4; border-left: 4px solid #f97316; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 0.5rem;">
                <p style="font-size: 0.95rem; line-height: 1.6; color: #292524; margin: 0;"><strong>Direct Course Definition:</strong> Comprehensive, university-level engineering course covering blockchain cryptographic primitives, distributed consensus mechanisms, Bitcoin &amp; Ethereum internals, Solidity smart contract architecture, full-stack DApp integration, DeFi protocols, Layer 2 rollups, smart contract security auditing, enterprise Hyperledger Fabric, and high-performance Solana development with Rust.</p>
              </div>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Complete 24-Module Blockchain Engineering Curriculum</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><strong><a href="/learning/blockchain/intro" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 1: Introduction to Blockchain Technology</a></strong> &mdash; Centralized vs decentralized systems, distributed ledger technology, SHA-256 hashing, block structure, and tamper-evident Python blockchain.</li>
                <li><strong><a href="/learning/blockchain/cryptography" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 2: Cryptography Fundamentals for Blockchain</a></strong> &mdash; Modular arithmetic, secp256k1 elliptic curve scalar multiplication, ECDSA signatures, HD wallets (BIP-32), and Merkle tree proofs.</li>
                <li><strong><a href="/learning/blockchain/consensus" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 3: Distributed Systems &amp; Consensus Mechanisms</a></strong> &mdash; Byzantine Fault Tolerance, Nakamoto consensus, Proof of Work mining, Proof of Stake, PBFT, CAP theorem, and FLP impossibility.</li>
                <li><strong><a href="/learning/blockchain/bitcoin-utxo" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 4: Bitcoin Architecture &amp; Transactions</a></strong> &mdash; UTXO accounting model, Bitcoin Script execution engine, P2PKH, P2SH, SegWit, mempool, and Coinbase mechanics.</li>
                <li><strong><a href="/learning/blockchain/ethereum-evm" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 5: Ethereum &amp; EVM Architecture</a></strong> &mdash; Account model, Ethereum world state trie, Patricia Merkle trees, gas schedule, EIP-1559 fee market, and smart contracts.</li>
                <li><strong><a href="/learning/blockchain/evm-internals" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 6: EVM Deep Dive &amp; Opcode Execution</a></strong> &mdash; Stack machine, memory allocation, storage slot layout, SSTORE/SLOAD gas mechanics, call opcodes, and bytecode disassembly.</li>
                <li><strong><a href="/learning/blockchain/solidity" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 7: Solidity Programming Fundamentals</a></strong> &mdash; Syntax, value vs reference types, view/pure functions, modifiers, events, custom errors, and contract inheritance.</li>
                <li><strong><a href="/learning/blockchain/advanced-solidity" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 8: Advanced Solidity &amp; Gas Optimization</a></strong> &mdash; Storage slot packing, calldata optimization, assembly Yul, memory vs storage caching, ERC-7201 namespaced storage, and immutable patterns.</li>
                <li><strong><a href="/learning/blockchain/architecture" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 9: Smart Contract Development &amp; Architecture</a></strong> &mdash; Factory pattern, registry pattern, pull payments, escrow state machines, UUPS and Transparent upgradeable proxies.</li>
                <li><strong><a href="/learning/blockchain/testing" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 10: Smart Contract Testing &amp; Security</a></strong> &mdash; Unit testing with Foundry Forge and Hardhat, fuzzing, property-based testing, invariant handlers, and mocks.</li>
                <li><strong><a href="/learning/blockchain/wallets-keys" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 11: Wallets, Keys &amp; Transaction Signing</a></strong> &mdash; BIP-39 mnemonic phrases, BIP-44 derivation paths, EIP-712 structured data signing, SIWE, and hardware wallet integration.</li>
                <li><strong><a href="/learning/blockchain/tokens" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 12: Token Standards: ERC-20, ERC-721, ERC-1155</a></strong> &mdash; Token mechanics, allowance race conditions, safe transfers, metadata URI hosting, batch operations, and tokenomics.</li>
                <li><strong><a href="/learning/blockchain/web3-libraries" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 13: Web3 Front-End Integration</a></strong> &mdash; Ethers.js v6, Viem, Wagmi hooks, wallet connectors, contract read/write state handling, and event listening.</li>
                <li><strong><a href="/learning/blockchain/dapp-development" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 14: Full-Stack DApp Development</a></strong> &mdash; End-to-end decentralized application development, indexing with The Graph, responsive Web3 UI, and testnet deployment.</li>
                <li><strong><a href="/learning/blockchain/ipfs-storage" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 15: Decentralized Storage Architecture</a></strong> &mdash; IPFS content addressing, CIDv0/CIDv1, UnixFS, IPFS pinning services (Pinata), Filecoin, and Arweave permaweb.</li>
                <li><strong><a href="/learning/blockchain/defi-protocols" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 16: DeFi Architecture &amp; Protocols</a></strong> &mdash; Automated Market Makers (x*y=k), constant product formula, liquidity provision, impermanent loss, and flash loans.</li>
                <li><strong><a href="/learning/blockchain/dex-lending" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 17: DEXs &amp; Lending Protocols</a></strong> &mdash; Uniswap V3 concentrated liquidity, tick mathematics, multi-hop swap routing, Compound cTokens, Aave pools, and liquidation engines.</li>
                <li><strong><a href="/learning/blockchain/security-vulnerabilities" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 18: Blockchain Security &amp; Smart Contract Auditing</a></strong> &mdash; Threat modeling, reentrancy attacks, CEI pattern, oracle manipulation, Slither static analysis, and formal verification.</li>
                <li><strong><a href="/learning/blockchain/layer-2-scaling" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 19: Layer 2 &amp; Blockchain Scaling</a></strong> &mdash; Optimistic rollups (Arbitrum, Optimism), ZK-rollups (zkSync, Polygon zkEVM), interactive fraud proofs, validity proofs, and EIP-4844 blobs.</li>
                <li><strong><a href="/learning/blockchain/oracles-chainlink" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 20: Oracles &amp; Chainlink Architecture</a></strong> &mdash; Decentralized oracle networks, Data Feeds, latestRoundData validation, VRF verifiable randomness, and Cross-Chain Interoperability (CCIP).</li>
                <li><strong><a href="/learning/blockchain/daos-governance" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 21: DAOs &amp; Blockchain Governance</a></strong> &mdash; ERC20Votes checkpoints, OpenZeppelin Governor, TimelockController security, quadratic voting, and treasury execution.</li>
                <li><strong><a href="/learning/blockchain/hyperledger-fabric" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 22: Hyperledger Fabric &amp; Enterprise Blockchain</a></strong> &mdash; Permissioned DLT, Membership Service Providers (MSP), channels, Go chaincode, CouchDB queries, and Raft consensus.</li>
                <li><strong><a href="/learning/blockchain/solana-rust" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 23: Solana Development with Rust</a></strong> &mdash; Account model, Sealevel runtime, Proof of History, Program Derived Addresses (PDAs), CPI calls, and Anchor framework.</li>
                <li><strong><a href="/learning/blockchain/final-capstone" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 24: Final Blockchain Capstone Project</a></strong> &mdash; Full production Web3 DApp engineering: requirements, verified smart contracts, off-chain indexing, frontend UI, security audit, and oral defense.</li>
              </ul>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Core Technical Competencies &amp; Tooling</h3>
              <p style="font-size: 0.95rem; line-height: 1.6; color: #44403c; margin-bottom: 1.5rem;">Graduates master industry-standard Web3 engineering tooling including Solidity 0.8+, Foundry (Forge, Cast, Anvil), Hardhat, Rust, Anchor, Web3.js, Ethers.js v6, Viem, OpenZeppelin Contracts, Slither static analysis, IPFS, Hyperledger Fabric 3.x, and Chainlink decentralized oracle networks.</p>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Academic Standards &amp; Free Access</h3>
              <p style="font-size: 0.95rem; line-height: 1.6; color: #44403c; margin-bottom: 1.5rem;">Curriculum informed by top academic blockchain curricula (Stanford CS251, MIT, UC Berkeley, Princeton). All modules, code implementations, interactive simulators, and assessment suites are available 100% free with no paywall on PrepSpaces.</p>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Related Systems Engineering Masterclasses</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><a href="/learning/system-design" style="color: #ea580c; text-decoration: none; font-weight: 600;">System Design Masterclass (24 Modules)</a> &mdash; Distributed consensus, replication, microservices, and high-availability architecture.</li>
                <li><a href="/learning/cybersecurity" style="color: #ea580c; text-decoration: none; font-weight: 600;">Cybersecurity &amp; Ethical Hacking (24 Modules)</a> &mdash; Applied cryptography, network penetration testing, and secure code review.</li>
                <li><a href="/learning/cloud" style="color: #ea580c; text-decoration: none; font-weight: 600;">Cloud Computing Architecture (13 Modules)</a> &mdash; AWS, Azure, GCP infrastructure, VPC networks, and serverless compute.</li>
                <li><a href="/learning/ai" style="color: #ea580c; text-decoration: none; font-weight: 600;">Artificial Intelligence Course (24 Modules)</a> &mdash; AI engineering, deep learning, LLMs, and agentic workflows.</li>
              </ul>
            </article>

            <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="/interview?topic=blockchain&role=blockchain" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="/learning/blockchain/intro" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #18181b; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Start module 1 &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            </nav>
          </main>
        </div>
      </div>`;
  } else if (isMachineLearningCourse) {
    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
          <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
            <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
            <a href="/learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Curriculum</a> &rarr; 
            <span style="color: #1c1917; font-weight: 600;">Machine Learning Master Course</span>
          </nav>
          <header style="margin-bottom: 2rem;">
            <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">Machine Learning &bull; Practical Setup &amp; Worked Examples</span>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">Machine Learning Master Course | Environment, NumPy &amp; Pipelines</h1>
            <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem;">${meta.description}</p>
          </header>
          <main>
            <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem; color: #18181b;">Course Modules &amp; Hands-on Learning</h2>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><strong><a href="/learning/machine-learning/intro" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 1: Machine Learning Environment &amp; Workflow</a></strong> &mdash; Python virtual environments, local Jupyter vs Google Colab, project directory architecture, dataset formats (CSV, JSON, Apache Parquet), Scikit-learn estimators/transformers/predictors, and experiment reproducibility.</li>
                <li><strong><a href="/learning/machine-learning/numpy" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 2: Numerical Computing with NumPy</a></strong> &mdash; ndarray architecture, memory buffers, strides, advanced slicing and views vs copies, broadcasting rules, vectorization vs loops, matrix multiplication with @, linear algebra (np.linalg), and ML math implementations.</li>
                <li><strong><a href="/learning/machine-learning/pandas" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 3: Data Analysis &amp; Manipulation with Pandas</a></strong> &mdash; Series and DataFrames, missing-value imputation (mean/median/mode/interpolation), deduplication, feature derivation, GroupBy transforms, relational joins, cross-tab pivot tables, chunk streaming, and IQR outlier detection.</li>
                <li><strong><a href="/learning/machine-learning/eda" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 4: Exploratory Data Analysis &amp; Visualization</a></strong> &mdash; 9-step EDA methodology, univariate distribution moments (skewness/kurtosis), bivariate scatter regressions, Pearson vs Spearman correlations, FacetGrids, Matplotlib &amp; Seaborn dashboards, IQR vs Z-score outlier detection, and leakage prevention.</li>
                <li><strong><a href="/learning/machine-learning/regression" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 5: Regression Analysis &amp; Linear Models</a></strong> &mdash; Simple and Multiple Linear Regression, Ordinary Least Squares (OLS) closed-form Normal Equation, slope/intercept interpretation, MAE/MSE/RMSE/R-squared metrics, Gauss-Markov assumptions, residual diagnostics, VIF multicollinearity, and leakage-free Scikit-learn pipelines.</li>
                <li><strong><a href="/learning/machine-learning/advanced-regression" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 6: Advanced Regression &amp; Regularization</a></strong> &mdash; Polynomial regression, SciPy non-linear curve fitting, Ridge L2 shrinkage, Lasso L1 sparse feature selection, Elastic Net, geometric optimization diamond vs circle constraints, VIF multicollinearity, Recursive Feature Elimination (RFE), K-Fold GridSearchCV pipelines, and the Bias-Variance tradeoff.</li>
                <li><strong><a href="/learning/machine-learning/classification" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 7: Classification &amp; Logistic Regression</a></strong> &mdash; Binary and multiclass classification, sigmoid function, log-odds logit, linear decision boundaries, binary log-loss &amp; multiclass cross-entropy, softmax regression, One-vs-Rest (OvR), One-vs-One (OvO), classification thresholds, precision-recall tradeoffs, confusion matrices, ROC-AUC, imbalanced class handling with class_weight &amp; SMOTE pipelines, and Scikit-learn end-to-end churn and Iris classification.</li>
                <li><strong><a href="/learning/machine-learning/decision-trees" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 8: Decision Trees &amp; Rule-Based Learning</a></strong> &mdash; Recursive partitioning, root/decision/leaf architecture, Shannon entropy, information gain, Gini impurity, classification vs regression trees, piecewise-constant predictions, pre-pruning (max_depth, min_samples_leaf), minimal cost-complexity post-pruning (ccp_alpha), tree visualization with plot_tree(), export_text() rule extraction, impurity vs permutation feature importance, and end-to-end Breast Cancer classification and Housing Price regression trees.</li>
                <li><strong><a href="/learning/machine-learning/ensemble-learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 9: Ensemble Learning &amp; Boosting Algorithms</a></strong> &mdash; Bias-variance tradeoff, Bagging (Bootstrap Aggregating &amp; 63.2% rule, Out-of-Bag OOB evaluation), Random Forest (row &amp; feature subsampling), Extra Trees (extremely randomized thresholds), Gini impurity vs permutation importance, sequential boosting, AdaBoost (adaptive sample weighting &amp; decision stumps), Gradient Boosting (loss pseudo-residuals &amp; learning rate shrinkage), XGBoost (regularized objective with L1/L2 and second-order Taylor gradients), LightGBM (histogram binning, leaf-wise growth, GOSS, and EFB), CatBoost (ordered target encoding &amp; ordered boosting), Hard vs Soft Voting Classifiers, and Stacking with Out-of-Fold (OOF) cross-validation.</li>
                <li><strong><a href="/learning/machine-learning/svm" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 10: Support Vector Machines (SVM)</a></strong> &mdash; Maximum-margin classification, separating hyperplanes, support vector identification via dual Lagrange multipliers, Hard-Margin vs Soft-Margin SVM, slack variables &xi;, Hinge Loss optimization, regularization parameter C, the Kernel Trick, Linear, Polynomial, Radial Basis Function (RBF) with &gamma; tuning, Sigmoid kernels, Support Vector Regression (SVR) with &epsilon;-insensitive loss tube, Sequential Minimal Optimization (SMO), and Scikit-learn LinearSVC vs SVC pipelines.</li>
                <li><strong><a href="/learning/machine-learning/knn-naive-bayes" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 11: KNN &amp; Naive Bayes Algorithms</a></strong> &mdash; Instance-based lazy learning, K-Nearest Neighbors (KNN classification &amp; regression), distance metrics (Euclidean, Manhattan, Minkowski), optimal K selection, bias-variance tradeoff, uniform vs distance weighting, curse of dimensionality &amp; distance concentration, KD-Tree &amp; Ball Tree search, Bayes&rsquo; Theorem, conditional independence assumption, GaussianNB, MultinomialNB, BernoulliNB, Laplace additive smoothing &alpha;, and Scikit-learn text &amp; measurement classification pipelines.</li>
                <li><strong><a href="/learning/machine-learning/model-evaluation" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 12: Model Evaluation &amp; Cross-Validation</a></strong> &mdash; Train-validation-test data splitting, preventing data leakage via Pipelines, regression metrics (MAE, MSE, RMSE, R&sup2;, Adjusted R&sup2;), classification metrics (Confusion Matrix, Precision, Recall, F1-Score, ROC-AUC, PR-AUC, Threshold Optimization), K-Fold, Stratified K-Fold, Group K-Fold, TimeSeriesSplit, Leave-One-Out (LOOCV), Bootstrap .632 validation, Nested Cross-Validation, Learning Curves diagnosis, and GridSearchCV vs RandomizedSearchCV model selection.</li>
                <li><strong><a href="/learning/machine-learning/feature-engineering" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 13: Feature Engineering &amp; Data Preprocessing</a></strong> &mdash; Numerical transformations (Log, Sqrt, Box-Cox, Yeo-Johnson), categorical encoding (One-Hot, Ordinal, Target Encoding with smoothing), scaling (StandardScaler, MinMaxScaler, RobustScaler, Normalizer), missing value imputation (SimpleImputer, KNNImputer, IterativeImputer, indicators), outlier treatment (IQR, Z-score, Winsorization), binning (KBinsDiscretizer), polynomial interactions, cyclical date encoding (sin/cos), feature selection (Filter, Wrapper, Embedded, RFE), and leak-free ColumnTransformer pipelines.</li>
                <li><strong><a href="/learning/machine-learning/ml-pipelines" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 14: ML Pipelines &amp; Workflow Automation</a></strong> &mdash; Scikit-learn Pipeline architecture, ColumnTransformer multi-branch heterogeneous data preparation, Custom Transformers via BaseEstimator and TransformerMixin, FunctionTransformer, pipeline cross-validation, hyperparameter tuning with GridSearchCV and RandomizedSearchCV via double underscore syntax, preventing preprocessing leakage, model persistence (Joblib, Pickle, skops, ONNX), and automated end-to-end retraining scripts.</li>
                <li><strong><a href="/learning/machine-learning/unsupervised-clustering" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 15: Unsupervised Learning &amp; Clustering</a></strong> &mdash; K-Means centroid clustering, K-Means++ probabilistic initialization, Within-Cluster Sum of Squares (Inertia), Elbow Method, Silhouette Score, Agglomerative Hierarchical Clustering (Single, Complete, Average, Ward linkage), SciPy dendrograms, DBSCAN (eps, min_samples, core/border/noise points), OPTICS reachability curves, Mean Shift mode finding, Gaussian Mixture Models (GMM) with Expectation-Maximization (EM), covariance structures, AIC/BIC model selection, Spectral Clustering, and enterprise RFM customer segmentation.</li>
                <li><strong><a href="/learning/machine-learning/dimensionality-reduction" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 16: Dimensionality Reduction &amp; Feature Extraction</a></strong> &mdash; High-dimensional geometry and the Curse of Dimensionality, distance concentration, Feature Selection vs Feature Extraction, variance and covariance matrix decomposition, Principal Component Analysis (PCA) mathematical derivation, eigenvalues and eigenvectors, Explained Variance Ratio (EVR), Scree plots, SVD singular value decomposition, Kernel PCA with RBF kernel on nonlinear manifolds, Linear Discriminant Analysis (LDA) with Fisher criterion ($S_B$ and $S_W$), Independent Component Analysis (ICA) FastICA blind source separation, t-SNE with Student-t heavy tail KL divergence, UMAP fuzzy simplicial sets, and leak-free machine learning pipelines.</li>
                <li><strong><a href="/learning/machine-learning/anomaly-detection" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 17: Anomaly Detection &amp; Imbalanced Learning</a></strong> &mdash; Point, contextual, and collective anomalies, statistical screening via Z-score, Tukey IQR fences, Median Absolute Deviation (MAD), Isolation Forest tree isolation, Local Outlier Factor (LOF) local reachability density, One-Class SVM support vector boundaries, imbalanced learning sampling strategies (Random Undersampling, Random Oversampling, SMOTE interpolation), balanced class weighting, Precision-Recall AUC vs ROC-AUC, classification threshold optimization, and production fraud detection architectures.</li>
                <li><strong><a href="/learning/machine-learning/recommendation-systems" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 18: Recommendation Systems &amp; Personalization</a></strong> &mdash; User-item interaction matrices, explicit vs implicit feedback, matrix sparsity, content-based filtering with TF-IDF, user-based and item-based collaborative filtering, similarity metrics (Cosine, Pearson correlation, Jaccard), regularized matrix factorization, SVD latent factor decomposition, baseline bias terms, cold-start handling, hybrid recommender architectures, Precision@K, Recall@K, NDCG, popularity bias, and end-to-end Python movie recommender pipelines.</li>
                <li><strong><a href="/learning/machine-learning/time-series-forecasting" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 19: Time Series Analysis &amp; Forecasting</a></strong> &mdash; Additive and multiplicative decomposition, STL, weak stationarity, ADF and KPSS tests, differencing and log transforms, autocorrelation (ACF) and partial autocorrelation (PACF), lag and rolling statistics, chronological splitting, walk-forward validation, moving averages, Simple Exponential Smoothing, Holt linear trend, Holt-Winters seasonality, AR, MA, ARMA, ARIMA(p,d,q), SARIMA(p,d,q)(P,D,Q,m), regression forecasting with exogenous features, gradient boosting (LightGBM/XGBoost) multi-step strategies, MAE/RMSE/MAPE/sMAPE/WAPE/MASE metrics, and capstone retail sales forecasting.</li>
                <li><strong><a href="/learning/machine-learning/probabilistic-machine-learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 20: Probabilistic Machine Learning &amp; Bayesian Methods</a></strong> &mdash; Probabilistic modeling vs point predictions, random variables, generative vs discriminative models, conditional probability, Bayes&rsquo; Theorem, prior, likelihood, and posterior distributions, conjugate priors (Beta-Binomial, Normal-Normal), Maximum Likelihood Estimation (MLE), Maximum A Posteriori (MAP), Bayesian regularizer interpretation (Gaussian L2 / Laplace L1), Bayesian Decision Theory &amp; expected loss minimization, Bayesian Linear Regression predictive distributions, Gaussian Processes (GPs) with RBF kernels, aleatoric vs epistemic uncertainty, and model calibration (Log Loss, Brier Score, Expected Calibration Error ECE, CRPS).</li>
                <li><strong><a href="/learning/machine-learning/advanced-statistical-learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 21: Advanced Statistical Learning &amp; ML Research</a></strong> &mdash; Statistical learning theory, Empirical Risk Minimization (ERM), Generalization error and generalization bounds, Bias-Variance decomposition, PAC learning (Probably Approximately Correct), sample complexity, VC dimension and shattering, Structural Risk Minimization (SRM), Regularization theory (L1 Lasso, L2 Ridge, Elastic Net), Model assumptions (linearity, independence, homoscedasticity, normality), Semi-Supervised Learning (smoothness, cluster, manifold assumptions), Self-Training and confidence thresholds, Pseudo-Labeling workflows, Active Learning (uncertainty sampling, margin sampling, diversity sampling), Transfer learning, Controlled experimental design, Ablation studies, Reproducible ML research, and Research paper implementation methodologies.</li>
                <li><strong><a href="/learning/machine-learning/hyperparameter-optimization-xai" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 22: Hyperparameter Optimization &amp; Explainable ML</a></strong> &mdash; Model selection strategies (Train-Val-Test, K-Fold, Stratified K-Fold, Time Series Split, Nested CV), Parameters vs Hyperparameters, Grid Search vs Randomized Search, Bayesian Optimization (Gaussian Processes, TPE, Acquisition Functions EI/PI/UCB), Optuna automated framework and pruning, Successive Halving (HalvingRandomSearchCV), Early Stopping, Probability Calibration (Platt Scaling, Isotonic Regression, Temperature Scaling, Reliability Diagrams), Decision Threshold Optimization (cost-sensitive learning, TunedThresholdClassifierCV), Global vs Local interpretability, Permutation Feature Importance, Partial Dependence Plots (PDP) and ICE plots, SHAP (Shapley Additive exPlanations, TreeExplainer, beeswarm, waterfall), Feature Attribution across modalities, Systematic Error Analysis (confusion matrix decomposition, residual analysis), and Model Fairness Evaluation (Demographic Parity, Equal Opportunity, Equalized Odds, Predictive Parity, Fairlearn).</li>
                <li><strong><a href="/learning/machine-learning/real-world-ml-case-studies" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 23: Real-World ML Engineering &amp; Case Studies</a></strong> &mdash; Translating business requirements into ML tasks, data requirements &amp; quality assessment (completeness, consistency, outlier detection, class imbalance, target leakage, temporal leakage), baseline development (DummyClassifier, heuristic reference), algorithm benchmarking, experiment tracking (MLflow, metrics, parameters, code versioning), research reproducibility, model interpretation, performance analysis beyond accuracy, and 6 end-to-end industry case studies: Credit Risk Prediction (Basel Expected Loss PD/LGD/EAD, calibration), Financial Fraud Detection (imbalanced classification &amp; anomaly detection, Precision@K), Customer Churn Prediction, Recommendation Systems (collaborative filtering, matrix factorization, NDCG@K, cold start), Sales Forecasting (walk-forward validation, lag features), and Medical Risk Prediction (clinical decision support, sensitivity/specificity, subgroup auditing, responsible ML).</li>
                <li><strong><a href="/learning/machine-learning/final-capstone" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 24: Final ML Capstone &amp; Interview Mastery</a></strong> &mdash; The grand finale capstone of the Machine Learning with Python track. End-to-end ML project planning and execution, business problem formulation, dataset research, data preprocessing and EDA, feature engineering, algorithm selection, model training and comparison, hyperparameter optimization, cross-validation, evaluation metrics alignment, model explainability (SHAP, Permutation Importance, PDP), systematic error analysis, complete Scikit-learn Pipeline construction, model serialization with joblib, prediction API integration contracts, production deployment readiness, professional GitHub documentation, technical presentation frameworks, Python coding interview mastery, statistics and probability questions (Bayes&rsquo; theorem, distributions, inference, bias-variance), classical ML algorithm defense, open-ended ML case study frameworks (Churn, Fraud, RecSys, House Prices, Segmentation), ML system design fundamentals (data ingestion, storage, feature stores, batch vs real-time inference, model serving, scalability, data drift vs concept drift monitoring), complete Customer Churn Prediction system, and 24-skill final interview readiness tracker.</li>
              </ul>
              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Related Systems Engineering Masterclasses</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><a href="/learning/ai" style="color: #ea580c; text-decoration: none; font-weight: 600;">AI Engineering Masterclass (24 Modules)</a> &mdash; Deep learning, LLMs, transformers, and autonomous agents.</li>
                <li><a href="/courses/data-engineering" style="color: #ea580c; text-decoration: none; font-weight: 600;">Data Engineering Masterclass (23 Modules)</a> &mdash; Data pipelines, lakehouses, Delta Lake, and Apache Iceberg.</li>
                <li><a href="/learning/system-design" style="color: #ea580c; text-decoration: none; font-weight: 600;">System Design Masterclass (24 Modules)</a> &mdash; Scalable distributed systems, caching, and database sharding.</li>
              </ul>
            </article>
            <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="/learning/machine-learning/intro" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start Module 1 &rarr;</a>
              <a href="/learning/machine-learning/numpy" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 2 (NumPy) &rarr;</a>
              <a href="/learning/machine-learning/pandas" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 3 (Pandas) &rarr;</a>
              <a href="/learning/machine-learning/eda" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #9a3412; border-radius: 0.75rem; text-decoration: none;">Module 4 (EDA) &rarr;</a>
              <a href="/learning/machine-learning/regression" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 5 (Regression) &rarr;</a>
              <a href="/learning/machine-learning/advanced-regression" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #9a3412; border-radius: 0.75rem; text-decoration: none;">Module 6 (Regularization) &rarr;</a>
              <a href="/learning/machine-learning/classification" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 7 (Classification) &rarr;</a>
              <a href="/learning/machine-learning/decision-trees" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 8 (Decision Trees) &rarr;</a>
              <a href="/learning/machine-learning/ensemble-learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 9 (Ensembles) &rarr;</a>
              <a href="/learning/machine-learning/svm" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 10 (SVM) &rarr;</a>
              <a href="/learning/machine-learning/knn-naive-bayes" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 11 (KNN &amp; Naive Bayes) &rarr;</a>
              <a href="/learning/machine-learning/model-evaluation" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 12 (Evaluation &amp; CV) &rarr;</a>
              <a href="/learning/machine-learning/feature-engineering" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 13 (Feature Eng &amp; Preprocessing) &rarr;</a>
              <a href="/learning/machine-learning/ml-pipelines" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 14 (ML Pipelines &amp; Automation) &rarr;</a>
              <a href="/learning/machine-learning/unsupervised-clustering" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 15 (Clustering &amp; Segmentation) &rarr;</a>
              <a href="/learning/machine-learning/dimensionality-reduction" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 16 (Dimensionality Reduction) &rarr;</a>
              <a href="/learning/machine-learning/anomaly-detection" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 17 (Anomaly Detection &amp; Fraud) &rarr;</a>
              <a href="/learning/machine-learning/recommendation-systems" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 18 (Recommendation Systems) &rarr;</a>
              <a href="/learning/machine-learning/time-series-forecasting" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 19 (Time Series &amp; Forecasting) &rarr;</a>
              <a href="/learning/machine-learning/probabilistic-machine-learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 20 (Probabilistic &amp; Bayesian ML) &rarr;</a>
              <a href="/learning/machine-learning/advanced-statistical-learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 21 (Statistical Learning &amp; ML Research) &rarr;</a>
              <a href="/learning/machine-learning/hyperparameter-optimization-xai" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 22 (HPO &amp; Explainable ML) &rarr;</a>
              <a href="/learning/machine-learning/real-world-ml-case-studies" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #ea580c; border-radius: 0.75rem; text-decoration: none;">Module 23 (Real-World ML Case Studies) &rarr;</a>
              <a href="/interview?topic=machine-learning&role=machine-learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="/learning/machine-learning/final-capstone" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #c2410c; border-radius: 0.75rem; text-decoration: none;">Module 24 (Final ML Capstone &amp; Interview Mastery) &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses &rarr;</a>
              <a href="/" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">PrepSpaces Home</a>
            </nav>
          </main>
        </div>
      </div>`;
  } else if (isAiCourse) {
    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
          <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
            <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
            <a href="/learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Curriculum</a> &rarr; 
            <span style="color: #1c1917; font-weight: 600;">Artificial Intelligence Course</span>
          </nav>
          <header style="margin-bottom: 2rem;">
            <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">University-Informed Masterclass • 24 Modules</span>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">Artificial Intelligence Course — Learn AI Fundamentals</h1>
            <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem;">${meta.description}</p>
          </header>
          <main>
            <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem; color: #18181b;">Course Overview & Educational Objectives</h2>
              <div style="background-color: #fbf9f4; border-left: 4px solid #f97316; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 0.5rem;">
                <p style="font-size: 0.95rem; line-height: 1.6; color: #292524; margin: 0;"><strong>Direct Course Definition:</strong> Comprehensive, self-paced masterclass covering artificial intelligence foundations, linear algebra and calculus for machine learning, supervised and unsupervised learning, deep neural networks, natural language processing, and scalable AI system design.</p>
              </div>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Key AI Curriculum Tracks</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><strong><a href="/learning/ai" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 1: AI Foundations & Python for AI</a></strong> — Python internals, SIMD vectorization with NumPy, Pandas dataframes, and agent architectures.</li>
                <li><strong><a href="/learning/ai/math" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 2: Mathematics for AI & Machine Learning</a></strong> — Linear algebra, vector spaces, gradient descent, probability, and optimization.</li>
                <li><strong><a href="/learning/ai/machine-learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 3: Machine Learning Fundamentals</a></strong> — Regression, classification, clustering, decision trees, cross-validation, and metrics.</li>
                <li><strong><a href="/learning/ai/deep-learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 4: Deep Learning & Neural Networks</a></strong> — PyTorch tensors, autograd backpropagation, multi-layer perceptrons, and activation dynamics.</li>
                <li><strong><a href="/learning/ai/nlp" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 5: Natural Language Processing</a></strong> — Tokenization, spaCy pipelines, TF-IDF, Word2Vec embeddings, and sequence models.</li>
              </ul>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Verified Educational Standards</h3>
              <p style="font-size: 0.95rem; line-height: 1.6; color: #44403c; margin-bottom: 1.5rem;">This course is designed according to university-standard computer science pedagogy (MIT, Stanford, CMU, and Berkeley curricula). All lesson modules, interactive simulators, coding tasks, and assessments are open and accessible for free on PrepSpaces without requiring paid paywalls.</p>
            </article>

            <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="/interview?topic=ai-engineering&role=ai-engineering" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="/learning/ai" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #18181b; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Start module 1 &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            </nav>
          </main>
        </div>
      </div>`;
  } else if (isGenAiCourse) {
    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
          <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
            <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
            <a href="/learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Curriculum</a> &rarr; 
            <span style="color: #1c1917; font-weight: 600;">Generative AI Course</span>
          </nav>
          <header style="margin-bottom: 2rem;">
            <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">Production Generative AI • LLMs & Agents</span>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">Generative AI Course — Learn GenAI & LLMs</h1>
            <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem;">${meta.description}</p>
          </header>
          <main>
            <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
              <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem; color: #18181b;">Mastering Generative AI & Large Language Models</h2>
              <div style="background-color: #fbf9f4; border-left: 4px solid #f97316; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 0.5rem;">
                <p style="font-size: 0.95rem; line-height: 1.6; color: #292524; margin: 0;"><strong>Direct Course Definition:</strong> Advanced engineering masterclass covering modern transformer architectures, large language models (GPT, Llama, Qwen), LoRA and QLoRA fine-tuning, prompt engineering, embeddings and vector databases (pgvector/Pinecone), RAG architectures, autonomous AI agents, and production AI serving.</p>
              </div>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Generative AI Core Modules</h3>
              <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
                <li><strong><a href="/learning/ai/transformers" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 6: Transformer Architecture from Scratch</a></strong> — Multi-head self-attention, positional encodings, and encoder-decoder mechanisms in PyTorch.</li>
                <li><strong><a href="/learning/ai/llms" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 7: Large Language Models (LLMs)</a></strong> — GPT, Llama, Qwen architectures, KV caching, tokenization, and quantization.</li>
                <li><strong><a href="/learning/ai/fine-tuning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 8: LLM Training & Fine-Tuning</a></strong> — Supervised fine-tuning (SFT), LoRA rank decomposition, and QLoRA 4-bit NF4 training.</li>
                <li><strong><a href="/learning/ai/prompt-engineering" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 9: Prompt Engineering & Structured Outputs</a></strong> — Chain-of-Thought, JSON Schema generation, and prompt defense.</li>
                <li><strong><a href="/learning/ai/vector-databases" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 10: Vector Databases & Embeddings</a></strong> — Dense vector retrieval, HNSW indexing, and semantic search.</li>
                <li><strong><a href="/learning/ai/rag-architecture" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 11: Retrieval-Augmented Generation (RAG)</a></strong> — Chunking strategies, hybrid search, reranking, and hallucination reduction.</li>
                <li><strong><a href="/learning/ai/ai-agents" style="color: #ea580c; text-decoration: none; font-weight: 600;">Module 13: AI Agents & Tool Calling</a></strong> — ReAct reasoning loops, function calling APIs, and autonomous task execution.</li>
              </ul>

              <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Interactive Practice & Production Systems</h3>
              <p style="font-size: 0.95rem; line-height: 1.6; color: #44403c; margin-bottom: 1.5rem;">Includes hands-on browser simulators, terminal labs, code builders, and production deployment scenarios with vLLM, Ollama, and Triton inference servers.</p>
            </article>

            <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="/interview?topic=ai-engineering&role=ai-engineering" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="/learning/ai/transformers" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #18181b; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Start Generative AI &rarr;</a>
              <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            </nav>
          </main>
        </div>
      </div>`;
  } else if (isCurriculumHub) {
    const curriculumCardsHtml = manifest.tracks
      .map(
        (t) =>
          `<div style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.5rem;">
                <h2 style="font-size: 1.15rem; font-weight: 700; color: #18181b; margin-bottom: 0.5rem;"><a href="${t.route}" style="color: #ea580c; text-decoration: none;">${escapeHtml(t.title)}</a></h2>
                <p style="font-size: 0.875rem; color: #57534e; line-height: 1.5; margin-bottom: 1rem;">${t.moduleCount} Modules: ${escapeHtml(t.tagline)}</p>
                <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
                  <a href="${t.route}" style="font-size: 0.875rem; font-weight: 700; color: #ea580c; text-decoration: none;">Start module 1 &rarr;</a>
                  <a href="/interview?topic=${encodeURIComponent(t.id)}" style="font-size: 0.875rem; font-weight: 600; color: #44403c; text-decoration: none;">Try Mock Q1</a>
                </div>
              </div>`
      )
      .join("\n              ");

    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
          <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
            <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
            <span style="color: #1c1917; font-weight: 600;">Technical Curriculum</span>
          </nav>
          <header style="margin-bottom: 2rem;">
            <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">Open University-Informed Engineering &bull; ${manifest.counts.trackCount} Tracks &bull; ${manifest.counts.moduleCount} Modules</span>
            <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">Systems Engineering Curriculum &amp; Masterclasses</h1>
            <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem; margin-bottom: 1.25rem;">${escapeHtml(meta.description)}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 0.65rem;">
              <a href="/interview?topic=system-design&role=backend" style="display: inline-flex; align-items: center; padding: 0.75rem 1.4rem; font-size: 0.9rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
              <a href="#tracks-grid" style="display: inline-flex; align-items: center; padding: 0.75rem 1.4rem; font-size: 0.9rem; font-weight: 700; color: #18181b; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            </div>
            <p style="font-size: 0.85rem; color: #57534e; margin: 0;">Free, no card needed &bull; Answer Question 1 before signing in</p>
          </header>
          <main>
            <div id="tracks-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
              ${curriculumCardsHtml}
              <div style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.5rem;">
                <h2 style="font-size: 1.15rem; font-weight: 700; color: #18181b; margin-bottom: 0.5rem;"><a href="/ai-interview" style="color: #ea580c; text-decoration: none;">AI Interview Practice Platform</a></h2>
                <p style="font-size: 0.875rem; color: #57534e; line-height: 1.5; margin-bottom: 1rem;">Voice or zero-permission text 3-question sprints across ${manifest.counts.interviewTrackCount} tracks and ${manifest.counts.interviewModuleCount} modules — try Question 1 free before signing in.</p>
                <a href="/ai-interview" style="font-size: 0.875rem; font-weight: 700; color: #ea580c; text-decoration: none;">Explore AI Interviews &rarr;</a>
              </div>
              <div style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.5rem;">
                <h2 style="font-size: 1.15rem; font-weight: 700; color: #18181b; margin-bottom: 0.5rem;"><a href="/concepts" style="color: #ea580c; text-decoration: none;">Concept Knowledge Library</a></h2>
                <p style="font-size: 0.875rem; color: #57534e; line-height: 1.5; margin-bottom: 1rem;">${manifest.counts.conceptCount} focused engineering concept guides across ${manifest.counts.conceptCategoryCount} technical hubs.</p>
                <a href="/concepts" style="font-size: 0.875rem; font-weight: 700; color: #ea580c; text-decoration: none;">Explore Concepts &rarr;</a>
              </div>
            </div>
            <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="/" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">PrepSpaces Home</a>
              <a href="/guides" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Interview Prep Guides</a>
            </nav>
          </main>
        </div>
      </div>`;
  } else if (route === "/ai-interview") {
    const stepsHtml = AI_INTERVIEW_PAGE.howItWorksSteps
      .map((s) => `<li><strong>Step ${s.step} — ${s.title}:</strong> ${s.detail}</li>`)
      .join("");
    const coursesHtml = AI_INTERVIEW_COURSE_LINKS
      .map((c) => `<li><a href="${c.route}" style="color: #ea580c; font-weight: 600;">${c.title} (${c.modules} Modules)</a> — ${c.summary}</li>`)
      .join("");
    const faqHtml = AI_INTERVIEW_PAGE.faqs
      .map((f) => `<section style="margin-bottom: 1rem;"><h3 style="font-size: 1rem; font-weight: 700; color: #18181b;">${f.question}</h3><p style="font-size: 0.95rem; line-height: 1.6; color: #44403c;">${f.answer}</p></section>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 72rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumb" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
          <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; <span>AI Interview Practice</span>
        </nav>
        <header style="margin-bottom: 2rem;">
          <h1 style="font-size: 2.25rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">AI Interview Practice Across 10 Engineering Tracks</h1>
          <p style="font-size: 1.05rem; line-height: 1.6; color: #44403c; margin-bottom: 1rem;">${AI_INTERVIEW_PAGE.directDefinition}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 0.65rem;">
            <a href="/interview?topic=system-design&role=backend" style="padding: 0.75rem 1.5rem; font-weight: 700; color: white; background: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
            <a href="/learning" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #18181b; background: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
          </div>
          <p style="font-size: 0.85rem; color: #57534e; margin: 0;">Free, no card needed &bull; Answer Question 1 before signing in</p>
        </header>
        <main>
          <section style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <p style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #ea580c; margin: 0 0 0.4rem;">Sample report</p>
            <h2 style="font-size: 1.3rem; font-weight: 800; margin: 0 0 0.5rem;">Preview the Feedback You Get After Answering (Sample score: 8.0 / 10)</h2>
            <p style="font-size: 0.92rem; color: #44403c; margin: 0 0 0.5rem;"><strong>Prompt:</strong> &ldquo;When would you pick cache-aside over write-through, and how do you avoid thundering herds on cache expiration?&rdquo;</p>
            <p style="font-size: 0.9rem; color: #166534; margin: 0 0 0.3rem;"><strong>Strengths identified:</strong> Correctly tied cache-aside to lazy population on read-heavy paths; mentioned TTL jitter and single-flight coalescing.</p>
            <p style="font-size: 0.9rem; color: #92400e; margin: 0;"><strong>What to improve:</strong> State stale-read behavior after writes and write-through latency trade-offs.</p>
          </section>
          <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.75rem; margin-bottom: 1.5rem;">
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">How AI Mock Interviews Work on PrepSpaces</h2>
            <ol style="line-height: 1.75; color: #44403c; padding-left: 1.25rem; margin-bottom: 1.5rem;">${stepsHtml}</ol>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">10 Unlocked Technical Interview Tracks (216 Modules)</h2>
            <ul style="line-height: 1.75; color: #44403c; padding-left: 1.25rem; margin-bottom: 1.5rem;">${coursesHtml}</ul>
            <h2 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.75rem;">Frequently Asked Questions About AI Interviews</h2>
            ${faqHtml}
          </article>
          <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/interview?topic=system-design&role=backend" style="padding: 0.75rem 1.5rem; font-weight: 700; color: white; background: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min)</a>
            <a href="/learning" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #18181b; background: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            <a href="/guides" style="padding: 0.75rem 1.5rem; font-weight: 700; color: #18181b; background: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Interview Prep Guides</a>
          </nav>
        </main>
      </div>
    </div>`;
  } else if (route === "/about") {
    const pillarsHtml = ABOUT_PAGE.pillars
      .map((p) => `<section style="margin-bottom: 1rem;"><h2 style="font-size: 1.25rem; font-weight: 700; color: #18181b;">${p.title}</h2><p style="font-size: 0.95rem; line-height: 1.6; color: #44403c;">${p.detail}</p></section>`)
      .join("");
    const citesHtml = AUTHORITATIVE_CITATIONS
      .map((c) => `<li><a href="${c.url}" rel="noopener noreferrer">${c.title}</a> (${c.publisher}) — ${c.context}</li>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 68rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumb" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
          <a href="/" style="color: #ea580c; font-weight: 600; text-decoration: none;">Home</a> &rarr; <span>About PrepSpaces</span>
        </nav>
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">About PrepSpaces: AI Interview Practice & Systems Engineering Education</h1>
        <p style="font-size: 1.05rem; line-height: 1.6; color: #44403c; margin-bottom: 1.5rem;">${ABOUT_PAGE.missionSummary}</p>
        <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.75rem; margin-bottom: 1.5rem;">
          ${pillarsHtml}
          <h2 style="font-size: 1.25rem; font-weight: 700; margin-top: 1.25rem;">Curriculum Standards & References</h2>
          <ul style="line-height: 1.75; color: #44403c; padding-left: 1.25rem;">${citesHtml}</ul>
        </article>
        <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
          <a href="/ai-interview" style="color: #ea580c; font-weight: 700;">AI Interview Practice</a>
          <a href="/learning" style="color: #ea580c; font-weight: 700;">${manifest.counts.trackCount} Engineering Tracks</a>
          <a href="/guides" style="color: #ea580c; font-weight: 700;">Interview Guides</a>
        </nav>
      </div>
    </div>`;
  } else if (route === "/guides") {
    const guidesListHtml = INTERVIEW_GUIDES
      .map((g) => `<article style="margin-bottom: 1.25rem;"><h2 style="font-size: 1.2rem; font-weight: 700;"><a href="${g.route}" style="color: #ea580c; text-decoration: none;">${g.title}</a></h2><p style="font-size: 0.95rem; color: #44403c;">${g.description}</p></article>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 68rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">AI Interview & Technical Preparation Guides</h1>
        <p style="font-size: 1.05rem; color: #44403c; margin-bottom: 1.5rem;">${meta.description}</p>
        <main style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.75rem;">${guidesListHtml}</main>
      </div>
    </div>`;
  } else if (matchedGuide) {
    const sectionsHtml = matchedGuide.sections
      .map((sec) => `<section style="margin-bottom: 1.25rem;"><h2 style="font-size: 1.25rem; font-weight: 700; color: #18181b;">${sec.heading}</h2>${sec.paragraphs.map((p) => `<p style="font-size: 0.95rem; line-height: 1.65; color: #44403c;">${p}</p>`).join("")}</section>`)
      .join("");
    const takeawaysHtml = matchedGuide.keyTakeaways.map((t) => `<li>${t}</li>`).join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 64rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumb" style="margin-bottom: 1.25rem; font-size: 0.875rem; color: #78716c;">
          <a href="/" style="color: #ea580c; font-weight: 600;">Home</a> &rarr; <a href="/guides" style="color: #ea580c; font-weight: 600;">Guides</a> &rarr; <span>${matchedGuide.title}</span>
        </nav>
        <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 2rem;">
          <h1 style="font-size: 2rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">${matchedGuide.title}</h1>
          <p style="font-size: 1rem; color: #44403c; margin-bottom: 1.25rem;">${matchedGuide.directAnswer}</p>
          <h2 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.5rem;">Key Takeaways</h2>
          <ul style="line-height: 1.7; color: #44403c; padding-left: 1.25rem; margin-bottom: 1rem;">${takeawaysHtml}</ul>
          <p style="margin-bottom: 1.5rem;"><a href="/interview?topic=${escapeHtml(matchedGuide.slug)}" style="display: inline-flex; padding: 0.65rem 1.2rem; border-radius: 0.75rem; background: #f97316; color: #ffffff; font-weight: 700; text-decoration: none;">Practice Free (2 min) &rarr;</a></p>
          ${sectionsHtml}
          <nav style="margin-top: 1.5rem; display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/ai-interview" style="color: #ea580c; font-weight: 700;">Explore AI Interview Practice</a>
            <a href="/guides" style="color: #ea580c; font-weight: 700;">All Interview Guides</a>
          </nav>
        </article>
      </div>
    </div>`;
  } else if (route === "/concepts") {
    const catCardsHtml = CONCEPT_CATEGORIES.map(
      (cat) =>
        `<article style="background: white; border: 1px solid #e7e3da; border-radius: 1rem; padding: 1.25rem;"><h2 style="font-size: 1.15rem; font-weight: 700;"><a href="${cat.route}" style="color: #ea580c;">${escapeHtml(cat.title)}</a></h2><p style="font-size: 0.9rem; color: #44403c;">${escapeHtml(cat.overview)}</p></article>`
    ).join("");
    const allConceptLinksHtml = ALL_CONCEPTS.map(
      (c) => `<li><a href="${c.route}" style="color: #ea580c; font-weight: 600;">${escapeHtml(c.title)}</a> (${escapeHtml(c.subcategory)})</li>`
    ).join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 72rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumb" style="margin-bottom: 1.25rem; font-size: 0.875rem;"><a href="/">Home</a> &rarr; <span>Concept Knowledge Library</span></nav>
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">PrepSpaces Concept Knowledge Library</h1>
        <p style="font-size: 1.05rem; color: #44403c; margin-bottom: 1.5rem;">${escapeHtml(meta.description)}</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 2rem;">${catCardsHtml}</div>
        <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.75rem;">
          <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.75rem;">All ${ALL_CONCEPTS.length} Technical Concepts</h2>
          <ul style="line-height: 1.8; color: #44403c; padding-left: 1.25rem;">${allConceptLinksHtml}</ul>
        </article>
      </div>
    </div>`;
  } else if (matchedConceptCategory) {
    const catConcepts = getConceptsByCategory(matchedConceptCategory.id);
    const itemsHtml = catConcepts
      .map(
        (c) => `<article style="margin-bottom: 1.25rem;"><h2 style="font-size: 1.2rem; font-weight: 700;"><a href="${c.route}" style="color: #ea580c;">${escapeHtml(c.title)}</a></h2><p style="font-size: 0.95rem; color: #44403c;">${escapeHtml(c.description)}</p></article>`
      )
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 68rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumb" style="margin-bottom: 1.25rem; font-size: 0.875rem;"><a href="/">Home</a> &rarr; <a href="/concepts">Concepts</a> &rarr; <span>${escapeHtml(matchedConceptCategory.shortTitle)}</span></nav>
        <h1 style="font-size: 2.25rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">${escapeHtml(matchedConceptCategory.title)}</h1>
        <p style="font-size: 1.05rem; color: #44403c; margin-bottom: 1.5rem;">${escapeHtml(matchedConceptCategory.description)}</p>
        <main style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 1.75rem;">${itemsHtml}</main>
        <nav style="margin-top: 1.5rem; display: flex; gap: 1rem;"><a href="${matchedConceptCategory.companionCourse.route}">${escapeHtml(matchedConceptCategory.companionCourse.title)}</a> <a href="/ai-interview">AI Interview Practice</a></nav>
      </div>
    </div>`;
  } else if (matchedConcept) {
    const catObj = getConceptCategory(matchedConcept.category);
    const sectionsHtml = matchedConcept.sections
      .map(
        (sec) =>
          `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.25rem; font-weight: 700; color: #18181b;">${escapeHtml(sec.heading)}</h2>${sec.paragraphs
            .map((p) => `<p style="font-size: 0.95rem; line-height: 1.65; color: #44403c;">${escapeHtml(p)}</p>`)
            .join("")}${
            sec.bullets?.length
              ? `<ul style="line-height: 1.7; color: #44403c; padding-left: 1.25rem;">${sec.bullets
                  .map((b) => `<li>${escapeHtml(b)}</li>`)
                  .join("")}</ul>`
              : ""
          }</section>`
      )
      .join("");
    const codeHtml = matchedConcept.codeExample
      ? `<section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.2rem; font-weight: 700;">${escapeHtml(matchedConcept.codeExample.title)}</h2><pre style="background: #18181b; color: #f5f5f4; padding: 1rem; border-radius: 0.75rem; overflow-x: auto;"><code>${escapeHtml(matchedConcept.codeExample.code)}</code></pre><p style="font-size: 0.92rem; color: #44403c;">${escapeHtml(matchedConcept.codeExample.explanation)}</p></section>`
      : "";
    const mistakesHtml = matchedConcept.commonMistakes
      .map((m) => `<li><strong>Mistake:</strong> ${escapeHtml(m.mistake)} <strong>Fix:</strong> ${escapeHtml(m.correction)}</li>`)
      .join("");
    const qaHtml = matchedConcept.interviewQuestions
      .map((q) => `<section style="margin-bottom: 1rem;"><h3 style="font-size: 1rem; font-weight: 700;">${escapeHtml(q.question)}</h3><p style="font-size: 0.95rem; color: #44403c; margin-bottom: 0.35rem;">${escapeHtml(q.answer)}</p><a href="${escapeHtml(matchedConcept.practiceAction.to)}" style="font-size: 0.85rem; font-weight: 700; color: #ea580c; text-decoration: none;">Practice this question out loud with AI &rarr;</a></section>`)
      .join("");
    const relatedConceptsHtml = resolveRelatedConcepts(matchedConcept)
      .map((rc) => `<li><a href="${rc.route}" style="color: #ea580c; font-weight: 600;">${escapeHtml(rc.title)}</a></li>`)
      .join("");
    const relatedModulesHtml = matchedConcept.relatedModules
      .map((rm) => `<li><a href="${rm.route}" style="color: #ea580c;">${escapeHtml(rm.title)}</a></li>`)
      .join("");
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 68rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumb" style="margin-bottom: 1.25rem; font-size: 0.875rem;">
          <a href="/" style="color: #ea580c;">Home</a> &rarr; <a href="/concepts" style="color: #ea580c;">Concepts</a> &rarr; <a href="${catObj.route}" style="color: #ea580c;">${escapeHtml(catObj.shortTitle)}</a> &rarr; <span>${escapeHtml(matchedConcept.title)}</span>
        </nav>
        <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.25rem; padding: 2rem;">
          <p style="font-size: 0.8rem; color: #78716c;">Category: ${escapeHtml(catObj.title)} • Subcategory: ${escapeHtml(matchedConcept.subcategory)} • Published: ${matchedConcept.publishedAt} • Updated: ${matchedConcept.updatedAt}</p>
          <h1 style="font-size: 2rem; font-weight: 800; color: #18181b; margin-bottom: 0.75rem;">${escapeHtml(matchedConcept.title)}</h1>
          <p style="font-size: 1rem; color: #44403c; margin-bottom: 1rem;">${escapeHtml(matchedConcept.directAnswer)}</p>
          <p style="margin-bottom: 1.25rem;"><a href="${escapeHtml(matchedConcept.practiceAction.to)}" style="display: inline-flex; padding: 0.65rem 1.2rem; border-radius: 0.75rem; background: #f97316; color: #ffffff; font-weight: 700; text-decoration: none;">Practice Free (2 min) &rarr;</a></p>
          ${sectionsHtml}
          ${codeHtml}
          <section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.25rem; font-weight: 700;">Common Mistakes</h2><ul style="line-height: 1.7; color: #44403c; padding-left: 1.25rem;">${mistakesHtml}</ul></section>
          <section style="margin-bottom: 1.5rem;"><h2 style="font-size: 1.25rem; font-weight: 700;">Interview Questions</h2>${qaHtml}</section>
          <section><h2 style="font-size: 1.2rem; font-weight: 700;">Connected Course, Modules &amp; Concepts</h2>
            <p><a href="${matchedConcept.relatedCourse.route}" style="color: #ea580c; font-weight: 700;">Course: ${escapeHtml(matchedConcept.relatedCourse.title)}</a> | <a href="${matchedConcept.practiceAction.to}" style="color: #ea580c; font-weight: 700;">${escapeHtml(matchedConcept.practiceAction.label)}</a></p>
            <ul>${relatedModulesHtml}</ul>
            <h3 style="font-size: 1rem; font-weight: 700;">Related Technical Concepts</h3>
            <ul>${relatedConceptsHtml}</ul>
          </section>
        </article>
      </div>
    </div>`;
  } else if (isInterview) {
    semanticContent = `<div id="root">
        <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 48rem; margin: 4rem auto; padding: 2rem 1.5rem; text-align: center; color: #1c1917;">
          <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 1rem;">AI Technical Interview Studio</h1>
          <p style="font-size: 1rem; color: #57534e; margin-bottom: 2rem;">Try Question 1 free without logging in (voice mode or zero-permission text-only mode) across 10 engineering tracks and 216 modules. Sign in free with Google after Question 1 to save your full report.</p>
          <a href="/ai-interview" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Explore AI Interview Practice &rarr;</a>
        </div>
      </div>`;
  } else {
    semanticContent = `<div id="root">
      <div style="font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; max-width: 80rem; margin: 0 auto; padding: 2rem 1.5rem; color: #1c1917; background-color: #f6f4ee;">
        <nav aria-label="Breadcrumbs" style="margin-bottom: 1.5rem; font-size: 0.875rem; color: #78716c;">
          <a href="/" style="color: #ea580c; text-decoration: none; font-weight: 600;">Home</a> &rarr; 
          <a href="/learning" style="color: #ea580c; text-decoration: none; font-weight: 600;">Curriculum</a> &rarr; 
          <span style="color: #ea580c; font-weight: 600;">${trackName}</span> &rarr;
          <span style="color: #1c1917; font-weight: 600;">${cleanTitle}</span>
        </nav>

        <header style="margin-bottom: 2rem;">
          <span style="display: inline-block; padding: 0.35rem 0.85rem; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #c2410c; background-color: #ffedd5; border: 1px solid #fed7aa; border-radius: 9999px; margin-bottom: 1rem;">${trackName} • Interactive Module</span>
          <h1 style="font-size: 2.25rem; font-weight: 800; line-height: 1.25; margin-bottom: 1rem; color: #18181b;">${cleanTitle}</h1>
          <p style="font-size: 1.125rem; line-height: 1.6; color: #44403c; max-width: 56rem; margin-bottom: 1rem;">${meta.description}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 0.5rem;">
            <a href="/interview?topic=${encodeURIComponent(pathParts[1] || "system-design")}" style="display: inline-flex; align-items: center; padding: 0.7rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Start a free mock interview (2 min) &rarr;</a>
            <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.7rem 1.35rem; font-size: 0.875rem; font-weight: 700; color: #18181b; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
          </div>
          <p style="font-size: 0.8rem; color: #57534e; margin: 0;">Free, no card needed &bull; Voice or text Q1 preview</p>
        </header>

        <main>
          <!-- Answer Engine Optimization (AEO) Direct Concept Block -->
          <article style="background: white; border: 1px solid #e7e3da; border-radius: 1.5rem; padding: 2rem; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
            <h2 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.75rem; color: #18181b;">Concept Overview & Direct Technical Answer</h2>
            <div style="background-color: #fbf9f4; border-left: 4px solid #f97316; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 0.5rem;">
              <p style="font-size: 0.95rem; line-height: 1.6; color: #292524; margin: 0;"><strong>Direct Definition:</strong> ${meta.description}</p>
            </div>

            <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Core Engineering Competencies</h3>
            <ul style="line-height: 1.8; color: #44403c; padding-left: 1.5rem; margin-bottom: 1.5rem;">
              <li><strong>Theoretical Foundations:</strong> University-informed computer science and systems principles.</li>
              <li><strong>Architectural Trade-Offs:</strong> High availability, latency vs throughput, consistency, and failure modes.</li>
              <li><strong>Hands-On Verification:</strong> Interactive inspection labs, terminal simulation, and state diagnostics.</li>
              <li><strong>Production Design Patterns:</strong> Industry standards based on large-scale infrastructure deployments.</li>
            </ul>

            <div style="background-color: #18181b; color: #ffffff; border-radius: 1rem; padding: 1.25rem; margin-bottom: 1.5rem;">
              <h3 style="font-size: 1.05rem; font-weight: 800; color: #ffffff; margin: 0 0 0.4rem;">Take a mock interview on this module</h3>
              <p style="font-size: 0.875rem; color: #d6d3d1; margin: 0 0 0.85rem;">Apply what you studied aloud or by text — Question 1 is free without signing in.</p>
              <a href="/interview?topic=${encodeURIComponent(pathParts[1] || "system-design")}" style="display: inline-flex; align-items: center; padding: 0.65rem 1.2rem; font-size: 0.85rem; font-weight: 700; color: #ffffff; background-color: #f97316; border-radius: 0.65rem; text-decoration: none;">Practice this question out loud with AI &rarr;</a>
            </div>

            <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 0.5rem; color: #18181b;">Source & Citation Reference</h3>
            <p style="font-size: 0.875rem; color: #78716c; line-height: 1.5;">
              Published by <strong>PrepSpaces</strong> (Technical Learning Platform). Canonical URL: <a href="${meta.canonical}" style="color: #ea580c; text-decoration: underline;">${meta.canonical}</a>. Free, open curriculum for software engineers, systems practitioners, and interview candidates.
            </p>
          </article>

          <nav style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="/learning" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: white; background-color: #f97316; border-radius: 0.75rem; text-decoration: none;">Browse free courses</a>
            <a href="/" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #44403c; background-color: white; border: 1px solid #e7e3da; border-radius: 0.75rem; text-decoration: none;">PrepSpaces Home</a>
            <a href="https://www.instagram.com/prepspaces/" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; padding: 0.75rem 1.5rem; font-size: 0.875rem; font-weight: 700; color: #c2410c; background-color: #fff7ed; border: 1px solid #fed7aa; border-radius: 0.75rem; text-decoration: none;">Follow @prepspaces on Instagram</a>
          </nav>
        </main>
      </div>
    </div>`;
  }

  html = html.replace(/<div id="root"><\/div>/, semanticContent);

  fs.writeFileSync(targetFile, html, "utf8");
  generatedCount++;
}

// Clean up any subfolder index.html files again after writing flat files (excluding root dist/index.html)
removeSubfolderIndexHtml(distDir);

// 9. Ensure non-generated static assets in public/ exist cleanly in dist/ and sync generated _redirects
const publicDir = path.resolve(projectRoot, "public");
["robots.txt", "BingSiteAuth.xml", "_headers", "404.html"].forEach((file) => {
  const src = path.resolve(publicDir, file);
  const dest = path.resolve(distDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
});

// Remove any stale hand-edited sitemap / llms copies from public/ if present (build generates dist/ copies cleanly)
for (const stalePublicFile of ["sitemap.xml", "llms.txt", "llms-full.txt"]) {
  const p = path.resolve(publicDir, stalePublicFile);
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
    console.log(`Removed stale hand-edited public/${stalePublicFile}`);
  }
}

// Write build-generated Cloudflare _redirects into both public/ and dist/
fs.writeFileSync(path.resolve(publicDir, "_redirects"), manifest.redirectsContent, "utf8");
fs.writeFileSync(path.resolve(distDir, "_redirects"), manifest.redirectsContent, "utf8");
console.log(
  `Generated Cloudflare _redirects (${manifest.redirectStats.staticRuleCount} static, ${manifest.redirectStats.dynamicRuleCount} dynamic).`
);

// Generate manifest-driven llms.txt & llms-full.txt directly in dist/
const { llmsTxt, llmsFullTxt } = generateLlmsFiles(manifest);
fs.writeFileSync(path.resolve(distDir, "llms.txt"), llmsTxt, "utf8");
fs.writeFileSync(path.resolve(distDir, "llms-full.txt"), llmsFullTxt, "utf8");
console.log("Generated canonical llms.txt and llms-full.txt in dist/.");

// 10. Auto-generate canonical, indexable XML sitemap ONLY in dist/ with real git lastmod dates
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${manifest.sitemapEntries
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  )
  .join("\n")}\n</urlset>\n`;

fs.writeFileSync(path.resolve(distDir, "sitemap.xml"), sitemapXml, "utf8");
console.log(`Generated canonical sitemap.xml (${manifest.sitemapEntries.length} indexable URLs) in dist/ only.`);

console.log(`Successfully prerendered ${generatedCount} static pages with unique metadata, AEO blocks, and semantic HTML into dist/.`);
