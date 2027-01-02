import React from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { ArrowRight, CheckCircle2, Clock, BookOpen } from "lucide-react";
import {
  AI_MODULES,
  DEVOPS_MODULES,
  SYSTEM_DESIGN_MODULES,
  OS_MODULES,
  NETWORKS_MODULES,
  CLOUD_MODULES,
  CYBERSECURITY_MODULES,
  BLOCKCHAIN_MODULES,
  DATA_ENGINEERING_MODULES,
  MACHINE_LEARNING_MODULES,
  BACKEND_ENGINEERING_MODULES,
  FRONTEND_ENGINEERING_MODULES,
  DATA_ANALYTICS_MODULES,
  DATA_SCIENCE_MODULES,
} from "../Componets/ModuleNav";
import { hasMockInterview } from "../utils/platformStats";
import { buildInterviewUrl } from "../utils/interviewParams";
import { COURSE_SEO_ENRICHMENT } from "../data/courseSeoEnrichment";
import { BRAND_INFO } from "../data/seoContent";
import { getRelatedGuidesForTopic } from "../utils/guideHelpers";

const TRACK_OVERVIEW_DATA = {
  devops: {
    title: "DevOps & SRE",
    outcome:
      "Master Linux administration, Git workflows, Docker, Kubernetes, Terraform, CI/CD, and SRE reliability practices. Go from first principles to production incident response.",
    level: "Intermediate",
    estimatedTime: "12 modules · ~30 min each",
    modules: DEVOPS_MODULES,
  },
  "ai-engineering": {
    title: "AI Engineering & Generative AI",
    outcome:
      "Build from Python and ML fundamentals to Transformers, LLMs, RAG, agents, evaluation, and production serving.",
    level: "Intermediate",
    estimatedTime: "24 modules",
    modules: AI_MODULES,
  },
  "system-design": {
    title: "System Design",
    outcome:
      "Learn capacity planning, caching, sharding, consensus, messaging, and trade-offs for scalable distributed systems.",
    level: "Advanced",
    estimatedTime: "24 modules",
    modules: SYSTEM_DESIGN_MODULES,
  },
  "operating-systems": {
    title: "Operating Systems",
    outcome:
      "Understand hardware mediation, processes, CPU scheduling, virtual memory, concurrency, filesystems, and Linux internals.",
    level: "Intermediate",
    estimatedTime: "24 modules",
    modules: OS_MODULES,
  },
  "computer-networks": {
    title: "Computer Networks",
    outcome:
      "Trace every hop from Ethernet and IPv4 subnetting to TCP/QUIC transport, DNS, HTTP/3, and packet analysis.",
    level: "Beginner",
    estimatedTime: "24 modules",
    modules: NETWORKS_MODULES,
  },
  cloud: {
    title: "Cloud Computing",
    outcome:
      "Design VPCs, compute, storage, databases, IAM, multi-cloud architectures, and FinOps across AWS, Azure, and GCP.",
    level: "Intermediate",
    estimatedTime: "13 modules",
    modules: CLOUD_MODULES,
  },
  cybersecurity: {
    title: "Cybersecurity",
    outcome:
      "Master threat modeling, OWASP Top 10, IAM, cryptography, cloud security, and defensive operations.",
    level: "Intermediate",
    estimatedTime: "24 modules",
    modules: CYBERSECURITY_MODULES,
  },
  blockchain: {
    title: "Blockchain & Decentralized Systems",
    outcome:
      "Learn cryptographic hashing, consensus, Bitcoin, Ethereum EVM, Solidity, DeFi, Layer 2 rollups, and auditing.",
    level: "Advanced",
    estimatedTime: "24 modules",
    modules: BLOCKCHAIN_MODULES,
  },
  "data-engineering": {
    title: "Data Engineering",
    outcome:
      "Build reliable batch and streaming pipelines with SQL, modeling, Spark, Kafka, Airflow, dbt, and lakehouses.",
    level: "Intermediate",
    estimatedTime: "23 modules",
    modules: DATA_ENGINEERING_MODULES,
  },
  "machine-learning": {
    title: "Machine Learning",
    outcome:
      "Progress from NumPy and EDA to regression, ensembles, clustering, time series, optimization, and explainability.",
    level: "Intermediate",
    estimatedTime: "24 modules",
    modules: MACHINE_LEARNING_MODULES,
  },
  "backend-engineering": {
    title: "Backend Engineering",
    outcome:
      "Design reliable HTTP APIs, persistence layers, auth flows, caching, testing, and production observability.",
    level: "Beginner",
    estimatedTime: "11 modules",
    modules: BACKEND_ENGINEERING_MODULES,
  },
  "frontend-engineering": {
    title: "Frontend Engineering",
    outcome:
      "Master browser rendering, semantic HTML, modern CSS, TypeScript, React, Next.js, testing, and performance.",
    level: "Beginner",
    estimatedTime: "14 modules",
    modules: FRONTEND_ENGINEERING_MODULES,
  },
  "data-analytics": {
    title: "Data Analytics & BI",
    outcome:
      "Develop analytical judgment across KPIs, Excel, SQL, Python, Power BI, DAX, Tableau, and decision intelligence.",
    level: "Beginner",
    estimatedTime: "28 modules",
    modules: DATA_ANALYTICS_MODULES,
  },
  "data-science": {
    title: "Data Science & Statistics",
    outcome:
      "Apply probability, hypothesis testing, A/B design, causal inference, regression, and Bayesian reasoning.",
    level: "Intermediate",
    estimatedTime: "16 modules",
    modules: DATA_SCIENCE_MODULES,
  },
};

export default function TrackOverview({ trackId = "devops" }) {
  const track = TRACK_OVERVIEW_DATA[trackId] || TRACK_OVERVIEW_DATA.devops;
  const enrichment = COURSE_SEO_ENRICHMENT[trackId] || null;
  const relatedGuides = getRelatedGuidesForTopic(trackId).slice(0, 3);
  const firstModule = track.modules[0];
  const interviewAvailable = hasMockInterview(trackId);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId={`track_overview_header_${trackId}`} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 ps-page-enter">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#555555]">
          <Link to="/learning" className="font-semibold text-[#C2410C] hover:underline">
            Tracks
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#111111]">{track.title}</span>
        </nav>

        <section className="rounded-3xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-5 shadow-2xs">
          <div className="flex flex-wrap items-center gap-3 text-[13px] font-semibold text-[#555555]">
            <span className="rounded-full bg-[#FAFAFA] border border-[#E5E5E5] px-3 py-1 text-[#111111]">
              {track.modules.length} modules
            </span>
            <span className="rounded-full bg-[#FAFAFA] border border-[#E5E5E5] px-3 py-1">
              {track.level}
            </span>
            {interviewAvailable && (
              <span className="inline-flex items-center gap-1.5 text-[#C2410C]">
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Mock interview available</span>
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            {track.title}
          </h1>

          <p className="text-[13px] text-[#6B6B6B]">
            Last updated: {BRAND_INFO.lastUpdated} · {BRAND_INFO.reviewerAttribution}
          </p>

          <p className="text-base text-[#333333] leading-relaxed max-w-2xl">
            {enrichment?.directDefinition || track.outcome}
          </p>

          <p className="text-[15px] text-[#555555] leading-relaxed max-w-2xl">
            {track.outcome}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            {firstModule && (
              <Link
                to={firstModule.route}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] px-6 py-2.5 text-[15px] font-bold text-white transition-colors"
              >
                <BookOpen size={16} aria-hidden="true" />
                <span>Start Module 1</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}

            {enrichment?.interviewRoute ? (
              <Link
                to={enrichment.interviewRoute}
                className="inline-flex items-center gap-1.5 text-[15px] font-bold text-[#C2410C] hover:underline"
              >
                <span>{enrichment.interviewLabel}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : interviewAvailable ? (
              <Link
                to={buildInterviewUrl({ target: "/interview", topic: trackId, role: trackId })}
                className="inline-flex items-center gap-1.5 text-[15px] font-bold text-[#C2410C] hover:underline"
              >
                <span>Try a mock question</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </section>

        {enrichment?.keyTakeaways?.length > 0 && (
          <section aria-labelledby="takeaways-heading" className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-3">
            <h2 id="takeaways-heading" className="text-xl font-extrabold text-[#111111]">
              Key Takeaways
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#444444] leading-relaxed">
              {enrichment.keyTakeaways.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="syllabus-heading" className="space-y-4">
          <h2 id="syllabus-heading" className="text-2xl font-extrabold text-[#111111]">
            Modules ({track.modules.length})
          </h2>

          <ol className="rounded-2xl border border-[#E5E5E5] bg-white divide-y divide-[#E5E5E5]">
            {track.modules.map((mod, idx) => (
              <li key={mod.id}>
                <Link
                  to={mod.route}
                  className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#FAFAFA] transition-colors group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] font-mono text-[13px] font-bold text-[#C2410C]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[15px] font-semibold text-[#111111] group-hover:text-[#C2410C] transition-colors truncate">
                      {mod.name.replace(/^\d+\.\s*/, "")}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 text-[13px] text-[#555555]">
                    <span className="hidden sm:inline-flex items-center gap-1">
                      <Clock size={13} aria-hidden="true" />
                      <span>~25 min</span>
                    </span>
                    <ArrowRight size={16} className="text-[#C2410C]" aria-hidden="true" />
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {enrichment?.comparisonTable && (
          <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-[#111111]">
              {enrichment.comparisonTable.heading}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                    {enrichment.comparisonTable.headers.map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-bold text-[#111111]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {enrichment.comparisonTable.rows.map((row) => (
                    <tr key={row[0]}>
                      <th scope="row" className="px-4 py-3 font-semibold text-[#111111]">
                        {row[0]}
                      </th>
                      {row.slice(1).map((cell, ci) => (
                        <td key={ci} className="px-4 py-3 text-[#444444]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {enrichment?.faqs?.length > 0 && (
          <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-extrabold text-[#111111]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {enrichment.faqs.map((faq) => (
                <div key={faq.question} className="space-y-1.5 border-b border-[#F0F0F0] pb-4 last:border-b-0 last:pb-0">
                  <h3 className="text-[16px] font-bold text-[#111111]">{faq.question}</h3>
                  <p className="text-[15px] text-[#444444] leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold text-[#111111]">
            Authoritative References &amp; Related Prep
          </h2>
          {enrichment?.primaryReferences?.length > 0 && (
            <ul className="list-disc pl-5 space-y-1.5 text-[14px] text-[#444444]">
              {enrichment.primaryReferences.map((ref) => (
                <li key={ref.url}>
                  <a href={ref.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#111111] underline hover:text-[#C2410C]">
                    {ref.title}
                  </a>{" "}
                  ({ref.publisher})
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-3 pt-2 text-[14px]">
            <Link to={`/concepts/${trackId === "operating-systems" ? "os" : trackId === "computer-networks" ? "networks" : trackId === "frontend-engineering" ? "frontend" : trackId === "backend-engineering" ? "backend" : trackId}`} className="font-semibold text-[#C2410C] hover:underline">
              Browse Concept Guides →
            </Link>
            {relatedGuides.map((g) => (
              <Link key={g.route} to={g.route} className="font-semibold text-[#111111] hover:underline">
                {g.title} →
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
