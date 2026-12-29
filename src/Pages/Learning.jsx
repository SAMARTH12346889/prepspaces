import React, { useState, useEffect, useMemo, useRef } from "react";
import { getCoursesCatalog, getSynchronousCachedCatalog } from "../services/courseContentService";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import {
  getLastOpenedModule,
  getLocalProgress,
  getSynchronousInitialProgress,
  PROGRESS_UPDATED_EVENT,
} from "../services/progressService";
import { getPendingGuestInterview } from "../services/interviewGuestService";
import { buildInterviewUrl } from "../utils/interviewParams";
import TrackedLink from "../Componets/TrackedLink";
import {
  PLATFORM_INTERVIEW_NOTE,
  hasMockInterview,
  getTrackModuleCount,
  normalizeTrackDisplayTitle,
} from "../utils/platformStats";
import {
  ArrowRight,
  Search,
  Brain,
  Shield,
  GitBranch,
  Terminal,
  Cloud,
  Cpu,
  Network,
  Blocks,
  Database,
  Sparkles,
  Server,
  Layout,
  BarChart3,
  LineChart,
  CheckCircle2,
} from "lucide-react";
import {
  clearCoursePageScroll,
  readCoursePageScroll,
  saveCoursePageScroll,
} from "../utils/navigation";

const TRACK_ICON_MAP = {
  "ai-engineering": Brain,
  cybersecurity: Shield,
  "system-design": GitBranch,
  devops: Terminal,
  cloud: Cloud,
  "operating-systems": Cpu,
  "computer-networks": Network,
  blockchain: Blocks,
  "data-engineering": Database,
  "machine-learning": Sparkles,
  "backend-engineering": Server,
  "frontend-engineering": Layout,
  "data-analytics": BarChart3,
  "data-science": LineChart,
};

const TRACK_LEVELS = {
  "ai-engineering": "Intermediate",
  cybersecurity: "Intermediate",
  "system-design": "Advanced",
  devops: "Intermediate",
  cloud: "Intermediate",
  "operating-systems": "Intermediate",
  "computer-networks": "Beginner",
  blockchain: "Advanced",
  "data-engineering": "Intermediate",
  "machine-learning": "Intermediate",
  "backend-engineering": "Beginner",
  "frontend-engineering": "Beginner",
  "data-analytics": "Beginner",
  "data-science": "Intermediate",
};

const LEVEL_FILTERS = ["All", "Beginner", "Intermediate", "Advanced"];

const learningTracks = [
  {
    id: "ai-engineering",
    title: "AI Engineering & Generative AI",
    tagline: "Foundations, LLMs, RAG, and production AI systems.",
    route: "/learning/ai",
    highlights: ["Python for AI", "Machine learning", "Transformers & LLMs", "RAG architecture", "AI agents", "Evaluation"],
  },
  {
    id: "system-design",
    title: "System Design",
    tagline: "Scalability, distributed systems, and architecture trade-offs.",
    route: "/learning/system-design",
    highlights: ["Capacity planning", "Caching & Redis", "Raft consensus", "Kafka streaming", "Multi-region DR", "Case studies"],
  },
  {
    id: "operating-systems",
    title: "Operating Systems",
    tagline: "Kernel internals, scheduling, virtual memory, and filesystems.",
    route: "/learning/os",
    highlights: ["Processes & threads", "CPU scheduling", "Virtual memory", "Concurrency", "Filesystems", "Linux internals"],
  },
  {
    id: "computer-networks",
    title: "Computer Networks",
    tagline: "OSI/TCP-IP, routing, transport protocols, DNS, and TLS.",
    route: "/learning/networks",
    highlights: ["Packet switching", "IPv4 & subnetting", "TCP & QUIC", "DNS & HTTP/3", "Packet analysis", "Security"],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    tagline: "Threat modeling, OWASP Top 10, IAM, and defensive engineering.",
    route: "/learning/cybersecurity",
    highlights: ["STRIDE modeling", "OWASP Top 10", "IAM & OAuth", "Cryptography", "Cloud security", "SOC & SIEM"],
  },
  {
    id: "devops",
    title: "DevOps & SRE",
    tagline: "Linux, Git, containers, Kubernetes, Terraform, and SLOs.",
    route: "/learning/devops",
    highlights: ["Linux admin", "Docker & K8s", "Terraform IaC", "CI/CD & GitOps", "SLOs & SRE", "DevSecOps"],
  },
  {
    id: "cloud",
    title: "Cloud Computing",
    tagline: "Architecture across AWS, Azure, and Google Cloud.",
    route: "/learning/cloud",
    highlights: ["VPC networking", "Compute & serverless", "Storage & DBs", "Multi-cloud", "Security & IAM", "FinOps"],
  },
  {
    id: "blockchain",
    title: "Blockchain & Decentralized Systems",
    tagline: "Cryptography, ledgers, consensus, Solidity, and Layer 2.",
    route: "/courses/blockchain",
    highlights: ["SHA-256 & keys", "Bitcoin & UTXO", "Ethereum EVM", "Solidity", "DeFi protocols", "Layer 2 scaling"],
  },
  {
    id: "data-engineering",
    title: "Data Engineering",
    tagline: "Pipelines, SQL internals, Spark, Kafka, Airflow, and lakehouses.",
    route: "/courses/data-engineering",
    highlights: ["Data modeling", "ETL & ELT", "Apache Spark", "Apache Kafka", "Airflow & dbt", "Lakehouses"],
  },
  {
    id: "machine-learning",
    title: "Machine Learning",
    tagline: "From NumPy and regression to ensembles, Optuna, and SHAP.",
    route: "/courses/machine-learning",
    highlights: ["NumPy & Pandas", "Regression", "Tree ensembles", "SVM & clustering", "Time series", "SHAP explainability"],
  },
  {
    id: "backend-engineering",
    title: "Backend Engineering",
    tagline: "HTTP APIs, persistence, auth, caching, and production services.",
    route: "/courses/backend-engineering",
    highlights: ["HTTP lifecycle", "REST API design", "Spring Boot", "Persistence", "Auth & security", "Observability"],
  },
  {
    id: "frontend-engineering",
    title: "Frontend Engineering",
    tagline: "Web architecture, HTML, CSS, TypeScript, React, and Next.js.",
    route: "/courses/frontend-engineering",
    highlights: ["Browser rendering", "Semantic HTML", "CSS layout", "TypeScript", "React & Next.js", "Core Web Vitals"],
  },
  {
    id: "data-analytics",
    title: "Data Analytics & BI",
    tagline: "Excel, SQL, Python, Power BI, DAX, and KPI frameworks.",
    route: "/learning/data-analytics",
    highlights: ["KPI frameworks", "SQL querying", "Excel & Power Query", "Power BI & DAX", "Tableau", "Storytelling"],
  },
  {
    id: "data-science",
    title: "Data Science & Statistics",
    tagline: "Probability, hypothesis testing, causal inference, and Bayesian ML.",
    route: "/learning/data-science",
    highlights: ["EDA & quality", "Probability", "A/B testing", "Causal inference", "Regression", "Bayesian stats"],
  },
];

function formatModuleCount(card) {
  const manifestCount = getTrackModuleCount(card.id);
  if (manifestCount > 0) return `${manifestCount} modules`;
  if (typeof card.moduleCount === "number" && card.moduleCount > 0) return `${card.moduleCount} modules`;
  if (typeof card.modulesCount === "string") {
    const match = card.modulesCount.match(/\d+/);
    if (match) return `${match[0]} modules`;
  }
  return "Self-paced";
}

function normalizeHighlights(rawHighlights) {
  if (!Array.isArray(rawHighlights)) return [];
  return rawHighlights
    .map((h) => (typeof h === "string" ? h.trim() : ""))
    .filter(Boolean);
}

export default function Learning() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isRestoringScrollRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [mockOnly, setMockOnly] = useState(false);

  const [courses, setCourses] = useState(() => {
    const cached = getSynchronousCachedCatalog();
    if (cached && cached.length > 0) {
      const catalogMap = new Map(cached.map((c) => [c.id, c]));
      return learningTracks.map((local) => {
        const remote = catalogMap.get(local.id);
        if (!remote) return local;
        return {
          ...local,
          ...remote,
          // Keep concise curated copy & consistent overview route where defined
          title: local.title,
          tagline: local.tagline,
          route: local.route,
          highlights: local.highlights,
        };
      });
    }
    return learningTracks;
  });

  useEffect(() => {
    let isMounted = true;
    getCoursesCatalog().then((catalog) => {
      if (isMounted && catalog && catalog.length > 0) {
        const catalogMap = new Map(catalog.map((c) => [c.id, c]));
        const merged = learningTracks.map((local) => {
          const remote = catalogMap.get(local.id);
          if (!remote) return local;
          return {
            ...local,
            ...remote,
            title: local.title,
            tagline: local.tagline,
            route: local.route,
            highlights: local.highlights,
          };
        });
        setCourses(merged);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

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
            title: "Resume Mock Interview — Question 2",
            subtitle: "Your Question 1 answer is saved. Continue to finish your report.",
            to: "/interview?resumeGuest=1",
            ctaLabel: "Resume interview",
          });
          return;
        }
        const localData = getSynchronousInitialProgress();
        const recent = localData?.summary?.recentlyStudied;
        if (recent) {
          setResumeBanner({
            title: `Continue: ${recent.currentModuleName || recent.title}`,
            subtitle: `${recent.title} · ${recent.completedModules}/${recent.totalModules} modules completed`,
            to: recent.currentModuleRoute || recent.route,
            ctaLabel: "Continue module",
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

  // Restore saved course-page scroll on Back/Forward (POP) or explicit return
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
        if ((Math.abs(window.scrollY - savedY) <= 4 && maxScrollable >= savedY) || attempts >= 16) {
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

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((card) => {
      const level = TRACK_LEVELS[card.id] || "Intermediate";
      if (selectedLevel !== "All" && level !== selectedLevel) return false;
      if (mockOnly && !hasMockInterview(card.id)) return false;
      if (!q) return true;
      const haystack = [
        card.title,
        card.tagline,
        level,
        ...normalizeHighlights(card.highlights),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [courses, searchQuery, selectedLevel, mockOnly]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId="learning_header_try_q1" />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6 py-10 sm:py-14 space-y-8 ps-page-enter">
        {/* Page Heading */}
        <section className="space-y-2.5">
          <p className="ps-eyebrow">Curriculum</p>
          <h1 className="ps-h1">
            Courses
          </h1>
          <p className="max-w-2xl text-[16px] text-[#555555] leading-[1.6]">
            Free structured courses covering software engineering, systems, cloud, AI, and data. {PLATFORM_INTERVIEW_NOTE}.
          </p>
        </section>

        {/* Continue Banner (returning users only) */}
        {resumeBanner && (
          <section
            aria-label="Continue where you left off"
            data-last-opened-module={resumeBanner.moduleId || lastOpened?.moduleId || undefined}
            className="rounded-2xl border border-[#E5E5E5] bg-white px-5 py-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#c2410c]">
                Continue where you left off
              </p>
              <p className="text-base font-bold text-[#111111] truncate">{resumeBanner.title}</p>
              <p className="text-[14px] text-[#555555] truncate">{resumeBanner.subtitle}</p>
            </div>
            <Link
              to={resumeBanner.to}
              onClick={() => saveCoursePageScroll(window.scrollY)}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#111111] bg-white hover:bg-[#111111] hover:text-white px-4 py-2 text-[14px] font-bold text-[#111111] transition-colors shrink-0"
            >
              <span>{resumeBanner.ctaLabel}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        )}

        {/* Search + Level Filter Row */}
        <section aria-label="Filter tracks" className="rounded-2xl border border-[#E5E5E5] bg-white p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555555] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tracks or topics (e.g. Kubernetes, SQL, RAG)..."
              aria-label="Search courses"
              className="w-full min-h-[42px] rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] pl-10 pr-4 py-2 text-[15px] text-[#111111] placeholder:text-[#555555] focus:bg-white focus:border-[#c2410c] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {LEVEL_FILTERS.map((level) => {
              const active = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedLevel(level)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-[14px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#111111] text-white"
                      : "border border-[#D4D4D8] bg-white text-[#111111] hover:border-[#c2410c]"
                  }`}
                >
                  {level}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setMockOnly((prev) => !prev)}
              aria-pressed={mockOnly}
              className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-[14px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                mockOnly
                  ? "bg-[#c2410c] text-white"
                  : "border border-[#D4D4D8] bg-white text-[#111111] hover:border-[#c2410c]"
              }`}
            >
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Mock interview</span>
            </button>
          </div>
        </section>

        {/* Results summary */}
        <p className="text-[14px] text-[#555555]" aria-live="polite">
          Showing <strong className="text-[#111111]">{filteredCourses.length}</strong> of {courses.length} tracks
        </p>

        {/* Equal-Height Track Cards Grid */}
        {filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#111111]">No tracks match your filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedLevel("All");
                setMockOnly(false);
              }}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#D4D4D8] px-4 py-2 text-[14px] font-semibold text-[#111111] hover:border-[#c2410c] cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div id="tracks-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filteredCourses.map((card) => {
              const Icon = TRACK_ICON_MAP[card.id] || Brain;
              const level = TRACK_LEVELS[card.id] || "Intermediate";
              const moduleLabel = formatModuleCount(card);
              const interviewAvailable = hasMockInterview(card.id);
              const allHighlights = normalizeHighlights(card.highlights);
              const visibleChips = allHighlights.slice(0, 4);
              const hiddenChipCount = Math.max(0, allHighlights.length - 4);
              const cardProgress = courseProgressMap[card.id];
              const isMostRecentCourse = lastOpened?.courseId === card.id;
              const lastModName = isMostRecentCourse
                ? lastOpened.moduleName
                : cardProgress?.currentModuleName || null;
              const lastModRoute = isMostRecentCourse
                ? lastOpened.moduleRoute
                : cardProgress?.currentModuleRoute || null;

              return (
                <article
                  key={card.id}
                  data-course-id={card.id}
                  onClickCapture={() => saveCoursePageScroll(window.scrollY)}
                  className="flex h-full min-w-0 overflow-hidden flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-2xs ps-card-interactive hover:border-[#D4D4D8]"
                >
                  <div className="min-w-0 space-y-4">
                    {/* Top Row: Icon + Level + Module Count (consistent slot on ALL 14 cards) */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-[#c2410c]">
                        <Icon size={22} aria-hidden="true" />
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2 text-[13px] font-semibold">
                        <span className="rounded-full bg-[#FAFAFA] border border-[#E5E5E5] px-2.5 py-0.5 text-[#111111]">
                          {moduleLabel}
                        </span>
                        <span className="rounded-full bg-[#FAFAFA] border border-[#E5E5E5] px-2.5 py-0.5 text-[#555555]">
                          {level}
                        </span>
                      </div>
                    </div>

                    {/* Title & Tagline */}
                    <div className="space-y-1.5">
                      <h2 className="text-xl font-bold tracking-tight text-[#111111] leading-snug">
                        <Link to={card.route} className="hover:text-[#c2410c] transition-colors">
                          {normalizeTrackDisplayTitle(card.title)}
                        </Link>
                      </h2>
                      <p className="text-[15px] text-[#555555] leading-relaxed">
                        {card.tagline}
                      </p>
                      {interviewAvailable && (
                        <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#c2410c] pt-0.5">
                          <CheckCircle2 size={14} aria-hidden="true" />
                          <span>Mock interview available</span>
                        </p>
                      )}
                    </div>

                    {/* Max 4 Chips + "+N more" */}
                    {visibleChips.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {visibleChips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] px-2.5 py-1 text-[13px] font-medium text-[#111111]"
                          >
                            {chip}
                          </span>
                        ))}
                        {hiddenChipCount > 0 && (
                          <span className="rounded-lg px-2 py-1 text-[13px] font-medium text-[#555555]">
                            +{hiddenChipCount} more
                          </span>
                        )}
                      </div>
                    )}

                    {lastModName && lastModRoute && (
                      <Link
                        to={lastModRoute}
                        title={`Resume: ${lastModName}`}
                        className="flex w-full max-w-full min-w-0 items-center gap-1.5 text-[13px] font-semibold text-[#555555] hover:text-[#c2410c]"
                      >
                        <span className="min-w-0 truncate">Resume: {lastModName}</span>
                        <ArrowRight size={13} className="shrink-0" aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  {/* Card Footer: One filled button + optional text link for interview tracks */}
                  <div className="mt-6 pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={card.route}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#111111] hover:bg-stone-800 px-4 py-2 text-[14px] font-bold text-white transition-colors"
                    >
                      Start course
                    </Link>

                    {interviewAvailable && (
                      <TrackedLink
                        ctaId={`learning_track_mock_${card.id}`}
                        ctaTopic={card.id}
                        ctaRole={card.title}
                        to={buildInterviewUrl({ target: "/interview", topic: card.id, role: card.id })}
                        className="inline-flex items-center gap-1 text-[14px] font-bold text-[#c2410c] hover:underline"
                      >
                        <span>Try a mock question</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </TrackedLink>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
