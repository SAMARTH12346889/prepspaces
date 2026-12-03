import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { recordRouteNavigation } from "../services/analyticsService";
import {
  AI_INTERVIEW_PAGE,
  INTERVIEW_GUIDES,
  BRAND_INFO,
  getGuideBySlug,
} from "../data/seoContent";

const BASE_URL = "https://prepspaces.com";

// Comprehensive route SEO definitions
const routeMeta = {
  "/": {
    title: "PrepSpaces — AI Interview Practice & Technical Learning Platform",
    description: "Practice voice-based AI mock interviews across 10 engineering tracks and 216 modules. Prepare for software, AI, system design, cloud, DevOps, and CS interviews on PrepSpaces.",
    keywords: "AI Interview Practice, AI Mock Interview, PrepSpaces, Technical Interview Preparation, System Design, Operating Systems, AI Engineering",
    canonical: `${BASE_URL}/`,
  },
  "/ai-interview": {
    title: "AI Interview Practice — Free Online AI Mock Interview Platform | PrepSpaces",
    description: "Practice realistic voice-based technical AI mock interviews across 10 engineering courses and 216 modules. Get instant rubric scores (1–10), expected answer breakdowns, and structured interview reports on PrepSpaces.",
    keywords: "AI Interview Practice, Free AI Interview, AI Mock Interview, Online AI Interview Practice, AI Interview Preparation, Technical Mock Interview, AI Interview for Freshers, AI Job Interview Practice",
    canonical: `${BASE_URL}/ai-interview`,
  },
  "/about": {
    title: "About PrepSpaces — AI Interview Practice & Open Engineering Curriculum",
    description: "Learn about PrepSpaces: our mission to make rigorous systems engineering education and realistic voice-based AI mock interview practice accessible to students and engineers.",
    keywords: "About PrepSpaces, PrepSpaces AI Interview, technical interview education, computer science curriculum platform",
    canonical: `${BASE_URL}/about`,
  },
  "/guides": {
    title: "AI Interview & Technical Preparation Guides | PrepSpaces",
    description: "Original engineering interview preparation guides covering AI mock interviews, technical interview roadmaps, HR STAR answers, and CS questions for freshers.",
    keywords: "AI interview preparation guide, technical interview preparation, HR interview questions, interview questions for freshers, software engineering interview guide",
    canonical: `${BASE_URL}/guides`,
  },
  "/guides/ai-interview-preparation-guide": {
    title: "How to Prepare for an AI Mock Interview | PrepSpaces Guide",
    description: "Learn how AI interviews evaluate spoken answers, how to structure concise technical explanations for voice transcription, and how to score higher using rubric-focused practice.",
    keywords: "AI interview preparation, how to prepare for AI interview, AI mock interview tips, voice AI interview practice",
    canonical: `${BASE_URL}/guides/ai-interview-preparation-guide`,
  },
  "/guides/how-ai-mock-interviews-work": {
    title: "What Is an AI Interview? How Automated Mock Interviews Work | PrepSpaces",
    description: "Clear explanation of how AI interviews work end to end: dynamic question selection, spoken audio synthesis, speech-to-text transcription, anti-repetition guards, and rubric evaluation.",
    keywords: "what is an AI interview, how does AI interview work, automated interview evaluation, AI mock interview technology",
    canonical: `${BASE_URL}/guides/how-ai-mock-interviews-work`,
  },
  "/guides/technical-interview-preparation-roadmap": {
    title: "How to Prepare for Technical Interviews (6-Week Roadmap) | PrepSpaces",
    description: "A practical multi-domain roadmap for software, backend, cloud, and AI interviews covering OS internals, networking, system design, and AI mock interview checkpoints.",
    keywords: "how to prepare for technical interviews, technical interview preparation roadmap, software engineering study plan, system design preparation",
    canonical: `${BASE_URL}/guides/technical-interview-preparation-roadmap`,
  },
  "/guides/hr-and-behavioral-interview-questions": {
    title: "HR & Behavioral Interview Questions Guide (STAR Method) | PrepSpaces",
    description: "Learn how to answer HR and behavioral interview questions clearly using the STAR framework, quantify engineering impact, and avoid common pitfalls in fresher and experienced rounds.",
    keywords: "HR interview questions, behavioral interview questions, STAR method interview answers, job interview communication",
    canonical: `${BASE_URL}/guides/hr-and-behavioral-interview-questions`,
  },
  "/guides/interview-questions-for-freshers": {
    title: "Interview Questions for Freshers & CS Students | PrepSpaces",
    description: "Essential technical interview topics and sample questions for freshers and computer science graduates covering Operating Systems, Computer Networks, Databases, Cloud, and AI fundamentals.",
    keywords: "interview questions for freshers, AI interview for freshers, CS graduate technical interview questions, fresher job interview preparation",
    canonical: `${BASE_URL}/guides/interview-questions-for-freshers`,
  },
  "/guides/software-engineering-interview-guide": {
    title: "Software Engineering Interview Preparation Guide | PrepSpaces",
    description: "Master modern software engineering interviews covering distributed system design, reliability, cloud security, AI integration, and clear architectural communication.",
    keywords: "software engineering interview preparation, system design interview guide, software engineer mock interview, backend engineering interview",
    canonical: `${BASE_URL}/guides/software-engineering-interview-guide`,
  },
  "/interview": {
    title: "AI Technical Interview Studio — PrepSpaces",
    description: "Interactive voice-based AI mock interview studio and rubric evaluation workspace from PrepSpaces.",
    canonical: `${BASE_URL}/interview`,
    robots: "noindex, follow",
  },
  "/dashboard": {
    title: "Student Learning Progress & Course Dashboard — PrepSpaces",
    description: "Track your course progress, completed modules, and resume technical lessons across all PrepSpaces tracks.",
    canonical: `${BASE_URL}/dashboard`,
    robots: "noindex, follow",
  },
  "/login": {
    title: "Student Sign In — PrepSpaces",
    description: "Sign in to PrepSpaces with Google or email to start AI mock interviews and track your learning progress.",
    canonical: `${BASE_URL}/login`,
    robots: "noindex, follow",
  },
  "/register": {
    title: "Create Student Account — PrepSpaces",
    description: "Join PrepSpaces for free AI mock interviews and master operating systems, computer networks, system design, cloud, AI, and DevOps.",
    canonical: `${BASE_URL}/register`,
    robots: "noindex, follow",
  },
  "/privacy-policy": {
    title: "Privacy Policy — PrepSpaces",
    description: "Read the PrepSpaces Privacy Policy to learn how we protect and handle student information, Google authentication data, and learning records.",
    canonical: `${BASE_URL}/privacy-policy`,
  },
  "/terms-of-service": {
    title: "Terms of Service — PrepSpaces",
    description: "Review the PrepSpaces Terms of Service regarding student account responsibilities, educational curriculum usage, and platform terms.",
    canonical: `${BASE_URL}/terms-of-service`,
  },
  "/learning": {
    title: "Technical Systems Engineering Curriculum & Masterclasses — PrepSpaces",
    description: "Explore comprehensive university-informed preparation tracks in AI Engineering, System Design, Cloud Computing, DevOps & SRE, Operating Systems, Computer Networks, Cybersecurity, Machine Learning, Data Engineering, and Blockchain.",
    canonical: `${BASE_URL}/learning`,
  },
  "/learn": {
    title: "Technical Interview Preparation Curriculum & Courses — PrepSpaces",
    description: "Explore comprehensive, interactive preparation tracks for System Design, DevOps & SRE, Cloud Computing, and Operating Systems.",
    canonical: `${BASE_URL}/learning`,
  },
  "/learning/ai": {
    title: "Artificial Intelligence Course — Learn AI Fundamentals | PrepSpaces",
    description: "Learn Artificial Intelligence from fundamentals to advanced concepts with university-level lessons, practical projects, AI algorithms, and hands-on learning on PrepSpaces.",
    keywords: "Artificial Intelligence course, AI course online, Learn Artificial Intelligence, AI fundamentals course, Artificial Intelligence learning, AI algorithms course",
    canonical: `${BASE_URL}/learning/ai`,
  },
  "/courses/artificial-intelligence": {
    title: "Artificial Intelligence Course — Learn AI Fundamentals | PrepSpaces",
    description: "Learn Artificial Intelligence from fundamentals to advanced concepts with university-level lessons, practical projects, AI algorithms, and hands-on learning on PrepSpaces.",
    keywords: "Artificial Intelligence course, AI course online, Learn Artificial Intelligence, AI fundamentals course, Artificial Intelligence learning, AI algorithms course",
    canonical: `${BASE_URL}/learning/ai`,
  },
  "/courses/generative-ai": {
    title: "Generative AI Course — Learn GenAI & LLMs | PrepSpaces",
    description: "Master Generative AI, Large Language Models, transformers, prompt engineering, embeddings, RAG, fine-tuning, and AI application development with PrepSpaces.",
    keywords: "Generative AI course, GenAI course, Generative AI online learning, Large Language Models course, LLM course, Prompt engineering course, RAG course, Learn Generative AI",
    canonical: `${BASE_URL}/courses/generative-ai`,
  },
  "/learning/ai/generative-ai": {
    title: "Generative AI Course — Learn GenAI & LLMs | PrepSpaces",
    description: "Master Generative AI, Large Language Models, transformers, prompt engineering, embeddings, RAG, fine-tuning, and AI application development with PrepSpaces.",
    keywords: "Generative AI course, GenAI course, Generative AI online learning, Large Language Models course, LLM course, Prompt engineering course, RAG course, Learn Generative AI",
    canonical: `${BASE_URL}/courses/generative-ai`,
  },
  "/courses/backend-engineering": {
    title: "Backend Engineering Master Course | APIs, Request Lifecycle & Architecture – PrepSpaces",
    description: "Master backend engineering from server-side foundations, client-server communication, HTTP request lifecycles, and application runtimes to monolithic vs distributed architectures and clean architecture patterns.",
    keywords: "Backend Engineering Course, Learn Backend Engineering, HTTP Request Lifecycle, Client-Server Architecture, Monolith vs Microservices, Clean Architecture, Express.js Lab, PrepSpaces",
    canonical: `${BASE_URL}/courses/backend-engineering`,
  },
  "/learning/backend-engineering": {
    title: "Backend Engineering Master Course | APIs, Request Lifecycle & Architecture – PrepSpaces",
    description: "Master backend engineering from server-side foundations, client-server communication, HTTP request lifecycles, and application runtimes to monolithic vs distributed architectures and clean architecture patterns.",
    keywords: "Backend Engineering Course, Learn Backend Engineering, HTTP Request Lifecycle, Client-Server Architecture, Monolith vs Microservices, Clean Architecture, Express.js Lab, PrepSpaces",
    canonical: `${BASE_URL}/courses/backend-engineering`,
  },
  "/learning/backend-engineering/foundations": {
    title: "Module 01: Backend Engineering Foundations | PrepSpaces",
    description: "Understand how backend systems work, how applications communicate with servers, how HTTP requests are processed, and how to translate requirements into a backend architecture.",
    keywords: "Backend Engineering Foundations, Request Lifecycle, Authentication vs Authorization, Layered Architecture, Student Management System Design, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/foundations`,
  },
  "/learning/backend-engineering/http-api-design": {
    title: "Module 02: HTTP Protocol and API Design | PrepSpaces",
    description: "Master HTTP semantics (RFC 9110), methods, status codes, headers, REST vs GraphQL vs gRPC, pagination, versioning, OpenAPI 3.2.1, and contract-first API design.",
    keywords: "HTTP Protocol, API Design, REST vs GraphQL vs gRPC, OpenAPI 3.2.1, Swagger, Pagination, API Versioning, Contract-First Design, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/http-api-design`,
  },
  "/courses/backend-engineering/http-api-design": {
    title: "Module 02: HTTP Protocol and API Design | PrepSpaces",
    description: "Master HTTP semantics (RFC 9110), methods, status codes, headers, REST vs GraphQL vs gRPC, pagination, versioning, OpenAPI 3.2.1, and contract-first API design.",
    keywords: "HTTP Protocol, API Design, REST vs GraphQL vs gRPC, OpenAPI 3.2.1, Swagger, Pagination, API Versioning, Contract-First Design, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/http-api-design`,
  },
  "/learning/backend-engineering/spring-boot": {
    title: "Module 03: Java Backend Development with Spring Boot | PrepSpaces",
    description: "Build real Java 21 + Spring Boot 4.2.0 backends with Spring MVC controllers, services, Spring Data JPA repositories, dependency injection, DTOs, validation, and Clean/Hexagonal architecture.",
    keywords: "Spring Boot 4.2, Java 21 Backend, Spring MVC, Spring Data JPA, Dependency Injection, DTO vs Entity, Hexagonal Architecture, Student Management API, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/spring-boot`,
  },
  "/courses/backend-engineering/spring-boot": {
    title: "Module 03: Java Backend Development with Spring Boot | PrepSpaces",
    description: "Build real Java 21 + Spring Boot 4.2.0 backends with Spring MVC controllers, services, Spring Data JPA repositories, dependency injection, DTOs, validation, and Clean/Hexagonal architecture.",
    keywords: "Spring Boot 4.2, Java 21 Backend, Spring MVC, Spring Data JPA, Dependency Injection, DTO vs Entity, Hexagonal Architecture, Student Management API, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/spring-boot`,
  },
  "/learning/backend-engineering/database-persistence": {
    title: "Module 04: Database Engineering and Backend Persistence | PrepSpaces",
    description: "Master PostgreSQL integration, JPA/Hibernate entity relationships, ACID transactions, database constraints, N+1 query optimization, Flyway migrations, and concurrency locking.",
    keywords: "PostgreSQL, Spring Data JPA, Hibernate, N+1 Query Problem, ACID Transactions, Flyway Migrations, Optimistic Locking, Pessimistic Locking, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/database-persistence`,
  },
  "/courses/backend-engineering/database-persistence": {
    title: "Module 04: Database Engineering and Backend Persistence | PrepSpaces",
    description: "Master PostgreSQL integration, JPA/Hibernate entity relationships, ACID transactions, database constraints, N+1 query optimization, Flyway migrations, and concurrency locking.",
    keywords: "PostgreSQL, Spring Data JPA, Hibernate, N+1 Query Problem, ACID Transactions, Flyway Migrations, Optimistic Locking, Pessimistic Locking, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/database-persistence`,
  },
  "/learning/backend-engineering/auth-security": {
    title: "Module 05: Authentication and Authorization Engineering | PrepSpaces",
    description: "Build secure authentication & authorization with Spring Security, Argon2id/BCrypt password hashing, sessions, JWTs, refresh-token rotation, OAuth 2.0/OIDC (PKCE), RBAC, and permissions.",
    keywords: "Spring Security, JWT Authentication, Refresh Token Rotation, OAuth 2.0, OpenID Connect, PKCE, RBAC, Argon2id, BCrypt, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/auth-security`,
  },
  "/courses/backend-engineering/auth-security": {
    title: "Module 05: Authentication and Authorization Engineering | PrepSpaces",
    description: "Build secure authentication & authorization with Spring Security, Argon2id/BCrypt password hashing, sessions, JWTs, refresh-token rotation, OAuth 2.0/OIDC (PKCE), RBAC, and permissions.",
    keywords: "Spring Security, JWT Authentication, Refresh Token Rotation, OAuth 2.0, OpenID Connect, PKCE, RBAC, Argon2id, BCrypt, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/auth-security`,
  },
  "/learning/backend-engineering/validation-reliability": {
    title: "Module 06: API Validation, Error Handling and Reliability | PrepSpaces",
    description: "Make APIs resilient with Jakarta Bean Validation, RFC 9457 Problem Details, Idempotency-Key deduplication, Redis rate limiting, timeouts, retries, Resilience4j circuit breakers, and Transactional Outbox.",
    keywords: "API Validation, RFC 9457 Problem Details, Idempotency Key, Redis Rate Limiting, Resilience4j Circuit Breaker, Exponential Backoff Jitter, Transactional Outbox, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/validation-reliability`,
  },
  "/courses/backend-engineering/validation-reliability": {
    title: "Module 06: API Validation, Error Handling and Reliability | PrepSpaces",
    description: "Make APIs resilient with Jakarta Bean Validation, RFC 9457 Problem Details, Idempotency-Key deduplication, Redis rate limiting, timeouts, retries, Resilience4j circuit breakers, and Transactional Outbox.",
    keywords: "API Validation, RFC 9457 Problem Details, Idempotency Key, Redis Rate Limiting, Resilience4j Circuit Breaker, Exponential Backoff Jitter, Transactional Outbox, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/validation-reliability`,
  },
  "/learning/backend-engineering/caching-async-messaging": {
    title: "Module 07: Caching, Asynchronous Processing and Messaging | PrepSpaces",
    description: "Scale backends with Redis caching (Cache-Aside, TTL, invalidation), Spring @Async & @Scheduled, RabbitMQ, Kafka event-driven architecture, Retry/DLQs, and idempotent consumers.",
    keywords: "Redis Caching, Cache-Aside, Cache Invalidation, RabbitMQ, Spring AMQP, Apache Kafka, Dead-Letter Queue, Idempotent Consumer, ShedLock, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/caching-async-messaging`,
  },
  "/courses/backend-engineering/caching-async-messaging": {
    title: "Module 07: Caching, Asynchronous Processing and Messaging | PrepSpaces",
    description: "Scale backends with Redis caching (Cache-Aside, TTL, invalidation), Spring @Async & @Scheduled, RabbitMQ, Kafka event-driven architecture, Retry/DLQs, and idempotent consumers.",
    keywords: "Redis Caching, Cache-Aside, Cache Invalidation, RabbitMQ, Spring AMQP, Apache Kafka, Dead-Letter Queue, Idempotent Consumer, ShedLock, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/caching-async-messaging`,
  },
  "/learning/backend-engineering/testing-quality": {
    title: "Module 08: Backend Testing and API Quality Engineering | PrepSpaces",
    description: "Build production-grade automated test suites with JUnit 5, Mockito, MockMvc, Testcontainers PostgreSQL, Pact contract testing, Spring Security tests, k6 load testing, and JaCoCo.",
    keywords: "Backend Testing, JUnit 5, Mockito, MockMvc, Testcontainers PostgreSQL, Pact Contract Testing, k6 Load Testing, JaCoCo Coverage, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/testing-quality`,
  },
  "/courses/backend-engineering/testing-quality": {
    title: "Module 08: Backend Testing and API Quality Engineering | PrepSpaces",
    description: "Build production-grade automated test suites with JUnit 5, Mockito, MockMvc, Testcontainers PostgreSQL, Pact contract testing, Spring Security tests, k6 load testing, and JaCoCo.",
    keywords: "Backend Testing, JUnit 5, Mockito, MockMvc, Testcontainers PostgreSQL, Pact Contract Testing, k6 Load Testing, JaCoCo Coverage, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/testing-quality`,
  },
  "/learning/backend-engineering/api-security": {
    title: "Module 09: API Security Engineering | PrepSpaces",
    description: "Secure backend APIs with STRIDE threat modeling, OWASP API Top 10 defenses, BOLA/BFLA prevention, parameterized SQL, Mass Assignment DTOs, CORS, file security, Vault secrets, and OWASP ZAP.",
    keywords: "API Security, OWASP API Top 10, STRIDE Threat Modeling, BOLA, BFLA, SQL Injection Prevention, Mass Assignment, CORS Security, File Upload Security, OWASP ZAP, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/api-security`,
  },
  "/courses/backend-engineering/api-security": {
    title: "Module 09: API Security Engineering | PrepSpaces",
    description: "Secure backend APIs with STRIDE threat modeling, OWASP API Top 10 defenses, BOLA/BFLA prevention, parameterized SQL, Mass Assignment DTOs, CORS, file security, Vault secrets, and OWASP ZAP.",
    keywords: "API Security, OWASP API Top 10, STRIDE Threat Modeling, BOLA, BFLA, SQL Injection Prevention, Mass Assignment, CORS Security, File Upload Security, OWASP ZAP, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/api-security`,
  },
  "/learning/backend-engineering/production-observability": {
    title: "Module 10: Production Backend, Deployment and Observability | PrepSpaces",
    description: "Deploy and operate production backends with multi-stage non-root Docker, Flyway expand-and-contract migrations, Actuator probes, graceful shutdown, Prometheus/Grafana, OpenTelemetry, and incident response.",
    keywords: "Production Backend, Docker Multi-Stage, Flyway Migrations, Expand and Contract, Kubernetes Probes, Graceful Shutdown, Prometheus Grafana, OpenTelemetry, Incident Response, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/production-observability`,
  },
  "/courses/backend-engineering/production-observability": {
    title: "Module 10: Production Backend, Deployment and Observability | PrepSpaces",
    description: "Deploy and operate production backends with multi-stage non-root Docker, Flyway expand-and-contract migrations, Actuator probes, graceful shutdown, Prometheus/Grafana, OpenTelemetry, and incident response.",
    keywords: "Production Backend, Docker Multi-Stage, Flyway Migrations, Expand and Contract, Kubernetes Probes, Graceful Shutdown, Prometheus Grafana, OpenTelemetry, Incident Response, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/production-observability`,
  },
  "/learning/backend-engineering/capstone-project": {
    title: "Module 11: Capstone — Production-Ready Learning Platform API | PrepSpaces",
    description: "Design, build, test, secure, deploy, and document a complete modular monolith Learning Platform API with Java 21, Spring Boot, PostgreSQL, Flyway, Redis, RabbitMQ Outbox, OpenAPI, and Testcontainers.",
    keywords: "Backend Engineering Capstone, Spring Boot Modular Monolith, Transactional Outbox, Redis Cache-Aside, Distributed Rate Limiting, Testcontainers, OpenAPI Swagger, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/capstone-project`,
  },
  "/courses/backend-engineering/capstone-project": {
    title: "Module 11: Capstone — Production-Ready Learning Platform API | PrepSpaces",
    description: "Design, build, test, secure, deploy, and document a complete modular monolith Learning Platform API with Java 21, Spring Boot, PostgreSQL, Flyway, Redis, RabbitMQ Outbox, OpenAPI, and Testcontainers.",
    keywords: "Backend Engineering Capstone, Spring Boot Modular Monolith, Transactional Outbox, Redis Cache-Aside, Distributed Rate Limiting, Testcontainers, OpenAPI Swagger, PrepSpaces",
    canonical: `${BASE_URL}/learning/backend-engineering/capstone-project`,
  },
  "/courses/frontend-engineering": {
    title: "Frontend Engineering Master Course | Web Architecture, Browsers & Modern UI – PrepSpaces",
    description: "Master frontend engineering from web architecture, HTTP/HTTPS, DNS, and browser rendering pipelines (DOM, CSSOM, Render Tree, Layout, Paint) to developer tools and Git workflows.",
    keywords: "Frontend Engineering Course, Web Architecture, HTTP Request Lifecycle, DNS, Browser Rendering, DOM, CSSOM, Render Tree, DevTools, PrepSpaces",
    canonical: `${BASE_URL}/courses/frontend-engineering`,
  },
  "/learning/frontend-engineering": {
    title: "Frontend Engineering Master Course | Web Architecture, Browsers & Modern UI – PrepSpaces",
    description: "Master frontend engineering from web architecture, HTTP/HTTPS, DNS, and browser rendering pipelines (DOM, CSSOM, Render Tree, Layout, Paint) to developer tools and Git workflows.",
    keywords: "Frontend Engineering Course, Web Architecture, HTTP Request Lifecycle, DNS, Browser Rendering, DOM, CSSOM, Render Tree, DevTools, PrepSpaces",
    canonical: `${BASE_URL}/courses/frontend-engineering`,
  },
  "/learning/frontend-engineering/web-architecture-foundations": {
    title: "Module 01: Web Architecture and Frontend Engineering Foundations | PrepSpaces",
    description: "Understand the complete journey from a browser request to the rendered webpage: internet protocols, client-server architecture, HTTP/HTTPS, DNS, CDNs, DOM, CSSOM, Render Tree, DevTools, and Git.",
    keywords: "Web Architecture, Frontend Engineering Foundations, DOM, CSSOM, Render Tree, Reflow, Repaint, HTTP HTTPS, DNS, Browser DevTools, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/web-architecture-foundations`,
  },
  "/learning/data-analytics": {
    title: "DA M1: Introduction to Data Analytics & Business Intelligence | PrepSpaces",
    description: "Master Data Analytics and Business Intelligence: four types of analytics, 8-stage Business Analytics Lifecycle, KPIs, industry case studies, and practical performance investigation.",
    keywords: "Data Analytics, Business Intelligence, Descriptive Diagnostic Predictive Prescriptive Analytics, Business Analytics Lifecycle, KPIs, ROAS, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics`,
  },
  "/courses/data-analytics": {
    title: "DA M1: Introduction to Data Analytics & Business Intelligence | PrepSpaces",
    description: "Master Data Analytics and Business Intelligence: four types of analytics, 8-stage Business Analytics Lifecycle, KPIs, industry case studies, and practical performance investigation.",
    keywords: "Data Analytics, Business Intelligence, Descriptive Diagnostic Predictive Prescriptive Analytics, Business Analytics Lifecycle, KPIs, ROAS, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics`,
  },
  "/learning/data-science": {
    title: "DS01: Statistical Thinking & Data Analysis | PrepSpaces",
    description: "Master Statistical Thinking and Data Analysis: formulating statistical questions, populations and samples, measurement scales, observational vs experimental studies, bias, and claim evaluation.",
    keywords: "Statistical Thinking, Data Analysis, Data Science, PPDAC, Measurement Scales, Observational Studies, Experimental Studies, Bias, Confounding, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science`,
  },
  "/courses/data-science": {
    title: "DS01: Statistical Thinking & Data Analysis | PrepSpaces",
    description: "Master Statistical Thinking and Data Analysis: formulating statistical questions, populations and samples, measurement scales, observational vs experimental studies, bias, and claim evaluation.",
    keywords: "Statistical Thinking, Data Analysis, Data Science, PPDAC, Measurement Scales, Observational Studies, Experimental Studies, Bias, Confounding, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science`,
  },
  "/learning/data-science/data-quality-statistical-preprocessing": {
    title: "DS02: Data Quality & Statistical Preprocessing | PrepSpaces",
    description: "Master Data Quality and Statistical Preprocessing: six quality dimensions, MCAR/MAR/MNAR missingness, imputation, measurement errors, outlier detection (IQR, Z-score, MAD), transformations, and validation.",
    keywords: "Data Quality, Statistical Preprocessing, MCAR MAR MNAR, Imputation, Outlier Detection, IQR, Z-score, Modified Z-score, Box-Cox, Yeo-Johnson, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/data-quality-statistical-preprocessing`,
  },
  "/learning/data-science/exploratory-data-analysis-descriptive-statistics": {
    title: "DS03: Exploratory Data Analysis & Descriptive Statistics | PrepSpaces",
    description: "Master Exploratory Data Analysis and Descriptive Statistics: univariate, bivariate, and multivariate EDA, central tendency, dispersion, quantiles, skewness, kurtosis, covariance, correlation, and robust statistics.",
    keywords: "Exploratory Data Analysis, Descriptive Statistics, Univariate Bivariate Multivariate, Mean Median Mode, Variance Standard Deviation, Skewness Kurtosis, Pearson Spearman Correlation, MAD, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/exploratory-data-analysis-descriptive-statistics`,
  },
  "/learning/data-science/statistical-visualization-analytical-interpretation": {
    title: "DS04: Statistical Visualization & Analytical Interpretation | PrepSpaces",
    description: "Master Statistical Visualization and Analytical Interpretation: histograms, KDE, ECDF, boxplots, violin plots, scatterplots, Q-Q plots, correlation heatmaps, confidence intervals, and graphical integrity.",
    keywords: "Statistical Visualization, Histograms, KDE, ECDF, Boxplots, Violin Plots, Q-Q Plots, Correlation Heatmaps, Confidence Intervals, Misleading Charts, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/statistical-visualization-analytical-interpretation`,
  },
  "/learning/data-science/probability-theory-random-variables": {
    title: "DS05: Probability Theory & Random Variables | PrepSpaces",
    description: "Master Probability Theory and Random Variables: Kolmogorov axioms, permutations and combinations, conditional probability, Bayes' theorem, PMF, PDF, CDF, expectation, variance, joint distributions, and Monte Carlo simulations.",
    keywords: "Probability Theory, Random Variables, Kolmogorov Axioms, Permutations, Combinations, Conditional Probability, Bayes Theorem, PMF PDF CDF, Joint Probability, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/probability-theory-random-variables`,
  },
  "/learning/data-science/probability-distributions-statistical-simulation": {
    title: "DS06: Probability Distributions & Statistical Simulation | PrepSpaces",
    description: "Master Probability Distributions and Statistical Simulation: Bernoulli, Binomial, Geometric, Poisson, Uniform, Normal, Exponential, Gamma, Beta, Chi-square, Student's t, F, Law of Large Numbers, Central Limit Theorem, and Monte Carlo.",
    keywords: "Probability Distributions, Statistical Simulation, Binomial Poisson Normal Exponential Gamma, Law of Large Numbers, Central Limit Theorem, Monte Carlo Simulation, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/probability-distributions-statistical-simulation`,
  },
  "/learning/data-science/sampling-theory-estimation-confidence-intervals": {
    title: "DS07: Sampling Theory, Estimation & Confidence Intervals | PrepSpaces",
    description: "Master Sampling Theory, Estimation, and Confidence Intervals: probability sampling, sampling bias, standard error, unbiasedness/consistency/efficiency/MSE, MLE, Method of Moments, z/t/Wilson confidence intervals, and sample size determination.",
    keywords: "Sampling Theory, Stratified Cluster Sampling, Sampling Bias, Standard Error, Maximum Likelihood Estimation, Method of Moments, Confidence Intervals, Sample Size Determination, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/sampling-theory-estimation-confidence-intervals`,
  },
  "/learning/data-science/hypothesis-testing-statistical-decision-making": {
    title: "DS08: Hypothesis Testing & Statistical Decision-Making | PrepSpaces",
    description: "Master Hypothesis Testing and Statistical Decision-Making: null/alternative hypotheses, p-values, Type I/II errors, statistical power, Cohen's d, z-tests, t-tests, ANOVA, multiple testing corrections, and chi-square goodness-of-fit.",
    keywords: "Hypothesis Testing, P-values, Statistical Power, Type I Type II Error, Cohen's d, Welch t-test, Paired t-test, ANOVA, Bonferroni Benjamini-Hochberg, Chi-square Goodness-of-Fit, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/hypothesis-testing-statistical-decision-making`,
  },
  "/learning/data-science/experimental-design-ab-testing": {
    title: "DS09: Experimental Design & A/B Testing | PrepSpaces",
    description: "Master Experimental Design and A/B Testing: randomization, blocking, factorial designs, repeated-measures, ATE/ITT, MDE and sample size planning, sequential testing, SRM, and CUPED.",
    keywords: "Experimental Design, AB Testing, Randomization, Factorial Design, Interaction Effects, Minimum Detectable Effect, Sample Ratio Mismatch, Intent-to-Treat, CUPED, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/experimental-design-ab-testing`,
  },
  "/learning/data-science/causal-inference-observational-studies": {
    title: "DS10: Causal Inference & Observational Studies | PrepSpaces",
    description: "Master Causal Inference and Observational Studies: potential outcomes, DAGs and backdoor criterion, regression standardization, propensity score matching and IPTW, instrumental variables (2SLS/LATE), Difference-in-Differences, Regression Discontinuity, and sensitivity analysis.",
    keywords: "Causal Inference, Observational Studies, Potential Outcomes, DAGs, Propensity Score Matching, IPTW, Instrumental Variables, Difference-in-Differences, Regression Discontinuity, Sensitivity Analysis, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/causal-inference-observational-studies`,
  },
  "/learning/data-science/regression-analysis-generalized-linear-models": {
    title: "DS11: Regression Analysis & Generalized Linear Models | PrepSpaces",
    description: "Master Regression Analysis and Generalized Linear Models: simple and multiple linear regression, OLS and Gauss-Markov, residual diagnostics and VIF, interaction effects, logistic regression, Poisson regression, and the unified GLM framework.",
    keywords: "Regression Analysis, Generalized Linear Models, OLS, Multiple Linear Regression, VIF Multicollinearity, Logistic Regression, Odds Ratio, Poisson Regression, Logit Link, IRLS, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/regression-analysis-generalized-linear-models`,
  },
  "/learning/data-science/nonparametric-robust-statistical-methods": {
    title: "DS12: Nonparametric & Robust Statistical Methods | PrepSpaces",
    description: "Master Nonparametric and Robust Statistical Methods: Sign test, Mann-Whitney U, Wilcoxon signed-rank, Kruskal-Wallis, Friedman test, permutation tests, MAD, Huber and Theil-Sen regression, Spearman and Kendall rank correlation.",
    keywords: "Nonparametric Statistics, Robust Statistics, Mann-Whitney U, Wilcoxon Signed-Rank, Kruskal-Wallis, Friedman Test, Permutation Test, MAD, Theil-Sen Regression, Spearman Kendall, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/nonparametric-robust-statistical-methods`,
  },
  "/learning/data-science/multivariate-categorical-data-analysis": {
    title: "DS13: Multivariate & Categorical Data Analysis | PrepSpaces",
    description: "Master Multivariate and Categorical Data Analysis: Contingency tables, Chi-square, Fisher's exact test, Cramér's V, Odds Ratios, One/Two-Way/Repeated ANOVA, ANCOVA, MANOVA, Partial Correlation, PCA, and Factor Analysis.",
    keywords: "Multivariate Statistics, Categorical Data Analysis, Chi-Square, Fisher Exact, Odds Ratio, ANOVA, ANCOVA, MANOVA, PCA, Factor Analysis, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/multivariate-categorical-data-analysis`,
  },
  "/learning/data-science/time-series-analysis-statistical-forecasting": {
    title: "DS14: Time Series Analysis & Statistical Forecasting | PrepSpaces",
    description: "Master Time Series Analysis and Statistical Forecasting: Trend & seasonality decomposition, STL, ADF & KPSS stationarity, ACF/PACF, exponential smoothing, ARIMA & SARIMA, prediction intervals, and leakage-free backtesting.",
    keywords: "Time Series Analysis, Statistical Forecasting, ARIMA, SARIMA, Exponential Smoothing, Holt-Winters, STL Decomposition, Stationarity, ADF KPSS, Backtesting, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/time-series-analysis-statistical-forecasting`,
  },
  "/learning/data-science/bayesian-statistics-computational-inference": {
    title: "DS15: Bayesian Statistics & Computational Inference | PrepSpaces",
    description: "Master Bayesian Statistics and Computational Inference: Bayes' theorem, conjugate priors, credible intervals, ROPE & Bayes factors, hierarchical partial pooling, HMC/NUTS MCMC, R-hat/ESS diagnostics, PyMC, and PSIS-LOO.",
    keywords: "Bayesian Statistics, MCMC, PyMC, ArviZ, Hierarchical Models, Conjugate Priors, Credible Intervals, Bayes Factor, NUTS, LOO-CV, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/bayesian-statistics-computational-inference`,
  },
  "/learning/data-science/monte-carlo-simulation-reproducible-research": {
    title: "DS16: Monte Carlo Methods, Simulation & Reproducible Research | PrepSpaces",
    description: "Master Monte Carlo Methods, Simulation & Reproducible Research: PRNGs & SeedSequence, Monte Carlo integration, variance reduction, bootstrap resampling, simulation studies, uncertainty propagation, sensitivity analysis, and numerical stability.",
    keywords: "Monte Carlo Simulation, Variance Reduction, Antithetic Variates, Control Variates, Importance Sampling, Bootstrap, Simulation Study, Uncertainty Propagation, Reproducible Research, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-science/monte-carlo-simulation-reproducible-research`,
  },
  "/learning/data-analytics/business-problem-solving-kpi-frameworks": {
    title: "DA M2: Business Problem Solving, Metrics & KPI Frameworks | PrepSpaces",
    description: "Master business problem formulation, stakeholder briefs, SMART goals, OKRs, KPI trees, KPI dictionaries, North Star Metrics, Balanced Scorecards, and ShopSphere analytics.",
    keywords: "Business Problem Solving, KPI Frameworks, SMART Goals, OKRs, KPI Tree, KPI Dictionary, North Star Metric, Balanced Scorecard, CLV, CAC, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/business-problem-solving-kpi-frameworks`,
  },
  "/courses/data-analytics/business-problem-solving-kpi-frameworks": {
    title: "DA M2: Business Problem Solving, Metrics & KPI Frameworks | PrepSpaces",
    description: "Master business problem formulation, stakeholder briefs, SMART goals, OKRs, KPI trees, KPI dictionaries, North Star Metrics, Balanced Scorecards, and ShopSphere analytics.",
    keywords: "Business Problem Solving, KPI Frameworks, SMART Goals, OKRs, KPI Tree, KPI Dictionary, North Star Metric, Balanced Scorecard, CLV, CAC, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/business-problem-solving-kpi-frameworks`,
  },
  "/learning/data-analytics/data-fundamentals-sources-collection": {
    title: "DA M3: Data Fundamentals, Sources & Collection | PrepSpaces",
    description: "Master structured, semi-structured, and unstructured data, granularity, primary/foreign keys, measurement scales, OLTP vs. OLAP, CSV/Excel/JSON, metadata, sampling, and Source Inventory.",
    keywords: "Data Fundamentals, Structured Semi-Structured Unstructured Data, Granularity, Primary Key, Foreign Key, Nominal Ordinal Interval Ratio, OLTP OLAP, Sampling, Source Inventory, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-fundamentals-sources-collection`,
  },
  "/courses/data-analytics/data-fundamentals-sources-collection": {
    title: "DA M3: Data Fundamentals, Sources & Collection | PrepSpaces",
    description: "Master structured, semi-structured, and unstructured data, granularity, primary/foreign keys, measurement scales, OLTP vs. OLAP, CSV/Excel/JSON, metadata, sampling, and Source Inventory.",
    keywords: "Data Fundamentals, Structured Semi-Structured Unstructured Data, Granularity, Primary Key, Foreign Key, Nominal Ordinal Interval Ratio, OLTP OLAP, Sampling, Source Inventory, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-fundamentals-sources-collection`,
  },
  "/learning/data-analytics/data-quality-governance-privacy-ethics": {
    title: "DA M4: Data Quality, Governance, Privacy & Ethics | PrepSpaces",
    description: "Master data quality dimensions, profiling, scorecards, governance roles, lineage, privacy & India's DPDP Act, analytical bias, fairness, correlation vs. causation, and CIA security.",
    keywords: "Data Quality, Data Governance, Data Privacy, DPDP Act, Data Profiling, Quality Scorecard, Data Lineage, Analytical Bias, Correlation vs Causation, CIA Triad, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-quality-governance-privacy-ethics`,
  },
  "/courses/data-analytics/data-quality-governance-privacy-ethics": {
    title: "DA M4: Data Quality, Governance, Privacy & Ethics | PrepSpaces",
    description: "Master data quality dimensions, profiling, scorecards, governance roles, lineage, privacy & India's DPDP Act, analytical bias, fairness, correlation vs. causation, and CIA security.",
    keywords: "Data Quality, Data Governance, Data Privacy, DPDP Act, Data Profiling, Quality Scorecard, Data Lineage, Analytical Bias, Correlation vs Causation, CIA Triad, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-quality-governance-privacy-ethics`,
  },
  "/learning/data-analytics/excel-for-data-analysis": {
    title: "DA M5: Excel for Data Analysis | PrepSpaces",
    description: "Master Excel Tables, cell references, IF/IFS/AND/OR, text & date functions, conditional formatting, XLOOKUP/VLOOKUP/INDEX-MATCH, SUMIFS/COUNTIFS, and ShopSphere sales dashboard.",
    keywords: "Excel for Data Analysis, Excel Tables, XLOOKUP, VLOOKUP, INDEX MATCH, SUMIFS, COUNTIFS, Data Validation, Conditional Formatting, Data Cleaning, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/excel-for-data-analysis`,
  },
  "/courses/data-analytics/excel-for-data-analysis": {
    title: "DA M5: Excel for Data Analysis | PrepSpaces",
    description: "Master Excel Tables, cell references, IF/IFS/AND/OR, text & date functions, conditional formatting, XLOOKUP/VLOOKUP/INDEX-MATCH, SUMIFS/COUNTIFS, and ShopSphere sales dashboard.",
    keywords: "Excel for Data Analysis, Excel Tables, XLOOKUP, VLOOKUP, INDEX MATCH, SUMIFS, COUNTIFS, Data Validation, Conditional Formatting, Data Cleaning, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/excel-for-data-analysis`,
  },
  "/learning/data-analytics/advanced-excel-pivot-tables-dashboards": {
    title: "DA M6: Advanced Excel, Pivot Tables & Spreadsheet Dashboards | PrepSpaces",
    description: "Master dynamic arrays (UNIQUE, SORT, FILTER, LET), PivotTables, PivotCharts, Slicers, Timelines, Power Query (Append & Merge), What-If Analysis, Solver, forecasting, and interactive dashboards.",
    keywords: "Advanced Excel, PivotTables, PivotCharts, Slicers, Timelines, Power Query, Dynamic Arrays, What-If Analysis, Goal Seek, Solver, FORECAST.ETS, Excel Dashboard, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/advanced-excel-pivot-tables-dashboards`,
  },
  "/courses/data-analytics/advanced-excel-pivot-tables-dashboards": {
    title: "DA M6: Advanced Excel, Pivot Tables & Spreadsheet Dashboards | PrepSpaces",
    description: "Master dynamic arrays (UNIQUE, SORT, FILTER, LET), PivotTables, PivotCharts, Slicers, Timelines, Power Query (Append & Merge), What-If Analysis, Solver, forecasting, and interactive dashboards.",
    keywords: "Advanced Excel, PivotTables, PivotCharts, Slicers, Timelines, Power Query, Dynamic Arrays, What-If Analysis, Goal Seek, Solver, FORECAST.ETS, Excel Dashboard, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/advanced-excel-pivot-tables-dashboards`,
  },
  "/learning/data-analytics/statistics-probability-for-data-analysts": {
    title: "DA M7: Statistics & Probability for Data Analysts | PrepSpaces",
    description: "Master descriptive statistics, dispersion, IQR & Z-scores, histograms, box plots, skewness, conditional probability, Bayes' theorem, Normal/Binomial/Poisson distributions, and CLT.",
    keywords: "Statistics for Data Analysts, Descriptive Statistics, Variance, Standard Deviation, IQR, Bayes Theorem, Normal Binomial Poisson, Central Limit Theorem, Standard Error, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/statistics-probability-for-data-analysts`,
  },
  "/courses/data-analytics/statistics-probability-for-data-analysts": {
    title: "DA M7: Statistics & Probability for Data Analysts | PrepSpaces",
    description: "Master descriptive statistics, dispersion, IQR & Z-scores, histograms, box plots, skewness, conditional probability, Bayes' theorem, Normal/Binomial/Poisson distributions, and CLT.",
    keywords: "Statistics for Data Analysts, Descriptive Statistics, Variance, Standard Deviation, IQR, Bayes Theorem, Normal Binomial Poisson, Central Limit Theorem, Standard Error, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/statistics-probability-for-data-analysts`,
  },
  "/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation": {
    title: "DA M8: Statistical Inference, Hypothesis Testing & Experimentation | PrepSpaces",
    description: "Master confidence intervals, standard errors, p-values, Type I/II errors, statistical power, t-tests, chi-square tests, ANOVA, experimental design, and A/B testing.",
    keywords: "Statistical Inference, Confidence Intervals, Hypothesis Testing, P-Values, T-Test, Chi-Square, ANOVA, Experimental Design, A/B Testing, Sample Ratio Mismatch, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation`,
  },
  "/courses/data-analytics/statistical-inference-hypothesis-testing-experimentation": {
    title: "DA M8: Statistical Inference, Hypothesis Testing & Experimentation | PrepSpaces",
    description: "Master confidence intervals, standard errors, p-values, Type I/II errors, statistical power, t-tests, chi-square tests, ANOVA, experimental design, and A/B testing.",
    keywords: "Statistical Inference, Confidence Intervals, Hypothesis Testing, P-Values, T-Test, Chi-Square, ANOVA, Experimental Design, A/B Testing, Sample Ratio Mismatch, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/statistical-inference-hypothesis-testing-experimentation`,
  },
  "/learning/data-analytics/sql-fundamentals-for-data-analysts": {
    title: "DA M9: SQL Fundamentals for Data Analysts | PrepSpaces",
    description: "Master relational databases, PostgreSQL data types, SELECT, DISTINCT, WHERE, LIKE/ILIKE, IN, BETWEEN, NULL handling, CASE, aggregates, GROUP BY, HAVING, and retail SQL analysis.",
    keywords: "SQL Fundamentals, PostgreSQL, Relational Database, SELECT, WHERE, GROUP BY, HAVING, CASE, NULL Three-Valued Logic, Primary Key, Foreign Key, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/sql-fundamentals-for-data-analysts`,
  },
  "/courses/data-analytics/sql-fundamentals-for-data-analysts": {
    title: "DA M9: SQL Fundamentals for Data Analysts | PrepSpaces",
    description: "Master relational databases, PostgreSQL data types, SELECT, DISTINCT, WHERE, LIKE/ILIKE, IN, BETWEEN, NULL handling, CASE, aggregates, GROUP BY, HAVING, and retail SQL analysis.",
    keywords: "SQL Fundamentals, PostgreSQL, Relational Database, SELECT, WHERE, GROUP BY, HAVING, CASE, NULL Three-Valued Logic, Primary Key, Foreign Key, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/sql-fundamentals-for-data-analysts`,
  },
  "/learning/data-analytics/sql-joins-subqueries-business-data-analysis": {
    title: "DA M10: SQL Joins, Subqueries & Business Data Analysis | PrepSpaces",
    description: "Master multi-table SQL JOINs, join fanout prevention, scalar and correlated subqueries, CTEs, conditional aggregation, date/string analysis, payment reconciliation, and PostgreSQL performance.",
    keywords: "SQL Joins, INNER JOIN, LEFT JOIN, Join Fanout, CTE, Subqueries, EXISTS, PostgreSQL, Data Reconciliation, EXPLAIN ANALYZE, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/sql-joins-subqueries-business-data-analysis`,
  },
  "/courses/data-analytics/sql-joins-subqueries-business-data-analysis": {
    title: "DA M10: SQL Joins, Subqueries & Business Data Analysis | PrepSpaces",
    description: "Master multi-table SQL JOINs, join fanout prevention, scalar and correlated subqueries, CTEs, conditional aggregation, date/string analysis, payment reconciliation, and PostgreSQL performance.",
    keywords: "SQL Joins, INNER JOIN, LEFT JOIN, Join Fanout, CTE, Subqueries, EXISTS, PostgreSQL, Data Reconciliation, EXPLAIN ANALYZE, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/sql-joins-subqueries-business-data-analysis`,
  },
  "/learning/data-analytics/advanced-sql-analytical-querying": {
    title: "DA M11: Advanced SQL & Analytical Querying | PrepSpaces",
    description: "Master PostgreSQL window functions, ROW_NUMBER/RANK/DENSE_RANK, NTILE, LAG/LEAD, running totals, moving averages, MoM/YoY trends, cohort retention, churn, funnels, RFM segmentation, EXPLAIN ANALYZE, and views.",
    keywords: "Window Functions, OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, Cohort Analysis, Customer Churn, Conversion Funnel, RFM Analysis, PostgreSQL, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/advanced-sql-analytical-querying`,
  },
  "/courses/data-analytics/advanced-sql-analytical-querying": {
    title: "DA M11: Advanced SQL & Analytical Querying | PrepSpaces",
    description: "Master PostgreSQL window functions, ROW_NUMBER/RANK/DENSE_RANK, NTILE, LAG/LEAD, running totals, moving averages, MoM/YoY trends, cohort retention, churn, funnels, RFM segmentation, EXPLAIN ANALYZE, and views.",
    keywords: "Window Functions, OVER, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, Cohort Analysis, Customer Churn, Conversion Funnel, RFM Analysis, PostgreSQL, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/advanced-sql-analytical-querying`,
  },
  "/learning/data-analytics/python-programming-essentials-for-analysts": {
    title: "DA M12: Python Programming Essentials for Analysts | PrepSpaces",
    description: "Master Python 3, Jupyter Notebook, data types, Decimal currency math, lists, tuples, sets, dictionaries, functions, comprehensions, exception handling, CSV/JSON/Excel files, virtual environments, and automated transaction analysis.",
    keywords: "Python for Data Analysts, Jupyter Notebook, Decimal, Lists, Dictionaries, Comprehensions, Exception Handling, CSV, JSON, openpyxl, Virtual Environments, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/python-programming-essentials-for-analysts`,
  },
  "/courses/data-analytics/python-programming-essentials-for-analysts": {
    title: "DA M12: Python Programming Essentials for Analysts | PrepSpaces",
    description: "Master Python 3, Jupyter Notebook, data types, Decimal currency math, lists, tuples, sets, dictionaries, functions, comprehensions, exception handling, CSV/JSON/Excel files, virtual environments, and automated transaction analysis.",
    keywords: "Python for Data Analysts, Jupyter Notebook, Decimal, Lists, Dictionaries, Comprehensions, Exception Handling, CSV, JSON, openpyxl, Virtual Environments, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/python-programming-essentials-for-analysts`,
  },
  "/learning/data-analytics/numpy-pandas-data-manipulation": {
    title: "DA M13: NumPy, Pandas & Data Manipulation | PrepSpaces",
    description: "Master NumPy ndarrays, vectorization, broadcasting, pandas Series and DataFrames, CSV/Excel/JSON ingestion, missing values, deduplication, .str/.dt cleaning, GroupBy, validated merges, pivot/melt reshaping, and multi-file retail integration.",
    keywords: "NumPy, pandas, DataFrame, Series, Vectorization, Broadcasting, Data Cleaning, GroupBy, merge validate, pivot_table, melt, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/numpy-pandas-data-manipulation`,
  },
  "/courses/data-analytics/numpy-pandas-data-manipulation": {
    title: "DA M13: NumPy, Pandas & Data Manipulation | PrepSpaces",
    description: "Master NumPy ndarrays, vectorization, broadcasting, pandas Series and DataFrames, CSV/Excel/JSON ingestion, missing values, deduplication, .str/.dt cleaning, GroupBy, validated merges, pivot/melt reshaping, and multi-file retail integration.",
    keywords: "NumPy, pandas, DataFrame, Series, Vectorization, Broadcasting, Data Cleaning, GroupBy, merge validate, pivot_table, melt, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/numpy-pandas-data-manipulation`,
  },
  "/learning/data-analytics/exploratory-data-analysis-data-visualization-python": {
    title: "DA M14: Exploratory Data Analysis & Data Visualization with Python | PrepSpaces",
    description: "Master the 8-step EDA workflow, univariate & multivariate distributions, Pearson/Spearman/Kendall correlation, Simpson's paradox, Matplotlib, Seaborn, Plotly Express, time-series exploration, and evidence-supported EDA reporting.",
    keywords: "Exploratory Data Analysis, EDA, Matplotlib, Seaborn, Plotly Express, Correlation, Simpson's Paradox, Box Plot, Histogram, Time-Series, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/exploratory-data-analysis-data-visualization-python`,
  },
  "/courses/data-analytics/exploratory-data-analysis-data-visualization-python": {
    title: "DA M14: Exploratory Data Analysis & Data Visualization with Python | PrepSpaces",
    description: "Master the 8-step EDA workflow, univariate & multivariate distributions, Pearson/Spearman/Kendall correlation, Simpson's paradox, Matplotlib, Seaborn, Plotly Express, time-series exploration, and evidence-supported EDA reporting.",
    keywords: "Exploratory Data Analysis, EDA, Matplotlib, Seaborn, Plotly Express, Correlation, Simpson's Paradox, Box Plot, Histogram, Time-Series, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/exploratory-data-analysis-data-visualization-python`,
  },
  "/learning/data-analytics/business-analytics-techniques-forecasting": {
    title: "DA M15: Business Analytics Techniques & Forecasting | PrepSpaces",
    description: "Master moving averages, exponential smoothing (SES, Holt, Holt-Winters), simple & multiple linear regression, LINE residual diagnostics, logistic odds ratios, RFM, CLV, chronological forecast evaluation, and scenario/sensitivity analysis.",
    keywords: "Business Analytics, Forecasting, Exponential Smoothing, Holt-Winters, Linear Regression, Logistic Regression, RFM, CLV, MAE, RMSE, MAPE, Scenario Analysis, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/business-analytics-techniques-forecasting`,
  },
  "/courses/data-analytics/business-analytics-techniques-forecasting": {
    title: "DA M15: Business Analytics Techniques & Forecasting | PrepSpaces",
    description: "Master moving averages, exponential smoothing (SES, Holt, Holt-Winters), simple & multiple linear regression, LINE residual diagnostics, logistic odds ratios, RFM, CLV, chronological forecast evaluation, and scenario/sensitivity analysis.",
    keywords: "Business Analytics, Forecasting, Exponential Smoothing, Holt-Winters, Linear Regression, Logistic Regression, RFM, CLV, MAE, RMSE, MAPE, Scenario Analysis, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/business-analytics-techniques-forecasting`,
  },
  "/learning/data-analytics/business-intelligence-architecture-analytics-systems": {
    title: "DA M16: Business Intelligence Architecture & Analytics Systems | PrepSpaces",
    description: "Master BI architecture, OLTP vs. OLAP, data warehouses/marts/lakes, managed self-service BI, ETL vs. ELT, CDC, batch vs. streaming, semantic layers, star schemas, metadata, data lineage, and governance.",
    keywords: "BI Architecture, OLTP, OLAP, Data Warehouse, Data Mart, Data Lake, ETL, ELT, Semantic Layer, Star Schema, Data Lineage, Data Governance, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/business-intelligence-architecture-analytics-systems`,
  },
  "/courses/data-analytics/business-intelligence-architecture-analytics-systems": {
    title: "DA M16: Business Intelligence Architecture & Analytics Systems | PrepSpaces",
    description: "Master BI architecture, OLTP vs. OLAP, data warehouses/marts/lakes, managed self-service BI, ETL vs. ELT, CDC, batch vs. streaming, semantic layers, star schemas, metadata, data lineage, and governance.",
    keywords: "BI Architecture, OLTP, OLAP, Data Warehouse, Data Mart, Data Lake, ETL, ELT, Semantic Layer, Star Schema, Data Lineage, Data Governance, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/business-intelligence-architecture-analytics-systems`,
  },
  "/learning/data-analytics/dimensional-modeling-analytical-data-design": {
    title: "DA M17: Dimensional Modeling & Analytical Data Design | PrepSpaces",
    description: "Master fact and dimension tables, fact grain, star vs. snowflake schemas, transactional & snapshot fact tables, surrogate keys, SCD Type 2, role-playing DimDate, DAX measures, and retail star schema design.",
    keywords: "Dimensional Modeling, Star Schema, Snowflake Schema, Fact Table, Dimension Table, Grain, Surrogate Key, SCD Type 2, Role-Playing Dimension, DAX Measures, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/dimensional-modeling-analytical-data-design`,
  },
  "/courses/data-analytics/dimensional-modeling-analytical-data-design": {
    title: "DA M17: Dimensional Modeling & Analytical Data Design | PrepSpaces",
    description: "Master fact and dimension tables, fact grain, star vs. snowflake schemas, transactional & snapshot fact tables, surrogate keys, SCD Type 2, role-playing DimDate, DAX measures, and retail star schema design.",
    keywords: "Dimensional Modeling, Star Schema, Snowflake Schema, Fact Table, Dimension Table, Grain, Surrogate Key, SCD Type 2, Role-Playing Dimension, DAX Measures, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/dimensional-modeling-analytical-data-design`,
  },
  "/learning/data-analytics/data-preparation-transformation-power-query": {
    title: "DA M18: Data Preparation & Transformation with Power Query | PrepSpaces",
    description: "Master Power Query and M language in Excel and Power BI: connecting files/folders/databases, profiling data quality, locale & text IDs, Append/Merge, Pivot/Unpivot, parameters, query folding, and RetailPro consolidation.",
    keywords: "Power Query, M Language, Append Queries, Merge Queries, Unpivot, Query Folding, Column Quality, Using Locale, Excel, Power BI, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-preparation-transformation-power-query`,
  },
  "/courses/data-analytics/data-preparation-transformation-power-query": {
    title: "DA M18: Data Preparation & Transformation with Power Query | PrepSpaces",
    description: "Master Power Query and M language in Excel and Power BI: connecting files/folders/databases, profiling data quality, locale & text IDs, Append/Merge, Pivot/Unpivot, parameters, query folding, and RetailPro consolidation.",
    keywords: "Power Query, M Language, Append Queries, Merge Queries, Unpivot, Query Folding, Column Quality, Using Locale, Excel, Power BI, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-preparation-transformation-power-query`,
  },
  "/learning/data-analytics/power-bi-fundamentals-data-connectivity": {
    title: "DA M19: Power BI Fundamentals & Data Connectivity | PrepSpaces",
    description: "Master Power BI Desktop (.pbix), Service, Mobile, On-Premises Data Gateways, Import vs. DirectQuery vs. Dual vs. Live modes, data refresh, credentials, privacy levels, workspaces, and 4-source retail connectivity.",
    keywords: "Power BI Desktop, Power BI Service, Import Mode, DirectQuery, Dual Mode, Data Gateway, Semantic Model, Workspaces, Refresh, Credentials, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-fundamentals-data-connectivity`,
  },
  "/courses/data-analytics/power-bi-fundamentals-data-connectivity": {
    title: "DA M19: Power BI Fundamentals & Data Connectivity | PrepSpaces",
    description: "Master Power BI Desktop (.pbix), Service, Mobile, On-Premises Data Gateways, Import vs. DirectQuery vs. Dual vs. Live modes, data refresh, credentials, privacy levels, workspaces, and 4-source retail connectivity.",
    keywords: "Power BI Desktop, Power BI Service, Import Mode, DirectQuery, Dual Mode, Data Gateway, Semantic Model, Workspaces, Refresh, Credentials, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-fundamentals-data-connectivity`,
  },
  "/learning/data-analytics/power-bi-data-modeling-relationships": {
    title: "DA M20: Power BI Data Modeling & Relationships | PrepSpaces",
    description: "Master Power BI semantic models, fact & dimension tables, grain, star schemas, 1:* cardinality, single vs. bidirectional filtering, USERELATIONSHIP(), DAX DimDate tables, hierarchies, measures vs. calculated columns, and VertiPaq optimization.",
    keywords: "Power BI Data Modeling, Star Schema, Cardinality, Cross-Filter Direction, USERELATIONSHIP, DimDate, Measures, Calculated Columns, High Cardinality, VertiPaq, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-data-modeling-relationships`,
  },
  "/courses/data-analytics/power-bi-data-modeling-relationships": {
    title: "DA M20: Power BI Data Modeling & Relationships | PrepSpaces",
    description: "Master Power BI semantic models, fact & dimension tables, grain, star schemas, 1:* cardinality, single vs. bidirectional filtering, USERELATIONSHIP(), DAX DimDate tables, hierarchies, measures vs. calculated columns, and VertiPaq optimization.",
    keywords: "Power BI Data Modeling, Star Schema, Cardinality, Cross-Filter Direction, USERELATIONSHIP, DimDate, Measures, Calculated Columns, High Cardinality, VertiPaq, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-data-modeling-relationships`,
  },
  "/learning/data-analytics/dax-fundamentals-business-calculations": {
    title: "DA M21: DAX Fundamentals & Business Calculations | PrepSpaces",
    description: "Master DAX syntax, calculated columns vs. measures, row & filter context, CALCULATE, FILTER, KEEPFILTERS, SUMX/AVERAGEX, DISTINCTCOUNT, RELATED/RELATEDTABLE, VAR/RETURN, context transition, and dynamic KPIs.",
    keywords: "DAX, Data Analysis Expressions, CALCULATE, FILTER, SUMX, DISTINCTCOUNT, RELATED, RELATEDTABLE, VAR RETURN, Context Transition, Power BI, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/dax-fundamentals-business-calculations`,
  },
  "/courses/data-analytics/dax-fundamentals-business-calculations": {
    title: "DA M21: DAX Fundamentals & Business Calculations | PrepSpaces",
    description: "Master DAX syntax, calculated columns vs. measures, row & filter context, CALCULATE, FILTER, KEEPFILTERS, SUMX/AVERAGEX, DISTINCTCOUNT, RELATED/RELATEDTABLE, VAR/RETURN, context transition, and dynamic KPIs.",
    keywords: "DAX, Data Analysis Expressions, CALCULATE, FILTER, SUMX, DISTINCTCOUNT, RELATED, RELATEDTABLE, VAR RETURN, Context Transition, Power BI, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/dax-fundamentals-business-calculations`,
  },
  "/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations": {
    title: "DA M22: Advanced DAX, Time Intelligence & Analytical Calculations | PrepSpaces",
    description: "Master ALL/ALLEXCEPT/ALLSELECTED/REMOVEFILTERS, Time Intelligence (MTD, QTD, YTD, Indian FY, MoM, YoY), rolling & cumulative totals, RANKX, dynamic segmentation, Budget vs. Actual, semi-additive inventory, and DAX Studio.",
    keywords: "Advanced DAX, Time Intelligence, ALLSELECTED, ALLEXCEPT, REMOVEFILTERS, DATESYTD, DATEADD, RANKX, Budget Variance, Semi-Additive, DAX Studio, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations`,
  },
  "/courses/data-analytics/advanced-dax-time-intelligence-analytical-calculations": {
    title: "DA M22: Advanced DAX, Time Intelligence & Analytical Calculations | PrepSpaces",
    description: "Master ALL/ALLEXCEPT/ALLSELECTED/REMOVEFILTERS, Time Intelligence (MTD, QTD, YTD, Indian FY, MoM, YoY), rolling & cumulative totals, RANKX, dynamic segmentation, Budget vs. Actual, semi-additive inventory, and DAX Studio.",
    keywords: "Advanced DAX, Time Intelligence, ALLSELECTED, ALLEXCEPT, REMOVEFILTERS, DATESYTD, DATEADD, RANKX, Budget Variance, Semi-Additive, DAX Studio, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/advanced-dax-time-intelligence-analytical-calculations`,
  },
  "/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design": {
    title: "DA M23: Power BI Data Visualization, Reports & Dashboard Design | PrepSpaces",
    description: "Master Power BI visual analytics, chart selection, conditional formatting, Sync Slicers, Cross-Filtering, Drill-Through, Report Page Tooltips, Bookmarks, Dynamic Titles, Field Parameters, Decomposition Tree, Accessibility, and Report QA.",
    keywords: "Power BI Visualization, Dashboard Design, Report Page Tooltip, Drill-Through, Field Parameters, Bookmarks, Conditional Formatting, Decomposition Tree, Accessibility, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design`,
  },
  "/courses/data-analytics/power-bi-data-visualization-reports-dashboard-design": {
    title: "DA M23: Power BI Data Visualization, Reports & Dashboard Design | PrepSpaces",
    description: "Master Power BI visual analytics, chart selection, conditional formatting, Sync Slicers, Cross-Filtering, Drill-Through, Report Page Tooltips, Bookmarks, Dynamic Titles, Field Parameters, Decomposition Tree, Accessibility, and Report QA.",
    keywords: "Power BI Visualization, Dashboard Design, Report Page Tooltip, Drill-Through, Field Parameters, Bookmarks, Conditional Formatting, Decomposition Tree, Accessibility, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-data-visualization-reports-dashboard-design`,
  },
  "/learning/data-analytics/power-bi-service-deployment-security-administration": {
    title: "DA M24: Power BI Service, Deployment, Security & Administration | PrepSpaces",
    description: "Master Power BI Service workspaces, Admin/Member/Contributor/Viewer roles, Apps & Audiences, Gateways, Scheduled Refresh, Dynamic RLS, OLS, Deployment Pipelines, Endorsement, and PL-300 prep.",
    keywords: "Power BI Service, Workspace Roles, Power BI Apps, Data Gateway, Scheduled Refresh, Row-Level Security, Object-Level Security, Deployment Pipelines, PL-300, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-service-deployment-security-administration`,
  },
  "/courses/data-analytics/power-bi-service-deployment-security-administration": {
    title: "DA M24: Power BI Service, Deployment, Security & Administration | PrepSpaces",
    description: "Master Power BI Service workspaces, Admin/Member/Contributor/Viewer roles, Apps & Audiences, Gateways, Scheduled Refresh, Dynamic RLS, OLS, Deployment Pipelines, Endorsement, and PL-300 prep.",
    keywords: "Power BI Service, Workspace Roles, Power BI Apps, Data Gateway, Scheduled Refresh, Row-Level Security, Object-Level Security, Deployment Pipelines, PL-300, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/power-bi-service-deployment-security-administration`,
  },
  "/learning/data-analytics/tableau-modern-bi-ecosystem": {
    title: "DA M25: Tableau & Modern BI Ecosystem | PrepSpaces",
    description: "Master Tableau Desktop, Live vs. Hyper Extracts, Discrete vs. Continuous pills, Calculated Fields, Table Calculations, Order of Operations, FIXED/INCLUDE/EXCLUDE LODs, Dashboard Actions, Looker Studio, and BI platform selection.",
    keywords: "Tableau Desktop, LOD Expressions, FIXED INCLUDE EXCLUDE, Table Calculations, Dashboard Actions, Looker Studio, Power BI vs Tableau, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/tableau-modern-bi-ecosystem`,
  },
  "/courses/data-analytics/tableau-modern-bi-ecosystem": {
    title: "DA M25: Tableau & Modern BI Ecosystem | PrepSpaces",
    description: "Master Tableau Desktop, Live vs. Hyper Extracts, Discrete vs. Continuous pills, Calculated Fields, Table Calculations, Order of Operations, FIXED/INCLUDE/EXCLUDE LODs, Dashboard Actions, Looker Studio, and BI platform selection.",
    keywords: "Tableau Desktop, LOD Expressions, FIXED INCLUDE EXCLUDE, Table Calculations, Dashboard Actions, Looker Studio, Power BI vs Tableau, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/tableau-modern-bi-ecosystem`,
  },
  "/learning/data-analytics/industry-specific-business-functional-analytics": {
    title: "DA M26: Industry-Specific Business & Functional Analytics | PrepSpaces",
    description: "Apply analytics across Marketing, Sales, Customer (RFM/CLV), Product (Funnels/Cohorts), Finance (P&L/Variance), Operations (TAT/SLA), Supply Chain, HR, Healthcare, and E-Commerce.",
    keywords: "Marketing Analytics, Sales Pipeline, RFM, CLV, Cohort Analysis, P&L Variance, Supply Chain Analytics, HR Analytics, Healthcare Analytics, E-Commerce Analytics, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/industry-specific-business-functional-analytics`,
  },
  "/courses/data-analytics/industry-specific-business-functional-analytics": {
    title: "DA M26: Industry-Specific Business & Functional Analytics | PrepSpaces",
    description: "Apply analytics across Marketing, Sales, Customer (RFM/CLV), Product (Funnels/Cohorts), Finance (P&L/Variance), Operations (TAT/SLA), Supply Chain, HR, Healthcare, and E-Commerce.",
    keywords: "Marketing Analytics, Sales Pipeline, RFM, CLV, Cohort Analysis, P&L Variance, Supply Chain Analytics, HR Analytics, Healthcare Analytics, E-Commerce Analytics, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/industry-specific-business-functional-analytics`,
  },
  "/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics": {
    title: "DA M27: Data Storytelling, Decision Intelligence & AI-Assisted Analytics | PrepSpaces",
    description: "Master executive storytelling (SCQA, Pyramid, What-So What-Now What), ROI/Payback/NPV, Decision Trees (EMV), Linear Optimization, Monte Carlo simulation, and responsible AI validation.",
    keywords: "Data Storytelling, Decision Intelligence, ROI NPV Payback, Decision Trees, Monte Carlo, Linear Programming, AI Hallucination Validation, Responsible AI, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics`,
  },
  "/courses/data-analytics/data-storytelling-decision-intelligence-ai-analytics": {
    title: "DA M27: Data Storytelling, Decision Intelligence & AI-Assisted Analytics | PrepSpaces",
    description: "Master executive storytelling (SCQA, Pyramid, What-So What-Now What), ROI/Payback/NPV, Decision Trees (EMV), Linear Optimization, Monte Carlo simulation, and responsible AI validation.",
    keywords: "Data Storytelling, Decision Intelligence, ROI NPV Payback, Decision Trees, Monte Carlo, Linear Programming, AI Hallucination Validation, Responsible AI, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/data-storytelling-decision-intelligence-ai-analytics`,
  },
  "/learning/data-analytics/capstone-projects-portfolio-professional-readiness": {
    title: "DA M28: Capstone Projects, Portfolio & Professional Readiness | PrepSpaces",
    description: "Complete 3 end-to-end Data Analytics & BI Capstones (Enterprise Sales BI, E-Commerce Customer/Product Analytics, Executive Decision Intelligence), GitHub portfolio, case studies, SQL/Python/DAX interviews, and PL-300 prep.",
    keywords: "Data Analytics Capstone, GitHub Portfolio, Case Studies, SQL Interview, Python Interview, Power BI DAX Interview, PL-300 Prep, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/capstone-projects-portfolio-professional-readiness`,
  },
  "/courses/data-analytics/capstone-projects-portfolio-professional-readiness": {
    title: "DA M28: Capstone Projects, Portfolio & Professional Readiness | PrepSpaces",
    description: "Complete 3 end-to-end Data Analytics & BI Capstones (Enterprise Sales BI, E-Commerce Customer/Product Analytics, Executive Decision Intelligence), GitHub portfolio, case studies, SQL/Python/DAX interviews, and PL-300 prep.",
    keywords: "Data Analytics Capstone, GitHub Portfolio, Case Studies, SQL Interview, Python Interview, Power BI DAX Interview, PL-300 Prep, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-analytics/capstone-projects-portfolio-professional-readiness`,
  },
  "/learning/frontend-engineering/semantic-html": {
    title: "Module 02: Semantic HTML and Modern Document Engineering | PrepSpaces",
    description: "Master semantic HTML5 landmarks, document outlines, multimedia & responsive images, accessible forms & Constraint Validation API, accessible tables, Open Graph/SEO metadata, and WCAG.",
    keywords: "Semantic HTML5, Document Engineering, HTML Forms, Constraint Validation API, Accessible Tables, Open Graph, Canonical URL, WCAG Accessibility, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/semantic-html`,
  },
  "/courses/frontend-engineering/semantic-html": {
    title: "Module 02: Semantic HTML and Modern Document Engineering | PrepSpaces",
    description: "Master semantic HTML5 landmarks, document outlines, multimedia & responsive images, accessible forms & Constraint Validation API, accessible tables, Open Graph/SEO metadata, and WCAG.",
    keywords: "Semantic HTML5, Document Engineering, HTML Forms, Constraint Validation API, Accessible Tables, Open Graph, Canonical URL, WCAG Accessibility, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/semantic-html`,
  },
  "/learning/frontend-engineering/css-engineering-layout": {
    title: "Module 03: CSS Engineering and Modern Layout Systems | PrepSpaces",
    description: "Master CSS3 cascade layers, specificity, box model, positioning & stacking contexts, Flexbox, CSS Grid, fluid clamp() typography, container queries, animations, BEM/ITCSS, and CSS Modules.",
    keywords: "CSS3 Engineering, Flexbox, CSS Grid, Cascade Layers, Box Model, Stacking Context, Container Queries, Design Tokens, CSS Modules, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/css-engineering-layout`,
  },
  "/courses/frontend-engineering/css-engineering-layout": {
    title: "Module 03: CSS Engineering and Modern Layout Systems | PrepSpaces",
    description: "Master CSS3 cascade layers, specificity, box model, positioning & stacking contexts, Flexbox, CSS Grid, fluid clamp() typography, container queries, animations, BEM/ITCSS, and CSS Modules.",
    keywords: "CSS3 Engineering, Flexbox, CSS Grid, Cascade Layers, Box Model, Stacking Context, Container Queries, Design Tokens, CSS Modules, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/css-engineering-layout`,
  },
  "/learning/frontend-engineering/responsive-accessibility-ui": {
    title: "Module 04: Responsive Design, Accessibility and UI Engineering | PrepSpaces",
    description: "Engineer mobile-first & adaptive interfaces, media & container queries, WCAG 2.2 accessibility, keyboard focus management, ARIA patterns, design tokens, and reusable UI components.",
    keywords: "Responsive Design, Mobile-First, Container Queries, WCAG 2.2, Keyboard Accessibility, ARIA, Design Systems, Design Tokens, Reusable UI Components, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/responsive-accessibility-ui`,
  },
  "/courses/frontend-engineering/responsive-accessibility-ui": {
    title: "Module 04: Responsive Design, Accessibility and UI Engineering | PrepSpaces",
    description: "Engineer mobile-first & adaptive interfaces, media & container queries, WCAG 2.2 accessibility, keyboard focus management, ARIA patterns, design tokens, and reusable UI components.",
    keywords: "Responsive Design, Mobile-First, Container Queries, WCAG 2.2, Keyboard Accessibility, ARIA, Design Systems, Design Tokens, Reusable UI Components, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/responsive-accessibility-ui`,
  },
  "/learning/frontend-engineering/modern-javascript": {
    title: "Module 05: Modern JavaScript for Web Applications | PrepSpaces",
    description: "Master JavaScript engines, event loop, closures, arrays/objects/ES modules, DOM manipulation, event delegation, error handling, OOP & functional patterns, memory management, and vanilla JS apps.",
    keywords: "Modern JavaScript, ECMAScript, Event Loop, Closures, DOM Manipulation, Event Delegation, ES Modules, Functional Programming, Memory Management, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/modern-javascript`,
  },
  "/courses/frontend-engineering/modern-javascript": {
    title: "Module 05: Modern JavaScript for Web Applications | PrepSpaces",
    description: "Master JavaScript engines, event loop, closures, arrays/objects/ES modules, DOM manipulation, event delegation, error handling, OOP & functional patterns, memory management, and vanilla JS apps.",
    keywords: "Modern JavaScript, ECMAScript, Event Loop, Closures, DOM Manipulation, Event Delegation, ES Modules, Functional Programming, Memory Management, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/modern-javascript`,
  },
  "/learning/frontend-engineering/browser-apis-async": {
    title: "Module 06: Browser APIs, Asynchronous Programming and Web Integration | PrepSpaces",
    description: "Master Promises, Async/Await, Fetch API, REST & CORS integration, JSON transformation, LocalStorage/SessionStorage/IndexedDB, WebSockets, File/Media APIs, and AbortController timeouts/retries.",
    keywords: "Browser APIs, Asynchronous JavaScript, Fetch API, Promises, IndexedDB, WebSockets, AbortController, File API, MediaDevices, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/browser-apis-async`,
  },
  "/courses/frontend-engineering/browser-apis-async": {
    title: "Module 06: Browser APIs, Asynchronous Programming and Web Integration | PrepSpaces",
    description: "Master Promises, Async/Await, Fetch API, REST & CORS integration, JSON transformation, LocalStorage/SessionStorage/IndexedDB, WebSockets, File/Media APIs, and AbortController timeouts/retries.",
    keywords: "Browser APIs, Asynchronous JavaScript, Fetch API, Promises, IndexedDB, WebSockets, AbortController, File API, MediaDevices, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/browser-apis-async`,
  },
  "/learning/frontend-engineering/typescript-scalable-frontend": {
    title: "Module 07: TypeScript for Scalable Frontend Applications | PrepSpaces",
    description: "Master TypeScript static type checking, type inference & erasure, unknown vs any, interfaces, unions & intersections, generics, keyof, discriminated unions, and runtime API validation.",
    keywords: "TypeScript, Frontend Engineering, Interfaces, Generics, Discriminated Unions, Type Narrowing, keyof, React TSX, Zod Runtime Validation, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/typescript-scalable-frontend`,
  },
  "/courses/frontend-engineering/typescript-scalable-frontend": {
    title: "Module 07: TypeScript for Scalable Frontend Applications | PrepSpaces",
    description: "Master TypeScript static type checking, type inference & erasure, unknown vs any, interfaces, unions & intersections, generics, keyof, discriminated unions, and runtime API validation.",
    keywords: "TypeScript, Frontend Engineering, Interfaces, Generics, Discriminated Unions, Type Narrowing, keyof, React TSX, Zod Runtime Validation, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/typescript-scalable-frontend`,
  },
  "/learning/frontend-engineering/react-fundamentals": {
    title: "Module 08: React Fundamentals and Component Engineering | PrepSpaces",
    description: "Master React component architecture, Vite, JSX, one-way props, immutable useState, controlled forms, Rules of Hooks, useEffect synchronization, useRef, lifecycle, and custom Hooks.",
    keywords: "React Fundamentals, Vite, JSX, Props, useState, useEffect, useRef, Custom Hooks, Component Lifecycle, TypeScript React, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/react-fundamentals`,
  },
  "/courses/frontend-engineering/react-fundamentals": {
    title: "Module 08: React Fundamentals and Component Engineering | PrepSpaces",
    description: "Master React component architecture, Vite, JSX, one-way props, immutable useState, controlled forms, Rules of Hooks, useEffect synchronization, useRef, lifecycle, and custom Hooks.",
    keywords: "React Fundamentals, Vite, JSX, Props, useState, useEffect, useRef, Custom Hooks, Component Lifecycle, TypeScript React, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/react-fundamentals`,
  },
  "/learning/frontend-engineering/advanced-react": {
    title: "Module 09: Advanced React, Application Architecture and State Management | PrepSpaces",
    description: "Master React rendering & reconciliation, component composition, Context API, useReducer, useMemo, useCallback, React Router nested & protected routes, code splitting, Error Boundaries, and feature-based architecture.",
    keywords: "Advanced React, Reconciliation, Context API, useReducer, useMemo, useCallback, React Router, Protected Routes, Error Boundaries, Code Splitting, Feature Architecture, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/advanced-react`,
  },
  "/courses/frontend-engineering/advanced-react": {
    title: "Module 09: Advanced React, Application Architecture and State Management | PrepSpaces",
    description: "Master React rendering & reconciliation, component composition, Context API, useReducer, useMemo, useCallback, React Router nested & protected routes, code splitting, Error Boundaries, and feature-based architecture.",
    keywords: "Advanced React, Reconciliation, Context API, useReducer, useMemo, useCallback, React Router, Protected Routes, Error Boundaries, Code Splitting, Feature Architecture, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/advanced-react`,
  },
  "/learning/frontend-engineering/frontend-data-engineering": {
    title: "Module 10: Frontend Data Engineering, Forms and API Integration | PrepSpaces",
    description: "Master REST API service layers, TanStack Query server-state caching & optimistic updates, pagination & debounced search, Zod + React Hook Form validation, authentication-aware clients, upload progress, and WebSockets.",
    keywords: "Frontend Data Engineering, REST API Integration, TanStack Query, React Query, Zod, React Hook Form, Optimistic Updates, File Upload Progress, WebSockets, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-data-engineering`,
  },
  "/courses/frontend-engineering/frontend-data-engineering": {
    title: "Module 10: Frontend Data Engineering, Forms and API Integration | PrepSpaces",
    description: "Master REST API service layers, TanStack Query server-state caching & optimistic updates, pagination & debounced search, Zod + React Hook Form validation, authentication-aware clients, upload progress, and WebSockets.",
    keywords: "Frontend Data Engineering, REST API Integration, TanStack Query, React Query, Zod, React Hook Form, Optimistic Updates, File Upload Progress, WebSockets, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-data-engineering`,
  },
  "/learning/frontend-engineering/nextjs-architecture": {
    title: "Module 11: Next.js and Modern Web Application Architecture | PrepSpaces",
    description: "Master Next.js App Router, Server vs Client Components, SSR, SSG, ISR, Cache Components, hydration, streaming & Suspense, dynamic Metadata SEO, next/image & next/font, error boundaries, and production deployment.",
    keywords: "Next.js, App Router, Server Components, Client Components, SSR, SSG, ISR, Hydration, Streaming, Suspense, Metadata API, Deployment, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/nextjs-architecture`,
  },
  "/courses/frontend-engineering/nextjs-architecture": {
    title: "Module 11: Next.js and Modern Web Application Architecture | PrepSpaces",
    description: "Master Next.js App Router, Server vs Client Components, SSR, SSG, ISR, Cache Components, hydration, streaming & Suspense, dynamic Metadata SEO, next/image & next/font, error boundaries, and production deployment.",
    keywords: "Next.js, App Router, Server Components, Client Components, SSR, SSG, ISR, Hydration, Streaming, Suspense, Metadata API, Deployment, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/nextjs-architecture`,
  },
  "/learning/frontend-engineering/frontend-testing-quality": {
    title: "Module 12: Frontend Testing and Quality Engineering | PrepSpaces",
    description: "Master Vitest unit testing, React Testing Library, hooks & form testing, MSW API mocking, Playwright E2E & cross-browser testing, axe-core accessibility audits, visual regression snapshots, coverage thresholds, and GitHub Actions CI.",
    keywords: "Frontend Testing, Vitest, React Testing Library, MSW, Playwright, Cross-Browser Testing, Accessibility Testing, axe-core, Visual Regression, Coverage, CI, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-testing-quality`,
  },
  "/courses/frontend-engineering/frontend-testing-quality": {
    title: "Module 12: Frontend Testing and Quality Engineering | PrepSpaces",
    description: "Master Vitest unit testing, React Testing Library, hooks & form testing, MSW API mocking, Playwright E2E & cross-browser testing, axe-core accessibility audits, visual regression snapshots, coverage thresholds, and GitHub Actions CI.",
    keywords: "Frontend Testing, Vitest, React Testing Library, MSW, Playwright, Cross-Browser Testing, Accessibility Testing, axe-core, Visual Regression, Coverage, CI, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-testing-quality`,
  },
  "/learning/frontend-engineering/frontend-performance-security-seo": {
    title: "Module 13: Frontend Performance, Web Security and Technical SEO | PrepSpaces",
    description: "Master Critical Rendering Path, bundle optimization, code splitting, Core Web Vitals (LCP, INP, CLS), RUM, STRIDE threat modeling, XSS, CSRF, CSP, HttpOnly sessions, CORS, dependency security, and Technical & JavaScript SEO.",
    keywords: "Frontend Performance, Core Web Vitals, LCP, INP, CLS, Web Security, XSS, CSRF, CSP, CORS, Technical SEO, JSON-LD, JavaScript SEO, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-performance-security-seo`,
  },
  "/courses/frontend-engineering/frontend-performance-security-seo": {
    title: "Module 13: Frontend Performance, Web Security and Technical SEO | PrepSpaces",
    description: "Master Critical Rendering Path, bundle optimization, code splitting, Core Web Vitals (LCP, INP, CLS), RUM, STRIDE threat modeling, XSS, CSRF, CSP, HttpOnly sessions, CORS, dependency security, and Technical & JavaScript SEO.",
    keywords: "Frontend Performance, Core Web Vitals, LCP, INP, CLS, Web Security, XSS, CSRF, CSP, CORS, Technical SEO, JSON-LD, JavaScript SEO, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-performance-security-seo`,
  },
  "/learning/frontend-engineering/frontend-production-capstone": {
    title: "Module 14: Frontend Production Engineering and Industry Capstone | PrepSpaces",
    description: "Master Vite production builds, CI/CD, Cloudflare Pages & Vercel deployment, CDN caching, Sentry monitoring, PWAs, Service Workers, Micro-Frontends, i18n, refactoring, and the Production-Ready LMS Industry Capstone.",
    keywords: "Frontend Production Engineering, Vite, CI/CD, Cloudflare Pages, Vercel, PWA, Service Workers, Micro-Frontends, i18n, Industry Capstone, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-production-capstone`,
  },
  "/courses/frontend-engineering/frontend-production-capstone": {
    title: "Module 14: Frontend Production Engineering and Industry Capstone | PrepSpaces",
    description: "Master Vite production builds, CI/CD, Cloudflare Pages & Vercel deployment, CDN caching, Sentry monitoring, PWAs, Service Workers, Micro-Frontends, i18n, refactoring, and the Production-Ready LMS Industry Capstone.",
    keywords: "Frontend Production Engineering, Vite, CI/CD, Cloudflare Pages, Vercel, PWA, Service Workers, Micro-Frontends, i18n, Industry Capstone, PrepSpaces",
    canonical: `${BASE_URL}/learning/frontend-engineering/frontend-production-capstone`,
  },
  "/courses/machine-learning": {
    title: "Machine Learning Master Course | 24 Modules: Scikit-learn, XGBoost, Optuna & Capstone – PrepSpaces",
    description: "Master machine learning from environment configuration, data preparation, NumPy, Pandas, EDA, regression, classification, ensembles (XGBoost, LightGBM), SVM, clustering, PCA, time series, Bayesian ML, Optuna, SHAP, and real-world capstone interview defense.",
    keywords: "Machine Learning Course, Learn Machine Learning, Scikit-learn, Python ML, XGBoost, LightGBM, Random Forest, Feature Engineering, Optuna, SHAP, Time Series Forecasting, ML Capstone, PrepSpaces",
    canonical: `${BASE_URL}/courses/machine-learning`,
  },
  "/learning/machine-learning": {
    title: "Machine Learning Master Course | 24 Modules: Scikit-learn, XGBoost, Optuna & Capstone – PrepSpaces",
    description: "Master machine learning from environment configuration, data preparation, NumPy, Pandas, EDA, regression, classification, ensembles (XGBoost, LightGBM), SVM, clustering, PCA, time series, Bayesian ML, Optuna, SHAP, and real-world capstone interview defense.",
    keywords: "Machine Learning Course, Learn Machine Learning, Scikit-learn, Python ML, XGBoost, LightGBM, Random Forest, Feature Engineering, Optuna, SHAP, Time Series Forecasting, ML Capstone, PrepSpaces",
    canonical: `${BASE_URL}/courses/machine-learning`,
  },
  "/learning/machine-learning/intro": {
    title: "Module 1: Machine Learning Environment & Workflow | PrepSpaces",
    description: "Configure a reliable ML development environment: Python virtual environments, local Jupyter vs Google Colab, project structure, dataset formats (CSV, JSON, Parquet), Scikit-learn architecture, and reproducibility.",
    keywords: "Machine Learning Environment, Scikit-learn Architecture, Estimators, Transformers, Predictors, Pipelines, Parquet vs CSV, Joblib, Reproducibility, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/intro`,
  },
  "/learning/machine-learning/numpy": {
    title: "Module 2: Numerical Computing with NumPy | PrepSpaces",
    description: "Master NumPy for machine learning: ndarray memory representation, strides, advanced slicing, broadcasting mechanics, vectorization, matrix algebra, linear algebra, and ML math formulas.",
    keywords: "NumPy Course, NumPy for Machine Learning, ndarray architecture, NumPy Strides, Broadcasting rules, Vectorization vs Loops, Matrix Multiplication @, np.linalg, Machine Learning Mathematics, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/numpy`,
  },
  "/courses/machine-learning/numpy": {
    title: "Module 2: Numerical Computing with NumPy | PrepSpaces",
    description: "Master NumPy for machine learning: ndarray memory representation, strides, advanced slicing, broadcasting mechanics, vectorization, matrix algebra, linear algebra, and ML math formulas.",
    keywords: "NumPy Course, NumPy for Machine Learning, ndarray architecture, NumPy Strides, Broadcasting rules, Vectorization vs Loops, Matrix Multiplication @, np.linalg, Machine Learning Mathematics, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/numpy`,
  },
  "/learning/machine-learning/pandas": {
    title: "Module 3: Data Analysis & Manipulation with Pandas | PrepSpaces",
    description: "Master Pandas for machine learning: Series & DataFrame architectures, indexing (loc/iloc/query), missing-value imputation, deduplication, GroupBy aggregations, relational joins, pivot tables, chunk streaming, and IQR outlier detection.",
    keywords: "Pandas Course, Learn Pandas, Series vs DataFrame, Data Cleaning, Missing Value Imputation, Pandas GroupBy, Relational Merge, Pivot Tables, Large Dataset Processing, IQR Outliers, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/pandas`,
  },
  "/courses/machine-learning/pandas": {
    title: "Module 3: Data Analysis & Manipulation with Pandas | PrepSpaces",
    description: "Master Pandas for machine learning: Series & DataFrame architectures, indexing (loc/iloc/query), missing-value imputation, deduplication, GroupBy aggregations, relational joins, pivot tables, chunk streaming, and IQR outlier detection.",
    keywords: "Pandas Course, Learn Pandas, Series vs DataFrame, Data Cleaning, Missing Value Imputation, Pandas GroupBy, Relational Merge, Pivot Tables, Large Dataset Processing, IQR Outliers, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/pandas`,
  },
  "/learning/machine-learning/eda": {
    title: "Module 4: Exploratory Data Analysis & Visualization | PrepSpaces",
    description: "Master exploratory data analysis for machine learning: 9-step EDA methodology, univariate distribution shapes, skewness, bivariate scatter regressions, Pearson vs Spearman correlation matrices, FacetGrids, Matplotlib & Seaborn, IQR vs Z-score outlier detection, and leakage prevention.",
    keywords: "Exploratory Data Analysis Course, EDA Machine Learning, Seaborn, Matplotlib, Pearson Correlation, Spearman Rank, Skewness, Kurtosis, IQR Outliers, Z-Score Outlier, LOWESS Regression, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/eda`,
  },
  "/courses/machine-learning/eda": {
    title: "Module 4: Exploratory Data Analysis & Visualization | PrepSpaces",
    description: "Master exploratory data analysis for machine learning: 9-step EDA methodology, univariate distribution shapes, skewness, bivariate scatter regressions, Pearson vs Spearman correlation matrices, FacetGrids, Matplotlib & Seaborn, IQR vs Z-score outlier detection, and leakage prevention.",
    keywords: "Exploratory Data Analysis Course, EDA Machine Learning, Seaborn, Matplotlib, Pearson Correlation, Spearman Rank, Skewness, Kurtosis, IQR Outliers, Z-Score Outlier, LOWESS Regression, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/eda`,
  },
  "/learning/machine-learning/regression": {
    title: "Module 5: Regression Analysis & Linear Models | PrepSpaces",
    description: "Master regression analysis and linear models for machine learning: simple vs multiple linear regression, Ordinary Least Squares (OLS), normal equations, Gauss-Markov assumptions, residual diagnostics, VIF multicollinearity, Scikit-learn pipelines, and Statsmodels inference.",
    keywords: "Regression Analysis Course, Linear Regression Machine Learning, Ordinary Least Squares, OLS Normal Equation, Residual Diagnostics, Homoscedasticity, Multicollinearity VIF, Scikit-learn LinearRegression, Statsmodels OLS, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/regression`,
  },
  "/courses/machine-learning/regression": {
    title: "Module 5: Regression Analysis & Linear Models | PrepSpaces",
    description: "Master regression analysis and linear models for machine learning: simple vs multiple linear regression, Ordinary Least Squares (OLS), normal equations, Gauss-Markov assumptions, residual diagnostics, VIF multicollinearity, Scikit-learn pipelines, and Statsmodels inference.",
    keywords: "Regression Analysis Course, Linear Regression Machine Learning, Ordinary Least Squares, OLS Normal Equation, Residual Diagnostics, Homoscedasticity, Multicollinearity VIF, Scikit-learn LinearRegression, Statsmodels OLS, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/regression`,
  },
  "/learning/machine-learning/advanced-regression": {
    title: "Module 6: Advanced Regression & Regularization | PrepSpaces",
    description: "Master advanced regression techniques: polynomial feature modeling, SciPy nonlinear regression, Ridge L2 regularization, Lasso L1 feature selection, Elastic Net, VIF multicollinearity diagnostics, K-fold cross-validation, and the bias-variance tradeoff.",
    keywords: "Advanced Regression Course, Regularization Machine Learning, Ridge Regression L2, Lasso Regression L1, Elastic Net, PolynomialFeatures, Bias-Variance Tradeoff, VIF Multicollinearity, Recursive Feature Elimination RFE, GridSearchCV, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/advanced-regression`,
  },
  "/courses/machine-learning/advanced-regression": {
    title: "Module 6: Advanced Regression & Regularization | PrepSpaces",
    description: "Master advanced regression techniques: polynomial feature modeling, SciPy nonlinear regression, Ridge L2 regularization, Lasso L1 feature selection, Elastic Net, VIF multicollinearity diagnostics, K-fold cross-validation, and the bias-variance tradeoff.",
    keywords: "Advanced Regression Course, Regularization Machine Learning, Ridge Regression L2, Lasso Regression L1, Elastic Net, PolynomialFeatures, Bias-Variance Tradeoff, VIF Multicollinearity, Recursive Feature Elimination RFE, GridSearchCV, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/advanced-regression`,
  },
  "/learning/machine-learning/classification": {
    title: "Module 7: Classification & Logistic Regression | PrepSpaces",
    description: "Master classification and logistic regression in machine learning: binary and multiclass classification, sigmoid function, log-odds logit, decision boundaries, log-loss cross-entropy, softmax, One-vs-Rest, One-vs-One, decision thresholds, precision-recall tradeoffs, ROC-AUC, imbalanced data, and Scikit-learn pipelines.",
    keywords: "Classification Machine Learning, Logistic Regression, Sigmoid Function, Log-Loss, Cross-Entropy, Softmax Regression, One-vs-Rest OvR, One-vs-One OvO, Decision Boundaries, Classification Thresholds, Precision Recall F1, ROC-AUC, SMOTE Imbalanced Classification, Scikit-learn LogisticRegression, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/classification`,
  },
  "/courses/machine-learning/classification": {
    title: "Module 7: Classification & Logistic Regression | PrepSpaces",
    description: "Master classification and logistic regression in machine learning: binary and multiclass classification, sigmoid function, log-odds logit, decision boundaries, log-loss cross-entropy, softmax, One-vs-Rest, One-vs-One, decision thresholds, precision-recall tradeoffs, ROC-AUC, imbalanced data, and Scikit-learn pipelines.",
    keywords: "Classification Machine Learning, Logistic Regression, Sigmoid Function, Log-Loss, Cross-Entropy, Softmax Regression, One-vs-Rest OvR, One-vs-One OvO, Decision Boundaries, Classification Thresholds, Precision Recall F1, ROC-AUC, SMOTE Imbalanced Classification, Scikit-learn LogisticRegression, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/classification`,
  },
  "/learning/machine-learning/decision-trees": {
    title: "Module 8: Decision Trees & Rule-Based Learning | PrepSpaces",
    description: "Master decision trees and rule-based supervised learning: recursive partitioning, Shannon entropy, information gain, Gini impurity, classification vs regression trees, tree depth and complexity, pre-pruning, cost-complexity post-pruning ccp_alpha, tree visualization, and Scikit-learn pipelines.",
    keywords: "Decision Trees Machine Learning, Recursive Partitioning, Entropy, Information Gain, Gini Impurity, Classification Trees, Regression Trees, Tree Depth, Pre-Pruning, Post-Pruning, Cost-Complexity Pruning ccp_alpha, DecisionTreeClassifier, DecisionTreeRegressor, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/decision-trees`,
  },
  "/courses/machine-learning/decision-trees": {
    title: "Module 8: Decision Trees & Rule-Based Learning | PrepSpaces",
    description: "Master decision trees and rule-based supervised learning: recursive partitioning, Shannon entropy, information gain, Gini impurity, classification vs regression trees, tree depth and complexity, pre-pruning, cost-complexity post-pruning ccp_alpha, tree visualization, and Scikit-learn pipelines.",
    keywords: "Decision Trees Machine Learning, Recursive Partitioning, Entropy, Information Gain, Gini Impurity, Classification Trees, Regression Trees, Tree Depth, Pre-Pruning, Post-Pruning, Cost-Complexity Pruning ccp_alpha, DecisionTreeClassifier, DecisionTreeRegressor, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/decision-trees`,
  },
  "/learning/machine-learning/ensemble-learning": {
    title: "Module 9: Ensemble Learning & Boosting Algorithms | PrepSpaces",
    description: "Master ensemble learning and boosting algorithms: Bagging, Random Forest, Extra Trees, AdaBoost, Gradient Boosting, XGBoost, LightGBM, CatBoost, Voting Classifiers, and Stacking with out-of-fold cross-validation.",
    keywords: "Ensemble Learning, Bagging Classifier, Random Forest, Extra Trees, AdaBoost, Gradient Boosting, XGBoost, LightGBM, CatBoost, Voting Classifier, Stacking Classifier, Out-of-Bag OOB, Permutation Importance, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/ensemble-learning`,
  },
  "/courses/machine-learning/ensemble-learning": {
    title: "Module 9: Ensemble Learning & Boosting Algorithms | PrepSpaces",
    description: "Master ensemble learning and boosting algorithms: Bagging, Random Forest, Extra Trees, AdaBoost, Gradient Boosting, XGBoost, LightGBM, CatBoost, Voting Classifiers, and Stacking with out-of-fold cross-validation.",
    keywords: "Ensemble Learning, Bagging Classifier, Random Forest, Extra Trees, AdaBoost, Gradient Boosting, XGBoost, LightGBM, CatBoost, Voting Classifier, Stacking Classifier, Out-of-Bag OOB, Permutation Importance, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/ensemble-learning`,
  },
  "/learning/machine-learning/svm": {
    title: "Module 10: Support Vector Machines (SVM) | PrepSpaces",
    description: "Master Support Vector Machines (SVM) for classification and regression: Maximum-Margin Classifiers, Support Vectors, Hyperplanes, Hard vs Soft-Margin, Slack Variables, Hinge Loss, C Parameter, Kernel Trick (Linear, Poly, RBF, Sigmoid), SVR with Epsilon Tube, SMO Optimization, and Scikit-learn pipelines.",
    keywords: "Support Vector Machines, SVM, SVC, SVR, Maximum Margin Classifier, Support Vectors, Hyperplane, Soft-Margin SVM, Slack Variables, Hinge Loss, Regularization C, Kernel Trick, RBF Kernel, Radial Basis Function, Polynomial Kernel, LinearSVC, LIBSVM, LIBLINEAR, Epsilon Insensitive Loss, Sequential Minimal Optimization SMO, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/svm`,
  },
  "/courses/machine-learning/svm": {
    title: "Module 10: Support Vector Machines (SVM) | PrepSpaces",
    description: "Master Support Vector Machines (SVM) for classification and regression: Maximum-Margin Classifiers, Support Vectors, Hyperplanes, Hard vs Soft-Margin, Slack Variables, Hinge Loss, C Parameter, Kernel Trick (Linear, Poly, RBF, Sigmoid), SVR with Epsilon Tube, SMO Optimization, and Scikit-learn pipelines.",
    keywords: "Support Vector Machines, SVM, SVC, SVR, Maximum Margin Classifier, Support Vectors, Hyperplane, Soft-Margin SVM, Slack Variables, Hinge Loss, Regularization C, Kernel Trick, RBF Kernel, Radial Basis Function, Polynomial Kernel, LinearSVC, LIBSVM, LIBLINEAR, Epsilon Insensitive Loss, Sequential Minimal Optimization SMO, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/svm`,
  },
  "/learning/machine-learning/knn-naive-bayes": {
    title: "Module 11: KNN & Naive Bayes Algorithms | PrepSpaces",
    description: "Master instance-based and probabilistic machine learning: K-Nearest Neighbors (KNN classification & regression), distance metrics (Euclidean, Manhattan, Minkowski), optimal K selection, curse of dimensionality, KD-Tree & Ball Tree indexing, Bayes' Theorem, GaussianNB, MultinomialNB, BernoulliNB, and Laplace smoothing.",
    keywords: "K-Nearest Neighbors, KNN, Instance-Based Learning, Lazy Learning, Naive Bayes, Bayes Theorem, GaussianNB, MultinomialNB, BernoulliNB, Euclidean Distance, Manhattan Distance, Minkowski Distance, Curse of Dimensionality, KD-Tree, Ball Tree, Laplace Smoothing, Maximum A Posteriori MAP, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/knn-naive-bayes`,
  },
  "/courses/machine-learning/knn-naive-bayes": {
    title: "Module 11: KNN & Naive Bayes Algorithms | PrepSpaces",
    description: "Master instance-based and probabilistic machine learning: K-Nearest Neighbors (KNN classification & regression), distance metrics (Euclidean, Manhattan, Minkowski), optimal K selection, curse of dimensionality, KD-Tree & Ball Tree indexing, Bayes' Theorem, GaussianNB, MultinomialNB, BernoulliNB, and Laplace smoothing.",
    keywords: "K-Nearest Neighbors, KNN, Instance-Based Learning, Lazy Learning, Naive Bayes, Bayes Theorem, GaussianNB, MultinomialNB, BernoulliNB, Euclidean Distance, Manhattan Distance, Minkowski Distance, Curse of Dimensionality, KD-Tree, Ball Tree, Laplace Smoothing, Maximum A Posteriori MAP, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/knn-naive-bayes`,
  },
  "/learning/machine-learning/model-evaluation": {
    title: "Module 12: Model Evaluation & Cross-Validation | PrepSpaces",
    description: "Master model evaluation, generalization diagnostics, and cross-validation: train-validation-test data splitting, preventing data leakage, regression metrics (MAE, MSE, RMSE, R², Adjusted R²), classification metrics (Confusion Matrix, Precision, Recall, F1, ROC-AUC, PR-AUC, Threshold Tuning), K-Fold, Stratified K-Fold, Group K-Fold, TimeSeriesSplit, LOOCV, Bootstrap validation, Nested Cross-Validation, and Learning Curves.",
    keywords: "Model Evaluation, Cross-Validation, Data Leakage, MAE, MSE, RMSE, R-Squared, Adjusted R-Squared, Confusion Matrix, Precision, Recall, F1-Score, ROC Curve, ROC-AUC, Precision-Recall Curve, Average Precision, Classification Threshold, K-Fold, Stratified K-Fold, Group K-Fold, TimeSeriesSplit, Leave-One-Out LOOCV, Bootstrap Validation, Nested Cross-Validation, Learning Curves, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/model-evaluation`,
  },
  "/courses/machine-learning/model-evaluation": {
    title: "Module 12: Model Evaluation & Cross-Validation | PrepSpaces",
    description: "Master model evaluation, generalization diagnostics, and cross-validation: train-validation-test data splitting, preventing data leakage, regression metrics (MAE, MSE, RMSE, R², Adjusted R²), classification metrics (Confusion Matrix, Precision, Recall, F1, ROC-AUC, PR-AUC, Threshold Tuning), K-Fold, Stratified K-Fold, Group K-Fold, TimeSeriesSplit, LOOCV, Bootstrap validation, Nested Cross-Validation, and Learning Curves.",
    keywords: "Model Evaluation, Cross-Validation, Data Leakage, MAE, MSE, RMSE, R-Squared, Adjusted R-Squared, Confusion Matrix, Precision, Recall, F1-Score, ROC Curve, ROC-AUC, Precision-Recall Curve, Average Precision, Classification Threshold, K-Fold, Stratified K-Fold, Group K-Fold, TimeSeriesSplit, Leave-One-Out LOOCV, Bootstrap Validation, Nested Cross-Validation, Learning Curves, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/model-evaluation`,
  },
  "/learning/machine-learning/feature-engineering": {
    title: "Module 13: Feature Engineering & Data Preprocessing | PrepSpaces",
    description: "Master feature engineering, transformations, and data preprocessing: log and power transforms (Box-Cox, Yeo-Johnson), categorical encoding (One-Hot, Ordinal, Target Encoding with smoothing), feature scaling (StandardScaler, MinMaxScaler, RobustScaler, Normalizer), missing value imputation (SimpleImputer, KNNImputer, IterativeImputer), outlier treatment (IQR, Z-score, Winsorization), binning, interaction terms, cyclical date encoding, feature selection (Filter, Wrapper, Embedded, RFE), and leakage-safe ColumnTransformer pipelines.",
    keywords: "Feature Engineering, Data Preprocessing, One-Hot Encoding, Target Encoding, Ordinal Encoding, StandardScaler, MinMaxScaler, RobustScaler, Normalizer, Missing Value Imputation, SimpleImputer, KNNImputer, IterativeImputer, Outlier Detection, IQR, Winsorization, Binning, Feature Interactions, Polynomial Features, Cyclical Date Encoding, Feature Selection, VarianceThreshold, Mutual Information, RFE, RFECV, SelectFromModel, ColumnTransformer, Pipeline, Data Leakage, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/feature-engineering`,
  },
  "/courses/machine-learning/feature-engineering": {
    title: "Module 13: Feature Engineering & Data Preprocessing | PrepSpaces",
    description: "Master feature engineering, transformations, and data preprocessing: log and power transforms (Box-Cox, Yeo-Johnson), categorical encoding (One-Hot, Ordinal, Target Encoding with smoothing), feature scaling (StandardScaler, MinMaxScaler, RobustScaler, Normalizer), missing value imputation (SimpleImputer, KNNImputer, IterativeImputer), outlier treatment (IQR, Z-score, Winsorization), binning, interaction terms, cyclical date encoding, feature selection (Filter, Wrapper, Embedded, RFE), and leakage-safe ColumnTransformer pipelines.",
    keywords: "Feature Engineering, Data Preprocessing, One-Hot Encoding, Target Encoding, Ordinal Encoding, StandardScaler, MinMaxScaler, RobustScaler, Normalizer, Missing Value Imputation, SimpleImputer, KNNImputer, IterativeImputer, Outlier Detection, IQR, Winsorization, Binning, Feature Interactions, Polynomial Features, Cyclical Date Encoding, Feature Selection, VarianceThreshold, Mutual Information, RFE, RFECV, SelectFromModel, ColumnTransformer, Pipeline, Data Leakage, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/feature-engineering`,
  },
  "/learning/machine-learning/ml-pipelines": {
    title: "Module 14: ML Pipelines & Workflow Automation | PrepSpaces",
    description: "Master production machine learning pipelines and workflow automation: Scikit-learn Pipeline architecture, ColumnTransformer for heterogeneous data, Custom Transformers with BaseEstimator and TransformerMixin, FunctionTransformer, pipeline cross-validation, hyperparameter tuning with GridSearchCV and RandomizedSearchCV via double underscore syntax, preventing preprocessing leakage, model persistence (Joblib, Pickle, skops, ONNX), and automated end-to-end retraining scripts.",
    keywords: "Machine Learning Pipelines, Pipeline, ColumnTransformer, Custom Transformers, BaseEstimator, TransformerMixin, FunctionTransformer, Pipeline Cross-Validation, GridSearchCV, RandomizedSearchCV, Double Underscore Notation, Preprocessing Leakage, Model Persistence, Joblib, skops, ONNX, ML Workflow Automation, Customer Churn Pipeline, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/ml-pipelines`,
  },
  "/courses/machine-learning/ml-pipelines": {
    title: "Module 14: ML Pipelines & Workflow Automation | PrepSpaces",
    description: "Master production machine learning pipelines and workflow automation: Scikit-learn Pipeline architecture, ColumnTransformer for heterogeneous data, Custom Transformers with BaseEstimator and TransformerMixin, FunctionTransformer, pipeline cross-validation, hyperparameter tuning with GridSearchCV and RandomizedSearchCV via double underscore syntax, preventing preprocessing leakage, model persistence (Joblib, Pickle, skops, ONNX), and automated end-to-end retraining scripts.",
    keywords: "Machine Learning Pipelines, Pipeline, ColumnTransformer, Custom Transformers, BaseEstimator, TransformerMixin, FunctionTransformer, Pipeline Cross-Validation, GridSearchCV, RandomizedSearchCV, Double Underscore Notation, Preprocessing Leakage, Model Persistence, Joblib, skops, ONNX, ML Workflow Automation, Customer Churn Pipeline, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/ml-pipelines`,
  },
  "/learning/machine-learning/unsupervised-clustering": {
    title: "Module 15: Unsupervised Learning & Clustering | PrepSpaces",
    description: "Master unsupervised clustering and customer segmentation: K-Means, K-Means++ initialization, Elbow Method, Silhouette Score, Agglomerative Hierarchical Clustering, Linkage criteria (Single, Complete, Average, Ward), Dendrograms with SciPy, DBSCAN (eps, min_samples, core/border/noise points), OPTICS reachability plots, Mean Shift mode seeking, Gaussian Mixture Models (GMM) with Expectation-Maximization (EM), covariance types, AIC/BIC model selection, Spectral Clustering with graph Laplacians, and enterprise RFM customer segmentation.",
    keywords: "Unsupervised Learning, Clustering, K-Means, KMeans++, Within-Cluster Sum of Squares, Inertia, Elbow Method, Silhouette Analysis, Hierarchical Clustering, Agglomerative Clustering, Dendrogram, Ward Linkage, Complete Linkage, DBSCAN, Core Points, Noise Points, OPTICS, Reachability Plot, Mean Shift, Gaussian Mixture Models, GMM, Expectation-Maximization, EM Algorithm, Soft Clustering, AIC, BIC, Spectral Clustering, Graph Laplacian, Customer Segmentation, RFM Analysis, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/unsupervised-clustering`,
  },
  "/courses/machine-learning/unsupervised-clustering": {
    title: "Module 15: Unsupervised Learning & Clustering | PrepSpaces",
    description: "Master unsupervised clustering and customer segmentation: K-Means, K-Means++ initialization, Elbow Method, Silhouette Score, Agglomerative Hierarchical Clustering, Linkage criteria (Single, Complete, Average, Ward), Dendrograms with SciPy, DBSCAN (eps, min_samples, core/border/noise points), OPTICS reachability plots, Mean Shift mode seeking, Gaussian Mixture Models (GMM) with Expectation-Maximization (EM), covariance types, AIC/BIC model selection, Spectral Clustering with graph Laplacians, and enterprise RFM customer segmentation.",
    keywords: "Unsupervised Learning, Clustering, K-Means, KMeans++, Within-Cluster Sum of Squares, Inertia, Elbow Method, Silhouette Analysis, Hierarchical Clustering, Agglomerative Clustering, Dendrogram, Ward Linkage, Complete Linkage, DBSCAN, Core Points, Noise Points, OPTICS, Reachability Plot, Mean Shift, Gaussian Mixture Models, GMM, Expectation-Maximization, EM Algorithm, Soft Clustering, AIC, BIC, Spectral Clustering, Graph Laplacian, Customer Segmentation, RFM Analysis, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/unsupervised-clustering`,
  },
  "/learning/machine-learning/dimensionality-reduction": {
    title: "Module 16: Dimensionality Reduction & Feature Extraction | PrepSpaces",
    description: "Master dimensionality reduction and feature extraction: Curse of Dimensionality, distance concentration, PCA mathematics, covariance matrix decomposition, eigenvalues and eigenvectors, explained variance ratio, scree plots, SVD singular value decomposition, Kernel PCA with RBF kernel, Linear Discriminant Analysis (LDA) with Fisher criterion, Independent Component Analysis (ICA) FastICA blind source separation, t-SNE with Student-t heavy tail KL divergence, UMAP manifold topology, and leak-free machine learning pipelines.",
    keywords: "Dimensionality Reduction, Feature Extraction, Curse of Dimensionality, Distance Concentration, Principal Component Analysis, PCA, Covariance Matrix, Eigenvalues, Eigenvectors, Explained Variance Ratio, Scree Plot, SVD, Singular Value Decomposition, Kernel PCA, RBF Kernel, Linear Discriminant Analysis, LDA, Fisher Criterion, Between-Class Scatter, Within-Class Scatter, Independent Component Analysis, ICA, FastICA, Cocktail Party Problem, t-SNE, Kullback-Leibler Divergence, Perplexity, UMAP, Uniform Manifold Approximation and Projection, High-Dimensional Visualization, Data Leakage Prevention, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/dimensionality-reduction`,
  },
  "/courses/machine-learning/dimensionality-reduction": {
    title: "Module 16: Dimensionality Reduction & Feature Extraction | PrepSpaces",
    description: "Master dimensionality reduction and feature extraction: Curse of Dimensionality, distance concentration, PCA mathematics, covariance matrix decomposition, eigenvalues and eigenvectors, explained variance ratio, scree plots, SVD singular value decomposition, Kernel PCA with RBF kernel, Linear Discriminant Analysis (LDA) with Fisher criterion, Independent Component Analysis (ICA) FastICA blind source separation, t-SNE with Student-t heavy tail KL divergence, UMAP manifold topology, and leak-free machine learning pipelines.",
    keywords: "Dimensionality Reduction, Feature Extraction, Curse of Dimensionality, Distance Concentration, Principal Component Analysis, PCA, Covariance Matrix, Eigenvalues, Eigenvectors, Explained Variance Ratio, Scree Plot, SVD, Singular Value Decomposition, Kernel PCA, RBF Kernel, Linear Discriminant Analysis, LDA, Fisher Criterion, Between-Class Scatter, Within-Class Scatter, Independent Component Analysis, ICA, FastICA, Cocktail Party Problem, t-SNE, Kullback-Leibler Divergence, Perplexity, UMAP, Uniform Manifold Approximation and Projection, High-Dimensional Visualization, Data Leakage Prevention, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/dimensionality-reduction`,
  },
  "/learning/machine-learning/anomaly-detection": {
    title: "Module 17: Anomaly Detection & Imbalanced Learning | PrepSpaces",
    description: "Master anomaly detection and imbalanced learning: statistical screening with Z-score, Tukey IQR fences, Median Absolute Deviation (MAD), Isolation Forest, Local Outlier Factor (LOF), One-Class SVM, sampling strategies (Random Undersampling, Random Oversampling, SMOTE), cost-sensitive class weighting, probability threshold optimization (F1, Precision-Recall curves, cost-sensitive tradeoffs), and production financial fraud detection pipelines.",
    keywords: "Anomaly Detection, Imbalanced Learning, Outlier vs Anomaly, Point Anomaly, Contextual Anomaly, Collective Anomaly, Z-Score, Interquartile Range, IQR, Median Absolute Deviation, MAD, Modified Z-Score, Isolation Forest, Local Outlier Factor, LOF, One-Class SVM, Random Undersampling, Random Oversampling, SMOTE, Synthetic Minority Oversampling, Class Weights, Threshold Optimization, Precision-Recall AUC, Average Precision, ROC-AUC, Fraud Detection, Imbalanced-Learn, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/anomaly-detection`,
  },
  "/courses/machine-learning/anomaly-detection": {
    title: "Module 17: Anomaly Detection & Imbalanced Learning | PrepSpaces",
    description: "Master anomaly detection and imbalanced learning: statistical screening with Z-score, Tukey IQR fences, Median Absolute Deviation (MAD), Isolation Forest, Local Outlier Factor (LOF), One-Class SVM, sampling strategies (Random Undersampling, Random Oversampling, SMOTE), cost-sensitive class weighting, probability threshold optimization (F1, Precision-Recall curves, cost-sensitive tradeoffs), and production financial fraud detection pipelines.",
    keywords: "Anomaly Detection, Imbalanced Learning, Outlier vs Anomaly, Point Anomaly, Contextual Anomaly, Collective Anomaly, Z-Score, Interquartile Range, IQR, Median Absolute Deviation, MAD, Modified Z-Score, Isolation Forest, Local Outlier Factor, LOF, One-Class SVM, Random Undersampling, Random Oversampling, SMOTE, Synthetic Minority Oversampling, Class Weights, Threshold Optimization, Precision-Recall AUC, Average Precision, ROC-AUC, Fraud Detection, Imbalanced-Learn, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/anomaly-detection`,
  },
  "/learning/machine-learning/recommendation-systems": {
    title: "Module 18: Recommendation Systems & Personalization | PrepSpaces",
    description: "Master recommendation systems and personalization: user-item interaction matrices, explicit vs implicit feedback, sparsity, content-based filtering with TF-IDF, user-based and item-based collaborative filtering, cosine similarity, Pearson correlation, Jaccard distance, regularized matrix factorization, SVD, bias terms, cold-start solutions, hybrid recommender architectures, Precision@K, Recall@K, NDCG, popularity bias, and end-to-end Python movie recommendation pipelines.",
    keywords: "Recommendation Systems, Personalization, Collaborative Filtering, Content-Based Filtering, User-Item Matrix, Explicit Feedback, Implicit Feedback, Matrix Factorization, Singular Value Decomposition, SVD, Latent Factors, Cosine Similarity, Pearson Correlation, Jaccard Similarity, Cold Start Problem, Hybrid Recommendation Systems, Precision@K, Recall@K, NDCG, Normalized Discounted Cumulative Gain, Popularity Bias, Filter Bubble, Movie Recommendation System, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/recommendation-systems`,
  },
  "/courses/machine-learning/recommendation-systems": {
    title: "Module 18: Recommendation Systems & Personalization | PrepSpaces",
    description: "Master recommendation systems and personalization: user-item interaction matrices, explicit vs implicit feedback, sparsity, content-based filtering with TF-IDF, user-based and item-based collaborative filtering, cosine similarity, Pearson correlation, Jaccard distance, regularized matrix factorization, SVD, bias terms, cold-start solutions, hybrid recommender architectures, Precision@K, Recall@K, NDCG, popularity bias, and end-to-end Python movie recommendation pipelines.",
    keywords: "Recommendation Systems, Personalization, Collaborative Filtering, Content-Based Filtering, User-Item Matrix, Explicit Feedback, Implicit Feedback, Matrix Factorization, Singular Value Decomposition, SVD, Latent Factors, Cosine Similarity, Pearson Correlation, Jaccard Similarity, Cold Start Problem, Hybrid Recommendation Systems, Precision@K, Recall@K, NDCG, Normalized Discounted Cumulative Gain, Popularity Bias, Filter Bubble, Movie Recommendation System, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/recommendation-systems`,
  },
  "/learning/machine-learning/time-series-forecasting": {
    title: "Module 19: Time Series Analysis & Forecasting | PrepSpaces",
    description: "Master time series analysis and forecasting: trend and seasonality decomposition (classical & STL), stationarity tests (ADF & KPSS), differencing, autocorrelation (ACF) and partial autocorrelation (PACF), lag and rolling features, chronological splitting and walk-forward validation, exponential smoothing (SES, Holt, Holt-Winters), ARIMA, SARIMA, regression-based forecasting, gradient boosting (LightGBM, XGBoost, CatBoost), evaluation metrics (MAE, RMSE, MAPE, sMAPE, WAPE, MASE), and end-to-end retail sales forecasting pipelines.",
    keywords: "Time Series Analysis, Forecasting, Trend, Seasonality, Classical Decomposition, STL Decomposition, Stationarity, Augmented Dickey-Fuller, ADF Test, KPSS Test, Differencing, Log Transformation, Autocorrelation, ACF, Partial Autocorrelation, PACF, Lag Features, Rolling Statistics, Expanding Windows, TimeSeriesSplit, Walk-Forward Validation, Moving Average, Simple Exponential Smoothing, Holt Linear Trend, Holt-Winters, AR, MA, ARMA, ARIMA, SARIMA, Exogenous Variables, Gradient Boosting Forecasting, LightGBM, XGBoost, CatBoost, Recursive Forecasting, Direct Forecasting, MAE, RMSE, MAPE, sMAPE, WAPE, MASE, Sales Forecasting, Statsmodels, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/time-series-forecasting`,
  },
  "/courses/machine-learning/time-series-forecasting": {
    title: "Module 19: Time Series Analysis & Forecasting | PrepSpaces",
    description: "Master time series analysis and forecasting: trend and seasonality decomposition (classical & STL), stationarity tests (ADF & KPSS), differencing, autocorrelation (ACF) and partial autocorrelation (PACF), lag and rolling features, chronological splitting and walk-forward validation, exponential smoothing (SES, Holt, Holt-Winters), ARIMA, SARIMA, regression-based forecasting, gradient boosting (LightGBM, XGBoost, CatBoost), evaluation metrics (MAE, RMSE, MAPE, sMAPE, WAPE, MASE), and end-to-end retail sales forecasting pipelines.",
    keywords: "Time Series Analysis, Forecasting, Trend, Seasonality, Classical Decomposition, STL Decomposition, Stationarity, Augmented Dickey-Fuller, ADF Test, KPSS Test, Differencing, Log Transformation, Autocorrelation, ACF, Partial Autocorrelation, PACF, Lag Features, Rolling Statistics, Expanding Windows, TimeSeriesSplit, Walk-Forward Validation, Moving Average, Simple Exponential Smoothing, Holt Linear Trend, Holt-Winters, AR, MA, ARMA, ARIMA, SARIMA, Exogenous Variables, Gradient Boosting Forecasting, LightGBM, XGBoost, CatBoost, Recursive Forecasting, Direct Forecasting, MAE, RMSE, MAPE, sMAPE, WAPE, MASE, Sales Forecasting, Statsmodels, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/time-series-forecasting`,
  },
  "/learning/machine-learning/probabilistic-machine-learning": {
    title: "Module 20: Probabilistic Machine Learning & Bayesian Methods | PrepSpaces",
    description: "Master probabilistic machine learning and Bayesian methods: random variables, conditional and joint distributions, generative vs discriminative models, Bayes' theorem, conjugate priors (Beta-Binomial, Normal-Normal), Maximum Likelihood Estimation (MLE), Maximum A Posteriori (MAP), L2/L1 regularization connection, Bayesian decision theory, expected loss minimization, Bayesian linear regression, Gaussian Processes (GPs), RBF kernels, aleatoric vs epistemic uncertainty, predictive distributions, and model calibration (Log Loss, Brier Score, ECE).",
    keywords: "Probabilistic Machine Learning, Bayesian Methods, Bayes Theorem, Prior Distribution, Likelihood, Posterior Distribution, Marginal Likelihood, Evidence, Maximum Likelihood Estimation, MLE, Maximum A Posteriori, MAP, L2 Regularization, Ridge, Lasso, Bayesian Decision Theory, Expected Loss, Bayesian Linear Regression, Predictive Distribution, Gaussian Processes, RBF Kernel, Covariance Function, Aleatoric Uncertainty, Epistemic Uncertainty, Probability Calibration, Expected Calibration Error, ECE, Brier Score, Log Loss, CRPS, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/probabilistic-machine-learning`,
  },
  "/courses/machine-learning/probabilistic-machine-learning": {
    title: "Module 20: Probabilistic Machine Learning & Bayesian Methods | PrepSpaces",
    description: "Master probabilistic machine learning and Bayesian methods: random variables, conditional and joint distributions, generative vs discriminative models, Bayes' theorem, conjugate priors (Beta-Binomial, Normal-Normal), Maximum Likelihood Estimation (MLE), Maximum A Posteriori (MAP), L2/L1 regularization connection, Bayesian decision theory, expected loss minimization, Bayesian linear regression, Gaussian Processes (GPs), RBF kernels, aleatoric vs epistemic uncertainty, predictive distributions, and model calibration (Log Loss, Brier Score, ECE).",
    keywords: "Probabilistic Machine Learning, Bayesian Methods, Bayes Theorem, Prior Distribution, Likelihood, Posterior Distribution, Marginal Likelihood, Evidence, Maximum Likelihood Estimation, MLE, Maximum A Posteriori, MAP, L2 Regularization, Ridge, Lasso, Bayesian Decision Theory, Expected Loss, Bayesian Linear Regression, Predictive Distribution, Gaussian Processes, RBF Kernel, Covariance Function, Aleatoric Uncertainty, Epistemic Uncertainty, Probability Calibration, Expected Calibration Error, ECE, Brier Score, Log Loss, CRPS, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/probabilistic-machine-learning`,
  },
  "/learning/machine-learning/advanced-statistical-learning": {
    title: "Module 21: Advanced Statistical Learning & ML Research | PrepSpaces",
    description: "Master advanced statistical learning theory and machine learning research methodology: Empirical Risk Minimization (ERM), generalization error bounds, bias-variance decomposition, PAC learning, VC dimension, Structural Risk Minimization (SRM), regularization theory (L1, L2, Elastic Net), model assumptions, semi-supervised learning, self-training, pseudo-labeling, active learning query strategies, transfer learning, controlled experimental design, ablation studies, and reproducible ML research.",
    keywords: "Statistical Learning Theory, Empirical Risk Minimization, ERM, Generalization Error, Generalization Bounds, Bias-Variance Decomposition, PAC Learning, Probably Approximately Correct, Sample Complexity, VC Dimension, Vapnik-Chervonenkis, Shattering, Structural Risk Minimization, SRM, Regularization Theory, L1 Lasso, L2 Ridge, Elastic Net, Semi-Supervised Learning, Self-Training, Pseudo-Labeling, Active Learning, Uncertainty Sampling, Margin Sampling, Transfer Learning, Experimental Design, Ablation Studies, Reproducible ML Research, Research Paper Implementation, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/advanced-statistical-learning`,
  },
  "/courses/machine-learning/advanced-statistical-learning": {
    title: "Module 21: Advanced Statistical Learning & ML Research | PrepSpaces",
    description: "Master advanced statistical learning theory and machine learning research methodology: Empirical Risk Minimization (ERM), generalization error bounds, bias-variance decomposition, PAC learning, VC dimension, Structural Risk Minimization (SRM), regularization theory (L1, L2, Elastic Net), model assumptions, semi-supervised learning, self-training, pseudo-labeling, active learning query strategies, transfer learning, controlled experimental design, ablation studies, and reproducible ML research.",
    keywords: "Statistical Learning Theory, Empirical Risk Minimization, ERM, Generalization Error, Generalization Bounds, Bias-Variance Decomposition, PAC Learning, Probably Approximately Correct, Sample Complexity, VC Dimension, Vapnik-Chervonenkis, Shattering, Structural Risk Minimization, SRM, Regularization Theory, L1 Lasso, L2 Ridge, Elastic Net, Semi-Supervised Learning, Self-Training, Pseudo-Labeling, Active Learning, Uncertainty Sampling, Margin Sampling, Transfer Learning, Experimental Design, Ablation Studies, Reproducible ML Research, Research Paper Implementation, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/advanced-statistical-learning`,
  },
  "/learning/machine-learning/hyperparameter-optimization-xai": {
    title: "Module 22: Hyperparameter Optimization & Explainable ML | PrepSpaces",
    description: "Master hyperparameter optimization and explainable machine learning (XAI): Model selection strategies (K-Fold, Stratified, Time Series, Nested CV), Grid Search, Randomized Search, Bayesian Optimization, Optuna framework, Successive Halving, Early Stopping, Probability Calibration (Platt Scaling, Isotonic Regression, Temperature Scaling), Decision Threshold Optimization, Global vs Local interpretability, Permutation Feature Importance, Partial Dependence Plots (PDP), ICE, SHAP (Shapley values, beeswarm, waterfall), Feature Attribution, Systematic Error Analysis, and Model Fairness Evaluation (Demographic Parity, Equal Opportunity, Equalized Odds).",
    keywords: "Hyperparameter Optimization, HPO, Explainable AI, XAI, Model Selection, Grid Search, Randomized Search, Bayesian Optimization, Optuna, TPE Sampler, Successive Halving, HalvingRandomSearchCV, Early Stopping, Model Calibration, Probability Calibration, Platt Scaling, Sigmoid Calibration, Isotonic Regression, Temperature Scaling, Reliability Diagrams, Calibration Display, Decision Threshold Optimization, TunedThresholdClassifierCV, Cost-Sensitive Learning, Permutation Feature Importance, Partial Dependence Plots, PDP, Individual Conditional Expectation, ICE, SHAP, Shapley Additive Explanations, TreeExplainer, Beeswarm Plot, Waterfall Plot, Feature Attribution, Error Analysis, Confusion Matrix, Fairness in Machine Learning, Fairlearn, Demographic Parity, Equal Opportunity, Equalized Odds, Predictive Parity, Bias Mitigation, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/hyperparameter-optimization-xai`,
  },
  "/courses/machine-learning/hyperparameter-optimization-xai": {
    title: "Module 22: Hyperparameter Optimization & Explainable ML | PrepSpaces",
    description: "Master hyperparameter optimization and explainable machine learning (XAI): Model selection strategies (K-Fold, Stratified, Time Series, Nested CV), Grid Search, Randomized Search, Bayesian Optimization, Optuna framework, Successive Halving, Early Stopping, Probability Calibration (Platt Scaling, Isotonic Regression, Temperature Scaling), Decision Threshold Optimization, Global vs Local interpretability, Permutation Feature Importance, Partial Dependence Plots (PDP), ICE, SHAP (Shapley values, beeswarm, waterfall), Feature Attribution, Systematic Error Analysis, and Model Fairness Evaluation (Demographic Parity, Equal Opportunity, Equalized Odds).",
    keywords: "Hyperparameter Optimization, HPO, Explainable AI, XAI, Model Selection, Grid Search, Randomized Search, Bayesian Optimization, Optuna, TPE Sampler, Successive Halving, HalvingRandomSearchCV, Early Stopping, Model Calibration, Probability Calibration, Platt Scaling, Sigmoid Calibration, Isotonic Regression, Temperature Scaling, Reliability Diagrams, Calibration Display, Decision Threshold Optimization, TunedThresholdClassifierCV, Cost-Sensitive Learning, Permutation Feature Importance, Partial Dependence Plots, PDP, Individual Conditional Expectation, ICE, SHAP, Shapley Additive Explanations, TreeExplainer, Beeswarm Plot, Waterfall Plot, Feature Attribution, Error Analysis, Confusion Matrix, Fairness in Machine Learning, Fairlearn, Demographic Parity, Equal Opportunity, Equalized Odds, Predictive Parity, Bias Mitigation, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/hyperparameter-optimization-xai`,
  },
  "/learning/machine-learning/real-world-ml-case-studies": {
    title: "Module 23: Real-World ML Engineering & Case Studies | PrepSpaces",
    description: "Master real-world machine learning engineering: translating business problems into ML tasks, data requirements & quality assessment (leakage, class imbalance, outliers), baseline development (DummyClassifier, heuristic), algorithm benchmarking, experiment tracking, ML research reproducibility, model interpretation, performance analysis, and 6 end-to-end industry case studies: Credit Risk Prediction (Basel norms, PD/LGD/EAD), Financial Fraud Detection, Customer Churn, Recommendation Systems, Sales Forecasting (walk-forward validation), and Medical Risk Prediction.",
    keywords: "Real-World Machine Learning, ML Engineering, Business Problem Formulation, Data Leakage Prevention, Baseline Development, DummyClassifier, Algorithm Benchmarking, Experiment Tracking, MLflow, ML Reproducibility, Credit Risk Prediction, Probability of Default, Basel Norms, Financial Fraud Detection, Imbalanced Learning, Precision at K, Customer Churn Prediction, Recommendation Systems, Matrix Factorization, NDCG, Sales Forecasting, Walk-Forward Validation, Lag Features, Medical Risk Prediction, Clinical AI, Responsible ML, Model Cards, Datasheets, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/real-world-ml-case-studies`,
  },
  "/courses/machine-learning/real-world-ml-case-studies": {
    title: "Module 23: Real-World ML Engineering & Case Studies | PrepSpaces",
    description: "Master real-world machine learning engineering: translating business problems into ML tasks, data requirements & quality assessment (leakage, class imbalance, outliers), baseline development (DummyClassifier, heuristic), algorithm benchmarking, experiment tracking, ML research reproducibility, model interpretation, performance analysis, and 6 end-to-end industry case studies: Credit Risk Prediction (Basel norms, PD/LGD/EAD), Financial Fraud Detection, Customer Churn, Recommendation Systems, Sales Forecasting (walk-forward validation), and Medical Risk Prediction.",
    keywords: "Real-World Machine Learning, ML Engineering, Business Problem Formulation, Data Leakage Prevention, Baseline Development, DummyClassifier, Algorithm Benchmarking, Experiment Tracking, MLflow, ML Reproducibility, Credit Risk Prediction, Probability of Default, Basel Norms, Financial Fraud Detection, Imbalanced Learning, Precision at K, Customer Churn Prediction, Recommendation Systems, Matrix Factorization, NDCG, Sales Forecasting, Walk-Forward Validation, Lag Features, Medical Risk Prediction, Clinical AI, Responsible ML, Model Cards, Datasheets, Scikit-learn, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/real-world-ml-case-studies`,
  },
  "/learning/machine-learning/final-capstone": {
    title: "Module 24: Final ML Capstone & Interview Mastery | PrepSpaces",
    description: "The grand finale capstone of the Machine Learning with Python track. Build a production-grade customer churn prediction system, master Python coding interviews, statistics and probability questions, classical ML algorithm deep-dives, end-to-end case studies, and ML system design fundamentals with interactive 24-skill readiness tracker.",
    keywords: "Machine Learning Capstone, Customer Churn Prediction, ML Interview Preparation, Python Coding Interview, Statistics and Probability for ML, Classical Machine Learning, ML System Design, Feature Store, Batch Inference, Real-Time Inference, Model Serialization, Joblib, SHAP Explainability, Scikit-learn Pipeline, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/final-capstone`,
  },
  "/courses/machine-learning/final-capstone": {
    title: "Module 24: Final ML Capstone & Interview Mastery | PrepSpaces",
    description: "The grand finale capstone of the Machine Learning with Python track. Build a production-grade customer churn prediction system, master Python coding interviews, statistics and probability questions, classical ML algorithm deep-dives, end-to-end case studies, and ML system design fundamentals with interactive 24-skill readiness tracker.",
    keywords: "Machine Learning Capstone, Customer Churn Prediction, ML Interview Preparation, Python Coding Interview, Statistics and Probability for ML, Classical Machine Learning, ML System Design, Feature Store, Batch Inference, Real-Time Inference, Model Serialization, Joblib, SHAP Explainability, Scikit-learn Pipeline, PrepSpaces",
    canonical: `${BASE_URL}/learning/machine-learning/final-capstone`,
  },
  "/courses/data-engineering": {
    title: "Data Engineering Master Course | Pipelines, Lakehouses & SQL – PrepSpaces",
    description: "Master data engineering with PrepSpaces. Learn data pipeline architecture, OLTP vs OLAP, batch and stream processing, ETL/ELT, data lakes, Apache Iceberg, Delta Lake, data quality, and Python data pipelines.",
    keywords: "Data Engineering Course, Learn Data Engineering, Data Pipeline, ETL, ELT, OLTP vs OLAP, Stream Processing, Apache Spark, Apache Kafka, Data Lakehouse, Apache Iceberg, Delta Lake, Snowflake, PrepSpaces",
    canonical: `${BASE_URL}/courses/data-engineering`,
  },
  "/learning/data-engineering": {
    title: "Data Engineering Master Course | Pipelines, Lakehouses & SQL – PrepSpaces",
    description: "Master data engineering with PrepSpaces. Learn data pipeline architecture, OLTP vs OLAP, batch and stream processing, ETL/ELT, data lakes, Apache Iceberg, Delta Lake, data quality, and Python data pipelines.",
    keywords: "Data Engineering Course, Learn Data Engineering, Data Pipeline, ETL, ELT, OLTP vs OLAP, Stream Processing, Apache Spark, Apache Kafka, Data Lakehouse, Apache Iceberg, Delta Lake, Snowflake, PrepSpaces",
    canonical: `${BASE_URL}/courses/data-engineering`,
  },
  "/learning/data-engineering/intro": {
    title: "Module 1: Introduction to Data Engineering & Data Systems | PrepSpaces",
    description: "Master data engineering fundamentals: lifecycle, data sources and consumers, structured vs unstructured data, OLTP vs OLAP, batch vs stream, ETL vs ELT, warehouses, lakes, lakehouses, data quality dimensions, and build a local Python data pipeline.",
    keywords: "Introduction to Data Engineering, Data Pipeline Architecture, OLTP vs OLAP, Batch vs Stream Processing, ETL vs ELT, Data Lakehouse, Parquet, Data Quality, Python Data Pipeline",
    canonical: `${BASE_URL}/learning/data-engineering/intro`,
  },
  "/learning/data-engineering/python": {
    title: "Module 2: Python Programming for Data Engineering | PrepSpaces",
    description: "Master Python for data engineering: variables, OOP, generators, iterators, CSV/JSON/XML parsing, chunk processing, regex, logging, API extraction, SQLite/SQLAlchemy, Pandas, Polars, and Pytest.",
    keywords: "Python for Data Engineering, Data Pipeline Python, Python Generators, Pandas vs Polars, SQLAlchemy, Pytest, Python ETL, API Ingestion, Chunk Processing, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/python`,
  },
  "/learning/data-engineering/sql": {
    title: "Module 3: Advanced SQL and Relational Database Systems | PrepSpaces",
    description: "Master advanced SQL and relational databases: PostgreSQL architecture, normal forms 1NF/2NF/3NF, DDL/DML, multi-table joins, CTEs, recursive CTEs, window functions, views, stored procedures, triggers, ACID transactions, MVCC, and indexing optimization.",
    keywords: "Advanced SQL, PostgreSQL, Relational Database Systems, SQL Joins, CTE, Recursive CTE, Window Functions, ACID Properties, MVCC, B-tree Indexing, EXPLAIN ANALYZE, Query Optimization, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/sql`,
  },
  "/learning/data-engineering/sql-databases": {
    title: "Module 3: Advanced SQL and Relational Database Systems | PrepSpaces",
    description: "Master advanced SQL and relational databases: PostgreSQL architecture, normal forms 1NF/2NF/3NF, DDL/DML, multi-table joins, CTEs, recursive CTEs, window functions, views, stored procedures, triggers, ACID transactions, MVCC, and indexing optimization.",
    keywords: "Advanced SQL, PostgreSQL, Relational Database Systems, SQL Joins, CTE, Recursive CTE, Window Functions, ACID Properties, MVCC, B-tree Indexing, EXPLAIN ANALYZE, Query Optimization, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/sql`,
  },
  "/learning/data-engineering/data-modeling": {
    title: "Module 4: Data Modeling and Database Design | PrepSpaces",
    description: "Master relational database design and analytical dimensional modeling: conceptual, logical, and physical models, Crow's Foot ERDs, 1NF/2NF/3NF/BCNF normalization, Star and Snowflake schemas, fact table grain, Slowly Changing Dimensions (SCD Type 1 & 2), event-driven modeling, and schema evolution.",
    keywords: "Data Modeling, Database Design, ER Diagrams, Normalization 1NF 2NF 3NF, BCNF, Star Schema, Snowflake Schema, Slowly Changing Dimensions, SCD Type 2, Fact Table Grain, Event Sourcing, Data Warehouse Modeling, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/data-modeling`,
  },
  "/learning/data-engineering/internals": {
    title: "Module 5: Database Internals and Performance Engineering | PrepSpaces",
    description: "Master database internals: 8KB pages, buffer pool LRU cache, B+ Trees vs LSM Trees vs Hash indexing, Bloom filters, cost-based query optimization, nested loop/hash/sort-merge joins, ACID transactions, MVCC tuple versioning, WAL crash recovery, table partitioning, and PostgreSQL performance tuning.",
    keywords: "Database Internals, Performance Engineering, Storage Engines, 8KB Pages, Buffer Pool, B+ Tree, LSM Tree, Bloom Filter, Cost-Based Optimizer, Hash Join, Nested Loop Join, Sort-Merge Join, MVCC, xmin xmax, Write-Ahead Logging WAL, ARIES Recovery, Table Partitioning, PostgreSQL Tuning, shared_buffers, work_mem, PgBouncer, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/internals`,
  },
  "/learning/data-engineering/data-formats": {
    title: "Module 6: Data Formats, Serialization and Data Integration | PrepSpaces",
    description: "Master data formats and serialization in data engineering: row vs columnar storage, CSV, JSON, XML, Apache Avro, Apache Parquet, Apache ORC, Apache Arrow in-memory, Protocol Buffers, compression algorithms (Snappy, GZIP, ZSTD, LZ4), schema evolution, Confluent Schema Registry, REST API ingestion with cursor pagination, rate limits, webhooks, and data contracts.",
    keywords: "Data Formats, Data Serialization, Apache Avro, Apache Parquet, Apache ORC, Apache Arrow, Row vs Columnar Storage, Protocol Buffers, MessagePack, Data Compression Snappy ZSTD GZIP, Schema Evolution, Confluent Schema Registry, REST API Ingestion, Cursor Pagination, Exponential Backoff, Webhooks HMAC Idempotency, Data Contracts, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/data-formats`,
  },
  "/learning/data-engineering/data-warehousing": {
    title: "Module 7: Data Warehousing and Analytical Systems | PrepSpaces",
    description: "Master enterprise data warehousing, OLAP architectures, multidimensional modeling, star and snowflake schemas, columnar storage engines, Massively Parallel Processing (MPP), data partitioning, clustering, materialized views, query optimization, and modern cloud warehouse internals (Snowflake, Google BigQuery, Amazon Redshift, and ClickHouse).",
    keywords: "Data Warehousing, Enterprise Data Warehouse, OLAP Architecture, Multidimensional Modeling, Star Schema, Snowflake Schema, Columnar Storage, Massively Parallel Processing MPP, Partitioning and Clustering, Materialized Views, Snowflake Architecture, Google BigQuery, Amazon Redshift, ClickHouse MergeTree, Analytical Query Optimization, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/data-warehousing`,
  },
  "/learning/data-engineering/lakehouse": {
    title: "Module 8: Data Lakes and Lakehouse Architecture | PrepSpaces",
    description: "Master data lakes and lakehouse architecture: cloud object storage (Amazon S3, ADLS, GCS), HDFS distributed storage, Raw/Processed/Curated data zones, Medallion Architecture (Bronze, Silver, Gold), columnar formats (Parquet, Avro, ORC), open table formats (Apache Iceberg, Delta Lake, Apache Hudi), ACID transactions, snapshot isolation, MVCC, time travel, schema evolution, partition evolution, metadata catalogs (AWS Glue, Unity Catalog), small file compaction, and data governance.",
    keywords: "Data Lakes, Lakehouse Architecture, Apache Iceberg, Delta Lake, Apache Hudi, Medallion Architecture, Bronze Silver Gold, Amazon S3 Data Lake, HDFS Distributed Storage, Columnar Storage Parquet, Open Table Formats, ACID Data Lakes, Snapshot Isolation MVCC, Time Travel Delta Lake, Schema Evolution, Partition Evolution, AWS Glue Data Catalog, Unity Catalog, Small File Compaction, Data Lake Governance, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/lakehouse`,
  },
  "/learning/data-engineering/ingestion-cdc": {
    title: "Module 9: Data Ingestion and Change Data Capture (CDC) | PrepSpaces",
    description: "Master data ingestion pipelines and Change Data Capture (CDC): batch and incremental ingestion, full vs incremental loads, database log extraction (MySQL Binlog, PostgreSQL WAL logical decoding), REST API ingestion with cursor pagination, rate limits (HTTP 429) and exponential backoff, file and cloud storage discovery, Debezium, Apache Kafka transport, watermarks, offsets, checkpointing, deduplication, idempotent upserts, schema evolution, Dead-Letter Queues (DLQ), and scalable backpressure management.",
    keywords: "Data Ingestion, Change Data Capture, CDC, Log-Based CDC, Debezium, MySQL Binlog, PostgreSQL WAL Logical Decoding, Apache Kafka Ingestion, Incremental Ingestion, Watermarks, Offsets, Checkpointing, Idempotent Upserts, Deduplication, REST API Ingestion Cursor Pagination, HTTP 429 Exponential Backoff, Dead-Letter Queue DLQ, Backpressure Management, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/ingestion-cdc`,
  },
  "/learning/data-engineering/etl-batch": {
    title: "Module 10: ETL, ELT and Batch Data Processing | PrepSpaces",
    description: "Master end-to-end data pipeline architectures: ETL vs ELT trade-offs, SQL/API/CDC extraction techniques, transformation paradigms (cleansing, standardization, filtering, aggregation, joins, enrichment), loading strategies (full refresh, append, upsert/MERGE, partition overwrite), incremental batch processing with watermarks, partition pruning, handling late-arriving data and backfills, data deduplication with row_number(), idempotent pipeline design, failure recovery, data reconciliation with hash-based checksums, workflow orchestration with Apache Airflow DAGs, and distributed batch processing with Apache Spark.",
    keywords: "ETL, ELT, Batch Data Processing, Apache Spark, Apache Airflow, DAG Orchestration, dbt Incremental Models, AWS Glue Job Bookmarks, Data Cleansing, Data Standardization, SQL Aggregations, Joins Enrichment, Incremental Processing Watermarks, Partition Pruning, Late-Arriving Data, Historical Backfill, Data Deduplication, Idempotent Pipelines, MERGE INTO Upsert, Data Reconciliation Hash Checksums, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/etl-batch`,
  },
  "/learning/data-engineering/system-design-capstone": {
    canonical: `${BASE_URL}/learning/data-engineering/system-design-capstone`,
    title: "Module 23: Data Engineering System Design and Final Capstone | Data Engineering Master Course",
    description: "Master end-to-end data platform system design, quantitative capacity estimation, batch vs streaming trade-offs, Change Data Capture (CDC), Medallion lakehouse modeling (Apache Iceberg, Parquet), Airflow orchestration, dbt analytical marts, and the ShopSphere production e-commerce capstone.",
    keywords: "data engineering system design, data architecture, final capstone project, ShopSphere, quantitative capacity estimation, peak surge throughput, storage capacity estimation, batch vs streaming, Lambda architecture, Kappa architecture, Change Data Capture, CDC, Debezium, Apache Kafka, Apache Spark, Apache Flink, Apache Iceberg, Delta Lake, data lakehouse, Medallion architecture, Bronze Silver Gold, dbt Core, dimensional modeling, star schema, analytical data marts, Apache Airflow, DAG orchestration, data quality testing, Great Expectations, Metabase, fault tolerance, disaster recovery, RPO, RTO, IAM, Zero Trust, data governance, FinOps, cost optimization, Architecture Decision Records, ADR, data engineering interview, data engineering course, PrepSpaces",
    badge: "Module 23 · Final Capstone"
  },
  "/learning/data-engineering/data-products-ai-serving": {
    canonical: `${BASE_URL}/learning/data-engineering/data-products-ai-serving`,
    title: "Module 22: Data Products, Serving Architectures and AI Data Engineering | Data Engineering Master Course",
    description: "Master enterprise data products, Data Mesh decentralized domain ownership, analytical data marts, semantic layers, REST Data APIs, Redis caching, Reverse ETL, ML feature stores, training-serving skew prevention, point-in-time correct AS-OF joins, embeddings, vector databases (Qdrant, Pinecone), RAG knowledge ingestion, and AI data quality governance.",
    keywords: "data products, data as a product, data mesh, domain-oriented ownership, Zhamak Dehghani, self-service data platform, federated computational governance, data contracts, analytical data marts, star schema, semantic layer, dbt semantic layer, Cube, Looker, OLAP, OLTP, data API, FastAPI, Redis, cache-aside, cache invalidation, reverse ETL, Census, Hightouch, data activation, graph database, Neo4j, Cypher, NoSQL, MongoDB, Cassandra, DynamoDB, CAP theorem, machine learning data engineering, feature engineering, feature store, Feast, Tecton, offline feature store, online feature store, training-serving skew, point-in-time correctness, AS-OF join, data leakage, embeddings, vector database, cosine similarity, RAG, retrieval-augmented generation, knowledge index, incremental indexing, AI data quality, AI data governance, RBAC, data engineering course",
    badge: "Module 22 · Data Engineering"
  },
  "/learning/data-engineering/data-reliability-observability": {
    canonical: `${BASE_URL}/learning/data-engineering/data-reliability-observability`,
    title: "Module 21: Data Reliability, Observability and Performance Optimization | Data Engineering Master Course",
    description: "Master Data Reliability Engineering (DRE), full-stack data observability, and cloud performance optimization. Covers the 5 pillars of data observability (Freshness, Volume, Distribution, Schema, Lineage), SLI/SLO/SLA definitions, error budget exhaustion, structured logging, distributed tracing, automated data quality alerting, circuit breakers, exponential backoff with jitter, disaster recovery (RPO vs RTO), query optimization (partition pruning, avoiding SELECT *, join tuning), compute right-sizing, data skew elimination, FinOps cloud cost optimization (cost per million records), and production readiness reviews.",
    keywords: "data reliability engineering, DRE, data observability, data monitoring, pipeline observability, 5 pillars of observability, data freshness, volume anomaly detection, schema drift, data lineage, SLI, SLO, SLA, error budget, circuit breaker, exponential backoff, pipeline recovery, checkpointing, backfill, dead-letter queue, disaster recovery, RPO, RTO, compute optimization, storage lifecycle, query optimization, partition pruning, EXPLAIN ANALYZE, data skew, horizontal scaling, backpressure, FinOps, cost per million records, production readiness review, data engineering course",
    badge: "Module 21 · Data Engineering"
  },
  "/learning/data-engineering/data-security-governance": {
    canonical: `${BASE_URL}/learning/data-engineering/data-security-governance`,
    title: "Module 20: Data Security, Governance and Privacy | Data Engineering Master Course",
    description: "Master enterprise data security, governance, and privacy engineering: data classification tiers (Public, Internal, Confidential, Restricted), PII and quasi-identifier discovery, Zero Trust architecture (NIST SP 800-207), RBAC vs ABAC policy engines, least-privilege IAM policies, envelope encryption with AWS KMS, secrets management, static and dynamic data masking, deterministic HMAC-SHA256 tokenization, k-anonymity, differential privacy, secure data sharing and data clean rooms, immutable CloudTrail access auditing, automated data retention and right-to-erasure workflows, regulatory compliance (DPDP Act 2023, GDPR, CCPA/CPRA, HIPAA, PCI DSS), NIST CSF 2.0 and ISO 27001/27701 frameworks, and RACI governance accountability.",
    keywords: "data security, data governance, data privacy, DPDP Act 2023, GDPR, CCPA, CPRA, HIPAA, PCI DSS, NIST CSF 2.0, ISO 27001, ISO 27701, PII, personally identifiable information, quasi-identifiers, data classification, RBAC, ABAC, attribute-based access control, role-based access control, least privilege, IAM, AWS KMS, envelope encryption, DEK, KEK, AWS Secrets Manager, data masking, dynamic data masking, pseudonymization, HMAC-SHA256, k-anonymity, differential privacy, secure data clean rooms, AWS CloudTrail, audit logging, data retention, right to erasure, data subject requests, RACI matrix, STRIDE threat modeling, data engineering course",
    badge: "Module 20 · Data Engineering"
  },
  "/learning/data-engineering/dataops-cicd": {
    canonical: `${BASE_URL}/learning/data-engineering/dataops-cicd`,
    title: "Module 19: DataOps, Docker, CI/CD and Infrastructure as Code | Data Engineering Master Course",
    description: "Master production DataOps and software engineering for data platforms: Git collaboration, feature branching, merge conflicts, pull requests, Docker packaging, multi-stage image optimization, Docker Compose local development, CI/CD pipelines with GitHub Actions, automated testing (unit, integration, regression, data quality), Terraform declarative infrastructure as code, S3 remote state and DynamoDB locking, drift detection, secrets management, zero-downtime database migrations (Expand-and-Contract), deployment strategies (Blue-Green, Canary, Shadow, Rolling), rollback and data recovery, and Kubernetes batch processing.",
    keywords: "DataOps, Docker, CI/CD, Infrastructure as Code, Terraform, GitHub Actions, Kubernetes, Git branching, pull requests, Dockerfile, Docker Compose, containerization, pytest, data quality testing, Great Expectations, remote state, state locking, infrastructure drift, secrets management, database migrations, expand and contract, blue-green deployment, canary deployment, shadow deployment, rollback, data recovery, Kubernetes Job, CronJob, data engineering course",
    badge: "Module 19 · Data Engineering"
  },
  "/learning/data-engineering/cloud-data-engineering": {
    canonical: `${BASE_URL}/learning/data-engineering/cloud-data-engineering`,
    title: "Module 18: Cloud Data Engineering and Cloud Platforms | Data Engineering Master Course",
    description: "Master cloud data engineering platforms with an AWS primary focus and direct Azure and GCP mappings: regions, AZs, VPC networking, IAM least-privilege security, KMS encryption, Amazon S3 multi-tier data lake architecture (Landing, Raw, Trusted, Curated), AWS Glue Data Catalog and serverless PySpark ETL, Amazon Athena serverless SQL analytics, Amazon Redshift MPP columnar warehousing, Amazon EMR distributed computing, Amazon Kinesis real-time event streaming, serverless data architectures, cloud cost optimization, and end-to-end multi-cloud data engineering.",
    keywords: "cloud data engineering, AWS data engineering, Amazon S3, AWS Glue, Amazon Athena, Amazon Redshift, Amazon EMR, Amazon Kinesis, AWS IAM, cloud data warehouse, data lakehouse, Azure Data Lake, Google Cloud Storage, Azure Data Factory, Google Dataflow, BigQuery, serverless data processing, AWS Lambda, least privilege IAM, partition pruning, Redshift distribution keys, sort keys, cloud cost optimization, S3 lifecycle rules, data engineering course",
    badge: "Module 18 · Data Engineering"
  },
  "/learning/data-engineering/stream-processing": {
    canonical: `${BASE_URL}/learning/data-engineering/stream-processing`,
    title: "Module 17: Stream Processing and Real-Time Analytics | Data Engineering Master Course",
    description: "Master distributed stream processing and real-time analytics: batch vs stream processing, bounded vs unbounded datasets, event time vs processing time, windowing (tumbling, sliding, session), watermarks and out-of-order event handling, allowed lateness, stateful stream processing with State TTL, stream-stream and stream-static joins, distributed checkpointing and savepoints, exactly-once processing, Apache Flink architecture (JobManager, TaskManager, task slots, RocksDB), Spark Structured Streaming (micro-batch, Real-time mode, output modes), and real-time analytics dashboard design.",
    keywords: "stream processing, real-time analytics, Apache Flink, Spark Structured Streaming, bounded datasets, unbounded datasets, event time, processing time, ingestion time, tumbling window, sliding window, session window, hopping window, watermarks, out-of-order events, late-arriving events, allowed lateness, stateful stream processing, keyed state, operator state, State TTL, stream-stream join, stream-static join, checkpointing, savepoints, checkpoint barriers, exactly-once processing, JobManager, TaskManager, task slots, RocksDB state backend, micro-batch processing, Spark output modes, Append mode, Update mode, Complete mode, real-time dashboards, data engineering course",
    badge: "Module 17 · Data Engineering"
  },
  "/learning/data-engineering/kafka-event-driven": {
    canonical: `${BASE_URL}/learning/data-engineering/kafka-event-driven`,
    title: "Module 16: Event-Driven Architecture and Apache Kafka | Data Engineering Master Course",
    description: "Master real-time event streaming and event-driven architecture with Apache Kafka: brokers, clusters, KRaft mode, topics, partitions, producer acknowledgements (acks=0, 1, all), consumer groups, offset commits, per-partition ordering, replication & ISRs, Schema Registry & Avro compatibility, Kafka Connect CDC (Debezium), Dead-Letter Queues (DLQ), message replay, Kafka transactions, and the Transactional Outbox pattern.",
    keywords: "Apache Kafka, event-driven architecture, EDA, Kafka broker, KRaft, Kafka cluster, Kafka topic, partitions, offset management, consumer groups, rebalancing, message ordering, partition keys, Kafka replication, in-sync replicas, ISR, min.insync.replicas, retention policies, log compaction, producer acknowledgements, acks=all, delivery semantics, at-least-once, exactly-once, Schema Registry, Apache Avro, JSON serialization, Kafka Connect, Debezium, Change Data Capture, CDC, Dead-Letter Queue, DLQ, message replay, Kafka security, SASL, TLS, ACLs, consumer lag, Transactional Outbox pattern, Saga pattern, data engineering course",
    badge: "Module 16 · Data Engineering"
  },
  "/learning/data-engineering/distributed-systems": {
    canonical: `${BASE_URL}/learning/data-engineering/distributed-systems`,
    title: "Module 15: Distributed Systems for Data Engineers | Data Engineering Master Course",
    description: "Master distributed computing architectures for data engineering: RPC, serialization (Avro, Protobuf, Parquet), partitioning, synchronous/asynchronous replication, leader-follower failover, CAP theorem, quorum (R+W>N), Raft consensus, idempotency, backpressure, message delivery guarantees, and distributed system reliability.",
    keywords: "distributed systems, data engineering, distributed computing, RPC, gRPC, Protobuf, Avro, Parquet, data partitioning, hash partitioning, range partitioning, data replication, leader-follower, split-brain, consistency models, eventual consistency, strong consistency, CAP theorem, PACELC, quorum, majority quorum, Raft consensus, Paxos, distributed locks, fencing tokens, exponential backoff, jitter, circuit breaker, backpressure, Kafka consumer lag, message delivery guarantees, at-least-once, exactly-once, idempotency, data engineering course",
    badge: "Module 15 · Data Engineering"
  },
  "/learning/data-engineering/data-quality-lineage": {
    canonical: `${BASE_URL}/learning/data-engineering/data-quality-lineage`,
    title: "Module 14: Data Quality, Testing, Metadata and Lineage | Data Engineering Master Course",
    description: "Master enterprise data quality engineering: dimensions of quality, data profiling, rule-based validation, schema registries, referential integrity, automated testing (dbt, Great Expectations), anomaly detection, metadata architecture (DataHub, OpenMetadata), data contracts, and column-level impact lineage.",
    keywords: "data quality, data quality engineering, data profiling, data validation, schema validation, schema registry, referential integrity, orphan records, data freshness, data reconciliation, anomaly detection, Z-score, IQR, Great Expectations, Soda, Deequ, dbt tests, unit testing data pipelines, data contracts, metadata management, active metadata, data catalog, DataHub, OpenMetadata, data lineage, column-level lineage, impact analysis, data stewardship, data engineering course",
    badge: "Module 14 · Data Engineering"
  },
  "/learning/data-engineering/analytics-engineering-dbt": {
    canonical: `${BASE_URL}/learning/data-engineering/analytics-engineering-dbt`,
    title: "Module 13: Analytics Engineering and dbt | Data Engineering Master Course",
    description: "Master modern Analytics Engineering and dbt (Data Build Tool): modular SQL transformations, view/table/incremental materializations, SCD Type 2 snapshots, generic & singular tests, Jinja macros, and Slim CI/CD.",
    keywords: "dbt, dbt Core, dbt v2, Analytics Engineering, data modeling, SQL transformations, incremental models, dbt snapshots, SCD Type 2, dbt test, Jinja macros, Slim CI, data engineering course",
    badge: "Module 13 · Data Engineering"
  },
  "/learning/data-engineering/airflow-orchestration": {
    canonical: `${BASE_URL}/learning/data-engineering/airflow-orchestration`,
    title: "Module 12: Workflow Orchestration with Apache Airflow & Dagster | Data Engineering Master Course",
    description: "Master enterprise workflow orchestration, Directed Acyclic Graphs (DAGs), TaskFlow API, Celery and Kubernetes executors, dynamic task mapping, secrets backends, and data-aware scheduling with Apache Airflow and Dagster.",
    keywords: "Apache Airflow, Dagster, workflow orchestration, Airflow 3, DAG, TaskFlow API, CeleryExecutor, KubernetesExecutor, Airflow Sensors, Dynamic Task Mapping, data pipeline automation, data engineering course",
    badge: "Module 12 · Data Engineering"
  },
  "/learning/data-engineering/spark-processing": {
    title: "Module 11: Distributed Data Processing with Apache Spark | PrepSpaces",
    description: "Master distributed computing fundamentals and large-scale big data processing with Apache Spark & PySpark: cluster architecture (Driver, Cluster Manager, Executors, Tasks), RDD lineage and fault tolerance, DataFrames, Datasets, Spark SQL and Catalyst Optimizer, narrow vs wide transformations, lazy evaluation, partitioning (repartition vs coalesce), shuffle mechanics, broadcast joins, memory management (execution vs storage), data skew mitigation (salting, AQE), Spark Web UI tuning, Parquet columnar internals, Delta Lake Medallion Architecture (Bronze, Silver, Gold), and distributed data pipelines.",
    keywords: "Apache Spark, PySpark, Distributed Data Processing, Spark Architecture, Driver, Executor, Cluster Manager, RDD Lineage, Spark DataFrames, Datasets, Spark SQL, Catalyst Optimizer, Predicate Pushdown, Column Pruning, Narrow vs Wide Transformations, Lazy Evaluation, Spark Partitioning, repartition vs coalesce, Shuffling and Data Exchange, Broadcast Joins, Spark Memory Management, Data Skew Salting, Adaptive Query Execution AQE, Spark Web UI Tuning, Apache Parquet Internals, Delta Lakehouse, Medallion Architecture Bronze Silver Gold, PrepSpaces",
    canonical: `${BASE_URL}/learning/data-engineering/spark-processing`,
  },
  "/courses/blockchain": {
    title: "Blockchain Development Course | Solidity, Web3 & Smart Contracts – PrepSpaces",
    description: "Master blockchain development with PrepSpaces. Learn Bitcoin, Ethereum, Solidity, smart contracts, DeFi, NFTs, Web3, Hyperledger Fabric, Solana, and blockchain security through hands-on projects.",
    keywords: "Blockchain Development Course, Blockchain Course, Solidity Programming, Smart Contract Development, Web3 Development, Ethereum Development, DeFi Development, Blockchain Security, Bitcoin, Hyperledger Fabric, Solana Rust, Smart Contracts, PrepSpaces",
    canonical: `${BASE_URL}/courses/blockchain`,
  },
  "/learning/blockchain": {
    title: "Blockchain Development Course | Solidity, Web3 & Smart Contracts – PrepSpaces",
    description: "Master blockchain development with PrepSpaces. Learn Bitcoin, Ethereum, Solidity, smart contracts, DeFi, NFTs, Web3, Hyperledger Fabric, Solana, and blockchain security through hands-on projects.",
    keywords: "Blockchain Development Course, Blockchain Course, Solidity Programming, Smart Contract Development, Web3 Development, Ethereum Development, DeFi Development, Blockchain Security, Bitcoin, Hyperledger Fabric, Solana Rust, Smart Contracts, PrepSpaces",
    canonical: `${BASE_URL}/courses/blockchain`,
  },
  "/courses/blockchain-technology": {
    title: "Blockchain Development Course | Solidity, Web3 & Smart Contracts – PrepSpaces",
    description: "Master blockchain development with PrepSpaces. Learn Bitcoin, Ethereum, Solidity, smart contracts, DeFi, NFTs, Web3, Hyperledger Fabric, Solana, and blockchain security through hands-on projects.",
    keywords: "Blockchain Development Course, Blockchain Course, Solidity Programming, Smart Contract Development, Web3 Development, Ethereum Development, DeFi Development, Blockchain Security, Bitcoin, Hyperledger Fabric, Solana Rust, Smart Contracts, PrepSpaces",
    canonical: `${BASE_URL}/courses/blockchain`,
  },
  "/learning/blockchain-technology": {
    title: "Blockchain Development Course | Solidity, Web3 & Smart Contracts – PrepSpaces",
    description: "Master blockchain development with PrepSpaces. Learn Bitcoin, Ethereum, Solidity, smart contracts, DeFi, NFTs, Web3, Hyperledger Fabric, Solana, and blockchain security through hands-on projects.",
    keywords: "Blockchain Development Course, Blockchain Course, Solidity Programming, Smart Contract Development, Web3 Development, Ethereum Development, DeFi Development, Blockchain Security, Bitcoin, Hyperledger Fabric, Solana Rust, Smart Contracts, PrepSpaces",
    canonical: `${BASE_URL}/courses/blockchain`,
  },
  "/learn/blockchain": {
    title: "Blockchain Development Course | Solidity, Web3 & Smart Contracts – PrepSpaces",
    description: "Master blockchain development with PrepSpaces. Learn Bitcoin, Ethereum, Solidity, smart contracts, DeFi, NFTs, Web3, Hyperledger Fabric, Solana, and blockchain security through hands-on projects.",
    keywords: "Blockchain Development Course, Blockchain Course, Solidity Programming, Smart Contract Development, Web3 Development, Ethereum Development, DeFi Development, Blockchain Security, Bitcoin, Hyperledger Fabric, Solana Rust, Smart Contracts, PrepSpaces",
    canonical: `${BASE_URL}/courses/blockchain`,
  },
  "/learning/blockchain/intro": {
    title: "Module 1: Introduction to Blockchain Technology | PrepSpaces",
    description: "Learn blockchain fundamentals, centralized vs decentralized systems, DLT, SHA-256 hashing, block structure, and build a verified Python blockchain from scratch.",
    keywords: "Introduction to blockchain, Blockchain fundamentals, SHA-256 hashing, Distributed ledger, Block structure, Python blockchain tutorial",
    canonical: `${BASE_URL}/learning/blockchain/intro`,
  },
  "/learning/blockchain/cryptography": {
    title: "Module 2: Cryptography Fundamentals for Blockchain | PrepSpaces",
    description: "Master blockchain cryptography: modular arithmetic, finite groups, SHA-256, Keccak-256, secp256k1 ECC, ECDSA digital signatures, HD wallets, address derivation, and binary Merkle trees.",
    keywords: "Blockchain cryptography, SHA-256 vs Keccak-256, Elliptic Curve Cryptography, secp256k1, ECDSA digital signatures, Merkle tree proofs, HD wallets, Ethereum address derivation",
    canonical: `${BASE_URL}/learning/blockchain/cryptography`,
  },
  "/learning/blockchain/consensus": {
    title: "Module 3: Distributed Systems & Consensus Mechanisms | PrepSpaces",
    description: "Master distributed systems, node communication, Byzantine fault tolerance (BFT), Proof of Work (PoW), Nakamoto consensus, Proof of Stake (PoS), Proof of Authority (PoA), PBFT, chain reorganizations, finality models, CAP theorem, and FLP impossibility based on Stanford, MIT, ETH Zürich, and EPFL curricula.",
    keywords: "Distributed systems, Byzantine Generals Problem, BFT quorums, Proof of Work mining, Nakamoto consensus, Proof of Stake, PBFT algorithm, CAP theorem, FLP impossibility result, chain reorganizations, probabilistic finality",
    canonical: `${BASE_URL}/learning/blockchain/consensus`,
  },
  "/learning/blockchain/bitcoin-utxo": {
    title: "Module 4: Bitcoin Architecture & Transactions | PrepSpaces",
    description: "Master Bitcoin internal architecture: P2P network gossip, UTXO model, 80-byte block headers, transaction serialization, Script stack execution, secp256k1 keys, PSBT workflow, mining & difficulty adjustment, mempool fee markets, SegWit, Lightning Network channels, and Regtest practical lab.",
    keywords: "Bitcoin architecture, Bitcoin UTXO model, Bitcoin Script opcodes, P2PKH, P2SH, P2WPKH, Taproot, PSBT, Proof of Work mining, difficulty adjustment, Bitcoin halving, mempool sat/vB fee rate, SegWit block weight, Lightning Network HTLC, Bitcoin Core Regtest",
    canonical: `${BASE_URL}/learning/blockchain/bitcoin-utxo`,
  },
  "/learning/blockchain/bitcoin": {
    title: "Module 4: Bitcoin Architecture & Transactions | PrepSpaces",
    description: "Master Bitcoin internal architecture: P2P network gossip, UTXO model, 80-byte block headers, transaction serialization, Script stack execution, secp256k1 keys, PSBT workflow, mining & difficulty adjustment, mempool fee markets, SegWit, Lightning Network channels, and Regtest practical lab.",
    keywords: "Bitcoin architecture, Bitcoin UTXO model, Bitcoin Script opcodes, P2PKH, P2SH, P2WPKH, Taproot, PSBT, Proof of Work mining, difficulty adjustment, Bitcoin halving, mempool sat/vB fee rate, SegWit block weight, Lightning Network HTLC, Bitcoin Core Regtest",
    canonical: `${BASE_URL}/learning/blockchain/bitcoin-utxo`,
  },
  "/learning/blockchain/ethereum-evm": {
    title: "Module 5: Ethereum Architecture, EVM & Ecosystem | PrepSpaces",
    description: "Master Ethereum architecture: execution & consensus layers, Geth/Lighthouse clients, account-based state model, Merkle Patricia Tries, EVM bytecode, EIP-1559 gas economics, Proof of Stake, staking lifecycle, and Sepolia JSON-RPC development.",
    keywords: "Ethereum architecture, Ethereum Virtual Machine, EVM bytecode, Geth, Lighthouse, Merkle Patricia Trie, stateRoot, EIP-1559 gas fee, Proof of Stake, Casper FFG finality, Sepolia testnet, JSON-RPC, eth_getBalance, smart contracts",
    canonical: `${BASE_URL}/learning/blockchain/ethereum-evm`,
  },
  "/learning/blockchain/ethereum": {
    title: "Module 5: Ethereum Architecture, EVM & Ecosystem | PrepSpaces",
    description: "Master Ethereum architecture: execution & consensus layers, Geth/Lighthouse clients, account-based state model, Merkle Patricia Tries, EVM bytecode, EIP-1559 gas economics, Proof of Stake, staking lifecycle, and Sepolia JSON-RPC development.",
    keywords: "Ethereum architecture, Ethereum Virtual Machine, EVM bytecode, Geth, Lighthouse, Merkle Patricia Trie, stateRoot, EIP-1559 gas fee, Proof of Stake, Casper FFG finality, Sepolia testnet, JSON-RPC, eth_getBalance, smart contracts",
    canonical: `${BASE_URL}/learning/blockchain/ethereum-evm`,
  },
  "/learning/blockchain/evm-internals": {
    title: "Module 6: Ethereum Virtual Machine (EVM) Internals | PrepSpaces",
    description: "Master EVM low-level architecture, stack machine execution, opcodes, memory expansion, storage packing, Solidity compilation pipeline, ABI calldata encoding, contract deployment lifecycle, gas economics, and execution tracing.",
    keywords: "Ethereum Virtual Machine, EVM internals, EVM opcodes, EVM bytecode, Solidity compilation pipeline, ABI calldata encoding, storage packing, memory expansion gas, CREATE2 address derivation, Foundry Forge Anvil, opcode execution trace",
    canonical: `${BASE_URL}/learning/blockchain/evm-internals`,
  },
  "/learning/blockchain/evm": {
    title: "Module 6: Ethereum Virtual Machine (EVM) Internals | PrepSpaces",
    description: "Master EVM low-level architecture, stack machine execution, opcodes, memory expansion, storage packing, Solidity compilation pipeline, ABI calldata encoding, contract deployment lifecycle, gas economics, and execution tracing.",
    keywords: "Ethereum Virtual Machine, EVM internals, EVM opcodes, EVM bytecode, Solidity compilation pipeline, ABI calldata encoding, storage packing, memory expansion gas, CREATE2 address derivation, Foundry Forge Anvil, opcode execution trace",
    canonical: `${BASE_URL}/learning/blockchain/evm-internals`,
  },
  "/learning/blockchain/solidity": {
    title: "Module 7: Solidity Programming Fundamentals | PrepSpaces",
    description: "Master Solidity smart contract development pinned to Solidity 0.8.38: data types, storage layout, modifiers, custom errors, events, Foundry testing, and full StudentRegistry & Voting projects.",
    keywords: "Solidity course, Solidity 0.8.38, smart contract development, Foundry testing, Forge, Cast, Anvil, StudentRegistry, Voting contract, reentrancy guard, EVM storage packing, custom errors",
    canonical: `${BASE_URL}/learning/blockchain/solidity`,
  },
  "/learning/blockchain/solidity-fundamentals": {
    title: "Module 7: Solidity Programming Fundamentals | PrepSpaces",
    description: "Master Solidity smart contract development pinned to Solidity 0.8.38: data types, storage layout, modifiers, custom errors, events, Foundry testing, and full StudentRegistry & Voting projects.",
    keywords: "Solidity course, Solidity 0.8.38, smart contract development, Foundry testing, Forge, Cast, Anvil, StudentRegistry, Voting contract, reentrancy guard, EVM storage packing, custom errors",
    canonical: `${BASE_URL}/learning/blockchain/solidity`,
  },
  "/learning/blockchain/advanced-solidity": {
    title: "Module 8: Advanced Solidity & Smart Contract Design | PrepSpaces",
    description: "Master advanced Solidity smart contract architecture: nested mappings, memory vs storage vs calldata, C3 linearization, abstract interfaces, internal libraries, RBAC access control, upgradeable proxies (UUPS, Transparent, Beacon), EIP-2535 Diamond standard, Yul inline assembly, and modular vault development.",
    keywords: "Advanced Solidity, Smart contract design, UUPS proxy, EIP-2535 Diamond standard, Yul assembly, delegatecall, Reentrancy protection, Checks-Effects-Interactions, OpenZeppelin AccessControl, gas optimization, Hardhat testing",
    canonical: `${BASE_URL}/learning/blockchain/advanced-solidity`,
  },
  "/learning/blockchain/smart-contract-design": {
    title: "Module 8: Advanced Solidity & Smart Contract Design | PrepSpaces",
    description: "Master advanced Solidity smart contract architecture: nested mappings, memory vs storage vs calldata, C3 linearization, abstract interfaces, internal libraries, RBAC access control, upgradeable proxies (UUPS, Transparent, Beacon), EIP-2535 Diamond standard, Yul inline assembly, and modular vault development.",
    keywords: "Advanced Solidity, Smart contract design, UUPS proxy, EIP-2535 Diamond standard, Yul assembly, delegatecall, Reentrancy protection, Checks-Effects-Interactions, OpenZeppelin AccessControl, gas optimization, Hardhat testing",
    canonical: `${BASE_URL}/learning/blockchain/advanced-solidity`,
  },
  "/learning/blockchain/architecture": {
    title: "Module 9: Smart Contract Development & Architecture | PrepSpaces",
    description: "Master end-to-end decentralized application engineering: requirements analysis, threat modeling, on-chain vs off-chain boundaries, factory pattern, registry pattern, pull payments, escrow state machines, multi-contract systems, OpenZeppelin integration, UUPS proxies, and The Graph event indexing.",
    keywords: "Smart contract architecture, DApp lifecycle, Factory pattern, Escrow contract, Pull payment pattern, Checks-Effects-Interactions, State machine, The Graph indexer, Contract verification, OpenZeppelin",
    canonical: `${BASE_URL}/learning/blockchain/architecture`,
  },
  "/learning/blockchain/testing": {
    title: "Module 10: Smart Contract Testing with Foundry & Hardhat | PrepSpaces",
    description: "Master enterprise smart contract testing and quality assurance: Foundry (Forge, Cast, Anvil, Chisel), Hardhat, stateless property-based fuzzing, stateful invariant testing, mainnet fork testing, time manipulation cheatcodes, gas benchmarking, custom error revert testing, and automated GitHub Actions CI/CD pipelines.",
    keywords: "Smart contract testing, Foundry, Forge, Hardhat, Fuzz testing, Invariant testing, Mainnet fork testing, Anvil, Cast, Chisel, Solidity unit tests, gas benchmarking, forge snapshot, smart contract CI/CD, Web3 QA",
    canonical: `${BASE_URL}/learning/blockchain/testing`,
  },
  "/learning/blockchain/wallets-keys": {
    title: "Module 11: Wallets, Keys & Transaction Signing | PrepSpaces",
    description: "Master blockchain wallet engineering: secp256k1 private keys, public key derivation, Keccak-256 address hashing, BIP-39 mnemonic phrases, BIP-32/BIP-44 HD account trees, EIP-1559 Type 2 ECDSA transaction signing, EIP-1193 providers, MetaMask architecture, WalletConnect v2, nonce management, and hardware security.",
    keywords: "Blockchain wallets, private keys, secp256k1, BIP-39 mnemonic, BIP-32 HD wallet, BIP-44 derivation path, EIP-1193, MetaMask, WalletConnect, ECDSA signing, transaction nonces, hardware wallets, Web3 authentication",
    canonical: `${BASE_URL}/learning/blockchain/wallets-keys`,
  },
  "/learning/blockchain/tokens": {
    title: "Module 12: ERC Token Standards (ERC-20, ERC-721, ERC-1155) | PrepSpaces",
    description: "Master Ethereum token engineering: ERC-20 fungible tokens, ERC-721 NFTs, ERC-1155 multi-tokens, allowances, minting, burning, tokenURI, IPFS metadata, OpenZeppelin contracts, tokenomics, and vesting schedules.",
    keywords: "ERC-20, ERC-721, ERC-1155, token standards, Ethereum tokens, NFTs, OpenZeppelin, token minting, token burning, allowance, transferFrom, tokenomics, token vesting, ERC-2981, ERC-2612",
    canonical: `${BASE_URL}/learning/blockchain/tokens`,
  },
  "/learning/blockchain/web3-libraries": {
    title: "Module 13: Web3.js, Ethers.js & Viem - Frontend Blockchain Engineering | PrepSpaces",
    description: "Master JavaScript and TypeScript Ethereum libraries: JSON-RPC fundamentals, Ethers.js v6 providers and signers, Viem typed clients and actions, ABI encoding, function selectors, EIP-1193 MetaMask wallet integration, gas estimation, and React dApp development.",
    keywords: "Web3.js, Ethers.js, Viem, JSON-RPC, Ethereum JavaScript, dApp frontend, MetaMask integration, EIP-1193, ABI encoding, function selector, eth_call, gas estimation, React Web3, Wagmi, Sepolia testnet",
    canonical: `${BASE_URL}/learning/blockchain/web3-libraries`,
  },
  "/learning/blockchain/dapp-development": {
    title: "Module 14: Full-Stack DApp Development - React, Solidity & Web3 Architecture | PrepSpaces",
    description: "Design, develop, and deploy full-stack decentralized applications: React and TypeScript frontends, Solidity smart contracts, EIP-1193 wallet connections, SIWE (EIP-4361) authentication, The Graph event indexing, hybrid on-chain/off-chain storage, and end-to-end decentralized voting on Sepolia.",
    keywords: "Full-Stack DApp, Web3 development, React Web3, Solidity voting dApp, Viem, Wagmi, SIWE, Sign-In with Ethereum, EIP-4361, The Graph protocol, event indexing, on-chain storage, IPFS, Sepolia testnet, DApp architecture",
    canonical: `${BASE_URL}/learning/blockchain/dapp-development`,
  },
  "/learning/blockchain/ipfs-storage": {
    title: "Module 15: IPFS & Decentralized Storage Architecture | PrepSpaces",
    description: "Master decentralized storage architecture, IPFS, Content Identifiers (CIDv1), Multiformats, Kademlia DHT routing, Bitswap block exchange, pinning services, Arweave Permaweb, Filecoin deals, client-side AES-GCM encryption, and Solidity IPFSRegistry smart contracts.",
    keywords: "IPFS, decentralized storage, Web3 storage, CID, Content Identifier, CIDv1, Multihash, Multicodec, libp2p, Kademlia DHT, Bitswap, Pinata, Web3.Storage, Arweave, Permaweb, Filecoin, Proof of Replication, Proof of Spacetime, client-side encryption, AES-GCM, Solidity IPFSRegistry",
    canonical: `${BASE_URL}/learning/blockchain/ipfs-storage`,
  },
  "/learning/blockchain/defi-protocols": {
    title: "Module 16: Decentralized Finance (DeFi) Architecture | PrepSpaces",
    description: "Master Decentralized Finance architecture: Automated Market Makers (x * y = k), pooled lending markets, overcollateralization, Health Factor liquidations, kinked interest rate models, impermanent loss derivation, flash loans, and Solidity DEX smart contracts.",
    keywords: "DeFi architecture, Automated Market Makers, AMM, constant product, x * y = k, Uniswap, Curve, Aave, Compound, overcollateralization, Health Factor, liquidation bonus, kinked interest rate, yield farming, impermanent loss, flash loans, composability, money legos, DeFi security, reentrancy",
    canonical: `${BASE_URL}/learning/blockchain/defi-protocols`,
  },

  "/learning/blockchain/dex-lending": {
    title: "Module 17: Decentralized Exchanges & Lending Protocols | PrepSpaces",
    description: "Master Decentralized Exchanges (DEXs) and Lending Protocols: Uniswap V2/V3 concentrated liquidity, tick math, constant product formulas, multi-hop routing, Compound cTokens, Aave aTokens, collateral factors, Health Factors, liquidation engines, Chainlink oracles, and flash loan arbitrage.",
    keywords: "Decentralized Exchanges, DEX architecture, AMM, Uniswap V2, Uniswap V3, concentrated liquidity, ticks, virtual reserves, slippage protection, multi-hop swap routing, lending protocols, Compound, cTokens, Aave, aTokens, variable debt, Collateral Factor, LTV, Health Factor, liquidation threshold, liquidation bonus, Chainlink oracle, flash loan arbitrage",
    canonical: `${BASE_URL}/learning/blockchain/dex-lending`,
  },

  "/learning/blockchain/final-capstone": {
    title: "Module 24: Final Blockchain Capstone Project | PrepSpaces",
    description: "Complete final year blockchain capstone project: build, test, audit, and deploy a production-style Web3 DApp. Covers VoteChain, NFT marketplaces, supply chain provenance, DeFi lending protocols, and oral defense.",
    keywords: "Blockchain Capstone, Final Year Project, Web3 DApp, Solidity, Hardhat, Foundry, Wagmi, Viem, React, IPFS, Security Audit, Etherscan Verification",
    canonical: `${BASE_URL}/learning/blockchain/final-capstone`,
  },

  "/learning/blockchain/solana-rust": {
    title: "Module 23: Solana Development with Rust | PrepSpaces",
    description: "Master Solana development with Rust and Anchor: accounts model, Sealevel parallel execution, Proof of History, PDAs, Cross-Program Invocations (CPI), SPL Tokens, and build a full token-management DApp.",
    keywords: "Solana, Rust, Anchor, Program Derived Address, PDA, CPI, SPL Token, Token-2022, Sealevel, Proof of History, Web3, Smart Contracts",
    canonical: `${BASE_URL}/learning/blockchain/solana-rust`,
  },

  "/learning/blockchain/hyperledger-fabric": {
    title: "Module 22: Hyperledger Fabric & Enterprise Blockchain | PrepSpaces",
    description: "Master Hyperledger Fabric 3.1.x and enterprise distributed ledgers: execute-order-validate consensus, MSP identity management, isolated channels, Private Data Collections (PDC), Go chaincode, CouchDB rich queries, and Docker deployment.",
    keywords: "Hyperledger Fabric, enterprise blockchain, permissioned blockchain, Go chaincode, Membership Service Provider, MSP, Fabric CA, Private Data Collections, PDC, CouchDB, execute-order-validate, Raft consensus, supply chain blockchain",
    canonical: `${BASE_URL}/learning/blockchain/hyperledger-fabric`,
  },
  "/learning/blockchain/daos-governance": {
    title: "Module 21: DAOs & Blockchain Governance | PrepSpaces",
    description: "Master Decentralized Autonomous Organizations (DAOs) and governance architecture: ERC20Votes checkpoints, OpenZeppelin Governor, TimelockController security, quadratic voting, treasury management, and legal wrappers.",
    keywords: "DAO, blockchain governance, decentralized autonomous organization, ERC20Votes, OpenZeppelin Governor, TimelockController, quadratic voting, treasury management, governance attack, Web3 governance",
    canonical: `${BASE_URL}/learning/blockchain/daos-governance`,
  },
  "/learning/blockchain/oracles-chainlink": {
    title: "Module 20: Oracles & Chainlink Architecture | PrepSpaces",
    description: "Master blockchain oracles and Chainlink infrastructure: deterministic consensus boundaries, Data Feeds, latestRoundData() validation, VRF v2.5 verifiable randomness, Offchain Reporting (OCR), Chainlink Runtime Environment (CRE), and flash loan price manipulation defense.",
    keywords: "blockchain oracles, Chainlink, Data Feeds, latestRoundData, AggregatorV3Interface, VRF v2.5, verifiable random function, Offchain Reporting, OCR, Chainlink Runtime Environment, CRE, data freshness, flash loan attack, oracle problem, proof of reserve, L2 sequencer uptime feed, decentralized oracle network, DON",
    canonical: `${BASE_URL}/learning/blockchain/oracles-chainlink`,
  },
  "/learning/blockchain/layer-2-scaling": {
    title: "Module 19: Layer 2 & Blockchain Scaling | PrepSpaces",
    description: "Master Ethereum Layer 2 architecture and blockchain scaling: Optimistic Rollups vs ZK Rollups, interactive dispute bisection, validity proofs, EIP-4844 blobs, data availability sampling, sequencer economics, and cross-chain bridge invariants.",
    keywords: "Layer 2 scaling, blockchain scaling, Ethereum rollups, Optimistic Rollups, ZK Rollups, Arbitrum Nitro, Optimism OP Stack, Polygon CDK, zkSync Era, EIP-4844, blobs, proto-danksharding, data availability sampling, DAS, interactive bisection, fraud proofs, validity proofs, sequencers, cross-chain bridges, lock-and-mint invariant",
    canonical: `${BASE_URL}/learning/blockchain/layer-2-scaling`,
  },
  "/learning/blockchain/security-vulnerabilities": {
    title: "Module 18: Blockchain Security & Smart Contract Auditing | PrepSpaces",
    description: "Master Solidity smart contract security and auditing: threat modeling, reentrancy attacks, Checks-Effects-Interactions (CEI), flash loan oracle manipulation, delegatecall storage collisions, Slither static analysis, Foundry fuzzing, formal verification, and professional audit reports.",
    keywords: "blockchain security, smart contract auditing, Solidity security, reentrancy, checks-effects-interactions, CEI, flash loan attack, oracle manipulation, delegatecall, storage collision, EIP-1967, Slither static analysis, Foundry fuzz testing, property-based testing, formal verification, Hoare logic, responsible disclosure, audit report, SWC registry",
    canonical: `${BASE_URL}/learning/blockchain/security-vulnerabilities`,
  },
  "/learning/blockchain/erc-token-standards": {
    title: "ERC Token Standards Architecture & Development | PrepSpaces",
    description: "Deep dive into ERC-20, ERC-721, and ERC-1155 token architecture. Learn allowance front-running mitigations, safeTransferFrom receiver callbacks, batch transfers, and vesting mathematics.",
    keywords: "ERC-20 architecture, ERC-721 metadata, ERC-1155 batch transfer, safeTransferFrom, tokenomics, vesting schedules, OpenZeppelin contracts",
    canonical: `${BASE_URL}/learning/blockchain/tokens`,
  },
  "/learning/blockchain/transaction-signing": {
    title: "Ethereum Transaction Signing & ECDSA Cryptography | PrepSpaces",
    description: "Deep dive into Ethereum transaction signing: EIP-1559 envelopes, ECDSA (r, s, v/yParity), personal_sign, Sign-In with Ethereum (SIWE), and nonce management.",
    keywords: "Ethereum transaction signing, ECDSA, secp256k1, EIP-1559, personal_sign, SIWE, nonce gap, gas price replacement",
    canonical: `${BASE_URL}/learning/blockchain/wallets-keys`,
  },
  "/learning/blockchain/smart-contract-testing": {
    title: "Smart Contract Quality Assurance & Testing Frameworks | PrepSpaces",
    description: "Comprehensive guide to testing Solidity smart contracts using Foundry Forge and Hardhat. Learn unit testing, fuzzing, invariants, mocks, fixtures, and execution debugging.",
    keywords: "Solidity testing, Foundry Forge, Hardhat, property-based testing, smart contract security, invariant handlers",
    canonical: `${BASE_URL}/learning/blockchain/testing`,
  },
  "/learning/blockchain/contract-architecture": {
    title: "Module 9: Smart Contract Development & Architecture | PrepSpaces",
    description: "Master end-to-end decentralized application engineering: requirements analysis, threat modeling, on-chain vs off-chain boundaries, factory pattern, registry pattern, pull payments, escrow state machines, multi-contract systems, OpenZeppelin integration, UUPS proxies, and The Graph event indexing.",
    keywords: "Smart contract architecture, DApp lifecycle, Factory pattern, Escrow contract, Pull payment pattern, Checks-Effects-Interactions, State machine, The Graph indexer, Contract verification, OpenZeppelin",
    canonical: `${BASE_URL}/learning/blockchain/architecture`,
  },
  "/learning/ai/math": {
    title: "Module 2: Mathematics for AI & Machine Learning | PrepSpaces",
    description: "Master linear algebra, vector calculus, probability distributions, statistics, and loss optimization for artificial intelligence and machine learning.",
    canonical: `${BASE_URL}/learning/ai/math`,
  },
  "/learning/ai/machine-learning": {
    title: "Module 3: Machine Learning Fundamentals & Scikit-Learn | PrepSpaces",
    description: "Master supervised regression, classification algorithms, unsupervised clustering, feature engineering pipelines, cross-validation, and production model evaluation.",
    canonical: `${BASE_URL}/learning/ai/machine-learning`,
  },
  "/learning/ai/deep-learning": {
    title: "Module 4: Deep Learning & Neural Network Engineering | PrepSpaces",
    description: "Master artificial neurons, multilayer perceptrons, backpropagation via the chain rule, activation functions, loss optimization, and deep learning in PyTorch.",
    canonical: `${BASE_URL}/learning/ai/deep-learning`,
  },
  "/learning/ai/nlp": {
    title: "Module 5: Natural Language Processing (NLP) Engineering | PrepSpaces",
    description: "Master linguistic foundations, production regex preprocessing, BPE tokenization, lemmatization, POS & NER with spaCy, TF-IDF, Word2Vec, BiLSTMs in PyTorch, and attention.",
    canonical: `${BASE_URL}/learning/ai/nlp`,
  },
  "/learning/ai/transformers": {
    title: "Module 6: Transformer Architecture from Scratch | PrepSpaces",
    description: "Build an encoder-decoder Transformer from scratch in PyTorch: scaled dot-product attention, multi-head subspaces, sinusoidal positional encodings, causal masks, and translation.",
    keywords: "Transformer architecture, Attention is All You Need, PyTorch Transformer, self-attention, multi-head attention, LLM architecture, Generative AI course",
    canonical: `${BASE_URL}/learning/ai/transformers`,
  },
  "/learning/ai/llms": {
    title: "Module 7: Large Language Models: GPT, Llama & Qwen | PrepSpaces",
    description: "Master modern Large Language Models: GPT, Llama 4 MoE, Qwen3, decoder-only Transformer architecture, next-token prediction, KV-caching, quantization, and MiniGPT from scratch.",
    canonical: `${BASE_URL}/learning/ai/llms`,
  },
  "/learning/ai/fine-tuning": {
    title: "Module 8: LLM Training & Fine-Tuning Foundations (LoRA & QLoRA) | PrepSpaces",
    description: "Master the complete LLM training lifecycle, supervised fine-tuning (SFT), assistant loss masking, parameter-efficient fine-tuning (PEFT), LoRA rank decomposition, and QLoRA 4-bit NF4 quantization.",
    canonical: `${BASE_URL}/learning/ai/fine-tuning`,
  },
  "/learning/ai/prompt-engineering": {
    title: "Module 9: Prompt Engineering & Structured LLM Outputs | PrepSpaces",
    description: "Master production prompt engineering, message role hierarchies, zero-shot and few-shot demonstrations, Chain-of-Thought, strict JSON Schema generation, Pydantic validation, and prompt injection defense.",
    canonical: `${BASE_URL}/learning/ai/prompt-engineering`,
  },
  "/learning/ai/vector-databases": {
    title: "Module 10: Embeddings, Vector Databases & Semantic Search | PrepSpaces",
    description: "Master dense embeddings, cosine similarity, Euclidean distance, FAISS indexing (Flat, IVF, HNSW, PQ), ChromaDB collections and metadata filtering, document chunking strategies, hybrid BM25 search, and cross-encoder rerankers.",
    canonical: `${BASE_URL}/learning/ai/vector-databases`,
  },
  "/learning/ai/rag-architecture": {
    title: "Module 11: Retrieval-Augmented Generation (RAG) Engineering | PrepSpaces",
    description: "Master enterprise RAG engineering: multi-format document ingestion, token-aware chunking, dense/sparse hybrid search with Reciprocal Rank Fusion, Cross-Encoder reranking, token budgeting, advanced agentic RAG, and Ragas evaluation.",
    canonical: `${BASE_URL}/learning/ai/rag-architecture`,
  },
  "/learning/ai/multimodal-ai": {
    title: "Module 12: Multimodal Generative AI (Vision & Audio) | PrepSpaces",
    description: "Master multimodal AI architectures: Vision Transformers (ViT), Projection Adapters, CLIP contrastive learning, Faster-Whisper speech-to-text, neural TTS with HiFi-GAN vocoders, real-time voice agents with barge-in, and Multimodal RAG.",
    canonical: `${BASE_URL}/learning/ai/multimodal-ai`,
  },
  "/learning/ai/ai-agents": {
    title: "Module 13: AI Agents & Tool-Calling Systems | PrepSpaces",
    description: "Master autonomous AI agent architecture: structured function calling schemas, ReAct observe-think-act loops, task planning DAGs, durable FSM state checkpointing, cognitive memory systems, Model Context Protocol (MCP), and multi-agent orchestration.",
    canonical: `${BASE_URL}/learning/ai/ai-agents`,
  },
  "/learning/ai/multi-agent-systems": {
    title: "Module 14: Multi-Agent AI Systems & Orchestration | PrepSpaces",
    description: "Master multi-agent AI systems: intelligent routing, planner-executor architecture, DAG dependency scheduling, sequential & parallel workflows, blackboard shared state, conflict resolution, circuit breakers, and Agent2Agent (A2A) protocol.",
    canonical: `${BASE_URL}/learning/ai/multi-agent-systems`,
  },
  "/learning/ai/graph-rag": {
    title: "Module 15: Advanced RAG & Knowledge Engineering | PrepSpaces",
    description: "Master Graph RAG and Knowledge Engineering: Dense + BM25 hybrid search, Reciprocal Rank Fusion (RRF), Neo4j Cypher property graphs, automated triple extraction, Microsoft GraphRAG Leiden community detection, multi-hop reasoning, HyDE, and Ragas evaluation.",
    canonical: `${BASE_URL}/learning/ai/graph-rag`,
  },
  "/learning/ai/llm-evaluation": {
    title: "Module 16: AI Evaluation, Alignment & Safety Engineering | PrepSpaces",
    description: "Master AI evaluation, alignment, and safety engineering: hallucination detection, atomic claim decomposition, LLM-as-a-judge, adversarial red teaming, OWASP Top 10 for LLMs, defense-in-depth guardrails, RLHF, DPO, Constitutional AI, and NIST AI RMF governance.",
    canonical: `${BASE_URL}/learning/ai/llm-evaluation`,
  },
  "/learning/ai/inference-serving": {
    title: "Module 17: LLM Inference & Model Serving Engineering | PrepSpaces",
    description: "Master high-throughput LLM inference and serving: vLLM, PagedAttention, continuous iteration-level batching, Ollama local runtime, Hugging Face TGI, post-training quantization (AWQ, GPTQ, GGUF), KV cache memory formulas, prefill vs decode profiling, and Server-Sent Events (SSE) progressive streaming.",
    canonical: `${BASE_URL}/learning/ai/inference-serving`,
  },
  "/learning/ai/backend-engineering": {
    title: "Module 18: AI Backend Engineering & API Development | PrepSpaces",
    description: "Master asynchronous AI backend engineering: FastAPI, Starlette ASGI, Pydantic V2 validation, Redis Token Bucket rate limiting, Server-Sent Events (SSE) token streaming, JWT Argon2id authentication, object-level authorization (BOLA defense), and Celery task fleets.",
    canonical: `${BASE_URL}/learning/ai/backend-engineering`,
  },
  "/learning/ai/mlops-deployment": {
    title: "Module 19: AI MLOps, Deployment & CI/CD | PrepSpaces",
    description: "Master enterprise MLOps and cloud deployment: multi-stage Docker containerization, MLflow experiment tracking and model registry, DVC data versioning, GitHub Actions CI/CD with automated evaluation gates, Kubernetes Canary & Blue-Green rollouts, and Evidently AI data drift monitoring.",
    canonical: `${BASE_URL}/learning/ai/mlops-deployment`,
  },
  "/learning/ai/scalability-optimization": {
    title: "Module 20: AI Scalability, Optimization & Observability | PrepSpaces",
    description: "Master high-scale AI engineering: Little's Law capacity planning, GPU VRAM dimensioning, GQA KV cache compression, TTFT/TPOT latency profiling, continuous iteration batching, Redis multi-tier caching, Prometheus & Grafana SRE golden signals, and resilient circuit breaking.",
    canonical: `${BASE_URL}/learning/ai/scalability-optimization`,
  },
  "/learning/ai/fine-tuning-domain": {
    title: "Module 21: Fine-Tuning LLMs for Domain-Specific Applications | PrepSpaces",
    description: "Master enterprise domain LLM fine-tuning: parameter-efficient fine-tuning (PEFT), LoRA matrix decomposition, QLoRA 4-bit NF4 quantization, conversational JSONL dataset engineering, SFTTrainer with response-only loss masking, model merging, and vLLM deployment.",
    canonical: `${BASE_URL}/learning/ai/fine-tuning-domain`,
  },
  "/learning/ai/scratch-slm": {
    title: "Module 22: Building Small Language Models from Scratch | PrepSpaces",
    description: "Learn how to build a small language model (SLM) from scratch in PyTorch: understand GPT architecture, character and BPE tokenization, learnable positional embeddings, scaled dot-product attention with causal masking, Pre-LayerNorm transformer blocks, next-token prediction with cross-entropy and AdamW, and autoregressive text generation.",
    canonical: `${BASE_URL}/learning/ai/scratch-slm`,
  },
  "/learning/ai/system-design": {
    title: "Module 23: AI System Design & Real-World Architecture | PrepSpaces",
    description: "Design and scale enterprise AI systems: 6-layer production architecture, RAG vs fine-tuning decision matrices, circuit breakers and graceful degradation, polyglot storage, real-time voice streaming with VAD and barge-in, Little's Law GPU capacity planning, and OWASP GenAI Top 10 security.",
    canonical: `${BASE_URL}/learning/ai/system-design`,
  },
  "/learning/ai/final-capstone": {
    title: "Module 24: Final AI Engineering Capstone | PrepSpaces",
    description: "Build and deploy an enterprise AI Technical Interview Platform: end-to-end full-stack AI system, hybrid RAG with pgvector, server-authoritative 7-state machine, streaming voice with Silero VAD and barge-in, Pydantic rubric validation, golden evaluation datasets, and technical viva defense.",
    canonical: `${BASE_URL}/learning/ai/final-capstone`,
  },
  "/learning/ai/foundations": {
    title: "Module 1: AI Engineering Foundations & Python for AI | PrepSpaces",
    description: "Learn AI taxonomy, agent perception and reasoning, Python internals, SIMD vectorization with NumPy, Pandas dataframes, and end-to-end AI workflows.",
    canonical: `${BASE_URL}/learning/ai`,
  },
  "/learning/os": {
    title: "Operating Systems Master Course — Kernel Internals & Systems Thinking | PrepSpaces",
    description: "Master operating systems internals, kernel architectures, process scheduling, virtual memory, concurrency, and Linux systems programming.",
    canonical: `${BASE_URL}/learning/os`,
  },
  "/learning/os/intro": {
    title: "Module 1: Introduction to Operating Systems and Systems Thinking | PrepSpaces",
    description: "Learn why operating systems exist, hardware abstraction layers, kernel vs user space, system calls, and Linux inspection labs.",
    canonical: `${BASE_URL}/learning/os`,
  },
  "/learning/os/architecture": {
    title: "Module 2: Computer Architecture for OS Engineers | PrepSpaces",
    description: "Master CPU execution, registers, privilege rings, interrupts, MMU page translation, TLBs, DMA, and system boot stages.",
    canonical: `${BASE_URL}/learning/os/architecture`,
  },
  "/learning/os/systems-programming": {
    title: "Module 3: C Programming & Systems Programming Model | PrepSpaces",
    description: "Master C memory models, virtual address space layouts, ELF binaries, static and dynamic linking, AddressSanitizer, and POSIX system interfaces.",
    canonical: `${BASE_URL}/learning/os/systems-programming`,
  },
  "/learning/os/syscalls": {
    title: "Module 4: OS Interfaces, System Calls & Program Execution | PrepSpaces",
    description: "Master system call transitions, file descriptors, fork, execvp, waitpid, process lifecycle, signals, pipes, and strace diagnostics.",
    canonical: `${BASE_URL}/learning/os/syscalls`,
  },
  "/learning/os/processes": {
    title: "Module 5: Processes and Process Lifecycle | PrepSpaces",
    description: "Master process abstractions, kernel task_struct (PCB), 5-state transitions, context switching, orphans, zombies, and Linux /proc exploration.",
    canonical: `${BASE_URL}/learning/os/processes`,
  },
  "/learning/os/scheduling": {
    title: "Module 6: CPU Scheduling and Performance | PrepSpaces",
    description: "Master FCFS, SJF, SRTF, Round Robin, Multilevel Feedback Queues (MLFQ), context-switch overhead, CPU affinity, and Linux EEVDF.",
    canonical: `${BASE_URL}/learning/os/scheduling`,
  },
  "/learning/os/threads": {
    title: "Module 7: Threads and Multithreaded Programming | PrepSpaces",
    description: "Master POSIX threads (pthreads), shared vs private state, threading models (1:1, N:1, M:N), Amdahl's Law, and cache false sharing mitigation.",
    canonical: `${BASE_URL}/learning/os/threads`,
  },
  "/learning/os/concurrency": {
    title: "Module 8: Concurrency, Synchronization and Deadlocks | PrepSpaces",
    description: "Master race conditions, critical sections, POSIX mutexes, condition variables, semaphores, C11 memory ordering, Coffman deadlock conditions, and linearizability.",
    canonical: `${BASE_URL}/learning/os/concurrency`,
  },
  "/learning/os/memory": {
    title: "Module 9: Memory Hierarchy and Memory Allocation | PrepSpaces",
    description: "Master virtual address spaces, stack frames, heap allocators, first-fit vs best-fit vs buddy allocation, fragmentation, and cache locality.",
    canonical: `${BASE_URL}/learning/os/memory`,
  },
  "/learning/os/virtual-memory": {
    title: "Module 10: Virtual Memory and Address Translation | PrepSpaces",
    description: "Master hardware MMU address translation, hierarchical page tables, PTE flags, TLB hit rates, Effective Access Time (EAT), and Copy-on-Write.",
    canonical: `${BASE_URL}/learning/os/virtual-memory`,
  },
  "/learning/os/demand-paging": {
    title: "Module 11: Demand Paging and Page Replacement | PrepSpaces",
    description: "Master demand paging, minor and major faults, working sets, thrashing, FIFO, Optimal, LRU, Clock, Belady's Anomaly, and Linux memory pressure.",
    canonical: `${BASE_URL}/learning/os/demand-paging`,
  },
  "/learning/os/virtualization": {
    title: "Module 12: Advanced Memory, Virtual Machines and Containers | PrepSpaces",
    description: "Master memory-mapped I/O, huge pages, NUMA nodes, hypervisors, EPT/NPT two-stage translation, Linux namespaces, and cgroup v2 memory limits.",
    canonical: `${BASE_URL}/learning/os/virtualization`,
  },
  "/learning/os/filesystems": {
    title: "Module 13: Filesystems and Storage Architecture | PrepSpaces",
    description: "Master files, directories, inodes, dentries, extents, journaling, crash consistency, VFS, page cache writeback, fsync, and ext4/XFS/Btrfs design.",
    canonical: `${BASE_URL}/learning/os/filesystems`,
  },
  "/learning/os/storage": {
    title: "Module 14: Storage Architecture, I/O Scheduling & Performance | PrepSpaces",
    description: "Master HDDs, flash SSDs, NVMe parallel queues, Little's Law, Linux I/O schedulers, DMA, write amplification, and io_uring.",
    canonical: `${BASE_URL}/learning/os/storage`,
  },
  "/learning/os/ipc": {
    title: "Module 15: IPC, Pipes, Shared Memory & Signals | PrepSpaces",
    description: "Master interprocess communication, anonymous pipes, named FIFOs, Unix domain sockets, POSIX shared memory, semaphores, signals, and backpressure.",
    canonical: `${BASE_URL}/learning/os/ipc`,
  },
  "/learning/os/crash-consistency": {
    title: "Module 16: Crash Consistency, Durability and Recovery | PrepSpaces",
    description: "Master crash consistency, page cache write ordering, fsync, atomic file replacement, journaling, copy-on-write, and disaster recovery validation.",
    canonical: `${BASE_URL}/learning/os/crash-consistency`,
  },
  "/learning/os/kernel-architecture": {
    title: "Module 17: Kernel Architecture & System Implementation | PrepSpaces",
    description: "Master kernel internals, boot flow from UEFI to PID 1, system-call dispatch tables, trap handling, spinlock interrupt safety, and MIT xv6 vs Linux.",
    canonical: `${BASE_URL}/learning/os/kernel-architecture`,
  },
  "/learning/os/diagnostics": {
    title: "Module 18: Linux Internals & Performance Diagnostics | PrepSpaces",
    description: "Master Linux performance diagnostics, /proc, /sys, vmstat, iostat, perf, strace, PSI stalls, and evidence-based bottleneck triage.",
    canonical: `${BASE_URL}/learning/os/diagnostics`,
  },
  "/learning/os/networking": {
    title: "Module 19: OS Networking & Network I/O | PrepSpaces",
    description: "Master the Linux kernel network stack, TCP/UDP sockets, non-blocking I/O, epoll event loops, socket buffers, application backpressure, and network namespaces.",
    canonical: `${BASE_URL}/learning/os/networking`,
  },
  "/learning/os/security": {
    title: "Module 20: OS Security, Isolation & Reliability | PrepSpaces",
    description: "Master Linux identities, capabilities, POSIX permissions, cgroup v2 limits, seccomp filters, Secure Boot, DoS defenses, and STRIDE threat modeling.",
    canonical: `${BASE_URL}/learning/os/security`,
  },
  "/learning/os/advanced-sync": {
    title: "Module 21: Advanced Synchronization & Multiprocessor Systems | PrepSpaces",
    description: "Master multiprocessor synchronization, spinlocks, atomics, lock-free queues, memory ordering, cache coherence, false sharing, NUMA, and RCU.",
    canonical: `${BASE_URL}/learning/os/advanced-sync`,
  },
  "/learning/os/testing": {
    title: "Module 22: OS Design, Testing & Failure Analysis | PrepSpaces",
    description: "Master systems testing, component invariants, fault injection, ThreadSanitizer race detection, kernel panics, and performance regression gates.",
    canonical: `${BASE_URL}/learning/os/testing`,
  },
  "/learning/os/design-testing": {
    title: "Module 22: OS Design, Testing & Failure Analysis | PrepSpaces",
    description: "Master systems testing, component invariants, fault injection, ThreadSanitizer race detection, kernel panics, and performance regression gates.",
    canonical: `${BASE_URL}/learning/os/testing`,
  },
  "/learning/os/capstone": {
    title: "Module 23 Capstone: Build an OS Component (xv6/RISC-V) | PrepSpaces",
    description: "Build, extend, and test an educational operating system component using MIT xv6 on RISC-V, system call traps, and engineering verification.",
    canonical: `${BASE_URL}/learning/os/capstone`,
  },
  "/learning/os/final-capstone": {
    title: "Module 24: Final Capstone — Operating Systems Engineering Lab | PrepSpaces",
    description: "Culminating operating systems engineering project. Implement bounded concurrent worker queues, performance diagnostic tools, or virtual memory simulators.",
    canonical: `${BASE_URL}/learning/os/final-capstone`,
  },
  "/learning/networks": {
    title: "Module 1: Introduction to Computer Networks & Internet Architecture | PrepSpaces",
    description: "Master computer networks from physical signals and Ethernet switching to global BGP routing, packet switching math, TCP/IP protocols, and network security.",
    canonical: `${BASE_URL}/learning/networks`,
  },
  "/learning/networks/intro": {
    title: "Module 1: Introduction to Computer Networks & Internet Architecture | PrepSpaces",
    description: "Master computer networks from physical signals and Ethernet switching to global BGP routing, packet switching math, TCP/IP protocols, and network security.",
    canonical: `${BASE_URL}/learning/networks`,
  },
  "/learning/networks/models": {
    title: "Module 2: Network Models — OSI & TCP/IP Protocol Architecture | PrepSpaces",
    description: "Master OSI 7-layer and TCP/IP 4-layer network models, protocol encapsulation, router frame re-framing, Wireshark packet dissection, and layered troubleshooting.",
    canonical: `${BASE_URL}/learning/networks/models`,
  },
  "/learning/networks/physical": {
    title: "Module 3: Physical Layer & Data Transmission | PrepSpaces",
    description: "Master physical layer signals, Nyquist and Shannon channel capacity, optical power budgets, line coding (NRZ, Manchester, PAM-4), and ethtool transceiver diagnostics.",
    canonical: `${BASE_URL}/learning/networks/physical`,
  },
  "/learning/networks/datalink": {
    title: "Module 4: Data Link Layer & Ethernet Switching | PrepSpaces",
    description: "Master Ethernet frame structures, CAM table MAC learning, ARP resolution, 802.1Q VLAN trunking, Spanning Tree Protocol (STP), and Layer 2 link security.",
    canonical: `${BASE_URL}/learning/networks/datalink`,
  },
  "/learning/networks/ipv4": {
    title: "Module 5: IPv4 Addressing, Subnetting & Enterprise Planning | PrepSpaces",
    description: "Master 32-bit binary arithmetic, CIDR notation, subnet calculations, VLSM address optimization, RFC 1918 private addressing, and NAT/PAT connection tracking.",
    canonical: `${BASE_URL}/learning/networks/ipv4`,
  },
  "/learning/networks/ipv6": {
    title: "Module 6: IPv6 Architecture, Modern Addressing & Transition Engineering | PrepSpaces",
    description: "Master 128-bit hexadecimal addressing, address compression rules, Global Unicast, Link-Local, Neighbor Discovery Protocol (NDP), SLAAC autoconfiguration, DHCPv6, dual-stack networks, transition mechanisms (NAT64/DNS64), and IPv6 defense-in-depth.",
    canonical: `${BASE_URL}/learning/networks/ipv6`,
  },
  "/learning/networks/routing": {
    title: "Module 7: Routing and Router Architecture | PrepSpaces",
    description: "Master Longest-Prefix Matching (LPM), RIB vs FIB data structures, hop-by-hop TTL frame re-encapsulation, Dijkstra link-state calculations in OSPF, BGP interdomain policy, and network fault troubleshooting.",
    canonical: `${BASE_URL}/learning/networks/routing`,
  },
  "/learning/networks/config": {
    title: "Module 8: ICMP, ARP, DHCP & Network Configuration | PrepSpaces",
    description: "Master host configuration protocols, DHCP DORA lease lifecycle, ARP address resolution and spoofing, ICMP diagnostics, DNS name resolution dependencies, and tcpdump packet analysis.",
    canonical: `${BASE_URL}/learning/networks/config`,
  },
  "/learning/networks/tcp": {
    title: "Module 9: TCP — Reliable Transport & Performance Engineering | PrepSpaces",
    description: "Master TCP internals, 3-way handshake, 11 connection states, sliding windows, flow control (rwnd), congestion control (cwnd), Fast Retransmit, PMTUD black holes, BDP calculation, and SYN cookies.",
    canonical: `${BASE_URL}/learning/networks/tcp`,
  },
  "/learning/networks/udp": {
    title: "Module 10: UDP, QUIC & Modern Transport Protocols | PrepSpaces",
    description: "Master UDP datagrams, 8-byte headers, checksum verification, application-managed reliability, QUIC (RFC 9000), HTTP/3, 0-RTT handshakes, Head-of-Line blocking elimination, connection migration, and DDoS amplification defense.",
    canonical: `${BASE_URL}/learning/networks/udp`,
  },
  "/learning/networks/dns": {
    title: "Module 11: DNS & Internet Naming Architecture | PrepSpaces",
    description: "Master global DNS hierarchy, root servers, recursive vs iterative resolution, 12-byte wire headers, resource records (A, AAAA, CNAME, MX, TXT, PTR), negative caching, DoH/DoT encryption, DNSSEC trust chains, and DNS tunneling forensics.",
    canonical: `${BASE_URL}/learning/networks/dns`,
  },
  "/learning/networks/application-layer": {
    title: "Module 12: Application Protocols & Web Networking | PrepSpaces",
    description: "Master HTTP/1.1 semantics, status codes, conditional caching (ETags), TLS 1.3 handshakes, X.509 PKI certificates, reverse proxies, REST APIs, CORS, and WebSockets.",
    canonical: `${BASE_URL}/learning/networks/application-layer`,
  },
  "/learning/networks/wireless": {
    title: "Module 13: Wireless, Wi-Fi & Mobile Networking | PrepSpaces",
    description: "Master IEEE 802.11 Wi-Fi generations (Wi-Fi 4-7), RF propagation, channel planning, WPA3-SAE, enterprise 802.1X EAP-TLS, Bluetooth LE, 5G Core, and WIPS defense.",
    canonical: `${BASE_URL}/learning/networks/wireless`,
  },
  "/learning/networks/switching": {
    title: "Module 14: Switching, VLANs & Enterprise LAN Design | PrepSpaces",
    description: "Master hierarchical campus networks, 802.1Q trunking, inter-VLAN routing (ROAS and SVIs), 802.1w RSTP loop prevention, LACP link aggregation, and Layer 2 switch port security.",
    canonical: `${BASE_URL}/learning/networks/switching`,
  },
  "/learning/networks/firewalls": {
    title: "Module 15: Network Services, Firewalls & Access Control | PrepSpaces",
    description: "Master stateful packet inspection, conntrack, ACL rule ordering, NAT, IPsec/WireGuard VPNs, Suricata IDS/IPS, bastion jump hosts, and Linux nftables.",
    canonical: `${BASE_URL}/learning/networks/firewalls`,
  },
  "/learning/networks/enterprise-cloud": {
    title: "Module 16: Enterprise, Data Center & Cloud Networking | PrepSpaces",
    description: "Master data center leaf-spine fabrics, ECMP routing, multi-tier cloud VPCs, Layer 4/7 load balancing, VXLAN overlays, MTU engineering, and Zero Trust.",
    canonical: `${BASE_URL}/learning/networks/enterprise-cloud`,
  },
  "/learning/networks/threat-modeling": {
    title: "Module 17: Network Security Fundamentals & Threat Modeling | PrepSpaces",
    description: "Master the CIA triad, explicit trust boundaries, attack surface reduction, STRIDE threat modeling, TLS 1.3 AEAD cryptography, and qualitative risk assessment.",
    canonical: `${BASE_URL}/learning/networks/threat-modeling`,
  },
  "/learning/networks/packet-analysis": {
    title: "Module 18: Packet Analysis & Network Reconnaissance | PrepSpaces",
    description: "Master Wireshark 3-pane dissection, display filters, tcpdump command-line capture, BPF filters, Nmap port states, and evidence integrity hashing.",
    canonical: `${BASE_URL}/learning/networks/packet-analysis`,
  },
  "/learning/networks/attacks-defenses": {
    title: "Module 19: Common Network Attacks & Defensive Countermeasures | PrepSpaces",
    description: "Master network attack vectors and mitigations: ARP cache poisoning vs Dynamic ARP Inspection (DAI), DNS cache poisoning vs DNSSEC, IP spoofing vs uRPF, TCP SYN floods vs SYN cookies, and VLAN hopping defenses.",
    canonical: `${BASE_URL}/learning/networks/attacks-defenses`,
  },
  "/learning/networks/ids-ips-soc": {
    title: "Module 20: IDS/IPS, SOC Monitoring and Incident Response | PrepSpaces",
    description: "Master network intrusion detection and prevention: Passive IDS vs Inline IPS, Suricata and Snort 3 rule authoring, Zeek telemetry logs, multi-source IoC correlation, SIEM triage, and NIST SP 800-61 incident response.",
    canonical: `${BASE_URL}/learning/networks/ids-ips-soc`,
  },
  "/learning/networks/network-automation": {
    title: "Module 21: Network Programming and Automation | PrepSpaces",
    description: "Master Python network programming and automation: TCP/UDP socket lifecycles, dual-stack DNS resolution with socket.getaddrinfo, HTTP client probing, ThreadPoolExecutor concurrency, RESTCONF/NETCONF idempotency, and JSONL diagnostics.",
    canonical: `${BASE_URL}/learning/networks/network-automation`,
  },
  "/learning/networks/advanced-routing": {
    title: "Module 22: Advanced Routing, Performance and Troubleshooting | PrepSpaces",
    description: "Master BGP routing policy, OSPF link-state convergence, Bufferbloat queueing dynamics, Path MTU Discovery (PMTUD) black holes, asymmetric routing across stateful firewalls, and enterprise root-cause analysis (RCA).",
    canonical: `${BASE_URL}/learning/networks/advanced-routing`,
  },
  "/learning/networks/security-architecture": {
    title: "Module 23: Modern Network Security Architecture | PrepSpaces",
    description: "Master Zero Trust (NIST SP 800-207), microsegmentation, secure DNS (DoH/DoT/DNSSEC), TLS 1.3 certificate lifecycle, WireGuard vs IPsec cryptokey routing, Kubernetes NetworkPolicies, and Network Detection & Response (NDR).",
    canonical: `${BASE_URL}/learning/networks/security-architecture`,
  },
  "/learning/networks/final-capstone": {
    title: "Module 24: Final Capstone — Network Engineering and Security Lab | PrepSpaces",
    description: "Build and audit an enterprise-grade segmented network lab featuring 802.1Q VLAN trunking, inter-VLAN routing, stateful firewall rules, HSRP/VRRP gateway redundancy, packet captures, iperf3 benchmarks, and complete engineering reports.",
    canonical: `${BASE_URL}/learning/networks/final-capstone`,
  },
  "/learn/computer-networks": {
    title: "Computer Networks & Internet Engineering Course | PrepSpaces",
    description: "University-level computer networks course based on MIT, Stanford, Berkeley, CMU, and Princeton curricula. Packet switching, sockets, routing, and Wireshark labs.",
    canonical: `${BASE_URL}/learning/networks`,
  },
  "/learn/system-design": {
    title: "System Design Course for Beginners | PrepSpaces",
    description: "Master large-scale distributed systems, architectural thinking, capacity estimation, microservices, and system design interview questions.",
    canonical: `${BASE_URL}/learning/system-design`,
  },
  "/learn/cloud-computing": {
    title: "Cloud Computing Course and Interview Preparation | PrepSpaces",
    description: "Master enterprise public cloud architecture, AWS, Azure, GCP, VPC networking, compute, storage, and cloud engineering interview questions.",
    canonical: `${BASE_URL}/learning/cloud`,
  },
  "/learn/devops": {
    title: "DevOps Course and Interview Preparation | PrepSpaces",
    description: "Master modern production infrastructure, Linux systems, Docker, Kubernetes, CI/CD pipelines, and SRE interview preparation.",
    canonical: `${BASE_URL}/learning/devops/linux`,
  },

  // System Design Masterclass
  "/learning/system-design": {
    title: "System Design Course & Architecture Interview Preparation | PrepSpaces",
    description: "Complete guide to designing scalable distributed systems, high availability, microservices, and system design interview questions.",
    canonical: `${BASE_URL}/learning/system-design`,
  },
  "/learning/system-design/intro": {
    title: "Architectural Thinking & System Design Foundations — PrepSpaces",
    description: "Learn foundational architectural design principles, non-functional requirements, and trade-off matrices for distributed systems.",
    canonical: `${BASE_URL}/learning/system-design`,
  },
  "/learning/system-design/requirements": {
    title: "Requirements & Capacity Estimation Guide — PrepSpaces",
    description: "Learn how to estimate throughput (QPS/RPS), storage volumes, bandwidth, and memory caches during system design interviews.",
    canonical: `${BASE_URL}/learning/system-design/requirements`,
  },
  "/learning/system-design/networking": {
    title: "Networking, APIs & Communication Protocols — PrepSpaces",
    description: "Deep dive into REST, gRPC, WebSockets, HTTP/2, HTTP/3, and TCP/UDP communication patterns in modern architectures.",
    canonical: `${BASE_URL}/learning/system-design/networking`,
  },
  "/learning/system-design/architecture": {
    title: "Monoliths vs Microservices Architecture — PrepSpaces",
    description: "Compare monolithic architectures, modular monoliths, and microservices decomposition with real-world trade-off criteria.",
    canonical: `${BASE_URL}/learning/system-design/architecture`,
  },
  "/learning/system-design/databases": {
    title: "Relational Databases, NoSQL & Indexing Internals — PrepSpaces",
    description: "Master B-Trees, LSM-Trees, SQL indexing, NoSQL document/key-value stores, and database query optimization.",
    canonical: `${BASE_URL}/learning/system-design/databases`,
  },
  "/learning/system-design/caching": {
    title: "Distributed Caching, Redis & CDN Strategies — PrepSpaces",
    description: "Master cache-aside, write-through, write-behind, LRU/LFU eviction, and distributed caching invalidation strategies.",
    canonical: `${BASE_URL}/learning/system-design/caching`,
  },
  "/learning/system-design/replication": {
    title: "Database Replication, Partitioning & Sharding — PrepSpaces",
    description: "Master horizontal sharding, consistent hashing, single-leader vs multi-leader replication, and failover topologies.",
    canonical: `${BASE_URL}/learning/system-design/replication`,
  },
  "/learning/system-design/storage": {
    title: "Object Storage, File Systems, Search Engines & Data Pipelines — PrepSpaces",
    description: "Master cloud object storage, distributed file systems, inverted index search engines, batch and streaming data pipelines, and modern lakehouse architecture.",
    canonical: `${BASE_URL}/learning/system-design/storage`,
  },
  "/learning/system-design/distributed-systems": {
    title: "Distributed Systems, Clocks & Network Partitions — PrepSpaces",
    description: "Understand physical vs logical clocks (Lamport, Vector), network latency, timeouts, and CAP theorem nuances.",
    canonical: `${BASE_URL}/learning/system-design/distributed-systems`,
  },
  "/learning/system-design/consistency": {
    title: "Consistency Models, Linearizability & Quorum Systems — PrepSpaces",
    description: "Deep dive into strict consistency, sequential consistency, causal consistency, eventual consistency, and quorum math (R+W > N).",
    canonical: `${BASE_URL}/learning/system-design/consistency`,
  },
  "/learning/system-design/consensus": {
    title: "Distributed Consensus & Raft Protocol — PrepSpaces",
    description: "Interactive breakdown of distributed consensus, Paxos vs Raft, leader election, log replication, and split-brain defenses.",
    canonical: `${BASE_URL}/learning/system-design/consensus`,
  },
  "/learning/system-design/messaging": {
    title: "Message Queues, Kafka & Event-Driven Architecture — PrepSpaces",
    description: "Understand message brokers, RabbitMQ vs Apache Kafka, consumer groups, partitions, event sourcing, and delivery semantics.",
    canonical: `${BASE_URL}/learning/system-design/messaging`,
  },
  "/learning/system-design/transactions": {
    title: "Distributed Transactions, 2PC & Saga Orchestration — PrepSpaces",
    description: "Learn how to manage transactions across distributed microservices using Two-Phase Commit (2PC) and Saga patterns.",
    canonical: `${BASE_URL}/learning/system-design/transactions`,
  },
  "/learning/system-design/traffic": {
    title: "Load Balancing, Rate Limiting & Traffic Management — PrepSpaces",
    description: "Master L4/L7 load balancing algorithms, Token Bucket, Leaky Bucket rate limiting, circuit breakers, and backpressure.",
    canonical: `${BASE_URL}/learning/system-design/traffic`,
  },
  "/learning/system-design/scalability": {
    title: "Scalability & Performance Modeling — PrepSpaces",
    description: "Analyze system bottlenecks, vertical vs horizontal scaling, Amdahl's law, Universal Scalability Law, and performance tuning.",
    canonical: `${BASE_URL}/learning/system-design/scalability`,
  },
  "/learning/system-design/multi-region": {
    title: "Multi-Region Deployments & Disaster Recovery — PrepSpaces",
    description: "Design active-passive and active-active multi-region architectures, calculating RTO (Recovery Time Objective) and RPO.",
    canonical: `${BASE_URL}/learning/system-design/multi-region`,
  },
  "/learning/system-design/reliability": {
    title: "Reliability Engineering & Observability — PrepSpaces",
    description: "Master metrics, distributed tracing, structured logging, SLA/SLO/SLI calculation, and high-availability design.",
    canonical: `${BASE_URL}/learning/system-design/reliability`,
  },
  "/learning/system-design/security": {
    title: "System Design Security & Multi-Tenancy — PrepSpaces",
    description: "Architect zero-trust networks, OAuth2/OIDC token verification, RBAC/ABAC authorization, and data isolation at scale.",
    canonical: `${BASE_URL}/learning/system-design/security`,
  },
  "/learning/system-design/realtime": {
    title: "Real-Time Systems, WebSockets & Presence Servers — PrepSpaces",
    description: "Design live presence platforms, collaborative editing architectures, and scalable WebSocket connection managers.",
    canonical: `${BASE_URL}/learning/system-design/realtime`,
  },
  "/learning/system-design/search": {
    title: "Search Engines, Inverted Index & Vector Feeds — PrepSpaces",
    description: "Understand inverted index engines (Elasticsearch), full-text retrieval, relevance ranking, and activity feed generation.",
    canonical: `${BASE_URL}/learning/system-design/search`,
  },
  "/learning/system-design/ai-systems": {
    title: "AI Systems Design & Inference Serving at Scale — PrepSpaces",
    description: "Architect production machine learning systems, model serving pipelines, GPU scheduling, vector databases, and RAG architectures.",
    canonical: `${BASE_URL}/learning/system-design/ai-systems`,
  },
  "/learning/system-design/case-studies": {
    title: "System Design Case Studies (URL Shortener, Chat, Feed) — PrepSpaces",
    description: "Full end-to-end architectural case studies: TinyURL shortener, real-time WhatsApp-style chat, and Twitter feed algorithms.",
    canonical: `${BASE_URL}/learning/system-design/case-studies`,
  },
  "/learning/system-design/advanced-case-studies": {
    title: "Advanced System Design Case Studies (Uber, Netflix, Stripe) — PrepSpaces",
    description: "High-scale engineering deep dives: Ride-hailing dispatch, global video streaming CDN, and financial payment platforms.",
    canonical: `${BASE_URL}/learning/system-design/advanced-case-studies`,
  },
  "/learning/system-design/capstone": {
    title: "System Design Architecture Capstone Project — PrepSpaces",
    description: "Synthesize all distributed system principles into a complete, enterprise-grade architecture specification and design doc.",
    canonical: `${BASE_URL}/learning/system-design/capstone`,
  },

  // Cloud Computing Track
  "/learning/cloud": {
    title: "Cloud Computing Course & Interview Preparation | PrepSpaces",
    description: "Master public cloud architecture, AWS, Azure, GCP, availability zones, data center topologies, and cloud interview questions.",
    canonical: `${BASE_URL}/learning/cloud`,
  },
  "/learning/cloud/networking": {
    title: "Cloud Networking: VPCs, Subnets & Gateways — PrepSpaces",
    description: "Design enterprise VPC topologies, CIDR blocks, transit gateways, NAT gateways, and secure cloud perimeter networking.",
    canonical: `${BASE_URL}/learning/cloud/networking`,
  },
  "/learning/cloud/compute": {
    title: "Cloud Compute: Virtual Machines to Serverless — PrepSpaces",
    description: "Compare EC2 instances, spot instances, autoscaling groups, containers (ECS), and serverless execution models.",
    canonical: `${BASE_URL}/learning/cloud/compute`,
  },
  "/learning/cloud/storage": {
    title: "Cloud Storage: Object, Block & File Systems — PrepSpaces",
    description: "Deep dive into AWS S3, EBS, EFS, storage lifecycle policies, encryption at rest, and cloud data tiering.",
    canonical: `${BASE_URL}/learning/cloud/storage`,
  },
  "/learning/cloud/databases": {
    title: "Managed Cloud Databases: RDS, DynamoDB & Aurora — PrepSpaces",
    description: "Architect managed cloud database clusters with read replicas, multi-AZ failover, and global distributed tables.",
    canonical: `${BASE_URL}/learning/cloud/databases`,
  },
  "/learning/cloud/architecture": {
    title: "Well-Architected Cloud Framework — PrepSpaces",
    description: "Implement the 6 pillars of AWS/Azure Well-Architected Framework: operational excellence, security, reliability, performance, cost, sustainability.",
    canonical: `${BASE_URL}/learning/cloud/architecture`,
  },
  "/learning/cloud/aws": {
    title: "Deep AWS Engineering & Architecture Mastery — PrepSpaces",
    description: "In-depth guide to core Amazon Web Services: IAM policies, CloudFormation, CloudWatch, and multi-account AWS Organizations.",
    canonical: `${BASE_URL}/learning/cloud/aws`,
  },
  "/learning/cloud/azure": {
    title: "Microsoft Azure Architecture & Enterprise Cloud — PrepSpaces",
    description: "Master Azure Resource Manager (ARM), Azure AD (Entra ID), Virtual Networks, and Azure enterprise landing zones.",
    canonical: `${BASE_URL}/learning/cloud/azure`,
  },
  "/learning/cloud/gcp": {
    title: "Google Cloud Platform (GCP) Architecture — PrepSpaces",
    description: "Understand Google Cloud VPCs, BigQuery architecture, Google Kubernetes Engine (GKE), and global network backbone.",
    canonical: `${BASE_URL}/learning/cloud/gcp`,
  },
  "/learning/cloud/multicloud": {
    title: "Multi-Cloud Strategy & Hybrid Architectures — PrepSpaces",
    description: "Design portable, vendor-neutral architectures across AWS, Azure, and Google Cloud with unified governance.",
    canonical: `${BASE_URL}/learning/cloud/multicloud`,
  },
  "/learning/cloud/security": {
    title: "Cloud Security, IAM & Zero-Trust Governance — PrepSpaces",
    description: "Enforce least privilege IAM, secret rotation, key management (KMS), and automated cloud security posture management (CSPM).",
    canonical: `${BASE_URL}/learning/cloud/security`,
  },
  "/learning/cloud/economics": {
    title: "Cloud Economics & FinOps Cost Optimization — PrepSpaces",
    description: "Master FinOps lifecycle, reserved instances, savings plans, rightsizing workloads, and multi-tenant cost allocation.",
    canonical: `${BASE_URL}/learning/cloud/economics`,
  },
  "/learning/cloud/advanced": {
    title: "Advanced Cloud Systems & Edge Computing — PrepSpaces",
    description: "Explore edge computing runtimes, Cloudflare Workers, AWS Lambda@Edge, and geo-distributed compute topologies.",
    canonical: `${BASE_URL}/learning/cloud/advanced`,
  },

  // DevOps & SRE Track
  "/learning/devops": {
    title: "DevOps Course & SRE Interview Preparation | PrepSpaces",
    description: "Master modern production infrastructure, Linux systems, GitOps, Docker, Kubernetes, CI/CD, and DevOps interview questions.",
    canonical: `${BASE_URL}/learning/devops/linux`,
  },
  "/learning/devops/linux": {
    title: "Linux Administration & System Internals for DevOps — PrepSpaces",
    description: "Master Linux shell scripting, file permissions, processes, systemd services, memory management, and network troubleshooting.",
    canonical: `${BASE_URL}/learning/devops/linux`,
  },
  "/learning/devops/git": {
    title: "Git Internals & Professional Branching Workflows — PrepSpaces",
    description: "Deep dive into Git plumbing commands, DAG commits, trunk-based development, rebasing, and merge strategies.",
    canonical: `${BASE_URL}/learning/devops/git`,
  },
  "/learning/devops/docker": {
    title: "Docker & Containerization Mastery — PrepSpaces",
    description: "Build production Dockerfiles, multi-stage builds, container isolation, Linux namespaces/cgroups, and image security.",
    canonical: `${BASE_URL}/learning/devops/docker`,
  },
  "/learning/devops/k8s": {
    title: "Kubernetes Architecture & Cluster Orchestration — PrepSpaces",
    description: "Master Pods, Deployments, StatefulSets, Services, Ingress, Helm charts, and Kubernetes control plane internals.",
    canonical: `${BASE_URL}/learning/devops/k8s`,
  },
  "/learning/devops/iac": {
    title: "Infrastructure as Code with Terraform — PrepSpaces",
    description: "Master Terraform HCL, state management, module reusability, remote backends, and GitOps infrastructure provisioning.",
    canonical: `${BASE_URL}/learning/devops/iac`,
  },
  "/learning/devops/cicd": {
    title: "CI/CD Pipelines & Continuous Delivery — PrepSpaces",
    description: "Build robust GitHub Actions and GitLab CI pipelines with automated linting, test suites, and zero-downtime releases.",
    canonical: `${BASE_URL}/learning/devops/cicd`,
  },
  "/learning/devops/deployment": {
    title: "Deployment Strategies: Blue/Green & Canary — PrepSpaces",
    description: "Implement zero-downtime deployment strategies, canary releases, blue/green switching, and automated health checks.",
    canonical: `${BASE_URL}/learning/devops/deployment`,
  },
  "/learning/devops/sre": {
    title: "Site Reliability Engineering: SLOs & Error Budgets — PrepSpaces",
    description: "Implement Google SRE practices, define Service Level Objectives (SLOs), calculate error budgets, and incident command.",
    canonical: `${BASE_URL}/learning/devops/sre`,
  },
  "/learning/devops/reliability": {
    title: "Production Resilience & Chaos Engineering — PrepSpaces",
    description: "Design fault-tolerant systems using chaos engineering principles, graceful degradation, and post-mortem analysis.",
    canonical: `${BASE_URL}/learning/devops/reliability`,
  },
  "/learning/devops/devsecops": {
    title: "DevSecOps & Software Supply Chain Security — PrepSpaces",
    description: "Secure software supply chains with container vulnerability scanning (Trivy), SAST/DAST, and secret detection.",
    canonical: `${BASE_URL}/learning/devops/devsecops`,
  },
  "/learning/devops/platform": {
    title: "Platform Engineering & Internal Developer Portals — PrepSpaces",
    description: "Build developer platforms, self-service infrastructure blueprints, and paved-road developer experiences.",
    canonical: `${BASE_URL}/learning/devops/platform`,
  },
  "/learning/devops/capstone": {
    title: "DevOps & SRE Production Capstone Project — PrepSpaces",
    description: "Deploy an end-to-end cloud-native microservices cluster with complete CI/CD, Terraform IaC, and monitoring stack.",
    canonical: `${BASE_URL}/learning/devops/capstone`,
  },
  // Cybersecurity Masterclass (24 Modules)
  "/learning/cybersecurity": {
    title: "Cybersecurity Masterclass — Ethical Hacking & Systems Defense | PrepSpaces",
    description: "Master university-informed cybersecurity engineering: CIA triad, threat modeling, ethical hacking, OWASP Top 10, NIST CSF 2.0, MITRE ATT&CK, and practical defense.",
    canonical: `${BASE_URL}/learning/cybersecurity`,
  },
  "/learning/cybersecurity/intro": {
    title: "Module 1: Introduction to Cybersecurity & Ethical Hacking | PrepSpaces",
    description: "Understand the adversarial mindset, threat actors, attack surfaces, vulnerability classifications, and legal boundaries of ethical hacking.",
    canonical: `${BASE_URL}/learning/cybersecurity`,
  },
  "/learning/cybersecurity/networking": {
    title: "Module 2: Computer Networking for Cybersecurity Engineers | PrepSpaces",
    description: "Deep-dive into network protocol security, TCP/IP attacks, ARP spoofing, DNS cache poisoning, TLS inspection, and firewall architecture.",
    canonical: `${BASE_URL}/learning/cybersecurity/networking`,
  },
  "/learning/cybersecurity/systems": {
    title: "Module 3: Operating System Internals & Systems Hardening | PrepSpaces",
    description: "Kernel privilege rings, system calls, memory safety, ASLR, DEP, process isolation, and Linux/Windows host hardening.",
    canonical: `${BASE_URL}/learning/cybersecurity/systems`,
  },
  "/learning/cybersecurity/threat-modeling": {
    title: "Module 4: Threat Modeling, Risk Assessment & Security Architecture | PrepSpaces",
    description: "STRIDE methodology, DREAD scoring, attack trees, trust boundaries, and risk mitigation strategies for modern software systems.",
    canonical: `${BASE_URL}/learning/cybersecurity/threat-modeling`,
  },
  "/learning/cybersecurity/methodology": {
    title: "Module 5: Ethical Hacking Methodology, Scoping & Rules of Engagement | PrepSpaces",
    description: "PTES, NIST SP 800-115, OSSTMM standards, legal authorizations, scopes of work, and professional rules of engagement.",
    canonical: `${BASE_URL}/learning/cybersecurity/methodology`,
  },
  "/learning/cybersecurity/osint": {
    title: "Module 6: Open-Source Intelligence (OSINT) & Passive Reconnaissance | PrepSpaces",
    description: "Recon-ng, Shodan, certificate transparency logs, DNS enumeration, WHOIS, and threat intelligence gathering techniques.",
    canonical: `${BASE_URL}/learning/cybersecurity/osint`,
  },
  "/learning/cybersecurity/recon": {
    title: "Module 7: Active Reconnaissance, Port Scanning & Enumeration | PrepSpaces",
    description: "Nmap scanning techniques, service enumeration, banner grabbing, NSE scripts, and network perimeter mapping.",
    canonical: `${BASE_URL}/learning/cybersecurity/recon`,
  },
  "/learning/cybersecurity/vulnerability-assessment": {
    title: "Module 8: Vulnerability Assessment, CVEs & CVSS Scoring | PrepSpaces",
    description: "Vulnerability management lifecycles, automated scanning, CVE database analysis, CVSS v3.1/v4.0 scoring, and prioritization.",
    canonical: `${BASE_URL}/learning/cybersecurity/vulnerability-assessment`,
  },
  "/learning/cybersecurity/network-security": {
    title: "Module 9: Network Security Architecture, Firewalls & IDS/IPS | PrepSpaces",
    description: "Stateful inspection, packet filtering, DMZs, Snort/Suricata IDS/IPS, network segmentation, and zero-trust perimeter defense.",
    canonical: `${BASE_URL}/learning/cybersecurity/network-security`,
  },
  "/learning/cybersecurity/os-security": {
    title: "Module 10: Operating System Security, Hardening & Integrity | PrepSpaces",
    description: "Linux & Windows benchmark hardening (CIS), AppArmor, SELinux, auditd, PAM authentication, and file integrity monitoring.",
    canonical: `${BASE_URL}/learning/cybersecurity/os-security`,
  },
  "/learning/cybersecurity/iam": {
    title: "Module 11: Identity, Authentication & Access Control (IAM) | PrepSpaces",
    description: "OAuth 2.0, OpenID Connect, SAML 2.0, Multi-Factor Authentication (MFA), RBAC, ABAC, and privilege management.",
    canonical: `${BASE_URL}/learning/cybersecurity/iam`,
  },
  "/learning/cybersecurity/cryptography": {
    title: "Module 12: Applied Cryptography, PKI & TLS Architecture | PrepSpaces",
    description: "Symmetric vs asymmetric encryption (AES, RSA, ECC), hashing, digital signatures, X.509 certificates, PKI, and TLS 1.3 handshakes.",
    canonical: `${BASE_URL}/learning/cybersecurity/cryptography`,
  },
  "/learning/cybersecurity/web-security": {
    title: "Module 13: Web Application Architecture, Sessions & Browser Security | PrepSpaces",
    description: "HTTP security headers, CSP, CORS, SameSite cookies, session tokens, DOM security models, and client-side defense.",
    canonical: `${BASE_URL}/learning/cybersecurity/web-security`,
  },
  "/learning/cybersecurity/owasp-top-10": {
    title: "Module 14: OWASP Top 10, Injection Vulnerabilities & Secure Input | PrepSpaces",
    description: "SQL injection, command injection, XSS, SSRF, IDOR, input validation, and parameterized query defenses.",
    canonical: `${BASE_URL}/learning/cybersecurity/owasp-top-10`,
  },
  "/learning/cybersecurity/auth-api-security": {
    title: "Module 15: Authentication Flaws, Access Control & API Security | PrepSpaces",
    description: "BOLA, BFLA, JWT vulnerabilities, mass assignment, rate limiting, and API security best practices (OWASP API Top 10).",
    canonical: `${BASE_URL}/learning/cybersecurity/auth-api-security`,
  },
  "/learning/cybersecurity/secure-code-review": {
    title: "Module 16: Secure Code Review, SAST/DAST & Remediation Validation | PrepSpaces",
    description: "Manual code audits, static and dynamic application security testing (SAST/DAST), software supply chain analysis, and automated CI/CD gating.",
    canonical: `${BASE_URL}/learning/cybersecurity/secure-code-review`,
  },
  "/learning/cybersecurity/wireless-security": {
    title: "Module 17: Wireless Security & Wi-Fi Defense | PrepSpaces",
    description: "WPA2/WPA3 protocols, 802.11 frames, 4-way handshakes, evil twin detection, rogue AP mitigation, and enterprise WLAN defense.",
    canonical: `${BASE_URL}/learning/cybersecurity/wireless-security`,
  },
  "/learning/cybersecurity/cloud-security": {
    title: "Module 18: Cloud Security, Containers, IAM Policies & K8s | PrepSpaces",
    description: "Shared responsibility model, AWS/Azure/GCP IAM least privilege, container vulnerability scanning, Kubernetes RBAC, and cloud posture management.",
    canonical: `${BASE_URL}/learning/cybersecurity/cloud-security`,
  },
  "/learning/cybersecurity/malware-analysis": {
    title: "Module 19: Malware Analysis Fundamentals & Threat Intelligence | PrepSpaces",
    description: "Static and dynamic malware analysis, sandboxing, reverse engineering basics, ransomware defense, and indicators of compromise (IOCs).",
    canonical: `${BASE_URL}/learning/cybersecurity/malware-analysis`,
  },
  "/learning/cybersecurity/soc-siem": {
    title: "Module 20: Security Monitoring, SIEM, Incident Response & Forensics | PrepSpaces",
    description: "SOC workflows, log collection, SIEM rule engineering, NIST SP 800-61 incident response, disk/memory artifact preservation, and chain of custody.",
    canonical: `${BASE_URL}/learning/cybersecurity/soc-siem`,
  },
  "/learning/cybersecurity/pentest-planning": {
    title: "Module 21: Penetration Testing Planning, RoE & Evidence Collection | PrepSpaces",
    description: "Scoping charters, rules of engagement, risk minimization, evidentiary integrity, chain of custody, and safe assessment execution.",
    canonical: `${BASE_URL}/learning/cybersecurity/pentest-planning`,
  },
  "/learning/cybersecurity/red-blue-purple-teams": {
    title: "Module 22: Red Team, Blue Team Operations & Purple Team Exercises | PrepSpaces",
    description: "Adversary emulation, MITRE ATT&CK mapping, detection engineering, telemetry gap analysis, and collaborative purple teaming.",
    canonical: `${BASE_URL}/learning/cybersecurity/red-blue-purple-teams`,
  },
  "/learning/cybersecurity/pentest-reports": {
    title: "Module 23: Penetration Testing Reports, CVSS v4 & Retesting | PrepSpaces",
    description: "Executive and technical reporting, CVSS v4.0 calculator integration, prioritized remediation lifecycles, and verified retesting.",
    canonical: `${BASE_URL}/learning/cybersecurity/pentest-reports`,
  },
  "/learning/cybersecurity/final-capstone": {
    title: "Module 24: Final Capstone — Security Assessment & Defense | PrepSpaces",
    description: "End-to-end cybersecurity project: Assess, Document, Secure, Retest, and Defend an enterprise lab environment.",
    canonical: `${BASE_URL}/learning/cybersecurity/final-capstone`,
  },
  "/learn/cybersecurity": {
    title: "Cybersecurity Masterclass — Ethical Hacking & Systems Defense | PrepSpaces",
    description: "Master university-informed cybersecurity engineering: CIA triad, threat modeling, ethical hacking, OWASP Top 10, NIST CSF 2.0, MITRE ATT&CK, and practical defense.",
    canonical: `${BASE_URL}/learning/cybersecurity`,
  },

};

/**
 * Helper to update or create a `<meta>` tag by name or property
 */
function updateMetaTag(attributeName, attributeValue, content) {
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

/**
 * Helper to update or create `<link rel="canonical">`
 */
function updateCanonicalUrl(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

/**
 * Helper to inject or update BreadcrumbList JSON-LD on nested pages
 */
/**
 * Helper to inject or update Schema.org Course JSON-LD dynamically
 */
function updateCourseSchema(pathname, meta) {
  let script = document.getElementById("jsonld-course");
  const isCoursePage =
    pathname.startsWith("/learning/") ||
    pathname.startsWith("/courses/") ||
    pathname.startsWith("/learn/");

  if (!isCoursePage || pathname === "/learning" || pathname === "/learn") {
    if (script) script.remove();
    return;
  }

  const cleanTitle = meta.title.split("—")[0].split("–")[0].split("|")[0].trim();
  const courseData = {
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
      "sameAs": ["https://www.instagram.com/prepspaces/"]
    },
    "hasCourseInstance": {
      "@type": "CourseInstance",
      "courseMode": "Online",
      "courseWorkload": "PT2H",
    },
  };

  if (pathname.includes("data-analytics")) {
    courseData.teaches = [
      "Excel, spreadsheet analytics, PivotTables, and Power Query (M)",
      "Relational databases, SQL querying, joins, CTEs, window functions, and data validation",
      "Python, NumPy, Pandas data cleaning, EDA, and statistical modeling",
      "Dimensional modeling, star schemas, and analytical data design",
      "Power BI Desktop, DAX fundamentals, Time Intelligence, visual design, and Power BI Service (RLS, OLS, Gateways, Deployment Pipelines)",
      "Tableau Desktop, LOD expressions (FIXED/INCLUDE/EXCLUDE), Dashboard Actions, and Looker Studio",
      "Industry analytics across Marketing, Sales, Customer (RFM/CLV), Product, Finance, Operations, Supply Chain, HR, Healthcare, and E-Commerce",
      "Data Storytelling, Decision Intelligence (ROI, NPV, EMV, Linear Optimization), Responsible AI, Capstones, and PL-300 readiness"
    ];
  }
  if (pathname.includes("data-engineering")) {
    courseData.teaches = [
      "Data engineering lifecycle and architecture principles",
      "OLTP vs OLAP transactional and analytical system design",
      "Batch processing vs continuous event stream processing (Kafka, Spark)",
      "ETL vs ELT pipeline design and transformation patterns",
      "Data warehouses, data lakes, and modern lakehouses (Delta Lake, Apache Iceberg)",
      "Data quality dimensions: accuracy, completeness, consistency, validity, uniqueness, timeliness",
      "Hands-on data pipeline implementation in Python and Pandas"
    ];
  }
  if (pathname.includes("blockchain")) {
    courseData.teaches = [
      "Bitcoin architecture and UTXO transaction model",
      "Ethereum Virtual Machine (EVM) architecture and opcode execution",
      "Solidity programming, inheritance, and architectural patterns",
      "Smart contract security auditing, reentrancy defense, and formal verification",
      "DeFi protocols, automated market makers (AMM), and lending pools",
      "Layer 2 scaling, optimistic rollups, and zero-knowledge proofs",
      "Enterprise blockchain with Hyperledger Fabric and Go chaincode",
      "High-performance Solana development with Rust and Anchor"
    ];
  }

  setJsonLd("jsonld-course", courseData);
}

function setJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!data) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.text = JSON.stringify(data);
}

function updateBreadcrumbs(pathname, title) {
  if (pathname === "/" || pathname === "") {
    setJsonLd("jsonld-breadcrumbs", null);
    return;
  }

  const parts = pathname.split("/").filter(Boolean);
  const itemListElement = [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": `${BASE_URL}/`,
    },
  ];

  let currentPath = "";
  parts.forEach((part, index) => {
    currentPath += `/${part}`;
    const cleanName =
      index === parts.length - 1
        ? title.split("—")[0].split("|")[0].trim()
        : part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ");

    itemListElement.push({
      "@type": "ListItem",
      "position": index + 2,
      "name": cleanName,
      "item": `${BASE_URL}${currentPath}`,
    });
  });

  setJsonLd("jsonld-breadcrumbs", {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": itemListElement,
  });
}

function updatePageSchemas(pathname, meta, conceptsMod = null) {
  // Remove previous page-specific schema nodes before applying current route's schema
  setJsonLd("jsonld-webpage", null);
  setJsonLd("jsonld-software-app", null);
  setJsonLd("jsonld-faq", null);
  setJsonLd("jsonld-article", null);
  setJsonLd("jsonld-techarticle", null);

  const isUtilityRoute =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/dashboard" ||
    pathname === "/interview";

  if (isUtilityRoute || meta.robots === "noindex, nofollow") {
    return;
  }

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

  if (pathname === "/ai-interview") {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "about": {
        "@type": "Thing",
        "name": "AI Interview Practice",
      },
      "publisher": orgRef,
    });
    setJsonLd("jsonld-software-app", {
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
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      "publisher": orgRef,
    });
    setJsonLd("jsonld-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": AI_INTERVIEW_PAGE.faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer,
        },
      })),
    });
    return;
  }

  if (pathname === "/about") {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": orgRef,
    });
    return;
  }

  if (pathname === "/guides") {
    setJsonLd("jsonld-webpage", {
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
    return;
  }

  if (pathname.startsWith("/guides/")) {
    const slug = pathname.replace("/guides/", "");
    const guide = getGuideBySlug(slug);
    if (guide) {
      setJsonLd("jsonld-article", {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": guide.title,
        "description": guide.description,
        "articleSection": guide.category,
        "datePublished": guide.publishedDate,
        "dateModified": guide.publishedDate,
        "inLanguage": "en",
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `${BASE_URL}${guide.route}`,
        },
        "author": orgRef,
        "publisher": orgRef,
      });
    }
    return;
  }

  if (pathname === "/concepts" && conceptsMod) {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": conceptsMod.CONCEPT_CATEGORIES.map((cat, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": cat.title,
          "url": `${BASE_URL}${cat.route}`,
        })),
      },
    });
    return;
  }

  if (pathname.startsWith("/concepts/") && conceptsMod) {
    const parts = pathname.slice("/concepts/".length).split("/").filter(Boolean);
    if (parts.length === 1) {
      const cat = conceptsMod.getConceptCategory(parts[0]);
      if (cat) {
        setJsonLd("jsonld-webpage", {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": meta.title,
          "description": meta.description,
          "url": meta.canonical,
          "isPartOf": { "@id": `${BASE_URL}/#website` },
          "mainEntity": {
            "@type": "ItemList",
            "itemListElement": conceptsMod.getConceptsByCategory(cat.id).map((c, idx) => ({
              "@type": "ListItem",
              "position": idx + 1,
              "name": c.title,
              "url": `${BASE_URL}${c.route}`,
            })),
          },
        });
      }
      return;
    }
    if (parts.length === 2) {
      const concept = conceptsMod.getConceptByPath(parts[0], parts[1]);
      if (concept) {
        setJsonLd("jsonld-article", {
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": concept.title,
          "description": concept.description,
          "articleSection": `${concept.category} / ${concept.subcategory}`,
          "datePublished": concept.publishedAt,
          "dateModified": concept.updatedAt,
          "inLanguage": "en",
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `${BASE_URL}${concept.route}`,
          },
          "author": orgRef,
          "publisher": orgRef,
        });
      }
      return;
    }
  }

  if (pathname === "/learning" || pathname === "/") {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": pathname === "/learning" ? "CollectionPage" : "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
    });
  }

  if (pathname.startsWith("/learning/data-analytics") || pathname.startsWith("/courses/data-analytics")) {
    setJsonLd("jsonld-webpage", {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": meta.title,
      "description": meta.description,
      "url": meta.canonical,
      "isPartOf": { "@id": `${BASE_URL}/#website` },
      "about": {
        "@type": "Thing",
        "name": "Data Analytics & Business Intelligence",
      },
      "publisher": orgRef,
    });
    setJsonLd("jsonld-faq", {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What does the PrepSpaces Data Analytics & Business Intelligence course cover?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The 28-module curriculum covers Excel and Power Query, SQL (joins, CTEs, window functions), Python (NumPy, Pandas, EDA), Statistics & Forecasting, Dimensional Modeling, Power BI & Advanced DAX, Power BI Service (RLS, OLS, Gateways, Deployment Pipelines), Tableau & Looker Studio, 10-domain Industry Analytics, Decision Intelligence (ROI, NPV, EMV, Optimization), Responsible AI, and three end-to-end Capstone Projects."
          }
        },
        {
          "@type": "Question",
          "name": "Does the course prepare students for the Microsoft PL-300 Power BI Data Analyst exam?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Modules DA M18 through DA M24 and DA M28 cover all four PL-300 exam domains: Prepare the Data (25-30%), Model the Data (25-30%), Visualize and Analyze the Data (25-30%), and Manage and Secure Power BI (15-20%), including hands-on DAX, Star Schema, RLS/OLS, Gateways, and Deployment Pipelines."
          }
        },
        {
          "@type": "Question",
          "name": "What tools and languages are taught in the Data Analytics track?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Students build production workflows across Microsoft Excel, Power Query, SQL (PostgreSQL/MySQL), Python (Pandas, NumPy, Matplotlib/Seaborn), Microsoft Power BI & DAX, Tableau Desktop & Cloud, Looker Studio, and GitHub."
          }
        },
        {
          "@type": "Question",
          "name": "Are the Data Analytics & BI modules and interactive workbenches free?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. All 28 modules, interactive workbenches, formula/code references, and module assessments in the PrepSpaces Data Analytics & BI curriculum are freely accessible online."
          }
        }
      ],
    });
  }
}

/**
 * Resolve runtime metadata dynamically for static routeMeta entries as well as
 * lazily loaded Concept Knowledge Library hubs and lesson routes.
 */
function resolveRouteMeta(pathname, conceptsMod = null) {
  if (routeMeta[pathname]) {
    return { meta: routeMeta[pathname], isArticle: pathname.startsWith("/guides/") };
  }

  if (pathname === "/concepts") {
    return {
      isArticle: false,
      meta: {
        title: "Concept Knowledge Library — Computer Science & Engineering Topics | PrepSpaces",
        description:
          "Browse 40+ standalone technical concept lessons across Java, Operating Systems, Computer Networks, Cybersecurity, AI Engineering, Cloud, DevOps, and System Design.",
        keywords: "PrepSpaces Concepts, computer science concepts, software engineering library, JVM, TCP vs UDP, RAG, SQL injection, Raft",
        canonical: `${BASE_URL}/concepts`,
      },
    };
  }

  if (pathname.startsWith("/concepts/") && conceptsMod) {
    const parts = pathname.slice("/concepts/".length).split("/").filter(Boolean);
    if (parts.length === 1) {
      const cat = conceptsMod.getConceptCategory(parts[0]);
      if (cat) {
        return {
          isArticle: false,
          meta: {
            title: cat.metaTitle,
            description: cat.description,
            keywords: cat.keywords,
            canonical: `${BASE_URL}${cat.route}`,
          },
        };
      }
    } else if (parts.length === 2) {
      const concept = conceptsMod.getConceptByPath(parts[0], parts[1]);
      if (concept) {
        return {
          isArticle: true,
          meta: {
            title: concept.metaTitle,
            description: concept.description,
            keywords: concept.keywords,
            canonical: `${BASE_URL}${concept.route}`,
          },
        };
      }
    }
  }

  return {
    isArticle: false,
    meta: {
      title: "Page Not Found — PrepSpaces",
      description: "The requested PrepSpaces page could not be found. Browse AI interview practice guides or open engineering courses.",
      canonical: `${BASE_URL}${pathname}`,
      robots: "noindex, nofollow",
    },
  };
}

function applySeoToDocument(pathname, meta, isArticle, conceptsMod = null) {
  document.title = meta.title;
  updateMetaTag("name", "description", meta.description);
  if (meta.keywords) {
    updateMetaTag("name", "keywords", meta.keywords);
  }
  updateMetaTag("name", "robots", meta.robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
  updateCanonicalUrl(meta.canonical);

  updateMetaTag("property", "og:title", meta.title);
  updateMetaTag("property", "og:description", meta.description);
  updateMetaTag("property", "og:url", meta.canonical);
  updateMetaTag("property", "og:type", isArticle ? "article" : "website");
  updateMetaTag("property", "og:site_name", "PrepSpaces");
  updateMetaTag("property", "og:image", `${BASE_URL}/logo-mark.png`);
  updateMetaTag("property", "og:image:alt", `${meta.title} — PrepSpaces`);

  updateMetaTag("name", "twitter:card", "summary_large_image");
  updateMetaTag("name", "twitter:url", meta.canonical);
  updateMetaTag("name", "twitter:title", meta.title);
  updateMetaTag("name", "twitter:description", meta.description);
  updateMetaTag("name", "twitter:image", `${BASE_URL}/logo-mark.png`);
  updateMetaTag("name", "twitter:image:alt", `${meta.title} — PrepSpaces`);

  updateBreadcrumbs(pathname, meta.title);
  updateCourseSchema(pathname, meta);
  updatePageSchemas(pathname, meta, conceptsMod);

  recordRouteNavigation(pathname);
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("config", "G-N10P6557MZ", {
      page_path: pathname,
      page_title: meta.title,
      page_location: window.location.href,
    });
  }
}

/**
 * SeoManager Component
 * Observes React Router pathname changes and updates document.title, meta descriptions,
 * canonical link tags, Open Graph, Twitter metadata, and Schema.org JSON-LD in real time.
 */
export default function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const pathname = location.pathname.replace(/\/+$/, "") || "/";

    if (pathname === "/concepts" || pathname.startsWith("/concepts/")) {
      import("../data/conceptsIndex").then((conceptsMod) => {
        if (!active) return;
        const { meta, isArticle } = resolveRouteMeta(pathname, conceptsMod);
        applySeoToDocument(pathname, meta, isArticle, conceptsMod);
      });
      return () => {
        active = false;
      };
    }

    const { meta, isArticle } = resolveRouteMeta(pathname, null);
    applySeoToDocument(pathname, meta, isArticle, null);
    return () => {
      active = false;
    };
  }, [location.pathname]);

  return null;
}
