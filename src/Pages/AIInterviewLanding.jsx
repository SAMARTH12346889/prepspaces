import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import TrackedLink from "../Componets/TrackedLink";
import SampleInterviewReport from "../Componets/SampleInterviewReport";
import { Disclosure, SectionHeader } from "../Componets/ui/DesignSystem";
import { RevealOnScroll } from "../Componets/ui/Motion";
import { buildInterviewUrl, parseInterviewPrefillParams } from "../utils/interviewParams";
import { PLATFORM_SESSION_CONFIG, PLATFORM_STATS } from "../utils/platformStats";
import { ArrowRight, Mic, MessageSquare, Clock, Layers } from "lucide-react";

const CATEGORY_GROUPS = [
  {
    title: "Core Engineering Tracks",
    description: "Deep mock interviews aligned with full PrepSpaces technical curricula.",
    items: [
      { label: "System Design", to: "/ai-interview/system-design" },
      { label: "AI Engineering", to: "/ai-interview/ai-engineering" },
      { label: "Operating Systems", to: "/ai-interview/operating-systems" },
      { label: "Computer Networks", to: "/ai-interview/computer-networks" },
      { label: "Cloud Computing", to: "/ai-interview/cloud-computing" },
      { label: "DevOps & SRE", to: "/ai-interview/devops" },
    ],
  },
  {
    title: "Roles & Coding",
    description: "Practice problem-solving explanations, debugging, and backend/frontend depth.",
    items: [
      { label: "Data Structures & Algorithms", to: "/ai-interview/specializations/data-structures-algorithms" },
      { label: "Software Engineer", to: "/ai-interview/software-engineer" },
      { label: "Backend Developer", to: "/ai-interview/backend-developer" },
      { label: "Frontend Developer", to: "/ai-interview/frontend-developer" },
      { label: "Data Engineer", to: "/ai-interview/data-engineering" },
      { label: "Machine Learning", to: "/ai-interview/machine-learning" },
    ],
  },
  {
    title: "Behavioral & Resume",
    description: "Rehearse communication clarity, ownership stories, and project deep-dives.",
    items: [
      { label: "Behavioral Interview", to: "/ai-interview/behavioral" },
      { label: "Resume-Based", to: "/ai-interview/resume-based" },
      { label: "HR & Culture Fit", to: "/ai-interview/hr-interview" },
      { label: "Cybersecurity", to: "/ai-interview/cybersecurity" },
    ],
  },
];

const INTERVIEW_FAQS = [
  {
    question: "What is free before signing in?",
    answer: `Your first question is free—no sign-up required. Sign in with Google or email afterward to save your progress and continue through the full ${PLATFORM_SESSION_CONFIG.defaultSprintQuestions}-question sprint (with an option to keep going up to ${PLATFORM_SESSION_CONFIG.keepGoingMinTotal}–${PLATFORM_SESSION_CONFIG.keepGoingMaxTotal} questions).`,
  },
  {
    question: "Do I need a microphone or webcam?",
    answer: "Only Voice/Video mode requires a microphone and camera check. Text mode needs no microphone or camera.",
  },
  {
    question: "How are answers evaluated and scored?",
    answer: "An AI language model evaluates each written or transcribed response across five rubric dimensions (0–4 each). Those dimension ratings are then aggregated with fixed weights into a 0–100 score.",
  },
  {
    question: "Are company-specific interviews official?",
    answer: "No. Company-focused practice pages are independent simulations built around publicly known hiring topics. PrepSpaces is not affiliated with or endorsed by Google, Amazon, or any listed employer.",
  },
  {
    question: "What if I want to study the material first?",
    answer: `All ${PLATFORM_STATS.trackCount} courses, ${PLATFORM_STATS.conceptCount} concept guides, and ${PLATFORM_STATS.guideCount} guides are open to read without signing in.`,
  },
];

export default function AIInterviewLanding() {
  const location = useLocation();
  const prefill = useMemo(
    () => parseInterviewPrefillParams(location.search || ""),
    [location.search]
  );

  const interviewStartUrl = useMemo(() => {
    if (!prefill.hasPrefill) return "/interview";
    return buildInterviewUrl({
      target: "/interview",
      topic: prefill.topic || prefill.courseId || "",
      role: prefill.role || "",
      course: prefill.courseId,
      moduleId: prefill.moduleId,
      level: prefill.level,
      mode: prefill.mode,
      question: prefill.promptFocusQuestion,
    });
  }, [prefill]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6 ps-page-enter">
        {/* Focused Practice Hero */}
        <section aria-labelledby="ai-interview-heading" className="pt-12 pb-12 sm:pt-16 sm:pb-16">
          <div className="max-w-[680px] space-y-5">
            <p className="ps-eyebrow">Practice</p>
            <h1 id="ai-interview-heading" className="ps-h1">
              AI mock interviews for software engineers
            </h1>
            <p className="ps-lead max-w-[60ch]">
              Choose a topic, difficulty level, and input mode. Answer realistic technical or behavioral questions and receive structured rubric feedback right away.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <TrackedLink
                ctaId="ai_interview_hero_start"
                to={interviewStartUrl}
                className="ps-btn ps-btn-primary"
              >
                <span>Start an Interview</span>
                <ArrowRight size={16} aria-hidden="true" />
              </TrackedLink>
              <Link to="/interviews" className="ps-btn ps-btn-secondary">
                Browse all {PLATFORM_STATS.interviewScenarioCount} categories
              </Link>
            </div>
            <p className="text-[13px] text-[#6B6B6B]">
              {PLATFORM_SESSION_CONFIG.guestAccessSummary}
            </p>
          </div>
        </section>

        {/* Session Options at a Glance (answers: mode, level, duration, what happens) */}
        <section
          aria-label="Interview session overview"
          className="border-y border-[#E5E5E5] py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
              <Mic size={15} className="text-[#FF6B2C]" aria-hidden="true" />
              <span>Voice mode</span>
            </div>
            <p className="text-[14px] text-[#555555] leading-[1.55]">
              Spoken questions with live transcription. Checks microphone and camera before starting.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
              <MessageSquare size={15} className="text-[#FF6B2C]" aria-hidden="true" />
              <span>Text mode</span>
            </div>
            <p className="text-[14px] text-[#555555] leading-[1.55]">
              Type answers directly at your keyboard. No microphone or camera required.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
              <Layers size={15} className="text-[#FF6B2C]" aria-hidden="true" />
              <span>Experience levels</span>
            </div>
            <p className="text-[14px] text-[#555555] leading-[1.55]">
              Tailored question depth from fresher and junior roles through senior and staff levels.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
              <Clock size={15} className="text-[#FF6B2C]" aria-hidden="true" />
              <span>Sprint length</span>
            </div>
            <p className="text-[14px] text-[#555555] leading-[1.55]">
              {PLATFORM_SESSION_CONFIG.defaultSprintQuestions}-question sprint ({PLATFORM_SESSION_CONFIG.questionTimeLimitSec}s/question), extendable up to {PLATFORM_SESSION_CONFIG.keepGoingMaxTotal} questions.
            </p>
          </div>
        </section>

        {/* Grouped Interview Discovery */}
        <section
          aria-labelledby="topics-heading"
          className="py-16 sm:py-20 space-y-10"
        >
          <SectionHeader
            id="topics-heading"
            eyebrow="Categories"
            title="Choose what to practice"
            description="Select a core track, role simulation, or behavioral format—or search the full directory."
            action={
              <Link
                to="/interviews"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#C2410C] hover:text-[#9A3412] whitespace-nowrap transition-colors"
              >
                <span>Open full directory ({PLATFORM_STATS.interviewScenarioCount})</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 border border-[#E5E5E5] rounded-xl bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#E5E5E5] overflow-hidden">
            {CATEGORY_GROUPS.map((group) => (
              <div key={group.title} className="p-6 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-[16px] font-semibold text-[#111111]">
                    {group.title}
                  </h3>
                  <p className="text-[13px] text-[#555555] leading-[1.5]">
                    {group.description}
                  </p>
                </div>

                <ul className="divide-y divide-[#E5E5E5] border-t border-[#E5E5E5]">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="group flex min-h-[42px] items-center justify-between gap-2 py-2.5 text-[14px] font-medium text-[#111111] hover:text-[#C2410C] transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowRight
                          size={14}
                          aria-hidden="true"
                          className="text-[#6B6B6B] group-hover:text-[#FF6B2C] shrink-0 transition-colors"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Clear Scoring Rubric Table */}
        <section
          aria-labelledby="scoring-heading"
          className="border-t border-[#E5E5E5] py-16 sm:py-20 space-y-6"
        >
          <SectionHeader
            id="scoring-heading"
            eyebrow="Evaluation"
            title="How answers are scored"
            description="Each response is evaluated across five dimensions rated 0–4, combined with fixed weights into a 0–100 score. Capture or network failures are excluded rather than scored as zero."
            action={
              <Link
                to="/guides/ai-mock-interview-scoring-rubric"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-semibold text-[#C2410C] hover:text-[#9A3412] whitespace-nowrap"
              >
                <span>Read scoring guide</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />

          <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-x-auto">
            <table className="w-full text-left text-[14px] border-collapse">
              <caption className="sr-only">PrepSpaces scoring dimensions and weights</caption>
              <thead className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                <tr>
                  <th scope="col" className="px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B]">
                    Dimension
                  </th>
                  <th scope="col" className="px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B]">
                    Weight
                  </th>
                  <th scope="col" className="px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B]">
                    Scale
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {PLATFORM_SESSION_CONFIG.scoringWeights.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-6 py-3.5 font-medium text-[#111111]">
                      {row.label}
                    </th>
                    <td className="px-6 py-3.5 text-[#555555] tabular-nums">
                      {row.weightLabel}
                    </td>
                    <td className="px-6 py-3.5 text-[#555555] tabular-nums">0–4</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Compact Sample Report Preview */}
        <div className="border-t border-[#E5E5E5] py-16 sm:py-20">
          <SampleInterviewReport
            ctaId="ai_interview_sample_report_cta"
            topic={prefill.topic || ""}
            role={prefill.role || ""}
          />
        </div>

        {/* FAQs */}
        <section aria-labelledby="ai-interview-faq" className="border-t border-[#E5E5E5] py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-2">
              <p className="ps-eyebrow">FAQ</p>
              <h2 id="ai-interview-faq" className="ps-h2">
                Frequently asked questions
              </h2>
            </div>
            <div className="lg:col-span-8 border-t border-[#E5E5E5]">
              {INTERVIEW_FAQS.map((faq) => (
                <Disclosure key={faq.question} title={faq.question}>
                  <p>{faq.answer}</p>
                </Disclosure>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-[#E5E5E5] py-16 sm:py-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-[54ch]">
            <h2 className="ps-h2">Start practicing today</h2>
            <p className="text-[15px] text-[#555555]">
              Pick a topic, answer by voice or text, and review your rubric feedback right away.
            </p>
          </div>
          <TrackedLink
            ctaId="ai_interview_footer_cta"
            to={interviewStartUrl}
            className="ps-btn ps-btn-primary shrink-0"
          >
            <span>Start an Interview</span>
            <ArrowRight size={16} aria-hidden="true" />
          </TrackedLink>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
