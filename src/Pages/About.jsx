import React from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import {
  ABOUT_PAGE,
  AI_INTERVIEW_COURSE_LINKS,
  AUTHORITATIVE_CITATIONS,
  BRAND_INFO,
} from "../data/seoContent";
import { PLATFORM_STATS } from "../utils/platformStats";
import { ArrowRight, ChevronDown, ExternalLink } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId="about_header_try_q1" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 ps-page-enter">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] text-[#555555]">
          <Link to="/" className="font-semibold text-[#C2410C] hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#111111]">About</span>
        </nav>

        {/* Intro */}
        <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-6">
          <div className="space-y-3">
            <h1 className="ps-h1">
              About PrepSpaces
            </h1>
            <p className="text-base leading-relaxed text-[#555555]">
              {ABOUT_PAGE.missionSummary}
            </p>
            <p className="text-[15px] font-medium text-[#111111]">
              {PLATFORM_STATS.trackCount} courses · {PLATFORM_STATS.moduleCount} course modules · {PLATFORM_STATS.interviewTrackCount} full-course interview tracks · {PLATFORM_STATS.interviewScenarioCount} interview topics &amp; profiles · {PLATFORM_STATS.conceptCount} concept lessons · {PLATFORM_STATS.guideCount} guides.
            </p>
          </div>

          <div className="border-t border-[#E5E5E5] pt-5 space-y-3">
            <h2 className="text-lg font-bold text-[#111111]">How it works in 4 steps</h2>
            <ol className="list-decimal list-inside space-y-2 text-[15px] text-[#111111] leading-relaxed">
              {ABOUT_PAGE.whatIsPrepSpacesEntity.workflowSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E5E5E5] pt-5">
            {ABOUT_PAGE.pillars.map((pillar) => (
              <article key={pillar.title} className="space-y-1.5">
                <h2 className="text-base font-bold text-[#111111]">{pillar.title}</h2>
                <p className="text-[14px] leading-relaxed text-[#555555]">{pillar.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Platform facts */}
        <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-5">
          <h2 className="text-2xl font-extrabold text-[#111111]">Platform facts</h2>

          <div className="overflow-x-auto rounded-2xl border border-[#E5E5E5]" tabIndex={0}>
            <table className="w-full text-left text-[15px] border-collapse">
              <caption className="sr-only">PrepSpaces platform facts</caption>
              <tbody className="divide-y divide-[#E5E5E5] bg-white">
                {ABOUT_PAGE.platformFacts.map((fact) => (
                  <tr key={fact.label}>
                    <th scope="row" className="p-4 font-bold text-[#111111] whitespace-nowrap align-top">
                      {fact.label}
                    </th>
                    <td className="p-4 text-[#555555] leading-relaxed">{fact.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/learning"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] px-5 py-2 text-[14px] font-bold text-white transition-colors"
            >
              <span>Browse tracks ({PLATFORM_STATS.trackCount})</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link
              to="/concepts"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4D4D8] bg-white hover:border-[#C2410C] px-5 py-2 text-[14px] font-semibold text-[#111111] transition-colors"
            >
              <span>Browse concepts ({PLATFORM_STATS.conceptCount})</span>
            </Link>
          </div>
        </section>

        {/* Editorial & scoring transparency */}
        {ABOUT_PAGE.editorialStandards && (
          <section className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-5">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-[#111111]">
                {ABOUT_PAGE.editorialStandards.heading}
              </h2>
              <p className="text-[15px] text-[#555555] leading-relaxed">
                {ABOUT_PAGE.editorialStandards.intro}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ABOUT_PAGE.editorialStandards.points.map((item) => (
                <article key={item.title} className="border-t border-[#E5E5E5] pt-4 space-y-1.5">
                  <h3 className="text-[15px] font-bold text-[#111111]">{item.title}</h3>
                  <p className="text-[14px] leading-relaxed text-[#555555]">{item.detail}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Collapsed Sources disclosure */}
        <section className="rounded-2xl border border-[#E5E5E5] bg-white">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-lg font-bold text-[#111111] hover:bg-[#FAFAFA] rounded-2xl transition-colors [&::-webkit-details-marker]:hidden">
              <span>Sources ({AUTHORITATIVE_CITATIONS.length})</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="shrink-0 text-[#555555] transition-transform duration-150 group-open:rotate-180 group-open:text-[#C2410C]"
              />
            </summary>
            <div className="px-6 pb-6 space-y-5 border-t border-[#E5E5E5] pt-5">
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {AUTHORITATIVE_CITATIONS.map((cite) => (
                  <li key={cite.url} className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-1">
                    <a
                      href={cite.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#C2410C] hover:underline"
                    >
                      <span>{cite.title}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    <p className="text-[13px] font-semibold text-[#555555]">{cite.publisher}</p>
                    <p className="text-[13px] text-[#555555] leading-relaxed">{cite.context}</p>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#E5E5E5] space-y-2.5">
                <h3 className="text-[14px] font-bold text-[#111111]">
                  Mock interview tracks ({BRAND_INFO.courseCount} of {BRAND_INFO.trackCount})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {AI_INTERVIEW_COURSE_LINKS.map((track) => (
                    <Link
                      key={track.id}
                      to={track.id === "devops" ? "/learning/devops" : track.route}
                      className="rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] hover:border-[#C2410C] px-3 py-1.5 text-[13px] font-semibold text-[#111111] transition-colors"
                    >
                      {track.title} ({track.modules})
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </details>
        </section>

        <p className="text-[14px] text-[#555555]">
          Last updated: {BRAND_INFO.lastUpdated}
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
