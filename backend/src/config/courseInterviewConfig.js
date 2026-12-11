/**
 * Course, Category, Interview Mode, and Company Simulation Registry for PrepSpaces Mock Interviews.
 * Preserves all 10 existing PrepSpaces curriculum tracks in PREPSPACES_COURSES while integrating
 * 60 additional technical categories, 11 general/role-based modes, and 30 company profiles.
 */

import {
  INTERVIEW_SUBTYPES,
  EXPERIENCE_LEVELS,
  DIFFICULTY_LEVELS,
  INTERVIEW_ROUNDS,
  COMMON_JOB_ROLES,
  EVALUATION_RUBRICS,
  QUESTION_TIME_LIMIT_SECONDS,
  QUESTION_MIN_RESPONSE_SECONDS,
  DEFAULT_SPRINT_QUESTIONS,
  DEFAULT_SPRINT_DURATION_SECONDS,
  MAX_LEVEL_QUESTIONS,
  normalizeExperienceLevel,
  getExperienceBlueprint,
  mapDifficultyToTier,
  toLegacyLevel,
  normalizeDifficulty,
  normalizeRoundId,
  getRubricForConfig,
} from "./interviewTaxonomy.js";
import {
  TECHNICAL_CATEGORIES,
  GENERAL_ROLE_MODES,
  COMPANY_PROFILES,
  COMPANY_SPECIFIC_CATEGORY,
} from "./expandedInterviewCatalog.js";

export {
  INTERVIEW_SUBTYPES,
  EXPERIENCE_LEVELS,
  DIFFICULTY_LEVELS,
  INTERVIEW_ROUNDS,
  COMMON_JOB_ROLES,
  EVALUATION_RUBRICS,
  QUESTION_TIME_LIMIT_SECONDS,
  QUESTION_MIN_RESPONSE_SECONDS,
  DEFAULT_SPRINT_QUESTIONS,
  DEFAULT_SPRINT_DURATION_SECONDS,
  MAX_LEVEL_QUESTIONS,
  TECHNICAL_CATEGORIES,
  GENERAL_ROLE_MODES,
  COMPANY_PROFILES,
  COMPANY_SPECIFIC_CATEGORY,
  normalizeExperienceLevel,
  getExperienceBlueprint,
  mapDifficultyToTier,
  toLegacyLevel,
  normalizeDifficulty,
  normalizeRoundId,
  getRubricForConfig,
};

export const PREPSPACES_COURSES = [
  {
    "id": "ai-engineering",
    "title": "AI Engineering & Generative AI",
    "badge": "AI & Generative AI Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates your understanding of neural network architectures, LLM fine-tuning, RAG pipelines, autonomous agents, and production AI system design.",
    "outcome": "Demonstrate architectural competence across Transformer mechanisms, embedding search, prompt engineering, and scalable AI inference.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive AI Engineering & Generative AI)",
        "description": "Evaluates your understanding of neural network architectures, LLM fine-tuning, RAG pipelines, autonomous agents, and production AI system design."
      },
      {
        "id": "M01",
        "slug": "foundations",
        "title": "M01: AI Foundations & Python for AI",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI Foundations & Python for AI."
      },
      {
        "id": "M02",
        "slug": "math-for-ai",
        "title": "M02: Mathematics for AI & Machine Learning",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Mathematics for AI & Machine Learning."
      },
      {
        "id": "M03",
        "slug": "machine-learning",
        "title": "M03: Machine Learning Fundamentals",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Machine Learning Fundamentals."
      },
      {
        "id": "M04",
        "slug": "deep-learning",
        "title": "M04: Deep Learning & Neural Network Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Deep Learning & Neural Network Engineering."
      },
      {
        "id": "M05",
        "slug": "nlp",
        "title": "M05: Natural Language Processing (NLP) Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Natural Language Processing (NLP) Engineering."
      },
      {
        "id": "M06",
        "slug": "transformers",
        "title": "M06: Transformer Architecture from Scratch",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Transformer Architecture from Scratch."
      },
      {
        "id": "M07",
        "slug": "llms",
        "title": "M07: Large Language Models: GPT, Llama & Qwen",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Large Language Models: GPT, Llama & Qwen."
      },
      {
        "id": "M08",
        "slug": "fine-tuning",
        "title": "M08: LLM Training & Fine-Tuning Foundations",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in LLM Training & Fine-Tuning Foundations."
      },
      {
        "id": "M09",
        "slug": "prompt-engineering",
        "title": "M09: Prompt Engineering & Structured LLM Outputs",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Prompt Engineering & Structured LLM Outputs."
      },
      {
        "id": "M10",
        "slug": "vector-databases",
        "title": "M10: Vector Databases & Semantic Search",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Vector Databases & Semantic Search."
      },
      {
        "id": "M11",
        "slug": "rag-architecture",
        "title": "M11: Retrieval-Augmented Generation (RAG) Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Retrieval-Augmented Generation (RAG) Engineering."
      },
      {
        "id": "M12",
        "slug": "multimodal-ai",
        "title": "M12: Multimodal Generative AI (Vision & Audio)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Multimodal Generative AI (Vision & Audio)."
      },
      {
        "id": "M13",
        "slug": "ai-agents",
        "title": "M13: AI Agents & Tool-Calling Systems",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI Agents & Tool-Calling Systems."
      },
      {
        "id": "M14",
        "slug": "multi-agent-systems",
        "title": "M14: Multi-Agent AI Systems & Orchestration",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Multi-Agent AI Systems & Orchestration."
      },
      {
        "id": "M15",
        "slug": "graph-rag",
        "title": "M15: Advanced RAG & Knowledge Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced RAG & Knowledge Engineering."
      },
      {
        "id": "M16",
        "slug": "llm-evaluation",
        "title": "M16: AI Evaluation, Alignment & Safety Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI Evaluation, Alignment & Safety Engineering."
      },
      {
        "id": "M17",
        "slug": "inference-serving",
        "title": "M17: LLM Inference & Model Serving Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in LLM Inference & Model Serving Engineering."
      },
      {
        "id": "M18",
        "slug": "backend-engineering",
        "title": "M18: AI Backend Engineering & API Development",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI Backend Engineering & API Development."
      },
      {
        "id": "M19",
        "slug": "mlops-deployment",
        "title": "M19: AI MLOps, Deployment & CI/CD",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI MLOps, Deployment & CI/CD."
      },
      {
        "id": "M20",
        "slug": "scalability-optimization",
        "title": "M20: AI Scalability, Optimization & Observability",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI Scalability, Optimization & Observability."
      },
      {
        "id": "M21",
        "slug": "fine-tuning-domain",
        "title": "M21: Fine-Tuning LLMs for Domain-Specific Applications",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Fine-Tuning LLMs for Domain-Specific Applications."
      },
      {
        "id": "M22",
        "slug": "scratch-slm",
        "title": "M22: Building Small Language Models from Scratch",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Building Small Language Models from Scratch."
      },
      {
        "id": "M23",
        "slug": "ai-system-design",
        "title": "M23: AI System Design & Real-World Architecture",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI System Design & Real-World Architecture."
      },
      {
        "id": "M24",
        "slug": "final-capstone",
        "title": "M24: Final AI Engineering Capstone: Enterprise Platform & Portfolio",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final AI Engineering Capstone: Enterprise Platform & Portfolio."
      }
    ]
  },
  {
    "id": "system-design",
    "title": "System Design Masterclass",
    "badge": "System Architecture Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates your ability to design resilient, distributed software systems capable of scaling to millions of concurrent users.",
    "outcome": "Demonstrate proficiency in capacity planning, database sharding, caching strategies, distributed consensus, and fault-tolerant architecture.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive System Design)",
        "description": "Evaluates your ability to design resilient, distributed software systems capable of scaling to millions of concurrent users."
      },
      {
        "id": "intro",
        "slug": "intro",
        "title": "Architectural Thinking",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Architectural Thinking."
      },
      {
        "id": "requirements",
        "slug": "requirements",
        "title": "Requirements & Capacity",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Requirements & Capacity."
      },
      {
        "id": "networking",
        "slug": "networking",
        "title": "APIs & Networking",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in APIs & Networking."
      },
      {
        "id": "architecture",
        "slug": "architecture",
        "title": "Monoliths & Services",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Monoliths & Services."
      },
      {
        "id": "databases",
        "slug": "databases",
        "title": "Databases & Indexing",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Databases & Indexing."
      },
      {
        "id": "caching",
        "slug": "caching",
        "title": "Caching & Invalidation",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Caching & Invalidation."
      },
      {
        "id": "replication",
        "slug": "replication",
        "title": "Replication & Sharding",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Replication & Sharding."
      },
      {
        "id": "storage",
        "slug": "storage",
        "title": "Object Storage & Data Pipelines",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Object Storage & Data Pipelines."
      },
      {
        "id": "distributed-systems",
        "slug": "distributed-systems",
        "title": "Distributed Systems & Time",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Distributed Systems & Time."
      },
      {
        "id": "consistency",
        "slug": "consistency",
        "title": "Consistency & Quorums",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Consistency & Quorums."
      },
      {
        "id": "consensus",
        "slug": "consensus",
        "title": "Consensus & Coordination",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Consensus & Coordination."
      },
      {
        "id": "messaging",
        "slug": "messaging",
        "title": "Message Queues & Streaming",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Message Queues & Streaming."
      },
      {
        "id": "transactions",
        "slug": "transactions",
        "title": "Distributed Transactions & Sagas",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Distributed Transactions & Sagas."
      },
      {
        "id": "traffic",
        "slug": "traffic",
        "title": "Load Balancing & Traffic Control",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Load Balancing & Traffic Control."
      },
      {
        "id": "scalability",
        "slug": "scalability",
        "title": "Scalability & Performance Modeling",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Scalability & Performance Modeling."
      },
      {
        "id": "multi-region",
        "slug": "multi-region",
        "title": "Multi-Region & Disaster Recovery",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Multi-Region & Disaster Recovery."
      },
      {
        "id": "reliability",
        "slug": "reliability",
        "title": "Reliability & Observability",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Reliability & Observability."
      },
      {
        "id": "security",
        "slug": "security",
        "title": "Security & Multi-Tenancy",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Security & Multi-Tenancy."
      },
      {
        "id": "realtime",
        "slug": "realtime",
        "title": "Real-Time Systems & WebSockets",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Real-Time Systems & WebSockets."
      },
      {
        "id": "search",
        "slug": "search",
        "title": "Search, Feeds & Recommendations",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Search, Feeds & Recommendations."
      },
      {
        "id": "ai-systems",
        "slug": "ai-systems",
        "title": "AI Systems & Inference Serving",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in AI Systems & Inference Serving."
      },
      {
        "id": "case-studies",
        "slug": "case-studies",
        "title": "System Design Case Studies",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in System Design Case Studies."
      },
      {
        "id": "advanced-case-studies",
        "slug": "advanced-case-studies",
        "title": "Advanced Case Studies",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Case Studies."
      },
      {
        "id": "capstone",
        "slug": "capstone",
        "title": "Final Capstone Project",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final Capstone Project."
      }
    ]
  },
  {
    "id": "operating-systems",
    "title": "Operating Systems Masterclass",
    "badge": "Core Systems Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates deep technical knowledge of kernel internals, virtual memory translation, process scheduling, concurrency, and POSIX primitives.",
    "outcome": "Demonstrate low-level understanding of hardware mediation, CPU privilege levels, interrupt handling, and memory lifecycle.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Operating Systems)",
        "description": "Evaluates deep technical knowledge of kernel internals, virtual memory translation, process scheduling, concurrency, and POSIX primitives."
      },
      {
        "id": "intro",
        "slug": "intro",
        "title": "Intro & Systems Thinking",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Intro & Systems Thinking."
      },
      {
        "id": "architecture",
        "slug": "architecture",
        "title": "Computer Architecture",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Computer Architecture."
      },
      {
        "id": "systems-programming",
        "slug": "systems-programming",
        "title": "C & Systems Programming",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in C & Systems Programming."
      },
      {
        "id": "syscalls",
        "slug": "syscalls",
        "title": "Syscalls & Program Execution",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Syscalls & Program Execution."
      },
      {
        "id": "processes",
        "slug": "processes",
        "title": "Processes & Lifecycle",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Processes & Lifecycle."
      },
      {
        "id": "scheduling",
        "slug": "scheduling",
        "title": "CPU Scheduling",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in CPU Scheduling."
      },
      {
        "id": "threads",
        "slug": "threads",
        "title": "Threads & Multithreading",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Threads & Multithreading."
      },
      {
        "id": "concurrency",
        "slug": "concurrency",
        "title": "Synchronization & Deadlocks",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Synchronization & Deadlocks."
      },
      {
        "id": "memory",
        "slug": "memory",
        "title": "Memory Hierarchy & Allocation",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Memory Hierarchy & Allocation."
      },
      {
        "id": "virtual-memory",
        "slug": "virtual-memory",
        "title": "Virtual Memory & Paging",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Virtual Memory & Paging."
      },
      {
        "id": "demand-paging",
        "slug": "demand-paging",
        "title": "Demand Paging & Replacement",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Demand Paging & Replacement."
      },
      {
        "id": "virtualization",
        "slug": "virtualization",
        "title": "Advanced Memory, VMs & Containers",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Memory, VMs & Containers."
      },
      {
        "id": "filesystems",
        "slug": "filesystems",
        "title": "Filesystems & Storage Architecture",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Filesystems & Storage Architecture."
      },
      {
        "id": "storage",
        "slug": "storage",
        "title": "Storage Architecture & I/O",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Storage Architecture & I/O."
      },
      {
        "id": "ipc",
        "slug": "ipc",
        "title": "IPC, Pipes & Shared Memory",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in IPC, Pipes & Shared Memory."
      },
      {
        "id": "crash-consistency",
        "slug": "crash-consistency",
        "title": "Crash Consistency & Durability",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Crash Consistency & Durability."
      },
      {
        "id": "kernel-architecture",
        "slug": "kernel-architecture",
        "title": "Kernel Architecture & xv6",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Kernel Architecture & xv6."
      },
      {
        "id": "diagnostics",
        "slug": "diagnostics",
        "title": "Linux Internals & Diagnostics",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Linux Internals & Diagnostics."
      },
      {
        "id": "networking",
        "slug": "networking",
        "title": "OS Networking & Network I/O",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OS Networking & Network I/O."
      },
      {
        "id": "security",
        "slug": "security",
        "title": "OS Security, Isolation & Reliability",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OS Security, Isolation & Reliability."
      },
      {
        "id": "advanced-sync",
        "slug": "advanced-sync",
        "title": "Advanced Synchronization & Multiprocessor",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Synchronization & Multiprocessor."
      },
      {
        "id": "testing",
        "slug": "testing",
        "title": "OS Design, Testing & Failure Analysis",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OS Design, Testing & Failure Analysis."
      },
      {
        "id": "capstone",
        "slug": "capstone",
        "title": "Capstone: Build an OS Component (xv6)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Capstone: Build an OS Component (xv6)."
      },
      {
        "id": "final-capstone",
        "slug": "final-capstone",
        "title": "Final Capstone: OS Engineering Lab",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final Capstone: OS Engineering Lab."
      }
    ]
  },
  {
    "id": "computer-networks",
    "title": "Computer Networks Masterclass",
    "badge": "Networking & Protocols Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates mastery of network architectures, OSI & TCP/IP protocol stacks, packet analysis, routing, and modern Internet engineering.",
    "outcome": "Articulate network layer mechanics, TCP flow control, BGP routing, DNS resolution, firewalls, and TLS/QUIC protocols.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Computer Networks)",
        "description": "Evaluates mastery of network architectures, OSI & TCP/IP protocol stacks, packet analysis, routing, and modern Internet engineering."
      },
      {
        "id": "intro",
        "slug": "intro",
        "title": "Intro & Fundamentals",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Intro & Fundamentals."
      },
      {
        "id": "models",
        "slug": "models",
        "title": "Network Models (OSI & TCP/IP)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Network Models (OSI & TCP/IP)."
      },
      {
        "id": "physical",
        "slug": "physical",
        "title": "Physical Layer & Transmission",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Physical Layer & Transmission."
      },
      {
        "id": "datalink",
        "slug": "datalink",
        "title": "Data Link Layer & Ethernet",
        "description": "Covers , , ."
      },
      {
        "id": "ipv4",
        "slug": "ipv4",
        "title": "IPv4 Addressing & Subnetting",
        "description": "Covers , , ."
      },
      {
        "id": "ipv6",
        "slug": "ipv6",
        "title": "IPv6 & Modern Addressing",
        "description": "Covers , , ."
      },
      {
        "id": "routing",
        "slug": "routing",
        "title": "Routing & Router Architecture",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Routing & Router Architecture."
      },
      {
        "id": "config",
        "slug": "config",
        "title": "ICMP, ARP, DHCP & Host Config",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in ICMP, ARP, DHCP & Host Config."
      },
      {
        "id": "tcp",
        "slug": "tcp",
        "title": "TCP — Reliable Transport",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in TCP — Reliable Transport."
      },
      {
        "id": "udp",
        "slug": "udp",
        "title": "UDP, QUIC & Modern Transport",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in UDP, QUIC & Modern Transport."
      },
      {
        "id": "dns",
        "slug": "dns",
        "title": "DNS & Internet Naming",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in DNS & Internet Naming."
      },
      {
        "id": "applayer",
        "slug": "applayer",
        "title": "Application Protocols & Web",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Application Protocols & Web."
      },
      {
        "id": "wireless",
        "slug": "wireless",
        "title": "Wireless, Wi-Fi & Mobile",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Wireless, Wi-Fi & Mobile."
      },
      {
        "id": "switching",
        "slug": "switching",
        "title": "Switching, VLANs & LAN Design",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Switching, VLANs & LAN Design."
      },
      {
        "id": "firewalls",
        "slug": "firewalls",
        "title": "Firewalls & Access Control",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Firewalls & Access Control."
      },
      {
        "id": "enterprise-cloud",
        "slug": "enterprise-cloud",
        "title": "Enterprise, Data Center & Cloud",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Enterprise, Data Center & Cloud."
      },
      {
        "id": "threat-modeling",
        "slug": "threat-modeling",
        "title": "Security & Threat Modeling",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Security & Threat Modeling."
      },
      {
        "id": "packet-analysis",
        "slug": "packet-analysis",
        "title": "Packet Analysis & Recon",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Packet Analysis & Recon."
      },
      {
        "id": "attacks",
        "slug": "attacks",
        "title": "Attacks & Countermeasures",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Attacks & Countermeasures."
      },
      {
        "id": "ids-ips-soc",
        "slug": "ids-ips-soc",
        "title": "IDS/IPS & SOC Monitoring",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in IDS/IPS & SOC Monitoring."
      },
      {
        "id": "network-automation",
        "slug": "network-automation",
        "title": "Network Programming & Automation",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Network Programming & Automation."
      },
      {
        "id": "advanced-routing",
        "slug": "advanced-routing",
        "title": "Advanced Routing & Troubleshooting",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Routing & Troubleshooting."
      },
      {
        "id": "security-architecture",
        "slug": "security-architecture",
        "title": "Modern Network Security Architecture",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Modern Network Security Architecture."
      },
      {
        "id": "final-capstone",
        "slug": "final-capstone",
        "title": "Final Capstone: Network Engineering Lab",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final Capstone: Network Engineering Lab."
      }
    ]
  },
  {
    "id": "cybersecurity",
    "title": "Cybersecurity Masterclass",
    "badge": "Security & Defense Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates practical understanding of security engineering, threat modeling, cryptography, OWASP Top 10, ethical hacking, and incident defense.",
    "outcome": "Demonstrate defensive security mindset, adversarial threat modeling, zero-trust implementation, and OWASP vulnerability remediation.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Cybersecurity)",
        "description": "Evaluates practical understanding of security engineering, threat modeling, cryptography, OWASP Top 10, ethical hacking, and incident defense."
      },
      {
        "id": "intro",
        "slug": "intro",
        "title": "Intro & Ethical Hacking",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Intro & Ethical Hacking."
      },
      {
        "id": "networking",
        "slug": "networking",
        "title": "Networking for Cyber",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Networking for Cyber."
      },
      {
        "id": "systems",
        "slug": "systems",
        "title": "OS Internals & Hardening",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OS Internals & Hardening."
      },
      {
        "id": "threat-modeling",
        "slug": "threat-modeling",
        "title": "Threat Modeling & Risk",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Threat Modeling & Risk."
      },
      {
        "id": "methodology",
        "slug": "methodology",
        "title": "Methodology, Scope & RoE",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Methodology, Scope & RoE."
      },
      {
        "id": "osint",
        "slug": "osint",
        "title": "OSINT & Passive Recon",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OSINT & Passive Recon."
      },
      {
        "id": "recon",
        "slug": "recon",
        "title": "Active Recon & Enumeration",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Active Recon & Enumeration."
      },
      {
        "id": "vulnerability-assessment",
        "slug": "vulnerability-assessment",
        "title": "Vulnerability Assessment & CVSS",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Vulnerability Assessment & CVSS."
      },
      {
        "id": "network-security",
        "slug": "network-security",
        "title": "Network Security & Firewalls",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Network Security & Firewalls."
      },
      {
        "id": "os-security",
        "slug": "os-security",
        "title": "OS Security & Hardening",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OS Security & Hardening."
      },
      {
        "id": "iam",
        "slug": "iam",
        "title": "Identity & Access Management",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Identity & Access Management."
      },
      {
        "id": "cryptography",
        "slug": "cryptography",
        "title": "Cryptography, PKI & TLS",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Cryptography, PKI & TLS."
      },
      {
        "id": "web-security",
        "slug": "web-security",
        "title": "Web Architecture, Sessions & Browser Security",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Web Architecture, Sessions & Browser Security."
      },
      {
        "id": "owasp-top-10",
        "slug": "owasp-top-10",
        "title": "OWASP Top 10 & Injection Prevention",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in OWASP Top 10 & Injection Prevention."
      },
      {
        "id": "auth-api-security",
        "slug": "auth-api-security",
        "title": "Auth Flaws, Access Control & API Security",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Auth Flaws, Access Control & API Security."
      },
      {
        "id": "secure-code-review",
        "slug": "secure-code-review",
        "title": "Secure Code Review & Testing",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Secure Code Review & Testing."
      },
      {
        "id": "wireless-security",
        "slug": "wireless-security",
        "title": "Wireless Security & Wi-Fi Defense",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Wireless Security & Wi-Fi Defense."
      },
      {
        "id": "cloud-security",
        "slug": "cloud-security",
        "title": "Cloud Security, Containers & IAM",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Cloud Security, Containers & IAM."
      },
      {
        "id": "malware-analysis",
        "slug": "malware-analysis",
        "title": "Malware Analysis & Ransomware Defense",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Malware Analysis & Ransomware Defense."
      },
      {
        "id": "soc-siem",
        "slug": "soc-siem",
        "title": "Security Monitoring, SIEM & Forensics",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Security Monitoring, SIEM & Forensics."
      },
      {
        "id": "pentest-planning",
        "slug": "pentest-planning",
        "title": "Pentest Planning, RoE & Evidence",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Pentest Planning, RoE & Evidence."
      },
      {
        "id": "red-blue-purple-teams",
        "slug": "red-blue-purple-teams",
        "title": "Red, Blue & Purple Team Ops",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Red, Blue & Purple Team Ops."
      },
      {
        "id": "pentest-reports",
        "slug": "pentest-reports",
        "title": "Pentest Reports, CVSS v4 & Retesting",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Pentest Reports, CVSS v4 & Retesting."
      },
      {
        "id": "final-capstone",
        "slug": "final-capstone",
        "title": "Final Capstone: Security Assessment & Defense",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final Capstone: Security Assessment & Defense."
      }
    ]
  },
  {
    "id": "devops",
    "title": "DevOps & SRE Track",
    "badge": "Infrastructure & Automation Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates real-world infrastructure engineering, Linux, Docker containerization, Kubernetes orchestration, Terraform IaC, CI/CD, and SRE practices.",
    "outcome": "Demonstrate competence in container lifecycle, Kubernetes deployments, infrastructure as code, observability, and incident reliability.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive DevOps & SRE)",
        "description": "Evaluates real-world infrastructure engineering, Linux, Docker containerization, Kubernetes orchestration, Terraform IaC, CI/CD, and SRE practices."
      },
      {
        "id": "linux",
        "slug": "linux",
        "title": "Linux Administration",
        "description": "Covers The Linux Filesystem, FHS Architecture & Storage Inodes, Processes, Signals, CPU Scheduling & Memory Analysis, Users, Groups, Permissions & Secure Access Control."
      },
      {
        "id": "git",
        "slug": "git",
        "title": "Git & Workflows",
        "description": "Covers Understand Git Before Memorizing Commands, Install, Configure & Secure Identity, Repository Initialization, Commits & .gitignore."
      },
      {
        "id": "docker",
        "slug": "docker",
        "title": "Docker & Containers",
        "description": "Covers Containers vs. Virtual Machines & Kernel Primitives, Dockerfiles & Core Instruction Architecture, Image Layers, OverlayFS & Build Cache Optimization."
      },
      {
        "id": "k8s",
        "slug": "k8s",
        "title": "Kubernetes",
        "description": "Covers Why Kubernetes Exists & The Control Loop Model, Cluster Anatomy: Control Plane & Worker Node Internals, Pods, Deployments & Declarative Rolling Updates."
      },
      {
        "id": "iac",
        "slug": "iac",
        "title": "Terraform IaC",
        "description": "Covers Understanding Infrastructure as Code: Declarative vs. Imperative, Terraform Building Blocks: Providers, Resources & Expressions, Terraform State in Depth: Mappings & Security."
      },
      {
        "id": "cicd",
        "slug": "cicd",
        "title": "CI/CD & GitOps",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in CI/CD & GitOps."
      },
      {
        "id": "deployment",
        "slug": "deployment",
        "title": "Deployment Strategies",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Deployment Strategies."
      },
      {
        "id": "sre",
        "slug": "sre",
        "title": "Site Reliability (SRE)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Site Reliability (SRE)."
      },
      {
        "id": "reliability",
        "slug": "reliability",
        "title": "Production Reliability",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Production Reliability."
      },
      {
        "id": "secops",
        "slug": "secops",
        "title": "DevSecOps",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in DevSecOps."
      },
      {
        "id": "platform",
        "slug": "platform",
        "title": "Platform Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Platform Engineering."
      },
      {
        "id": "capstone",
        "slug": "capstone",
        "title": "Capstone Project",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Capstone Project."
      }
    ]
  },
  {
    "id": "cloud",
    "title": "Cloud Computing Track",
    "badge": "Cloud Architecture Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates multi-cloud architectural principles across AWS, Azure, and GCP, compute abstraction, virtual networking, storage, IAM security, and FinOps.",
    "outcome": "Demonstrate enterprise cloud engineering with emphasis on multi-AZ/multi-region reliability, IAM least privilege, and cost optimization.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Cloud Computing)",
        "description": "Evaluates multi-cloud architectural principles across AWS, Azure, and GCP, compute abstraction, virtual networking, storage, IAM security, and FinOps."
      },
      {
        "id": "cloud",
        "slug": "cloud",
        "title": "Foundations",
        "description": "Covers The Big Picture & 3 Levels of Abstraction, Physical Datacenter, Regions & Availability Zones, NIST 5 Essential Characteristics & Delivery Models."
      },
      {
        "id": "networking",
        "slug": "networking",
        "title": "Networking",
        "description": "Covers The Entire Networking Flow in One Picture, The Packet Mental Model & Encapsulation, TCP, UDP, Handshakes & Congestion Control."
      },
      {
        "id": "compute",
        "slug": "compute",
        "title": "Compute",
        "description": "Covers The Complete Compute Mental Model, Physical Cores, Hardware Threads & vCPUs, Workload Profiles: CPU-bound vs Memory-bound vs I/O-bound."
      },
      {
        "id": "storage",
        "slug": "storage",
        "title": "Storage",
        "description": "Covers The 4 Levels of Storage & 3 Core Models, Block Storage: Virtual SAN, IOPS, Throughput & Multi-Attach, File Storage: POSIX Semantics, NFS, SMB & Multi-VM Shares."
      },
      {
        "id": "databases",
        "slug": "databases",
        "title": "Databases",
        "description": "Covers The Database Mental Model: Logical View vs Physical View, Relational Core & Query Optimization: SQL, Plans & EXPLAIN ANALYZE, Physical Storage Internals: Pages, Buffer Pool & WAL (Write-Ahead Logging)."
      },
      {
        "id": "architecture",
        "slug": "architecture",
        "title": "Architecture",
        "description": "Covers The Architecture Mindset: Requirements, Drivers & Trade-Offs, The 3-Tier Architecture & The Modular Monolith, Microservices: Boundaries, RPC Costs & Cascading Failures."
      },
      {
        "id": "aws",
        "slug": "aws",
        "title": "AWS",
        "description": "Covers The AWS Mental Model & Well-Architected Framework, IAM Deep Dive: Identities, Roles, Policies & Least Privilege, VPC Networking: Subnets, Route Tables, NAT & Endpoints."
      },
      {
        "id": "azure",
        "slug": "azure",
        "title": "Azure",
        "description": "Covers The Azure Mental Model & 5 Well-Architected Pillars, Microsoft Entra ID & Managed Identities, Azure Virtual Networks: Subnets, NSGs & Private Endpoints."
      },
      {
        "id": "gcp",
        "slug": "gcp",
        "title": "Google Cloud",
        "description": "Covers The Google Cloud Mental Model & 6 Well-Architected Pillars, Google Cloud IAM & Workload Identity Federation, Global VPC Networking: Subnets, Firewalls & Cloud NAT."
      },
      {
        "id": "multicloud",
        "slug": "multicloud",
        "title": "Multi-Cloud",
        "description": "Covers The Multi-Cloud Mental Model & The 4 Levels of Multi-Cloud, Cloud Portability & Abstraction Architecture, Multi-Cloud Identity & Workload Federation (Zero Static Keys)."
      },
      {
        "id": "security",
        "slug": "security",
        "title": "Security",
        "description": "Covers The Security Mental Model & Zero Trust Architecture (NIST SP 800-207), Authentication vs Authorization & The IAM Formal Model, Human Identities vs Workload Identities (Zero Static Keys)."
      },
      {
        "id": "economics",
        "slug": "economics",
        "title": "Economics",
        "description": "Covers The FinOps Operating Model & The Core Philosophy, The Cloud Cost Equation & Multidimensional Billing Models, Cost Allocation, Hierarchy, Tagging & Shared Costs."
      },
      {
        "id": "advanced",
        "slug": "advanced",
        "title": "Advanced Systems",
        "description": "Covers Distributed Systems Foundations & The Partial Failure Ambiguity, Failure Models & Synchronous vs Asynchronous Systems, Time, Causality & Logical Clocks (Lamport & Vector Clocks)."
      }
    ]
  },
  {
    "id": "machine-learning",
    "title": "Machine Learning Master Course",
    "badge": "Machine Learning Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates end-to-end data science and machine learning, from statistical foundations and Scikit-learn pipelines to ensemble boosting and production deployment.",
    "outcome": "Articulate algorithm selection trade-offs, regularization, feature engineering, cross-validation, and XAI evaluation strategies.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Machine Learning)",
        "description": "Evaluates end-to-end data science and machine learning, from statistical foundations and Scikit-learn pipelines to ensemble boosting and production deployment."
      },
      {
        "id": "environment-workflow",
        "slug": "environment-workflow",
        "title": "Machine Learning Environment & Workflow",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Machine Learning Environment & Workflow."
      },
      {
        "id": "numpy",
        "slug": "numpy",
        "title": "Numerical Computing with NumPy",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Numerical Computing with NumPy."
      },
      {
        "id": "pandas",
        "slug": "pandas",
        "title": "Data Analysis & Manipulation with Pandas",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Data Analysis & Manipulation with Pandas."
      },
      {
        "id": "eda",
        "slug": "eda",
        "title": "Exploratory Data Analysis & Visualization",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Exploratory Data Analysis & Visualization."
      },
      {
        "id": "regression",
        "slug": "regression",
        "title": "Regression Analysis & Linear Models",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Regression Analysis & Linear Models."
      },
      {
        "id": "advanced-regression",
        "slug": "advanced-regression",
        "title": "Advanced Regression & Regularization",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Regression & Regularization."
      },
      {
        "id": "classification",
        "slug": "classification",
        "title": "Classification & Logistic Regression",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Classification & Logistic Regression."
      },
      {
        "id": "decision-trees",
        "slug": "decision-trees",
        "title": "Decision Trees & Rule-Based Learning",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Decision Trees & Rule-Based Learning."
      },
      {
        "id": "ensemble-learning",
        "slug": "ensemble-learning",
        "title": "Ensemble Learning & Boosting Algorithms",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Ensemble Learning & Boosting Algorithms."
      },
      {
        "id": "svm",
        "slug": "svm",
        "title": "Support Vector Machines (SVM)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Support Vector Machines (SVM)."
      },
      {
        "id": "knn-naive-bayes",
        "slug": "knn-naive-bayes",
        "title": "KNN & Naive Bayes Algorithms",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in KNN & Naive Bayes Algorithms."
      },
      {
        "id": "model-evaluation",
        "slug": "model-evaluation",
        "title": "Model Evaluation & Cross-Validation",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Model Evaluation & Cross-Validation."
      },
      {
        "id": "feature-engineering",
        "slug": "feature-engineering",
        "title": "Feature Engineering & Data Preprocessing",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Feature Engineering & Data Preprocessing."
      },
      {
        "id": "ml-pipelines",
        "slug": "ml-pipelines",
        "title": "ML Pipelines & Workflow Automation",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in ML Pipelines & Workflow Automation."
      },
      {
        "id": "unsupervised-clustering",
        "slug": "unsupervised-clustering",
        "title": "Unsupervised Learning & Clustering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Unsupervised Learning & Clustering."
      },
      {
        "id": "dimensionality-reduction",
        "slug": "dimensionality-reduction",
        "title": "Dimensionality Reduction & Feature Extraction",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Dimensionality Reduction & Feature Extraction."
      },
      {
        "id": "anomaly-detection",
        "slug": "anomaly-detection",
        "title": "Anomaly Detection & Imbalanced Learning",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Anomaly Detection & Imbalanced Learning."
      },
      {
        "id": "recommendation-systems",
        "slug": "recommendation-systems",
        "title": "Recommendation Systems & Personalization",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Recommendation Systems & Personalization."
      },
      {
        "id": "time-series-forecasting",
        "slug": "time-series-forecasting",
        "title": "Time Series Analysis & Forecasting",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Time Series Analysis & Forecasting."
      },
      {
        "id": "probabilistic-machine-learning",
        "slug": "probabilistic-machine-learning",
        "title": "Probabilistic Machine Learning & Bayesian Methods",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Probabilistic Machine Learning & Bayesian Methods."
      },
      {
        "id": "advanced-statistical-learning",
        "slug": "advanced-statistical-learning",
        "title": "Advanced Statistical Learning & ML Research",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Statistical Learning & ML Research."
      },
      {
        "id": "hyperparameter-optimization-xai",
        "slug": "hyperparameter-optimization-xai",
        "title": "Hyperparameter Optimization & Explainable ML",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Hyperparameter Optimization & Explainable ML."
      },
      {
        "id": "real-world-ml-case-studies",
        "slug": "real-world-ml-case-studies",
        "title": "Real-World ML Engineering & Case Studies",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Real-World ML Engineering & Case Studies."
      },
      {
        "id": "final-capstone",
        "slug": "final-capstone",
        "title": "Final ML Capstone & Interview Mastery",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final ML Capstone & Interview Mastery."
      }
    ]
  },
  {
    "id": "data-engineering",
    "title": "Data Engineering Master Course",
    "badge": "Data Systems Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates large-scale data pipeline engineering, SQL & data modeling, Apache Spark, Airflow, dbt, Kafka streaming, and modern lakehouse designs.",
    "outcome": "Demonstrate competence in distributed data processing, CDC ingestion, streaming watermarks, data quality governance, and lakehouse storage.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Data Engineering)",
        "description": "Evaluates large-scale data pipeline engineering, SQL & data modeling, Apache Spark, Airflow, dbt, Kafka streaming, and modern lakehouse designs."
      },
      {
        "id": "intro",
        "slug": "intro",
        "title": "Intro to Data Engineering & Data Systems",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Intro to Data Engineering & Data Systems."
      },
      {
        "id": "python",
        "slug": "python",
        "title": "Python Programming for Data Engineering",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Python Programming for Data Engineering."
      },
      {
        "id": "sql",
        "slug": "sql",
        "title": "Advanced SQL & Relational Database Systems",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced SQL & Relational Database Systems."
      },
      {
        "id": "data-modeling",
        "slug": "data-modeling",
        "title": "Data Modeling and Database Design",
        "description": "Master relational database design and analytical dimensional modeling: conceptual, logical, and physical models, Crow's Foot ERDs, 1NF/2NF/3NF/BCNF, Star/Snowflake schemas, fact table grain, SCD Type 1 & 2, and event-driven architectures."
      },
      {
        "id": "internals",
        "slug": "internals",
        "title": "Database Internals and Performance Engineering",
        "description": "Master relational and log-structured storage engines, 8KB database pages, buffer pool caching and LRU eviction, B+ Trees vs LSM Trees vs Hash indexing, Bloom filters, query parsing, cost-based execution plans, join algorithms (nested loop, hash, sort-merge), t"
      },
      {
        "id": "data-formats",
        "slug": "data-formats",
        "title": "Data Formats, Serialization and Data Integration",
        "description": "Master row vs columnar storage architectures, CSV, JSON, XML, Apache Avro, Apache Parquet, Apache ORC, in-memory Apache Arrow, Protocol Buffers, MessagePack, data compression (Snappy, GZIP, Zstandard, LZ4), schema definition and evolution, Confluent Schema Reg"
      },
      {
        "id": "data-warehousing",
        "slug": "data-warehousing",
        "title": "Data Warehousing & Analytical Systems",
        "description": "Master enterprise data warehousing, OLAP architectures, multidimensional dimensional modeling, star and snowflake schemas, columnar storage engines, Massively Parallel Processing (MPP), data partitioning, clustering, materialized views, query optimization, and"
      },
      {
        "id": "lakehouse",
        "slug": "lakehouse",
        "title": "Data Lakes and Lakehouse Architecture",
        "description": "Master data lakes and lakehouse architecture: cloud object storage (Amazon S3, ADLS, GCS), HDFS distributed storage, Raw/Processed/Curated data zones, Medallion Architecture (Bronze, Silver, Gold), columnar formats (Parquet, Avro, ORC), open table formats (Apa"
      },
      {
        "id": "ingestion-cdc",
        "slug": "ingestion-cdc",
        "title": "Data Ingestion and Change Data Capture (CDC)",
        "description": "Master data ingestion pipelines and Change Data Capture (CDC): batch and incremental ingestion, full vs incremental loads, database log extraction (MySQL Binlog, PostgreSQL WAL logical decoding), REST API ingestion with cursor pagination, rate limits (HTTP 429"
      },
      {
        "id": "etl-batch",
        "slug": "etl-batch",
        "title": "ETL, ELT and Batch Data Processing",
        "description": "Master end-to-end data pipeline architectures: ETL vs. ELT trade-offs, SQL/API/CDC extraction techniques, transformation paradigms (cleansing, standardization, filtering, aggregation, joins, enrichment), loading strategies (full refresh, append, upsert/MERGE, "
      },
      {
        "id": "spark-processing",
        "slug": "spark-processing",
        "title": "Distributed Data Processing with Apache Spark",
        "description": "Master distributed computing fundamentals and large-scale big data processing with Apache Spark & PySpark: cluster architecture (Driver, Cluster Manager, Executors, Tasks), RDD lineage and fault tolerance, DataFrames, Datasets, Spark SQL and the Catalyst Optim"
      },
      {
        "id": "airflow-orchestration",
        "slug": "airflow-orchestration",
        "title": "Workflow Orchestration with Apache Airflow",
        "description": "Master workflow orchestration, DAG architecture, TaskFlow API, scheduling mechanics, Celery & Kubernetes executors, dynamic task mapping, secrets management, data-aware scheduling, and production deployment with Apache Airflow and Dagster."
      },
      {
        "id": "analytics-engineering-dbt",
        "slug": "analytics-engineering-dbt",
        "title": "Analytics Engineering and dbt",
        "description": "Master Analytics Engineering, modular SQL modeling, dbt Core and v2, materializations (view, table, incremental, ephemeral), SCD Type 2 snapshots, seeds, generic & singular data tests, Jinja macros, Slim CI/CD, and production pipeline orchestration."
      },
      {
        "id": "data-quality-lineage",
        "slug": "data-quality-lineage",
        "title": "Data Quality, Testing, Metadata and Lineage",
        "description": "Master data profiling, rule-based validation, schema registries, referential integrity, automated testing (dbt, Great Expectations), anomaly detection, metadata architecture (DataHub, OpenMetadata), data contracts, and column-level impact lineage."
      },
      {
        "id": "distributed-systems",
        "slug": "distributed-systems",
        "title": "Distributed Systems for Data Engineers",
        "description": "Master distributed systems foundations: RPC, serialization, partitioning, replication, leader-follower architectures, CAP theorem, quorum systems, fault tolerance, Raft consensus, idempotency, backpressure, message delivery guarantees, and distributed reliabil"
      },
      {
        "id": "kafka-event-driven",
        "slug": "kafka-event-driven",
        "title": "Event-Driven Architecture and Apache Kafka",
        "description": "Master real-time event streaming and event-driven architecture with Apache Kafka: brokers, clusters, KRaft mode, topics, partitions, producer acknowledgements (acks=0, 1, all), consumer groups, offset commits, per-partition ordering, replication & ISRs, Schema"
      },
      {
        "id": "stream-processing",
        "slug": "stream-processing",
        "title": "Stream Processing and Real-Time Analytics",
        "description": "Master distributed stream processing and real-time analytics: batch vs stream processing, bounded vs unbounded datasets, event time vs processing time, windowing (tumbling, sliding, session), watermarks and out-of-order event handling, allowed lateness, statef"
      },
      {
        "id": "cloud-data-engineering",
        "slug": "cloud-data-engineering",
        "title": "Cloud Data Engineering and Cloud Platforms",
        "description": "Architect modern data engineering platforms across Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform. Master Amazon S3 multi-tier data lakes, AWS Glue serverless ETL, Athena SQL analytics, Redshift MPP warehousing, Kinesis real-time streami"
      },
      {
        "id": "dataops-cicd",
        "slug": "dataops-cicd",
        "title": "DataOps, Docker, CI/CD & Infrastructure as Code",
        "description": "Master production DataOps and software engineering practices for enterprise data pipelines. Learn Git collaboration, Docker containerization, GitHub Actions CI/CD automation, automated testing (unit, integration, data quality), Terraform infrastructure provisi"
      },
      {
        "id": "data-security-governance",
        "slug": "data-security-governance",
        "title": "Data Security, Governance and Privacy",
        "description": "Master enterprise data security, governance, and privacy engineering. Learn data classification, PII protection, RBAC vs ABAC access controls, least privilege IAM policies, AES-256 envelope encryption with AWS KMS, secrets management, static & dynamic masking,"
      },
      {
        "id": "data-reliability-observability",
        "slug": "data-reliability-observability",
        "title": "Data Reliability, Observability & Performance",
        "description": "Master Data Reliability Engineering (DRE), full-stack data observability, and cloud performance optimization. Learn the 5 pillars of observability (Freshness, Volume, Distribution, Schema, Lineage), SLI/SLO/SLA definitions, error budgets, structured logging, d"
      },
      {
        "id": "data-products-ai-serving",
        "slug": "data-products-ai-serving",
        "title": "Data Products, Serving Architectures and AI Data Engineering",
        "description": "Master data products, Data Mesh decentralized domain ownership, analytical data marts, semantic layers, REST Data APIs, Redis caching, Reverse ETL, ML feature stores, point-in-time correct joins, and RAG vector ingestion pipelines."
      },
      {
        "id": "system-design-capstone",
        "slug": "system-design-capstone",
        "title": "Data Engineering System Design and Final Capstone",
        "description": "Master end-to-end data platform system design, quantitative capacity estimation, batch vs streaming architectures, CDC ingestion, Medallion lakehouse modeling, and the ShopSphere production e-commerce capstone."
      }
    ]
  },
  {
    "id": "blockchain",
    "title": "Blockchain Technology & Decentralized Systems",
    "badge": "Decentralized Systems Track",
    "isActive": true,
    "comingSoon": false,
    "description": "Evaluates cryptographic fundamentals, distributed consensus mechanisms, EVM internals, Solidity smart contract security, DeFi, and Layer 2 scaling.",
    "outcome": "Demonstrate mastery of peer-to-peer consensus, smart contract auditing, token standards, and rollup architectures.",
    "modules": [
      {
        "id": "all",
        "title": "All Modules (Comprehensive Blockchain Technology & Decentralized Systems)",
        "description": "Evaluates cryptographic fundamentals, distributed consensus mechanisms, EVM internals, Solidity smart contract security, DeFi, and Layer 2 scaling."
      },
      {
        "id": "intro",
        "slug": "intro",
        "title": "Intro to Blockchain Technology",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Intro to Blockchain Technology."
      },
      {
        "id": "cryptography",
        "slug": "cryptography",
        "title": "Cryptography Fundamentals",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Cryptography Fundamentals."
      },
      {
        "id": "consensus",
        "slug": "consensus",
        "title": "Distributed Systems & Consensus",
        "description": "Master distributed computing fundamentals, node communication, failure models, the Byzantine Generals Problem, BFT quorums, Proof of Work mining, Nakamoto consensus, Proof of Stake, Proof of Authority, PBFT, chain reorganizations, probabilistic vs explicit fin"
      },
      {
        "id": "bitcoin-utxo",
        "slug": "bitcoin-utxo",
        "title": "Bitcoin Mechanics & UTXO",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Bitcoin Mechanics & UTXO."
      },
      {
        "id": "ethereum-evm",
        "slug": "ethereum-evm",
        "title": "Ethereum Architecture & Ecosystem",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Ethereum Architecture & Ecosystem."
      },
      {
        "id": "evm-internals",
        "slug": "evm-internals",
        "title": "Ethereum Virtual Machine (EVM)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Ethereum Virtual Machine (EVM)."
      },
      {
        "id": "solidity",
        "slug": "solidity",
        "title": "Solidity Smart Contract Development",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Solidity Smart Contract Development."
      },
      {
        "id": "advanced-solidity",
        "slug": "advanced-solidity",
        "title": "Advanced Solidity & Design",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Advanced Solidity & Design."
      },
      {
        "id": "contract-architecture",
        "slug": "contract-architecture",
        "title": "DApp Architecture & Escrow",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in DApp Architecture & Escrow."
      },
      {
        "id": "testing",
        "slug": "testing",
        "title": "Smart Contract Testing (Foundry & Hardhat)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Smart Contract Testing (Foundry & Hardhat)."
      },
      {
        "id": "wallets-keys",
        "slug": "wallets-keys",
        "title": "Wallets, Keys & Transaction Signing",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Wallets, Keys & Transaction Signing."
      },
      {
        "id": "tokens",
        "slug": "tokens",
        "title": "ERC Token Standards (ERC-20, 721, 1155)",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in ERC Token Standards (ERC-20, 721, 1155)."
      },
      {
        "id": "web3-libraries",
        "slug": "web3-libraries",
        "title": "Web3.js, Ethers.js & Viem",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Web3.js, Ethers.js & Viem."
      },
      {
        "id": "dapp-development",
        "slug": "dapp-development",
        "title": "Full-Stack DApp Development",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Full-Stack DApp Development."
      },
      {
        "id": "ipfs-storage",
        "slug": "ipfs-storage",
        "title": "IPFS & Decentralized Storage",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in IPFS & Decentralized Storage."
      },
      {
        "id": "defi-protocols",
        "slug": "defi-protocols",
        "title": "Decentralized Finance (DeFi) Protocol Architecture",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Decentralized Finance (DeFi) Protocol Architecture."
      },
      {
        "id": "dex-lending",
        "slug": "dex-lending",
        "title": "Decentralized Exchanges & Lending Protocols",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Decentralized Exchanges & Lending Protocols."
      },
      {
        "id": "security-auditing",
        "slug": "security-auditing",
        "title": "Blockchain Security & Smart Contract Auditing",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Blockchain Security & Smart Contract Auditing."
      },
      {
        "id": "layer-2-scaling",
        "slug": "layer-2-scaling",
        "title": "Layer 2 & Blockchain Scaling",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Layer 2 & Blockchain Scaling."
      },
      {
        "id": "oracles-chainlink",
        "slug": "oracles-chainlink",
        "title": "Oracles & Chainlink",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Oracles & Chainlink."
      },
      {
        "id": "daos-governance",
        "slug": "daos-governance",
        "title": "DAOs & Blockchain Governance",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in DAOs & Blockchain Governance."
      },
      {
        "id": "hyperledger-fabric",
        "slug": "hyperledger-fabric",
        "title": "Hyperledger Fabric & Enterprise Blockchain",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Hyperledger Fabric & Enterprise Blockchain."
      },
      {
        "id": "solana-rust",
        "slug": "solana-rust",
        "title": "Solana Development with Rust",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Solana Development with Rust."
      },
      {
        "id": "final-capstone",
        "slug": "final-capstone",
        "title": "Final Blockchain Capstone Project",
        "description": "Assesses core engineering concepts, practical implementation, and architectural trade-offs in Final Blockchain Capstone Project."
      }
    ]
  }
];

const AI_SLUG_MAP = {
  "AI-FOUNDATIONS": "M01",
  "FOUNDATIONS": "M01",
  "PYTHON": "M01",
  "MATH": "M02",
  "MATH-FOR-AI": "M02",
  "MATHEMATICS": "M02",
  "MATH-AI": "M02",
  "MACHINE-LEARNING": "M03",
  "ML": "M03",
  "DEEP-LEARNING": "M04",
  "NEURAL-NETWORKS": "M04",
  "NLP": "M05",
  "TRANSFORMERS": "M06",
  "LLM-FUNDAMENTALS": "M07",
  "LLMS": "M07",
  "FINE-TUNING": "M08",
  "PROMPT-ENGINEERING": "M09",
  "EMBEDDINGS": "M10",
  "VECTOR-DATABASES": "M10",
  "VECTOR-SEARCH": "M10",
  "RAG-VECTOR-SEARCH": "M11",
  "RAG-ARCHITECTURE": "M11",
  "RAG": "M11",
  "MULTIMODAL": "M12",
  "MULTIMODAL-AI": "M12",
  "AGENTS": "M13",
  "AI-AGENTS": "M13",
  "AGENTS-TOOL-USE": "M13",
  "MULTI-AGENT": "M14",
  "MULTI-AGENT-SYSTEMS": "M14",
  "ADVANCED-RAG": "M15",
  "GRAPH-RAG": "M15",
  "EVALUATION-SAFETY": "M16",
  "LLM-EVALUATION": "M16",
  "SAFETY": "M16",
  "LLMOPS": "M17",
  "LLMOPS-SERVING": "M17",
  "INFERENCE-SERVING": "M17",
  "INFERENCE": "M17",
  "AI-BACKEND": "M18",
  "BACKEND-ENGINEERING": "M18",
  "AI-BACKEND-ENGINEERING": "M18",
  "BACKEND": "M18",
  "MLOPS": "M19",
  "MLOPS-DEPLOYMENT": "M19",
  "DEPLOYMENT": "M19",
  "SCALABILITY": "M20",
  "SCALABILITY-OPTIMIZATION": "M20",
  "OPTIMIZATION": "M20",
  "DOMAIN-FINE-TUNING": "M21",
  "FINE-TUNING-DOMAIN": "M21",
  "SMALL-LANGUAGE-MODELS": "M22",
  "SLM": "M22",
  "SCRATCH-SLM": "M22",
  "SYSTEM-DESIGN": "M23",
  "AI-SYSTEM-DESIGN": "M23",
  "CAPSTONE": "M24",
  "FINAL-CAPSTONE": "M24",
};

const CORE_COURSE_META = {
  "ai-engineering": {
    subtype: "core-engineering",
    roles: ["AI Engineer", "Machine Learning Engineer", "Python Developer", "Backend Developer", "Software Engineer"],
    rounds: ["screening", "fundamentals", "technical", "advanced-technical", "system-design", "project-discussion", "final-mock"],
  },
  "system-design": {
    subtype: "core-engineering",
    roles: ["Software Development Engineer", "Backend Developer", "Full Stack Developer", "Cloud Engineer", "Site Reliability Engineer", "Product/Engineering Manager"],
    rounds: ["screening", "technical", "system-design", "advanced-technical", "problem-solving", "final-mock"],
  },
  "operating-systems": {
    subtype: "core-engineering",
    roles: ["Software Engineer", "Software Development Engineer", "Site Reliability Engineer", "DevOps Engineer", "Intern / Graduate Engineer"],
    rounds: ["screening", "fundamentals", "technical", "advanced-technical", "problem-solving", "final-mock"],
  },
  "computer-networks": {
    subtype: "core-engineering",
    roles: ["Software Engineer", "Cloud Engineer", "Site Reliability Engineer", "DevOps Engineer", "Cybersecurity Engineer", "Technical Support Engineer"],
    rounds: ["screening", "fundamentals", "technical", "problem-solving", "advanced-technical", "final-mock"],
  },
  "cybersecurity": {
    subtype: "core-engineering",
    roles: ["Cybersecurity Engineer", "Cloud Engineer", "Backend Developer", "DevOps Engineer", "Site Reliability Engineer"],
    rounds: ["screening", "fundamentals", "technical", "advanced-technical", "problem-solving", "final-mock"],
  },
  "devops": {
    subtype: "core-engineering",
    roles: ["DevOps Engineer", "Site Reliability Engineer", "Cloud Engineer", "Backend Developer"],
    rounds: ["screening", "fundamentals", "technical", "problem-solving", "system-design", "final-mock"],
  },
  "cloud": {
    subtype: "core-engineering",
    roles: ["Cloud Engineer", "DevOps Engineer", "Site Reliability Engineer", "Backend Developer", "Data Engineer"],
    rounds: ["screening", "fundamentals", "technical", "system-design", "advanced-technical", "final-mock"],
  },
  "machine-learning": {
    subtype: "core-engineering",
    roles: ["Machine Learning Engineer", "AI Engineer", "Data Analyst", "Python Developer", "Data Engineer"],
    rounds: ["screening", "fundamentals", "technical", "problem-solving", "advanced-technical", "project-discussion", "final-mock"],
  },
  "data-engineering": {
    subtype: "core-engineering",
    roles: ["Data Engineer", "Database Engineer", "Python Developer", "Backend Developer", "Data Analyst"],
    rounds: ["screening", "fundamentals", "technical", "coding", "system-design", "problem-solving", "final-mock"],
  },
  "blockchain": {
    subtype: "core-engineering",
    roles: ["Software Engineer", "Backend Developer", "Full Stack Developer", "Cybersecurity Engineer"],
    rounds: ["screening", "fundamentals", "technical", "coding", "advanced-technical", "final-mock"],
  },
};

export const CORE_INTERVIEW_CATEGORIES = PREPSPACES_COURSES.map((course) => {
  const meta = CORE_COURSE_META[course.id] || {};
  return {
    ...course,
    subtype: meta.subtype || "core-engineering",
    isMode: false,
    roles: meta.roles || ["Software Engineer"],
    rounds: meta.rounds || ["screening", "fundamentals", "technical", "final-mock"],
  };
});

export const ALL_INTERVIEW_CATEGORIES = [
  ...CORE_INTERVIEW_CATEGORIES,
  ...TECHNICAL_CATEGORIES,
  ...GENERAL_ROLE_MODES,
  COMPANY_SPECIFIC_CATEGORY,
];

function resolveCompanyFromIdentifiers(courseId, companyId) {
  if (companyId) {
    const cid = String(companyId).trim().toLowerCase();
    const match = COMPANY_PROFILES.find((p) => p.id === cid);
    if (match) return match;
  }
  if (courseId && typeof courseId === "string") {
    const norm = courseId.trim().toLowerCase().replace(/^company-/, "");
    const match = COMPANY_PROFILES.find((p) => p.id === norm);
    if (match) return match;
  }
  return null;
}

export function getCompanyProfileById(companyId) {
  if (!companyId || typeof companyId !== "string") return null;
  const norm = companyId.trim().toLowerCase().replace(/^company-/, "");
  return COMPANY_PROFILES.find((c) => c.id === norm) || null;
}

export function isValidCourseId(courseId, companyId = null) {
  if (!courseId || typeof courseId !== "string") return false;
  const norm = courseId.trim().toLowerCase();
  if (norm === "company-specific") {
    return companyId ? Boolean(getCompanyProfileById(companyId)) : true;
  }
  if (ALL_INTERVIEW_CATEGORIES.some((c) => c.id === norm)) return true;
  if (resolveCompanyFromIdentifiers(norm, companyId)) return true;
  return false;
}

/**
 * Normalizes any module input identifier within a course, mode, or company context.
 * Preserves legacy AI Engineering aliases (M01-M24 / module-1 / slugs) while resolving real slugs across all categories.
 */
export function normalizeModuleId(moduleId, courseId = "ai-engineering", companyId = null) {
  if (!moduleId || String(moduleId).trim().toLowerCase() === "all") return "all";
  const raw = String(moduleId).trim();
  const upper = raw.toUpperCase();
  const course = getCourseById(courseId, companyId);

  if (course && course.id !== "ai-engineering") {
    const lower = raw.toLowerCase();
    const direct = (course.modules || []).find(
      (m) => m.id.toLowerCase() === lower || (m.slug && m.slug.toLowerCase() === lower) || m.title.toLowerCase() === lower
    );
    if (direct) return direct.id;
    const modNumMatch = raw.match(/^(?:M|MODULE[-_]?)?0?(\d+)$/i);
    if (modNumMatch) {
      const idx = parseInt(modNumMatch[1], 10);
      if (idx >= 1 && idx < course.modules.length) {
        return course.modules[idx].id;
      }
    }
    return raw;
  }

  if (/^M\d{2}$/.test(upper)) return upper;
  if (/^M\d{1}$/.test(upper)) return `M0${upper.slice(1)}`;
  const modMatch = upper.match(/MODULE[-_]?(\d+)/i) || upper.match(/^(\d+)$/);
  if (modMatch) {
    const num = parseInt(modMatch[1], 10);
    if (num >= 1 && num <= 24) {
      return `M${String(num).padStart(2, "0")}`;
    }
  }
  return AI_SLUG_MAP[upper] || raw;
}

export function isValidModuleId(courseId, moduleId, companyId = null) {
  if (!isValidCourseId(courseId, companyId)) return false;
  const course = getCourseById(courseId, companyId);
  if (!course) return false;
  if (!moduleId || String(moduleId).trim().toLowerCase() === "all") return true;
  const norm = normalizeModuleId(moduleId, course.id, companyId);
  return (course.modules || []).some(
    (m) => m.id.toLowerCase() === String(norm).toLowerCase() || (m.slug && m.slug.toLowerCase() === String(norm).toLowerCase())
  );
}

export function findExactCourseById(courseId, companyId = null) {
  if (!courseId || typeof courseId !== "string") return null;
  const norm = courseId.trim().toLowerCase();
  if (norm === "company-specific") {
    const comp = companyId ? getCompanyProfileById(companyId) : COMPANY_PROFILES[0];
    if (!comp) return null;
    return {
      ...COMPANY_SPECIFIC_CATEGORY,
      companyId: comp.id,
      companyName: comp.name,
      companyGroup: comp.group,
      simulationDisclaimer: comp.simulationDisclaimer,
      title: comp.name ? `${comp.name} Interview Simulation` : COMPANY_SPECIFIC_CATEGORY.title,
      description: `${comp.simulationDisclaimer} Focus: ${comp.hiringFocus}.`,
      roles: comp.supportedRoles,
      roleRounds: comp.roleRounds,
      modules: comp.modules,
    };
  }

  const directCompany = resolveCompanyFromIdentifiers(norm, companyId);
  if (directCompany) {
    return {
      ...COMPANY_SPECIFIC_CATEGORY,
      id: "company-specific",
      companyId: directCompany.id,
      companyName: directCompany.name,
      companyGroup: directCompany.group,
      simulationDisclaimer: directCompany.simulationDisclaimer,
      title: `${directCompany.name} Interview Simulation`,
      description: `${directCompany.simulationDisclaimer} Focus: ${directCompany.hiringFocus}.`,
      roles: directCompany.supportedRoles,
      roleRounds: directCompany.roleRounds,
      modules: directCompany.modules,
    };
  }

  return ALL_INTERVIEW_CATEGORIES.find((c) => c.id === norm) || null;
}

export function buildDynamicCourseDescriptor({
  courseId = "custom-course",
  courseName = null,
  courseTitle = null,
  courseDescription = null,
  category = null,
  modules = null,
  role = null,
} = {}) {
  const cleanId = String(courseId || "custom-course")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "custom-course";
  const humanTitle =
    String(courseTitle || courseName || "").trim() ||
    cleanId
      .split("-")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  const builtModules = [{ id: "all", slug: "all", title: `All Modules (Comprehensive ${humanTitle})`, description: courseDescription || `Comprehensive interview covering ${humanTitle}.`, round: "all", subtopics: [] }];
  if (Array.isArray(modules) && modules.length > 0) {
    for (let i = 0; i < modules.length; i++) {
      const m = modules[i];
      if (!m) continue;
      if (typeof m === "string") {
        const cleanM = m.trim();
        if (!cleanM || cleanM.toLowerCase() === "all") continue;
        const slug = cleanM.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `mod-${i + 1}`;
        builtModules.push({ id: slug, slug, title: cleanM, description: `Assesses applied concepts and engineering trade-offs in ${cleanM} (${humanTitle}).`, round: "technical", subtopics: [] });
      } else if (m.id !== "all") {
        const mTitle = String(m.title || m.name || m.id || `Module ${i + 1}`).trim();
        const mId = String(m.id || m.slug || mTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")).trim();
        builtModules.push({
          id: mId,
          slug: m.slug || mId,
          title: mTitle,
          description: m.description || `Assesses applied concepts and engineering trade-offs in ${mTitle} (${humanTitle}).`,
          round: m.round || "technical",
          subtopics: Array.isArray(m.subtopics) ? m.subtopics : [],
        });
      }
    }
  }
  if (builtModules.length === 1) {
    builtModules.push(
      { id: `${cleanId}-fundamentals`, slug: `${cleanId}-fundamentals`, title: `${humanTitle} Fundamentals & Core Mechanics`, description: `Core principles and mental models in ${humanTitle}.`, round: "fundamentals", subtopics: [] },
      { id: `${cleanId}-implementation`, slug: `${cleanId}-implementation`, title: `${humanTitle} Practical Implementation & Debugging`, description: `Applied implementation, edge cases, and troubleshooting in ${humanTitle}.`, round: "technical", subtopics: [] },
      { id: `${cleanId}-architecture`, slug: `${cleanId}-architecture`, title: `${humanTitle} Architecture, Scaling & Trade-Offs`, description: `System design and production scalability in ${humanTitle}.`, round: "system-design", subtopics: [] }
    );
  }

  return {
    id: cleanId,
    title: humanTitle,
    subtype: category || "core-engineering",
    badge: `${humanTitle} Track`,
    isActive: true,
    comingSoon: false,
    isMode: false,
    isDynamicCourse: true,
    description: courseDescription || `Evaluates applied conceptual depth, implementation accuracy, debugging, and architectural trade-offs in ${humanTitle}.`,
    outcome: `Demonstrate mastery across ${humanTitle} concepts, practical trade-offs, and real-world scenarios.`,
    roles: role ? [role, ...COMMON_JOB_ROLES.slice(0, 5)] : COMMON_JOB_ROLES.slice(0, 6),
    rounds: ["screening", "fundamentals", "technical", "coding", "problem-solving", "system-design", "final-mock"],
    modules: builtModules,
  };
}

/**
 * Returns category, mode, or company profile by ID with safe fallback
 */
export function getCourseById(courseId, companyId = null) {
  return findExactCourseById(courseId, companyId) || CORE_INTERVIEW_CATEGORIES[0];
}

/**
 * Returns module by category/company ID and module ID with intelligent normalization
 */
export function getModuleById(courseId, moduleId, companyId = null) {
  const course = getCourseById(courseId, companyId);
  if (!course || !course.modules || course.modules.length === 0) return null;
  const targetId = moduleId || "all";
  const normalized = normalizeModuleId(targetId, course.id, companyId);

  let found = course.modules.find(
    (m) => m.id === targetId || m.id === normalized || (m.slug && (m.slug === targetId || m.slug === normalized))
  );
  if (found) return found;

  found = course.modules.find(
    (m) =>
      m.id.toLowerCase() === String(targetId).toLowerCase() ||
      m.id.toLowerCase() === String(normalized).toLowerCase()
  );
  if (found) return found;

  return course.modules[0];
}

/**
 * Returns relevant job roles for a category or company profile
 */
export function getRolesForConfig(courseId, companyId = null) {
  const comp = (String(courseId || "").toLowerCase() === "company-specific" || companyId || String(courseId || "").startsWith("company-"))
    ? (getCompanyProfileById(companyId || courseId) || COMPANY_PROFILES[0])
    : null;
  if (comp) return comp.supportedRoles;
  const cat = getCourseById(courseId, companyId);
  return cat?.roles || COMMON_JOB_ROLES;
}

/**
 * Returns ONLY relevant interview rounds for a category, company, and role
 */
export function getRoundsForConfig(courseId, companyId = null, role = null) {
  const comp = (String(courseId || "").toLowerCase() === "company-specific" || companyId || String(courseId || "").startsWith("company-"))
    ? (getCompanyProfileById(companyId || courseId) || COMPANY_PROFILES[0])
    : null;

  let roundIds = null;
  if (comp) {
    const resolvedRole = role && comp.supportedRoles.includes(role) ? role : comp.supportedRoles[0];
    roundIds = comp.roleRounds?.[resolvedRole] || COMPANY_SPECIFIC_CATEGORY.rounds;
  } else {
    const cat = getCourseById(courseId, companyId);
    roundIds = [...(cat?.rounds || ["screening", "fundamentals", "technical", "final-mock"])];
    if (role) {
      const rLower = String(role).toLowerCase();
      if (rLower.includes("intern") || rLower.includes("graduate")) {
        roundIds = roundIds.filter((r) => r !== "system-design" && r !== "managerial");
      } else if (rLower.includes("manager")) {
        if (!roundIds.includes("managerial")) roundIds.push("managerial");
        if (!roundIds.includes("behavioral")) roundIds.push("behavioral");
      }
    }
  }

  return INTERVIEW_ROUNDS.filter((r) => roundIds.includes(r.id));
}

/**
 * Returns the complete backend-authored catalog payload for /api/interviews/catalog
 */
export function getCatalogSummary() {
  const technicalCategories = ALL_INTERVIEW_CATEGORIES.filter((c) => c.subtype !== "general-role-modes" && c.subtype !== "company-specific");
  const modeCategories = GENERAL_ROLE_MODES;
  const totalModules =
    ALL_INTERVIEW_CATEGORIES.filter((c) => c.id !== "company-specific").reduce(
      (sum, c) => sum + c.modules.filter((m) => m.id !== "all").length,
      0
    ) +
    COMPANY_PROFILES.reduce(
      (sum, comp) => sum + comp.modules.filter((m) => m.id !== "all").length,
      0
    );

  return {
    subtypes: INTERVIEW_SUBTYPES,
    experienceLevels: EXPERIENCE_LEVELS,
    difficultyLevels: DIFFICULTY_LEVELS,
    interviewRounds: INTERVIEW_ROUNDS,
    commonJobRoles: COMMON_JOB_ROLES,
    categories: ALL_INTERVIEW_CATEGORIES.map((c) => ({
      id: c.id,
      title: c.title,
      subtype: c.subtype,
      badge: c.badge,
      isMode: Boolean(c.isMode),
      description: c.description,
      outcome: c.outcome,
      roles: c.roles,
      rounds: c.rounds,
      modules: c.modules,
    })),
    companies: COMPANY_PROFILES.map((comp) => ({
      id: comp.id,
      name: comp.name,
      title: comp.title,
      group: comp.group,
      hiringFocus: comp.hiringFocus,
      simulationDisclaimer: comp.simulationDisclaimer,
      supportedRoles: comp.supportedRoles,
      roleRounds: comp.roleRounds,
      modules: comp.modules,
    })),
    counts: {
      existingCategories: PREPSPACES_COURSES.length,
      newTechnicalCategories: TECHNICAL_CATEGORIES.length,
      totalTechnicalCategories: technicalCategories.length,
      interviewModes: modeCategories.length,
      companyProfiles: COMPANY_PROFILES.length,
      totalCategories: ALL_INTERVIEW_CATEGORIES.length,
      totalModules,
    },
  };
}
