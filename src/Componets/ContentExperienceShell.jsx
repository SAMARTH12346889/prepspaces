import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, BookOpen, Compass, Layers, Mic } from "lucide-react";
import PracticeCTA, { MobileStickyPracticeBar } from "./PracticeCTA";
import FeedbackInvitationBanner from "./FeedbackInvitationBanner";
import { getCachedCourseAccess, UNLOCK_UPDATED_EVENT } from "../services/unlockingService";
import {
  buildInterviewUrl,
  getRelatedGuidesForTopic,
  getRoleLabelForTopic,
  getTrackOverviewInfo,
  resolveTrackIdFromPathname,
} from "../utils/interviewParams";
import { BRAND_INFO } from "../data/seoContent";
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
 * Shared bottom conversion & topic-cluster shell mounted in App.jsx.
 * - On every track & module page (/learning/*, /courses/*): appends
 *   "Take a mock interview on this module" CTA + linked concepts, guides, and prefilled AI interview link.
 * - On all content pages (tracks, modules, concepts, guides): renders the
 *   dismissible mobile sticky practice bar after ~40% scroll with zero CLS.
 */
export default function ContentExperienceShell() {
  const { pathname } = useLocation();
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const pageType = inferPageType(cleanPath);

  const isTrackOrModule =
    pageType === "course_overview" || pageType === "course_module";
  const isStickyEligible =
    isTrackOrModule ||
    pageType === "concept_detail" ||
    pageType === "guide_article" ||
    pageType === "learning_hub";

  const trackId = resolveTrackIdFromPathname(cleanPath) || "ai-engineering";
  const roleLabel = getRoleLabelForTopic(trackId);
  const trackInfo = getTrackOverviewInfo(trackId);
  const guides = getRelatedGuidesForTopic(trackId);

  const pathSegments = cleanPath.split("/").filter(Boolean);
  const moduleSlug = pathSegments.length >= 3 ? pathSegments[2] : "";

  const [relatedConcepts, setRelatedConcepts] = useState([]);
  const [justCompletedModule, setJustCompletedModule] = useState(false);
  const completedCountRef = useRef({});

  useEffect(() => {
    if (!isTrackOrModule || typeof window === "undefined") return;

    const cached = getCachedCourseAccess(trackId);
    if (completedCountRef.current[trackId] === undefined) {
      completedCountRef.current[trackId] = Array.isArray(cached?.completedModuleIds)
        ? cached.completedModuleIds.length
        : null;
    }

    const handleUnlockUpdate = (event) => {
      const detail = event?.detail;
      if (!detail || detail.courseId !== trackId) return;
      const nextCount = Array.isArray(detail.data?.completedModuleIds)
        ? detail.data.completedModuleIds.length
        : 0;
      const prevCount = completedCountRef.current[trackId];
      completedCountRef.current[trackId] = nextCount;
      if (typeof prevCount === "number" && nextCount > prevCount) {
        setJustCompletedModule(true);
      }
    };

    window.addEventListener(UNLOCK_UPDATED_EVENT, handleUnlockUpdate);
    return () => window.removeEventListener(UNLOCK_UPDATED_EVENT, handleUnlockUpdate);
  }, [isTrackOrModule, trackId]);

  useEffect(() => {
    if (!isTrackOrModule) return;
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
        .slice(0, 4);
      setRelatedConcepts(list);
    });

    return () => {
      active = false;
    };
  }, [isTrackOrModule, trackId]);

  if (!isStickyEligible) {
    return null;
  }

  const aiLandingPrefillUrl = buildInterviewUrl({
    target: "/ai-interview",
    topic: moduleSlug || trackId,
    role: trackId,
  });

  return (
    <>
      {isTrackOrModule && (
        <section
          aria-label="Module practice and related study resources"
          className="bg-[#f6f4ee] border-t border-[#e7e3da] px-4 sm:px-6 md:px-12 py-8 sm:py-10"
        >
          <div className="mx-auto max-w-6xl space-y-6">
            <PracticeCTA
              topic={moduleSlug || trackId}
              role={trackId}
              ctaId="module_end_practice_cta"
              variant="module-end"
              label="Take a mock interview on this module"
            />

            {justCompletedModule && (
              <FeedbackInvitationBanner
                contextKey="module_completion"
                category="Courses and learning"
                entryPoint="module_completion"
                title="Nice work completing this module!"
                description="Was the explanation clear? Share quick feedback to help us improve this track."
                ctaLabel="Share Course Feedback"
                onDismissExtra={() => setJustCompletedModule(false)}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Linked Concept Deep Dives */}
              <div className="rounded-2xl border border-[#e7e3da] bg-white p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
                  <Layers size={13} />
                  <span>Related Concepts</span>
                </div>
                {relatedConcepts.length > 0 ? (
                  <ul className="space-y-2 text-xs">
                    {relatedConcepts.map((c) => (
                      <li key={c.route}>
                        <Link
                          to={c.route}
                          className="font-semibold text-stone-800 hover:text-[#ea580c] inline-flex items-center gap-1 transition"
                        >
                          <span>{c.title}</span>
                          <ArrowRight size={12} className="shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Reinforce core fundamentals across {BRAND_INFO.conceptCount} focused concept lessons.
                  </p>
                )}
                <Link
                  to="/concepts"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#ea580c] hover:underline pt-1"
                >
                  <span>Browse Concept Library</span>
                  <ArrowRight size={12} />
                </Link>
              </div>

              {/* Linked Preparation Guides */}
              <div className="rounded-2xl border border-[#e7e3da] bg-white p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
                  <BookOpen size={13} />
                  <span>Interview Playbooks</span>
                </div>
                <ul className="space-y-2 text-xs">
                  {guides.map((g) => (
                    <li key={g.slug}>
                      <Link
                        to={g.route}
                        className="font-semibold text-stone-800 hover:text-[#ea580c] inline-flex items-center gap-1 transition"
                      >
                        <span>{g.title}</span>
                        <ArrowRight size={12} className="shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/guides"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#ea580c] hover:underline pt-1"
                >
                  <span>Explore All Guides</span>
                  <ArrowRight size={12} />
                </Link>
              </div>

              {/* Topic-Prefilled AI Interview & Track Navigation */}
              <div className="rounded-2xl border border-[#e7e3da] bg-white p-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ea580c]">
                  <Compass size={13} />
                  <span>Track &amp; Mock Setup</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Practicing for <strong>{roleLabel}</strong> interviews? Launch AI questions pre-configured for{" "}
                  <strong>{trackInfo?.title || trackId}</strong>.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    to={aiLandingPrefillUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ea580c] hover:underline"
                  >
                    <Mic size={13} />
                    <span>Prefilled {trackInfo?.title || "AI"} Mock Guide</span>
                    <ArrowRight size={12} />
                  </Link>
                  {trackInfo?.route && (
                    <Link
                      to={trackInfo.route}
                      replace={pageType === "course_module"}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-[#ea580c]"
                    >
                      <span>Start module 1 — {trackInfo.title}</span>
                      <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <MobileStickyPracticeBar topic={moduleSlug || trackId} role={trackId} />
    </>
  );
}
