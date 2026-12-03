/**
 * Shared SEO, AEO, and GEO content source of truth for PrepSpaces.
 * Consumed by runtime React pages (/ai-interview, /about, /guides, /guides/:slug),
 * SeoManager.jsx, and scripts/prerender.js so visible copy and JSON-LD stay synchronized.
 */

import generatedManifest from "./generatedManifest.js";

export const BASE_URL = "https://prepspaces.com";

export const BRAND_INFO = {
  name: "PrepSpaces",
  url: BASE_URL,
  logo: `${BASE_URL}/logo-mark.png`,
  ogImage: `${BASE_URL}/og-cover.png`,
  email: "support@prepspaces.com",
  instagram: "https://www.instagram.com/prepspaces/",
  tagline: "AI Interview Practice & Technical Systems Learning Platform",
  lastUpdated: "December 3, 2026",
  lastUpdatedIso: "2026-12-03",
  reviewerAttribution: "Reviewed by PrepSpaces Engineering Team",
  // TODO(editorial): Replace generic engineering-team attribution with named founder/reviewer bio, credentials, and LinkedIn profile URL once supplied.
  trackCount: generatedManifest.counts.trackCount,
  totalModuleCount: generatedManifest.counts.moduleCount,
  courseCount: generatedManifest.counts.interviewTrackCount,
  moduleCount: generatedManifest.counts.interviewModuleCount,
  conceptCount: generatedManifest.counts.conceptCount,
  conceptCategoryCount: generatedManifest.counts.conceptCategoryCount,
  guideCount: generatedManifest.counts.guideCount,
  questionsPerSession: 7,
};

export const HOME_PAGE = {
  title: "AI Mock Interview Practice for Engineers | PrepSpaces",
  description:
    "Practice voice AI mock interviews for software, system design and data roles. Get instant feedback, then learn with free courses and concept guides.",
  h1: "Free AI Mock Interview Practice and Engineering Courses",
  whatIsPrepSpaces: `PrepSpaces is a technical career preparation platform for software, data, cloud, and AI engineers. Practice timed voice-based AI mock interviews across ${generatedManifest.counts.interviewTrackCount} tracks with automated 1-10 rubric feedback, then strengthen weak areas using ${generatedManifest.counts.trackCount} structured courses (${generatedManifest.counts.moduleCount} modules), ${generatedManifest.counts.conceptCount} concept guides, and ${generatedManifest.counts.guideCount} interview playbooks.`,
  faqs: [
    {
      question: "What is PrepSpaces?",
      answer: `PrepSpaces is an open technical learning and AI mock interview platform offering ${generatedManifest.counts.trackCount} engineering courses (${generatedManifest.counts.moduleCount} modules), ${generatedManifest.counts.conceptCount} focused concept lessons across ${generatedManifest.counts.conceptCategoryCount} topic hubs, and timed voice AI mock interviews.`,
    },
    {
      question: "Are AI mock interviews and engineering courses free?",
      answer:
        "All public learning modules, technical concept lessons, and interview preparation guides are free to read without login. You can also launch any mock interview right away without logging in to answer Question 1 free in voice or text mode before signing in with a free Google account to save your full report.",
    },
    {
      question: "How does the voice AI mock interview work?",
      answer:
        "Pick your track and experience level in two taps, choose voice mode (with optional camera preview) or text-only mode, and complete a default 3-question sprint (~5 min, with a Keep going option) before reviewing 1-10 rubric scores and ideal answers.",
    },
    {
      question: "Which engineering tracks are included on PrepSpaces?",
      answer: `You can study AI & Generative AI, System Design, Operating Systems, Computer Networks, Cybersecurity, Cloud Computing, DevOps & SRE, Backend Engineering, Frontend Engineering, Data Engineering, Machine Learning, Data Analytics, Data Science, and Blockchain across ${generatedManifest.counts.trackCount} full tracks.`,
    },
  ],
};

export const AUTHORITATIVE_CITATIONS = [
  {
    title: "NIST Cybersecurity Framework (CSF) 2.0 & SP 800 Series",
    publisher: "National Institute of Standards and Technology",
    url: "https://csrc.nist.gov/publications/sp",
    context: "Referenced in Cybersecurity, Cloud Security, IAM, and Zero Trust interview modules.",
  },
  {
    title: "OWASP Top 10 Web Application Security Risks",
    publisher: "OWASP Foundation",
    url: "https://owasp.org/www-project-top-ten/",
    context: "Used as a primary engineering benchmark in Application Security and Threat Modeling tracks.",
  },
  {
    title: "IETF RFC Standards Index (TCP, QUIC, HTTP/3, DNSSEC, TLS 1.3)",
    publisher: "Internet Engineering Task Force (IETF)",
    url: "https://datatracker.ietf.org/",
    context: "Grounded protocol specifications across Computer Networks and Distributed Systems modules.",
  },
  {
    title: "MIT OpenCourseWare — Operating Systems & Distributed Systems",
    publisher: "Massachusetts Institute of Technology",
    url: "https://ocw.mit.edu/",
    context: "Academic foundation for MIT xv6 kernel labs, scheduling, virtual memory, and Raft/Paxos design.",
  },
  {
    title: "The Linux Kernel Documentation",
    publisher: "kernel.org",
    url: "https://www.kernel.org/doc/html/latest/",
    context: "Authoritative reference for syscalls, cgroups v2, epoll, filesystems, and Linux diagnostics.",
  },
  {
    title: "Google Search Central — Creating Helpful, Reliable, People-First Content",
    publisher: "Google Developers",
    url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
    context: "Editorial clarity, technical accuracy, and structured data alignment standards.",
  },
];

export const AI_INTERVIEW_COURSE_LINKS = [
  { id: "ai-engineering", title: "AI Engineering & Generative AI", modules: 24, route: "/learning/ai", summary: "Transformers, LLMs, RAG, vector search, agents, evaluation, and AI system design." },
  { id: "system-design", title: "System Design Masterclass", modules: 24, route: "/learning/system-design", summary: "Capacity estimation, caching, sharding, Raft/Paxos consensus, Kafka, and scalability." },
  { id: "operating-systems", title: "Operating Systems Masterclass", modules: 24, route: "/learning/os", summary: "CPU scheduling, virtual memory, concurrency, deadlocks, IPC, and Linux internals." },
  { id: "computer-networks", title: "Computer Networks Masterclass", modules: 24, route: "/learning/networks", summary: "OSI/TCP-IP, BGP routing, TCP congestion control, QUIC/HTTP-3, DNS, and TLS 1.3." },
  { id: "cybersecurity", title: "Cybersecurity Masterclass", modules: 24, route: "/learning/cybersecurity", summary: "STRIDE threat modeling, OWASP Top 10, IAM, PKI cryptography, SIEM, and defense." },
  { id: "devops", title: "DevOps & SRE Track", modules: 12, route: "/learning/devops/linux", summary: "Linux administration, Git workflows, Docker, Kubernetes, Terraform, CI/CD, and SLOs." },
  { id: "cloud", title: "Cloud Computing Track", modules: 13, route: "/learning/cloud", summary: "AWS, Azure, GCP networking, compute, S3/EBS storage, IAM, and FinOps architecture." },
  { id: "machine-learning", title: "Machine Learning Master Course", modules: 24, route: "/courses/machine-learning", summary: "Regression, XGBoost/LightGBM, SVM, validation, clustering, Optuna, SHAP, and ML ops." },
  { id: "data-engineering", title: "Data Engineering Master Course", modules: 23, route: "/courses/data-engineering", summary: "SQL internals, ETL/ELT, Spark, Kafka, Airflow, dbt, Iceberg/Delta lakehouses, and CDC." },
  { id: "blockchain", title: "Blockchain & Decentralized Systems", modules: 24, route: "/courses/blockchain", summary: "SHA-256 cryptography, EVM, Solidity, DeFi, Layer 2 rollups, security audits, and Solana." },
];

export const AI_INTERVIEW_PAGE = {
  route: "/ai-interview",
  title: "Free AI Mock Interview Practice Online | PrepSpaces",
  description:
    "Practice voice or text AI mock interviews across 10 tracks. Try Question 1 free without login and get instant 1–10 rubric feedback and model answers.",
  directDefinition:
    `PrepSpaces AI Interview Practice is a live, browser-based technical mock interview simulator covering ${generatedManifest.counts.interviewTrackCount} computer science and software engineering tracks (${generatedManifest.counts.interviewModuleCount} curriculum modules) backed by ${generatedManifest.counts.trackCount} full learning tracks (${generatedManifest.counts.moduleCount} total modules). Candidates choose a track and level in two taps, answer Question 1 free without signing in (in voice mode with optional camera preview, or zero-permission text-only mode), complete a 3-question sprint (~5 min, with a Keep going option), and review per-question 1–10 rubric feedback alongside ideal expected answers.`,
  howItWorksSteps: [
    {
      step: "01",
      title: "Pick Track & Level in 2 Taps",
      detail:
        `Choose any of the ${generatedManifest.counts.interviewTrackCount} engineering interview tracks (full-track or single module) and select Entry, Mid, or Senior difficulty.`,
    },
    {
      step: "02",
      title: "Voice or Text-Only Mode",
      detail:
        "Read a clear microphone privacy notice before speaking, optionally enable camera preview, or click Use text instead to type with zero permissions.",
    },
    {
      step: "03",
      title: "Try Question 1 Free Without Login",
      detail:
        "Answer Question 1 aloud or by text immediately as a guest to unlock an instant Q1 score summary, strengths, and improvement tips.",
    },
    {
      step: "04",
      title: "Sign In Once to Continue Q2–Q3",
      detail:
        "Sign in with Google or email after Question 1 to save your answer seamlessly, finish your 3-question sprint (~5 min), or Keep going for more questions.",
    },
    {
      step: "05",
      title: "Review Your 1–10 Rubric Report",
      detail:
        "Inspect overall score, per-question feedback, covered points, and ideal expected answer comparisons tied directly back to PrepSpaces courses.",
    },
  ],
  audiences: [
    {
      title: "Freshers & CS Students",
      detail:
        "Build verbal confidence explaining Operating Systems, Computer Networks, Machine Learning, and System Design concepts before campus placements or entry-level loops.",
    },
    {
      title: "Software & Backend Engineers",
      detail:
        "Rehearse trade-offs around caching, sharding, Raft consensus, Kafka throughput, and production reliability under structured time constraints.",
    },
    {
      title: "AI, ML & Data Engineers",
      detail:
        "Test applied fluency in Transformer attention, LoRA/QLoRA fine-tuning, RAG retrieval pipelines, Apache Spark tuning, and ML generalization diagnostics.",
    },
    {
      title: "Cloud, DevOps & Security Candidates",
      detail:
        "Practice real-world Kubernetes, Terraform, IAM least-privilege, STRIDE threat modeling, and incident triage explanations out loud.",
    },
  ],
  differentiators: [
    {
      title: `Tied Directly to ${generatedManifest.counts.interviewModuleCount} Interview Modules (${generatedManifest.counts.moduleCount} Course Modules)`,
      detail:
        "Unlike generic question generators, every PrepSpaces interview question maps to structured technical modules you can immediately open and study afterward.",
    },
    {
      title: "Fast 3-Question Sprints + Keep Going",
      detail:
        "Focused 3-question (~5 minute) sessions prevent interview fatigue while applying semantic checks so you can always Keep going up to 5 or 7 questions.",
    },
    {
      title: "Voice OR Zero-Permission Text Mode",
      detail:
        "Questions can play aloud with neural TTS + live speech-to-text, or you can practice silently anywhere in Text-Only Mode with zero microphone or camera setup.",
    },
    {
      title: "Try Question 1 Before Signing In",
      detail:
        "Experience a real interview question and see instant Question 1 scoring before creating a free account with Google to save your full report.",
    },
  ],
  faqs: [
    {
      question: "What is an AI interview?",
      answer:
        "An AI interview is an automated mock or screening interview led by artificial intelligence software that asks structured questions, evaluates spoken or written responses, and grades clarity and technical accuracy against a scoring rubric.",
    },
    {
      question: "How does an AI interview work on PrepSpaces?",
      answer:
        "Choose a track and experience level in two taps, start in voice mode or text-only mode, and answer Question 1 free without signing in to see an instant Q1 feedback summary. Sign in free with Google to save your session and finish the 3-question sprint (with a Keep going option).",
    },
    {
      question: "How can I practice technical interviews online for free?",
      answer:
        "All learning modules, concepts, and guides are open without login, and you can jump straight into prepspaces.com/interview to practice Question 1 free right away (voice or text, no credit card needed).",
    },
    {
      question: "Do I need a webcam or microphone to start?",
      answer:
        "No. Webcam preview is optional and off by default, and if you do not have a microphone or prefer quiet environments you can click 'Use text instead' to run the full mock interview purely by typing.",
    },
    {
      question: "Can AI conduct mock interviews with spoken questions and evaluation?",
      answer:
        "Yes. PrepSpaces delivers spoken interview prompts using text-to-speech playback across desktop and mobile browsers, captures spoken responses via microphone transcription (audio is processed transiently in-session and not stored persistently), and produces structured rubric feedback.",
    },
    {
      question: "How can students and freshers practice job interviews with AI?",
      answer:
        "Students and freshers can start by selecting Entry level on foundational tracks such as Operating Systems, Computer Networks, Machine Learning, or System Design on a single-module scope to build confidence step by step.",
    },
    {
      question: "How should candidates prepare for technical interviews?",
      answer:
        "Effective preparation combines understanding core mechanisms and trade-offs with practicing clear explanations out loud or in writing. Studying a curriculum module first and clicking 'Take a mock interview on this module' highlights blind spots right away.",
    },
    {
      question: "Which topics and courses are supported in PrepSpaces AI Mock Interviews?",
      answer:
        `All ${generatedManifest.counts.interviewTrackCount} flagship engineering interview tracks (${generatedManifest.counts.interviewModuleCount} modules) have dedicated mock interview rooms: AI Engineering & Generative AI, System Design, Operating Systems, Computer Networks, Cybersecurity, DevOps & SRE, Cloud Computing, Machine Learning, Data Engineering, and Blockchain Technology.`,
    },
  ],
  rubricCriteria: [
    {
      criterion: "Relevance",
      scale: "1–10",
      whatIsChecked: "Directly answers the interview prompt and covers expected technical focus areas rather than drifting off-topic.",
    },
    {
      criterion: "Technical Correctness",
      scale: "1–10",
      whatIsChecked: "Accuracy of underlying computer science, systems, data, or security facts and cause-and-effect reasoning.",
    },
    {
      criterion: "Depth",
      scale: "1–10",
      whatIsChecked: "Concrete examples, quantitative constraints, edge cases, and architectural trade-offs instead of surface buzzwords.",
    },
    {
      criterion: "Clarity",
      scale: "1–10",
      whatIsChecked: "Logical progression from high-level definition through execution flow and failure handling.",
    },
    {
      criterion: "Communication",
      scale: "1–10",
      whatIsChecked: "Confidence, engineering vocabulary, pacing, and low filler-word density ('um', 'uh', 'like' in spoken mode).",
    },
  ],
  comparisonTable: {
    caption: "Comparison of PrepSpaces AI Mock Interviews vs Peer Mocks vs Human Coach Sessions",
    headers: ["Dimension", "PrepSpaces AI Mock Interview", "Peer / Friend Mock Interview", "Paid Human Coach / Agency"],
    rows: [
      ["Price & Trial Access", "Free ($0); open courses and Question 1 mock preview without login", "Free via mutual time-swap", "Paid per session; requires scheduling and payment"],
      ["Availability & Session Length", "On-demand 24/7 in browser; default 3-question sprint (~5 min, Keep going up to 7)", "Scheduled around partner timezone (45–60 min)", "Booked days ahead (45–60 min)"],
      ["Mic, Webcam & Text Options", "Spoken voice mode (optional camera off by default) OR zero-permission Text-Only Mode", "Live audio/video call required", "Live audio/video call required"],
      ["Scoring & Written Recap", "Instant 1–10 scores across 5 rubric criteria, covered/missed points, and expected answer", "Subjective verbal notes depending on peer experience", "Detailed human feedback after session ends"],
      ["Connected Study Material", `Directly linked to ${generatedManifest.counts.trackCount} courses (${generatedManifest.counts.moduleCount} modules) & ${generatedManifest.counts.conceptCount} concept pages`, "External problem sheets", "Varies by coach notes"],
    ],
  },
};

export const ABOUT_PAGE = {
  route: "/about",
  title: "About PrepSpaces: AI Interviews & Courses | PrepSpaces",
  description:
    "Learn how PrepSpaces combines free systems engineering courses, concise concept guides, and AI mock interviews with 1–10 rubric scoring.",
  missionSummary:
    "PrepSpaces (prepspaces.com) is an open technical learning workspace and live AI mock interview platform built for computer science students, freshers, and practicing engineers. Candidates read structured engineering tracks free without logging in and immediately verify spoken or written fluency across 10 interview tracks with a 5-criteria 1–10 rubric.",
  whatIsPrepSpacesEntity: {
    heading: "What Is PrepSpaces?",
    summary: `PrepSpaces is a browser-based engineering interview preparation platform combining ${generatedManifest.counts.trackCount} technical courses (${generatedManifest.counts.moduleCount} modules), ${generatedManifest.counts.conceptCount} concept guides across ${generatedManifest.counts.conceptCategoryCount} topic hubs, ${generatedManifest.counts.guideCount} interview playbooks, and voice or text AI mock interviews.`,
    workflowSteps: [
      "Browse any public course module, concept guide, or interview playbook free with no registration required.",
      "Click Start a free mock interview (2 min) or take a module-linked mock round in Voice Mode or zero-permission Text-Only Mode.",
      "Answer Question 1 as a guest before signing in to inspect an instant 1–10 feedback card, then sign in free with Google or email to save reports and finish the 3-question sprint.",
      "Review covered concepts, missed technical points, ideal expected answers, and study the linked course module or concept deep dive.",
    ],
  },
  pillars: [
    {
      title: "Depth-First Technical Curricula",
      detail:
        `PrepSpaces publishes ${BRAND_INFO.trackCount} structured engineering tracks spanning ${BRAND_INFO.totalModuleCount} modules across System Design, Operating Systems, Computer Networks, AI/GenAI, Machine Learning, Data Engineering, Backend, Frontend, Data Analytics, Data Science, Cloud, DevOps & SRE, Cybersecurity, and Blockchain.`,
    },
    {
      title: "Voice & Text AI Mock Interviews",
      detail:
        "Our live interview engine lets learners test what they study right away: answer Question 1 free before signing in, speak aloud or type without a mic or webcam, and complete 3-question sprints (with Keep going option) graded on a 1–10 rubric.",
    },
    {
      title: "People-First & Grounded Standards",
      detail:
        "Every curriculum track aligns with foundational computer science references—including university systems syllabi, IETF RFCs, NIST security frameworks, OWASP guidelines, and official kernel documentation.",
    },
  ],
  platformFacts: [
    { label: "Official Domain", value: "https://prepspaces.com" },
    { label: "Learning Curriculum", value: `${generatedManifest.counts.trackCount} Tracks (${generatedManifest.counts.moduleCount} Modules)` },
    { label: "Unlocked Interview Courses", value: `${generatedManifest.counts.interviewTrackCount} Interview Tracks (${generatedManifest.counts.interviewModuleCount} Modules)` },
    { label: "Interview Session Format", value: "3-Question Sprint (Keep Going up to 7) • Voice or Text • 1–10 Rubric" },
    { label: "Guest Trial Access", value: "Open Public Modules • Question 1 Mock Interview Free Before Sign-In" },
    { label: "Contact & Community", value: "support@prepspaces.com • @prepspaces (Instagram)" },
  ],
};

export const INTERVIEW_GUIDES = [
  {
    slug: "ai-interview-preparation-guide",
    route: "/guides/ai-interview-preparation-guide",
    category: "AI Interview Practice",
    readTime: "7 min read",
    publishedDate: "2026-11-25",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "How to Prepare for an AI Mock Interview (Complete Candidate Guide)",
    metaTitle: "How to Prepare for an AI Mock Interview | PrepSpaces",
    description:
      "Structure spoken answers cleanly for AI mock interviews, improve transcription clarity, and raise your 1–10 rubric score with targeted practice.",
    directAnswer:
      "To prepare effectively for an AI mock interview, treat the session like a live engineering discussion: test your microphone or choose Text-Only Mode, lead every answer with a 1-sentence core definition before explaining mechanisms and trade-offs, speak in clear clauses, and verify gaps against ideal expected answers.",
    keyTakeaways: [
      "Answer structure matters more than speed: State the definition, explain the mechanism, and name one real-world trade-off or failure mode.",
      "Avoid vague filler words when using speech-to-text—concrete nouns (e.g., 'page table', 'raft quorum', 'RAG reranker') improve rubric matching.",
      "Warm up on a single curriculum module before switching to 'All Modules' full-track sessions.",
    ],
    steps: [
      "Pick one focused module or track on prepspaces.com/interview and set Entry, Mid, or Senior level.",
      "Use Voice Mode (with our pre-permission explanation) or pick 'Use text instead' in quiet environments.",
      "Answer Question 1 free before signing in: deliver a 1-sentence definition, step-by-step mechanism, and one trade-off.",
      "Compare covered points vs missed points on your scorecard, then review the linked concept page or module.",
    ],
    sections: [
      {
        heading: "How Do AI Interview Evaluators Grade Responses?",
        paragraphs: [
          "Unlike multiple-choice quizzes, a modern technical AI interview evaluates unstructured spoken reasoning. Automated evaluators check Relevance, Technical Correctness, Depth, Clarity, and Communication across the 1–10 rubric scale.",
          "Shallow keyword-dropping without explanation typically receives mid-range scores, while answers that combine accurate terminology with cause-and-effect reasoning earn higher rubric scores.",
        ],
      },
      {
        heading: "What Repeatable 4-Part Spoken Answer Framework Works Best?",
        paragraphs: [
          "When answering a technical prompt out loud, silent pauses can feel longer than they are. Using a predictable verbal outline keeps your response concise and easy for speech-to-text capture and rubric evaluation:",
          "First, give a crisp 1-sentence direct answer. Second, walk through how the mechanism works step by step. Third, highlight quantitative limits or trade-offs (latency, memory, throughput, consistency). Fourth, give a brief concrete example or failure scenario.",
        ],
      },
      {
        heading: "How Should You Check Audio Readiness or Switch to Text Mode?",
        paragraphs: [
          "Poor microphone gain or speaker echo can clip technical words during speech capture. Always confirm your mic signal in preflight, wear headphones when listening to spoken prompts, or click 'Use text instead' anytime to run a zero-permission typed session.",
        ],
      },
      {
        heading: "How Do You Turn Every Report Score Into Targeted Study?",
        paragraphs: [
          "Your post-interview score is only half the value. Compare your transcript side by side with the Ideal Expected Answer shown in the PrepSpaces report, identify missed concepts, open the matching curriculum module, and run a follow-up interview session to verify retention.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/system-design/cache-aside-vs-write-through",
      "/concepts/ai/rag-architecture-chunking-reranking",
      "/concepts/os/processes-vs-threads",
    ],
    relatedModules: [
      { title: "System Design Fundamentals & Architecture", route: "/learning/system-design/architecture" },
      { title: "AI Engineering Foundations & Python", route: "/learning/ai" },
    ],
    recommendedTrack: { label: "Launch Live AI Mock Interview", to: "/interview", secondaryLabel: "Explore AI Interview Platform", secondaryTo: "/ai-interview" },
    citations: [
      { label: "Google Interview & Technical Preparation Best Practices", url: "https://techdevguide.withgoogle.com/" },
      { label: "PrepSpaces AI Interview Platform Overview", url: "https://prepspaces.com/ai-interview" },
    ],
  },
  {
    slug: "how-ai-mock-interviews-work",
    route: "/guides/how-ai-mock-interviews-work",
    category: "AEO & Technology",
    readTime: "7 min read",
    publishedDate: "2026-11-25",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "How Does the PrepSpaces AI Mock Interview Work & Get Scored?",
    metaTitle: "How AI Mock Interviews Work & Are Scored | PrepSpaces",
    description:
      "See how PrepSpaces AI mock interviews select questions, run TTS voice or text mode, transcribe speech, and score answers on a 5-part rubric.",
    directAnswer:
      `PrepSpaces AI mock interviews select non-repeating questions across ${generatedManifest.counts.interviewTrackCount} engineering tracks (${generatedManifest.counts.interviewModuleCount} interview modules), deliver prompts via neural speech playback and on-screen text, capture voice or typed answers (without storing raw server audio), and grade every response from 1–10 across five rubric criteria.`,
    keyTakeaways: [
      "Three core stages power every round: anti-repeat question allocation, dual voice/text capture, and 5-criteria rubric grading.",
      "Question 1 is open to guests before login so candidates can verify question quality and feedback speed first.",
      "Blank or <3-word skips record 0/10 locally without hallucinating credit, while valid answers receive covered/missed point breakdowns.",
    ],
    steps: [
      "Select any of the 10 interview tracks (full-course or single module M01–M24) and difficulty level.",
      "Choose Voice Mode (browser Web Speech API / neural TTS with optional off-by-default camera) or zero-permission Text-Only Mode.",
      "Answer Question 1 without signing in to preview your immediate rubric summary, then sign in free with Google to complete Q2–Q3 (and optionally Keep going up to 7).",
      "Inspect your final report with overall rating, letter grade (A/B/C/F), covered vs missed points, and ideal expected answer comparisons.",
    ],
    sections: [
      {
        heading: "How Does Question Allocation Avoid Repetition?",
        paragraphs: [
          "When a session initializes, the question engine tracks previously allocated question IDs in session history (`prepspaces_allocated_question_ids`) across selected course modules (`M01–M24`) and adjusts follow-up questions conversationally based on transcribed responses.",
          "Prompts remain visible on screen with expected focus cues while spoken playback runs, protecting comprehension on desktop and mobile browsers alike.",
        ],
      },
      {
        heading: "How Are Voice and Text Inputs Processed Privately?",
        paragraphs: [
          "In Voice Mode, microphone capture waits until the AI prompt finishes speaking plus echo-decay headroom so speaker audio does not pollute the candidate transcript. Audio transcription runs in-session via Web Speech capture without persisting raw audio files on PrepSpaces servers.",
          "Candidates without a working microphone or in quiet spaces can click 'Use text instead' at setup or mid-session without losing progress.",
        ],
      },
      {
        heading: "How Does the Scoring Pipeline Grade Each Answer?",
        paragraphs: [
          "Submitted transcripts with 3 or more words are evaluated primarily via Groq (Llama 3.3 70B Versatile, low temperature 0.2 structured JSON) with key rotation and resilient Cloudflare Workers AI / deterministic local rubric fallbacks across Relevance, Technical Correctness, Depth, Clarity, and Communication (1–10 scale).",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/data-science/ab-testing-statistical-power",
      "/concepts/ai/rag-architecture-chunking-reranking",
      "/concepts/backend/rest-api-design",
    ],
    relatedModules: [
      { title: "AI Engineering Foundations & Python", route: "/learning/ai" },
      { title: "Backend API Design & Validation", route: "/learning/backend-engineering/http-api-design" },
    ],
    recommendedTrack: { label: "Read Full 1–10 Scoring Rubric", to: "/guides/ai-mock-interview-scoring-rubric", secondaryLabel: "Start Free Mock Q1", secondaryTo: "/interview" },
    citations: [
      { label: "W3C Web Speech & Media Capture Standards", url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API" },
      { label: "NIST AI Risk Management Framework Overview", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
    ],
  },
  {
    slug: "ai-mock-interview-scoring-rubric",
    route: "/guides/ai-mock-interview-scoring-rubric",
    category: "Evaluation & Scoring",
    readTime: "6 min read",
    publishedDate: "2026-12-03",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "AI Mock Interview Scoring Rubric: 5 Criteria & Grade Bands",
    metaTitle: "AI Interview Scoring Rubric (1–10 Scale) | PrepSpaces",
    description:
      "Understand how PrepSpaces grades mock interview answers from 1–10 across Relevance, Technical Correctness, Depth, Clarity, and Communication.",
    directAnswer:
      "PrepSpaces scores every mock interview answer from 1 to 10 across five unweighted criteria—Relevance, Technical Correctness, Depth, Clarity, and Communication—while skipping blank or under-3-word inputs cleanly at 0/10. Session averages map to transparent overall ratings and letter grades (A at >=8.5, B at >=7.0, C at >=5.0, F below 5.0).",
    keyTakeaways: [
      "Memorized buzzwords without concrete trade-offs rarely score above 6/10 because Depth is graded explicitly.",
      "Voice Mode transcripts also check verbal pacing and filler words ('um', 'uh', 'like') inside the Communication criterion.",
      "Every question card returns Covered Points, Missed Points, Strengths, Improvements, and an Expected Answer alongside scores.",
    ],
    steps: [
      "Ensure every submitted response clearly addresses the question prompt with more than superficial keywords.",
      "Name mechanisms and concrete trade-offs (e.g., throughput vs tail latency, consistency vs availability) to maximize Technical Correctness and Depth.",
      "Organize points aloud cleanly (definition -> flow -> edge case) to keep Clarity and Communication at 8–10.",
      "Audit Missed Points inside the post-session report and jump directly back to the paired PrepSpaces module.",
    ],
    tables: [
      {
        heading: "PrepSpaces 5-Criteria Interview Evaluation Rubric (1–10 Scale)",
        caption: "Exact criteria implemented in the PrepSpaces evaluation service",
        headers: ["Criterion", "Scale", "What Evaluators Measure"],
        rows: [
          ["Relevance", "1–10", "Directly answers the asked question and covers expected focus points instead of drifting."],
          ["Technical Correctness", "1–10", "Factual accuracy across CS, architecture, database, cloud, security, or data concepts."],
          ["Depth", "1–10", "Concrete examples, failure modes, edge cases, and quantified engineering trade-offs."],
          ["Clarity", "1–10", "Logical progression from high-level summary to implementation detail."],
          ["Communication", "1–10", "Confidence, crisp technical vocabulary, pacing, and low filler-word frequency in voice answers."],
        ],
      },
      {
        heading: "Overall Session Grade Mapping & Edge-Case Rules",
        caption: "Deterministic session scoring boundaries on PrepSpaces",
        headers: ["Score / Condition", "Outcome", "How It Is Handled"],
        rows: [
          ["< 3 words / skipped", "0 / 10 (Skipped Filter)", "Skips LLM call cleanly and records 'No answer provided' with missed expectations listed."],
          ["Honest uncertainty (< 15 words)", "2 / 10 (Clarification Filter)", "Credits honest scope boundaries (Clarity/Communication 5) while flagging knowledge gap to review."],
          ["Overall >= 8.5", "Grade A", "Strong technical accuracy, deep trade-offs, and clear delivery."],
          ["Overall 7.0 – 8.4", "Grade B", "Solid core answer with one or two missed edge cases or optimization points."],
          ["Overall 5.0 – 6.9", "Grade C", "Partial conceptual recall lacking depth, structure, or concrete examples."],
          ["Overall < 5.0", "Grade F", "Major technical inaccuracies or incomplete responses requiring module revision."],
        ],
      },
    ],
    sections: [
      {
        heading: "Why Does Separation Into 5 Criteria Matter for Candidates?",
        paragraphs: [
          "Single-number feedback hides why an answer failed. Separating Technical Correctness from Clarity and Communication lets strong engineers spot rambling delivery quickly—and lets articulate speakers spot missing technical edge cases immediately.",
        ],
      },
      {
        heading: "How Does Resilient Multi-Tier Evaluation Prevent Dropped Reports?",
        paragraphs: [
          "During peak interview traffic, PrepSpaces rotates across configured LLM evaluation keys, falls back seamlessly to Cloudflare Workers AI, and preserves a deterministic local keyword-and-structure rubric evaluator so candidates always receive feedback without losing answers.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/system-design/consistent-hashing",
      "/concepts/backend/rest-api-design",
      "/concepts/data-analytics/kpi-trees-cohort-retention",
    ],
    relatedModules: [
      { title: "System Design Databases & Storage", route: "/learning/system-design/databases" },
      { title: "Operating Systems Concurrency & Sync", route: "/learning/os/concurrency" },
    ],
    recommendedTrack: { label: "Test Yourself on Question 1 Free", to: "/interview", secondaryLabel: "Compare vs Traditional Mocks", secondaryTo: "/guides/prepspaces-vs-traditional-mock-interviews" },
    citations: [
      { label: "PrepSpaces AI Interview Platform Overview", url: "https://prepspaces.com/ai-interview" },
      { label: "PrepSpaces Privacy Commitments", url: "https://prepspaces.com/privacy-policy" },
    ],
  },
  {
    slug: "prepspaces-vs-traditional-mock-interviews",
    route: "/guides/prepspaces-vs-traditional-mock-interviews",
    category: "Platform Comparison",
    readTime: "6 min read",
    publishedDate: "2026-12-03",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "PrepSpaces vs Traditional Mock Interviews: Which Should You Use?",
    metaTitle: "PrepSpaces vs Traditional Mock Interviews | PrepSpaces",
    description:
      "Compare PrepSpaces free AI mock interviews with peer practice and paid human coaches across cost, scheduling, feedback rubric, and study links.",
    directAnswer:
      "PrepSpaces AI mock interviews replace slow scheduling and subjective notes with instant, free 3-question sprints grounded in 216 curriculum interview modules and a 5-criteria 1–10 rubric. Use PrepSpaces daily for rapid repetition and blind-spot checks, then add human peer or mentor mocks before final onsite panels for whiteboard rapport and culture calibration.",
    keyTakeaways: [
      "PrepSpaces removes cold-start friction: Question 1 starts immediately in browser Voice or Text-Only Mode with zero credit card or booking.",
      "Human coaches remain valuable for company-specific cultural nuance, while PrepSpaces excels at unlimited foundational and systems repetition.",
      "Module-linked mock rounds mean every weak score routes straight back to the exact PrepSpaces lesson explaining the gap.",
    ],
    steps: [
      "Weeks 1–3: Study 2 curriculum modules per session and run single-module PrepSpaces AI sprints to verify fluency right away.",
      "Weeks 4–5: Switch to full-track 'All Modules' interviews across System Design, OS, Networks, AI, or Data Engineering.",
      "Final Week: Run 1–2 timed human peer or senior mentor mocks once your PrepSpaces rubric scores consistently average 8+.",
    ],
    tables: [
      {
        heading: "Side-by-Side Comparison: PrepSpaces vs Peer vs Human Coach Mocks",
        caption: "Factual workflow comparison across mock interview formats",
        headers: ["Comparison Dimension", "PrepSpaces AI Mock Interview", "Peer / Study Partner Mock", "Human Coach / Paid Mock"],
        rows: AI_INTERVIEW_PAGE.comparisonTable.rows,
      },
    ],
    sections: [
      {
        heading: "When Is PrepSpaces AI Practice Better Than Traditional Mocks?",
        paragraphs: [
          "Early in interview preparation, wasting a peer's or coach's 60-minute slot on forgotten OS concepts, TCP handshake states, or SQL window syntax yields low leverage. PrepSpaces lets candidates test Question 1 immediately right after finishing any lesson, fix obvious gaps privately without social pressure, and verify voice or typed fluency on demand.",
        ],
      },
      {
        heading: "When Should Candidates Still Do Human Mock Interviews?",
        paragraphs: [
          "Real engineering panels involve spontaneous interruptions, interactive whiteboard sketching, and team culture dynamics. Once PrepSpaces rubric reports show strong accuracy and structured clarity, running a couple of human mock sessions helps polish interpersonal rapport before final onsite rounds.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/os/deadlocks",
      "/concepts/networks/tcp-vs-udp",
      "/concepts/system-design/cap-theorem",
    ],
    relatedModules: [
      { title: "Operating Systems Advanced Sync & Deadlocks", route: "/learning/os/advanced-sync" },
      { title: "Computer Networks TCP & Congestion", route: "/learning/networks/tcp" },
    ],
    recommendedTrack: { label: "Start Free 2-Min Mock Interview", to: "/interview", secondaryLabel: "Inspect 1–10 Scoring Rubric", secondaryTo: "/guides/ai-mock-interview-scoring-rubric" },
    citations: [
      { label: "PrepSpaces AI Interview Practice", url: "https://prepspaces.com/ai-interview" },
      { label: "MIT OpenCourseWare Systems Resources", url: "https://ocw.mit.edu/" },
    ],
  },
  {
    slug: "technical-interview-preparation-roadmap",
    route: "/guides/technical-interview-preparation-roadmap",
    category: "Engineering Roadmap",
    readTime: "8 min read",
    publishedDate: "2026-11-25",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "How to Prepare for Technical Interviews: Structured 6-Week Roadmap",
    metaTitle: "6-Week Technical Interview Prep Roadmap | PrepSpaces",
    description:
      "Follow a 6-week technical interview roadmap across OS, networks, system design, cloud, and AI mock interviews before your engineering loop.",
    directAnswer:
      "To prepare for technical interviews systematically, divide your study into weekly domain blocks—Core CS Internals (OS & Networks), Distributed System Design, Domain Specialization (AI/ML, Cloud, DevOps, Security, or Data), and timed spoken mock interviews—verifying each block aloud rather than passively rereading notes.",
    keyTakeaways: [
      "Passive reading creates an illusion of mastery; explaining mechanisms out loud reveals gaps immediately.",
      "Pair every 2–3 studied modules with a targeted module-level AI mock interview before moving on.",
      "In Weeks 5–6, switch to randomized All-Modules mock sessions to build context-switching stamina.",
    ],
    steps: [
      "Weeks 1–2: Study Operating Systems & Computer Networks modules and practice Entry/Mid single-module interviews.",
      "Weeks 3–4: Master Distributed System Design, storage engines, and replication trade-offs.",
      "Weeks 5–6: Focus on AI Engineering, ML, Cloud, DevOps, Data, or Security tracks with All-Modules mock sprints.",
    ],
    sections: [
      {
        heading: "Weeks 1–2: Operating Systems & Networking Foundations",
        paragraphs: [
          "Senior and entry-level engineering loops alike rely on process lifecycles, CPU scheduling, virtual memory, mutexes/deadlocks, TCP flow control, DNS resolution, and TLS handshakes. Start with Operating Systems and Computer Networks modules to strengthen systems intuition.",
        ],
      },
      {
        heading: "Weeks 3–4: Distributed Systems, Storage & Architecture Trade-Offs",
        paragraphs: [
          "Study capacity estimation, SQL vs NoSQL indexing, Cache-Aside vs Write-Through strategies, consistent hashing, quorum consensus (R+W > N), Raft leader election, and Kafka event pipelines. Practice articulating why a specific trade-off fits latency vs consistency constraints.",
        ],
      },
      {
        heading: "Weeks 5–6: Domain Mastery & Comprehensive Mock Loops",
        paragraphs: [
          "Deepen your target specialization—AI Engineering & RAG, Machine Learning, Data Engineering lakehouses, Cloud/DevOps Kubernetes & IaC, or Cybersecurity—and run All-Modules 3-question sprints (extending via Keep going up to 7) on PrepSpaces every 48 hours, auditing each report's expected answers.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/os/virtual-memory-paging",
      "/concepts/system-design/raft-consensus",
      "/concepts/cloud/vpc-subnets-nat",
    ],
    relatedModules: [
      { title: "Operating Systems Virtual Memory", route: "/learning/os/virtual-memory" },
      { title: "System Design Consensus & Raft", route: "/learning/system-design/consensus" },
    ],
    recommendedTrack: { label: `Browse All ${generatedManifest.counts.trackCount} Masterclasses`, to: "/learning", secondaryLabel: "Practice All-Modules Interview", secondaryTo: "/ai-interview" },
    citations: [
      { label: "MIT OpenCourseWare Systems Engineering", url: "https://ocw.mit.edu/" },
      { label: "IETF RFC Protocol Archive", url: "https://datatracker.ietf.org/" },
    ],
  },
  {
    slug: "hr-and-behavioral-interview-questions",
    route: "/guides/hr-and-behavioral-interview-questions",
    category: "Communication & HR",
    readTime: "7 min read",
    publishedDate: "2026-11-25",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "HR & Behavioral Interview Questions: How to Structure High-Trust Answers",
    metaTitle: "HR & Behavioral Interview STAR Guide | PrepSpaces",
    description:
      "Answer HR and behavioral interview questions with the STAR framework, quantify engineering impact, and avoid common mistakes in tech rounds.",
    directAnswer:
      "Answer HR and behavioral interview questions using the STAR method—briefly frame the Situation and Task (20%), spend most of your time on the specific Actions you personally executed and trade-offs you weighed (60%), and finish with a measurable Result or lesson learned (20%).",
    keyTakeaways: [
      "Replace 'we built' with specific 'I investigated / I implemented / I measured' ownership.",
      "Prepare 4 reusable project stories that cover conflict resolution, debugging under pressure, tight deadlines, and learning from a mistake.",
      "Keep spoken answers within 90–120 seconds so interviewers stay engaged.",
    ],
    steps: [
      "Pick 4 concrete academic or engineering project milestones you owned personally.",
      "Map Situation (15s), Task (15s), Action with specific choices (60s), and Result metrics (20s).",
      "Practice speaking concisely out loud to cut filler words measured by verbal feedback.",
    ],
    sections: [
      {
        heading: "What Core HR Questions Should Every Candidate Prepare?",
        paragraphs: [
          "1. 'Tell me about yourself' — Deliver a 60-second present-past-future summary focused on technical skills, flagship project impact, and why this engineering domain fits your trajectory.",
          "2. 'Tell me about a difficult bug, outage, or project setback' — Focus calmly on root-cause diagnostics, how you isolated variables, what fix shipped, and what guardrails prevented recurrence.",
          "3. 'Describe a disagreement with a teammate or mentor' — Emphasize objective criteria, benchmarks, willingness to listen, and alignment on user outcomes.",
        ],
      },
      {
        heading: "How Does Spoken Mock Practice Cut Rambling?",
        paragraphs: [
          "Even though technical mock interviews test system concepts, practicing concise, structured verbal delivery out loud trains the exact pacing habit needed in HR and hiring-manager conversations. Aim for clear topic sentences and explicit transitions.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/devops/sli-slo-sla-error-budgets",
      "/concepts/backend/clean-architecture-mvc",
    ],
    relatedModules: [
      { title: "DevOps & SRE Engineering Reliability", route: "/learning/devops/sre" },
    ],
    recommendedTrack: { label: "Practice Spoken Delivery Live", to: "/ai-interview", secondaryLabel: "Read Fresher Interview Guide", secondaryTo: "/guides/interview-questions-for-freshers" },
    citations: [
      { label: "U.S. Department of Labor / CareerOneStop Behavioral Interviewing", url: "https://www.careeronestop.org/JobSearch/Interview/interview-tips.aspx" },
    ],
  },
  {
    slug: "interview-questions-for-freshers",
    route: "/guides/interview-questions-for-freshers",
    category: "Students & Freshers",
    readTime: "7 min read",
    publishedDate: "2026-11-25",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "Technical Interview Questions for Freshers & CS Graduates (2026 Guide)",
    metaTitle: "Technical Interview Questions for Freshers | PrepSpaces",
    description:
      "Prepare fresher CS interview answers across Operating Systems, Networks, SQL, Cloud, and AI fundamentals with free practice on PrepSpaces.",
    directAnswer:
      "Technical interviews for freshers focus less on decades of scale experience and more on rock-solid fundamentals: process vs thread scheduling, virtual memory, TCP vs UDP & DNS, database normalization & indexing, basic security hygiene, and clear reasoning about academic or capstone projects.",
    keyTakeaways: [
      "Review core CS courses cleanly before chasing niche buzzwords—freshers most often stumble on OS, networking, and SQL basics.",
      "Practice speaking about your capstone project end-to-end: architecture, bottleneck encountered, and how you tested correctness.",
      "Use module-by-module AI mock interviews to eliminate nervousness before campus or off-campus hiring drives.",
    ],
    steps: [
      "Review Operating Systems (processes, deadlocks, virtual memory) and Computer Networks (DNS, TCP/UDP, HTTPS).",
      "Master relational indexing, joins, and SQL window functions across Backend & Data modules.",
      "Complete 3-question Entry-level mock rounds on PrepSpaces before live campus placements.",
    ],
    sections: [
      {
        heading: "What Fundamental Areas Do Hiring Teams Ask Freshers?",
        paragraphs: [
          "Operating Systems: Difference between processes and threads, context switching, deadlock conditions (mutual exclusion, hold-and-wait, no preemption, circular wait), and how virtual memory pages map via the MMU/TLB.",
          "Computer Networks: What happens when you type a URL in a browser (DNS lookup, TCP 3-way handshake, TLS 1.3 negotiation, HTTP request/response), plus REST vs WebSockets.",
          "Databases & Architecture: Primary vs composite indexes (B+ Trees), ACID properties, horizontal vs vertical scaling, and why caching reduces database read pressure.",
        ],
      },
      {
        heading: "How Can Freshers Build Confidence Without Senior Work Experience?",
        paragraphs: [
          "Freshers do not need production FAANG war stories to perform strongly. Demonstrating clear structured thought, admitting boundaries honestly when unsure, and reasoning from first principles sets entry-level candidates apart.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/os/processes-vs-threads",
      "/concepts/networks/dns-resolution-dnssec",
      "/concepts/data-analytics/sql-window-functions",
    ],
    relatedModules: [
      { title: "Operating Systems Introduction", route: "/learning/os" },
      { title: "Computer Networks Models & Protocols", route: "/learning/networks" },
    ],
    recommendedTrack: { label: "Try Module-Focused AI Interview", to: "/interview", secondaryLabel: "Explore OS Master Course", secondaryTo: "/learning/os" },
    citations: [
      { label: "Operating Systems Kernel Fundamentals (MIT xv6 / OCW)", url: "https://ocw.mit.edu/" },
      { label: "OWASP Top 10 Security Awareness", url: "https://owasp.org/www-project-top-ten/" },
    ],
  },
  {
    slug: "software-engineering-interview-guide",
    route: "/guides/software-engineering-interview-guide",
    category: "Software Engineering",
    readTime: "8 min read",
    publishedDate: "2026-11-25",
    updatedDate: "2026-12-03",
    reviewedBy: BRAND_INFO.reviewerAttribution,
    title: "Software Engineering Interview Preparation: Systems, Architecture & AI Loops",
    metaTitle: "Software Engineering Interview Prep Guide | PrepSpaces",
    description:
      "Prepare for software engineering loops across distributed systems, reliability, security, and AI design with practical mock interview drills.",
    directAnswer:
      "Modern software engineering interviews test how you reason through constraints across the full stack—from low-level memory and database internals to distributed consensus, cloud security, and LLM/RAG trade-offs—and whether you can communicate design decisions cleanly under follow-up questioning.",
    keyTakeaways: [
      "Always anchor system design discussions in concrete numbers: QPS, read/write ratio, payload size, and acceptable p99 latency.",
      "Explain failure scenarios proactively—cache stampedes, split-brain quorums, backpressure, and dead-letter queues.",
      "Bridge AI and traditional systems knowledge (vector indexing, inference batching, circuit breakers) for modern engineering roles.",
    ],
    steps: [
      "Clarify functional and non-functional targets (read/write ratio, SLA, latency p99) before picking stores.",
      "Sketch core write and read paths with caching, replication, and failure recovery.",
      "Drill verbal trade-offs on PrepSpaces across System Design, Backend, and Cloud tracks.",
    ],
    sections: [
      {
        heading: "How Do Strong Engineers Think in Layers Instead of Frameworks?",
        paragraphs: [
          "Strong software engineers connect application code to transport protocols, kernel I/O, storage engines, and observability telemetry. Reviewing PrepSpaces tracks across System Design, Cloud, DevOps/SRE, and Data Engineering builds that cross-layer fluency.",
        ],
      },
      {
        heading: "How Do You Quantify Trade-Offs Under Interview Constraints?",
        paragraphs: [
          "Every architectural choice creates a trade-off: strong consistency vs availability during network partitions, normalization vs analytical denormalization, or fine-tuning vs Retrieval-Augmented Generation (RAG). Practice stating both what you gain and what complexity you accept.",
        ],
      },
    ],
    relatedConcepts: [
      "/concepts/system-design/cache-aside-vs-write-through",
      "/concepts/backend/acid-btree-indexing",
      "/concepts/ai/vector-databases-hnsw",
    ],
    relatedModules: [
      { title: "System Design Caching & Redis", route: "/learning/system-design/caching" },
      { title: "Backend Database Persistence", route: "/learning/backend-engineering/database-persistence" },
    ],
    recommendedTrack: { label: "Start Software Architecture Study", to: "/learning/system-design", secondaryLabel: "Try AI Interview Practice", secondaryTo: "/ai-interview" },
    citations: [
      { label: "NIST SP 800-207 Zero Trust Architecture", url: "https://csrc.nist.gov/publications/detail/sp/800-207/final" },
      { label: "Linux Kernel Networking & Diagnostics", url: "https://www.kernel.org/doc/html/latest/" },
    ],
  },
];

export function getGuideBySlug(slug) {
  return INTERVIEW_GUIDES.find((g) => g.slug === slug) || null;
}
