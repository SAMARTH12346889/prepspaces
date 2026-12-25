import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, BookOpen, Layers } from "lucide-react";
import PracticeCTA, { MobileStickyPracticeBar } from "./PracticeCTA";
import SiteFooter from "./SiteFooter";
import {
  buildInterviewUrl,
  getRelatedGuidesForTopic,
  resolveTrackIdFromPathname,
} from "../utils/interviewParams";
import { hasMockInterview } from "../utils/platformStats";
import { inferPageType } from "../services/analyticsService";

const TRACK_TO_CONCEPT_CATEGORY = {
  "operating-systems": "os",
  "computer-networks": "networks",
  cybersecurity: "cybersecurity",
  "ai-engineering": "ai",
  cloud: "cloud",
  devops: "devops",
  "system-design": "system-design",
  "frontend-engineering": "frontend",
  "backend-engineering": "backend",
  "data-engineering": "data-engineering",
  "data-analytics": "data-analytics",
  "data-science": "data-science",
  "machine-learning": "machine-learning",
  blockchain: "blockchain",
};

/**
 * Shared bottom lesson resources + unified footer mounted in App.jsx.
 * - On every track & module page (/learning/*, /courses/*):
 *   - Up to 5 related concept lessons (moved from top of lesson)
 *   - Related prep guides
 *   - ONE end-of-lesson mock CTA ("Test this module →"), ONLY on the 10 interview tracks
 *   - Unified SiteFooter
 */
export default function ContentExperienceShell() {
  const { pathname } = useLocation();
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const pageType = inferPageType(cleanPath);

  const isTrackOrModule =
    pageType === "course_overview" || pageType === "course_module";
  const isTrackOverviewOnly = cleanPath === "/learning/devops";

  const trackId = resolveTrackIdFromPathname(cleanPath) || "ai-engineering";
  const interviewAvailable = hasMockInterview(trackId);
  const guides = getRelatedGuidesForTopic(trackId);

  const pathSegments = cleanPath.split("/").filter(Boolean);
  const moduleSlug = pathSegments.length >= 3 ? pathSegments[2] : "";

  const [relatedConcepts, setRelatedConcepts] = useState([]);

  useEffect(() => {
    if (!isTrackOrModule || isTrackOverviewOnly) return;
    let active = true;
    const catId = TRACK_TO_CONCEPT_CATEGORY[trackId];
    if (!catId) {
      setRelatedConcepts([]);
      return;
    }

    import("../data/conceptsIndex").then((mod) => {
      if (!active) return;
      const list = (mod.ALL_CONCEPTS || [])
        .filter((c) => c.category === catId)
        .slice(0, 5);
      setRelatedConcepts(list);
    });

    return () => {
      active = false;
    };
  }, [isTrackOrModule, isTrackOverviewOnly, trackId]);

  if (!isTrackOrModule || isTrackOverviewOnly) {
    return null;
  }

  return (
    <>
      <section
        aria-label="Lesson summary, related resources, and next steps"
        className="bg-[#FAFAFA] border-t border-[#E5E5E5] px-4 sm:px-6 lg:px-8 py-10"
      >
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Related concepts (max 5) + Prep Guides */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-[14px] font-bold text-[#111111]">
                <Layers size={16} className="text-[#C2410C]" aria-hidden="true" />
                <span>Related concepts</span>
              </div>
              {relatedConcepts.length > 0 ? (
                <ul className="space-y-2 text-[14px]">
                  {relatedConcepts.slice(0, 5).map((c) => (
                    <li key={c.route}>
                      <Link
                        to={c.route}
                        className="font-semibold text-[#111111] hover:text-[#C2410C] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>{c.title}</span>
                        <ArrowRight size={14} className="shrink-0 text-[#C2410C]" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[14px] text-[#555555] leading-relaxed">
                  Reinforce core ideas across our focused concept reference library.
                </p>
              )}
              <Link
                to="/concepts"
                className="inline-flex items-center gap-1 text-[14px] font-bold text-[#C2410C] hover:underline pt-1"
              >
                <span>Browse concepts</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-[14px] font-bold text-[#111111]">
                <BookOpen size={16} className="text-[#C2410C]" aria-hidden="true" />
                <span>Prep guides</span>
              </div>
              <ul className="space-y-2 text-[14px]">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      to={g.route}
                      className="font-semibold text-[#111111] hover:text-[#C2410C] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{g.title}</span>
                      <ArrowRight size={14} className="shrink-0 text-[#C2410C]" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/guides"
                className="inline-flex items-center gap-1 text-[14px] font-bold text-[#C2410C] hover:underline pt-1"
              >
                <span>All prep guides</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Single end-of-lesson mock CTA (ONLY on the 10 interview tracks) */}
          {interviewAvailable && (
            <div className="rounded-2xl bg-[#111111] border border-[#262626] px-6 py-6 sm:px-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <h2 className="text-xl font-bold text-white">Test this module</h2>
                <p className="text-[15px] text-neutral-300">
                  Answer Question 1 in voice or text mode and see your rubric feedback right away.
                </p>
              </div>
              <Link
                to={buildInterviewUrl({
                  target: "/interview",
                  topic: moduleSlug || trackId,
                  role: trackId,
                })}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#F4F4F5] px-5 py-2.5 text-[14px] font-bold text-[#111111] transition-colors shrink-0"
              >
                <span>Test this module</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <SiteFooter />

      {interviewAvailable && (
        <MobileStickyPracticeBar topic={moduleSlug || trackId} role={trackId} />
      )}
    </>
  );
}
