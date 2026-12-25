import React from "react";
import { Link, useParams } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import NotFound from "./NotFound";
import {
  CONCEPT_CATEGORIES,
  getConceptCategory,
  getConceptsByCategory,
} from "../data/conceptsIndex";
import { BRAND_INFO } from "../data/seoContent";
import { getRelatedGuidesForTopic } from "../utils/interviewParams";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { renderInlineText } from "../utils/renderInlineFormatting";

export default function ConceptCategoryHub() {
  const { category } = useParams();
  const cat = getConceptCategory(category);

  if (!cat) {
    return <NotFound />;
  }

  const concepts = getConceptsByCategory(cat.id);
  const relatedGuides = getRelatedGuidesForTopic(cat.id);
  const otherCategories = CONCEPT_CATEGORIES.filter((c) => c.id !== cat.id);
  const isConceptsOnly = cat.id === "java";

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId={`concept_hub_header_${cat.id}`} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 ps-page-enter">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#555555]">
          <Link to="/" className="font-semibold text-[#C2410C] hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/concepts" className="font-semibold text-[#C2410C] hover:underline">Concepts</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#111111]">{cat.shortTitle}</span>
        </nav>

        {/* Compact hero sized to content (no half-empty right side) */}
        <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 shadow-2xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
              {cat.title}
            </h1>
            <p className="text-base leading-relaxed text-[#555555]">
              {cat.description}
            </p>
            {isConceptsOnly && (
              <p className="text-[14px] font-medium text-[#555555]">
                Java is currently a concepts-only hub.
              </p>
            )}
            <p className="text-[14px] text-[#555555]">
              Last updated: {BRAND_INFO.lastUpdated}
              {BRAND_INFO.reviewerAttribution ? ` · ${BRAND_INFO.reviewerAttribution}` : ""}
            </p>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
            <div className="text-[14px] font-semibold text-[#555555]">
              <strong className="text-[#111111] text-lg">{concepts.length}</strong> concept lessons
            </div>
            <Link
              to={cat.companionCourse.route}
              className="inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] px-4 py-2 text-[14px] font-bold text-white transition-colors"
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>Open companion track</span>
            </Link>
          </div>
        </section>

        {/* Concept Cards */}
        <section aria-labelledby="category-concepts-list" className="space-y-4">
          <h2 id="category-concepts-list" className="text-2xl font-extrabold text-[#111111]">
            Concepts in {cat.shortTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {concepts.map((c, idx) => (
              <article
                key={c.route}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-2xs ps-card-interactive hover:border-[#D4D4D8]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[13px] text-[#555555]">
                    <span className="font-semibold text-[#C2410C]">
                      Concept {String(idx + 1).padStart(2, "0")} · {c.subcategory}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} aria-hidden="true" />
                      <span>{c.readTime}</span>
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#111111] leading-snug">
                    <Link to={c.route} className="hover:text-[#C2410C] transition-colors">
                      {renderInlineText(c.title)}
                    </Link>
                  </h3>
                  <p className="text-[15px] text-[#555555] leading-relaxed">
                    {renderInlineText(c.description)}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-[14px]">
                  <span className="text-[#555555] font-medium">{c.difficulty}</span>
                  <Link
                    to={c.route}
                    className="inline-flex items-center gap-1 font-bold text-[#C2410C] hover:underline"
                  >
                    <span>Read concept</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Related Prep Guides */}
        {relatedGuides.length > 0 && (
          <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[#111111]">
              Related prep guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {relatedGuides.map((g) => (
                <Link
                  key={g.slug}
                  to={g.route}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#C2410C] px-4 py-3 text-[14px] font-semibold text-[#111111] transition-colors"
                >
                  <span>{g.title}</span>
                  <ArrowRight size={14} className="shrink-0 text-[#C2410C]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Other Hubs */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-[#111111]">Other concept hubs</h2>
          <div className="flex flex-wrap gap-2">
            {otherCategories.map((other) => (
              <Link
                key={other.id}
                to={other.route}
                className="rounded-xl border border-[#D4D4D8] bg-white hover:border-[#C2410C] px-3.5 py-2 text-[14px] font-semibold text-[#111111] transition-colors"
              >
                {other.shortTitle}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
