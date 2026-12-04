import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { getCourseModules, getSynchronousCachedCourseModules } from "../services/courseContentService";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  LogOut,
  User,
  Lock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Award,
  X,
  BookOpen,
  Mic,
} from "lucide-react";
import { ALL_CONCEPTS } from "../data/conceptsIndex";
import TrackedLink from "./TrackedLink";
import { buildInterviewUrl } from "../utils/interviewParams";
import { PROGRESS_UPDATED_EVENT, recordLastOpenedModule } from "../services/progressService";
import {
  getCourseAccess,
  getCachedCourseAccess,
  completeModule,
  autoCompleteModule,
  UNLOCK_UPDATED_EVENT,
} from "../services/unlockingService";
import { resolveTrackContext } from "../utils/navigation";
import { SHOW_NOVA_AI } from "../config/features";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

export const CLOUD_MODULES = [
  { id: "cloud", name: "Foundations", route: "/learning/cloud" },
  { id: "networking", name: "Networking", route: "/learning/cloud/networking" },
  { id: "compute", name: "Compute", route: "/learning/cloud/compute" },
  { id: "storage", name: "Storage", route: "/learning/cloud/storage" },
  { id: "databases", name: "Databases", route: "/learning/cloud/databases" },
  { id: "architecture", name: "Architecture", route: "/learning/cloud/architecture" },
  { id: "aws", name: "AWS", route: "/learning/cloud/aws" },
  { id: "azure", name: "Azure", route: "/learning/cloud/azure" },
  { id: "gcp", name: "Google Cloud", route: "/learning/cloud/gcp" },
  { id: "multicloud", name: "Multi-Cloud", route: "/learning/cloud/multicloud" },
  { id: "security", name: "Security", route: "/learning/cloud/security" },
  { id: "economics", name: "Economics", route: "/learning/cloud/economics" },
  { id: "advanced", name: "Advanced Systems", route: "/learning/cloud/advanced" },
];

export const DEVOPS_MODULES = [
  { id: "linux", name: "Linux Administration", route: "/learning/devops/linux" },
  { id: "git", name: "Git & Workflows", route: "/learning/devops/git" },
  { id: "docker", name: "Docker & Containers", route: "/learning/devops/docker" },
  { id: "k8s", name: "Kubernetes", route: "/learning/devops/k8s" },
  { id: "iac", name: "Terraform IaC", route: "/learning/devops/iac" },
  { id: "cicd", name: "CI/CD & GitOps", route: "/learning/devops/cicd" },
  { id: "deployment", name: "Deployment Strategies", route: "/learning/devops/deployment" },
  { id: "sre", name: "Site Reliability (SRE)", route: "/learning/devops/sre" },
  { id: "reliability", name: "Production Reliability", route: "/learning/devops/reliability" },
  { id: "secops", name: "DevSecOps", route: "/learning/devops/devsecops" },
  { id: "platform", name: "Platform Engineering", route: "/learning/devops/platform" },
  { id: "capstone", name: "Capstone Project", route: "/learning/devops/capstone" },
];

export const SYSTEM_DESIGN_MODULES = [
  { id: "intro", name: "1. Architectural Thinking", route: "/learning/system-design" },
  { id: "requirements", name: "2. Requirements & Capacity", route: "/learning/system-design/requirements" },
  { id: "networking", name: "3. APIs & Networking", route: "/learning/system-design/networking" },
  { id: "architecture", name: "4. Monoliths & Services", route: "/learning/system-design/architecture" },
  { id: "databases", name: "5. Databases & Indexing", route: "/learning/system-design/databases" },
  { id: "caching", name: "6. Caching & Invalidation", route: "/learning/system-design/caching" },
  { id: "replication", name: "7. Replication & Sharding", route: "/learning/system-design/replication" },
  { id: "storage", name: "8. Object Storage & Data Pipelines", route: "/learning/system-design/storage" },
  { id: "distributed-systems", name: "9. Distributed Systems & Time", route: "/learning/system-design/distributed-systems" },
  { id: "consistency", name: "10. Consistency & Quorums", route: "/learning/system-design/consistency" },
  { id: "consensus", name: "11. Consensus & Coordination", route: "/learning/system-design/consensus" },
  { id: "messaging", name: "12. Message Queues & Streaming", route: "/learning/system-design/messaging" },
  { id: "transactions", name: "13. Distributed Transactions & Sagas", route: "/learning/system-design/transactions" },
  { id: "traffic", name: "14. Load Balancing & Traffic Control", route: "/learning/system-design/traffic" },
  { id: "scalability", name: "15. Scalability & Performance Modeling", route: "/learning/system-design/scalability" },
  { id: "multi-region", name: "16. Multi-Region & Disaster Recovery", route: "/learning/system-design/multi-region" },
  { id: "reliability", name: "17. Reliability & Observability", route: "/learning/system-design/reliability" },
  { id: "security", name: "18. Security & Multi-Tenancy", route: "/learning/system-design/security" },
  { id: "realtime", name: "19. Real-Time Systems & WebSockets", route: "/learning/system-design/realtime" },
  { id: "search", name: "20. Search, Feeds & Recommendations", route: "/learning/system-design/search" },
  { id: "ai-systems", name: "21. AI Systems & Inference Serving", route: "/learning/system-design/ai-systems" },
  { id: "case-studies", name: "22. System Design Case Studies", route: "/learning/system-design/case-studies" },
  { id: "advanced-case-studies", name: "23. Advanced Case Studies", route: "/learning/system-design/advanced-case-studies" },
  { id: "capstone", name: "24. Final Capstone Project", route: "/learning/system-design/capstone" },
];

export const OS_MODULES = [
  { id: "intro", name: "1. Intro & Systems Thinking", route: "/learning/os" },
  { id: "architecture", name: "2. Computer Architecture", route: "/learning/os/architecture" },
  { id: "systems-programming", name: "3. C & Systems Programming", route: "/learning/os/systems-programming" },
  { id: "syscalls", name: "4. Syscalls & Program Execution", route: "/learning/os/syscalls" },
  { id: "processes", name: "5. Processes & Lifecycle", route: "/learning/os/processes" },
  { id: "scheduling", name: "6. CPU Scheduling", route: "/learning/os/scheduling" },
  { id: "threads", name: "7. Threads & Multithreading", route: "/learning/os/threads" },
  { id: "concurrency", name: "8. Synchronization & Deadlocks", route: "/learning/os/concurrency" },
  { id: "memory", name: "9. Memory Hierarchy & Allocation", route: "/learning/os/memory" },
  { id: "virtual-memory", name: "10. Virtual Memory & Paging", route: "/learning/os/virtual-memory" },
  { id: "demand-paging", name: "11. Demand Paging & Replacement", route: "/learning/os/demand-paging" },
  { id: "virtualization", name: "12. Advanced Memory, VMs & Containers", route: "/learning/os/virtualization" },
  { id: "filesystems", name: "13. Filesystems & Storage Architecture", route: "/learning/os/filesystems" },
  { id: "storage", name: "14. Storage Architecture & I/O", route: "/learning/os/storage" },
  { id: "ipc", name: "15. IPC, Pipes & Shared Memory", route: "/learning/os/ipc" },
  { id: "crash-consistency", name: "16. Crash Consistency & Durability", route: "/learning/os/crash-consistency" },
  { id: "kernel-architecture", name: "17. Kernel Architecture & xv6", route: "/learning/os/kernel-architecture" },
  { id: "diagnostics", name: "18. Linux Internals & Diagnostics", route: "/learning/os/diagnostics" },
  { id: "networking", name: "19. OS Networking & Network I/O", route: "/learning/os/networking" },
  { id: "security", name: "20. OS Security, Isolation & Reliability", route: "/learning/os/security" },
  { id: "advanced-sync", name: "21. Advanced Synchronization & Multiprocessor", route: "/learning/os/advanced-sync" },
  { id: "testing", name: "22. OS Design, Testing & Failure Analysis", route: "/learning/os/testing" },
  { id: "capstone", name: "23. Capstone: Build an OS Component (xv6)", route: "/learning/os/capstone" },
  { id: "final-capstone", name: "24. Final Capstone: OS Engineering Lab", route: "/learning/os/final-capstone" },
];

export const NETWORKS_MODULES = [
  { id: "intro", name: "1. Intro & Fundamentals", route: "/learning/networks" },
  { id: "models", name: "2. Network Models (OSI & TCP/IP)", route: "/learning/networks/models" },
  { id: "physical", name: "3. Physical Layer & Transmission", route: "/learning/networks/physical" },
  { id: "datalink", name: "4. Data Link Layer & Ethernet", route: "/learning/networks/datalink" },
  { id: "ipv4", name: "5. IPv4 Addressing & Subnetting", route: "/learning/networks/ipv4" },
  { id: "ipv6", name: "6. IPv6 & Modern Addressing", route: "/learning/networks/ipv6" },
  { id: "routing", name: "7. Routing & Router Architecture", route: "/learning/networks/routing" },
  { id: "config", name: "8. ICMP, ARP, DHCP & Host Config", route: "/learning/networks/config" },
  { id: "tcp", name: "9. TCP — Reliable Transport", route: "/learning/networks/tcp" },
  { id: "udp", name: "10. UDP, QUIC & Modern Transport", route: "/learning/networks/udp" },
  { id: "dns", name: "11. DNS & Internet Naming", route: "/learning/networks/dns" },
  { id: "applayer", name: "12. Application Protocols & Web", route: "/learning/networks/application-layer" },
  { id: "wireless", name: "13. Wireless, Wi-Fi & Mobile", route: "/learning/networks/wireless" },
  { id: "switching", name: "14. Switching, VLANs & LAN Design", route: "/learning/networks/switching" },
  { id: "firewalls", name: "15. Firewalls & Access Control", route: "/learning/networks/firewalls" },
  { id: "enterprise-cloud", name: "16. Enterprise, Data Center & Cloud", route: "/learning/networks/enterprise-cloud" },
  { id: "threat-modeling", name: "17. Security & Threat Modeling", route: "/learning/networks/threat-modeling" },
  { id: "packet-analysis", name: "18. Packet Analysis & Recon", route: "/learning/networks/packet-analysis" },
  { id: "attacks", name: "19. Attacks & Countermeasures", route: "/learning/networks/attacks-defenses" },
  { id: "ids-ips-soc", name: "20. IDS/IPS & SOC Monitoring", route: "/learning/networks/ids-ips-soc" },
  { id: "network-automation", name: "21. Network Programming & Automation", route: "/learning/networks/network-automation" },
  { id: "advanced-routing", name: "22. Advanced Routing & Troubleshooting", route: "/learning/networks/advanced-routing" },
  { id: "security-architecture", name: "23. Modern Network Security Architecture", route: "/learning/networks/security-architecture" },
  { id: "final-capstone", name: "24. Final Capstone: Network Engineering Lab", route: "/learning/networks/final-capstone" },
];

export const AI_MODULES = [
  { id: "foundations", name: "1. AI Foundations & Python for AI", route: "/learning/ai" },
  { id: "math-for-ai", name: "2. Mathematics for AI & Machine Learning", route: "/learning/ai/math" },
  { id: "machine-learning", name: "3. Machine Learning Fundamentals", route: "/learning/ai/machine-learning" },
  { id: "deep-learning", name: "4. Deep Learning & Neural Network Engineering", route: "/learning/ai/deep-learning" },
  { id: "nlp", name: "5. Natural Language Processing (NLP) Engineering", route: "/learning/ai/nlp" },
  { id: "transformers", name: "6. Transformer Architecture from Scratch", route: "/learning/ai/transformers" },
  { id: "llms", name: "7. Large Language Models: GPT, Llama & Qwen", route: "/learning/ai/llms" },
  { id: "fine-tuning", name: "8. LLM Training & Fine-Tuning Foundations", route: "/learning/ai/fine-tuning" },
  { id: "prompt-engineering", name: "9. Prompt Engineering & Structured LLM Outputs", route: "/learning/ai/prompt-engineering" },
  { id: "vector-databases", name: "10. Embeddings, Vector Databases & Semantic Search", route: "/learning/ai/vector-databases" },
  { id: "rag-architecture", name: "11. Retrieval-Augmented Generation (RAG) Engineering", route: "/learning/ai/rag-architecture" },
  { id: "multimodal-ai", name: "12. Multimodal Generative AI (Vision & Audio)", route: "/learning/ai/multimodal-ai" },
  { id: "ai-agents", name: "13. AI Agents & Tool-Calling Systems", route: "/learning/ai/ai-agents" },
  { id: "multi-agent-systems", name: "14. Multi-Agent AI Systems & Orchestration", route: "/learning/ai/multi-agent-systems" },
  { id: "graph-rag", name: "15. Advanced RAG & Knowledge Engineering", route: "/learning/ai/graph-rag" },
  { id: "llm-evaluation", name: "16. AI Evaluation, Alignment & Safety Engineering", route: "/learning/ai/llm-evaluation" },
  { id: "inference-serving", name: "17. LLM Inference & Model Serving Engineering", route: "/learning/ai/inference-serving" },
  { id: "ai-backend-engineering", name: "18. AI Backend Engineering & API Development", route: "/learning/ai/backend-engineering" },
  { id: "mlops-deployment", name: "19. AI MLOps, Deployment & CI/CD", route: "/learning/ai/mlops-deployment" },
  { id: "scalability-optimization", name: "20. AI Scalability, Optimization & Observability", route: "/learning/ai/scalability-optimization" },
  { id: "fine-tuning-domain", name: "21. Fine-Tuning LLMs for Domain-Specific Applications", route: "/learning/ai/fine-tuning-domain" },
  { id: "scratch-slm", name: "22. Building Small Language Models from Scratch", route: "/learning/ai/scratch-slm" },
  { id: "ai-system-design", name: "23. AI System Design & Real-World Architecture", route: "/learning/ai/system-design" },
  { id: "final-capstone", name: "24. Final AI Engineering Capstone", route: "/learning/ai/final-capstone" },
];

export const CYBERSECURITY_MODULES = [
  { id: "intro", name: "1. Intro & Ethical Hacking", route: "/learning/cybersecurity" },
  { id: "networking", name: "2. Networking for Cyber", route: "/learning/cybersecurity/networking" },
  { id: "systems", name: "3. OS Internals & Hardening", route: "/learning/cybersecurity/systems" },
  { id: "threat-modeling", name: "4. Threat Modeling & Risk", route: "/learning/cybersecurity/threat-modeling" },
  { id: "methodology", name: "5. Methodology, Scope & RoE", route: "/learning/cybersecurity/methodology" },
  { id: "osint", name: "6. OSINT & Passive Recon", route: "/learning/cybersecurity/osint" },
  { id: "recon", name: "7. Active Recon & Enumeration", route: "/learning/cybersecurity/recon" },
  { id: "vulnerability-assessment", name: "8. Vulnerability Assessment & CVSS", route: "/learning/cybersecurity/vulnerability-assessment" },
  { id: "network-security", name: "9. Network Security & Firewalls", route: "/learning/cybersecurity/network-security" },
  { id: "os-security", name: "10. OS Security & Hardening", route: "/learning/cybersecurity/os-security" },
  { id: "iam", name: "11. Identity & Access Management", route: "/learning/cybersecurity/iam" },
  { id: "cryptography", name: "12. Cryptography, PKI & TLS", route: "/learning/cybersecurity/cryptography" },
  { id: "web-security", name: "13. Web Architecture, Sessions & Browser Security", route: "/learning/cybersecurity/web-security" },
  { id: "owasp-top-10", name: "14. OWASP Top 10 & Injection Prevention", route: "/learning/cybersecurity/owasp-top-10" },
  { id: "auth-api-security", name: "15. Auth Flaws, Access Control & API Security", route: "/learning/cybersecurity/auth-api-security" },
  { id: "secure-code-review", name: "16. Secure Code Review & Testing", route: "/learning/cybersecurity/secure-code-review" },
  { id: "wireless-security", name: "17. Wireless Security & Wi-Fi Defense", route: "/learning/cybersecurity/wireless-security" },
  { id: "cloud-security", name: "18. Cloud Security, Containers & IAM", route: "/learning/cybersecurity/cloud-security" },
  { id: "malware-analysis", name: "19. Malware Analysis & Ransomware Defense", route: "/learning/cybersecurity/malware-analysis" },
  { id: "soc-siem", name: "20. Security Monitoring, SIEM & Forensics", route: "/learning/cybersecurity/soc-siem" },
  { id: "pentest-planning", name: "21. Pentest Planning, RoE & Evidence", route: "/learning/cybersecurity/pentest-planning" },
  { id: "red-blue-purple-teams", name: "22. Red, Blue & Purple Team Ops", route: "/learning/cybersecurity/red-blue-purple-teams" },
  { id: "pentest-reports", name: "23. Pentest Reports, CVSS v4 & Retesting", route: "/learning/cybersecurity/pentest-reports" },
  { id: "final-capstone", name: "24. Final Capstone: Security Assessment & Defense", route: "/learning/cybersecurity/final-capstone" },
];

export const DATA_ENGINEERING_MODULES = [
  { id: "intro", name: "1. Intro to Data Engineering & Data Systems", route: "/courses/data-engineering" },
  { id: "python", name: "2. Python Programming for Data Engineering", route: "/learning/data-engineering/python" },
  { id: "sql", name: "3. Advanced SQL & Relational Databases", route: "/learning/data-engineering/sql" },
  { id: "data-modeling", name: "4. Data Modeling & Database Design", route: "/learning/data-engineering/data-modeling" },
  { id: "internals", name: "5. Database Internals & Performance", route: "/learning/data-engineering/internals" },
  { id: "data-formats", name: "6. Data Formats, Serialization & Integration", route: "/learning/data-engineering/data-formats" },
  { id: "data-warehousing", name: "7. Data Warehousing & Analytical Systems", route: "/learning/data-engineering/data-warehousing" },
  { id: "lakehouse", name: "8. Data Lakes & Lakehouse Architecture", route: "/learning/data-engineering/lakehouse" },
  { id: "ingestion-cdc", name: "9. Data Ingestion & Change Data Capture (CDC)", route: "/learning/data-engineering/ingestion-cdc" },
  { id: "etl-batch", name: "10. ETL, ELT & Batch Data Processing", route: "/learning/data-engineering/etl-batch" },
  { id: "spark-processing", name: "11. Distributed Data Processing (Apache Spark)", route: "/learning/data-engineering/spark-processing" },
  { id: "airflow-orchestration", name: "12. Workflow Orchestration (Apache Airflow)", route: "/learning/data-engineering/airflow-orchestration" },
  { id: "analytics-engineering-dbt", name: "13. Analytics Engineering & dbt", route: "/learning/data-engineering/analytics-engineering-dbt" },
  { id: "data-quality-lineage", name: "14. Data Quality, Testing, Metadata & Lineage", route: "/learning/data-engineering/data-quality-lineage" },
  { id: "distributed-systems", name: "15. Distributed Systems for Data Engineers", route: "/learning/data-engineering/distributed-systems" },
  { id: "kafka-event-driven", name: "16. Event-Driven Architecture & Apache Kafka", route: "/learning/data-engineering/kafka-event-driven" },
  { id: "stream-processing", name: "17. Stream Processing & Real-Time Analytics", route: "/learning/data-engineering/stream-processing" },
  { id: "cloud-data-engineering", name: "18. Cloud Data Engineering & Cloud Platforms", route: "/learning/data-engineering/cloud-data-engineering" },
  { id: "dataops-cicd", name: "19. DataOps, Docker, CI/CD & IaC", route: "/learning/data-engineering/dataops-cicd" },
  { id: "data-security-governance", name: "20. Data Security, Governance & Privacy", route: "/learning/data-engineering/data-security-governance" },
  { id: "data-reliability-observability", name: "21. Data Reliability, Observability & Performance", route: "/learning/data-engineering/data-reliability-observability" },
  { id: "data-products-ai-serving", name: "22. Data Products, Serving Architectures and AI Data Engineering", route: "/learning/data-engineering/data-products-ai-serving" },
  { id: "system-design-capstone", name: "23. Data Engineering System Design and Final Capstone", route: "/learning/data-engineering/system-design-capstone" },
];

export const BLOCKCHAIN_MODULES = [
  { id: "intro", name: "1. Intro to Blockchain Technology", route: "/courses/blockchain" },
  { id: "cryptography", name: "2. Cryptography Fundamentals", route: "/learning/blockchain/cryptography" },
  { id: "consensus", name: "3. Distributed Systems & Consensus", route: "/learning/blockchain/consensus" },
  { id: "bitcoin-utxo", name: "4. Bitcoin Mechanics & UTXO", route: "/learning/blockchain/bitcoin-utxo" },
  { id: "ethereum-evm", name: "5. Ethereum Architecture & Ecosystem", route: "/learning/blockchain/ethereum-evm" },
  { id: "evm-internals", name: "6. Ethereum Virtual Machine (EVM)", route: "/learning/blockchain/evm-internals" },
  { id: "solidity", name: "7. Solidity Smart Contract Development", route: "/learning/blockchain/solidity" },
  { id: "advanced-solidity", name: "8. Advanced Solidity & Design", route: "/learning/blockchain/advanced-solidity" },
  { id: "contract-architecture", name: "9. DApp Architecture & Escrow", route: "/learning/blockchain/architecture" },
  { id: "testing", name: "10. Smart Contract Testing (Foundry & Hardhat)", route: "/learning/blockchain/testing" },
  { id: "wallets-keys", name: "11. Wallets, Keys & Transaction Signing", route: "/learning/blockchain/wallets-keys" },
  { id: "tokens", name: "12. ERC Token Standards (ERC-20, 721, 1155)", route: "/learning/blockchain/tokens" },
  { id: "web3-libraries", name: "13. Web3.js, Ethers.js & Viem", route: "/learning/blockchain/web3-libraries" },
  { id: "dapp-development", name: "14. Full-Stack DApp Development", route: "/learning/blockchain/dapp-development" },
  { id: "ipfs-storage", name: "15. IPFS & Decentralized Storage", route: "/learning/blockchain/ipfs-storage" },
  { id: "defi-protocols", name: "16. Decentralized Finance (DeFi) Protocol Architecture", route: "/learning/blockchain/defi-protocols" },
  { id: "dex-lending", name: "17. Decentralized Exchanges & Lending Protocols", route: "/learning/blockchain/dex-lending" },
  { id: "security-auditing", name: "18. Blockchain Security & Smart Contract Auditing", route: "/learning/blockchain/security-vulnerabilities" },
  { id: "layer-2-scaling", name: "19. Layer 2 & Blockchain Scaling", route: "/learning/blockchain/layer-2-scaling" },
  { id: "oracles-chainlink", name: "20. Oracles & Chainlink", route: "/learning/blockchain/oracles-chainlink" },
  { id: "daos-governance", name: "21. DAOs & Blockchain Governance", route: "/learning/blockchain/daos-governance" },
  { id: "hyperledger-fabric", name: "22. Hyperledger Fabric & Enterprise Blockchain", route: "/learning/blockchain/hyperledger-fabric" },
  { id: "solana-rust", name: "23. Solana Development with Rust", route: "/learning/blockchain/solana-rust" },
  { id: "final-capstone", name: "24. Final Blockchain Capstone Project", route: "/learning/blockchain/final-capstone" },
];

export const MACHINE_LEARNING_MODULES = [
  { id: "environment-workflow", name: "1. ML Environment & Workflow", route: "/courses/machine-learning" },
  { id: "numpy", name: "2. Numerical Computing with NumPy", route: "/learning/machine-learning/numpy" },
  { id: "pandas", name: "3. Data Analysis & Manipulation with Pandas", route: "/learning/machine-learning/pandas" },
  { id: "eda", name: "4. Exploratory Data Analysis & Visualization", route: "/learning/machine-learning/eda" },
  { id: "regression", name: "5. Regression Analysis & Linear Models", route: "/learning/machine-learning/regression" },
  { id: "advanced-regression", name: "6. Advanced Regression & Regularization", route: "/learning/machine-learning/advanced-regression" },
  { id: "classification", name: "7. Classification & Logistic Regression", route: "/learning/machine-learning/classification" },
  { id: "decision-trees", name: "8. Decision Trees & Rule-Based Learning", route: "/learning/machine-learning/decision-trees" },
  { id: "ensemble-learning", name: "9. Ensemble Learning & Boosting Algorithms", route: "/learning/machine-learning/ensemble-learning" },
  { id: "svm", name: "10. Support Vector Machines (SVM)", route: "/learning/machine-learning/svm" },
  { id: "knn-naive-bayes", name: "11. KNN & Naive Bayes Algorithms", route: "/learning/machine-learning/knn-naive-bayes" },
  { id: "model-evaluation", name: "12. Model Evaluation & Cross-Validation", route: "/learning/machine-learning/model-evaluation" },
  { id: "feature-engineering", name: "13. Feature Engineering & Preprocessing", route: "/learning/machine-learning/feature-engineering" },
  { id: "ml-pipelines", name: "14. ML Pipelines & Workflow Automation", route: "/learning/machine-learning/ml-pipelines" },
  { id: "unsupervised-clustering", name: "15. Unsupervised Learning & Clustering", route: "/learning/machine-learning/unsupervised-clustering" },
  { id: "dimensionality-reduction", name: "16. Dimensionality Reduction & Feature Extraction", route: "/learning/machine-learning/dimensionality-reduction" },
  { id: "anomaly-detection", name: "17. Anomaly Detection & Imbalanced Learning", route: "/learning/machine-learning/anomaly-detection" },
  { id: "recommendation-systems", name: "18. Recommendation Systems & Personalization", route: "/learning/machine-learning/recommendation-systems" },
  { id: "time-series-forecasting", name: "19. Time Series Analysis & Forecasting", route: "/learning/machine-learning/time-series-forecasting" },
  { id: "probabilistic-machine-learning", name: "20. Probabilistic Machine Learning & Bayesian Methods", route: "/learning/machine-learning/probabilistic-machine-learning" },
  { id: "advanced-statistical-learning", name: "21. Advanced Statistical Learning & ML Research", route: "/learning/machine-learning/advanced-statistical-learning" },
  { id: "hyperparameter-optimization-xai", name: "22. Hyperparameter Optimization & Explainable ML", route: "/learning/machine-learning/hyperparameter-optimization-xai" },
  { id: "real-world-ml-case-studies", name: "23. Real-World ML Engineering & Case Studies", route: "/learning/machine-learning/real-world-ml-case-studies" },
  { id: "final-capstone", name: "24. Final ML Capstone & Interview Mastery", route: "/learning/machine-learning/final-capstone" },
];

export const BACKEND_ENGINEERING_MODULES = [
  { id: "foundations", name: "1. Backend Engineering Foundations", route: "/courses/backend-engineering" },
  { id: "http-api-design", name: "2. HTTP Protocol and API Design", route: "/learning/backend-engineering/http-api-design" },
  { id: "spring-boot", name: "3. Java Backend Development with Spring Boot", route: "/learning/backend-engineering/spring-boot" },
  { id: "database-persistence", name: "4. Database Engineering and Backend Persistence", route: "/learning/backend-engineering/database-persistence" },
  { id: "auth-security", name: "5. Authentication and Authorization Engineering", route: "/learning/backend-engineering/auth-security" },
  { id: "validation-reliability", name: "6. API Validation, Error Handling and Reliability", route: "/learning/backend-engineering/validation-reliability" },
  { id: "caching-async-messaging", name: "7. Caching, Asynchronous Processing and Messaging", route: "/learning/backend-engineering/caching-async-messaging" },
  { id: "testing-quality", name: "8. Backend Testing and API Quality Engineering", route: "/learning/backend-engineering/testing-quality" },
  { id: "api-security", name: "9. API Security Engineering", route: "/learning/backend-engineering/api-security" },
  { id: "production-observability", name: "10. Production Backend, Deployment and Observability", route: "/learning/backend-engineering/production-observability" },
  { id: "capstone-project", name: "11. Capstone: Production-Ready Learning Platform API", route: "/learning/backend-engineering/capstone-project" },
];

export const FRONTEND_ENGINEERING_MODULES = [
  { id: "web-architecture-foundations", name: "1. Web Architecture and Frontend Engineering Foundations", route: "/courses/frontend-engineering" },
  { id: "semantic-html", name: "2. Semantic HTML and Modern Document Engineering", route: "/learning/frontend-engineering/semantic-html" },
  { id: "css-engineering-layout", name: "3. CSS Engineering and Modern Layout Systems", route: "/learning/frontend-engineering/css-engineering-layout" },
  { id: "responsive-accessibility-ui", name: "4. Responsive Design, Accessibility and UI Engineering", route: "/learning/frontend-engineering/responsive-accessibility-ui" },
  { id: "modern-javascript", name: "5. Modern JavaScript for Web Applications", route: "/learning/frontend-engineering/modern-javascript" },
  { id: "browser-apis-async", name: "6. Browser APIs, Asynchronous Programming and Web Integration", route: "/learning/frontend-engineering/browser-apis-async" },
  { id: "typescript-scalable-frontend", name: "7. TypeScript for Scalable Frontend Applications", route: "/learning/frontend-engineering/typescript-scalable-frontend" },
  { id: "react-fundamentals", name: "8. React Fundamentals and Component Engineering", route: "/learning/frontend-engineering/react-fundamentals" },
  { id: "advanced-react", name: "9. Advanced React, Application Architecture and State Management", route: "/learning/frontend-engineering/advanced-react" },
  { id: "frontend-data-engineering", name: "10. Frontend Data Engineering, Forms and API Integration", route: "/learning/frontend-engineering/frontend-data-engineering" },
  { id: "nextjs-architecture", name: "11. Next.js and Modern Web Application Architecture", route: "/learning/frontend-engineering/nextjs-architecture" },
  { id: "frontend-testing-quality", name: "12. Frontend Testing and Quality Engineering", route: "/learning/frontend-engineering/frontend-testing-quality" },
  { id: "frontend-performance-security-seo", name: "13. Frontend Performance, Web Security and Technical SEO", route: "/learning/frontend-engineering/frontend-performance-security-seo" },
  { id: "frontend-production-capstone", name: "14. Frontend Production Engineering and Industry Capstone", route: "/learning/frontend-engineering/frontend-production-capstone" },
];

export const DATA_ANALYTICS_MODULES = [
  { id: "intro-data-analytics-bi", name: "DA M1. Introduction to Data Analytics & Business Intelligence", route: "/learning/data-analytics" },
  { id: "business-problem-solving-kpi-frameworks", name: "DA M2. Business Problem Solving, Metrics & KPI Frameworks", route: "/learning/data-analytics/business-problem-solving-kpi-frameworks" },
  { id: "data-fundamentals-sources-collection", name: "DA M3. Data Fundamentals, Sources & Collection", route: "/learning/data-analytics/data-fundamentals-sources-collection" },
  { id: "data-quality-governance-privacy-ethics", name: "DA M4. Data Quality, Governance, Privacy & Ethics", route: "/learning/data-analytics/data-quality-governance-privacy-ethics" },
  { id: "excel-for-data-analysis", name: "DA M5. Excel for Data Analysis", route: "/learning/data-analytics/excel-for-data-analysis" },
  { id: "advanced-excel-pivot-tables-dashboards", name: "DA M6. Advanced Excel, Pivot Tables & Spreadsheet Dashboards", route: "/learning/data-analytics/advanced-excel-pivot-tables-dashboards" },
  { id: "statistics-probability-for-data-analysts", name: "DA M7. Statistics & Probability for Data Analysts", route: "/learning/data-analytics/statistics-probability-for-data-analysts" },
  { id: "statistical-inference-hypothesis-testing-experimentation", name: "DA M8. Statistical Inference, Hypothesis Testing & Experimentation", route: "/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation" },
  { id: "sql-fundamentals-for-data-analysts", name: "DA M9. SQL Fundamentals for Data Analysts", route: "/learning/data-analytics/sql-fundamentals-for-data-analysts" },
  { id: "sql-joins-subqueries-business-data-analysis", name: "DA M10. SQL Joins, Subqueries & Business Data Analysis", route: "/learning/data-analytics/sql-joins-subqueries-business-data-analysis" },
  { id: "advanced-sql-analytical-querying", name: "DA M11. Advanced SQL & Analytical Querying", route: "/learning/data-analytics/advanced-sql-analytical-querying" },
  { id: "python-programming-essentials-for-analysts", name: "DA M12. Python Programming Essentials for Analysts", route: "/learning/data-analytics/python-programming-essentials-for-analysts" },
  { id: "numpy-pandas-data-manipulation", name: "DA M13. NumPy, Pandas & Data Manipulation", route: "/learning/data-analytics/numpy-pandas-data-manipulation" },
  { id: "exploratory-data-analysis-data-visualization-python", name: "DA M14. Exploratory Data Analysis & Data Visualization with Python", route: "/learning/data-analytics/exploratory-data-analysis-data-visualization-python" },
  { id: "business-analytics-techniques-forecasting", name: "DA M15. Business Analytics Techniques & Forecasting", route: "/learning/data-analytics/business-analytics-techniques-forecasting" },
  { id: "business-intelligence-architecture-analytics-systems", name: "DA M16. Business Intelligence Architecture & Analytics Systems", route: "/learning/data-analytics/business-intelligence-architecture-analytics-systems" },
  { id: "dimensional-modeling-analytical-data-design", name: "DA M17. Dimensional Modeling & Analytical Data Design", route: "/learning/data-analytics/dimensional-modeling-analytical-data-design" },
  { id: "data-preparation-transformation-power-query", name: "DA M18. Data Preparation & Transformation with Power Query", route: "/learning/data-analytics/data-preparation-transformation-power-query" },
  { id: "power-bi-fundamentals-data-connectivity", name: "DA M19. Power BI Fundamentals & Data Connectivity", route: "/learning/data-analytics/power-bi-fundamentals-data-connectivity" },
  { id: "power-bi-data-modeling-relationships", name: "DA M20. Power BI Data Modeling & Relationships", route: "/learning/data-analytics/power-bi-data-modeling-relationships" },
  { id: "dax-fundamentals-business-calculations", name: "DA M21. DAX Fundamentals & Business Calculations", route: "/learning/data-analytics/dax-fundamentals-business-calculations" },
  { id: "advanced-dax-time-intelligence-analytical-calculations", name: "DA M22. Advanced DAX, Time Intelligence & Analytical Calculations", route: "/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations" },
  { id: "power-bi-data-visualization-reports-dashboard-design", name: "DA M23. Power BI Data Visualization, Reports & Dashboard Design", route: "/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design" },
  { id: "power-bi-service-deployment-security-administration", name: "DA M24. Power BI Service, Deployment, Security & Administration", route: "/learning/data-analytics/power-bi-service-deployment-security-administration" },
  { id: "tableau-modern-bi-ecosystem", name: "DA M25. Tableau & Modern BI Ecosystem", route: "/learning/data-analytics/tableau-modern-bi-ecosystem" },
  { id: "industry-specific-business-functional-analytics", name: "DA M26. Industry-Specific Business & Functional Analytics", route: "/learning/data-analytics/industry-specific-business-functional-analytics" },
  { id: "data-storytelling-decision-intelligence-ai-analytics", name: "DA M27. Data Storytelling, Decision Intelligence & AI-Assisted Analytics", route: "/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics" },
  { id: "capstone-projects-portfolio-professional-readiness", name: "DA M28. Capstone Projects, Portfolio & Professional Readiness", route: "/learning/data-analytics/capstone-projects-portfolio-professional-readiness" },
];

export const DATA_SCIENCE_MODULES = [
  { id: "statistical-thinking-data-analysis", name: "DS01. Statistical Thinking & Data Analysis", route: "/learning/data-science" },
  { id: "data-quality-statistical-preprocessing", name: "DS02. Data Quality & Statistical Preprocessing", route: "/learning/data-science/data-quality-statistical-preprocessing" },
  { id: "exploratory-data-analysis-descriptive-statistics", name: "DS03. Exploratory Data Analysis & Descriptive Statistics", route: "/learning/data-science/exploratory-data-analysis-descriptive-statistics" },
  { id: "statistical-visualization-analytical-interpretation", name: "DS04. Statistical Visualization & Analytical Interpretation", route: "/learning/data-science/statistical-visualization-analytical-interpretation" },
  { id: "probability-theory-random-variables", name: "DS05. Probability Theory & Random Variables", route: "/learning/data-science/probability-theory-random-variables" },
  { id: "probability-distributions-statistical-simulation", name: "DS06. Probability Distributions & Statistical Simulation", route: "/learning/data-science/probability-distributions-statistical-simulation" },
  { id: "sampling-theory-estimation-confidence-intervals", name: "DS07. Sampling Theory, Estimation & Confidence Intervals", route: "/learning/data-science/sampling-theory-estimation-confidence-intervals" },
  { id: "hypothesis-testing-statistical-decision-making", name: "DS08. Hypothesis Testing & Statistical Decision-Making", route: "/learning/data-science/hypothesis-testing-statistical-decision-making" },
  { id: "experimental-design-ab-testing", name: "DS09. Experimental Design & A/B Testing", route: "/learning/data-science/experimental-design-ab-testing" },
  { id: "causal-inference-observational-studies", name: "DS10. Causal Inference & Observational Studies", route: "/learning/data-science/causal-inference-observational-studies" },
  { id: "regression-analysis-generalized-linear-models", name: "DS11. Regression Analysis & Generalized Linear Models", route: "/learning/data-science/regression-analysis-generalized-linear-models" },
  { id: "nonparametric-robust-statistical-methods", name: "DS12. Nonparametric & Robust Statistical Methods", route: "/learning/data-science/nonparametric-robust-statistical-methods" },
  { id: "multivariate-categorical-data-analysis", name: "DS13. Multivariate & Categorical Data Analysis", route: "/learning/data-science/multivariate-categorical-data-analysis" },
  { id: "time-series-analysis-statistical-forecasting", name: "DS14. Time Series Analysis & Statistical Forecasting", route: "/learning/data-science/time-series-analysis-statistical-forecasting" },
  { id: "bayesian-statistics-computational-inference", name: "DS15. Bayesian Statistics & Computational Inference", route: "/learning/data-science/bayesian-statistics-computational-inference" },
  { id: "monte-carlo-simulation-reproducible-research", name: "DS16. Monte Carlo Methods, Simulation & Reproducible Research", route: "/learning/data-science/monte-carlo-simulation-reproducible-research" },
];

export default function ModuleNav({
  track: propTrack,
  trackId,
  currentTrack,
  course,
  courseId,
  currentModuleId: propCurrentModuleId,
  activeModuleId,
  showAiTutor,
  onAiTutorToggle,
  aiTutorLabel,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const scrollRef = useRef(null);

  const rawTrack = propTrack || trackId || currentTrack || course || courseId;

  // Auto-detect track if omitted, defaulted to "cloud", or passed as trackId/course
  const track = useMemo(() => {
    if (rawTrack && rawTrack !== "cloud") {
      if (rawTrack === "ai-engineering" || rawTrack === "ai") return "ai";
      if (rawTrack === "operating-systems" || rawTrack === "os") return "os";
      if (rawTrack === "computer-networks" || rawTrack === "networks") return "networks";
      if (rawTrack === "cybersecurity") return "cybersecurity";
      if (rawTrack === "system-design") return "system-design";
      if (rawTrack === "devops") return "devops";
      if (rawTrack === "blockchain") return "blockchain";
      if (rawTrack === "data-engineering") return "data-engineering";
      if (rawTrack === "machine-learning" || rawTrack === "ml") return "machine-learning";
      if (rawTrack === "backend-engineering" || rawTrack === "backend") return "backend-engineering";
      if (rawTrack === "frontend-engineering" || rawTrack === "frontend") return "frontend-engineering";
      if (rawTrack === "data-analytics" || rawTrack === "da") return "data-analytics";
      if (rawTrack === "data-science" || rawTrack === "ds") return "data-science";
      return rawTrack;
    }
    const path = (location?.pathname || "").toLowerCase();
    if (path.includes("/learning/data-science") || path.includes("/courses/data-science") || path.includes("/learn/data-science")) return "data-science";
    if (path.includes("/learning/data-analytics") || path.includes("/courses/data-analytics") || path.includes("/learn/data-analytics")) return "data-analytics";
    if (path.includes("/learning/frontend-engineering") || path.includes("/learning/frontend") || path.includes("/courses/frontend-engineering") || path.includes("/courses/frontend") || path.includes("/learn/frontend-engineering")) return "frontend-engineering";
    if (path.includes("/learning/backend-engineering") || path.includes("/learning/backend") || path.includes("/courses/backend-engineering") || path.includes("/courses/backend") || path.includes("/learn/backend-engineering")) return "backend-engineering";
    if (path.includes("/learning/machine-learning") || path.includes("/learning/ml") || path.includes("/courses/machine-learning") || path.includes("/courses/ml") || path.includes("/learn/machine-learning")) return "machine-learning";
    if (path.includes("/learning/data-engineering") || path.includes("/learn/data-engineering") || path.includes("/courses/data-engineering")) return "data-engineering";
    if (path.includes("/learning/ai") || path.includes("/learn/ai") || path.includes("/courses/artificial-intelligence") || path.includes("/courses/generative-ai")) return "ai";
    if (path.includes("/learning/operating-systems") || path.includes("/learning/os") || path.includes("/learn/os") || path.includes("/courses/operating-systems") || path.includes("/courses/os")) return "os";
    if (path.includes("/learning/computer-networks") || path.includes("/learning/networks") || path.includes("/learn/networks") || path.includes("/courses/computer-networks") || path.includes("/courses/networks")) return "networks";
    if (path.includes("/learning/cybersecurity") || path.includes("/learn/cybersecurity") || path.includes("/courses/cybersecurity")) return "cybersecurity";
    if (path.includes("/learning/system-design") || path.includes("/learn/system-design") || path.includes("/courses/system-design")) return "system-design";
    if (path.includes("/learning/devops") || path.includes("/learn/devops") || path.includes("/courses/devops")) return "devops";
    if (path.includes("/learning/blockchain") || path.includes("/learn/blockchain") || path.includes("/courses/blockchain")) return "blockchain";
    if (path.includes("/learning/cloud") || path.includes("/learn/cloud") || path.includes("/courses/cloud")) return "cloud";
    return rawTrack || "machine-learning";
  }, [rawTrack, location?.pathname]);

  const courseIdMap = {
    os: "operating-systems",
    networks: "computer-networks",
    cybersecurity: "cybersecurity",
    "system-design": "system-design",
    cloud: "cloud",
    devops: "devops",
    ai: "ai-engineering",
    "ai-engineering": "ai-engineering",
    blockchain: "blockchain",
    "data-engineering": "data-engineering",
    "machine-learning": "machine-learning",
    ml: "machine-learning",
    "backend-engineering": "backend-engineering",
    backend: "backend-engineering",
    "frontend-engineering": "frontend-engineering",
    frontend: "frontend-engineering",
    "data-analytics": "data-analytics",
    da: "data-analytics",
    "data-science": "data-science",
    ds: "data-science",
  };
  const resolvedCourseId = courseIdMap[track] || track;

  const getModulesForTrack = useCallback((t) => {
    switch (t) {
      case "devops":
        return DEVOPS_MODULES;
      case "system-design":
        return SYSTEM_DESIGN_MODULES;
      case "os":
        return OS_MODULES;
      case "networks":
        return NETWORKS_MODULES;
      case "cybersecurity":
        return CYBERSECURITY_MODULES;
      case "ai":
      case "ai-engineering":
        return AI_MODULES;
      case "blockchain":
        return BLOCKCHAIN_MODULES;
      case "data-engineering":
        return DATA_ENGINEERING_MODULES;
      case "machine-learning":
      case "ml":
        return MACHINE_LEARNING_MODULES;
      case "backend-engineering":
      case "backend":
        return BACKEND_ENGINEERING_MODULES;
      case "frontend-engineering":
      case "frontend":
        return FRONTEND_ENGINEERING_MODULES;
      case "data-analytics":
      case "da":
        return DATA_ANALYTICS_MODULES;
      case "data-science":
      case "ds":
        return DATA_SCIENCE_MODULES;
      case "cloud":
        return CLOUD_MODULES;
      default:
        return MACHINE_LEARNING_MODULES;
    }
  }, []);

  const [modules, setModules] = useState(() => {
    const cached = getSynchronousCachedCourseModules(resolvedCourseId);
    return (Array.isArray(cached) && cached.length > 0) ? cached : getModulesForTrack(track);
  });

  // Keep modules synchronized with track changes
  useEffect(() => {
    const cached = getSynchronousCachedCourseModules(resolvedCourseId);
    if (Array.isArray(cached) && cached.length > 0) {
      setModules(cached);
    } else {
      setModules(getModulesForTrack(track));
    }
  }, [track, resolvedCourseId, getModulesForTrack]);

  const explicitModuleId = propCurrentModuleId || activeModuleId;
  const currentModuleId = useMemo(() => {
    if (explicitModuleId) return explicitModuleId;
    const currentPath = (location?.pathname || "").toLowerCase().replace(/\/+$/, "");
    const found = modules.find((m) => {
      const routePath = (m.route || "").toLowerCase().replace(/\/+$/, "");
      return routePath === currentPath || currentPath.endsWith("/" + m.id);
    });
    return found ? found.id : (modules[0]?.id || "intro");
  }, [explicitModuleId, location?.pathname, modules]);

  const conceptCategoryMap = {
    os: "os",
    networks: "networks",
    cybersecurity: "cybersecurity",
    "system-design": "system-design",
    cloud: "cloud",
    devops: "devops",
    ai: "ai",
    "ai-engineering": "ai",
    blockchain: "blockchain",
    "data-engineering": "data-engineering",
    "machine-learning": "machine-learning",
    ml: "machine-learning",
    "backend-engineering": "backend",
    backend: "backend",
    "frontend-engineering": "frontend",
    frontend: "frontend",
  };
  const conceptCategoryId = conceptCategoryMap[track];

  const relatedConceptLinks = useMemo(() => {
    if (!conceptCategoryId) return [];
    const currentPath = (location?.pathname || "").replace(/\/+$/, "").toLowerCase();
    const directMatches = ALL_CONCEPTS.filter((c) =>
      (c.relatedModules || []).some((m) => {
        const modRoute = (m.route || "").replace(/\/+$/, "").toLowerCase();
        return (
          modRoute &&
          currentPath &&
          (currentPath === modRoute ||
            (currentPath.endsWith(`/${currentModuleId}`.toLowerCase()) &&
              modRoute.endsWith(`/${currentModuleId}`.toLowerCase())))
        );
      })
    );
    if (directMatches.length > 0) {
      return directMatches.slice(0, 4);
    }
    return ALL_CONCEPTS.filter((c) => c.category === conceptCategoryId).slice(0, 4);
  }, [conceptCategoryId, location?.pathname, currentModuleId]);

  const [accessState, setAccessState] = useState(() => getCachedCourseAccess(resolvedCourseId));
  const [completedModuleIds, setCompletedModuleIds] = useState(() => {
    const cached = getCachedCourseAccess(resolvedCourseId);
    return cached?.completedModuleIds || [];
  });
  const [advancing, setAdvancing] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Load authoritative access from backend
  const loadAccess = useCallback(async () => {
    const data = await getCourseAccess(resolvedCourseId);
    if (data) {
      setAccessState(data);
      if (Array.isArray(data.completedModuleIds)) {
        setCompletedModuleIds(data.completedModuleIds);
      }
    }
  }, [resolvedCourseId]);

  useEffect(() => {
    loadAccess();

    const handleUnlock = (e) => {
      if (!e.detail?.courseId || e.detail.courseId === resolvedCourseId) {
        if (e.detail?.data) {
          setAccessState(e.detail.data);
          if (Array.isArray(e.detail.data.completedModuleIds)) {
            setCompletedModuleIds(e.detail.data.completedModuleIds);
          }
        } else {
          loadAccess();
        }
      }
    };

    window.addEventListener(UNLOCK_UPDATED_EVENT, handleUnlock);
    window.addEventListener(PROGRESS_UPDATED_EVENT, loadAccess);
    return () => {
      window.removeEventListener(UNLOCK_UPDATED_EVENT, handleUnlock);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, loadAccess);
    };
  }, [resolvedCourseId, loadAccess]);

  useEffect(() => {
    // Only fetch remote modules if synchronous fallback was empty
    if (modules && modules.length > 0) return;

    let isMounted = true;
    const cached = getSynchronousCachedCourseModules(resolvedCourseId);
    if (cached && cached.length > 0) {
      setModules(cached);
    } else {
      getCourseModules(resolvedCourseId).then((data) => {
        if (isMounted && data && Array.isArray(data) && data.length > 0) {
          setModules(data);
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [resolvedCourseId, modules]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const rafId = requestAnimationFrame(() => {
      const activeBtn = container.querySelector("[data-active='true']");
      if (!activeBtn) return;

      const containerRect = container.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      const btnLeftInContent = container.scrollLeft + (btnRect.left - containerRect.left);
      const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);

      let targetLeft;
      if (btnRect.width >= container.clientWidth - 16) {
        // Long title: align start of active tab cleanly so the beginning is never clipped
        targetLeft = Math.max(0, btnLeftInContent - 8);
      } else {
        const centered = btnLeftInContent - (container.clientWidth - btnRect.width) / 2;
        targetLeft = Math.min(maxScroll, Math.max(0, centered));
        // Ensure active tab's left edge is never clipped on the left
        if (btnLeftInContent - targetLeft < 8) {
          targetLeft = Math.max(0, btnLeftInContent - 8);
        }
      }

      const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      if (typeof container.scrollTo === "function") {
        container.scrollTo({ left: targetLeft, behavior: isTouch ? "auto" : "smooth" });
      } else {
        container.scrollLeft = targetLeft;
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [currentModuleId, modules]);

  // Automatic engagement completion:
  // When an authenticated student (or guest on free modules) visits an unlocked module,
  // quietly record completion after 3 seconds of study so the next module opens.
  useEffect(() => {
    if (!currentModuleId || !resolvedCourseId) return;

    // Skip if already recorded as completed
    if (completedModuleIds.includes(currentModuleId)) return;

    // Only auto-complete if current module is unlocked
    const modIndex = modules.findIndex((m) => m.id === currentModuleId);
    const isUnlockedNow =
      modIndex < 6 ||
      (isAuthenticated &&
        (modIndex === 6 || (modIndex > 0 && completedModuleIds.includes(modules[modIndex - 1]?.id))));
    if (!isUnlockedNow) return;

    let completed = false;
    const triggerComplete = () => {
      if (completed) return;
      completed = true;
      autoCompleteModule(resolvedCourseId, currentModuleId);
    };

    const timer = setTimeout(triggerComplete, 3000);
    return () => clearTimeout(timer);
  }, [currentModuleId, resolvedCourseId, modules, isAuthenticated, completedModuleIds]);

  const activeModuleObj = useMemo(
    () => modules.find((m) => m.id === currentModuleId) || modules[0] || null,
    [modules, currentModuleId]
  );

  // Immediately record last opened module on mount / switch so Course page highlights it even on quick Back
  useEffect(() => {
    if (!resolvedCourseId || !currentModuleId) return;
    recordLastOpenedModule(resolvedCourseId, {
      moduleId: currentModuleId,
      moduleName: activeModuleObj?.name || currentModuleId,
      moduleRoute: activeModuleObj?.route || location.pathname,
    });
  }, [resolvedCourseId, currentModuleId, activeModuleObj?.name, activeModuleObj?.route, location.pathname]);

  const trackContext = useMemo(
    () => resolveTrackContext(location?.pathname || activeModuleObj?.route || "/"),
    [location?.pathname, activeModuleObj?.route]
  );

  const canonicalCourseUrl = "/learning";
  const canonicalTrackEntryUrl = trackContext?.canonicalTrackRoute || modules?.[0]?.route || "/learning";
  const courseDisplayLabel =
    track === "machine-learning" || track === "ml"
      ? "Machine Learning"
      : track === "data-engineering"
      ? "Data Engineering"
      : track === "ai" || track === "ai-engineering"
      ? "AI Engineering"
      : track === "devops"
      ? "DevOps & SRE"
      : track === "system-design"
      ? "System Design"
      : track === "os"
      ? "Operating Systems"
      : track === "networks"
      ? "Computer Networks"
      : track === "cybersecurity"
      ? "Cybersecurity"
      : track === "blockchain"
      ? "Blockchain"
      : track === "backend-engineering" || track === "backend"
      ? "Backend Engineering"
      : track === "frontend-engineering" || track === "frontend"
      ? "Frontend Engineering"
      : track === "data-analytics" || track === "da"
      ? "Data Analytics"
      : track === "data-science" || track === "ds"
      ? "Data Science"
      : track === "cloud"
      ? "Cloud Computing"
      : trackContext?.track?.title || "Course";

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollStep = Math.max(scrollRef.current.clientWidth * 0.75, 300);
      const offset = direction === "left" ? -scrollStep : scrollStep;
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  // 1. Authoritative access check for current module
  const currentIdx = modules.findIndex((m) => m.id === currentModuleId);
  const isCurrentFirstSix = currentIdx >= 0 && currentIdx < 6;
  const isCurrentModuleSeven = currentIdx === 6;
  const currentPrevModId = currentIdx > 0 ? modules[currentIdx - 1]?.id : null;
  const currentPrevCompleted = currentPrevModId ? completedModuleIds.includes(currentPrevModId) : false;

  const currentModAccess = accessState?.modules?.find((m) => m.id === currentModuleId);
  const isCurrentUnlocked = currentModAccess
    ? currentModAccess.isUnlocked
    : (isCurrentFirstSix || (isAuthenticated && (isCurrentModuleSeven || currentPrevCompleted)));
  const isCurrentAuthRequired = currentModAccess
    ? Boolean(currentModAccess?.requiresAuth)
    : (!isCurrentFirstSix && !isAuthenticated);
  const currentIsCompleted = completedModuleIds.includes(currentModuleId);

  // Find next module in sequence
  const nextMod = currentIdx >= 0 && currentIdx + 1 < modules.length ? modules[currentIdx + 1] : null;
  const currentOrder = currentIdx >= 0 ? currentIdx + 1 : 1;

  // Handler to complete current module and advance
  const handleAdvance = async () => {
    if (advancing) return;
    setAdvancing(true);

    try {
      const res = await completeModule(resolvedCourseId, currentModuleId);

      if (res.promptAuthNow || res.requiresAuth) {
        setShowAuthModal(true);
      } else if (res.nextUnlockedModule) {
        const targetMod = modules.find((m) => m.id === res.nextUnlockedModule);
        if (targetMod && targetMod.route) {
          navigate(targetMod.route, { replace: true });
        } else if (nextMod && nextMod.route) {
          navigate(nextMod.route, { replace: true });
        }
      } else if (nextMod && nextMod.route) {
        navigate(nextMod.route, { replace: true });
      }
    } finally {
      setAdvancing(false);
    }
  };

  // =========================================================================
  // NORMAL RENDER (ALL MODULES ARE UNRESTRICTED & ACCESSIBLE)
  // =========================================================================
  return (
    <div className="w-full max-w-6xl mx-auto mb-4 sm:mb-8 flex flex-col gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8 pt-2 sm:pt-6">
      {/* Top Breadcrumb, Back to Course & User Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-[#e7e3da] pb-3 sm:pb-4">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0">
          <Link
            to={canonicalCourseUrl}
            state={{ restoreCourseScroll: true }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white/90 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-xs backdrop-blur-md shrink-0 touch-manipulation select-none"
            title="Back to course"
          >
            <ArrowLeft size={15} />
            <span>Back to course</span>
          </Link>

          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 min-w-0"
          >
            <Link to="/" className="font-semibold text-stone-600 hover:text-[#f97316] transition">
              Home
            </Link>
            <ChevronRight size={12} className="text-stone-400 shrink-0" aria-hidden="true" />
            <Link
              to={canonicalCourseUrl}
              state={{ restoreCourseScroll: true }}
              className="font-semibold text-stone-600 hover:text-[#f97316] transition"
            >
              Course
            </Link>
            <ChevronRight size={12} className="text-stone-400 shrink-0" aria-hidden="true" />
            <Link
              to={canonicalTrackEntryUrl}
              replace
              className="font-semibold text-[#ea580c] hover:underline truncate max-w-[150px] sm:max-w-[200px]"
            >
              {courseDisplayLabel}
            </Link>
            <ChevronRight size={12} className="text-stone-400 shrink-0" aria-hidden="true" />
            <span
              aria-current="page"
              className="font-bold text-stone-900 truncate max-w-[180px] sm:max-w-[260px]"
              title={activeModuleObj?.name || currentModuleId}
            >
              {activeModuleObj?.name || currentModuleId}
            </span>
          </nav>
        </div>

        {/* Right Header Status / Brand or User Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white/90 px-2.5 py-1.5 sm:py-2 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs backdrop-blur-md cursor-pointer"
                title="Go to Dashboard"
              >
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt=""
                    className="w-4 h-4 sm:w-5 sm:h-5 rounded-full object-cover border border-orange-400"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center text-[10px] font-bold">
                    {user?.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                )}
                <span className="hidden sm:inline font-bold">{user?.name?.split(" ")[0] || "Dashboard"}</span>
              </Link>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  logout();
                }}
                title="Log Out"
                aria-label="Log Out"
                className="flex items-center gap-1 rounded-xl border border-[#e7e3da] bg-white/90 px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-stone-600 hover:text-red-600 hover:border-red-200 transition shadow-2xs backdrop-blur-md cursor-pointer active:scale-95"
              >
                <LogOut size={13} />
                <span className="hidden md:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              state={{ from: location.pathname }}
              className="flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white/90 px-3 py-1.5 sm:py-2 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs backdrop-blur-md cursor-pointer active:scale-95"
            >
              Sign In
            </Link>
          )}

          {SHOW_NOVA_AI && onAiTutorToggle ? (
            <button
              type="button"
              onClick={onAiTutorToggle}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition shadow-xs backdrop-blur-md active:scale-95 ${
                showAiTutor
                  ? "border-[#f97316] bg-[#f97316] text-white shadow-orange-500/20"
                  : "border-[#e7e3da] bg-white/90 text-stone-700 hover:border-orange-300 hover:text-[#f97316]"
              }`}
            >
              <Sparkles size={14} className={showAiTutor ? "animate-pulse" : "text-[#f97316]"} />
              <span>{showAiTutor ? "Close Nova AI" : aiTutorLabel || "Ask Nova AI Tutor"}</span>
            </button>
          ) : (
            <Logo
              size="xs"
              suffix={
                track === "machine-learning" || track === "ml"
                  ? "Machine Learning"
                  : track === "data-engineering"
                  ? "Data Engineering"
                  : track === "ai" || track === "ai-engineering"
                  ? "AI Engineering"
                  : track === "devops"
                  ? "DevOps"
                  : track === "system-design"
                  ? "System Design"
                  : track === "os"
                  ? "Operating Systems"
                  : track === "networks"
                  ? "Computer Networks"
                  : track === "cybersecurity"
                  ? "Cybersecurity"
                  : track === "blockchain"
                  ? "Blockchain"
                  : track === "backend-engineering" || track === "backend"
                  ? "Backend Engineering"
                  : track === "frontend-engineering" || track === "frontend"
                  ? "Frontend Engineering"
                  : track === "data-analytics" || track === "da"
                  ? "Data Analytics & BI"
                  : track === "data-science" || track === "ds"
                  ? "Data Science & Statistical Computing"
                  : ""
              }
            />
          )}
        </div>
      </div>

      {/* Track & Module Primary CTA Bar (Visible Above the Fold on 375px + Desktop) */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e7e3da] bg-white/95 px-3 py-2 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <TrackedLink
            ctaId="module_nav_mock_cta"
            ctaTopic={currentModuleId || track}
            ctaRole={track}
            to={buildInterviewUrl({ target: "/interview", topic: currentModuleId || track, role: track })}
            className="inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition"
          >
            <Mic size={13} />
            <span>Start a free mock interview (2 min)</span>
            <ArrowRight size={13} />
          </TrackedLink>

          {modules?.[0]?.route && modules[0].id !== currentModuleId && (
            <Link
              to={modules[0].route}
              replace
              className="inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-[#faf8f4] hover:border-orange-300 hover:text-[#ea580c] px-3 py-1.5 text-xs font-bold text-stone-800 transition"
            >
              <span>Start module 1</span>
            </Link>
          )}

          <Link
            to="/learning"
            state={{ restoreCourseScroll: true }}
            className="inline-flex min-h-[40px] sm:min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-200 bg-white hover:border-orange-300 hover:text-[#ea580c] px-3 py-1.5 text-xs font-semibold text-stone-700 transition"
          >
            <BookOpen size={13} className="text-[#f97316]" />
            <span>Browse free courses</span>
          </Link>
        </div>

        <span className="hidden lg:inline text-[11px] font-medium text-stone-500">
          Free, no card needed • Voice or text Q1 preview
        </span>
      </div>

      {/* Module Tabs Bar with Real Links & Completed Badges */}
      <div className="relative flex items-center w-full min-w-0 gap-1">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll modules left"
          className="flex shrink-0 h-8 w-8 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#e7e3da] bg-white/90 text-stone-500 hover:text-stone-900 hover:border-orange-300 transition mr-1 sm:mr-1.5 shadow-2xs cursor-pointer touch-manipulation select-none"
        >
          <ChevronLeft size={16} />
        </button>

        <div
          ref={scrollRef}
          className="relative no-scrollbar flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto rounded-xl sm:rounded-2xl border border-[#e7e3da] bg-white/90 p-1 sm:p-1.5 shadow-2xs backdrop-blur-md scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden touch-pan-x"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {modules.map((mod) => {
            const isActive = mod.id === currentModuleId;
            const isCompleted = completedModuleIds.includes(mod.id);

            return (
              <Link
                key={mod.id}
                to={mod.route}
                replace
                data-active={isActive ? "true" : undefined}
                aria-current={isActive ? "page" : undefined}
                title={mod.name}
                className={`shrink-0 whitespace-nowrap rounded-lg sm:rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold transition-all duration-200 cursor-pointer min-h-[34px] sm:min-h-[38px] inline-flex items-center gap-1.5 touch-manipulation select-none ${
                  isActive
                    ? "bg-[#f97316] text-white shadow-sm shadow-orange-500/25"
                    : "text-stone-600 hover:bg-stone-100/80 hover:text-stone-900"
                }`}
              >
                <span className="whitespace-nowrap shrink-0">{mod.name}</span>
                {isCompleted && (
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold shrink-0 ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-emerald-100 text-emerald-800 border border-emerald-200/80"
                    }`}
                  >
                    <CheckCircle2 size={10} className={isActive ? "text-white" : "text-emerald-600"} />
                    <span>Done</span>
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll modules right"
          className="flex shrink-0 h-8 w-8 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-[#e7e3da] bg-white/90 text-stone-500 hover:text-stone-900 hover:border-orange-300 transition ml-1 sm:ml-1.5 shadow-2xs cursor-pointer touch-manipulation select-none"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {relatedConceptLinks.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 px-1 text-[11px] text-stone-600">
          <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-stone-500 mr-1">
            <BookOpen size={12} className="text-[#f97316]" />
            <span>Concept Deep Dives:</span>
          </span>
          {relatedConceptLinks.map((concept) => (
            <Link
              key={concept.route}
              to={concept.route}
              className="inline-flex items-center rounded-lg border border-[#e7e3da] bg-white/90 px-2.5 py-1 font-medium text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition"
            >
              {concept.title}
            </Link>
          ))}
          {conceptCategoryId && (
            <Link
              to={`/concepts/${conceptCategoryId}`}
              className="inline-flex items-center gap-0.5 rounded-lg px-2 py-1 font-semibold text-[#f97316] hover:underline"
            >
              <span>All {conceptCategoryId.replace("-", " ")} concepts</span>
              <ArrowRight size={11} />
            </Link>
          )}
        </div>
      )}

      </div>
  );
}
