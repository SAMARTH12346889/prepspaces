import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import AccordionPanel from "../Componets/AccordionPanel";
import NotFound from "./NotFound";
import {
  getConceptMetaByPath,
  getConceptCategory,
  resolveRelatedConcepts,
} from "../data/conceptsMeta";
import { loadFullConcept } from "../data/conceptsLoaders";
import { BRAND_INFO, INTERVIEW_GUIDES } from "../data/seoContent";
import { getRelatedGuidesForTopic } from "../utils/guideHelpers";
import { renderInlineText } from "../utils/renderInlineFormatting";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Copy,
} from "lucide-react";

export default function ConceptDetail() {
  const { category, slug } = useParams();
  const cat = getConceptCategory(category);
  const metaConcept = getConceptMetaByPath(category, slug);

  const [fullConcept, setFullConcept] = useState(null);
  const [copied, setCopied] = useState(false);
  const [openQaIndex, setOpenQaIndex] = useState(0);

  useEffect(() => {
    let active = true;
    setFullConcept(null);
    setOpenQaIndex(0);
    if (!metaConcept) return () => { active = false; };
    loadFullConcept(category, slug)
      .then((loaded) => {
        if (active && loaded) setFullConcept(loaded);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [category, slug, metaConcept]);

  const concept = fullConcept?.route === metaConcept?.route ? fullConcept : metaConcept;

  if (!cat || !metaConcept) {
    return <NotFound />;
  }

  const relatedConcepts = resolveRelatedConcepts(concept).slice(0, 5);
  const explicitGuides = (concept.relatedGuides || [])
    .map((route) => INTERVIEW_GUIDES.find((g) => g.route === route))
    .filter(Boolean);
  const relatedGuides =
    explicitGuides.length > 0 ? explicitGuides : getRelatedGuidesForTopic(concept.category);

  const handleCopyCode = () => {
    if (!concept.codeExample?.code || typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(concept.codeExample.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId="concept_detail_header_try_q1" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 ps-page-enter">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#555555]">
          <Link to="/" className="font-semibold text-[#C2410C] hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/concepts" className="font-semibold text-[#C2410C] hover:underline">Concepts</Link>
          <span aria-hidden="true">/</span>
          <Link to={cat.route} className="font-semibold text-[#C2410C] hover:underline">{cat.shortTitle}</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#111111]">{concept.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Concept Lesson Column (clean readable column) */}
          <article className="lg:col-span-8 rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-9 shadow-2xs space-y-8">
            <header className="space-y-3 border-b border-[#E5E5E5] pb-6">
              <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-[#555555]">
                <Link
                  to={cat.route}
                  className="rounded-full bg-orange-50 border border-orange-200 px-3 py-0.5 font-semibold text-[#C2410C] hover:bg-orange-100 transition"
                >
                  {cat.shortTitle}
                </Link>
                <span className="font-medium">{concept.subcategory}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium">{concept.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} aria-hidden="true" />
                  <span>{concept.readTime}</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-tight">
                {renderInlineText(concept.title)}
              </h1>

              <p className="text-base text-[#555555] leading-relaxed">
                {renderInlineText(concept.description)}
              </p>

              <p className="text-[14px] text-[#555555]">
                Updated {concept.updatedAt}
                {BRAND_INFO.reviewerAttribution ? ` · ${BRAND_INFO.reviewerAttribution}` : ""}
              </p>
            </header>

            {/* Direct Concise Explanation */}
            <section aria-label="Direct definition" className="rounded-2xl border-l-4 border-[#C2410C] bg-[#FAFAFA] p-5">
              <h2 className="text-[14px] font-bold text-[#C2410C]">Direct definition</h2>
              <p className="mt-1.5 text-base leading-relaxed text-[#111111] font-medium">
                {renderInlineText(concept.directAnswer)}
              </p>
            </section>

            {/* Deep Educational Sections */}
            <div className="space-y-7">
              {(concept.sections || []).map((sec) => (
                <section key={sec.heading} className="space-y-3">
                  <h2 className="text-2xl font-extrabold text-[#111111]">{sec.heading}</h2>
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-base leading-relaxed text-[#111111]">
                      {renderInlineText(p)}
                    </p>
                  ))}
                  {sec.bullets?.length > 0 && (
                    <ul className="space-y-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 text-[15px] text-[#111111]">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="leading-relaxed">
                          • {renderInlineText(b)}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {/* Practical Code / CLI Demonstration */}
            {concept.codeExample && (
              <section aria-labelledby="code-example-heading" className="space-y-3">
                <div className="flex items-start sm:items-center justify-between gap-3">
                  <h2 id="code-example-heading" className="flex items-start sm:items-center gap-2 text-xl font-extrabold text-[#111111] min-w-0">
                    <Code2 size={18} className="text-[#C2410C] shrink-0 mt-1 sm:mt-0" aria-hidden="true" />
                    <span>{concept.codeExample.title}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D4D8] bg-white hover:border-[#C2410C] px-3 py-1.5 text-[13px] font-semibold text-[#111111] cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {copied ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#262626] bg-[#111111] p-4 sm:p-5 overflow-x-auto">
                  <div className="mb-2 text-[13px] font-mono text-[#6B6B6B]">
                    {concept.codeExample.language}
                  </div>
                  <pre className="text-[13px] sm:text-sm font-mono text-stone-100 leading-relaxed">
                    <code>{concept.codeExample.code}</code>
                  </pre>
                </div>

                <p className="text-[15px] text-[#555555] leading-relaxed">
                  {renderInlineText(concept.codeExample.explanation)}
                </p>
              </section>
            )}

            {/* Common Mistakes */}
            {concept.commonMistakes?.length > 0 && (
              <section aria-labelledby="common-mistakes-heading" className="space-y-3">
                <h2 id="common-mistakes-heading" className="flex items-center gap-2 text-2xl font-extrabold text-[#111111]">
                  <AlertTriangle size={18} className="text-[#C2410C]" aria-hidden="true" />
                  <span>Common mistakes</span>
                </h2>
                <div className="space-y-3">
                  {concept.commonMistakes.map((item, idx) => (
                    <div key={idx} className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 sm:p-5 space-y-1.5">
                      <h3 className="text-[15px] font-bold text-[#111111]">
                        {idx + 1}. {renderInlineText(item.mistake)}
                      </h3>
                      <p className="text-[15px] text-[#555555] leading-relaxed">
                        <strong className="text-[#111111]">Fix:</strong> {renderInlineText(item.correction)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Interview Questions & Answers */}
            {concept.interviewQuestions?.length > 0 && (
              <section aria-labelledby="interview-questions-heading" className="space-y-3">
                <h2 id="interview-questions-heading" className="text-2xl font-extrabold text-[#111111]">
                  Interview questions &amp; answers
                </h2>
                <div className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
                  {concept.interviewQuestions.map((qa, idx) => {
                    const isOpen = openQaIndex === idx;
                    const panelId = `concept-qa-panel-${idx}`;
                    return (
                      <div key={qa.question} className="py-4">
                        <h3 className="m-0">
                          <button
                            type="button"
                            onClick={() => setOpenQaIndex(isOpen ? -1 : idx)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="w-full flex items-center justify-between gap-4 text-left cursor-pointer text-base font-bold text-[#111111]"
                          >
                            <span>{renderInlineText(qa.question)}</span>
                            <ChevronDown
                              size={18}
                              aria-hidden="true"
                              className={`shrink-0 text-[#555555] transition-transform ${isOpen ? "rotate-180 text-[#C2410C]" : ""}`}
                            />
                          </button>
                        </h3>
                        <AccordionPanel
                          id={panelId}
                          isOpen={isOpen}
                          onMatch={() => setOpenQaIndex(idx)}
                          className="mt-2.5 text-[15px] leading-relaxed text-[#555555] pr-4"
                        >
                          <p>{renderInlineText(qa.answer)}</p>
                        </AccordionPanel>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {concept.comparisonTable?.headers?.length > 0 && (
              <section className="space-y-3 border-t border-[#E5E5E5] pt-6">
                <h2 className="text-xl font-extrabold text-[#111111]">
                  {concept.comparisonTable.heading}
                </h2>
                <div className="overflow-x-auto rounded-xl border border-[#E5E5E5]">
                  <table className="w-full border-collapse text-left text-[14px]">
                    <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5]">
                      <tr>
                        {concept.comparisonTable.headers.map((h) => (
                          <th key={h} scope="col" className="px-4 py-2.5 font-bold text-[#111111]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {(concept.comparisonTable.rows || []).map((row) => (
                        <tr key={row[0]}>
                          <th scope="row" className="px-4 py-2.5 font-semibold text-[#111111]">
                            {row[0]}
                          </th>
                          {row.slice(1).map((cell, ci) => (
                            <td key={ci} className="px-4 py-2.5 text-[#555555]">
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

            {concept.references?.length > 0 && (
              <section className="space-y-2.5 border-t border-[#E5E5E5] pt-6">
                <h2 className="text-lg font-extrabold text-[#111111]">
                  Authoritative Primary References
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-[14px] text-[#555555]">
                  {concept.references.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#111111] underline hover:text-[#C2410C]"
                      >
                        {ref.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Single Mock CTA at the END of the lesson only */}
            <div className="rounded-2xl bg-[#111111] border border-[#262626] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-md">
                <h2 className="text-lg font-bold">{concept.practiceAction.label}</h2>
                <p className="text-[14px] text-neutral-300 leading-relaxed">
                  {concept.practiceAction.summary}
                </p>
              </div>
              <Link
                to={concept.practiceAction.to}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F4F4F5] px-5 py-2.5 text-[14px] font-bold text-[#111111] transition-colors shrink-0"
              >
                <span>Practice Question 1</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Sidebar: Connected course + Related concepts (max 5) + Guides */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5 space-y-3">
              <h2 className="text-base font-extrabold text-[#111111]">
                {concept.relatedCourse.title}
              </h2>
              <p className="text-[14px] text-[#555555] leading-relaxed">
                {concept.relatedCourse.description}
              </p>
              <Link
                to={concept.relatedCourse.route}
                className="inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] px-4 py-2 text-[14px] font-bold text-white transition-colors"
              >
                <BookOpen size={15} aria-hidden="true" />
                <span>Open track</span>
              </Link>

              {concept.relatedModules?.length > 0 && (
                <div className="pt-3 border-t border-[#E5E5E5] space-y-2">
                  <h3 className="text-[13px] font-bold text-[#555555]">
                    Matching modules
                  </h3>
                  <ul className="space-y-1.5 text-[14px]">
                    {concept.relatedModules.map((mod) => (
                      <li key={mod.route}>
                        <Link
                          to={mod.route}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#C2410C] px-3 py-2 font-semibold text-[#111111] transition-colors"
                        >
                          <span>{mod.title}</span>
                          <ArrowRight size={13} className="shrink-0 text-[#C2410C]" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#111111]">Related concepts</h2>
                <Link to={cat.route} className="text-[13px] font-bold text-[#C2410C] hover:underline">
                  All {cat.shortTitle}
                </Link>
              </div>
              <ul className="space-y-2 text-[14px]">
                {relatedConcepts.map((rel) => (
                  <li key={rel.route}>
                    <Link
                      to={rel.route}
                      className="block rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#C2410C] p-3 font-semibold text-[#111111] transition-colors"
                    >
                      {renderInlineText(rel.title)}
                    </Link>
                  </li>
                ))}
              </ul>

              {relatedGuides.length > 0 && (
                <div className="pt-3 border-t border-[#E5E5E5] space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-bold text-[#555555]">Prep guides</h3>
                    <Link to="/guides" className="text-[13px] font-bold text-[#C2410C] hover:underline">
                      All guides
                    </Link>
                  </div>
                  <ul className="space-y-1.5 text-[14px]">
                    {relatedGuides.map((g) => (
                      <li key={g.slug}>
                        <Link
                          to={g.route}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#C2410C] px-3 py-2 font-semibold text-[#111111] transition-colors"
                        >
                          <span>{g.title}</span>
                          <ArrowRight size={13} className="shrink-0 text-[#C2410C]" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
