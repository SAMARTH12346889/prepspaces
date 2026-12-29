/**
 * Interview Service for PrepSpaces Backend
 * 
 * 100% Dynamic Conversational Interview Engine (Zero static JSON files):
 * - Dynamic opening question generation tailored to selected course & module (M01 to M24)
 * - Session conversation history tracking (turn-by-turn conversational state)
 * - Dynamic adaptive follow-up questions digging deeper into candidate's response
 * - Handles candidate confusion, hints, and clarification requests
 * - Politely steers off-topic inputs back to the technical interview
 * - Voice-friendly spoken English outputs (no markdown, no bullets, no code blocks)
 * - End-of-session automated holistic evaluation across the full conversation transcript
 */

import {
  ALL_INTERVIEW_CATEGORIES,
  PREPSPACES_COURSES,
  COMPANY_PROFILES,
  findExactCourseById,
  buildDynamicCourseDescriptor,
  getCourseById,
  getCompanyProfileById,
  getModuleById,
  normalizeModuleId,
  isValidCourseId,
  isValidModuleId,
  normalizeExperienceLevel,
  getExperienceBlueprint,
  mapDifficultyToTier,
  QUESTION_TIME_LIMIT_SECONDS,
  QUESTION_MIN_RESPONSE_SECONDS,
  DEFAULT_SPRINT_QUESTIONS,
  MAX_LEVEL_QUESTIONS,
  toLegacyLevel,
  normalizeDifficulty,
  normalizeRoundId,
  getRoundsForConfig,
} from "../config/courseInterviewConfig.js";
import { COURSE_INTERVIEW_BANK } from "../data/courseInterviewBank.js";
import { EXPANDED_INTERVIEW_BANK, COMPANY_INTERVIEW_BANK, getModuleBankList } from "../data/expandedInterviewBank.js";
import {
  normalizeQuestionText,
  tokenizeSemantic,
  computeQuestionFingerprint,
  computeQuestionSimilarity,
  isQuestionDuplicateOrSimilar,
  hasRealGroqCredentials,
  generateCourseSpecificFallbackQuestions,
  generateQuestionWithGroq,
} from "./aiQuestionGenerator.js";
import { evaluateAnswer } from "./aiEvaluationService.js";
import {
  buildInterviewBlueprint,
  updateBlueprintAfterEvaluation,
  decideAdaptiveNextStep,
  selectNextCompetencyCandidate,
  buildAdaptiveQuestionFingerprint,
} from "./adaptiveInterviewEngine.js";
import { generateInterviewQuestionsWithGemini } from "./geminiClient.js";
import { resolveGeminiCredentialConfigs, resolveOpenRouterCredentialConfigs } from "./multiProviderRegistry.js";
import { getCoordinatorClient } from "./rateLimitAndKeyManager.js";
import { finalizeAndGenerateReport } from "./reportService.js";
import {
  INTEGRITY_CONSENT_VERSION,
  MAX_STORED_INTEGRITY_EVENTS,
  DEFAULT_DEDUPE_WINDOW_MS,
  CLIENT_INSTANCE_STALE_MS,
  categorizeIntegrityEvent,
  normalizeIntegrityEventType,
  normalizeIncidentId,
  normalizeConfidence,
  normalizeDurationMs,
  normalizeDetectionSource,
  classifyEventSeverity,
  resolveEventCooldownMs,
  sanitizeIntegrityMetadata,
  normalizeClientInstanceId,
  normalizeClientEventId,
  buildIntegritySummary,
  formatEvidenceTimelineEvent,
  aggregateProctoringEvents,
} from "./integrityService.js";
import {
  ALLOWED_REVIEW_STATUSES,
  cloneDefaultProctoringPolicy,
  normalizeProctoringPolicy,
  resolveRelevantPolicyLabel,
  sanitizePolicyForClient,
} from "./proctoringPolicyService.js";
import { ANSWER_STATUS, isTechnicalFailureStatus, resolveInterviewCategory } from "./scoringRubrics.js";
import {
  getKvOrMemoryStore as getStore,
  getInterviewSessionRecord,
  saveInterviewSessionRecord,
  getInterviewHistoryRecord,
  saveInterviewHistoryRecord,
  upsertUserSessionsIndex,
  generateCryptographicToken,
  hashIdentifier,
  timingSafeEqual,
} from "./storageService.js";

/**
 * Strips sensitive server-only cryptographic hashes and internal fields before returning a session to clients.
 */
export function sanitizeSessionForClient(session) {
  if (!session || typeof session !== "object") return session;
  const {
    ownerGuestTokenHash,
    _issuedGuestToken,
    ipHash,
    adaptiveBlueprint,
    adaptiveState,
    personalizedPool,
    activeClientInstanceId,
    ...safeSession
  } = session;
  return {
    ...safeSession,
    proctoringPolicy: sanitizePolicyForClient(session.proctoringPolicy),
    hasActiveClientInstance: Boolean(activeClientInstanceId),
  };
}

export { normalizeModuleId };

// Module concept registry for voice-friendly question generation
const CURRICULUM_CONCEPTS = {
  M01: [
    {
      topic: "AI vs ML vs Deep Learning vs Generative AI",
      question: "How do artificial intelligence, machine learning, deep learning, and generative AI relate to one another in enterprise systems?",
      context: "Expected focus areas: Position AI as broad field; Describe ML as data-driven learning; Explain DL layered representations; Describe GenAI as producing new content.",
      expectedPoints: [
        "Position AI as broad field of intelligent systems",
        "Describe machine learning as data-driven model learning",
        "Explain deep learning through layered neural representations",
        "Describe generative AI as producing new content"
      ],
      keywords: ["broad", "intelligent", "data-driven", "neural", "layers", "generative"],
      followUp: "When evaluating a client project, what architectural factors help you determine whether traditional machine learning or simple heuristics would be superior to a generative model?",
    },
    {
      topic: "NumPy Vectorization & Cache Locality",
      question: "Why is vectorized computation in NumPy dramatically faster than pure Python loops, and how does memory layout affect CPU cache performance?",
      context: "Expected focus areas: Contiguous memory blocks; SIMD processor instructions; CPU cache locality; Eliminating interpreter overhead.",
      expectedPoints: [
        "Explain contiguous memory layout in C vs Python pointers",
        "Describe SIMD single instruction multiple data execution",
        "Detail CPU cache line hits and locality",
        "Explain eliminating Python interpreter dynamic dispatch"
      ],
      keywords: ["contiguous", "simd", "cache", "locality", "strides", "pointer"],
      followUp: "How do memory strides change when taking a transpose of a large tensor, and why does that sometimes trigger unexpected cache misses?",
    }
  ],
  M02: [
    {
      topic: "Eigenvalues, Eigenvectors and SVD",
      question: "What is the geometric meaning of eigenvalues and eigenvectors, and how does Singular Value Decomposition enable dimensionality reduction in embeddings?",
      context: "Expected focus areas: Direction preservation; Variance maximization; Low-rank matrix approximation; Truncated SVD.",
      expectedPoints: [
        "Explain vectors that scale without changing direction",
        "Describe SVD decomposition into U, Sigma, and V transpose",
        "Explain capturing principal directions of maximum variance",
        "Detail low-rank matrix approximation for compression"
      ],
      keywords: ["eigenvalue", "eigenvector", "svd", "variance", "low-rank", "matrix"],
      followUp: "Why is SVD numerically more stable in practice than computing eigendecomposition of the covariance matrix directly?",
    }
  ],
  M03: [
    {
      topic: "Bias-Variance Trade-off & Regularization",
      question: "How do you diagnose high bias versus high variance in machine learning models, and what concrete architectural changes would you apply for each?",
      context: "Expected focus areas: Underfitting vs overfitting symptoms; Learning curves; L1 vs L2 regularization; Cross-validation.",
      expectedPoints: [
        "Identify high training and validation error as high bias underfitting",
        "Identify large gap between training and validation error as high variance",
        "Apply model capacity scaling or feature engineering for high bias",
        "Apply L1 Lasso, L2 Ridge, dropout, or more data for high variance"
      ],
      keywords: ["bias", "variance", "underfitting", "overfitting", "regularization", "l1", "l2"],
      followUp: "In what production scenarios would you explicitly favor L1 regularization over L2 regularization?",
    }
  ],
  M04: [
    {
      topic: "Backpropagation & Dynamic Computation Graphs",
      question: "Can you explain how automatic differentiation works via dynamic computation graphs in PyTorch during the forward and backward passes?",
      context: "Expected focus areas: Directed acyclic graphs; Tensor grad_fn; Vector-Jacobian products; Inference memory optimization.",
      expectedPoints: [
        "Describe DAG construction during forward tensor operations",
        "Explain grad_fn pointers tracking operations",
        "Trace reverse-mode automatic differentiation via vector-Jacobian products",
        "Explain how torch.no_grad saves GPU memory during inference"
      ],
      keywords: ["autograd", "computation graph", "forward", "backward", "jacobian", "no_grad"],
      followUp: "Beyond compute time savings, why does disabling gradient tracking drastically reduce GPU memory allocation during batch inference?",
    }
  ],
  M05: [
    {
      topic: "Byte-Pair Encoding & Subword Tokenization",
      question: "How does Byte-Pair Encoding handle out-of-vocabulary words compared to word-level tokenization, and what trade-offs exist with vocabulary size?",
      context: "Expected focus areas: Iterative pair merging; OOV elimination via byte fallbacks; Embedding table size vs sequence length.",
      expectedPoints: [
        "Describe iterative merging of the most frequent byte pairs",
        "Explain decomposing unknown words into known subword tokens",
        "Discuss trade-off: large vocab increases weights, small vocab lengthens sequences",
        "Highlight tokenization artifacts like whitespace sensitivity"
      ],
      keywords: ["bpe", "subword", "byte-pair", "vocabulary", "oov", "compression"],
      followUp: "Why do common mathematical expressions and numbers often tokenize into multiple disjoint fragments in modern LLMs?",
    }
  ],
  M06: [
    {
      topic: "Scaled Dot-Product Attention & Multi-Head Mechanism",
      question: "Walk me through the mathematical formulation of Scaled Dot-Product Attention. Why is the square root of the head dimension used as a scaling factor?",
      context: "Expected focus areas: Query, Key, Value projections; Softmax temperature scaling; Dot product variance growth; Multi-head projection subspaces.",
      expectedPoints: [
        "State Q K transpose divided by sqrt d_k followed by softmax times V",
        "Explain dot products growing with dimension causing large values",
        "Show large values push softmax into vanishing gradient regions",
        "Explain multi-head attention attending to multiple representation subspaces"
      ],
      keywords: ["query", "key", "value", "scaled dot-product", "sqrt", "dimension", "softmax", "multi-head"],
      followUp: "How does Rotary Position Embedding RoPE encode relative position information directly into Query and Key vectors compared to absolute sinusoidal encodings?",
    }
  ],
  M07: [
    {
      topic: "Decoder-Only Architecture & KV Caching",
      question: "Why have decoder-only architectures dominated modern generative LLMs, and how does KV Caching optimize the autoregressive generation loop?",
      context: "Expected focus areas: Causal masking; Prefill vs decode phase; Avoiding redundant Key-Value computation; GPU VRAM overhead of KV caches.",
      expectedPoints: [
        "Explain causal self-attention generating one token at a time autoregressively",
        "Differentiate parallel prefill from latency-critical single-token decode",
        "Describe storing past Keys and Values in memory to avoid O(N^2) recomputation",
        "Discuss KV cache memory footprint scaling with batch size and context length"
      ],
      keywords: ["decoder-only", "causal mask", "kv cache", "prefill", "decode", "vram", "autoregressive"],
      followUp: "How does Grouped Query Attention GQA reduce KV cache memory consumption while preserving model quality compared to Multi-Head Attention?",
    }
  ],
  M08: [
    {
      topic: "Pre-Training Objectives & Alignment Foundations",
      question: "How do causal language modeling during pre-training, supervised fine-tuning (SFT), and preference alignment (RLHF/DPO) differ in their training objectives and data requirements?",
      context: "Expected focus areas: Next-token cross-entropy loss; Instruction formatting in SFT; Reward modeling vs direct preference optimization; Alignment tax and catastrophic forgetting.",
      expectedPoints: [
        "Explain pre-training using self-supervised next-token prediction across massive uncurated corpora",
        "Describe SFT optimizing cross-entropy only on curated prompt-response completion tokens",
        "Contrast RLHF reward model plus PPO against direct preference optimization DPO on chosen/rejected pairs",
        "Discuss preventing catastrophic forgetting and capability regression during alignment"
      ],
      keywords: ["pre-training", "sft", "rlhf", "dpo", "alignment", "cross-entropy", "fine-tuning"],
      followUp: "Why does Direct Preference Optimization DPO eliminate the separate reward model required in traditional PPO-based RLHF pipelines?",
    }
  ],
  M09: [
    {
      topic: "Structured Outputs & Constrained Decoding",
      question: "Why is prompt engineering alone insufficient for guaranteeing valid JSON outputs from an LLM in production, and how does grammar-constrained decoding solve this?",
      context: "Expected focus areas: Probabilistic token sampling; Finite-state machine / CFG token masking; Zero-shot vs few-shot reliability; Schema enforcement overhead.",
      expectedPoints: [
        "Explain probabilistic next-token sampling occasionally violating prompt formatting instructions",
        "Describe logit masking / finite-state machine constraints disabling invalid tokens at each decoding step",
        "Compare prompt-based retries with native JSON Schema constrained decoding",
        "Discuss latency and reasoning quality trade-offs when enforcing strict output schemas"
      ],
      keywords: ["structured output", "json schema", "constrained decoding", "logit masking", "few-shot", "prompt"],
      followUp: "How does Chain-of-Thought reasoning interact with strict JSON output schemas, and why should reasoning fields precede final classification fields?",
    }
  ],
  M10: [
    {
      topic: "Vector Embeddings & Approximate Nearest Neighbor Indexing",
      question: "How do HNSW and IVF-PQ indexes accelerate vector similarity search compared to brute-force exact search, and what accuracy-versus-memory trade-offs do they introduce?",
      context: "Expected focus areas: Cosine vs dot product similarity; Hierarchical navigable small-world graphs; Inverted file clustering and product quantization; Recall vs latency.",
      expectedPoints: [
        "Explain O(N) exact kNN bottlenecks at millions of high-dimensional vectors",
        "Describe HNSW multi-layer skip-list graph traversal offering sub-millisecond recall at higher RAM cost",
        "Explain IVF partitioning and Product Quantization PQ compressing vectors into codebook centroids",
        "Discuss tuning efSearch or nprobe parameters to balance recall against tail latency"
      ],
      keywords: ["embeddings", "hnsw", "ivf", "pq", "ann", "cosine similarity", "vector database", "recall"],
      followUp: "When would you normalize embedding vectors to unit length so inner product equals cosine similarity, and why does asymmetric query normalization fail?",
    }
  ],
  M11: [
    {
      topic: "Chunking Strategies & Hybrid Dense-Sparse Search",
      question: "Why does naive fixed-character chunking frequently fail in production RAG systems, and how does hybrid dense-sparse search solve semantic blindness?",
      context: "Expected focus areas: Boundary slicing of tables/sentences; Semantic chunking; BM25 keyword matching plus dense vector cosine similarity; Reciprocal Rank Fusion.",
      expectedPoints: [
        "Explain fixed chunking breaking sentences and contextual references",
        "Describe semantic chunking grouping sentences by embedding similarity thresholds",
        "Explain combining BM25 keyword search with dense semantic embedding search",
        "Detail Reciprocal Rank Fusion RRF to merge disparate score distributions fairly"
      ],
      keywords: ["chunking", "semantic chunking", "bm25", "hybrid search", "dense", "sparse", "reciprocal rank fusion"],
      followUp: "How do you evaluate retrieval precision and context relevance independently from the LLM's final generation quality?",
    }
  ],
  M12: [
    {
      topic: "Vision-Language Models & Cross-Modal Alignment",
      question: "How do modern Vision-Language Models align visual patch embeddings from a vision encoder like ViT or CLIP into a text LLM's token embedding space?",
      context: "Expected focus areas: Vision patch tokenization; Contrastive pre-training; Projection MLP vs cross-attention adapters; High-resolution tiling token budget.",
      expectedPoints: [
        "Explain splitting images into ViT patches projected via an MLP or Q-Former connector",
        "Contrast contrastive dual-encoder alignment (CLIP) with autoregressive multimodal fusion",
        "Discuss dynamic resolution tiling increasing visual token count and KV cache cost",
        "Identify OCR/spatial hallucination failure modes and evaluation strategies"
      ],
      keywords: ["multimodal", "vlm", "vit", "clip", "cross-attention", "vision encoder", "projection"],
      followUp: "Why do dynamic image tiling strategies help multimodal models read dense documents without retraining the base vision encoder?",
    }
  ],
  M13: [
    {
      topic: "ReAct Loops & Deterministic Tool Execution",
      question: "Walk me through the lifecycle of a ReAct agent loop. How does the system handle tool execution errors, infinite loops, and malformed parameter arguments?",
      context: "Expected focus areas: Thought-Action-Observation cycle; System prompt constraints; Schema validation; Maximum recursion depth; Defensive execution.",
      expectedPoints: [
        "Explain the alternating cycle of Thought, Action selection, and environment Observation",
        "Describe validating LLM arguments against JSON Schema using Pydantic or Zod",
        "Explain returning raw error messages back into the conversation context for self-correction",
        "Detail safety mechanisms: iteration timeouts, budget limits, and loop-detection heuristics"
      ],
      keywords: ["react", "thought", "action", "observation", "tool-calling", "schema", "timeout", "loop"],
      followUp: "How do you protect internal backend systems from prompt injection attacks embedded inside external tool outputs?",
    }
  ],
  M14: [
    {
      topic: "Multi-Agent Orchestration & Failure Isolation",
      question: "When should you architect a multi-agent workflow instead of a single agent with tools, and how do you prevent infinite delegation loops and cascading context drift?",
      context: "Expected focus areas: Supervisor vs handoff topologies; Context isolation per worker; Deterministic state machines; Inter-agent protocol validation.",
      expectedPoints: [
        "Justify multi-agent separation for isolated contexts, distinct permissions, or parallel subtasks",
        "Contrast supervisor/router patterns against decentralized peer-to-peer handoffs",
        "Describe enforcing bounded hop counts, typed message schemas, and shared state checkpoints",
        "Discuss debugging non-deterministic multi-agent traces and cost amplification"
      ],
      keywords: ["multi-agent", "orchestration", "supervisor", "handoff", "state machine", "context drift", "loop"],
      followUp: "How do you design human-in-the-loop approval gates cleanly inside an asynchronous multi-agent orchestration graph?",
    }
  ],
  M15: [
    {
      topic: "Graph RAG & Cross-Encoder Reranking",
      question: "In what scenarios does standard vector search fail where Graph RAG succeeds, and why are cross-encoder rerankers essential before feeding context into an LLM?",
      context: "Expected focus areas: Global relationship synthesis; Multi-hop query navigation; Bi-encoder vs cross-encoder attention; Top-K compression.",
      expectedPoints: [
        "Explain vector search retrieving localized text chunks but failing on global entity relationships",
        "Describe knowledge graphs capturing explicit entities, relations, and multi-hop paths",
        "Explain bi-encoders encoding text independently for speed vs cross-encoders computing full joint attention",
        "Detail using cross-encoders to rerank the top 50 candidates down to the top 5 most relevant passages"
      ],
      keywords: ["graph rag", "knowledge graph", "reranker", "cross-encoder", "bi-encoder", "multi-hop", "contextual"],
      followUp: "How do you address the Lost in the Middle phenomenon where LLMs ignore relevant information placed in the middle of long prompts?",
    }
  ],
  M16: [
    {
      topic: "LLM Evaluation Harnesses & Prompt Injection Defense",
      question: "How do you design an automated evaluation pipeline for an enterprise RAG assistant, and what layered guardrails mitigate indirect prompt injection?",
      context: "Expected focus areas: LLM-as-a-judge bias mitigation; Faithfulness vs groundedness metrics; Red teaming; Input/output moderation and least-privilege tool isolation.",
      expectedPoints: [
        "Separate retrieval metrics (Recall@K, MRR) from generation metrics (faithfulness, answer relevance)",
        "Control LLM-as-a-judge biases like position bias, verbosity bias, and rubric drift",
        "Defend against indirect prompt injection by isolating untrusted retrieved text from system privileges",
        "Enforce deterministic output validation and least-privilege tool execution confirmation"
      ],
      keywords: ["evaluation", "llm-as-a-judge", "faithfulness", "prompt injection", "guardrails", "red teaming", "safety"],
      followUp: "Why are regex-only jailbreak filters insufficient in production, and how do you calibrate guardrail latency against false positives?",
    }
  ],
  M17: [
    {
      topic: "Continuous Batching & PagedAttention in vLLM",
      question: "How does PagedAttention eliminate memory fragmentation in GPU VRAM during LLM serving, and how does continuous batching improve token throughput?",
      context: "Expected focus areas: Static vs dynamic batching; Virtual memory paging for KV cache; Eliminating reserved padding memory; High concurrency serving.",
      expectedPoints: [
        "Explain static batching waiting for the slowest sequence to finish, causing idle GPU cores",
        "Describe continuous iteration-level batching dynamically inserting new requests at each token iteration",
        "Explain PagedAttention dividing KV cache into non-contiguous physical memory blocks",
        "Highlight near-zero memory waste enabling 2x to 4x higher concurrency on the same GPU"
      ],
      keywords: ["pagedattention", "continuous batching", "vllm", "kv cache", "gpu", "vram", "throughput", "latency"],
      followUp: "What is speculative decoding, and under what conditions does it provide a 2x inference speedup without any loss in output quality?",
    }
  ],
  M18: [
    {
      topic: "Streaming AI APIs, Backpressure & Async Queues",
      question: "How do you architect a scalable AI backend using Server-Sent Events (SSE) versus WebSockets, and how do you handle backpressure, timeouts, and slow token consumers?",
      context: "Expected focus areas: SSE vs WebSocket trade-offs; Token streaming flush behavior; Redis/worker job queues; Graceful cancellation on client disconnect.",
      expectedPoints: [
        "Contrast SSE simplicity over HTTP for unidirectional token streaming with WebSocket bidirectional state",
        "Explain aborting upstream LLM requests immediately when clients disconnect to prevent wasted compute",
        "Describe offloading long-running batch or agent workflows to async queues with webhook/polling status",
        "Discuss rate limiting, idempotency keys, and circuit breakers around upstream provider calls"
      ],
      keywords: ["sse", "websocket", "streaming", "backpressure", "async queue", "cancellation", "api"],
      followUp: "How do you prevent connection pool exhaustion on stateless serverless workers when an upstream LLM stream stalls mid-response?",
    }
  ],
  M19: [
    {
      topic: "Model Versioning, Canary Rollouts & Observability",
      question: "Walk me through a robust CI/CD and deployment pipeline for an enterprise LLM system. How do you implement canary rollouts and detect subtle output regressions in production?",
      context: "Expected focus areas: GitOps for prompts and weights; Shadow deployments; Latency and token cost monitoring; Automated rollback triggers.",
      expectedPoints: [
        "Version model weights, configuration, and prompt templates together as immutable artifacts",
        "Run automated benchmark evaluations in CI before releasing candidate models",
        "Route a small percentage of live traffic to the canary deployment while monitoring error rates",
        "Track key SLIs: Time-To-First-Token TTFT, tokens-per-second, hallucination rates, and user feedback"
      ],
      keywords: ["mlops", "canary", "shadow deployment", "versioning", "rollback", "ttft", "observability", "ci/cd"],
      followUp: "If a canary release causes a 5% latency spike on TTFT but increases answer quality by 10%, how do you make the decision to promote or roll back?",
    }
  ],
  M20: [
    {
      topic: "Weight Quantization & GPU Inference Profiling",
      question: "Compare AWQ, GPTQ, and FP8 quantization for large language model serving. When does activation outlier sensitivity degrade model accuracy?",
      context: "Expected focus areas: Weight-only vs weight-and-activation quantization; Memory bandwidth vs compute-bound decode; Outlier preservation; Benchmarking perplexity and task accuracy.",
      expectedPoints: [
        "Explain autoregressive decoding being memory-bandwidth bound so INT4/FP8 weight compression boosts tok/s",
        "Contrast GPTQ Hessian-based layerwise calibration with AWQ scaling salient weights to protect outliers",
        "Discuss FP8 hardware Tensor Core acceleration on Hopper/Ada GPUs versus INT4 dequantization overhead",
        "Emphasize validating quantized checkpoints against downstream task benchmarks rather than perplexity alone"
      ],
      keywords: ["quantization", "awq", "gptq", "fp8", "memory bandwidth", "outliers", "gpu", "profiling"],
      followUp: "At high concurrent batch sizes, when does LLM inference shift from memory-bandwidth bound to compute bound, and how does that affect quantization choice?",
    }
  ],
  M21: [
    {
      topic: "Parameter-Efficient Fine-Tuning (LoRA & QLoRA)",
      question: "Explain the mathematical intuition behind Low-Rank Adaptation LoRA. Why can we freeze the base model and only train low-rank decomposition matrices?",
      context: "Expected focus areas: Intrinsic rank of weight updates; Delta W equals B times A; 4-bit NormalFloat in QLoRA; Double quantization and paged optimizers.",
      expectedPoints: [
        "Explain hypothesis that weight changes during adaptation have a low intrinsic rank",
        "State weight update Delta W decomposed into matrices B and A with small rank r",
        "Describe massive reduction in trainable parameters and optimizer memory footprint",
        "Explain QLoRA combining 4-bit NF4 base quantization with 16-bit LoRA adapter training"
      ],
      keywords: ["lora", "qlora", "peft", "low-rank", "intrinsic rank", "nf4", "parameters", "fine-tuning"],
      followUp: "How do you choose the LoRA rank r and alpha hyperparameter when fine-tuning a 70B model on medical domain guidelines?",
    }
  ],
  M22: [
    {
      topic: "Small Language Models & Tokenizer Efficiency",
      question: "When training a domain-specific Small Language Model (SLM) under 3 billion parameters from scratch, how do tokenizer vocabulary size, Chinchilla scaling laws, and data curation shape final capability?",
      context: "Expected focus areas: BPE compression ratio; Embedding parameter budget; Data quality over raw token count; Knowledge distillation from frontier teachers.",
      expectedPoints: [
        "Balance BPE vocabulary size against embedding table parameter overhead in compact models",
        "Explain synthetic textbook-quality curation and deduplication outperforming noisy web crawls",
        "Apply compute-optimal vs inference-optimal token-to-parameter ratios when over-training SLMs",
        "Discuss distilling reasoning traces from frontier teacher models into fast edge SLMs"
      ],
      keywords: ["slm", "small language model", "tokenizer", "bpe", "chinchilla", "distillation", "curation"],
      followUp: "How does increasing BPE vocabulary size affect inference speed per word versus total embedding VRAM on mobile devices?",
    }
  ],
  M23: [
    {
      topic: "Enterprise AI System Design: Multi-Tier Architecture",
      question: "How would you design an enterprise AI platform supporting 10,000 concurrent internal employees with document Q&A, role-based access control, and strict budget caps?",
      context: "Expected focus areas: Ingestion pipeline; RBAC metadata filtering in vector index; Caching layer; Cost budgeting and rate limiting; High availability.",
      expectedPoints: [
        "Architect ingestion pipeline with OCR, chunking, and embedding generation",
        "Enforce tenant and user permissions via RBAC metadata filters directly in vector search",
        "Implement semantic caching with Redis to serve frequent queries instantly without LLM cost",
        "Integrate token bucket rate limiting and budget quotas per department"
      ],
      keywords: ["system design", "enterprise", "rbac", "semantic cache", "rate limiting", "quotas", "architecture"],
      followUp: "How would you design the system to handle a complete outage of your primary LLM provider with sub-second failover?",
    }
  ],
  M24: [
    {
      topic: "Full-Stack AI Production Readiness",
      question: "Reflecting across the entire AI engineering lifecycle, what do you consider the single most critical failure point between a prototype AI demo and a reliable production system?",
      context: "Expected focus areas: Evaluation benchmarks; Hallucination boundaries; Latency unpredictability; Maintenance of living knowledge bases.",
      expectedPoints: [
        "Identify lack of rigorous, automated evaluation benchmarks as the primary failure point",
        "Explain the difference between non-deterministic demo success and 99.9% production reliability",
        "Discuss managing living data drift and knowledge degradation in production vector indices",
        "Highlight holistic engineering discipline: guardrails, observability, and fallback strategies"
      ],
      keywords: ["production", "prototype", "evaluation", "failure point", "drift", "reliability", "observability"],
      followUp: "If you had to launch an enterprise AI feature next week with limited engineering time, which two observability metrics would you implement first?",
    }
  ],
};

const SLOT_QUESTION_TYPES = [
  "conceptual",
  "fundamentals",
  "implementation",
  "problem-solving",
  "real-world",
  "architecture",
  "advanced-reasoning",
];

export { tokenizeSemantic, computeQuestionFingerprint, computeQuestionSimilarity, normalizeQuestionText };

export function isSemanticallySimilar(candidate, chosenList = [], threshold = 0.48) {
  return isQuestionDuplicateOrSimilar(candidate, chosenList, threshold);
}

function hasStaticQuestionBank(courseId, companyId = null) {
  const normCat = String(courseId || "").toLowerCase();
  if (normCat === "company-specific" || companyId) {
    const cid = String(companyId || normCat.replace(/^company-/, "")).toLowerCase();
    return Boolean(COMPANY_INTERVIEW_BANK[cid]);
  }
  return Boolean(COURSE_INTERVIEW_BANK[courseId] || EXPANDED_INTERVIEW_BANK[courseId]);
}

function cryptoShuffle(arr) {
  const copy = [...arr];
  const len = copy.length;
  if (len <= 1) return copy;
  const rand = new Uint32Array(len);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(rand);
  } else {
    for (let i = 0; i < len; i++) rand[i] = Math.floor(Math.random() * 0xffffffff);
  }
  for (let i = len - 1; i > 0; i--) {
    const j = rand[i] % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getModuleQuestionPool(courseId = "ai-engineering", modKey = "M01", companyId = null) {
  const courseBank = COURSE_INTERVIEW_BANK[courseId] || {};
  const coreItems = Array.isArray(courseBank[modKey]) ? courseBank[modKey] : [];
  const expandedItems = coreItems.length === 0 ? getModuleBankList(courseId, modKey, companyId) : [];
  const bankItems = coreItems.length > 0 ? coreItems : expandedItems;
  const legacyItems =
    courseId === "ai-engineering" && Array.isArray(CURRICULUM_CONCEPTS[modKey])
      ? CURRICULUM_CONCEPTS[modKey]
      : [];

  const merged = [];
  const seenFp = new Set();
  for (const raw of [...legacyItems, ...bankItems]) {
    if (!raw?.question) continue;
    const fp = computeQuestionFingerprint(raw.question, raw.topic || raw.subtopic);
    if (seenFp.has(fp)) continue;
    seenFp.add(fp);
    merged.push({
      ...raw,
      moduleId: modKey,
      fingerprint: fp,
      topic: raw.topic || raw.subtopic || modKey,
      subtopic: raw.subtopic || raw.topic || modKey,
      questionType: raw.questionType || "conceptual",
      context:
        raw.context ||
        (Array.isArray(raw.expectedPoints) && raw.expectedPoints.length > 0
          ? `Expected focus areas: ${raw.expectedPoints.join("; ")}.`
          : `Expected focus areas: Core concepts and production trade-offs in ${raw.topic || raw.subtopic || modKey}.`),
    });
  }
  return merged;
}

function formatQuestionObject({
  courseObj,
  modObj,
  modKey,
  concept,
  index,
  difficulty,
  slotType,
  companyId = null,
  companyName = null,
  experienceLevel = null,
  interviewRound = null,
  role = null,
  uidSuffix = "",
}) {
  const cleanModuleTitle = modObj?.title || `${modKey}: ${courseObj.title}`;
  const cleanQuestion = concept.question;
  const fp = concept.fingerprint || computeQuestionFingerprint(cleanQuestion, concept.topic || concept.subtopic);
  const randPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 6)
      : Math.random().toString(36).slice(2, 8);
  const resolvedDiff = difficulty || concept.difficulty || (index < 2 ? "easy" : index < 5 ? "medium" : "hard");
  const resolvedExp = concept.experienceLevel || experienceLevel || normalizeExperienceLevel(resolvedDiff === "easy" ? "beginner" : resolvedDiff === "hard" ? "advanced" : resolvedDiff === "expert" ? "expert" : "intermediate");

  return {
    id: `dyn_${courseObj.id}${companyId ? `_${companyId}` : ""}_${modKey}_${Date.now().toString(36)}_${index + 1}_${randPart}${uidSuffix}`,
    fingerprint: fp,
    courseId: courseObj.id,
    categoryId: courseObj.id,
    subtype: courseObj.subtype || "core-engineering",
    courseTitle: courseObj.title,
    companyId: companyId || courseObj.companyId || null,
    companyName: companyName || courseObj.companyName || null,
    moduleId: modKey,
    moduleTitle: cleanModuleTitle,
    questionNumber: index + 1,
    questionType: cleanModuleTitle.toUpperCase(),
    questionCategory: concept.questionType || slotType || SLOT_QUESTION_TYPES[index % SLOT_QUESTION_TYPES.length],
    topic: concept.topic || concept.subtopic || cleanModuleTitle,
    subtopicId: concept.subtopicId || null,
    subtopic: concept.subtopic || concept.topic || cleanModuleTitle,
    difficulty: resolvedDiff,
    experienceLevel: resolvedExp,
    interviewRound: concept.interviewRound || interviewRound || modObj?.round || "technical",
    role: role || null,
    type: "concept",
    question: cleanQuestion,
    questionText: cleanQuestion,
    context: concept.context,
    expectedAnswer: concept.expectedAnswer || (Array.isArray(concept.expectedPoints) ? concept.expectedPoints[0] : "") || "",
    expectedPoints: concept.expectedPoints || [],
    expected_points: concept.expectedPoints || [],
    keywords: concept.keywords || [],
    followUp: concept.followUp || null,
    isFollowUp: Boolean(concept.isFollowUp),
    generationSource: concept.generationSource || "question-bank",
    status: concept.status || ANSWER_STATUS.GENERATED,
    timeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
    active: true,
  };
}

/**
 * Selects up to `count` fresh, non-duplicate, semantically varied questions for any category,
 * newly added course, interview mode, or company simulation, respecting experience level,
 * difficulty, round, subtopic, role, and candidate history (`recentFingerprints`, `recentModules`).
 */
export function selectDiverseQuestions({
  courseId = "ai-engineering",
  courseObj: providedCourseObj = null,
  companyId = null,
  moduleId = "all",
  subtopicId = null,
  count = 7,
  level = "mid",
  experienceLevel = null,
  difficulty = null,
  interviewRound = null,
  role = null,
  recentFingerprints = [],
  recentModules = [],
  excludeQuestions = [],
} = {}) {
  const courseObj =
    providedCourseObj ||
    findExactCourseById(courseId, companyId) ||
    (courseId && String(courseId).trim().toLowerCase() !== "ai-engineering"
      ? buildDynamicCourseDescriptor({ courseId })
      : PREPSPACES_COURSES[0]);
  const resolvedCourseId = courseObj.id;
  const resolvedCompanyId = courseObj.companyId || companyId || null;
  const normMod = normalizeModuleId(moduleId, resolvedCourseId, resolvedCompanyId);
  const recentFpSet = new Set(Array.isArray(recentFingerprints) ? recentFingerprints : []);
  const recentModSet = new Set(Array.isArray(recentModules) ? recentModules : []);

  const resolvedExperience = normalizeExperienceLevel(experienceLevel || level);
  const requestedDiff = normalizeDifficulty(difficulty);
  const requestedRound = normalizeRoundId(interviewRound);
  const normSubtopic = subtopicId ? String(subtopicId).trim().toLowerCase() : null;

  const levelBlueprint = getExperienceBlueprint(resolvedExperience);
  const difficultyForSlot = (i) => {
    if (requestedDiff && requestedDiff !== "adaptive") {
      return requestedDiff;
    }
    if (Array.isArray(levelBlueprint.slotDifficultySequence) && i < levelBlueprint.slotDifficultySequence.length) {
      return levelBlueprint.slotDifficultySequence[i];
    }
    return i < 2 ? "easy" : i < 5 ? "medium" : "hard";
  };

  let allCourseModules = (courseObj.modules || []).filter((m) => m.id !== "all");
  if (normMod === "all" && (role || (requestedRound && requestedRound !== "all"))) {
    const allowedRoundIds = new Set(
      getRoundsForConfig(resolvedCourseId, resolvedCompanyId, role).map((r) => r.id)
    );
    const prioritized = allCourseModules.filter((m) => {
      const roundOk = requestedRound && requestedRound !== "all"
        ? m.round === requestedRound || m.round === "all"
        : !role || !m.round || allowedRoundIds.has(m.round) || m.round === "all";
      const roleOk = !role || !Array.isArray(m.relevantRoles) || m.relevantRoles.includes(role);
      return roundOk && roleOk;
    });
    if (prioritized.length > 0) {
      const rest = allCourseModules.filter((m) => !prioritized.includes(m));
      allCourseModules = [...prioritized, ...rest];
    }
  }

  const chosen = [];
  const priorAndChosen = [...excludeQuestions];

  const matchesSubtopic = (c) => {
    if (!normSubtopic) return true;
    const cid = String(c.subtopicId || "").toLowerCase();
    const cname = String(c.subtopic || c.topic || "").toLowerCase();
    return cid === normSubtopic || cname.includes(normSubtopic.replace(/-/g, " "));
  };

  const matchesRound = (c) => {
    if (!requestedRound || requestedRound === "all") return true;
    return String(c.interviewRound || "").toLowerCase() === requestedRound;
  };

  const matchesDifficultyTier = (cand, targetDiff) => {
    const cd = String(cand?.difficulty || "medium").toLowerCase();
    const td = String(targetDiff || "medium").toLowerCase();
    if (td === "hard") {
      return resolvedExperience === "expert" ? (cd === "expert" || cd === "hard") : (cd === "hard" || cd === "expert");
    }
    return cd === td;
  };

  const pickBestCandidate = (pool, targetType, preferUnseen = true, preferredDiff = null, strictDifficulty = false) => {
    const unseen = pool.filter((c) => !recentFpSet.has(c.fingerprint));
    const orderedPools = preferUnseen ? [unseen, pool] : [pool];
    const filterStages = [];
    if (normSubtopic && requestedRound && requestedRound !== "all") {
      filterStages.push((p) => p.filter((c) => matchesSubtopic(c) && matchesRound(c)));
    }
    if (normSubtopic) {
      filterStages.push((p) => p.filter(matchesSubtopic));
    }
    if (requestedRound && requestedRound !== "all") {
      filterStages.push((p) => p.filter(matchesRound));
    }
    filterStages.push((p) => p);

    for (const candidatePool of orderedPools) {
      for (const stageFn of filterStages) {
        const scoped = stageFn(candidatePool);
        if (scoped.length === 0) continue;
        if (preferredDiff) {
          const orderedByExpertPref =
            preferredDiff === "hard" && resolvedExperience === "expert"
              ? [
                  ...scoped.filter((c) => c.difficulty === "expert"),
                  ...scoped.filter((c) => c.difficulty === "hard"),
                ]
              : scoped.filter((c) => matchesDifficultyTier(c, preferredDiff));
          const diffTypeMatches = orderedByExpertPref.filter(
            (c) =>
              c.questionType === targetType &&
              !isSemanticallySimilar(c, priorAndChosen)
          );
          if (diffTypeMatches.length > 0) return diffTypeMatches[0];
          const diffMatches = orderedByExpertPref.filter(
            (c) => !isSemanticallySimilar(c, priorAndChosen)
          );
          if (diffMatches.length > 0) return diffMatches[0];
          if (strictDifficulty) continue;
        }
        if (strictDifficulty && preferredDiff) continue;
        const typeMatches = scoped.filter(
          (c) => c.questionType === targetType && !isSemanticallySimilar(c, priorAndChosen)
        );
        if (typeMatches.length > 0) return typeMatches[0];
        const anyNonSimilar = scoped.filter((c) => !isSemanticallySimilar(c, priorAndChosen));
        if (anyNonSimilar.length > 0) return anyNonSimilar[0];
      }
    }
    return null;
  };

  if (!normMod || normMod === "all") {
    const unseenMods = cryptoShuffle(allCourseModules.filter((m) => !recentModSet.has(m.id)));
    const seenMods = cryptoShuffle(allCourseModules.filter((m) => recentModSet.has(m.id)));
    const orderedMods = [...unseenMods, ...seenMods];

    for (let i = 0; i < count; i++) {
      const slotType = SLOT_QUESTION_TYPES[i % SLOT_QUESTION_TYPES.length];
      const difficultyForThisSlot = difficultyForSlot(i);
      let picked = null;
      let pickedModObj = null;

      const usedModIds = new Set(chosen.map((q) => q.moduleId));
      const unusedMods = orderedMods.filter((m) => !usedModIds.has(m.id));
      const moduleSearchOrder = unusedMods.length > 0 ? [...unusedMods, ...orderedMods] : orderedMods;

      for (const modObj of moduleSearchOrder) {
        const pool = cryptoShuffle(getModuleQuestionPool(resolvedCourseId, modObj.id, resolvedCompanyId));
        const cand = pickBestCandidate(pool, slotType, true, difficultyForThisSlot, true);
        if (cand) {
          picked = cand;
          pickedModObj = modObj;
          break;
        }
      }

      if (!picked && !hasStaticQuestionBank(resolvedCourseId, resolvedCompanyId)) {
        for (const modObj of orderedMods) {
          const pool = cryptoShuffle(getModuleQuestionPool(resolvedCourseId, modObj.id, resolvedCompanyId));
          const cand = pool.find((c) => !isSemanticallySimilar(c, priorAndChosen));
          if (cand) {
            picked = cand;
            pickedModObj = modObj;
            break;
          }
        }
      }

      if (picked && pickedModObj) {
        const preservedDifficulty =
          requestedDiff !== "adaptive" ? requestedDiff : difficultyForThisSlot;
        const qObj = formatQuestionObject({
          courseObj,
          modObj: pickedModObj,
          modKey: pickedModObj.id,
          concept: { ...picked, generationSource: picked.generationSource || "question-bank" },
          index: i,
          difficulty: preservedDifficulty,
          slotType,
          companyId: resolvedCompanyId,
          companyName: courseObj.companyName || null,
          experienceLevel: resolvedExperience,
          interviewRound: requestedRound !== "all" ? requestedRound : picked.interviewRound,
          role,
        });
        chosen.push(qObj);
        priorAndChosen.push(qObj);
      } else {
        const synthList = generateCourseSpecificFallbackQuestions({
          course: courseObj,
          moduleObj: orderedMods[i % Math.max(1, orderedMods.length)] || null,
          count: 1,
          experienceLevel: resolvedExperience,
          difficulty: requestedDiff !== "adaptive" ? requestedDiff : difficultyForThisSlot,
          interviewRound: requestedRound,
          role,
          excludeQuestions: priorAndChosen,
          recentFingerprints,
        });
        if (synthList.length > 0) {
          const dynConcept = synthList[0];
          const matchedMod = allCourseModules.find((m) => m.id === dynConcept.moduleId) || allCourseModules[0];
          const qObj = formatQuestionObject({
            courseObj,
            modObj: matchedMod,
            modKey: dynConcept.moduleId || matchedMod?.id || "all",
            concept: dynConcept,
            index: i,
            difficulty: requestedDiff !== "adaptive" ? requestedDiff : difficultyForThisSlot,
            slotType: dynConcept.questionType || slotType,
            companyId: resolvedCompanyId,
            companyName: courseObj.companyName || null,
            experienceLevel: resolvedExperience,
            interviewRound: dynConcept.interviewRound || requestedRound,
            role,
          });
          chosen.push(qObj);
          priorAndChosen.push(qObj);
        }
      }
    }

    if (chosen.length < count) {
      const dynamicFallbacks = generateCourseSpecificFallbackQuestions({
        course: courseObj,
        moduleObj: null,
        count: count - chosen.length,
        experienceLevel: resolvedExperience,
        difficulty: requestedDiff,
        interviewRound: requestedRound,
        role,
        excludeQuestions: priorAndChosen,
        recentFingerprints,
      });
      for (const dynConcept of dynamicFallbacks) {
        const idx = chosen.length;
        const matchedMod = allCourseModules.find((m) => m.id === dynConcept.moduleId) || allCourseModules[0];
        const qObj = formatQuestionObject({
          courseObj,
          modObj: matchedMod,
          modKey: dynConcept.moduleId || matchedMod?.id || "all",
          concept: dynConcept,
          index: idx,
          difficulty: dynConcept.difficulty,
          slotType: dynConcept.questionType,
          companyId: resolvedCompanyId,
          companyName: courseObj.companyName || null,
          experienceLevel: resolvedExperience,
          interviewRound: dynConcept.interviewRound,
          role,
        });
        chosen.push(qObj);
        priorAndChosen.push(qObj);
      }
    }
    return chosen;
  }

  // Specific module selected
  const targetModObj =
    courseObj.modules?.find(
      (m) => m.id === normMod || (m.slug && m.slug === normMod)
    ) ||
    getModuleById(resolvedCourseId, normMod, resolvedCompanyId) ||
    allCourseModules[0];
  const targetModKey = targetModObj?.id || normMod;
  const modulePool = cryptoShuffle(getModuleQuestionPool(resolvedCourseId, targetModKey, resolvedCompanyId));

  const expandedModulePool = [...modulePool];
  for (const item of modulePool) {
    if (item.followUp) {
      const fuFp = computeQuestionFingerprint(item.followUp, item.topic || item.subtopic);
      if (!expandedModulePool.some((x) => x.fingerprint === fuFp) && !isQuestionDuplicateOrSimilar(item.followUp, [item], 0.45)) {
        expandedModulePool.push({
          ...item,
          question: item.followUp,
          questionType: "advanced-reasoning",
          difficulty: item.difficulty === "expert" ? "expert" : "hard",
          fingerprint: fuFp,
          followUp: null,
          generationSource: "question-bank-followup",
        });
      }
    }
  }

  const adjacentCoursePool = [];
  for (const m of cryptoShuffle(allCourseModules.filter((m) => m.id !== targetModKey))) {
    for (const c of cryptoShuffle(getModuleQuestionPool(resolvedCourseId, m.id, resolvedCompanyId))) {
      adjacentCoursePool.push({ ...c, sourceModuleTitle: m.title });
    }
  }

  for (let i = 0; i < count; i++) {
    const slotType = SLOT_QUESTION_TYPES[i % SLOT_QUESTION_TYPES.length];
    const difficultyForThisSlot = difficultyForSlot(i);

    let picked = pickBestCandidate(expandedModulePool, slotType, true, difficultyForThisSlot, true);
    if (!picked) {
      picked = pickBestCandidate(adjacentCoursePool, slotType, true, difficultyForThisSlot, true);
    }

    if (picked) {
      const preservedDifficulty =
        requestedDiff !== "adaptive" ? requestedDiff : difficultyForThisSlot;
      const qObj = formatQuestionObject({
        courseObj,
        modObj: targetModObj,
        modKey: targetModKey,
        concept: { ...picked, generationSource: picked.generationSource || "question-bank" },
        index: i,
        difficulty: preservedDifficulty,
        slotType,
        companyId: resolvedCompanyId,
        companyName: courseObj.companyName || null,
        experienceLevel: resolvedExperience,
        interviewRound: requestedRound !== "all" ? requestedRound : picked.interviewRound,
        role,
      });
      chosen.push(qObj);
      priorAndChosen.push(qObj);
    } else {
      const synthList = generateCourseSpecificFallbackQuestions({
        course: courseObj,
        moduleObj: targetModObj,
        count: 1,
        experienceLevel: resolvedExperience,
        difficulty: requestedDiff !== "adaptive" ? requestedDiff : difficultyForThisSlot,
        interviewRound: requestedRound,
        role,
        excludeQuestions: priorAndChosen,
        recentFingerprints,
      });
      if (synthList.length > 0) {
        const dynConcept = synthList[0];
        const qObj = formatQuestionObject({
          courseObj,
          modObj: targetModObj,
          modKey: targetModKey,
          concept: dynConcept,
          index: i,
          difficulty: requestedDiff !== "adaptive" ? requestedDiff : difficultyForThisSlot,
          slotType: dynConcept.questionType || slotType,
          companyId: resolvedCompanyId,
          companyName: courseObj.companyName || null,
          experienceLevel: resolvedExperience,
          interviewRound: dynConcept.interviewRound || requestedRound,
          role,
        });
        chosen.push(qObj);
        priorAndChosen.push(qObj);
      }
    }
  }

  if (chosen.length < count) {
    const dynamicFallbacks = generateCourseSpecificFallbackQuestions({
      course: courseObj,
      moduleObj: targetModObj,
      count: count - chosen.length,
      experienceLevel: resolvedExperience,
      difficulty: requestedDiff,
      interviewRound: requestedRound,
      role,
      excludeQuestions: priorAndChosen,
      recentFingerprints,
    });
    for (const dynConcept of dynamicFallbacks) {
      const idx = chosen.length;
      const qObj = formatQuestionObject({
        courseObj,
        modObj: targetModObj,
        modKey: targetModKey,
        concept: dynConcept,
        index: idx,
        difficulty: dynConcept.difficulty,
        slotType: dynConcept.questionType,
        companyId: resolvedCompanyId,
        companyName: courseObj.companyName || null,
        experienceLevel: resolvedExperience,
        interviewRound: dynConcept.interviewRound,
        role,
      });
      chosen.push(qObj);
      priorAndChosen.push(qObj);
    }
  }

  return chosen;
}

/**
 * Dynamically builds a single unique fallback question object for any course and module
 * without reusing previously asked questions or falling back to unrelated courses.
 */
function buildDynamicQuestion({
  courseId = "ai-engineering",
  courseObj: providedCourseObj = null,
  companyId = null,
  moduleId = "all",
  subtopicId = null,
  experienceLevel = null,
  difficulty = "medium",
  interviewRound = null,
  role = null,
  index = 0,
  excludeQuestions = [],
  recentFingerprints = [],
}) {
  const picked = selectDiverseQuestions({
    courseId,
    courseObj: providedCourseObj,
    companyId,
    moduleId,
    subtopicId,
    experienceLevel,
    difficulty,
    interviewRound,
    role,
    count: 1,
    excludeQuestions,
    recentFingerprints,
  });
  if (picked.length > 0) {
    const q = picked[0];
    return {
      ...q,
      questionNumber: index + 1,
      difficulty: q.difficulty || difficulty,
    };
  }
  const courseObj =
    providedCourseObj ||
    findExactCourseById(courseId, companyId) ||
    buildDynamicCourseDescriptor({ courseId });
  const modObj =
    courseObj.modules?.find((m) => m.id === moduleId) ||
    getModuleById(courseObj.id, moduleId, companyId);
  const emergencyFallbacks = generateCourseSpecificFallbackQuestions({
    course: courseObj,
    moduleObj: modObj,
    count: 1,
    experienceLevel: normalizeExperienceLevel(experienceLevel || "intermediate"),
    difficulty: normalizeDifficulty(difficulty),
    interviewRound: normalizeRoundId(interviewRound),
    role,
    excludeQuestions,
    recentFingerprints,
  });
  const dynConcept = emergencyFallbacks[0];
  return formatQuestionObject({
    courseObj,
    modObj,
    modKey: modObj?.id || "all",
    companyId: courseObj.companyId || companyId || null,
    companyName: courseObj.companyName || null,
    experienceLevel: normalizeExperienceLevel(experienceLevel || "intermediate"),
    interviewRound: normalizeRoundId(interviewRound),
    role,
    concept: dynConcept,
    index,
    difficulty: dynConcept.difficulty || (normalizeDifficulty(difficulty) === "adaptive" ? "medium" : difficulty),
    slotType: dynConcept.questionType || SLOT_QUESTION_TYPES[index % SLOT_QUESTION_TYPES.length],
  });
}

function extractKeywordsForFallback(a = "", b = "") {
  return [...tokenizeSemantic(`${a} ${b}`)].slice(0, 6);
}

/**
 * Generates an adaptive follow-up or clarification response
 */
function buildAdaptiveResponse({ question, transcript, conversationHistory, index, moduleId }) {
  const text = (transcript || "").trim().toLowerCase();
  const words = text ? text.split(/\s+/).filter(Boolean) : [];

  // 1. Detect candidate requesting clarification or getting stuck
  const isConfusion = 
    text.includes("don't understand") || 
    text.includes("dont understand") || 
    text.includes("can you clarify") || 
    text.includes("what do you mean") || 
    text.includes("give me a hint") ||
    text.includes("repeat that") ||
    text.includes("not sure what you mean");

  if (isConfusion) {
    const hint = `No problem, let me rephrase that clearly. When dealing with ${question.topic}, consider how engineers balance performance, memory, and accuracy. What design choice would you personally prioritize in a production environment?`;
    return {
      type: "CLARIFICATION",
      spokenText: hint,
      isHint: true,
    };
  }

  // 2. Detect off-topic or random inputs
  const isOffTopic = 
    text.includes("weather") || 
    text.includes("who are you") || 
    text.includes("tell me a joke") ||
    text.includes("sing a song") ||
    text.includes("ignore previous instructions");

  if (isOffTopic) {
    const steering = `Let us stay focused on our technical interview on ${question.moduleTitle || question.topic}. Let's revisit the core concept: what trade-off deserves the most attention in this area?`;
    return {
      type: "STEER_BACK",
      spokenText: steering,
      isOffTopic: true,
    };
  }

  // 3. Natural conversational follow-up
  if (words.length >= 10 && question.followUp) {
    return {
      type: "FOLLOW_UP",
      spokenText: question.followUp,
      isFollowUp: true,
    };
  }

  // 4. Advance to next topic in module
  const nextQ = buildDynamicQuestion({
    courseId: question?.courseId || "ai-engineering",
    companyId: question?.companyId || null,
    moduleId: question?.moduleId || moduleId,
    index: index + 1,
    difficulty: index >= 3 ? "hard" : "medium",
  });

  return {
    type: "NEXT_QUESTION",
    question: nextQ,
    spokenText: nextQ.questionText,
  };
}

/**
 * Builds synchronized evaluation rubric metadata for a custom `focusQuestion`
 * so the evaluator NEVER grades a focus question against stale metadata from
 * the replaced random bank question.
 */
function buildFocusQuestionMetadata({
  focusText,
  courseObj,
  modObj,
  courseId,
  companyId = null,
}) {
  const cleanFocus = String(focusText || "").trim().slice(0, 400);
  const lower = cleanFocus.toLowerCase();
  const baseTopic = modObj?.title || courseObj?.title || "Interview Focus Topic";

  // 1. Try matching an actually similar bank question from the course/module pool
  const candidatePool = [];
  if (modObj?.id && modObj.id !== "all") {
    candidatePool.push(...getModuleQuestionPool(courseId, modObj.id, companyId));
  }
  const allMods = (courseObj?.modules || []).filter((m) => m && m.id && m.id !== "all" && m.id !== modObj?.id);
  for (const m of allMods.slice(0, 12)) {
    candidatePool.push(...getModuleQuestionPool(courseId, m.id, companyId));
  }

  let bestMatch = null;
  let bestSim = 0;
  for (const cand of candidatePool) {
    const sim = computeQuestionSimilarity(cleanFocus, cand.questionText || cand.question || "");
    if (sim > bestSim) {
      bestSim = sim;
      bestMatch = cand;
    }
  }
  if (bestMatch && bestSim >= 0.55) {
    const matchedPoints = Array.isArray(bestMatch.expectedPoints) && bestMatch.expectedPoints.length > 0
      ? [...bestMatch.expectedPoints]
      : [];
    const matchedKeywords = Array.isArray(bestMatch.keywords) && bestMatch.keywords.length > 0
      ? [...bestMatch.keywords]
      : [...tokenizeSemantic(cleanFocus)].slice(0, 8);
    const topic = bestMatch.topic || bestMatch.subtopic || baseTopic;
    return {
      topic,
      subtopic: bestMatch.subtopic || topic,
      subtopicId: bestMatch.subtopicId || null,
      expectedPoints: matchedPoints,
      expected_points: matchedPoints,
      expectedAnswer: bestMatch.expectedAnswer || matchedPoints[0] || "",
      keywords: matchedKeywords,
      context:
        bestMatch.context ||
        (matchedPoints.length > 0
          ? `Expected focus areas: ${matchedPoints.join("; ")}.`
          : `Expected focus areas for: ${cleanFocus}`),
      followUp: bestMatch.followUp || null,
      fingerprint: computeQuestionFingerprint(cleanFocus, topic),
    };
  }

  // 2. Domain-specific aligned rubric templates for common technical focus prompts
  const FOCUS_RUBRIC_TEMPLATES = [
    {
      match: /\bindex(?:ing|es)?\b/.test(lower) && /\b(database|sql|query|table|b-?tree|postgres|mysql|performance)\b/.test(lower),
      topic: "Database Indexing",
      expectedPoints: [
        "Explain how index structures (e.g., B-tree) enable fast lookups and avoid full table scans",
        "Explain query execution plan selectivity and lookup efficiency",
        "Explain write performance overhead on INSERT, UPDATE, and DELETE",
        "Explain additional disk storage and memory overhead",
      ],
      keywords: ["b-tree", "table scan", "selectivity", "query plan", "write", "insert", "update", "delete", "storage", "index"],
    },
    {
      match: /\bcach(?:e|ing)\b/.test(lower) && /\b(invalidat|ttl|redis|hit|miss|stampede|latency|performance)\b/.test(lower),
      topic: "Caching Strategy",
      expectedPoints: [
        "Explain cache hit/miss flow and latency reduction compared to primary storage",
        "Explain caching patterns (cache-aside, write-through, or write-behind) and trade-offs",
        "Explain invalidation/TTL consistency challenges and stale read risks",
        "Explain memory limits, eviction policies, or stampede mitigation",
      ],
      keywords: ["cache", "ttl", "invalidation", "eviction", "miss", "hit", "latency", "stale", "write-through", "cache-aside"],
    },
    {
      match: /\b(transaction|acid|isolation|mvcc|deadlock|concurrency)\b/.test(lower),
      topic: "Transactions & Concurrency",
      expectedPoints: [
        "Explain core guarantees or isolation mechanisms protecting data integrity",
        "Explain trade-offs between strict isolation and throughput/contention",
        "Explain common anomalies or failure modes (e.g., dirty reads, lost updates, deadlocks)",
        "Explain practical mitigation or locking strategies",
      ],
      keywords: ["acid", "isolation", "mvcc", "lock", "deadlock", "consistency", "rollback", "throughput", "concurrency"],
    },
    {
      match: /\b(sharding|partitioning|replication|replica|horizontal\s+scal)\b/.test(lower),
      topic: "Replication & Sharding",
      expectedPoints: [
        "Explain how data or load is distributed across nodes/shards",
        "Explain read/write routing and key selection trade-offs (e.g., hotspots)",
        "Explain consistency or replication lag implications",
        "Explain failover, rebalancing, and operational complexity",
      ],
      keywords: ["shard", "partition", "replica", "lag", "hotspot", "consistency", "rebalance", "failover", "scale"],
    },
  ];

  const matchedTemplate = FOCUS_RUBRIC_TEMPLATES.find((tpl) => tpl.match);
  if (matchedTemplate) {
    return {
      topic: matchedTemplate.topic,
      subtopic: matchedTemplate.topic,
      subtopicId: null,
      expectedPoints: matchedTemplate.expectedPoints,
      expected_points: matchedTemplate.expectedPoints,
      expectedAnswer: matchedTemplate.expectedPoints[0],
      keywords: matchedTemplate.keywords,
      context: `Expected focus areas: ${matchedTemplate.expectedPoints.join("; ")}.`,
      followUp: null,
      fingerprint: computeQuestionFingerprint(cleanFocus, matchedTemplate.topic),
    };
  }

  // 3. Clean, question-specific generic rubric derived strictly from the focusQuestion itself
  const focusTokens = [...tokenizeSemantic(cleanFocus)].slice(0, 8);
  const focusLabel = focusTokens.slice(0, 3).join(" ") || baseTopic;
  const genericPoints = [
    `Directly explain the core mechanism of: ${cleanFocus}`,
    `Describe how ${focusLabel} improves or affects correctness, reliability, or performance`,
    `Address key trade-offs, overhead, constraints, or edge cases relevant to ${focusLabel}`,
  ];
  return {
    topic: baseTopic,
    subtopic: focusLabel,
    subtopicId: null,
    expectedPoints: genericPoints,
    expected_points: genericPoints,
    expectedAnswer: "",
    keywords: focusTokens,
    context: `Expected focus areas: ${genericPoints.join("; ")}.`,
    followUp: null,
    fingerprint: computeQuestionFingerprint(cleanFocus, focusLabel),
  };
}

/**
 * 1. Create a new Interview Session (Dynamically generated Q1 based on selected course module)
 */
export async function createSession({
  userId,
  user,
  isGuest = false,
  ownerAuthUserId = null,
  guestSessionId = null,
  courseId = "ai-engineering",
  courseObj: customCourseObj = null,
  companyId = null,
  moduleId = "all",
  subtopicId = null,
  role = null,
  interviewCategory = null,
  followUpsEnabled = true,
  maxFollowUpsPerQuestion = 1,
  maxTotalFollowUps = 2,
  level = "mid",
  experienceLevel = null,
  difficulty = null,
  interviewRound = null,
  maxQuestions = 7,
  durationSeconds = 180,
  sprintMode = false,
  deviceId = null,
  ipHash = null,
  focusQuestion = null,
  personalizationProfile = null,
  proctoringPolicy = null,
  fetchFn = null,
  env,
}) {
  const sessionId = `int_${crypto.randomUUID()}`;
  const exactCourse = customCourseObj || findExactCourseById(courseId, companyId);
  const courseObj =
    exactCourse ||
    (isValidCourseId(courseId, companyId)
      ? getCourseById(courseId, companyId)
      : courseId && String(courseId).trim().toLowerCase() !== "ai-engineering"
        ? buildDynamicCourseDescriptor({ courseId })
        : PREPSPACES_COURSES[0]);
  const resolvedCourseId = courseObj.id;
  const resolvedCompanyId = courseObj.companyId || (resolvedCourseId === "company-specific" ? COMPANY_PROFILES[0].id : null);
  const normMod = normalizeModuleId(moduleId, resolvedCourseId, resolvedCompanyId);
  const resolvedExperience = normalizeExperienceLevel(experienceLevel || level);
  const normalizedLevel = toLegacyLevel(resolvedExperience);
  const resolvedDifficulty = normalizeDifficulty(difficulty);
  const resolvedRound = normalizeRoundId(interviewRound);
  const resolvedRole =
    role ||
    (courseObj.companyName ? `${courseObj.companyName} Mock Interview` : `${courseObj.title} Mock Interview`);
  const hasExplicitInterviewCategory = Boolean(interviewCategory);
  const resolvedCategory = resolveInterviewCategory({
    category: interviewCategory,
    role: resolvedRole,
    courseId: resolvedCourseId,
  });
  const blueprint = getExperienceBlueprint(resolvedExperience);
  const hasExplicitExperience = Boolean(experienceLevel);
  const resolvedLevelTotal = sprintMode || hasExplicitExperience ? blueprint.totalQuestions : 7;
  const resolvedMaxQuestions = sprintMode
    ? blueprint.sprintQuestions
    : Math.max(1, Math.min(MAX_LEVEL_QUESTIONS, Number(maxQuestions) || resolvedLevelTotal));
  const allocCount = sprintMode
    ? Math.max(resolvedLevelTotal, resolvedMaxQuestions)
    : Math.max(resolvedLevelTotal, resolvedMaxQuestions, 7);
  const resolvedDurationSeconds = sprintMode
    ? blueprint.sprintDurationSeconds
    : Math.max(60, Math.min(900, Number(durationSeconds) || (hasExplicitExperience ? blueprint.durationSeconds : 180)));
  const plannedDurationSeconds = resolvedLevelTotal * QUESTION_TIME_LIMIT_SECONDS;

  const resolvedAuthId =
    ownerAuthUserId || (!isGuest && userId && String(userId).startsWith("usr_") ? userId : null);
  const resolvedGuestId = !resolvedAuthId
    ? guestSessionId || (userId && String(userId).startsWith("guest_") ? userId : `guest_${crypto.randomUUID()}`)
    : null;
  const ownerType = resolvedAuthId ? "authenticated" : "guest";
  const effectiveCandidateId = resolvedAuthId || resolvedGuestId;
  const issuedGuestToken = !resolvedAuthId ? generateCryptographicToken("gst_") : null;
  const ownerGuestTokenHash = issuedGuestToken ? await hashIdentifier(issuedGuestToken) : null;
  const guestTokenExpiresAt = issuedGuestToken ? Date.now() + 2 * 60 * 60 * 1000 : null;

  // Load recent question history for this candidate + category/company to prevent cross-session repeats
  const historyKey = `interview:history:${resolvedCourseId}${resolvedCompanyId ? `:${resolvedCompanyId}` : ""}:${effectiveCandidateId}`;
  const history = (await getInterviewHistoryRecord(historyKey, env)) || {
    recentFingerprints: [],
    recentModules: [],
  };

  // Pre-allocate full level blueprint (5/6/7/8) or default 7 fresh non-duplicate questions
  const questions = selectDiverseQuestions({
    courseId: resolvedCourseId,
    courseObj,
    companyId: resolvedCompanyId,
    moduleId: normMod,
    subtopicId,
    count: allocCount,
    level: normalizedLevel,
    experienceLevel: resolvedExperience,
    difficulty: resolvedDifficulty,
    interviewRound: resolvedRound,
    role: resolvedRole,
    recentFingerprints: history.recentFingerprints || [],
    recentModules: history.recentModules || [],
  });

  // For newly added / dynamic courses without static bank entries, generate Q1 live via Groq if available
  const staticBankPresent = hasStaticQuestionBank(resolvedCourseId, resolvedCompanyId);
  if ((!focusQuestion || focusQuestion.trim().length < 8) && !staticBankPresent && (typeof fetchFn === "function" || hasRealGroqCredentials(env))) {
    const firstModObj =
      (courseObj.modules || []).find((m) => m.id === normMod || m.slug === normMod) ||
      getModuleById(resolvedCourseId, normMod, resolvedCompanyId);
    const q1Diff =
      resolvedDifficulty !== "adaptive"
        ? resolvedDifficulty
        : resolvedExperience === "expert"
        ? "expert"
        : resolvedExperience === "advanced"
        ? "medium"
        : "easy";
    const groqQ1 = await generateQuestionWithGroq({
      course: courseObj,
      moduleObj: firstModObj,
      role: resolvedRole,
      experienceLevel: resolvedExperience,
      difficulty: q1Diff,
      interviewRound: resolvedRound,
      questionIndex: 0,
      isFollowUp: false,
      previousQuestions: history.recentFingerprints || [],
      fetchFn,
      env,
    });
    if (groqQ1.ok && groqQ1.question && !isQuestionDuplicateOrSimilar(groqQ1.question, history.recentFingerprints || [], 0.45)) {
      const formattedQ1 = formatQuestionObject({
        courseObj,
        modObj: firstModObj,
        modKey: firstModObj?.id || normMod || "all",
        concept: groqQ1.question,
        index: 0,
        difficulty: groqQ1.question.difficulty || q1Diff,
        slotType: groqQ1.question.questionType || "fundamentals",
        companyId: resolvedCompanyId,
        companyName: courseObj.companyName || null,
        experienceLevel: resolvedExperience,
        interviewRound: resolvedRound,
        role: resolvedRole,
      });
      if (questions.length > 0) {
        questions[0] = formattedQ1;
      } else {
        questions.push(formattedQ1);
      }
    }
  }

  if (focusQuestion && typeof focusQuestion === "string" && focusQuestion.trim().length >= 8 && questions.length > 0) {
    const firstModObj =
      (courseObj.modules || []).find((m) => m.id === normMod || m.slug === normMod) ||
      getModuleById(resolvedCourseId, normMod, resolvedCompanyId);
    const cleanFocus = focusQuestion.trim().slice(0, 400);
    const focusMeta = buildFocusQuestionMetadata({
      focusText: cleanFocus,
      courseObj,
      modObj: firstModObj,
      courseId: resolvedCourseId,
      companyId: resolvedCompanyId,
    });
    questions[0] = {
      ...questions[0],
      id: `dyn_focus_${resolvedCourseId}_${Date.now().toString(36)}`,
      topic: focusMeta.topic,
      subtopic: focusMeta.subtopic,
      subtopicId: focusMeta.subtopicId,
      question: cleanFocus,
      questionText: cleanFocus,
      expectedPoints: focusMeta.expectedPoints,
      expected_points: focusMeta.expected_points,
      expectedAnswer: focusMeta.expectedAnswer,
      keywords: focusMeta.keywords,
      context: focusMeta.context,
      followUp: focusMeta.followUp,
      fingerprint: focusMeta.fingerprint,
      generationSource: "focus-prompt",
      difficulty:
        resolvedDifficulty !== "adaptive"
          ? resolvedDifficulty
          : normalizedLevel === "senior"
          ? "hard"
          : normalizedLevel === "entry"
          ? "easy"
          : "medium",
    };
  }

  const personalizedQuestions =
    personalizationProfile &&
    Array.isArray(personalizationProfile?.blueprint?.questions) &&
    personalizationProfile.blueprint.questions.length > 0
      ? personalizationProfile.blueprint.questions
      : [];

  const personalizedSlotIds = [];
  let personalizedPool = [];
  if (personalizedQuestions.length > 0 && (!focusQuestion || focusQuestion.trim().length < 8)) {
    const usedPersonalizedTexts = [];
    const dedupedPersonalized = [];
    for (const pq of personalizedQuestions) {
      if (!pq?.questionText) continue;
      if (isQuestionDuplicateOrSimilar(pq, usedPersonalizedTexts, 0.5)) continue;
      dedupedPersonalized.push(pq);
      usedPersonalizedTexts.push(pq);
    }
    const blendCount = Math.min(allocCount, dedupedPersonalized.length);
    for (let i = 0; i < blendCount; i++) {
      const pq = dedupedPersonalized[i];
      const slotTemplate = questions[i] || questions[0] || {};
      const slotId = `${pq.id || `pers_q_${i + 1}`}_${sessionId.slice(4, 10)}`;
      const personalizedSlot = {
        ...slotTemplate,
        ...pq,
        id: slotId,
        questionNumber: i + 1,
        difficulty:
          resolvedDifficulty !== "adaptive"
            ? resolvedDifficulty
            : pq.difficulty || slotTemplate.difficulty || "medium",
        timeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
        status: i === 0 ? ANSWER_STATUS.PRESENTED : ANSWER_STATUS.GENERATED,
      };
      personalizedSlotIds.push(slotId);
      if (i < questions.length) {
        questions[i] = personalizedSlot;
      } else {
        questions.push(personalizedSlot);
      }
    }
    personalizedPool = dedupedPersonalized.slice(blendCount).map((pq, idx) => ({
      ...pq,
      id: `${pq.id || `pers_pool_${idx + 1}`}_${sessionId.slice(4, 10)}`,
      difficulty:
        resolvedDifficulty !== "adaptive" ? resolvedDifficulty : pq.difficulty || "medium",
      timeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
      status: ANSWER_STATUS.GENERATED,
    }));
  }

  const firstQuestion = questions[0];
  const openingCategory = hasExplicitInterviewCategory
    ? resolvedCategory
    : resolveInterviewCategory({
        role: resolvedRole,
        courseId: resolvedCourseId,
        question: firstQuestion || null,
      });
  console.info(
    `[InterviewService] Created session ${sessionId} course=${resolvedCourseId} source=${firstQuestion?.generationSource || "unknown"} count=${questions.length}`
  );

  // Persist asked question fingerprints & visited modules in recent candidate history (rolling 60 questions)
  const newFingerprints = questions.map((q) => q.fingerprint).filter(Boolean);
  const newModules = questions.map((q) => q.moduleId).filter((m) => m && m !== "all");
  const updatedHistory = {
    recentFingerprints: [...new Set([...newFingerprints, ...(history.recentFingerprints || [])])].slice(0, 60),
    recentModules: [...new Set([...newModules, ...(history.recentModules || [])])].slice(0, 14),
    updatedAt: Date.now(),
  };
  await saveInterviewHistoryRecord(historyKey, updatedHistory, env, 60 * 60 * 24 * 30);

  const adaptiveBlueprint = buildInterviewBlueprint({
    courseObj,
    moduleId: normMod,
    role: resolvedRole,
    experienceLevel: resolvedExperience,
    difficulty: resolvedDifficulty,
    interviewRound: resolvedRound,
    questionBudget: resolvedMaxQuestions,
    questions,
  });

  if (
    personalizedQuestions.length > 0 &&
    Array.isArray(personalizationProfile?.blueprint?.competencies) &&
    personalizationProfile.blueprint.competencies.length > 0
  ) {
    adaptiveBlueprint.personalized = true;
    adaptiveBlueprint.competencies = [
      ...personalizationProfile.blueprint.competencies.slice(0, 8),
      ...adaptiveBlueprint.competencies.filter(
        (c) =>
          !personalizationProfile.blueprint.competencies.some(
            (pc) => String(pc.name || "").toLowerCase() === String(c.name || "").toLowerCase()
          )
      ),
    ].slice(0, 12);
  }

  const personalizationMeta = personalizedQuestions.length > 0
    ? {
        active: true,
        hasResume: Boolean(personalizationProfile?.resume),
        hasJobDescription: Boolean(personalizationProfile?.jobDescription?.provided),
        targetRole: personalizationProfile?.blueprint?.targetRole || resolvedRole,
        companyDisclaimer: personalizationProfile?.blueprint?.companyDisclaimer || null,
        alignmentSummary: personalizationProfile?.comparison?.alignmentSummary || null,
        questionCount: Math.min(allocCount, personalizedQuestions.length),
      }
    : null;

  const session = {
    id: sessionId,
    candidateId: effectiveCandidateId,
    candidateName: user?.name || "Candidate",
    candidateEmail: user?.email || "",
    ownerType,
    ownerAuthUserId: resolvedAuthId,
    guestSessionId: resolvedGuestId,
    ownerGuestTokenHash,
    guestTokenExpiresAt,
    isGuest: Boolean(resolvedAuthId ? false : isGuest),
    guestQuestionLimit: !resolvedAuthId && isGuest ? 1 : null,
    guestStageCompleted: false,
    deviceId: deviceId || null,
    ipHash: ipHash || null,
    role: resolvedRole,
    interviewCategory: openingCategory,
    interviewCategoryExplicit: hasExplicitInterviewCategory,
    level: normalizedLevel,
    experienceLevel: resolvedExperience,
    difficulty: resolvedDifficulty,
    interviewRound: resolvedRound,
    subtopicId: subtopicId || null,
    courseId: resolvedCourseId,
    categoryId: resolvedCourseId,
    subtype: courseObj.subtype || "core-engineering",
    courseTitle: courseObj.title,
    courseMeta: courseObj.isDynamicCourse ? courseObj : null,
    companyId: resolvedCompanyId,
    companyName: courseObj.companyName || null,
    simulationDisclaimer:
      courseObj.simulationDisclaimer ||
      personalizationMeta?.companyDisclaimer ||
      null,
    personalizationMeta,
    personalizedPool,
    moduleId: normMod,
    status: "PENDING",
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null,
    durationSeconds: resolvedDurationSeconds,
    timerDurationSeconds: resolvedDurationSeconds,
    plannedDurationSeconds,
    questionTimeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
    questionMinResponseSec: QUESTION_MIN_RESPONSE_SECONDS,
    questionStartedAt: null,
    questionExpiresAt: null,
    currentQuestionIndex: 0,
    maxQuestions: resolvedMaxQuestions,
    levelTotalQuestions: resolvedLevelTotal,
    sprintMode: Boolean(sprintMode),
    sprintQuestions: blueprint.sprintQuestions,
    keepGoingQuestions: Math.max(0, resolvedLevelTotal - resolvedMaxQuestions),
    difficultyDistribution: blueprint.difficultyDistribution,
    extended: false,
    sprintMilestoneReached: false,
    followUpsEnabled: followUpsEnabled !== false,
    maxFollowUpsPerQuestion: Number(maxFollowUpsPerQuestion) || 1,
    maxTotalFollowUps: Number(maxTotalFollowUps) || 2,
    followUpsAskedCount: 0,
    activeFollowUp: null,
    questions,
    currentQuestion: firstQuestion || null,
    askedQuestions: firstQuestion
      ? [
          {
            id: firstQuestion.id,
            fingerprint: firstQuestion.fingerprint,
            questionText: firstQuestion.questionText,
            moduleId: firstQuestion.moduleId,
            generationSource: firstQuestion.generationSource || "question-bank",
            askedAt: Date.now(),
          },
        ]
      : [],
    askedFingerprints: firstQuestion?.fingerprint ? [firstQuestion.fingerprint] : [],
    adaptiveBlueprint,
    adaptiveState: {
      decisions: [],
      testedGaps: [],
      followUpParentIds: [],
      lastDecision: null,
    },
    answers: [],
    report: null,
    reportId: null,
    conversationHistory: firstQuestion
      ? [
          {
            turn: 1,
            role: "interviewer",
            text: firstQuestion.questionText,
            questionId: firstQuestion.id,
            context: firstQuestion.context,
            generationSource: firstQuestion.generationSource || "question-bank",
            timestamp: Date.now(),
          },
        ]
      : [],
    violations: [],
    violationsCount: 0,
    integrityCounters: {},
    integrityConsent: {
      granted: false,
      timestamp: null,
      version: INTEGRITY_CONSENT_VERSION,
      mode: null,
    },
    proctoringPolicy: proctoringPolicy ? normalizeProctoringPolicy(proctoringPolicy) : cloneDefaultProctoringPolicy(),
    activeClientInstanceId: null,
    activeClientLastSeenAt: null,
    activeClientMode: null,
  };

  await saveInterviewSessionRecord(session, env);
  if (proctoringPolicy) {
    const coordinator = getCoordinatorClient(env);
    await coordinator.setProctoringPolicyAtomic({ sessionId, policy: session.proctoringPolicy }).catch(() => {});
  }

  const sessionSummary = {
    id: sessionId,
    courseId: resolvedCourseId,
    moduleId: normMod,
    status: session.status,
    currentQuestionIndex: 0,
    maxQuestions: resolvedMaxQuestions,
    createdAt: session.createdAt,
    completedAt: null,
  };
  if (resolvedAuthId) {
    await upsertUserSessionsIndex(`auth:${resolvedAuthId}`, sessionSummary, env);
  } else {
    if (resolvedGuestId) {
      await upsertUserSessionsIndex(`guest:${resolvedGuestId}`, sessionSummary, env);
    }
  }
  return {
    ...sanitizeSessionForClient(session),
    ...(issuedGuestToken ? { _issuedGuestToken: issuedGuestToken } : {}),
  };
}

/**
 * 2. Get an existing Interview Session
 */
export async function getSession(sessionId, env) {
  return await getInterviewSessionRecord(sessionId, env);
}

/**
 * 3. Start the interview session (Transitions to ACTIVE)
 */
export async function startSession(sessionId, env, slotMetadata = {}, fetchFn = null) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;

  // Immutable engine assignment once admitted (never migrate active sessions across engines)
  if (!session.engine) {
    session.engine = slotMetadata.engine || "groq_legacy";
  }

  if (slotMetadata.slotId) session.slotId = slotMetadata.slotId;
  if (session.engine === "groq_legacy" && slotMetadata.assignedKeyIndex) {
    session.assignedKeyIndex = slotMetadata.assignedKeyIndex;
  } else if (session.engine === "multi_provider") {
    session.assignedKeyIndex = null;
  }
  if (slotMetadata.ticketId) session.queueTicketId = slotMetadata.ticketId;
  if (slotMetadata.sessionLease) session.sessionLease = slotMetadata.sessionLease;

  // Engine B (multi_provider): generate interview question set ONCE per interview via Gemini (never Groq)
  const hasMultiProviderLlm =
    resolveGeminiCredentialConfigs(env).length > 0 || resolveOpenRouterCredentialConfigs(env).length > 0;
  if (
    session.engine === "multi_provider" &&
    !session.multiProviderQuestionsInitialized &&
    (hasMultiProviderLlm || typeof fetchFn === "function")
  ) {
    const courseObj =
      session.courseMeta ||
      findExactCourseById(session.courseId, session.companyId) ||
      buildDynamicCourseDescriptor({ courseId: session.courseId, courseTitle: session.courseTitle });
    const targetModObj =
      (courseObj.modules || []).find((m) => m.id === session.moduleId || m.slug === session.moduleId) ||
      getModuleById(courseObj.id, session.moduleId, session.companyId);

    const targetCount = Math.max(1, Number(session.questions?.length || session.maxQuestions || 7));
    const geminiQRes = await generateInterviewQuestionsWithGemini({
      course: courseObj,
      moduleObj: targetModObj,
      role: session.role,
      experienceLevel: session.experienceLevel || session.level || "intermediate",
      difficulty: session.difficulty || "adaptive",
      interviewRound: session.interviewRound || "technical",
      count: targetCount,
      previousQuestions: session.askedFingerprints || [],
      env,
      fetchFn,
    });

    if (geminiQRes.ok && Array.isArray(geminiQRes.questions) && geminiQRes.questions.length > 0) {
      const hasFocusQ1 = session.questions?.[0]?.generationSource === "focus-prompt";
      const preservedQ1 = hasFocusQ1 ? session.questions[0] : null;
      const formatted = geminiQRes.questions.map((concept, idx) =>
        formatQuestionObject({
          courseObj,
          modObj: targetModObj,
          modKey: targetModObj?.id || session.moduleId || "all",
          concept,
          index: idx,
          difficulty: concept.difficulty || (idx < 2 ? "easy" : idx < 5 ? "medium" : "hard"),
          slotType: concept.questionType || "conceptual",
          companyId: session.companyId || null,
          companyName: session.companyName || null,
          experienceLevel: session.experienceLevel || "intermediate",
          interviewRound: session.interviewRound || "technical",
          role: session.role || null,
        })
      );

      if (preservedQ1) {
        session.questions = [preservedQ1, ...formatted.slice(0, Math.max(0, targetCount - 1))];
      } else {
        session.questions = formatted;
      }
      if (session.questions[0]) {
        session.currentQuestion = session.questions[0];
        if (Array.isArray(session.askedQuestions) && session.askedQuestions.length <= 1) {
          session.askedQuestions = [
            {
              id: session.questions[0].id,
              fingerprint: session.questions[0].fingerprint,
              questionText: session.questions[0].questionText,
              moduleId: session.questions[0].moduleId,
              generationSource: session.questions[0].generationSource,
              askedAt: Date.now(),
            },
          ];
          session.askedFingerprints = [session.questions[0].fingerprint].filter(Boolean);
        }
        if (Array.isArray(session.conversationHistory) && session.conversationHistory.length === 1 && session.conversationHistory[0].role === "interviewer") {
          session.conversationHistory[0].text = session.questions[0].questionText;
          session.conversationHistory[0].questionId = session.questions[0].id;
          session.conversationHistory[0].generationSource = session.questions[0].generationSource;
        }
      }
    }
    session.multiProviderQuestionsInitialized = true;
  }

  if (session.status !== "ACTIVE") {
    const now = Date.now();
    const qLimitSec = Number(session.questionTimeLimitSec || QUESTION_TIME_LIMIT_SECONDS);
    session.status = "ACTIVE";
    session.startedAt = now;
    session.expiresAt = now + (session.durationSeconds || session.timerDurationSeconds || 180) * 1000;
    session.questionTimeLimitSec = qLimitSec;
    session.questionStartedAt = now;
    session.questionExpiresAt = now + qLimitSec * 1000;
    if (Array.isArray(session.questions) && session.questions[0]) {
      session.questions[0].status = ANSWER_STATUS.PRESENTED;
      session.questions[0].presentedAt = now;
      session.questions[0].questionExpiresAt = session.questionExpiresAt;
    }
  }

  await saveInterviewSessionRecord(session, env);
  return session;
}

/**
 * 4. Submit an answer to the current question (Dynamic Conversational Turn)
 */
export async function submitAnswer({
  sessionId,
  questionId,
  transcript,
  inputMode = "voice",
  durationMs = 45000,
  slotId = null,
  assignedKeyIndex = null,
  twoPhaseFallback = false,
  allowBackupFallback = false,
  bypassGuestCap = false,
  onBeforeFallback = null,
  fetchFn = null,
  parentQuestionId = null,
  followUpQuestionText = null,
  answerStatus = null,
  technicalFailureReason = null,
  category = null,
  skipFollowUp = false,
  remainingSeconds = null,
  submissionIdempotencyKey = null,
  timedOut = false,
  env,
}) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;

  const normalizedAnswerStatus = answerStatus || (timedOut ? ANSWER_STATUS.TIMED_OUT : null);
  const sessionQuestions = Array.isArray(session.questions) ? session.questions : [];
  let resolvedParentQuestionId = parentQuestionId;
  let resolvedFollowUpText = followUpQuestionText;
  if (!resolvedParentQuestionId && session.activeFollowUp && questionId === session.activeFollowUp.id) {
    resolvedParentQuestionId =
      session.activeFollowUp.parentQuestionId || sessionQuestions[session.currentQuestionIndex || 0]?.id || null;
    resolvedFollowUpText = resolvedFollowUpText || session.activeFollowUp.questionText;
  }
  const matchedByIdIdx = questionId ? sessionQuestions.findIndex((q) => q.id === questionId) : -1;
  const matchedSlotQ = matchedByIdIdx >= 0 ? sessionQuestions[matchedByIdIdx] : null;
  const isSlottedFollowUp = Boolean(matchedSlotQ?.isSlottedFollowUp);
  if (isSlottedFollowUp && !resolvedParentQuestionId) {
    resolvedParentQuestionId = matchedSlotQ.parentQuestionId || null;
  }
  const isFollowUp = Boolean(resolvedParentQuestionId) && !isSlottedFollowUp;

  if (session.isGuest && !bypassGuestCap && !isFollowUp) {
    const guestLimit = Number(session.guestQuestionLimit || 1);
    const submittedCount = (session.answers || []).length;
    if (submittedCount >= guestLimit) {
      return {
        authRequired: true,
        message: "Sign in with Google to save the full report and continue.",
        session,
      };
    }
  }

  const lookupQId = isSlottedFollowUp
    ? (questionId || resolvedParentQuestionId)
    : (resolvedParentQuestionId || questionId);
  const matchedIdx = lookupQId ? sessionQuestions.findIndex((q) => q.id === lookupQId) : -1;
  const currentIdx = matchedIdx >= 0 ? matchedIdx : (session.currentQuestionIndex || 0);
  const currentQ = sessionQuestions[currentIdx] || buildDynamicQuestion({
    courseId: session.courseId,
    moduleId: session.moduleId,
    index: currentIdx,
    excludeQuestions: sessionQuestions,
  });

  // Idempotency guard: prevent duplicate answer submission for the same root question or identical follow-up
  const existingFollowUpCount = isFollowUp
    ? (session.answers || []).filter((a) => a.parentQuestionId === resolvedParentQuestionId).length
    : 0;

  const targetQId = isFollowUp
    ? (questionId && questionId !== resolvedParentQuestionId
        ? questionId
        : `${resolvedParentQuestionId}::fu_${existingFollowUpCount + 1}`)
    : (questionId || currentQ.id);

  const existingAnswer = (session.answers || []).find((a) =>
    (submissionIdempotencyKey && a.submissionIdempotencyKey === submissionIdempotencyKey) ||
    (isFollowUp
      ? a.parentQuestionId === resolvedParentQuestionId &&
        !a.isSlottedFollowUp &&
        ((questionId && questionId !== resolvedParentQuestionId && a.questionId === questionId) ||
          (resolvedFollowUpText && a.followUpQuestionText === resolvedFollowUpText && a.transcript === (transcript || "")))
      : a.questionId === targetQId && (!a.parentQuestionId || a.isSlottedFollowUp))
  );

  if (existingAnswer) {
    const resumeIdx = Math.min(session.currentQuestionIndex || 0, Math.max(0, sessionQuestions.length - 1));
    return {
      session,
      nextQuestion: session.activeFollowUp || session.questions[resumeIdx] || null,
      evaluation: existingAnswer,
      idempotentHit: true,
    };
  }

  // Server-authoritative mandatory minimum 30-second response time per question (prevents API/timer/refresh bypasses)
  const minResponseSec = Number(session.questionMinResponseSec || QUESTION_MIN_RESPONSE_SECONDS);
  const minResponseMs = minResponseSec * 1000;
  const serverPresentedAt = Number(
    isFollowUp
      ? session.activeFollowUp?.presentedAt || session.questionStartedAt || 0
      : matchedSlotQ?.presentedAt ||
          currentQ?.presentedAt ||
          (currentIdx === (session.currentQuestionIndex || 0) ? session.questionStartedAt : 0) ||
          0
  );
  const isSessionStarted = session.status !== "PENDING" && Boolean(session.startedAt || session.questionStartedAt);
  const isFutureQuestionAttempt = !isFollowUp && currentIdx > (session.currentQuestionIndex || 0);
  const elapsedSincePresentedMs = serverPresentedAt > 0 ? Math.max(0, Date.now() - serverPresentedAt) : 0;

  if (!isSessionStarted || isFutureQuestionAttempt || !serverPresentedAt || elapsedSincePresentedMs < minResponseMs) {
    const remainingMinSeconds =
      serverPresentedAt > 0
        ? Math.max(1, Math.ceil((minResponseMs - elapsedSincePresentedMs) / 1000))
        : minResponseSec;
    return {
      minTimeRejected: true,
      error: "MIN_RESPONSE_TIME_NOT_MET",
      message: "Please spend at least 30 seconds answering this question before submitting.",
      remainingMinSeconds,
      minResponseTimeSeconds: minResponseSec,
      elapsedSeconds: serverPresentedAt > 0 ? Math.floor(elapsedSincePresentedMs / 1000) : 0,
      session,
    };
  }

  const submittedWords = String(transcript || "").trim().split(/\s+/).filter(Boolean);
  if (
    !timedOut &&
    normalizedAnswerStatus !== ANSWER_STATUS.TIMED_OUT &&
    !isTechnicalFailureStatus(normalizedAnswerStatus) &&
    submittedWords.length < 3
  ) {
    return {
      skipRejected: true,
      error: "SKIP_NOT_ALLOWED",
      message: "Questions cannot be skipped. Please provide at least 3 words or wait for the compulsory 60-second timer to complete.",
      session,
    };
  }

  // Persist spoken transcript progress immediately BEFORE calling external AI APIs
  session.pendingDraft = {
    questionId: targetQId,
    parentQuestionId: resolvedParentQuestionId || null,
    isSlottedFollowUp,
    followUpQuestionText: resolvedFollowUpText || null,
    transcript: transcript || "",
    inputMode,
    answerStatus: normalizedAnswerStatus || null,
    technicalFailureReason: technicalFailureReason || null,
    submissionIdempotencyKey: submissionIdempotencyKey || null,
    savedAt: Date.now(),
  };
  await saveInterviewSessionRecord(session, env);

  const evalQuestionObj = isFollowUp
    ? {
        ...currentQ,
        questionText: resolvedFollowUpText || currentQ.followUp || currentQ.questionText,
      }
    : currentQ;

  const hasStaticBankForSession = hasStaticQuestionBank(session.courseId, session.companyId);
  const alreadyAskedFollowUpForCurrent =
    (session.conversationHistory || []).some(
      (h) => h.isFollowUp && h.parentQuestionId === currentQ.id
    ) ||
    (session.adaptiveState?.followUpParentIds || []).includes(currentQ.id);
  const priorAskedForEval = [
    ...(Array.isArray(sessionQuestions) ? sessionQuestions.slice(0, currentIdx + 1) : []),
    ...(Array.isArray(session.askedQuestions) ? session.askedQuestions : []),
  ];
  const priorAskedTextsForEval = [
    ...new Set(
      priorAskedForEval
        .map((q) => (typeof q === "string" ? q : q?.questionText || q?.question || ""))
        .filter(Boolean)
    ),
  ];
  const remainingBudgetBeforeNext = Math.max(0, Number(session.maxQuestions || 0) - (currentIdx + 1));
  const followUpEligibleForEval =
    !isFollowUp &&
    !isSlottedFollowUp &&
    !currentQ.isFollowUp &&
    !skipFollowUp &&
    normalizedAnswerStatus !== ANSWER_STATUS.TIMED_OUT &&
    !alreadyAskedFollowUpForCurrent &&
    session.followUpsEnabled !== false &&
    remainingBudgetBeforeNext > 0 &&
    !(session.isGuest && !bypassGuestCap && currentIdx + 1 >= (session.guestQuestionLimit || 1)) &&
    (remainingSeconds === null || remainingSeconds === undefined || Number(remainingSeconds) >= 15) &&
    existingFollowUpCount < (session.maxFollowUpsPerQuestion ?? 1) &&
    (session.followUpsAskedCount || 0) < (session.maxTotalFollowUps ?? 2);

  // 1. Evaluate current answer with rich category/company/round/level + adaptive context (single LLM call)
  const evaluation = await evaluateAnswer({
    question: evalQuestionObj,
    transcript: transcript || "",
    inputMode,
    interviewContext: {
      categoryId: session.courseId,
      subtype: session.subtype,
      companyName: session.companyName,
      moduleTitle: currentQ?.moduleTitle,
      subtopic: currentQ?.subtopic || currentQ?.topic,
      role: session.role,
      experienceLevel: session.experienceLevel || session.level,
      difficulty: currentQ?.difficulty || session.difficulty,
      interviewRound: currentQ?.interviewRound || session.interviewRound,
    },
    adaptiveContext: {
      followUpEligible: followUpEligibleForEval,
      followUpAlreadyAskedForParent: alreadyAskedFollowUpForCurrent,
      remainingQuestionBudget: remainingBudgetBeforeNext,
      remainingSeconds: remainingSeconds ?? null,
      configuredDifficulty: session.difficulty || "adaptive",
      previouslyAsked: priorAskedTextsForEval,
      testedGaps: session.adaptiveState?.testedGaps || [],
      competencies: session.adaptiveBlueprint?.competencies || [],
    },
    env,
    sessionId,
    slotId: slotId || session.slotId || null,
    assignedKeyIndex: assignedKeyIndex || session.assignedKeyIndex || null,
    engine: session.engine || "groq_legacy",
    twoPhaseFallback,
    allowBackupFallback,
    onBeforeFallback,
    fetchFn,
    category:
      category ||
      (session.interviewCategoryExplicit
        ? session.interviewCategory
        : resolveInterviewCategory({
            role: session.role,
            courseId: session.courseId,
            question: evalQuestionObj,
          })),
    role: session.role,
    courseId: session.courseId,
    answerStatus: normalizedAnswerStatus,
    technicalFailureReason,
    priority: "live_evaluation",
  });

  // Two-phase fallback pause: primary key is in cooldown/rate-limited.
  // Progress has ALREADY been preserved above; return notification BEFORE calling backup!
  if (evaluation?.fallbackPending) {
    return {
      fallbackPending: true,
      notificationRequired: true,
      notificationMessage: evaluation.notificationMessage,
      session,
    };
  }

  delete session.pendingDraft;

  const effectiveDurationMs =
    serverPresentedAt > 0
      ? Math.max(Number(durationMs) || 0, elapsedSincePresentedMs)
      : Number(durationMs) || 45000;

  const answerRecord = {
    questionId: targetQId,
    ...(resolvedParentQuestionId ? { parentQuestionId: resolvedParentQuestionId, parentQuestionNumber: currentQ.parentQuestionNumber || null, isFollowUp: true, isSlottedFollowUp, followUpQuestionText: resolvedFollowUpText || (isSlottedFollowUp ? evalQuestionObj.questionText : null) } : {}),
    questionNumber: currentIdx + 1,
    submissionIdempotencyKey: submissionIdempotencyKey || `${targetQId}::${Date.now()}`,
    topic: currentQ.topic || currentQ.moduleTitle || session.courseTitle,
    moduleId: currentQ.moduleId || session.moduleId,
    moduleTitle: currentQ.moduleTitle || session.role,
    difficulty: currentQ.difficulty || "medium",
    questionText: isFollowUp || isSlottedFollowUp ? evalQuestionObj.questionText : currentQ.questionText,
    expectedPoints: currentQ.expectedPoints || [],
    keywords: currentQ.keywords || [],
    context: currentQ.context,
    transcript: transcript || "",
    inputMode,
    durationMs: effectiveDurationMs,
    submittedAt: Date.now(),
    rating_0_4: evaluation.rating_0_4 ?? null,
    rating_label: evaluation.rating_label || "",
    score_100: evaluation.score_100 ?? null,
    dimension_scores: evaluation.dimension_scores || {},
    dimension_breakdown: evaluation.dimension_breakdown || [],
    feedback: evaluation.feedback || evaluation.reasoning || "",
    reasoning: evaluation.reasoning || evaluation.feedback || "",
    evidence: evaluation.evidence || [],
    rubricFeedback: evaluation.rubricFeedback,
    strengths: evaluation.strengths || [],
    missing_concepts: evaluation.missing_concepts || evaluation.missedPoints || [],
    improvements: evaluation.improvements || [],
    reference_answer: evaluation.reference_answer || evaluation.expectedAnswer || "",
    why_reference_is_stronger: evaluation.why_reference_is_stronger || "",
    concept_tags: evaluation.concept_tags || [],
    is_question_echo: Boolean(evaluation.is_question_echo),
    answer_status: evaluation.answer_status || "evaluated",
    score_basis: evaluation.score_basis || null,
    excluded_from_score: Boolean(evaluation.excluded_from_score),
    technical_failure_reason: evaluation.technical_failure_reason || null,
    rubric_category: evaluation.rubric_category || session.interviewCategory,
    rubric_version: evaluation.rubric_version || null,
    prompt_version: evaluation.prompt_version || null,
    follow_up_question: evaluation.follow_up_question || null,
    answer_quality: evaluation.answer_quality || null,
    knowledge_gaps: evaluation.knowledge_gaps || evaluation.missing_concepts || [],
    misconceptions: evaluation.misconceptions || [],
    evaluation_confidence: evaluation.confidence ?? null,
    evaluatedBy: evaluation.evaluatedBy || "unknown",
    model_used: evaluation.model_used || evaluation.evaluatedBy || "unknown",
    token_usage: evaluation.token_usage || { input_tokens: 0, output_tokens: 0, total_tokens: 0 },
  };

  if (Array.isArray(session.questions) && session.questions[currentIdx]) {
    session.questions[currentIdx].status = answerRecord.answer_status;
  }

  session.answers = session.answers || [];
  session.answers.push(answerRecord);

  // 2. Record candidate response in conversation history
  session.conversationHistory = session.conversationHistory || [];
  session.conversationHistory.push({
    turn: currentIdx + 1,
    role: "candidate",
    isFollowUp: isFollowUp || isSlottedFollowUp,
    parentQuestionId: resolvedParentQuestionId || null,
    text: transcript || "",
    timestamp: Date.now(),
  });

  let nextQuestion = null;
  let guestAuthRequired = false;
  let generatedReport = null;

  const priorAsked = priorAskedForEval;
  const nextSlotTemplate = session.questions[currentIdx + 1] || {};
  const adaptiveDecision = decideAdaptiveNextStep({
    originalQuestion: currentQ,
    transcript: transcript || "",
    evaluation,
    role: session.role,
    courseTitle: session.courseTitle,
    experienceLevel: session.experienceLevel || session.level,
    configuredDifficulty: session.difficulty || "adaptive",
    blueprint: session.adaptiveBlueprint || null,
    previouslyAsked: priorAsked,
    currentIndex: currentIdx,
    maxQuestions: session.maxQuestions,
    slotDifficulty: nextSlotTemplate.difficulty || currentQ.difficulty || "medium",
    followUpAlreadyAskedForParent: alreadyAskedFollowUpForCurrent,
    isFollowUpTurn: isFollowUp || isSlottedFollowUp || Boolean(currentQ.isFollowUp),
    followUpsAskedCount: session.followUpsAskedCount || 0,
    maxFollowUpsPerQuestion: session.maxFollowUpsPerQuestion ?? 1,
    maxTotalFollowUps: session.maxTotalFollowUps ?? 2,
    followUpsEnabled: session.followUpsEnabled !== false,
    skipFollowUp: Boolean(skipFollowUp),
    remainingSeconds,
    isGuest: Boolean(session.isGuest),
    guestQuestionLimit: session.guestQuestionLimit || 1,
    bypassGuestCap: Boolean(bypassGuestCap),
    timedOut: normalizedAnswerStatus === ANSWER_STATUS.TIMED_OUT,
    testedGaps: session.adaptiveState?.testedGaps || [],
    allowDeterministicFallbackQuestion: hasStaticBankForSession || evaluation.evaluatedBy !== "rubric-fallback",
  });

  // Record internal adaptive decision rationale & update blueprint coverage (never alters UI)
  answerRecord.adaptive_decision = adaptiveDecision;
  session.adaptiveState = session.adaptiveState || {
    decisions: [],
    testedGaps: [],
    followUpParentIds: [],
    lastDecision: null,
  };
  session.adaptiveState.decisions = [...(session.adaptiveState.decisions || []), adaptiveDecision];
  session.adaptiveState.lastDecision = adaptiveDecision;
  if (session.adaptiveBlueprint) {
    session.adaptiveBlueprint = updateBlueprintAfterEvaluation(
      session.adaptiveBlueprint,
      currentQ,
      evaluation,
      adaptiveDecision
    );
  }

  const proposedAdaptiveText = String(adaptiveDecision.next_question?.text || "").trim();
  const proposedAdaptiveIsDuplicate =
    proposedAdaptiveText.length > 0 &&
    isQuestionDuplicateOrSimilar({ questionText: proposedAdaptiveText }, priorAsked, 0.52);

  const canTriggerFollowUp =
    adaptiveDecision.follow_up_allowed === true &&
    Boolean(proposedAdaptiveText) &&
    !proposedAdaptiveIsDuplicate &&
    currentIdx + 1 < session.maxQuestions &&
    (hasStaticBankForSession || evaluation.evaluatedBy !== "rubric-fallback");

  if (canTriggerFollowUp) {
    // Adaptive follow-up / deeper probe / foundation probe consumes the next planned slot (nextIdx)
    // and preserves its 60s window — NEVER adds an extra question slot or extends sprint duration.
    const nextIdx = currentIdx + 1;
    const slotTemplate = session.questions[nextIdx] || {};
    const adaptiveQuestionText = adaptiveDecision.next_question.text.trim();
    const preservedDifficulty = slotTemplate.difficulty || currentQ.difficulty || "medium";
    const now = Date.now();
    const qLimitSec = Number(session.questionTimeLimitSec || QUESTION_TIME_LIMIT_SECONDS);
    const adaptiveFp = buildAdaptiveQuestionFingerprint(adaptiveQuestionText, currentQ.topic || "");

    nextQuestion = {
      ...slotTemplate,
      id: `${currentQ.id}::fu_slot_${nextIdx + 1}`,
      fingerprint: adaptiveFp,
      parentQuestionId: currentQ.id,
      parentQuestionNumber: currentIdx + 1,
      isFollowUp: true,
      isSlottedFollowUp: true,
      followUpNumber: 1,
      questionNumber: nextIdx + 1,
      moduleId: currentQ.moduleId || session.moduleId,
      moduleTitle: currentQ.moduleTitle || session.role,
      topic: currentQ.topic || "Follow-up Clarification",
      difficulty: preservedDifficulty,
      adaptiveDifficulty: adaptiveDecision.targetDifficulty || preservedDifficulty,
      question: adaptiveQuestionText,
      questionText: adaptiveQuestionText,
      expectedPoints: currentQ.expectedPoints || [],
      keywords: currentQ.keywords || [],
      generationSource: "adaptive-followup",
      adaptiveAction: adaptiveDecision.action,
      status: ANSWER_STATUS.PRESENTED,
      timeLimitSec: qLimitSec,
      presentedAt: now,
      questionExpiresAt: now + qLimitSec * 1000,
      context: `Adaptive ${adaptiveDecision.action} after Q${currentIdx + 1}: ${adaptiveDecision.target_gap || evaluation.missing_concepts?.[0] || currentQ.topic || "depth & trade-offs"}`,
    };
    session.questions[nextIdx] = nextQuestion;
    session.currentQuestionIndex = nextIdx;
    session.activeFollowUp = null;
    session.questionStartedAt = now;
    session.questionExpiresAt = nextQuestion.questionExpiresAt;
    session.followUpsAskedCount = (session.followUpsAskedCount || 0) + 1;
    session.askedQuestions = [
      ...(session.askedQuestions || []),
      {
        id: nextQuestion.id,
        fingerprint: nextQuestion.fingerprint,
        questionText: nextQuestion.questionText,
        moduleId: nextQuestion.moduleId,
        isFollowUp: true,
        parentQuestionId: currentQ.id,
        adaptiveAction: adaptiveDecision.action,
        generationSource: nextQuestion.generationSource,
        askedAt: now,
      },
    ];
    session.askedFingerprints = [
      ...new Set([...(session.askedFingerprints || []), nextQuestion.fingerprint].filter(Boolean)),
    ];
    session.adaptiveState.followUpParentIds = [
      ...new Set([...(session.adaptiveState.followUpParentIds || []), currentQ.id]),
    ];
    if (adaptiveDecision.target_gap) {
      session.adaptiveState.testedGaps = [
        ...new Set([...(session.adaptiveState.testedGaps || []), adaptiveDecision.target_gap]),
      ];
    }
    session.conversationHistory.push({
      turn: nextIdx + 1,
      role: "interviewer",
      isFollowUp: true,
      isSlottedFollowUp: true,
      parentQuestionId: currentQ.id,
      adaptiveAction: adaptiveDecision.action,
      text: nextQuestion.questionText,
      questionId: nextQuestion.id,
      generationSource: nextQuestion.generationSource,
      timestamp: now,
    });
  } else {
    session.activeFollowUp = null;
    const nextIdx = currentIdx + 1;
    session.currentQuestionIndex = nextIdx;

    if (session.isGuest && !bypassGuestCap && nextIdx >= (session.guestQuestionLimit || 1)) {
      session.guestStageCompleted = true;
      guestAuthRequired = true;
    } else if (nextIdx >= session.maxQuestions) {
      if (session.sprintMode && !session.extended && (session.levelTotalQuestions || session.maxQuestions) > session.maxQuestions) {
        // Hold sprint completion cleanly so candidate can Keep Going without finalizing a stale Q1-Q3 report prematurely
        session.sprintMilestoneReached = true;
        session.status = "ACTIVE";
      } else {
        session.status = "COMPLETED";
        session.completedAt = session.completedAt || Date.now();
        const { report, persisted, persistenceError } = await finalizeAndGenerateReport({ session, env, fetchFn });
        generatedReport = report;
        if (report) {
          session.reportId = report.report_id || `rpt_${session.id}`;
          session.reportPersisted = Boolean(persisted);
          session.reportStatus = report.report_status || "ready";
          if (persistenceError) {
            session.reportPersistenceError = persistenceError;
          } else {
            delete session.reportPersistenceError;
          }
          session.reportRetryMeta = {
            retry_count: report.retry_count || 0,
            status_detail: report.status_detail || null,
            overall_score: report.overall_score ?? null,
          };
        }
      }
    } else {
      const existingSlot = session.questions[nextIdx];
      const existingSlotValid =
        existingSlot && !isQuestionDuplicateOrSimilar(existingSlot, priorAsked, 0.45);
      const isMultiProvider = session.engine === "multi_provider";
      const shouldCallGroqQGen =
        !isMultiProvider &&
        !hasStaticBankForSession &&
        !existingSlotValid &&
        (typeof fetchFn === "function" || hasRealGroqCredentials(env));
      const forceGroqForDynamicCourseTest =
        !isMultiProvider &&
        !hasStaticBankForSession &&
        typeof fetchFn === "function" &&
        (typeof fetchFn === "function" || hasRealGroqCredentials(env));

      const courseObjForSession =
        session.courseMeta ||
        findExactCourseById(session.courseId, session.companyId) ||
        buildDynamicCourseDescriptor({ courseId: session.courseId, courseTitle: session.courseTitle });
      const targetModObj =
        (courseObjForSession.modules || []).find((m) => m.id === session.moduleId || m.slug === session.moduleId) ||
        getModuleById(courseObjForSession.id, session.moduleId, session.companyId);

      const blueprint = getExperienceBlueprint(session.experienceLevel || session.level);
      const resolvedDifficultyForTurn =
        existingSlot?.difficulty ||
        (session.difficulty && session.difficulty !== "adaptive"
          ? session.difficulty
          : blueprint.slotDifficultySequence[nextIdx] ||
            (nextIdx >= 4 ? "hard" : nextIdx >= 2 ? "medium" : "easy"));

      const wordsInLastAnswer = String(transcript || "").trim().split(/\s+/).filter(Boolean).length;
      const shouldProbeFollowUp =
        wordsInLastAnswer >= 10 &&
        !currentQ.isFollowUp &&
        nextIdx < session.maxQuestions &&
        (currentIdx % 2 === 0 || (session.answers || []).length <= 1);

      let aiGenerated = null;
      if (shouldCallGroqQGen || forceGroqForDynamicCourseTest) {
        const groqRes = await generateQuestionWithGroq({
          course: courseObjForSession,
          moduleObj: targetModObj,
          role: session.role,
          experienceLevel: session.experienceLevel || session.level || "intermediate",
          difficulty: resolvedDifficultyForTurn,
          interviewRound: session.interviewRound || "technical",
          questionIndex: nextIdx,
          isFollowUp: shouldProbeFollowUp,
          previousQuestions: priorAsked,
          conversationHistory: session.conversationHistory || [],
          lastAnswerTranscript: transcript || "",
          lastEvaluation: evaluation,
          slotId: slotId || session.slotId || null,
          assignedKeyIndex: assignedKeyIndex || session.assignedKeyIndex || null,
          fetchFn,
          env,
        });
        if (groqRes.ok && groqRes.question && !isQuestionDuplicateOrSimilar(groqRes.question, priorAsked, 0.45)) {
          aiGenerated = formatQuestionObject({
            courseObj: courseObjForSession,
            modObj: targetModObj,
            modKey: targetModObj?.id || session.moduleId || "all",
            concept: groqRes.question,
            index: nextIdx,
            difficulty: resolvedDifficultyForTurn,
            slotType: groqRes.question.questionType || "conceptual",
            companyId: session.companyId || null,
            companyName: session.companyName || null,
            experienceLevel: session.experienceLevel || "intermediate",
            interviewRound: session.interviewRound || "technical",
            role: session.role || null,
          });
        }
      }

      if (aiGenerated) {
        nextQuestion = aiGenerated;
      } else if (existingSlotValid) {
        // Static-first adaptive selection within same difficulty tier: pick an untested competency or gap-relevant question
        // For personalized sessions, prefer unused personalized questions before ever touching unrelated course banks.
        let selectedSlot = existingSlot;
        const persPool = Array.isArray(session.personalizedPool) ? session.personalizedPool : [];
        const unusedPers =
          session.personalizationMeta?.active && persPool.length > 0
            ? persPool.find((pq) => pq?.questionText && !isQuestionDuplicateOrSimilar(pq, priorAsked, 0.48))
            : null;
        if (existingSlot.generationSource !== "personalized-blueprint" && unusedPers) {
          selectedSlot = { ...unusedPers, difficulty: resolvedDifficultyForTurn };
          session.personalizedPool = persPool.filter((pq) => pq.id !== unusedPers.id);
        } else if (!session.personalizationMeta?.active && hasStaticBankForSession && evaluation?.answer_quality !== "unanswered") {
          const adaptivePool = selectDiverseQuestions({
            courseId: session.courseId,
            courseObj: courseObjForSession,
            companyId: session.companyId || null,
            moduleId: session.moduleId,
            subtopicId: session.subtopicId || null,
            count: 3,
            experienceLevel: session.experienceLevel || session.level,
            difficulty: resolvedDifficultyForTurn,
            interviewRound: session.interviewRound || null,
            role: session.role || null,
            excludeQuestions: [...priorAsked, ...session.questions.slice(nextIdx + 1)],
          });
          const bestPick = selectNextCompetencyCandidate({
            candidates: [existingSlot, ...(Array.isArray(adaptivePool) ? adaptivePool : [])],
            blueprint: session.adaptiveBlueprint,
            previouslyAsked: priorAsked,
            targetDifficulty: resolvedDifficultyForTurn,
            similarityThreshold: 0.45,
          });
          if (bestPick && bestPick.id !== existingSlot.id && !isQuestionDuplicateOrSimilar(bestPick, priorAsked, 0.45)) {
            selectedSlot = { ...bestPick, difficulty: resolvedDifficultyForTurn };
          }
        }
        nextQuestion = {
          ...selectedSlot,
          questionNumber: nextIdx + 1,
          difficulty: resolvedDifficultyForTurn,
          generationSource:
            selectedSlot.generationSource ||
            (hasStaticBankForSession ? "question-bank" : "course-dynamic-fallback"),
        };
      } else {
        const persPool = Array.isArray(session.personalizedPool) ? session.personalizedPool : [];
        const unusedPers =
          session.personalizationMeta?.active && persPool.length > 0
            ? persPool.find((pq) => pq?.questionText && !isQuestionDuplicateOrSimilar(pq, priorAsked, 0.48))
            : null;
        if (unusedPers) {
          session.personalizedPool = persPool.filter((pq) => pq.id !== unusedPers.id);
          nextQuestion = {
            ...unusedPers,
            questionNumber: nextIdx + 1,
            difficulty: resolvedDifficultyForTurn,
          };
        } else {
          nextQuestion = buildDynamicQuestion({
            courseId: session.courseId,
            courseObj: courseObjForSession,
            companyId: session.companyId || null,
            moduleId: session.moduleId,
            subtopicId: session.subtopicId || null,
            experienceLevel: session.experienceLevel || session.level,
            interviewRound: session.interviewRound || null,
            role: session.role || null,
            index: nextIdx,
            difficulty: resolvedDifficultyForTurn,
            excludeQuestions: priorAsked,
          });
        }
      }

      const now = Date.now();
      const qLimitSec = Number(session.questionTimeLimitSec || QUESTION_TIME_LIMIT_SECONDS);
      nextQuestion.status = ANSWER_STATUS.PRESENTED;
      nextQuestion.timeLimitSec = qLimitSec;
      nextQuestion.presentedAt = now;
      nextQuestion.questionExpiresAt = now + qLimitSec * 1000;
      session.questionStartedAt = now;
      session.questionExpiresAt = nextQuestion.questionExpiresAt;

      session.questions[nextIdx] = nextQuestion;
      session.askedQuestions = [
        ...(session.askedQuestions || []),
        {
          id: nextQuestion.id,
          fingerprint: nextQuestion.fingerprint,
          questionText: nextQuestion.questionText,
          moduleId: nextQuestion.moduleId,
          generationSource: nextQuestion.generationSource,
          askedAt: Date.now(),
        },
      ];
      session.askedFingerprints = [
        ...new Set([...(session.askedFingerprints || []), nextQuestion.fingerprint].filter(Boolean)),
      ];

      const historyKey = `interview:history:${session.courseId}${session.companyId ? `:${session.companyId}` : ""}:${session.candidateId || "anonymous"}`;
      const prevHist = (await getInterviewHistoryRecord(historyKey, env)) || { recentFingerprints: [], recentModules: [] };
      await saveInterviewHistoryRecord(
        historyKey,
        {
          recentFingerprints: [...new Set([nextQuestion.fingerprint, ...(prevHist.recentFingerprints || [])].filter(Boolean))].slice(0, 60),
          recentModules: [...new Set([nextQuestion.moduleId, ...(prevHist.recentModules || [])].filter((m) => m && m !== "all"))].slice(0, 14),
          updatedAt: Date.now(),
        },
        env,
        60 * 60 * 24 * 30
      );

      session.conversationHistory.push({
        turn: nextIdx + 1,
        role: "interviewer",
        text: nextQuestion.questionText,
        questionId: nextQuestion.id,
        generationSource: nextQuestion.generationSource,
        timestamp: Date.now(),
      });
    }
  }

  // Guard against concurrent /extend winning before a long-running Q3 evaluation finishes writing to KV
  const latestSnapshot = await getInterviewSessionRecord(sessionId, env);
  if (latestSnapshot?.extended && !session.extended) {
    session.extended = true;
    session.maxQuestions = latestSnapshot.maxQuestions || session.maxQuestions;
    session.durationSeconds = latestSnapshot.durationSeconds || session.durationSeconds;
    session.timerDurationSeconds = latestSnapshot.timerDurationSeconds || session.timerDurationSeconds;
    session.expiresAt = latestSnapshot.expiresAt || session.expiresAt;
    session.keepGoingQuestions = latestSnapshot.keepGoingQuestions ?? session.keepGoingQuestions;
    session.sprintMilestoneReached = false;
    if (latestSnapshot.questions?.length > (session.questions?.length || 0)) {
      session.questions = [
        ...(session.questions || []),
        ...latestSnapshot.questions.slice(session.questions?.length || 0),
      ];
    }
    if (session.status === "COMPLETED" && (session.currentQuestionIndex || 0) < session.maxQuestions) {
      session.status = "ACTIVE";
      session.completedAt = null;
      session.report = null;
      session.reportId = null;
    }
  }

  await saveInterviewSessionRecord(session, env);

  return {
    session,
    nextQuestion,
    evaluation,
    report: generatedReport,
    guestAuthRequired,
    sprintMilestoneReached: Boolean(session.sprintMilestoneReached && session.status === "ACTIVE"),
  };
}

/**
 * 5. End interview session (3-minute timer expired or candidate clicked End)
 */
export async function endSession({ sessionId, reason = "USER_ENDED", clientAnswers = [], env, fetchFn = null }) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;

  // Idempotency guard: if already completed and no additional answers supplied, return existing report
  if (session.status === "COMPLETED" && session.report && (!Array.isArray(clientAnswers) || clientAnswers.length === 0)) {
    return {
      session,
      report: session.report,
      idempotentHit: true,
    };
  }

  session.status = "COMPLETED";
  session.completedAt = session.completedAt || Date.now();
  session.endReason = session.endReason || reason;

  session.answers = session.answers || [];
  const existingIds = new Set(session.answers.map((a) => a.questionId).filter(Boolean));
  const existingNumbers = new Set(
    session.answers
      .filter((a) => !a.parentQuestionId)
      .map((a) => a.questionNumber)
      .filter((n) => typeof n === "number")
  );
  const existingFollowUpKeys = new Set(
    session.answers
      .filter((a) => a.parentQuestionId)
      .map((a) => `${a.parentQuestionId}::${a.followUpQuestionText || a.questionId || ""}`)
  );

  // Recover pendingDraft if cooldown/interruption occurred before answer evaluation finished
  if (session.pendingDraft && session.pendingDraft.transcript && !existingIds.has(session.pendingDraft.questionId)) {
    const qLookup = session.pendingDraft.parentQuestionId || session.pendingDraft.questionId;
    const qObj = (session.questions || []).find((q) => q.id === qLookup) || {};
    if (
      session.pendingDraft.parentQuestionId ||
      !(typeof qObj.questionNumber === "number" && existingNumbers.has(qObj.questionNumber))
    ) {
      session.answers.push({
        questionId: session.pendingDraft.questionId,
        ...(session.pendingDraft.parentQuestionId
          ? {
              parentQuestionId: session.pendingDraft.parentQuestionId,
              followUpQuestionText: session.pendingDraft.followUpQuestionText,
            }
          : {}),
        questionNumber: qObj.questionNumber,
        questionText:
          session.pendingDraft.followUpQuestionText ||
          qObj.questionText ||
          qObj.question ||
          "Interview Question",
        context: qObj.context || "",
        transcript: session.pendingDraft.transcript,
        inputMode: session.pendingDraft.inputMode || "voice",
        answerStatus: session.pendingDraft.answerStatus || null,
        technicalFailureReason: session.pendingDraft.technicalFailureReason || null,
        submittedAt: session.pendingDraft.savedAt || Date.now(),
      });
      existingIds.add(session.pendingDraft.questionId);
      if (!session.pendingDraft.parentQuestionId && typeof qObj.questionNumber === "number") {
        existingNumbers.add(qObj.questionNumber);
      }
    }
    delete session.pendingDraft;
  }

  // Track genuinely new client answers so finalizeAndGenerateReport knows if report needs update
  const newlyMergedClientAnswers = [];
  const endMinResponseMs = Number(session.questionMinResponseSec || QUESTION_MIN_RESPONSE_SECONDS) * 1000;
  const endNow = Date.now();

  if (Array.isArray(clientAnswers) && clientAnswers.length > 0) {
    for (const ca of clientAnswers) {
      const caId = ca.questionId || ca.id;
      const caTranscriptRaw = String(ca.candidateTranscript || ca.transcript || "").trim();
      const isNonEmptyBypassAttempt =
        caTranscriptRaw.length > 0 &&
        !/^(no answer provided\.?|timed out\b)/i.test(caTranscriptRaw) &&
        caTranscriptRaw.split(/\s+/).filter(Boolean).length >= 3;
      if (isNonEmptyBypassAttempt) {
        const targetQMeta = (session.questions || []).find(
          (q) =>
            (caId && q.id === caId) ||
            (ca.parentQuestionId && q.id === ca.parentQuestionId) ||
            (typeof ca.questionNumber === "number" && q.questionNumber === ca.questionNumber)
        );
        const qPresentedAt = Number(
          targetQMeta?.presentedAt || (session.status === "ACTIVE" ? session.questionStartedAt : 0) || 0
        );
        if (!qPresentedAt || endNow - qPresentedAt < endMinResponseMs) {
          continue;
        }
      }
      if (ca.parentQuestionId) {
        const fuKey = `${ca.parentQuestionId}::${ca.followUpQuestionText || caId || ""}`;
        if (!(caId && existingIds.has(caId)) && !existingFollowUpKeys.has(fuKey)) {
          session.answers.push(ca);
          if (caId) existingIds.add(caId);
          existingFollowUpKeys.add(fuKey);
          newlyMergedClientAnswers.push(ca);
        }
        continue;
      }

      const hasId = caId && existingIds.has(caId);
      const hasNum = typeof ca.questionNumber === "number" && existingNumbers.has(ca.questionNumber);
      if (!hasId && !hasNum) {
        session.answers.push(ca);
        if (caId) existingIds.add(caId);
        if (typeof ca.questionNumber === "number") existingNumbers.add(ca.questionNumber);
        newlyMergedClientAnswers.push(ca);
      }
    }
  }

  session.answers.sort((a, b) => (a.questionNumber || 999) - (b.questionNumber || 999));

  // Cap root & slotted follow-up questions to the active limit (never discard Q4..Q8 answers if levelTotalQuestions > maxQuestions)
  const effectiveMaxCap = Math.min(
    MAX_LEVEL_QUESTIONS,
    Math.max(
      Number(session.maxQuestions || 0),
      session.levelTotalQuestions && session.answers.some((a) => (a.questionNumber || 0) > (session.maxQuestions || 0))
        ? Number(session.levelTotalQuestions)
        : Number(session.maxQuestions || 0)
    )
  );
  if (effectiveMaxCap > 0) {
    if (effectiveMaxCap > (session.maxQuestions || 0)) {
      session.maxQuestions = effectiveMaxCap;
      session.extended = true;
      session.sprintMilestoneReached = false;
    }
    const slotted = session.answers.filter((a) => !a.parentQuestionId || a.isSlottedFollowUp);
    if (slotted.length > effectiveMaxCap) {
      const allowedIds = new Set(slotted.slice(0, effectiveMaxCap).map((r) => r.questionId));
      session.answers = session.answers.filter(
        (a) =>
          allowedIds.has(a.questionId) ||
          (!a.isSlottedFollowUp && a.parentQuestionId && allowedIds.has(a.parentQuestionId))
      );
    }
  }

  // Persist final evaluated report to KV via finalizeAndGenerateReport (14d default, 30d max TTL);
  // keep lightweight lifecycle metadata on session without duplicating full report JSON.
  const { report, idempotentHit, persisted, persistenceError } = await finalizeAndGenerateReport({
    session,
    clientAnswers: [],
    forceUpdate: newlyMergedClientAnswers.length > 0,
    env,
    fetchFn,
  });

  if (report) {
    session.reportId = report.report_id || `rpt_${session.id}`;
    session.reportPersisted = Boolean(persisted);
    session.reportStatus = report.report_status || "ready";
    if (persistenceError) {
      session.reportPersistenceError = persistenceError;
    } else {
      delete session.reportPersistenceError;
    }
    session.reportRetryMeta = {
      retry_count: report.retry_count || 0,
      status_detail: report.status_detail || null,
      overall_score: report.overall_score ?? null,
    };
  }

  await saveInterviewSessionRecord(session, env);

  return {
    session,
    report,
    persisted: Boolean(persisted),
    ...(persistenceError ? { persistenceError } : {}),
    ...(idempotentHit ? { idempotentHit: true } : {}),
  };
}

/**
 * Extends session maxQuestions (e.g., from 3 to 5/7 when user clicks "Keep going")
 */
export async function extendSessionQuestions({ sessionId, extraQuestions = 2, fetchFn = null, env = null }) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;

  const currentMax = Number(session.maxQuestions || 3);
  const blueprint = getExperienceBlueprint(session.experienceLevel || session.level);
  const targetForSprint = session.sprintMode && session.levelTotalQuestions ? session.levelTotalQuestions : null;
  const nextMax = Math.min(
    MAX_LEVEL_QUESTIONS,
    targetForSprint ? Math.max(currentMax, targetForSprint) : currentMax + Math.max(1, Number(extraQuestions) || 2)
  );
  session.questions = Array.isArray(session.questions) ? session.questions : [];
  session.askedQuestions = Array.isArray(session.askedQuestions)
    ? session.askedQuestions
    : session.questions.map((q) => q.questionText);
  const addedQuestions = [];
  const courseObj =
    session.courseMeta ||
    findExactCourseById(session.courseId, session.companyId) ||
    buildDynamicCourseDescriptor({ courseId: session.courseId, courseTitle: session.courseTitle });
  const hasStaticBank = hasStaticQuestionBank(session.courseId, session.companyId);

  while (session.questions.length < nextMax) {
    const nextIdx = session.questions.length;
    const prior = [...session.questions, ...(session.askedQuestions || [])];
    const slotDifficulty =
      session.difficulty && session.difficulty !== "adaptive"
        ? session.difficulty
        : blueprint.slotDifficultySequence[nextIdx] || "medium";
    let generated = null;

    if (session.personalizationMeta?.active && Array.isArray(session.personalizedPool) && session.personalizedPool.length > 0) {
      const persPick = session.personalizedPool.find(
        (pq) => pq?.questionText && !isQuestionDuplicateOrSimilar(pq, prior, 0.48)
      );
      if (persPick) {
        session.personalizedPool = session.personalizedPool.filter((pq) => pq.id !== persPick.id);
        generated = {
          ...persPick,
          questionNumber: nextIdx + 1,
          difficulty: slotDifficulty,
          timeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
        };
      }
    }

    if (!generated && hasStaticBank) {
      const bankPick = selectDiverseQuestions({
        courseId: session.courseId,
        courseObj,
        companyId: session.companyId || null,
        moduleId: session.moduleId,
        subtopicId: session.subtopicId || null,
        count: 1,
        experienceLevel: session.experienceLevel || session.level,
        difficulty: slotDifficulty,
        interviewRound: session.interviewRound || null,
        role: session.role || null,
        excludeQuestions: prior,
      })?.[0];
      if (bankPick) generated = bankPick;
    }

    if (session.engine === "multi_provider" && !generated && !hasStaticBank && (resolveGeminiCredentialConfigs(env).length > 0 || typeof fetchFn === "function")) {
      const targetMod = (courseObj.modules || []).find((m) => m.id !== "all" && (!session.moduleId || session.moduleId === "all" || m.id === session.moduleId)) || null;
      const gemGen = await generateInterviewQuestionsWithGemini({
        course: courseObj,
        moduleObj: targetMod,
        role: session.role,
        experienceLevel: session.experienceLevel || session.level,
        difficulty: slotDifficulty,
        interviewRound: session.interviewRound || "technical",
        count: 1,
        previousQuestions: prior,
        fetchFn,
        env,
      });
      if (gemGen.ok && gemGen.questions?.[0]) {
        generated = {
          id: `EXT-${session.courseId}-${nextIdx + 1}-${crypto.randomUUID().slice(0, 6)}`,
          courseId: session.courseId,
          companyId: session.companyId || null,
          moduleId: targetMod?.id || session.moduleId || "all",
          moduleTitle: targetMod?.title || courseObj.title,
          ...gemGen.questions[0],
          difficulty: slotDifficulty,
          timeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
        };
      }
    }

    if (session.engine !== "multi_provider" && !generated && !hasStaticBank && (hasRealGroqCredentials(env) || typeof fetchFn === "function")) {
      const targetMod = (courseObj.modules || []).find((m) => m.id !== "all" && (!session.moduleId || session.moduleId === "all" || m.id === session.moduleId)) || null;
      const aiGen = await generateQuestionWithGroq({
        course: courseObj,
        moduleObj: targetMod,
        role: session.role,
        experienceLevel: session.experienceLevel || session.level,
        difficulty: slotDifficulty,
        interviewRound: session.interviewRound || "technical",
        questionIndex: nextIdx,
        isFollowUp: false,
        previousQuestions: prior,
        fetchFn,
        env,
        maxRetries: 1,
      });
      if (aiGen.ok && aiGen.question) {
        generated = {
          id: `EXT-${session.courseId}-${nextIdx + 1}-${crypto.randomUUID().slice(0, 6)}`,
          courseId: session.courseId,
          companyId: session.companyId || null,
          moduleId: targetMod?.id || session.moduleId || "all",
          moduleTitle: targetMod?.title || courseObj.title,
          ...aiGen.question,
          difficulty: slotDifficulty,
          timeLimitSec: QUESTION_TIME_LIMIT_SECONDS,
        };
      }
    }

    if (!generated) {
      generated = buildDynamicQuestion({
        courseId: session.courseId,
        courseObj: session.courseMeta || null,
        companyId: session.companyId || null,
        moduleId: session.moduleId,
        subtopicId: session.subtopicId || null,
        experienceLevel: session.experienceLevel || session.level,
        difficulty: slotDifficulty,
        interviewRound: session.interviewRound || null,
        role: session.role || null,
        index: nextIdx,
        excludeQuestions: prior,
      });
    }

    session.questions.push(generated);
    session.askedQuestions.push(generated.questionText);
    addedQuestions.push(generated);
  }
  const addedSlots = Math.max(0, nextMax - currentMax);
  const now = Date.now();
  const qLimitSec = Number(session.questionTimeLimitSec || QUESTION_TIME_LIMIT_SECONDS);
  const targetTotalDurSec = nextMax * qLimitSec;
  session.maxQuestions = nextMax;
  if (session.adaptiveBlueprint && typeof session.adaptiveBlueprint === "object") {
    session.adaptiveBlueprint.questionBudget = nextMax;
    session.adaptiveBlueprint.updatedAt = Date.now();
  }
  session.keepGoingQuestions = 0;
  session.extended = true;
  session.sprintMilestoneReached = false;
  session.durationSeconds = Math.max(
    Number(session.durationSeconds || 0) + addedSlots * qLimitSec,
    targetTotalDurSec
  );
  session.timerDurationSeconds = session.durationSeconds;
  if (session.expiresAt) {
    session.expiresAt += addedSlots * qLimitSec * 1000;
  }
  session.status = "ACTIVE";
  const nextIdx = session.currentQuestionIndex || 0;
  const nextQuestion = session.questions?.[nextIdx] || null;
  if (nextQuestion) {
    nextQuestion.status = ANSWER_STATUS.PRESENTED;
    nextQuestion.presentedAt = now;
    nextQuestion.timeLimitSec = qLimitSec;
    nextQuestion.questionExpiresAt = now + qLimitSec * 1000;
    session.questionStartedAt = now;
    session.questionExpiresAt = nextQuestion.questionExpiresAt;
  }
  const unlockedQuestions = session.questions.slice(currentMax, nextMax);
  const resolvedAddedQuestions = addedQuestions.length >= unlockedQuestions.length ? addedQuestions : unlockedQuestions;
  await saveInterviewSessionRecord(session, env);
  return { session, nextQuestion, addedQuestions: resolvedAddedQuestions, unlockedQuestions };
}

/**
 * Links an in-progress or post-Q1 guest interview session to a newly signed-in student account
 * and unlocks Question 2+ seamlessly.
 */
export async function mergeGuestInterviewSession({
  sessionId,
  guestId,
  guestTokenHash = null,
  userId,
  user,
  clientAnswers = [],
  targetMaxQuestions = 7,
  env,
}) {
  if (!sessionId || !userId) return null;
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;

  const alreadyOwnedBySameUser =
    session.ownerType === "authenticated" &&
    session.ownerAuthUserId &&
    String(session.ownerAuthUserId) === String(userId);

  if (session.ownerAuthUserId && String(session.ownerAuthUserId) !== String(userId)) {
    return { forbidden: true };
  }

  if (!alreadyOwnedBySameUser) {
    // Require cryptographically valid, non-expired guest token proof bound to this session
    if (!session.ownerGuestTokenHash || !guestTokenHash) {
      return { forbidden: true };
    }
    if (session.guestTokenExpiresAt && Date.now() > Number(session.guestTokenExpiresAt)) {
      return { forbidden: true, expired: true };
    }
    if (!timingSafeEqual(guestTokenHash, session.ownerGuestTokenHash)) {
      return { forbidden: true };
    }
    if (
      session.guestSessionId &&
      guestId &&
      String(session.guestSessionId) !== String(guestId)
    ) {
      return { forbidden: true };
    }
  }

  session.candidateId = userId;
  session.ownerType = "authenticated";
  session.ownerAuthUserId = userId;
  session.ownerGuestTokenHash = null;
  session.guestTokenExpiresAt = null;
  session.guestTokenUsedAt = Date.now();
  session.candidateName = user?.name || session.candidateName || "Candidate";
  session.candidateEmail = user?.email || session.candidateEmail || "";
  session.isGuest = false;
  session.guestQuestionLimit = null;
  session.guestStageCompleted = false;
  session.maxQuestions = Math.max(
    Number(session.maxQuestions || 3),
    Math.min(MAX_LEVEL_QUESTIONS, Number(targetMaxQuestions) || session.sprintQuestions || 3)
  );
  const qLimitSec = Number(session.questionTimeLimitSec || QUESTION_TIME_LIMIT_SECONDS);
  const now = Date.now();
  session.answers = session.answers || [];
  // Never trust client-supplied scores or unverified arbitrary answers on merge; only allow Q1 transcript backfill if server answers are empty
  if (Array.isArray(clientAnswers) && clientAnswers.length > 0 && session.answers.length === 0) {
    const firstQ = session.questions?.[0];
    const ca = clientAnswers[0];
    const transcriptStr = typeof ca?.transcript === "string"
      ? ca.transcript
      : typeof ca?.candidateTranscript === "string"
      ? ca.candidateTranscript
      : "";
    if (firstQ && transcriptStr.trim().length > 0 && (!ca?.questionId || String(ca.questionId) === String(firstQ.id))) {
      const serverEval = await evaluateAnswer({
        question: firstQ,
        transcript: transcriptStr.trim().slice(0, 8000),
        inputMode: ca?.inputMode === "typed" ? "typed" : "voice",
        interviewContext: {
          sessionId: session.id,
          courseId: session.courseId,
          role: session.role,
          difficulty: firstQ.difficulty,
        },
        engine: session.engine || "groq_legacy",
        env,
      });
      session.answers.push({
        questionId: firstQ.id,
        questionText: firstQ.questionText,
        questionType: firstQ.questionType || "conceptual",
        candidateTranscript: transcriptStr.trim().slice(0, 8000),
        inputMode: ca?.inputMode === "typed" ? "typed" : "voice",
        submittedAt: now,
        evaluation: serverEval,
        rating_0_4: serverEval.rating_0_4,
        score_100: serverEval.score_100,
        rating_label: serverEval.rating_label,
        answer_status: serverEval.answer_status || "evaluated",
        feedback: serverEval.evaluation_reasoning || "",
        evaluatedBy: serverEval.evaluatedBy || "server-merge-eval",
      });
      session.currentQuestionIndex = Math.max(1, session.currentQuestionIndex || 0);
    }
  }

  const nextIdx = session.currentQuestionIndex || 0;
  const nextQuestion = nextIdx < session.maxQuestions ? session.questions?.[nextIdx] || null : null;
  session.status = nextQuestion ? "ACTIVE" : session.status;
  if (nextQuestion) {
    nextQuestion.status = ANSWER_STATUS.PRESENTED;
    nextQuestion.timeLimitSec = qLimitSec;
    nextQuestion.presentedAt = now;
    nextQuestion.questionExpiresAt = now + qLimitSec * 1000;
    session.questionStartedAt = now;
    session.questionExpiresAt = nextQuestion.questionExpiresAt;
  }

  if (nextQuestion && Array.isArray(session.conversationHistory)) {
    const alreadyInHistory = session.conversationHistory.some((h) => h.questionId === nextQuestion.id);
    if (!alreadyInHistory) {
      session.conversationHistory.push({
        turn: nextIdx + 1,
        role: "interviewer",
        text: nextQuestion.questionText,
        questionId: nextQuestion.id,
        timestamp: Date.now(),
      });
    }
  }

  await saveInterviewSessionRecord(session, env);
  return { session, nextQuestion };
}

/**
 * 6. Record candidate integrity consent on an interview session (DO-atomic + best-effort KV mirror)
 */
export async function recordIntegrityConsent({ sessionId, granted = false, mode = null, version = INTEGRITY_CONSENT_VERSION, env }) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;

  const consent = {
    granted: Boolean(granted),
    timestamp: granted ? Date.now() : null,
    version: typeof version === "string" && version.trim() ? version.trim().slice(0, 16) : INTEGRITY_CONSENT_VERSION,
    mode: mode === "text" || mode === "voice" ? mode : session.integrityConsent?.mode || null,
  };
  session.integrityConsent = consent;

  const coordinator = getCoordinatorClient(env);
  await coordinator.recordIntegrityConsentAtomic({ sessionId, consent }).catch(() => {});
  await saveInterviewSessionRecord(session, env).catch(() => {});
  return session;
}

/**
 * 6b. Validate & claim the active browser-tab/device instance for a session (duplicate-session prevention)
 * - Uses InterviewCoordinatorDO (single-threaded Durable Object) for strictly atomic locking across
 *   all Cloudflare Worker isolates and simultaneous requests from multiple devices.
 * - Same clientInstanceId always succeeds (handles page refresh & reconnect cleanly).
 * - Stale lease (> staleMs) can be reclaimed (handles crashed tabs / closed laptops).
 * - Missing clientInstanceId is allowed for backward compatibility with legacy callers/tests.
 */
export async function validateAndClaimClientInstance({
  sessionId,
  clientInstanceId = null,
  mode = null,
  staleMs = CLIENT_INSTANCE_STALE_MS,
  recordConflictEvent = true,
  env,
}) {
  const normalizedId = normalizeClientInstanceId(clientInstanceId);
  if (!normalizedId) {
    return { allowed: true, conflict: false, skipped: true };
  }

  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) {
    return { allowed: false, conflict: false, status: 404, message: "Interview session not found" };
  }

  const coordinator = getCoordinatorClient(env);
  const doClaim = await coordinator.claimClientInstance({
    sessionId,
    clientInstanceId: normalizedId,
    mode,
    staleMs,
  });

  if (!doClaim || doClaim.allowed !== true) {
    // Active conflict detected on a different tab or device within the active lease window
    if (recordConflictEvent) {
      await recordIntegrityEvent({
        sessionId,
        violationType: "SESSION_CONFLICT",
        questionIndex: session.currentQuestionIndex || 0,
        metadata: {
          reason: "duplicate_active_instance",
          mode: mode || session.activeClientMode || undefined,
        },
        source: "server",
        dedupeWindowMs: 10000,
        env,
      }).catch(() => {});
    }

    return {
      allowed: false,
      conflict: true,
      status: 409,
      code: "SESSION_CONFLICT",
      message:
        doClaim?.message ||
        "This interview session is currently active in another browser tab or device. Please close the other window to continue here.",
    };
  }

  // Mirror lease metadata into KV best-effort (never fail if KV hits 1-write/sec limit; DO is authoritative!)
  const now = Number(doClaim.lastSeenAt) || Date.now();
  const shouldSaveKv =
    session.activeClientInstanceId !== normalizedId ||
    now - (Number(session.activeClientLastSeenAt) || 0) > 15000 ||
    (mode && session.activeClientMode !== mode);
  if (shouldSaveKv) {
    session.activeClientInstanceId = normalizedId;
    session.activeClientLastSeenAt = now;
    if (mode === "text" || mode === "voice") {
      session.activeClientMode = mode;
    }
    await saveInterviewSessionRecord(session, env).catch(() => {});
  }

  return { allowed: true, conflict: false, reclaimed: Boolean(doClaim.reclaimed), atomic: Boolean(coordinator.isDistributed), session };
}

/**
 * 6c. Releases the active client instance lease cleanly (e.g., on pagehide/tab close or session end)
 */
export async function releaseClientInstance({ sessionId, clientInstanceId = null, skipKvMirror = false, env }) {
  const normalizedId = normalizeClientInstanceId(clientInstanceId);
  const force = !normalizedId;

  const coordinator = getCoordinatorClient(env);
  const doRel = await coordinator.releaseClientInstance({
    sessionId,
    clientInstanceId: normalizedId,
    force,
  });

  if (skipKvMirror) {
    return doRel;
  }

  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return null;
  if (doRel?.conflict) {
    return session;
  }
  if (!force && session.activeClientInstanceId && session.activeClientInstanceId !== normalizedId) {
    // Do not let a conflicting tab release the legitimate active tab's lease
    return session;
  }

  session.activeClientInstanceId = null;
  session.activeClientLastSeenAt = null;
  await saveInterviewSessionRecord(session, env).catch(() => {});
  return session;
}

/**
 * 6d. Record a structured integrity event with server timestamp, sanitization, and deduplication
 * Uses InterviewCoordinatorDO as the strongly consistent, burst-safe store (immune to KV's 1-write/sec-per-key limit)
 * with best-effort KV mirroring on the session record.
 */
export async function recordIntegrityEvent({
  sessionId,
  violationType = "unknown",
  questionIndex = null,
  metadata = null,
  clientEventId = null,
  incidentId = null,
  confidence = null,
  durationMs = null,
  detectionSource = null,
  source = "client",
  dedupeWindowMs = null,
  env,
}) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return { session: null, event: null, deduplicated: false };

  const coordinator = getCoordinatorClient(env);
  const doState = await coordinator.getIntegrityStateAtomic(sessionId).catch(() => null);
  const effectivePolicy = normalizeProctoringPolicy(doState?.proctoringPolicy || session.proctoringPolicy);

  let type = normalizeIntegrityEventType(violationType);
  const now = Date.now();
  const safeMeta = sanitizeIntegrityMetadata(metadata) || null;
  const safeClientEventId = normalizeClientEventId(clientEventId);
  const safeIncidentId = normalizeIncidentId(incidentId || safeMeta?.incidentId);
  const safeConfidence = normalizeConfidence(confidence ?? safeMeta?.confidence);
  const safeDurationMs = normalizeDurationMs(durationMs ?? safeMeta?.durationMs);
  const safeSource = source === "server" ? "server" : "client";
  const resolvedDetectionSource = normalizeDetectionSource(
    detectionSource || safeMeta?.detectionSource,
    type,
    safeSource
  );

  // Server-side validation of screen sharing surface against configured policy
  if (
    type === "SCREEN_SHARE_STARTED" &&
    safeMeta?.surface &&
    Array.isArray(effectivePolicy.screenSharing.allowedSurfaces) &&
    !effectivePolicy.screenSharing.allowedSurfaces.includes(safeMeta.surface)
  ) {
    type = "SCREEN_SHARE_INCOMPATIBLE_SURFACE";
  }

  // Never trust client-submitted riskScore, severity, or reviewStatus — always compute server-side
  const severity = classifyEventSeverity({
    eventType: type,
    confidence: safeConfidence,
    durationMs: safeDurationMs,
    policy: effectivePolicy,
  });
  const relevantPolicy = resolveRelevantPolicyLabel(type, effectivePolicy);
  const effectiveDedupeMs =
    dedupeWindowMs !== null &&
    dedupeWindowMs !== undefined &&
    Number.isFinite(Number(dedupeWindowMs)) &&
    Number(dedupeWindowMs) >= 0
      ? Number(dedupeWindowMs)
      : resolveEventCooldownMs(type, effectivePolicy, DEFAULT_DEDUPE_WINDOW_MS);

  const event = {
    id: `evt_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
    sessionId,
    candidateId: session.candidateId || session.ownerAuthUserId || session.guestSessionId || null,
    type,
    category: categorizeIntegrityEvent(type),
    source: safeSource,
    detectionSource: resolvedDetectionSource,
    timestamp: now,
    isoTimestamp: new Date(now).toISOString(),
    durationMs: safeDurationMs,
    confidence: safeConfidence,
    severity,
    relevantPolicy,
    reviewStatus: "unreviewed",
    questionIndex: Number.isFinite(Number(questionIndex)) ? Number(questionIndex) : (session.currentQuestionIndex || 0),
    ...(safeIncidentId ? { incidentId: safeIncidentId } : {}),
    ...(safeClientEventId ? { clientEventId: safeClientEventId } : {}),
    ...(safeMeta ? { metadata: safeMeta } : {}),
  };

  const atomicRes = await coordinator.recordIntegrityEventAtomic({
    sessionId,
    event,
    clientEventId: safeClientEventId,
    incidentId: safeIncidentId,
    dedupeWindowMs: effectiveDedupeMs,
    maxEvents: MAX_STORED_INTEGRITY_EVENTS,
  });

  if (atomicRes?.ok) {
    session.violations = atomicRes.violations || [];
    session.integrityCounters = atomicRes.counters || {};
    session.violationsCount = Number(atomicRes.violationsCount) || 0;
    if (atomicRes.consent) session.integrityConsent = atomicRes.consent;
    if (atomicRes.proctoringPolicy) session.proctoringPolicy = atomicRes.proctoringPolicy;
    if (!atomicRes.deduplicated) {
      // Best-effort KV mirror (never throw on KV per-key 1/sec rate limit — DO holds canonical log!)
      await saveInterviewSessionRecord(session, env).catch(() => {});
    }
    return { session, event: atomicRes.event, deduplicated: Boolean(atomicRes.deduplicated) };
  }

  // Fallback path if DO unexpectedly unavailable
  session.violations = Array.isArray(session.violations) ? session.violations : [];
  session.integrityCounters =
    session.integrityCounters && typeof session.integrityCounters === "object"
      ? session.integrityCounters
      : {};

  const isDuplicate = session.violations.some((existing) => {
    if (safeClientEventId && existing?.clientEventId === safeClientEventId) return true;
    if (safeIncidentId && existing?.incidentId === safeIncidentId && existing?.type === type) return true;
    if (
      !safeIncidentId &&
      effectiveDedupeMs > 0 &&
      existing?.type === type &&
      now - (Number(existing?.timestamp) || 0) < effectiveDedupeMs
    ) {
      return true;
    }
    return false;
  });

  if (isDuplicate) {
    return { session, event: null, deduplicated: true };
  }

  session.violations.push(event);
  if (session.violations.length > MAX_STORED_INTEGRITY_EVENTS) {
    session.violations = session.violations.slice(-MAX_STORED_INTEGRITY_EVENTS);
  }
  session.integrityCounters[type] = (Number(session.integrityCounters[type]) || 0) + 1;
  session.violationsCount = (Number(session.violationsCount) || 0) + 1;
  await saveInterviewSessionRecord(session, env).catch(() => {});
  return { session, event, deduplicated: false };
}

/**
 * 6f. Update employer proctoring policy on an existing session (DO-atomic + KV mirror)
 */
export async function setSessionProctoringPolicy({ sessionId, rawPolicy, env }) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) return { status: 404, error: "Not Found", message: "Interview session not found." };

  const validation = normalizeProctoringPolicy(rawPolicy, {
    basePolicy: session.proctoringPolicy || cloneDefaultProctoringPolicy(),
    strict: true,
  });
  if (!validation.valid) {
    return {
      status: 400,
      error: "Bad Request",
      message: "Invalid proctoring policy configuration.",
      details: validation.errors,
    };
  }

  session.proctoringPolicy = validation.policy;
  const coordinator = getCoordinatorClient(env);
  await coordinator.setProctoringPolicyAtomic({ sessionId, policy: validation.policy }).catch(() => {});
  await saveInterviewSessionRecord(session, env).catch(() => {});
  return { status: 200, policy: validation.policy, session };
}

/**
 * 6g. Authorized reviewer update of an evidence timeline event's review status & note
 */
export async function updateSessionEventReview({
  sessionId,
  eventId,
  reviewStatus,
  reviewNote = null,
  reviewedBy = "admin",
  env,
}) {
  if (!ALLOWED_REVIEW_STATUSES.includes(reviewStatus)) {
    return {
      status: 400,
      error: "Bad Request",
      message: `reviewStatus must be one of: ${ALLOWED_REVIEW_STATUSES.join(", ")}.`,
    };
  }
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) {
    return { status: 404, error: "Not Found", message: "Interview session not found." };
  }

  const coordinator = getCoordinatorClient(env);
  const doRes = await coordinator.updateIntegrityEventReviewAtomic({
    sessionId,
    eventId,
    reviewStatus,
    reviewNote,
    reviewedBy,
  }).catch(() => null);

  let updatedEvent = doRes?.event || null;
  let violations = doRes?.violations || session.violations || [];
  let counters = doRes?.counters || session.integrityCounters || {};
  let consent = doRes?.consent || session.integrityConsent || null;
  let policy = doRes?.proctoringPolicy || session.proctoringPolicy || null;

  if (!doRes?.ok) {
    // Fallback to KV session record if DO does not hold this session's events
    const target = violations.find((e) => e?.id === eventId);
    if (!target) {
      return { status: 404, error: "Not Found", message: "Evidence event not found." };
    }
    target.reviewStatus = reviewStatus;
    target.reviewNote = typeof reviewNote === "string" ? reviewNote.trim().slice(0, 300) : null;
    target.reviewedAt = new Date().toISOString();
    target.reviewedBy = typeof reviewedBy === "string" ? reviewedBy.slice(0, 64) : "admin";
    updatedEvent = target;
  }

  session.violations = violations;
  await saveInterviewSessionRecord(session, env).catch(() => {});
  const summary = buildIntegritySummary(violations, consent, counters, policy);
  return {
    status: 200,
    event: formatEvidenceTimelineEvent(updatedEvent, 0, policy),
    integrity_summary: summary,
  };
}

/**
 * 6h. Purge proctoring evidence for a session (retention compliance; never alters interview scores/report)
 */
export async function purgeSessionProctoringEvidence({ sessionId, env }) {
  const session = await getInterviewSessionRecord(sessionId, env);
  if (!session) {
    return { status: 404, error: "Not Found", message: "Interview session not found." };
  }
  const coordinator = getCoordinatorClient(env);
  await coordinator.purgeIntegrityEvidenceAtomic({ sessionId }).catch(() => {});
  session.violations = [];
  session.integrityCounters = {};
  session.violationsCount = 0;
  session.evidencePurgedAt = new Date().toISOString();
  await saveInterviewSessionRecord(session, env).catch(() => {});
  return {
    status: 200,
    purged: true,
    purgedAt: session.evidencePurgedAt,
    sessionId,
  };
}

/**
 * 6e. Backward-compatible wrapper for recording a proctoring violation event
 */
export async function recordViolation({
  sessionId,
  violationType = "unknown",
  questionIndex = null,
  metadata = null,
  clientEventId = null,
  source = "client",
  env,
}) {
  const { session } = await recordIntegrityEvent({
    sessionId,
    violationType,
    questionIndex,
    metadata,
    clientEventId,
    source,
    env,
  });
  return session;
}

export { buildIntegritySummary };

/**
 * Dynamic questions allocation backward compatibility export
 */
export async function allocateQuestions({
  count = 7,
  courseId = "ai-engineering",
  companyId = null,
  moduleId = "all",
  subtopicId = null,
  experienceLevel = null,
  difficulty = null,
  interviewRound = null,
  role = null,
}) {
  return selectDiverseQuestions({
    courseId,
    companyId,
    moduleId,
    subtopicId,
    count,
    experienceLevel,
    difficulty,
    interviewRound,
    role,
  });
}
