import React, { useState, useEffect, useRef } from "react";
import { getCoursesCatalog, getSynchronousCachedCatalog } from "../services/courseContentService";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import generatedManifest from "../data/generatedManifest.js";
import {
  getLastOpenedModule,
  getLocalProgress,
  getSynchronousInitialProgress,
  PROGRESS_UPDATED_EVENT,
} from "../services/progressService";
import { getPendingGuestInterview } from "../services/interviewGuestService";
import { getHeroCtaVariant } from "../services/ctaVariantService";
import { buildInterviewUrl } from "../utils/interviewParams";
import TrackedLink from "../Componets/TrackedLink";
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Sparkles,
  Cloud,
  Terminal,
  Network,
  CheckCircle2,
  Compass,
  Cpu,
  Globe,
  Shield,
  Brain,
  Blocks,
  Database,
  Server,
  BarChart3,
  LineChart,
  User,
  LogOut,
  Mic,
  Play,
} from "lucide-react";
import {
  clearCoursePageScroll,
  readCoursePageScroll,
  saveCoursePageScroll,
} from "../utils/navigation";
import { getLucideIcon } from "../utils/iconMap";
import Logo from "../Componets/Logo";

function InstagramIcon({ size = 16, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const learningTracks = [
  {
    id: "ai-engineering",
    title: "AI Engineering & Generative AI",
    tagline: "Foundations, LLMs, Neural Networks & Production Systems",
    description:
      "Master Artificial Intelligence, machine learning principles, deep learning, LLMs, RAG architectures, autonomous agents, and production AI engineering from mathematical and programming foundations to scalable enterprise systems.",
    icon: Brain,
    route: "/learning/ai",
    tag: "Artificial Intelligence",
    modulesCount: "24 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "AI Foundations & Python for AI",
      "NumPy, Pandas & Data Pipelines",
      "Machine Learning & Neural Networks",
      "Transformers, LLMs & Prompt Engineering",
      "RAG Architecture & Autonomous Agents",
    ],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Masterclass",
    tagline: "University-Informed Security Engineering & Ethical Hacking",
    description:
      "Master information security, adversarial threat modeling, secure system design, ethical vulnerability assessment, OWASP Top 10, NIST CSF 2.0, MITRE ATT&CK, and practical defense based on MIT, Stanford, CMU, and UC Berkeley curricula.",
    icon: Shield,
    route: "/learning/cybersecurity",
    tag: "Security & Defense",
    modulesCount: "24 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Adversarial Mindset & CIA Triad",
      "STRIDE & Architectural Threat Modeling",
      "OWASP Top 10:2025 & Web Security",
      "Ethical Hacking Lifecycle & Scoping Rules",
      "Safe Hands-On Lab Security Observations",
    ],
  },
  {
    id: "system-design",
    title: "System Design Masterclass",
    tagline: "Architecture, Scalability & Resilience at Production Scale",
    description:
      "Master large-scale distributed systems, architectural thinking, capacity planning, monoliths vs microservices, high availability, fault tolerance, and trade-off analysis from foundational principles to production-grade engineering.",
    icon: Network,
    route: "/learning/system-design",
    tag: "Architecture & Scale",
    modulesCount: "24 In-Depth Modules",
    color: "from-zinc-900 via-stone-800 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Distributed Consensus & Raft",
      "Multi-Region Replication & DR",
      "Kafka Streaming & Sagas",
      "AI Serving & Vector Retrieval",
      "Final Engineering Capstone",
    ],
  },
  {
    id: "devops",
    title: "DevOps & SRE Track",
    tagline: "Infrastructure, Cloud Automation & Production Reliability",
    description:
      "Learn production-grade DevOps and Site Reliability Engineering through Linux, Git, Docker, Kubernetes, Terraform, CI/CD, GitOps, cloud-native infrastructure, observability, incident response, SLOs, and real-world production deployment projects.",
    icon: Terminal,
    route: "/learning/devops/linux",
    tag: "Infrastructure & Automation",
    modulesCount: "12 Hands-on Modules",
    color: "from-stone-900 via-zinc-800 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Linux Admin & System Internals",
      "Docker Containers & Kubernetes",
      "Terraform Infrastructure as Code",
      "CI/CD Pipelines & GitOps",
      "SLOs, Error Budgets & SRE",
    ],
  },
  {
    id: "cloud",
    title: "Cloud Computing & Systems",
    tagline: "Enterprise Architecture across AWS, Azure & Google Cloud",
    description:
      "Master cloud architecture and infrastructure across AWS, Microsoft Azure, and Google Cloud. Explore networking, compute, storage, databases, security, cloud economics, multi-cloud systems, and distributed architectures through practical scenarios.",
    icon: Cloud,
    route: "/learning/cloud",
    tag: "Systems & Multi-Cloud",
    modulesCount: "13 Architecture Modules",
    color: "from-orange-600 via-amber-600 to-orange-500",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "VPC Networking & Routing",
      "Compute & Serverless Functions",
      "Cloud Storage & Managed DBs",
      "Multi-Cloud Architecture",
      "Cloud Economics & FinOps",
    ],
  },
  {
    id: "operating-systems",
    title: "Operating Systems Master Course",
    tagline: "Kernel Internals, Hardware Mediation & University-Level Computing",
    description:
      "Master operating systems internals, kernel architectures, hardware privilege levels, process scheduling, virtual memory, concurrency, file systems, and low-level Linux systems programming based on MIT, Stanford, and CMU curricula.",
    icon: Cpu,
    route: "/learning/os",
    tag: "Core Systems",
    modulesCount: "24 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Hardware Abstraction & Kernel Rings",
      "Process Lifecycle & CPU Scheduling",
      "Virtual Memory & TLB Translation",
      "Kernel Architectures: Linux vs Windows vs seL4",
      "Interactive Linux Terminal Inspection Labs",
    ],
  },
  {
    id: "computer-networks",
    title: "Computer Networks & Internet",
    tagline: "University-Level Architecture, Protocols & Systems Engineering",
    description:
      "Master computer networks and Internet engineering from physical transmission and Ethernet switching to IPv4/IPv6, BGP routing, TCP/UDP sockets, DNS, HTTP/3, Wireshark packet analysis, and network security based on MIT, Stanford, UC Berkeley, CMU, and Princeton curricula.",
    icon: Globe,
    route: "/learning/networks",
    tag: "Networking & Protocols",
    modulesCount: "24 Comprehensive Modules",
    color: "from-stone-900 via-zinc-800 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Packet Switching & End-to-End Delays",
      "OSI & TCP/IP Header Encapsulation",
      "Network Topologies & Leaf-Spine Architecture",
      "Interactive Wireshark Packet Inspection",
      "Real-World CLI Diagnostics & Network Security",
    ],
  },
  {
    id: "blockchain",
    title: "Blockchain Technology & Decentralized Systems",
    tagline: "Cryptography, Distributed Ledgers, Consensus & Smart Contracts",
    description:
      "Master blockchain engineering, distributed ledgers, cryptographic primitives, SHA-256 linking, peer-to-peer network consensus, smart contracts, and decentralized application architecture based on Stanford, MIT, and UC Berkeley curricula.",
    icon: Blocks,
    route: "/courses/blockchain",
    tag: "Decentralized Systems",
    modulesCount: "24 Comprehensive Modules",
    color: "from-zinc-900 via-stone-900 to-amber-700",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
    highlights: [
      "Cryptographic Hashing & SHA-256",
      "Block Linking & Tamper Evident Ledgers",
      "Bitcoin, Ethereum, Hyperledger & Solana",
      "Consensus Mechanisms & P2P Networks",
      "Python Blockchain from Scratch",
    ],
  },
  {
    id: "data-engineering",
    title: "Data Engineering Master Course",
    tagline: "Pipelines, Distributed Systems, Lakehouses & Modern Data Systems",
    description:
      "Master data engineering principles, pipeline architecture, OLTP vs OLAP, batch and stream processing, ETL/ELT workflows, data warehouses, data lakes, modern lakehouses (Apache Iceberg, Delta Lake), data quality, and end-to-end data systems.",
    icon: Database,
    route: "/courses/data-engineering",
    tag: "Data Systems & Infrastructure",
    modulesCount: "23 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Data Pipeline Architecture & Lifecycle",
      "OLTP vs OLAP Systems & Modeling",
      "Batch vs Stream Processing (Kafka & Spark)",
      "ETL vs ELT & Lakehouse Architecture",
      "Data Quality, Reliability & SLAs",
    ],
  },
  {
    id: "machine-learning",
    title: "Machine Learning Master Course",
    tagline: "From Foundations & Scikit-Learn to Production ML & Capstone",
    description:
      "Master machine learning from environment configuration, data preparation, NumPy, Pandas, EDA, regression, classification, ensembles (XGBoost, LightGBM), SVM, clustering, PCA, time series, Bayesian ML, Optuna, SHAP, and real-world capstone interview defense.",
    icon: Sparkles,
    route: "/courses/machine-learning",
    tag: "Machine Learning & Data Science",
    modulesCount: "24 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "NumPy, Pandas & Exploratory Data Analysis",
      "Regression, Classification & Tree Ensembles",
      "XGBoost, LightGBM, SVM & Clustering",
      "Time Series, Optuna & SHAP Explainability",
      "Production Capstone & Interview Mastery",
    ],
  },
  {
    id: "backend-engineering",
    title: "Backend Engineering Master Course",
    tagline: "APIs, Request Lifecycle, Architecture Patterns & Production Systems",
    description:
      "Master backend engineering from server-side foundations, client-server communication, HTTP request lifecycles, and application runtimes to monolithic vs distributed architectures, clean architecture patterns, and end-to-end backend system design.",
    icon: Server,
    route: "/courses/backend-engineering",
    tag: "Backend & Architecture",
    modulesCount: "11 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Backend Engineering & Client-Server Architecture",
      "Complete 12-Step HTTP Request Lifecycle & Latency",
      "Application Servers, Runtimes & Deployment Models",
      "Monolithic vs Distributed & Event-Driven Systems",
      "Layered, MVC, Clean & Repository Architecture Patterns",
    ],
  },
  {
    id: "frontend-engineering",
    title: "Frontend Engineering Master Course",
    tagline: "Web Architecture, Browsers, HTML5, CSS, JavaScript & Modern UI Systems",
    description:
      "Master frontend engineering from web architecture, HTTP/HTTPS, DNS, and browser rendering pipelines (DOM, CSSOM, Render Tree, Layout, Paint) to developer tools, Git workflows, and modern web application development.",
    icon: Globe,
    route: "/courses/frontend-engineering",
    tag: "Web & Frontend Engineering",
    modulesCount: "14 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Web Architecture & Client-Server Communication",
      "HTTP, HTTPS, TLS & Complete Request-Response Lifecycle",
      "DNS Resolution, Hosting Models & CDNs",
      "Browser Internals: DOM, CSSOM, Render Tree, Reflow & Repaint",
      "DevTools Debugging, Git Workflows & Website Inspection Lab",
    ],
  },
  {
    id: "data-analytics",
    title: "Data Analytics & Business Intelligence",
    tagline: "Foundations, Business Metrics, Analytics Lifecycle & Decision-Making",
    description:
      "Master Data Analytics and Business Intelligence from foundational concepts, the four types of analytics, and the 8-stage Business Analytics Lifecycle to KPIs, real-world industry case studies, and practical business performance investigations.",
    icon: BarChart3,
    route: "/learning/data-analytics",
    tag: "Data Analytics & BI",
    modulesCount: "28 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Data Analytics vs BI vs Data Science vs Data Engineering",
      "Descriptive, Diagnostic, Predictive & Prescriptive Analytics",
      "8-Stage Business Analytics Lifecycle & Professional Roles",
      "KPIs, Business Metrics, ROAS & Conversion Rate Analysis",
      "Practical Lab: E-Commerce Performance Investigation",
    ],
  },
  {
    id: "data-science",
    title: "Data Science & Statistical Computing",
    tagline: "Statistical Thinking, Data Analysis, Research Design & Scientific Reasoning",
    description:
      "Master Statistical Thinking and Data Analysis from formulating research questions, populations, and measurement scales to observational vs experimental studies, bias detection, and evaluating statistical claims.",
    icon: LineChart,
    route: "/learning/data-science",
    tag: "Data Science & Statistics",
    modulesCount: "16 Comprehensive Modules",
    color: "from-stone-900 via-orange-950 to-orange-600",
    badgeColor: "text-orange-700 bg-orange-50 border-orange-200",
    highlights: [
      "Statistical Reasoning & PPDAC Investigation Framework",
      "Populations, Samples, Sampling Frames & Observational Units",
      "Variable Classification & Nominal, Ordinal, Interval, Ratio Scales",
      "Descriptive, Comparative, Associational, Causal & Predictive Questions",
      "Observational vs Experimental Studies, Bias & Confounding Labs",
    ],
  },
];

export default function Learning() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { isAuthenticated, user, logout } = useAuth();
  const isRestoringScrollRef = useRef(false);
  const [courses, setCourses] = useState(() => {
    const cached = getSynchronousCachedCatalog();
    if (cached && cached.length > 0) {
      const catalogMap = new Map(cached.map((c) => [c.id, c]));
      const merged = learningTracks.map((local) =>
        catalogMap.has(local.id) ? { ...local, ...catalogMap.get(local.id) } : local
      );
      for (const remote of cached) {
        if (!learningTracks.some((l) => l.id === remote.id)) {
          merged.push(remote);
        }
      }
      return merged;
    }
    return learningTracks;
  });

  useEffect(() => {
    let isMounted = true;
    getCoursesCatalog().then((catalog) => {
      if (isMounted && catalog && catalog.length > 0) {
        const catalogMap = new Map(catalog.map((c) => [c.id, c]));
        // Seamlessly merge remote catalog with fallback tracks so no course is omitted
        const merged = learningTracks.map((local) =>
          catalogMap.has(local.id) ? { ...local, ...catalogMap.get(local.id) } : local
        );
        for (const remote of catalog) {
          if (!learningTracks.some((l) => l.id === remote.id)) {
            merged.push(remote);
          }
        }
        setCourses(merged);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const heroVariant = getHeroCtaVariant();
  const [resumeBanner, setResumeBanner] = useState(null);
  const [lastOpened, setLastOpened] = useState(() => getLastOpenedModule());
  const [courseProgressMap, setCourseProgressMap] = useState(() => getLocalProgress());

  useEffect(() => {
    const syncResume = () => {
      try {
        setLastOpened(getLastOpenedModule());
        setCourseProgressMap(getLocalProgress());
        const pendingGuest = getPendingGuestInterview();
        if (pendingGuest?.sessionId) {
          setResumeBanner({
            title: "Resume Mock Interview (Question 2 Ready)",
            subtitle: "Your Question 1 answer is saved — sign in or continue where you left off.",
            to: "/interview?resumeGuest=1",
            ctaLabel: "Continue Interview",
          });
          return;
        }
        const localData = getSynchronousInitialProgress();
        const recent = localData?.summary?.recentlyStudied;
        if (recent) {
          setResumeBanner({
            title: `Continue: ${recent.currentModuleName || recent.title}`,
            subtitle: `${recent.title} • ${recent.completedModules}/${recent.totalModules} modules completed`,
            to: recent.currentModuleRoute || recent.route,
            ctaLabel: "Continue Module",
            moduleId: recent.currentModuleId || null,
          });
          return;
        }
        setResumeBanner(null);
      } catch {
        setResumeBanner(null);
      }
    };
    syncResume();
    window.addEventListener(PROGRESS_UPDATED_EVENT, syncResume);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, syncResume);
  }, []);

  // Restore saved course-page scroll on Back/Forward (POP) or explicit return, and track user scroll
  useEffect(() => {
    const shouldRestore = navigationType === "POP" || location.state?.restoreCourseScroll === true;
    const savedY = readCoursePageScroll();
    let rafId = null;
    let fallbackTimer = null;

    if (shouldRestore && savedY > 0) {
      isRestoringScrollRef.current = true;
      let attempts = 0;
      const attemptRestore = () => {
        attempts += 1;
        window.scrollTo({ top: savedY, left: 0, behavior: "instant" });
        const maxScrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (
          (Math.abs(window.scrollY - savedY) <= 4 && maxScrollable >= savedY) ||
          attempts >= 16
        ) {
          isRestoringScrollRef.current = false;
          return;
        }
        rafId = requestAnimationFrame(attemptRestore);
      };
      rafId = requestAnimationFrame(attemptRestore);
      fallbackTimer = setTimeout(() => {
        window.scrollTo({ top: savedY, left: 0, behavior: "instant" });
        isRestoringScrollRef.current = false;
      }, 250);
    } else if (!shouldRestore) {
      clearCoursePageScroll();
    }

    const handleScroll = () => {
      if (isRestoringScrollRef.current) return;
      saveCoursePageScroll(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (fallbackTimer !== null) clearTimeout(fallbackTimer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [navigationType, location.state?.restoreCourseScroll]);

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-[#18181b] px-3.5 py-4 sm:px-6 sm:py-8 md:px-12 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] antialiased selection:bg-[#f97316] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-orange-500/[0.04] rounded-full blur-[130px]" />
        <div className="absolute top-1/2 right-10 w-96 h-96 bg-amber-500/[0.04] rounded-full blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl w-full">
        {/* Top Header / Back Button - Unified design language */}
        <div className="mb-4 sm:mb-8 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl border border-[#e7e3da] bg-white/80 px-4 py-2 text-xs font-semibold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-xs cursor-pointer shrink-0 touch-manipulation select-none"
            aria-label="Back to Home"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white/90 px-3 py-1.5 sm:py-2 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs cursor-pointer touch-manipulation select-none"
                  title="Go to Dashboard"
                >
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user?.name ? `${user.name} avatar` : "User profile avatar"}
                      loading="lazy"
                      className="w-5 h-5 rounded-full object-cover border border-orange-400"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User size={14} className="text-[#f97316]" />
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
                  className="flex items-center gap-1 rounded-xl border border-[#e7e3da] bg-white/90 px-2.5 py-1.5 sm:py-2 text-xs font-semibold text-stone-600 hover:text-red-600 hover:border-red-200 transition shadow-2xs cursor-pointer touch-manipulation select-none"
                >
                  <LogOut size={14} />
                  <span className="hidden sm:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-xl border border-[#e7e3da] bg-white/90 px-3 py-1.5 sm:py-2 text-xs font-bold text-stone-700 hover:border-orange-300 hover:text-[#f97316] transition shadow-2xs cursor-pointer touch-manipulation select-none"
              >
                <User size={14} className="text-[#f97316]" />
                <span>Sign In</span>
              </Link>
            )}
            <Logo size="sm" suffix="Study" />
          </div>
        </div>

        {/* Hero Section */}
        <div className="mb-5 sm:mb-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50/90 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c] backdrop-blur-sm mb-2.5">
            <BookOpen size={13} className="text-[#f97316]" />
            <span>Curriculum &amp; Skill Tracks</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#18181b]">
            Structured Technical Learning Tracks
          </h1>

          <p className="mt-2 sm:mt-3 max-w-3xl text-xs sm:text-sm md:text-base leading-relaxed text-stone-600">
            Open engineering tracks paired directly with live AI mock interviews. Pick any track to start reading Module 1 free, or jump straight into Question 1 mock practice.
          </p>

          <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <TrackedLink
              ctaId="learning_hero_start_interview"
              ctaTopic="system-design"
              ctaRole="Backend Engineer"
              to="/interview?topic=system-design&role=backend"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-orange-500/20 transition active:scale-95"
            >
              <Mic size={15} />
              <span>{heroVariant.label}</span>
              <ArrowRight size={15} />
            </TrackedLink>
            <a
              href="#tracks-grid"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl sm:rounded-2xl border border-[#e7e3da] bg-white hover:border-orange-300 hover:text-[#ea580c] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-bold text-stone-800 shadow-2xs transition"
            >
              <BookOpen size={15} className="text-[#f97316]" />
              <span>Browse free courses</span>
            </a>
          </div>
          <p className="mt-2 text-[11px] sm:text-xs text-stone-500 font-medium">
            {heroVariant.trustCopy}
          </p>
        </div>

        {resumeBanner && (
          <section
            aria-label="Continue where you left off"
            data-last-opened-module={resumeBanner.moduleId || lastOpened?.moduleId || undefined}
            className="mb-5 sm:mb-7 rounded-2xl border-2 border-[#f97316]/60 bg-orange-50/40 px-4 py-3.5 sm:px-6 sm:py-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
                Continue Where You Left Off
              </span>
              <p className="text-sm font-extrabold text-[#18181b] truncate mt-0.5">
                {resumeBanner.title}
              </p>
              <p className="text-xs text-stone-600 truncate">{resumeBanner.subtitle}</p>
            </div>
            <Link
              to={resumeBanner.to}
              onClick={() => saveCoursePageScroll(window.scrollY)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2 text-xs font-bold text-white shadow-2xs transition shrink-0"
            >
              <span>{resumeBanner.ctaLabel}</span>
              <ArrowRight size={14} />
            </Link>
          </section>
        )}

        {/* Metric Badges Banner */}
        <div className="mb-5 sm:mb-10 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 p-1.5 sm:p-2 rounded-xl sm:rounded-2xl bg-white/70 border border-[#e7e3da] backdrop-blur-md shadow-2xs">
          <div className="p-3 text-center">
            <div className="text-xl sm:text-2xl font-black text-stone-900 font-mono">{courses.length || generatedManifest.counts.trackCount}</div>
            <div className="text-[11px] text-stone-500 font-medium mt-0.5">Comprehensive Tracks</div>
          </div>
          <div className="p-3 text-center border-l border-stone-200/70">
            <div className="text-xl sm:text-2xl font-black text-orange-600 font-mono">{generatedManifest.counts.moduleCount}</div>
            <div className="text-[11px] text-stone-500 font-medium mt-0.5">In-Depth Modules</div>
          </div>
          <div className="p-3 text-center border-l border-stone-200/70">
            <div className="text-xl sm:text-2xl font-black text-stone-900 font-mono">{generatedManifest.counts.conceptCount}</div>
            <div className="text-[11px] text-stone-500 font-medium mt-0.5">Concept Lessons</div>
          </div>
          <div className="p-3 text-center border-l border-stone-200/70">
            <div className="text-xl sm:text-2xl font-black text-emerald-600 font-mono">100%</div>
            <div className="text-[11px] text-stone-500 font-medium mt-0.5">Production-Grade</div>
          </div>
        </div>

        {/* LEARNING TRACKS GRID - Spacious, Balanced 2-Column Layout */}
        <div id="tracks-grid" className="grid grid-cols-1 gap-3.5 sm:gap-6 md:grid-cols-2 items-stretch">
          {courses.map((card) => {
            const Icon = getLucideIcon(card.icon, Brain);
            const cardProgress = courseProgressMap[card.id];
            const isMostRecentCourse = lastOpened?.courseId === card.id;
            const lastModId = isMostRecentCourse
              ? lastOpened.moduleId
              : cardProgress?.currentModuleId || null;
            const lastModName = isMostRecentCourse
              ? lastOpened.moduleName
              : cardProgress?.currentModuleName || null;
            const lastModRoute = isMostRecentCourse
              ? lastOpened.moduleRoute
              : cardProgress?.currentModuleRoute || null;

            return (
              <div
                key={card.id}
                data-course-id={card.id}
                data-last-opened={isMostRecentCourse ? "true" : undefined}
                data-last-opened-module={lastModId || undefined}
                onClickCapture={() => saveCoursePageScroll(window.scrollY)}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-8 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_20px_45px_rgba(249,115,22,0.12)] ${
                  isMostRecentCourse
                    ? "border-2 border-[#f97316] bg-orange-50/30 ring-4 ring-orange-500/15"
                    : "border border-[#e7e3da] bg-white/90"
                }`}
              >
                <Link to={card.route} className="flex flex-col flex-1 text-inherit no-underline touch-manipulation">
                  {/* Card Header with Icon, Tag and Duration */}
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className={`flex h-11 w-11 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-md group-hover:scale-105 transition-transform duration-300`}>
                      <Icon size={22} className="sm:w-6 sm:h-6" />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {isMostRecentCourse && (
                        <span className="rounded-full bg-[#f97316] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-2xs">
                          Last Studied
                        </span>
                      )}
                      <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-[11px] font-bold text-stone-600">
                        {card.modulesCount}
                      </span>
                      <span className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${card.badgeColor}`}>
                        {card.tag}
                      </span>
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#18181b] group-hover:text-[#f97316] transition-colors duration-200">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-orange-700/90 font-sans">
                    {card.tagline}
                  </p>

                  {/* Description */}
                  <p className="mt-3.5 text-xs sm:text-sm leading-relaxed text-stone-600 flex-1">
                    {card.description}
                  </p>

                  {/* Highlights Pills */}
                  <div className="mt-3.5 sm:mt-5 pt-3 sm:pt-4 border-t border-stone-100">
                    <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-stone-400 mb-2">
                      Core Areas Covered:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {card.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 rounded-lg bg-stone-100/80 px-2.5 py-1 text-[11px] font-medium text-stone-700 group-hover:bg-orange-50 group-hover:text-orange-800 transition-colors"
                        >
                          <CheckCircle2 size={11} className="text-orange-500 shrink-0" />
                          <span>{h}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>

                {lastModName && lastModRoute && (
                  <Link
                    to={lastModRoute}
                    data-testid={`last-opened-module-${card.id}`}
                    className={`mt-4 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      isMostRecentCourse
                        ? "border-orange-300 bg-orange-100/90 text-orange-950 hover:bg-orange-200/80"
                        : "border-stone-200 bg-stone-50 text-stone-800 hover:border-orange-300 hover:text-[#ea580c]"
                    }`}
                  >
                    <span className="truncate">Last opened: {lastModName}</span>
                    <ArrowRight size={13} className="shrink-0 text-[#ea580c]" />
                  </Link>
                )}

                {/* Primary Course CTA + Linked Mock Interview */}
                <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-between gap-2.5 pt-3.5 border-t border-[#e7e3da]/80">
                  <Link
                    to={card.route}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2 text-xs font-bold text-white shadow-2xs transition"
                  >
                    <Play size={13} />
                    <span>Start module 1</span>
                  </Link>
                  <TrackedLink
                    ctaId={`learning_track_mock_${card.id}`}
                    ctaTopic={card.id}
                    ctaRole={card.title}
                    to={buildInterviewUrl({ target: "/interview", topic: card.id, role: card.id })}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/70 hover:bg-orange-100/80 px-3.5 py-2 text-xs font-bold text-[#ea580c] transition"
                  >
                    <Mic size={13} />
                    <span>Try Mock Q1</span>
                  </TrackedLink>
                </div>
              </div>
            );
          })}
        </div>

        {/* Official Instagram Community Banner */}
        <div className="mt-16 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-sm">
              <InstagramIcon size={24} />
            </div>
            <div>
              <div className="text-sm font-bold text-stone-900">
                Join the PrepSpaces Community on Instagram
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Daily technical breakdowns, interview patterns, architecture blueprints, and engineering roadmaps.
              </p>
            </div>
          </div>
          <a
            href="https://www.instagram.com/prepspaces/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow PrepSpaces on Instagram @prepspaces"
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-5 py-2.5 text-xs font-semibold shadow-xs transition-colors shrink-0"
          >
            <span>Follow @prepspaces</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}