import React, { useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { INTERVIEW_GUIDES } from "../data/seoContent";
import { ArrowRight, Clock } from "lucide-react";

const CATEGORY_GROUPS = [
  { id: "All", label: "All", match: () => true },
  {
    id: "ai-interviews",
    label: "AI Interviews",
    match: (cat) => cat === "AI Interview Practice" || cat === "How It Works",
  },
  {
    id: "scoring",
    label: "Scoring & Format",
    match: (cat) => cat === "Evaluation & Scoring" || cat === "Platform Comparison",
  },
  {
    id: "technical",
    label: "Technical Prep",
    match: (cat) => cat === "Engineering Roadmap" || cat === "Software Engineering",
  },
  {
    id: "career",
    label: "Freshers & HR",
    match: (cat) => cat === "Communication & HR" || cat === "Students & Freshers",
  },
];

export default function GuidesHub() {
  const [selectedGroup, setSelectedGroup] = useState("All");
  const activeGroup = CATEGORY_GROUPS.find((g) => g.id === selectedGroup) || CATEGORY_GROUPS[0];
  const visibleGuides = INTERVIEW_GUIDES.filter((g) => activeGroup.match(g.category));

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId="guides_hub_header_try_q1" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 ps-page-enter">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] text-[#555555]">
          <Link to="/" className="font-semibold text-[#C2410C] hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#111111]">Prep Guides</span>
        </nav>

        {/* Compact hero sized strictly to content */}
        <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            Prep Guides
          </h1>
          <p className="max-w-2xl text-base text-[#555555] leading-relaxed">
            Practical guides covering AI mock interview technique, scoring rubrics, 6-week prep plans, and behavioral answers.
          </p>

          <div className="pt-1 flex flex-wrap gap-2" role="tablist" aria-label="Filter guide categories">
            {CATEGORY_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => setSelectedGroup(group.id)}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-[14px] font-semibold transition-colors cursor-pointer ${
                  selectedGroup === group.id
                    ? "bg-[#111111] text-white"
                    : "border border-[#D4D4D8] bg-white text-[#111111] hover:border-[#C2410C]"
                }`}
              >
                {group.label}
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Published prep guides" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {visibleGuides.map((guide) => (
            <article
              key={guide.slug}
              className="rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-2xs flex h-full flex-col justify-between ps-card-interactive hover:border-[#D4D4D8]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[13px] text-[#555555]">
                  <span className="font-semibold text-[#C2410C]">{guide.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} aria-hidden="true" />
                    <span>{guide.readTime}</span>
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#111111] leading-snug">
                  <Link to={guide.route} className="hover:text-[#C2410C] transition-colors">
                    {guide.title}
                  </Link>
                </h2>
                <p className="text-[14px] leading-relaxed text-[#555555]">
                  {guide.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-[13px]">
                <span className="text-[#555555]">{guide.publishedDate}</span>
                <Link
                  to={guide.route}
                  className="inline-flex items-center gap-1 text-[14px] font-bold text-[#C2410C] hover:underline"
                >
                  <span>Read guide</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
