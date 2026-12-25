import React from "react";
import { Link, useParams } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import NotFound from "./NotFound";
import { getGuideBySlug, INTERVIEW_GUIDES, BRAND_INFO } from "../data/seoContent";
import { ALL_CONCEPTS } from "../data/conceptsIndex";
import { renderInlineText } from "../utils/renderInlineFormatting";
import { ArrowRight, CheckCircle2, Clock, ExternalLink } from "lucide-react";

export default function GuideArticle() {
  const { slug } = useParams();
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return <NotFound />;
  }

  const relatedGuides = INTERVIEW_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);
  const relatedConcepts = (guide.relatedConcepts || [])
    .map((route) => ALL_CONCEPTS.find((c) => c.route === route))
    .filter(Boolean);
  const relatedModules = guide.relatedModules || [];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId="guide_article_header_try_q1" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 ps-page-enter">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#555555]">
          <Link to="/" className="font-semibold text-[#C2410C] hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/guides" className="font-semibold text-[#C2410C] hover:underline">Guides</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#111111]">{guide.title}</span>
        </nav>

        <article className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-10 shadow-2xs space-y-7">
          <header className="space-y-3 border-b border-[#E5E5E5] pb-6">
            <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-[#555555]">
              <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-0.5 font-semibold text-[#C2410C]">
                {guide.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock size={13} aria-hidden="true" />
                <span>{guide.readTime}</span>
              </span>
              <span>
                Updated {guide.updatedDate || guide.publishedDate}
                {(guide.reviewedBy || BRAND_INFO.reviewerAttribution)
                  ? ` · ${guide.reviewedBy || BRAND_INFO.reviewerAttribution}`
                  : ""}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
              {guide.title}
            </h1>

            <p className="text-base text-[#555555] leading-relaxed">
              {guide.description}
            </p>
          </header>

          {/* Direct Answer Callout */}
          <section aria-label="Quick answer" className="rounded-2xl border-l-4 border-[#C2410C] bg-[#FAFAFA] p-5">
            <h2 className="text-[14px] font-bold text-[#C2410C]">Quick answer</h2>
            <p className="mt-1.5 text-base leading-relaxed text-[#111111] font-medium">
              {renderInlineText(guide.directAnswer)}
            </p>
          </section>

          {/* Key Takeaways */}
          <section className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
            <h2 className="text-base font-bold text-[#111111]">Key takeaways</h2>
            <ul className="space-y-2">
              {guide.keyTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[15px] text-[#111111] leading-relaxed">
                  <CheckCircle2 size={16} className="text-[#C2410C] shrink-0 mt-1" aria-hidden="true" />
                  <span>{renderInlineText(point)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Step-by-Step Workflow */}
          {guide.steps?.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-2xl font-extrabold text-[#111111]">Step-by-step checklist</h2>
              <ol className="list-decimal list-inside space-y-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 text-[15px] text-[#111111] leading-relaxed">
                {guide.steps.map((stepText) => (
                  <li key={stepText}>{renderInlineText(stepText)}</li>
                ))}
              </ol>
            </section>
          )}

          {/* Structured Tables */}
          {guide.tables?.length > 0 && (
            <div className="space-y-6">
              {guide.tables.map((tbl) => (
                <section key={tbl.heading} className="space-y-2.5">
                  <h2 className="text-2xl font-extrabold text-[#111111]">{tbl.heading}</h2>
                  <div className="overflow-x-auto rounded-2xl border border-[#E5E5E5]" tabIndex={0}>
                    <table className="w-full text-left text-[14px] border-collapse">
                      {tbl.caption && <caption className="sr-only">{tbl.caption}</caption>}
                      <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-[#111111]">
                        <tr>
                          {tbl.headers.map((header) => (
                            <th key={header} scope="col" className="p-3.5 font-bold whitespace-nowrap">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5] bg-white">
                        {tbl.rows.map((cells) => (
                          <tr key={cells[0]}>
                            <th scope="row" className="p-3.5 font-bold text-[#111111]">{cells[0]}</th>
                            {cells.slice(1).map((cell, cIdx) => (
                              <td key={cIdx} className="p-3.5 text-[#555555] leading-relaxed">{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Main Article Sections */}
          <div className="space-y-6">
            {guide.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2.5">
                <h2 className="text-2xl font-extrabold text-[#111111]">{sec.heading}</h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i} className="text-base leading-relaxed text-[#111111]">
                    {renderInlineText(p)}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {/* Connected Concept & Module Links */}
          {(relatedConcepts.length > 0 || relatedModules.length > 0) && (
            <section className="pt-5 border-t border-[#E5E5E5] space-y-4">
              <h2 className="text-lg font-extrabold text-[#111111]">Related concepts &amp; modules</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relatedConcepts.length > 0 && (
                  <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-2">
                    <h3 className="text-[14px] font-bold text-[#111111]">Concept lessons</h3>
                    <ul className="space-y-1.5 text-[14px]">
                      {relatedConcepts.map((c) => (
                        <li key={c.route}>
                          <Link to={c.route} className="font-semibold text-[#C2410C] hover:underline inline-flex items-center gap-1">
                            <span>{c.title}</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {relatedModules.length > 0 && (
                  <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-2">
                    <h3 className="text-[14px] font-bold text-[#111111]">Course modules</h3>
                    <ul className="space-y-1.5 text-[14px]">
                      {relatedModules.map((m) => (
                        <li key={m.route}>
                          <Link to={m.route} className="font-semibold text-[#C2410C] hover:underline inline-flex items-center gap-1">
                            <span>{m.title}</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* References */}
          {guide.citations?.length > 0 && (
            <section className="pt-5 border-t border-[#E5E5E5]">
              <h2 className="text-base font-bold text-[#111111] mb-2.5">References</h2>
              <ul className="space-y-1.5 text-[14px]">
                {guide.citations.map((c) => (
                  <li key={c.url}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#C2410C] hover:underline"
                    >
                      <span>{c.label}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Single End-of-Article CTA */}
          <div className="rounded-2xl bg-[#111111] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold">Put this into practice</h2>
              <p className="text-[14px] text-neutral-300">
                Try Question 1 free in voice or text mode across our 10 interview tracks.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                to={guide.recommendedTrack.to}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white hover:bg-[#F4F4F5] px-5 py-2.5 text-[14px] font-bold text-[#111111] transition-colors"
              >
                <span>{guide.recommendedTrack.label}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              {guide.recommendedTrack.secondaryTo && (
                <Link
                  to={guide.recommendedTrack.secondaryTo}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-stone-600 px-4 py-2.5 text-[14px] font-semibold text-stone-100 hover:bg-[#262626] transition-colors"
                >
                  {guide.recommendedTrack.secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        </article>

        {/* Related Guides */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-[#111111]">More prep guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            {relatedGuides.map((rel) => (
              <Link
                key={rel.slug}
                to={rel.route}
                className="rounded-2xl border border-[#E5E5E5] bg-white p-5 hover:border-[#C2410C] transition-colors block space-y-1.5"
              >
                <span className="text-[13px] font-semibold text-[#C2410C]">{rel.category}</span>
                <h3 className="text-[15px] font-bold text-[#111111] leading-snug">{rel.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
