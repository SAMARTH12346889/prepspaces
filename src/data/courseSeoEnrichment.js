/**
 * Authoritative SEO, AEO, and GEO enrichment data for the 9 core PrepSpaces courses
 * (plus shared references for existing tracks). Every external reference points to
 * real primary documentation or standards bodies — never fabricated benchmarks or reviews.
 */

export const COURSE_SEO_ENRICHMENT = {
  "operating-systems": {
    directDefinition:
      "An operating system (OS) is the system software layer between hardware and user applications that manages CPU scheduling, virtual memory, concurrency, storage filesystems, device I/O, and security isolation through system calls.",
    timeRequired: "PT20H",
    teaches: [
      "Process lifecycle and context switching",
      "CPU scheduling algorithms and starvation prevention",
      "Virtual memory, paging, TLB, and page replacement",
      "Mutexes, semaphores, deadlocks, and synchronization",
      "POSIX system calls, IPC, filesystems, and crash consistency",
    ],
    keyTakeaways: [
      "Processes own isolated virtual address spaces; threads inside one process share heap and code while keeping separate stacks and registers.",
      "Virtual memory uses page tables and the TLB to translate virtual addresses to physical frames while isolating processes from one another.",
      "Coffman's four necessary deadlock conditions are mutual exclusion, hold and wait, no preemption, and circular wait.",
      "Crash consistency relies on journaling, write-ahead logging, or copy-on-write techniques to keep on-disk metadata valid across power loss.",
    ],
    interviewRoute: "/ai-interview/operating-systems",
    interviewLabel: "Operating Systems AI Mock Interview",
    primaryReferences: [
      {
        title: "The Linux Kernel Documentation",
        publisher: "kernel.org",
        url: "https://docs.kernel.org/",
      },
      {
        title: "Linux Programmer's Manual (man7.org)",
        publisher: "man7.org",
        url: "https://man7.org/linux/man-pages/",
      },
      {
        title: "POSIX.1-2024 System Interfaces",
        publisher: "The Open Group",
        url: "https://pubs.opengroup.org/onlinepubs/9799919799/",
      },
      {
        title: "MIT 6.1810 / xv6 Operating System Engineering",
        publisher: "MIT OpenCourseWare",
        url: "https://pdos.csail.mit.edu/6.828/2023/xv6.html",
      },
    ],
    faqs: [
      {
        question: "What is the difference between a process and a thread?",
        answer:
          "A process is an independent execution unit with its own virtual address space, file descriptors, and PCB/task_struct. Threads share the parent process's code, heap, and open files, making thread creation and context switching lighter than process switching, though shared memory requires synchronization primitives such as mutexes.",
      },
      {
        question: "What are the four necessary conditions for deadlock?",
        answer:
          "A deadlock can occur only when mutual exclusion, hold and wait, no preemption, and circular wait all hold simultaneously. Breaking any single condition—such as enforcing a global lock ordering to eliminate circular wait—prevents deadlock.",
      },
      {
        question: "Why does thrashing happen in virtual memory?",
        answer:
          "Thrashing occurs when the combined working sets of active processes exceed available physical RAM, causing the OS to spend more time handling page faults and swapping pages to disk than executing useful CPU instructions.",
      },
    ],
  },

  "computer-networks": {
    directDefinition:
      "Computer networking is the discipline of connecting hosts and services across physical links and routed packet-switched networks using layered protocols such as Ethernet, IP, TCP, UDP, QUIC, DNS, HTTP, and TLS.",
    timeRequired: "PT20H",
    teaches: [
      "OSI and TCP/IP layered encapsulation",
      "IPv4/IPv6 addressing, CIDR subnetting, ARP, DHCP, and NAT",
      "TCP reliability, flow control, congestion control, and QUIC",
      "OSPF and BGP routing internals",
      "DNS, HTTP/1.1–HTTP/3, TLS 1.3, and packet troubleshooting",
    ],
    keyTakeaways: [
      "TCP guarantees ordered, reliable byte streams with flow and congestion control; UDP sends lightweight connectionless datagrams suited for DNS, real-time media, and QUIC.",
      "CIDR replaces legacy IP classes with variable-length prefixes so routers can aggregate routes efficiently using longest-prefix match.",
      "HTTP/3 runs over QUIC (UDP) to eliminate TCP head-of-line blocking across multiplexed streams and combine transport and TLS 1.3 handshakes.",
      "Isolating packet loss, jitter, DNS failure, and MTU black holes starts with systematic layer-by-layer checks (ip/arp, ping, traceroute, dig, curl, tcpdump).",
    ],
    interviewRoute: "/ai-interview/computer-networks",
    interviewLabel: "Computer Networks AI Mock Interview",
    primaryReferences: [
      {
        title: "RFC 9293 — Transmission Control Protocol (TCP)",
        publisher: "IETF RFC Editor",
        url: "https://www.rfc-editor.org/rfc/rfc9293",
      },
      {
        title: "RFC 9000 — QUIC Transport Protocol",
        publisher: "IETF RFC Editor",
        url: "https://www.rfc-editor.org/rfc/rfc9000",
      },
      {
        title: "RFC 9114 — HTTP/3",
        publisher: "IETF RFC Editor",
        url: "https://www.rfc-editor.org/rfc/rfc9114",
      },
      {
        title: "RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3",
        publisher: "IETF RFC Editor",
        url: "https://www.rfc-editor.org/rfc/rfc8446",
      },
    ],
    faqs: [
      {
        question: "When should you choose TCP vs UDP?",
        answer:
          "Use TCP when reliable, ordered, lossless byte delivery is mandatory (web pages, REST APIs, database connections, file transfers). Use UDP when low latency matters more than retransmitting stale packets (voice/video streaming, gaming) or when building a custom transport like QUIC.",
      },
      {
        question: "How does HTTP/3 improve on HTTP/2?",
        answer:
          "HTTP/2 multiplexes streams over a single TCP connection, so one dropped packet stalls every stream (head-of-line blocking). HTTP/3 runs over QUIC on top of UDP, giving each stream independent loss recovery, faster 1-RTT/0-RTT TLS 1.3 handshakes, and connection migration across IP changes.",
      },
      {
        question: "What happens when you type a URL into a browser?",
        answer:
          "The browser parses the URL, resolves the domain via DNS cache/recursive resolver, opens a TCP or QUIC connection, negotiates TLS 1.3, sends an HTTP request, receives the response, and parses HTML/CSS/JS to render the page.",
      },
    ],
  },

  "system-design": {
    directDefinition:
      "System design is the architecture of reliable, scalable, and maintainable distributed software systems by balancing capacity constraints, data consistency, latency, fault tolerance, operational complexity, and cost.",
    timeRequired: "PT22H",
    teaches: [
      "Back-of-the-envelope capacity estimation",
      "Load balancing, reverse proxies, API gateways, and rate limiting",
      "Replication, sharding, consistent hashing, and caching",
      "CAP, PACELC, consensus, distributed transactions, and Sagas",
      "Message queues, event-driven systems, observability, and case studies",
    ],
    keyTakeaways: [
      "Every distributed design trades latency, consistency, availability, and operational cost—state assumptions and bottlenecks before picking components.",
      "Consistent hashing with virtual nodes minimizes key remapping when cache or shard nodes join or leave a cluster.",
      "CAP applies during a network partition (CP vs AP), while PACELC extends the trade-off to normal operation (latency vs consistency).",
      "Idempotency keys, exponential backoff with jitter, circuit breakers, and backpressure prevent cascading retries during partial outages.",
    ],
    interviewRoute: "/ai-interview/system-design",
    interviewLabel: "System Design AI Mock Interview",
    primaryReferences: [
      {
        title: "Site Reliability Engineering (SRE) Books",
        publisher: "Google SRE",
        url: "https://sre.google/books/",
      },
      {
        title: "The Amazon Builders' Library",
        publisher: "AWS",
        url: "https://aws.amazon.com/builders-library/",
      },
      {
        title: "In Search of an Understandable Consensus Algorithm (Raft)",
        publisher: "Stanford / Ongaro & Ousterhout",
        url: "https://raft.github.io/raft.pdf",
      },
      {
        title: "AWS Architecture Center — Well-Architected Framework",
        publisher: "AWS Documentation",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
      },
    ],
    faqs: [
      {
        question: "What is the difference between CAP and PACELC?",
        answer:
          "CAP states that during a network partition (P), a distributed data store must choose between linearizable consistency (C) and availability (A). PACELC adds that even without a partition (E for 'else'), the system trades off latency (L) against consistency (C).",
      },
      {
        question: "How does consistent hashing prevent cache storms?",
        answer:
          "With modulo hashing, adding or removing one cache node remaps nearly every key. Consistent hashing places nodes and keys on a ring so only about 1/N keys move when a node changes, dramatically reducing origin database load.",
      },
      {
        question: "Why use the Saga pattern instead of Two-Phase Commit (2PC)?",
        answer:
          "2PC holds locks across services during coordination and blocks if the coordinator fails. Sagas execute local transactions sequentially using events or an orchestrator with compensating actions for rollback, keeping microservices loosely coupled.",
      },
    ],
  },

  "backend-engineering": {
    directDefinition:
      "Backend engineering is the design and operation of server-side APIs, business logic, data persistence, authentication, authorization, caching, asynchronous processing, testing, and production observability.",
    timeRequired: "PT16H",
    teaches: [
      "HTTP semantics, REST API design, GraphQL, gRPC, and versioning",
      "Relational modeling, ACID transactions, isolation levels, and indexing",
      "OAuth 2.0, OIDC, JWTs, sessions, CORS, and OWASP API security",
      "Connection pooling, N+1 query elimination, Redis caching, and queues",
      "Reliability, idempotency, automated testing, and OpenTelemetry tracing",
    ],
    keyTakeaways: [
      "Safe HTTP methods (GET, HEAD) avoid side effects; idempotent methods (GET, PUT, DELETE) produce the same state on repeated retries.",
      "Eliminate N+1 queries with eager joins, batched IN lookups, or DataLoader-style grouping, and inspect query plans with EXPLAIN ANALYZE.",
      "Verify authorization (object-level and function-level ownership) on every request rather than trusting client-supplied IDs or JWT claims alone.",
      "Use structured JSON logs, RED metrics (Rate, Errors, Duration), and distributed traces to pinpoint latency bottlenecks across services.",
    ],
    interviewRoute: "/ai-interview/backend-developer",
    interviewLabel: "Backend Developer AI Mock Interview",
    primaryReferences: [
      {
        title: "RFC 9110 — HTTP Semantics",
        publisher: "IETF RFC Editor",
        url: "https://www.rfc-editor.org/rfc/rfc9110",
      },
      {
        title: "PostgreSQL Documentation",
        publisher: "PostgreSQL Global Development Group",
        url: "https://www.postgresql.org/docs/current/",
      },
      {
        title: "Spring Boot Reference Documentation",
        publisher: "Spring",
        url: "https://docs.spring.io/spring-boot/index.html",
      },
      {
        title: "Redis Documentation",
        publisher: "Redis",
        url: "https://redis.io/docs/latest/",
      },
      {
        title: "OpenTelemetry Documentation",
        publisher: "CNCF / OpenTelemetry",
        url: "https://opentelemetry.io/docs/",
      },
      {
        title: "OWASP API Security Top 10",
        publisher: "OWASP Foundation",
        url: "https://owasp.org/API-Security/",
      },
    ],
    faqs: [
      {
        question: "What is the difference between authentication and authorization?",
        answer:
          "Authentication (AuthN) verifies who the caller is—using credentials, sessions, OIDC, or signed tokens. Authorization (AuthZ) determines what an authenticated caller is permitted to do on a specific resource (RBAC, ABAC, or ownership checks).",
      },
      {
        question: "When should you use optimistic vs pessimistic locking in SQL?",
        answer:
          "Use optimistic locking (a version column checked on UPDATE) when write contention is low and you want to avoid holding database row locks. Use pessimistic locking (SELECT ... FOR UPDATE) when conflicts are frequent and retrying whole transactions is expensive.",
      },
      {
        question: "How do idempotency keys make payment or write APIs safe?",
        answer:
          "The client sends a unique Idempotency-Key header with a POST request. The server stores the key and outcome atomically in the database or Redis so duplicate retries return the original response instead of charging or creating records twice.",
      },
    ],
  },

  "frontend-engineering": {
    directDefinition:
      "Frontend engineering is the craft of building accessible, responsive, secure, and fast user interfaces in the browser using semantic HTML, modern CSS, JavaScript/TypeScript, component frameworks, and Web Vitals optimization.",
    timeRequired: "PT18H",
    teaches: [
      "Browser rendering pipeline, semantic HTML, and WCAG accessibility",
      "CSS box model, cascade, specificity, Flexbox, and Grid layouts",
      "JavaScript event loop, closures, promises, async/await, and prototypes",
      "React hooks, state architecture, CSR/SSR/SSG/ISR, and Server Components",
      "Core Web Vitals (LCP, INP, CLS), code splitting, testing, and XSS defense",
    ],
    keyTakeaways: [
      "Prefer semantic HTML landmarks and native controls (<button>, <nav>, <main>, <label>) before adding ARIA attributes.",
      "The JavaScript event loop drains the microtask queue (Promise callbacks) completely after each task before running the next macrotask or paint frame.",
      "Avoid layout thrashing by animating transform and opacity properties and reserving intrinsic width/height on images to keep CLS at or below 0.1.",
      "Sanitize untrusted HTML, enforce Content Security Policy (CSP), and treat client-side validation strictly as UX—never as a security boundary.",
    ],
    interviewRoute: "/ai-interview/frontend/react",
    interviewLabel: "React & Frontend AI Mock Interview",
    primaryReferences: [
      {
        title: "MDN Web Docs — HTML, CSS, JavaScript & Web APIs",
        publisher: "Mozilla",
        url: "https://developer.mozilla.org/en-US/docs/Web",
      },
      {
        title: "web.dev — Core Web Vitals",
        publisher: "Google Chrome",
        url: "https://web.dev/articles/vitals",
      },
      {
        title: "React Official Documentation",
        publisher: "Meta / React Team",
        url: "https://react.dev/",
      },
      {
        title: "Web Content Accessibility Guidelines (WCAG) 2.2",
        publisher: "W3C",
        url: "https://www.w3.org/TR/WCAG22/",
      },
      {
        title: "ECMAScript Language Specification",
        publisher: "Ecma International / TC39",
        url: "https://tc39.es/ecma262/",
      },
    ],
    faqs: [
      {
        question: "What is the difference between CSR, SSR, SSG, and ISR?",
        answer:
          "CSR renders HTML inside the browser using JavaScript; SSR renders HTML per request on the server; SSG pre-builds static HTML at compile time; and ISR regenerates stale static pages in the background after a configured revalidation interval.",
      },
      {
        question: "How do microtasks and macrotasks execute in the JavaScript event loop?",
        answer:
          "After the synchronous call stack clears, the browser drains all queued microtasks (such as Promise.then and queueMicrotask) before rendering updates and picking the next macrotask (such as setTimeout or DOM events).",
      },
      {
        question: "What are the Core Web Vitals thresholds?",
        answer:
          "Google measures three Core Web Vitals at the 75th percentile of real-user visits: LCP (Largest Contentful Paint) <= 2.5s, INP (Interaction to Next Paint) <= 200ms, and CLS (Cumulative Layout Shift) <= 0.1.",
      },
    ],
  },

  cloud: {
    directDefinition:
      "Cloud computing delivers on-demand compute, storage, networking, databases, and managed platform services over the internet across IaaS, PaaS, and SaaS models with elastic scaling and usage-based billing.",
    timeRequired: "PT16H",
    teaches: [
      "IaaS, PaaS, SaaS, regions, availability zones, and shared responsibility",
      "VPC networking, CIDR subnets, route tables, NAT, and security groups",
      "Virtual machines, containers, serverless computing, and autoscaling",
      "Object, block, and file storage tiers plus managed cloud databases",
      "Cloud IAM, Infrastructure as Code, DR (RTO/RPO), multi-cloud, and FinOps",
    ],
    keyTakeaways: [
      "Under the Shared Responsibility Model, the cloud provider secures the physical infrastructure ('of' the cloud) while you secure IAM, data, OS patches (on IaaS), and app code ('in' the cloud).",
      "Availability Zones isolate power, cooling, and physical failures within a region; multi-region designs protect against regional outages at higher cost and latency.",
      "Object storage (S3/Blob/GCS) excels for durable immutable blobs; block storage (EBS) serves VM disks and databases; file storage (EFS/Azure Files) serves shared POSIX mounts.",
      "Right-sizing workloads, autoscaling, lifecycle tiering, and committed savings plans drive sustainable cloud unit economics (FinOps).",
    ],
    interviewRoute: "/ai-interview/cloud",
    interviewLabel: "Cloud Computing AI Mock Interview",
    primaryReferences: [
      {
        title: "AWS Documentation",
        publisher: "Amazon Web Services",
        url: "https://docs.aws.amazon.com/",
      },
      {
        title: "Microsoft Azure Documentation",
        publisher: "Microsoft Learn",
        url: "https://learn.microsoft.com/en-us/azure/",
      },
      {
        title: "Google Cloud Architecture Center",
        publisher: "Google Cloud",
        url: "https://cloud.google.com/architecture",
      },
      {
        title: "NIST Definition of Cloud Computing (SP 800-145)",
        publisher: "NIST",
        url: "https://csrc.nist.gov/pubs/sp/800/145/final",
      },
    ],
    faqs: [
      {
        question: "What is the difference between RTO and RPO?",
        answer:
          "RPO (Recovery Point Objective) is the maximum acceptable data loss measured in time (e.g., 5 minutes of transactions). RTO (Recovery Time Objective) is the maximum acceptable downtime to restore the service after an incident.",
      },
      {
        question: "When should you choose object, block, or file storage?",
        answer:
          "Choose object storage for static assets, backups, logs, and data lakes accessed via HTTP APIs; block storage for low-latency OS boot volumes and relational databases; and file storage when multiple compute instances must mount the same shared filesystem.",
      },
      {
        question: "How do IaaS, PaaS, and SaaS differ?",
        answer:
          "IaaS gives you virtualized infrastructure (VMs, disks, networks) where you manage OS and runtime. PaaS abstracts OS patching and scaling so you deploy code or containers. SaaS delivers a fully managed application directly to end users.",
      },
    ],
  },

  devops: {
    directDefinition:
      "DevOps and Site Reliability Engineering (SRE) unite software delivery and production operations through version-controlled infrastructure, automated CI/CD pipelines, container orchestration, observability, error budgets, and reliable incident response.",
    timeRequired: "PT14H",
    teaches: [
      "Linux administration, permissions, systemd, networking, and diagnostics",
      "Git internals, DAG commits, branching, merge vs rebase, and reset vs revert",
      "Docker multi-stage images, namespaces, cgroups v2, and supply-chain security",
      "Kubernetes control plane, Pods, Deployments, Services, Ingress, and Helm",
      "Terraform IaC, CI/CD, GitOps, blue/green & canary rollouts, SLIs/SLOs, and SRE",
    ],
    comparisonTable: {
      heading: "Deployment Strategy Comparison: Rolling vs Blue-Green vs Canary",
      headers: ["Strategy", "Traffic Shift", "Rollback Speed", "Extra Infra Cost", "Best Fit"],
      rows: [
        ["Rolling", "Gradual pod/instance replacement", "Medium (redeploy previous tag)", "Minimal", "Stateless services with backward-compatible changes"],
        ["Blue-Green", "Instant switch from old to new stack", "Very fast (flip router back)", "High (2x capacity briefly)", "Zero-downtime cutovers needing instant rollback"],
        ["Canary", "Small % (e.g., 1–10%) to new version first", "Fast (halt rollout / shift traffic)", "Low–Medium", "High-traffic APIs validated with SLO burn-rate metrics"],
      ],
    },
    keyTakeaways: [
      "Containers share the host Linux kernel using namespaces (isolation) and cgroups (resource limits), making them faster and leaner than full hardware virtual machines.",
      "Declarative Infrastructure as Code (Terraform) and GitOps keep production configuration auditable, repeatable, and protected against manual drift.",
      "An SLI measures service reliability (e.g., successful requests / total requests), an SLO sets the reliability target (e.g., 99.9%), and the remaining 0.1% is the error budget.",
      "Combine structured logs, time-series metrics (Prometheus/Grafana), and distributed traces (OpenTelemetry) to cut mean time to recovery (MTTR).",
    ],
    interviewRoute: "/ai-interview/devops",
    interviewLabel: "DevOps & SRE AI Mock Interview",
    primaryReferences: [
      {
        title: "Kubernetes Official Documentation",
        publisher: "CNCF / Kubernetes",
        url: "https://kubernetes.io/docs/home/",
      },
      {
        title: "Docker Documentation",
        publisher: "Docker Inc.",
        url: "https://docs.docker.com/",
      },
      {
        title: "Terraform Documentation",
        publisher: "HashiCorp",
        url: "https://developer.hashicorp.com/terraform/docs",
      },
      {
        title: "Git Reference Manual",
        publisher: "Git Project",
        url: "https://git-scm.com/docs",
      },
      {
        title: "Google Site Reliability Engineering Workbook",
        publisher: "Google SRE",
        url: "https://sre.google/workbook/table-of-contents/",
      },
      {
        title: "Prometheus Documentation",
        publisher: "CNCF / Prometheus",
        url: "https://prometheus.io/docs/",
      },
    ],
    faqs: [
      {
        question: "What is the difference between SLI, SLO, and SLA?",
        answer:
          "An SLI (Service Level Indicator) is the quantitative metric of reliability, such as p99 latency or error rate. An SLO (Service Level Objective) is the internal target for that metric over a window (e.g., 99.9% over 30 days). An SLA (Service Level Agreement) is the external contract specifying remedies if availability falls below the commitment.",
      },
      {
        question: "When should you use git rebase vs git merge?",
        answer:
          "Use git merge when preserving exact branch history matters (such as integrating pull requests into shared main branches). Use git rebase to keep an unpublished feature branch linear on top of the latest main; never rewrite commits that others have already pulled.",
      },
      {
        question: "How do containers differ from virtual machines?",
        answer:
          "Virtual machines virtualize hardware and run a full guest OS kernel per VM via a hypervisor. Containers package only application binaries and dependencies and share the host OS kernel via Linux namespaces and cgroups, yielding sub-second startups and lower memory overhead.",
      },
    ],
  },

  cybersecurity: {
    directDefinition:
      "Cybersecurity protects computer systems, networks, identities, and data from unauthorized access, disruption, and disclosure through defensive architecture, cryptography, least-privilege controls, vulnerability management, and authorized security testing.",
    timeRequired: "PT20H",
    teaches: [
      "CIA triad, AAA model, STRIDE threat modeling, and defense in depth",
      "Symmetric/asymmetric cryptography, hashing, PKI, and TLS",
      "OWASP Top 10 & API Top 10 defensive engineering",
      "IAM, OAuth 2.0/OIDC, MFA, Zero Trust, firewalls, IDS/IPS, and SIEM",
      "Authorized lab assessment, CVSS triage, incident response, and reporting",
    ],
    keyTakeaways: [
      "Hash passwords with slow, memory-hard KDFs (Argon2id, bcrypt, scrypt) plus unique per-user salts—never with fast hashes like MD5 or SHA-256 alone.",
      "Parameterize SQL queries, contextually encode output against XSS, validate server-side URLs against SSRF, and check object ownership on every API call.",
      "Zero Trust eliminates implicit network trust: verify every request explicitly using strong identity, device posture, least privilege, and microsegmentation.",
      "All active scanning and exploitation exercises belong strictly inside isolated, written-authorization lab environments.",
    ],
    interviewRoute: "/ai-interview/cybersecurity",
    interviewLabel: "Cybersecurity AI Mock Interview",
    primaryReferences: [
      {
        title: "OWASP Top 10 Web Application Security Risks",
        publisher: "OWASP Foundation",
        url: "https://owasp.org/www-project-top-ten/",
      },
      {
        title: "NIST Cybersecurity Framework (CSF) 2.0",
        publisher: "NIST",
        url: "https://www.nist.gov/cyberframework",
      },
      {
        title: "NIST SP 800-207 — Zero Trust Architecture",
        publisher: "NIST",
        url: "https://csrc.nist.gov/pubs/sp/800/207/final",
      },
      {
        title: "MITRE ATT&CK Enterprise Framework",
        publisher: "MITRE",
        url: "https://attack.mitre.org/",
      },
      {
        title: "CISA Cybersecurity Resources",
        publisher: "CISA",
        url: "https://www.cisa.gov/topics/cybersecurity-best-practices",
      },
    ],
    faqs: [
      {
        question: "What is the difference between hashing, encryption, and encoding?",
        answer:
          "Encoding (e.g., Base64) transforms data for transport and offers zero secrecy. Encryption (e.g., AES-GCM, RSA) is reversible with a key to protect confidentiality. Cryptographic hashing (e.g., SHA-256, Argon2id) is one-way to verify integrity or store passwords.",
      },
      {
        question: "How do you prevent SQL injection reliably?",
        answer:
          "Always use parameterized queries (prepared statements) or safe ORM bindings so user input is transmitted strictly as data rather than concatenated into SQL syntax, paired with least-privilege database accounts.",
      },
      {
        question: "What is the difference between a Firewall, IDS, and IPS?",
        answer:
          "A firewall filters traffic by rules (IP, port, protocol, or L7 policy). An IDS (Intrusion Detection System) passively inspects traffic and alerts on suspicious signatures or anomalies. An IPS (Intrusion Prevention System) sits inline and can actively block malicious flows.",
      },
    ],
  },

  "machine-learning": {
    directDefinition:
      "Machine learning builds statistical models that learn predictive patterns from data rather than explicit rule sets, combining feature engineering, optimization, proper validation, evaluation metrics, explainability, and reproducible MLOps.",
    timeRequired: "PT22H",
    teaches: [
      "NumPy, Pandas, exploratory data analysis, and leakage-free pipelines",
      "Linear/logistic regression, gradient descent, loss functions, and regularization",
      "Decision trees, Random Forests, XGBoost/LightGBM, SVM, KNN, and Naive Bayes",
      "K-means, DBSCAN, PCA, cross-validation, ROC-AUC, and hyperparameter tuning",
      "Neural networks, explainability (SHAP), drift monitoring, and MLOps",
    ],
    keyTakeaways: [
      "Always fit scalers, imputers, and encoders strictly inside each training fold (e.g., scikit-learn Pipeline) to prevent silent data leakage.",
      "Under severe class imbalance, accuracy is misleading—evaluate Precision, Recall, F1, and Precision-Recall AUC alongside confusion matrices.",
      "L2 regularization (Ridge) shrinks correlated weights smoothly toward zero; L1 (Lasso) drives weak feature weights exactly to zero for feature selection.",
      "Production ML requires monitoring data drift, concept drift, calibration, and slice-level latency alongside retraining pipelines.",
    ],
    interviewRoute: "/ai-interview/machine-learning",
    interviewLabel: "Machine Learning AI Mock Interview",
    primaryReferences: [
      {
        title: "scikit-learn User Guide",
        publisher: "scikit-learn",
        url: "https://scikit-learn.org/stable/user_guide.html",
      },
      {
        title: "PyTorch Documentation",
        publisher: "Linux Foundation / PyTorch",
        url: "https://pytorch.org/docs/stable/index.html",
      },
      {
        title: "NumPy User Guide",
        publisher: "NumPy",
        url: "https://numpy.org/doc/stable/user/index.html",
      },
      {
        title: "Attention Is All You Need (arXiv:1706.03762)",
        publisher: "Vaswani et al.",
        url: "https://arxiv.org/abs/1706.03762",
      },
      {
        title: "XGBoost Documentation",
        publisher: "XGBoost",
        url: "https://xgboost.readthedocs.io/en/stable/",
      },
      {
        title: "SHAP Documentation",
        publisher: "SHAP",
        url: "https://shap.readthedocs.io/en/latest/",
      },
    ],
    faqs: [
      {
        question: "What is the bias-variance trade-off?",
        answer:
          "Bias is systematic error from overly simple model assumptions (underfitting). Variance is sensitivity to noise in the training set (overfitting). Good generalization balances both using appropriate model capacity, regularization, more data, or ensembles.",
      },
      {
        question: "What is the difference between L1 (Lasso) and L2 (Ridge) regularization?",
        answer:
          "L1 adds the sum of absolute weights to the loss, producing sparse models that zero out irrelevant features. L2 adds the sum of squared weights, shrinking correlated parameters evenly without zeroing them out.",
      },
      {
        question: "What is data leakage in machine learning?",
        answer:
          "Data leakage happens when information from the validation/test set or from future timestamps accidentally influences training—for example, scaling the full dataset before splitting—causing artificially inflated offline metrics that fail in production.",
      },
    ],
  },
};

export const EXTRA_AI_INTERVIEW_LINKS = {
  "frontend-engineering": "/ai-interview/frontend/react",
  "backend-engineering": "/ai-interview/backend-developer",
};
