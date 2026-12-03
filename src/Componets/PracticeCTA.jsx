import React, { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Mic, X } from "lucide-react";
import TrackedLink from "./TrackedLink";
import { buildInterviewUrl, getRoleLabelForTopic } from "../utils/interviewParams";
import { getHeroCtaVariant } from "../services/ctaVariantService";

/**
 * Reusable contextual AI interview practice CTA for content pages:
 * - variant="card": Direct Definition / Guide Takeaways callout
 * - variant="inline-question": "Practice this question out loud with AI"
 * - variant="module-end": "Take a mock interview on this module"
 * - variant="hero": Primary 375px-first hero CTA pair
 */
export default function PracticeCTA({
  topic = "system-design",
  role = "",
  moduleId = "",
  question = "",
  label = "",
  ctaId = "contextual_practice_cta",
  variant = "card",
  secondaryTo = "/learning",
  secondaryLabel = "Browse free courses",
  showTrustCopy = true,
  className = "",
}) {
  const resolvedRole = role || topic || "general";
  const roleLabel = getRoleLabelForTopic(resolvedRole);
  const targetUrl = buildInterviewUrl({
    target: "/interview",
    topic,
    role: resolvedRole,
    moduleId,
    question,
  });

  if (variant === "inline-question") {
    return (
      <div className={`mt-3 flex flex-wrap items-center justify-between gap-2 ${className}`}>
        <TrackedLink
          ctaId={ctaId}
          ctaTopic={topic}
          ctaRole={roleLabel}
          to={targetUrl}
          className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/90 hover:bg-[#f97316] hover:text-white hover:border-[#f97316] px-3 py-1.5 text-xs font-bold text-[#ea580c] transition min-h-[36px]"
        >
          <Mic size={13} className="shrink-0" />
          <span>{label || "Practice this question out loud with AI"}</span>
          <ArrowRight size={12} className="shrink-0" />
        </TrackedLink>
        <span className="text-[11px] text-stone-400">Free Question 1 trial • Voice or text</span>
      </div>
    );
  }

  if (variant === "module-end") {
    return (
      <div
        className={`rounded-3xl bg-[#18181b] border border-stone-800 p-5 sm:p-7 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
      >
        <div className="space-y-1.5 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/15 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-orange-300">
            <Mic size={11} />
            <span>Apply What You Studied</span>
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            {label || "Take a mock interview on this module"}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            Test yourself aloud or by text on Question 1 immediately without logging in. Get an instant 1–10 rubric check.
          </p>
          {showTrustCopy && (
            <p className="text-[11px] text-stone-400">
              Free, no card needed • Voice or text-only • Audio stays off your permanent profile
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <TrackedLink
            ctaId={ctaId}
            ctaTopic={topic}
            ctaRole={roleLabel}
            to={targetUrl}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f97316] hover:bg-[#ea580c] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition active:scale-95 min-h-[44px]"
          >
            <Mic size={15} />
            <span>{label || "Take a mock interview on this module"}</span>
            <ArrowRight size={14} />
          </TrackedLink>
        </div>
      </div>
    );
  }

  if (variant === "hero") {
    const heroVariant = getHeroCtaVariant();
    return (
      <div className={`space-y-2.5 ${className}`}>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <TrackedLink
            ctaId={ctaId}
            ctaTopic={topic}
            ctaRole={roleLabel}
            to={targetUrl}
            className="inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-3 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition active:scale-95 min-h-[44px]"
          >
            <Mic size={15} />
            <span>{label || heroVariant.label}</span>
            <ArrowRight size={15} />
          </TrackedLink>

          {secondaryTo && (
            <TrackedLink
              ctaId={`${ctaId}_secondary`}
              ctaTopic={topic}
              ctaRole={roleLabel}
              to={secondaryTo}
              className="inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl border border-stone-300/70 bg-white/95 hover:border-orange-300 hover:text-[#ea580c] px-4 py-3 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-bold text-stone-800 transition min-h-[44px]"
            >
              <BookOpen size={15} className="text-[#f97316]" />
              <span>{secondaryLabel}</span>
            </TrackedLink>
          )}
        </div>
        {showTrustCopy && (
          <p className="text-[11px] sm:text-xs text-stone-400">
            {heroVariant.trustCopy}
          </p>
        )}
      </div>
    );
  }

  // Default: compact contextual callout card (e.g. under Direct Definition or Key Takeaways)
  return (
    <div
      className={`rounded-2xl border border-orange-200/90 bg-gradient-to-r from-orange-50 via-[#fbf9f4] to-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-2xs ${className}`}
    >
      <div className="space-y-1 min-w-0">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
          <Mic size={12} />
          <span>2-Min Mock Interview Practice</span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-[#18181b]">
          {label || "Ready to explain this out loud like in a real interview?"}
        </p>
        {showTrustCopy && (
          <p className="text-[11px] text-stone-500">
            Free, no card needed • Try Question 1 in voice or text mode before signing in
          </p>
        )}
      </div>

      <TrackedLink
        ctaId={ctaId}
        ctaTopic={topic}
        ctaRole={roleLabel}
        to={targetUrl}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition active:scale-95 shrink-0 min-h-[44px]"
      >
        <Mic size={14} />
        <span>Practice Free (2 min)</span>
        <ArrowRight size={13} />
      </TrackedLink>
    </div>
  );
}

/**
 * Dismissible mobile sticky practice bar appearing only after ~40% page scroll.
 * - Strictly mobile (< md), fixed positioning -> zero above-the-fold layout shift.
 * - Safe-area-inset-bottom padded + >= 44px touch targets (WCAG 2.5.5).
 * - Adds bottom body padding only while open on mobile so page footers aren't covered.
 */
export function MobileStickyPracticeBar({
  topic = "system-design",
  role = "",
  moduleId = "",
  ctaId = "mobile_sticky_practice_bar",
}) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem("prepspaces_sticky_cta_dismissed") === "1") {
        setDismissed(true);
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 240) return;
      const ratio = window.scrollY / docHeight;
      setVisible(ratio >= 0.4);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const isShown = visible && !dismissed;
    document.body.classList.toggle("pb-24", isShown);
    return () => {
      document.body.classList.remove("pb-24");
    };
  }, [visible, dismissed]);

  if (dismissed || !visible) return null;

  const targetUrl = buildInterviewUrl({
    target: "/interview",
    topic,
    role: role || topic,
    moduleId,
  });

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem("prepspaces_sticky_cta_dismissed", "1");
    } catch {
      // Ignore storage error
    }
  };

  return (
    <aside
      aria-label="Quick mock interview bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur-md px-3 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.08)] flex items-center justify-between gap-2"
    >
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold text-[#18181b] truncate">Free, no card needed</p>
        <p className="text-[10px] text-stone-500 truncate">Try Question 1 in voice or text</p>
      </div>

      <TrackedLink
        ctaId={ctaId}
        ctaTopic={topic}
        ctaRole={getRoleLabelForTopic(role || topic)}
        to={targetUrl}
        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] px-3.5 py-2 text-xs font-bold text-white shadow-sm shrink-0 min-h-[44px]"
      >
        <Mic size={14} />
        <span>Practice (2 min)</span>
      </TrackedLink>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss practice bar"
        className="inline-flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-800 shrink-0 min-w-[44px] min-h-[44px] cursor-pointer"
      >
        <X size={17} />
      </button>
    </aside>
  );
}
