import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import InterviewProductDemo from "../Componets/home/InterviewProductDemo";
import InterviewReportPreview from "../Componets/home/InterviewReportPreview";
import TrackedLink from "../Componets/TrackedLink";
import { Disclosure, SectionHeader } from "../Componets/ui/DesignSystem";
import { AnimatedNumber, RevealOnScroll } from "../Componets/ui/Motion";
import { getSynchronousInitialProgress, PROGRESS_UPDATED_EVENT } from "../services/progressService";
import { getPendingGuestInterview } from "../services/interviewGuestService";
import { PLATFORM_SESSION_CONFIG, PLATFORM_STATS } from "../utils/platformStats";
import { ArrowRight } from "lucide-react";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Select a topic and level",
    detail: "Choose a technical track, role, or behavioral round, then set your experience level and input mode.",
  },
  {
    num: "02",
    title: "Answer by voice or text",
    detail: "Speak using Voice mode with live transcription, or type in Text mode with no microphone or camera needed.",
  },
  {
    num: "03",
    title: "Review gaps and study next",
    detail: "Inspect rubric scores, missed concepts, and stronger sample answers tied directly to free course lessons.",
  },
];

const SELECTED_CATEGORIES = [
  {
    title: "System Design",
    description: "Caching, databases, sharding, queues, and reliability trade-offs.",
    interviewTo: "/ai-interview/system-design",
    courseTo: "/learning/system-design",
  },
  {
    title: "AI Engineering",
    description: "Transformers, LLMs, RAG pipelines, fine-tuning, and evaluation.",
    interviewTo: "/ai-interview/ai-engineering",
    courseTo: "/learning/ai",
  },
  {
    title: "Operating Systems",
    description: "Processes, threads, CPU scheduling, virtual memory, and concurrency.",
    interviewTo: "/ai-interview/operating-systems",
    courseTo: "/learning/os",
  },
  {
    title: "Computer Networks",
    description: "TCP/UDP, HTTP/3, DNS, TLS, routing, and packet diagnostics.",
    interviewTo: "/ai-interview/computer-networks",
    courseTo: "/learning/networks",
  },
  {
    title: "Data Structures & Algorithms",
    description: "Explain approaches, time and space complexity, and edge cases clearly.",
    interviewTo: "/ai-interview/specializations/data-structures-algorithms",
    courseTo: null,
  },
  {
    title: "Behavioral",
    description: "Structure answers around ownership, trade-offs, conflict, and measurable impact.",
    interviewTo: "/ai-interview/behavioral",
    courseTo: null,
  },
];

const PLATFORM_SCOPE = [
  {
    value: `${PLATFORM_STATS.trackCount}`,
    label: "Engineering courses",
    detail: `${PLATFORM_STATS.moduleCount} structured modules`,
  },
  {
    value: `${PLATFORM_STATS.interviewTrackCount}`,
    label: "Mock interview tracks",
    detail: `${PLATFORM_STATS.interviewModuleCount} interview modules`,
  },
  {
    value: `${PLATFORM_STATS.interviewScenarioCount}+`,
    label: "Practice categories",
    detail: "Roles, languages & company simulations",
  },
  {
    value: `${PLATFORM_STATS.conceptCount}`,
    label: "Concept guides",
    detail: `Plus ${PLATFORM_STATS.guideCount} prep playbooks`,
  },
];

const HOME_FAQS = [
  {
    question: "What is free and what requires an account?",
    answer: `All ${PLATFORM_STATS.trackCount} courses, ${PLATFORM_STATS.conceptCount} concept guides, and ${PLATFORM_STATS.guideCount} prep guides are free to read without signing in. You can also try your first mock interview question free without an account; sign in afterward to save progress and continue.`,
  },
  {
    question: "Do I need a microphone or webcam?",
    answer: "Voice/Video mode checks your microphone and camera before starting. If you prefer to type, switch to Text mode—no microphone or camera is required.",
  },
  {
    question: "How long is a mock interview?",
    answer: `A standard sprint includes ${PLATFORM_SESSION_CONFIG.defaultSprintQuestions} questions with up to ${PLATFORM_SESSION_CONFIG.questionTimeLimitSec} seconds per question. You can continue up to ${PLATFORM_SESSION_CONFIG.keepGoingMinTotal}–${PLATFORM_SESSION_CONFIG.keepGoingMaxTotal} questions depending on experience level.`,
  },
  {
    question: "Are company-specific interviews official?",
    answer: "No. Company-focused practice pages are independent simulations built around publicly known engineering hiring topics. PrepSpaces is not affiliated with or endorsed by any listed employer.",
  },
];

export default function Landingpage() {
  const [resumeBanner, setResumeBanner] = useState(null);

  useEffect(() => {
    const syncResume = () => {
      try {
        const pendingGuest = getPendingGuestInterview();
        if (pendingGuest?.sessionId) {
          setResumeBanner({
            title: "Resume your mock interview",
            subtitle: "Your first answer is saved. Continue to finish your session.",
            to: "/interview?resumeGuest=1",
            ctaLabel: "Resume interview",
          });
          return;
        }
        const localData = getSynchronousInitialProgress();
        const recent = localData?.summary?.recentlyStudied;
        if (recent) {
          const cleanModuleName = String(recent.currentModuleName || recent.title || "").replace(/^\d+\.\s*/, "");
          setResumeBanner({
            title: `Continue learning: ${cleanModuleName}`,
            subtitle: `${recent.title} · ${recent.completedModules} of ${recent.totalModules} modules completed`,
            to: recent.currentModuleRoute || recent.route,
            ctaLabel: "Continue course",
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

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6">
        {/* 1. Hero — Clear single purpose, crisp staggered entrance */}
        <section
          aria-labelledby="hero-heading"
          className="pt-14 pb-12 sm:pt-20 sm:pb-16"
        >
          <div className="max-w-[700px] space-y-5">
            <p
              className="ps-hero-stagger inline-flex items-center gap-2 text-[13px] font-medium text-[#555555]"
              style={{ "--ps-stagger-delay": "0ms" }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] ps-live-dot" aria-hidden="true" />
              <span>AI mock interviews and engineering courses</span>
            </p>

            <h1
              id="hero-heading"
              className="ps-display ps-hero-stagger"
              style={{ "--ps-stagger-delay": "50ms" }}
            >
              Practice engineering interviews with clear, structured feedback.
            </h1>

            <p
              className="ps-lead max-w-[58ch] ps-hero-stagger"
              style={{ "--ps-stagger-delay": "100ms" }}
            >
              Answer realistic technical questions by voice or text, inspect rubric-based scoring on what you missed, and study the exact concepts to improve.
            </p>

            <div
              className="flex flex-wrap items-center gap-3 pt-2 ps-hero-stagger"
              style={{ "--ps-stagger-delay": "150ms" }}
            >
              <TrackedLink
                ctaId="home_hero_start_interview"
                to="/interview"
                className="ps-btn ps-btn-primary group"
              >
                <span>Start an Interview</span>
                <ArrowRight size={16} className="ps-arrow-nudge" aria-hidden="true" />
              </TrackedLink>

              <Link to="/learning" className="ps-btn ps-btn-secondary">
                Explore Courses
              </Link>
            </div>

            <p
              className="text-[13px] text-[#555555] ps-hero-stagger"
              style={{ "--ps-stagger-delay": "190ms" }}
            >
              Try Question 1 free with no sign-up. Text mode works without a microphone or camera.
            </p>
          </div>
        </section>

        {/* Returning users resume prompt (preserved functionality) */}
        {resumeBanner && (
          <section
            aria-label="Continue where you left off"
            className="mb-10 rounded-xl border border-[#E5E5E5] bg-white px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(17,17,17,0.03)] ps-card-interactive"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-[15px] font-semibold text-[#111111] sm:truncate">
                {resumeBanner.title}
              </p>
              <p className="text-[13px] text-[#555555] sm:truncate tabular-nums">
                {resumeBanner.subtitle}
              </p>
            </div>
            <Link to={resumeBanner.to} className="group ps-btn ps-btn-secondary ps-btn-sm shrink-0">
              <span>{resumeBanner.ctaLabel}</span>
              <ArrowRight size={14} className="ps-arrow-nudge" aria-hidden="true" />
            </Link>
          </section>
        )}

        {/* 2. Actual Product Preview — Interactive Interview Room */}
        <div
          className="pb-16 sm:pb-24 ps-hero-stagger"
          style={{ "--ps-stagger-delay": "220ms" }}
        >
          <InterviewProductDemo />
        </div>

        {/* 3. How PrepSpaces Works — Open canvas, hairline rules, staggered scroll reveal */}
        <RevealOnScroll
          as="section"
          aria-labelledby="how-it-works-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 space-y-10"
        >
          <SectionHeader
            id="how-it-works-heading"
            eyebrow="Workflow"
            title="How PrepSpaces works"
            description="One focused loop from practicing out loud to closing real knowledge gaps."
          />

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 list-none p-0 m-0">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <RevealOnScroll
                as="li"
                key={step.num}
                delay={idx * 70}
                className="border-t border-[#E5E5E5] pt-5 space-y-2.5"
              >
                <span className="text-[13px] font-semibold tabular-nums text-[#C2410C]">
                  {step.num}
                </span>
                <h3 className="text-[18px] font-semibold text-[#111111] leading-snug tracking-[-0.01em]">
                  {step.title}
                </h3>
                <p className="text-[15px] text-[#555555] leading-[1.6]">
                  {step.detail}
                </p>
              </RevealOnScroll>
            ))}
          </ol>
        </RevealOnScroll>

        {/* 4. AI Interviews & Engineering Courses — Two clear product pillars */}
        <RevealOnScroll
          as="section"
          aria-labelledby="platform-pillars-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 space-y-10"
        >
          <SectionHeader
            id="platform-pillars-heading"
            eyebrow="Platform"
            title="Built for both practice and depth"
            description="Combine timed interview simulations with structured fundamentals in one workspace."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 border border-[#E5E5E5] rounded-xl bg-white divide-y md:divide-y-0 md:divide-x divide-[#E5E5E5] overflow-hidden shadow-[0_1px_2px_rgba(17,17,17,0.03)]">
            <div className="p-6 sm:p-8 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <p className="ps-eyebrow">Practice</p>
                <h3 className="text-[22px] font-bold text-[#111111] tracking-[-0.02em]">
                  AI Mock Interviews
                </h3>
                <p className="text-[15px] text-[#555555] leading-[1.6]">
                  Simulate technical, coding, system design, behavioral, and resume-based interviews. Choose Voice mode or keyboard-only Text mode, and practice at your exact experience level.
                </p>
                <ul className="pt-2 space-y-2 text-[14px] text-[#111111]">
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
                    <span>{PLATFORM_STATS.interviewTrackCount} core tracks and {PLATFORM_STATS.interviewScenarioCount}+ topic categories</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
                    <span>Resume and job-description aware questions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shrink-0" aria-hidden="true" />
                    <span>Five-part rubric report after every session</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E5E5E5]">
                <Link
                  to="/ai-interview"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#111111] hover:text-[#C2410C] transition-colors"
                >
                  <span>Explore AI Interviews</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link
                  to="/interviews"
                  className="inline-flex min-h-[40px] items-center text-[14px] font-medium text-[#555555] hover:text-[#111111] transition-colors"
                >
                  Browse categories
                </Link>
              </div>
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <p className="ps-eyebrow">Learn</p>
                <h3 className="text-[22px] font-bold text-[#111111] tracking-[-0.02em]">
                  Engineering Courses &amp; Guides
                </h3>
                <p className="text-[15px] text-[#555555] leading-[1.6]">
                  Study the systems, cloud, AI, data, and web fundamentals behind every interview question. Every course, concept lesson, and guide is free to read with no sign-in required.
                </p>
                <ul className="pt-2 space-y-2 text-[14px] text-[#111111]">
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#111111] shrink-0" aria-hidden="true" />
                    <span>{PLATFORM_STATS.trackCount} full courses spanning {PLATFORM_STATS.moduleCount} modules</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#111111] shrink-0" aria-hidden="true" />
                    <span>{PLATFORM_STATS.conceptCount} concise concept reference guides</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#111111] shrink-0" aria-hidden="true" />
                    <span>{PLATFORM_STATS.guideCount} preparation playbooks and rubrics</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E5E5E5]">
                <Link
                  to="/learning"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#111111] hover:text-[#C2410C] transition-colors"
                >
                  <span>Browse Courses</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link
                  to="/concepts"
                  className="inline-flex min-h-[40px] items-center text-[14px] font-medium text-[#555555] hover:text-[#111111] transition-colors"
                >
                  Concepts
                </Link>
                <Link
                  to="/guides"
                  className="inline-flex min-h-[40px] items-center text-[14px] font-medium text-[#555555] hover:text-[#111111] transition-colors"
                >
                  Guides
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* 5. Sample Interview Report Preview (5 real sections) */}
        <RevealOnScroll
          as="section"
          aria-labelledby="sample-report-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 space-y-8"
        >
          <SectionHeader
            id="sample-report-heading"
            eyebrow="Feedback"
            title="Actionable evaluation after every session"
            description="Explore all five sections generated from each completed mock interview—from criterion scores to a linked study plan."
          />

          <InterviewReportPreview />
        </RevealOnScroll>

        {/* 6. Selected Categories — Editorial hairline index (no repetitive card grid) */}
        <RevealOnScroll
          as="section"
          aria-labelledby="categories-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 space-y-8"
        >
          <SectionHeader
            id="categories-heading"
            eyebrow="Topics"
            title="Selected interview & learning areas"
            description="Start with core engineering disciplines, or explore the full directory of roles, languages, and company simulations."
            action={
              <Link
                to="/interviews"
                className="group inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors whitespace-nowrap"
              >
                <span>All interview categories</span>
                <ArrowRight size={15} className="ps-arrow-nudge" aria-hidden="true" />
              </Link>
            }
          />

          <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5]">
            {SELECTED_CATEGORIES.map((item) => (
              <div
                key={item.title}
                className="group py-5 px-2 -mx-2 rounded-lg grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline hover:bg-[#F4F4F5]/60 transition-colors"
              >
                <div className="md:col-span-4">
                  <Link
                    to={item.interviewTo}
                    className="text-[16px] font-semibold text-[#111111] group-hover:text-[#C2410C] transition-colors"
                  >
                    {item.title}
                  </Link>
                </div>
                <p className="md:col-span-5 text-[14px] sm:text-[15px] text-[#555555] leading-[1.55]">
                  {item.description}
                </p>
                <div className="md:col-span-3 flex items-center md:justify-end gap-4 text-[13px] font-semibold">
                  <Link
                    to={item.interviewTo}
                    className="inline-flex items-center gap-1 text-[#111111] hover:text-[#C2410C] transition-colors whitespace-nowrap"
                  >
                    <span>Practice</span>
                    <ArrowRight size={13} className="ps-arrow-nudge" aria-hidden="true" />
                  </Link>
                  {item.courseTo && (
                    <Link
                      to={item.courseTo}
                      className="text-[#555555] hover:text-[#111111] transition-colors whitespace-nowrap"
                    >
                      Course
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        {/* 7. Trust & Platform Information */}
        <RevealOnScroll
          as="section"
          aria-labelledby="platform-info-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 space-y-10"
        >
          <SectionHeader
            id="platform-info-heading"
            eyebrow="Transparency"
            title="Clear scope, honest evaluation"
            description="Every figure below reflects live repository content. Reading materials stay open and free."
            action={
              <Link
                to="/about"
                className="group inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#111111] hover:text-[#C2410C] transition-colors whitespace-nowrap"
              >
                <span>About PrepSpaces</span>
                <ArrowRight size={15} className="ps-arrow-nudge" aria-hidden="true" />
              </Link>
            }
          />

          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 border-y border-[#E5E5E5] py-8">
            {PLATFORM_SCOPE.map((item) => (
              <div key={item.label} className="space-y-1">
                <dd className="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] tabular-nums text-[#111111] leading-none">
                  <AnimatedNumber value={item.value} />
                </dd>
                <dt className="text-[14px] font-semibold text-[#111111] pt-1">
                  {item.label}
                </dt>
                <p className="text-[13px] text-[#6B6B6B] leading-snug">
                  {item.detail}
                </p>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-[14px] text-[#555555] leading-[1.6]">
            <div>
              <h3 className="font-semibold text-[#111111] mb-1">No hardware barrier</h3>
              <p>Switch freely between Voice/Video mode and keyboard-only Text mode with no mic or webcam needed.</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111111] mb-1">Transparent 0–100 rubric</h3>
              <p>Answers are scored across five weighted criteria: accuracy, reasoning, depth, practicality, and clarity.</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111111] mb-1">Independent platform</h3>
              <p>Company-focused practice pages are independent simulations, not affiliated with any listed employer.</p>
            </div>
          </div>
        </RevealOnScroll>

        {/* 8. Concise FAQ */}
        <RevealOnScroll
          as="section"
          aria-labelledby="faq-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-2">
              <p className="ps-eyebrow">FAQ</p>
              <h2 id="faq-heading" className="ps-h2">
                Common questions
              </h2>
              <p className="text-[14px] text-[#555555] leading-[1.6]">
                Quick details on pricing, modes, and interview length.
              </p>
            </div>

            <div className="lg:col-span-8 border-t border-[#E5E5E5]">
              {HOME_FAQS.map((faq) => (
                <Disclosure key={faq.question} title={faq.question}>
                  <p>{faq.answer}</p>
                </Disclosure>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* 9. Final CTA */}
        <RevealOnScroll
          as="section"
          aria-labelledby="final-cta-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-[54ch]">
            <h2 id="final-cta-heading" className="ps-h2">
              Ready to practice your next answer?
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#555555] leading-[1.6]">
              Try Question 1 free with no account required, or start reading any engineering course.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <TrackedLink
              ctaId="home_final_cta_start"
              to="/interview"
              className="ps-btn ps-btn-primary group"
            >
              <span>Start an Interview</span>
              <ArrowRight size={16} className="ps-arrow-nudge" aria-hidden="true" />
            </TrackedLink>
            <Link to="/learning" className="ps-btn ps-btn-secondary">
              Explore Courses
            </Link>
          </div>
        </RevealOnScroll>
      </main>

      <SiteFooter />
    </div>
  );
}
