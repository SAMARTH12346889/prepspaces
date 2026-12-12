import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import TrackedLink from "./TrackedLink";
import AccordionPanel from "./AccordionPanel";
import SampleInterviewReport from "./SampleInterviewReport";
import { INTERVIEW_CATEGORY_ROUTES } from "../../backend/src/seo/urlRegistry.js";

const DIFFICULTY_BADGE_CLASSES = {
  Easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Hard: "bg-orange-50 text-[#c2410c] border-orange-200",
  Expert: "bg-zinc-900 text-amber-300 border-zinc-800",
};

function renderFormattedInline(text) {
  if (!text) return null;
  // Cleanly render inline code spans wrapped in single backticks without unsafe HTML injection
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[0.88em] text-zinc-900 border border-stone-200/80"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function AIInterviewSeoView({ page }) {
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const availableDifficulties = useMemo(() => {
    const order = ["Easy", "Medium", "Hard", "Expert"];
    const present = new Set((page?.questions || []).map((q) => q.difficulty).filter(Boolean));
    return ["All", ...order.filter((d) => present.has(d))];
  }, [page]);

  const visibleQuestions = useMemo(() => {
    const list = page?.questions || [];
    if (selectedDifficulty === "All") return list;
    return list.filter((q) => q.difficulty === selectedDifficulty);
  }, [page, selectedDifficulty]);

  if (!page) return null;

  const primaryRole = page.overview?.supportedRoles?.[0] || "Software Engineer";
  const roundSectionId = `${page.slug}-rounds-table`;
  const rubricSectionId = `${page.slug}-rubric-table`;

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-zinc-900 selection:bg-orange-200 selection:text-zinc-900">
      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[#e7e3da] bg-[#f6f4ee]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="PrepSpaces Home" className="shrink-0">
            <Logo size="sm" suffix="Interview" />
          </Link>

          <nav aria-label="Primary Interview Navigation" className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium">
            <Link
              to="/ai-interview"
              className="hidden sm:inline-block text-stone-600 hover:text-zinc-900 transition-colors"
            >
              All {INTERVIEW_CATEGORY_ROUTES.length} Interview Tracks
            </Link>
            <Link
              to="/guides"
              className="hidden md:inline-block text-stone-600 hover:text-zinc-900 transition-colors"
            >
              Study Guides
            </Link>
            <TrackedLink
              ctaId={`seo_header_cta_${page.slug}`}
              ctaTopic={page.shortTitle}
              ctaRole={primaryRole}
              to={page.internalLinks?.startPracticeUrl || "/interview"}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#18181b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ea580c] transition-colors shadow-2xs whitespace-nowrap"
            >
              <span>Practice</span>
              <span aria-hidden="true">→</span>
            </TrackedLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-7 sm:px-6 sm:py-10">
        {/* Accessible Breadcrumb Hierarchy */}
        <nav aria-label="Breadcrumb" className="text-xs text-stone-500">
          <ol className="flex flex-wrap items-center gap-y-1">
            {(page.breadcrumbs || []).map((crumb, idx) => {
              const isLast = idx === page.breadcrumbs.length - 1;
              return (
                <li key={crumb.path} className="inline-flex items-center">
                  {idx > 0 && (
                    <span aria-hidden="true" className="mx-1.5 text-stone-400">
                      /
                    </span>
                  )}
                  {isLast ? (
                    <Link
                      to={crumb.path}
                      aria-current="page"
                      className="font-semibold text-zinc-900 underline-offset-2 hover:underline"
                    >
                      {crumb.name}
                    </Link>
                  ) : (
                    <Link
                      to={crumb.path}
                      className="hover:text-[#ea580c] underline-offset-2 hover:underline transition-colors"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Hero + Direct Extractable AEO / GEO Answer Block */}
        <section
          aria-labelledby="seo-page-hero-title"
          className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-9 shadow-2xs"
        >
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider">
            <span className="rounded-full bg-orange-50 px-3 py-1 text-[#ea580c] border border-orange-200/80">
              {page.groupLabel}
            </span>
            {page.isModule && (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-stone-700 border border-stone-200">
                Deep Module Guide
              </span>
            )}
            {page.isCompany && (
              <span className="rounded-full bg-zinc-900 px-3 py-1 text-amber-300 border border-zinc-800">
                Independent Practice Simulation
              </span>
            )}
            <span className="rounded-full bg-[#f6f4ee] px-3 py-1 text-stone-600 border border-[#e7e3da]">
              Updated {page.lastUpdated}
            </span>
          </div>

          <h1
            id="seo-page-hero-title"
            className="mt-4 text-2xl sm:text-4xl font-bold tracking-tight text-zinc-950 leading-[1.15]"
          >
            {page.h1}
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-stone-500">
            Reviewed by <strong className="font-semibold text-stone-700">{page.reviewerAttribution}</strong>
            {page.bankQuestionCount ? ` · ${page.bankQuestionCount}+ calibrated practice prompts` : ""}
          </p>

          {/* Direct Extractable Answer Box (AEO Featured Snippet Target) */}
          <div className="mt-6 rounded-2xl border border-[#e7e3da] border-l-4 border-l-[#f97316] bg-[#faf8f4] p-5 sm:p-6">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
              Quick Interview Answer
            </div>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-zinc-800 font-medium">
              {renderFormattedInline(page.directAnswer)}
            </p>
            {Array.isArray(page.keyTakeaways) && page.keyTakeaways.length > 0 && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-xs sm:text-sm text-stone-700">
                {page.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ea580c]" />
                    <span>{renderFormattedInline(point)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Primary Action Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <TrackedLink
              ctaId={`seo_hero_start_practice_${page.slug}`}
              ctaTopic={page.shortTitle}
              ctaRole={primaryRole}
              to={page.internalLinks?.startPracticeUrl || "/interview"}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-5 py-3 text-sm font-semibold text-white hover:bg-[#c2410c] transition-colors shadow-xs"
            >
              <span>Start {page.shortTitle} AI Mock</span>
              <span aria-hidden="true">→</span>
            </TrackedLink>
            <a
              href="#top-questions"
              className="inline-flex items-center gap-2 rounded-xl border border-[#d6d0c4] bg-[#f6f4ee] px-4 py-3 text-sm font-semibold text-zinc-900 hover:bg-white transition-colors"
            >
              <span>Read Sample Q&amp;As ({page.questions?.length || 0})</span>
            </a>
            {page.internalLinks?.parentCategory && (
              <Link
                to={page.internalLinks.parentCategory.path}
                className="inline-flex items-center gap-1.5 rounded-xl border border-transparent px-3 py-3 text-xs sm:text-sm font-medium text-stone-600 hover:text-[#ea580c] transition-colors"
              >
                <span aria-hidden="true">←</span>
                <span>Back to {page.internalLinks.parentCategory.title}</span>
              </Link>
            )}
          </div>

          {page.isCompany && page.overview?.disclaimer && (
            <aside
              aria-label="Practice Simulation Independence Notice"
              className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-950"
            >
              <strong className="font-semibold">Independent Simulation Notice:</strong>{" "}
              {page.overview.disclaimer}
            </aside>
          )}
        </section>

        {/* Overview, Roles & 5-Level Prep Progression */}
        <section
          id="overview"
          aria-labelledby="overview-heading"
          className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs space-y-6"
        >
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
              Overview &amp; Expectations
            </span>
            <h2 id="overview-heading" className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
              What {page.shortTitle} Interviews Evaluate
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3 text-sm leading-relaxed text-stone-700">
            <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900">
                Core Definition
              </h3>
              <p className="mt-2">{renderFormattedInline(page.overview?.definition)}</p>
            </div>
            <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900">
                Why Evaluators Screen For It
              </h3>
              <p className="mt-2">{renderFormattedInline(page.overview?.whyImportant)}</p>
            </div>
            <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-900">
                Who Should Practice This
              </h3>
              <p className="mt-2">{renderFormattedInline(page.overview?.targetAudience)}</p>
            </div>
          </div>

          {page.overview?.hiringFocus && (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs sm:text-sm text-zinc-800">
              <strong className="font-semibold text-zinc-950">Observed Interview Signal Focus:</strong>{" "}
              {page.overview.hiringFocus}
            </div>
          )}

          {/* Deep Module Architecture & Common Mistakes (for Module Pages) */}
          {page.isModule && page.conceptDeepDive && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-[#e7e3da] bg-zinc-950 p-5 text-stone-200">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                  Deep Technical Mechanics
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed">
                  {renderFormattedInline(page.conceptDeepDive.mechanics)}
                </p>
                {page.conceptDeepDive.complexityOrTradeoffs && (
                  <p className="mt-3 border-t border-zinc-800 pt-3 text-xs leading-relaxed text-stone-300">
                    <strong className="text-white">Trade-Offs &amp; Scaling:</strong>{" "}
                    {renderFormattedInline(page.conceptDeepDive.complexityOrTradeoffs)}
                  </p>
                )}
                {page.conceptDeepDive.whenToUse && (
                  <p className="mt-2 text-xs leading-relaxed text-stone-300">
                    <strong className="text-white">When to Choose / Avoid:</strong>{" "}
                    {renderFormattedInline(page.conceptDeepDive.whenToUse)}
                  </p>
                )}
              </div>

              {Array.isArray(page.commonMistakes) && page.commonMistakes.length > 0 && (
                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-900">
                    Common Candidate Mistakes &amp; Red Flags
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-stone-700">
                    {page.commonMistakes.map((mistake, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span aria-hidden="true" className="font-bold text-rose-700">
                          !
                        </span>
                        <span>{renderFormattedInline(mistake)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Roles & Experience Tags */}
          <div className="flex flex-wrap gap-6 pt-1">
            {Array.isArray(page.overview?.supportedRoles) && page.overview.supportedRoles.length > 0 && (
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                  Targeted Engineering Roles
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {page.overview.supportedRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-[#e7e3da] bg-[#f6f4ee] px-3 py-1 text-xs font-medium text-zinc-800"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(page.overview?.experienceLevels) && page.overview.experienceLevels.length > 0 && (
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                  Calibrated Seniority Levels
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {page.overview.experienceLevels.map((lvl) => (
                    <span
                      key={lvl}
                      className="rounded-full border border-orange-200/70 bg-orange-50/60 px-3 py-1 text-xs font-medium text-[#9a3412]"
                    >
                      {lvl}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 5-Level Difficulty Progression */}
          {Array.isArray(page.prepLevels) && page.prepLevels.length > 0 && (
            <div className="pt-2">
              <h3 className="text-sm font-bold text-zinc-950">
                Progressive Difficulty Roadmap ({page.prepLevels.length} Levels)
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {page.prepLevels.map((lvl, idx) => (
                  <div
                    key={lvl.level || idx}
                    className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
                        {lvl.level}
                      </span>
                      <span className="text-[11px] font-mono text-stone-500">Stage {idx + 1}</span>
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm font-semibold text-zinc-900">
                      {lvl.focus}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {lvl.outcome}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Interview Rounds Breakdown (Accessible Responsive Table) */}
        {Array.isArray(page.roundsBreakdown) && page.roundsBreakdown.length > 0 && (
          <section
            id="rounds"
            aria-labelledby={roundSectionId}
            className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs"
          >
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
              Round-by-Round Format
            </span>
            <h2 id={roundSectionId} className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
              {page.shortTitle} Interview Rounds &amp; Evaluation Signals
            </h2>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby={roundSectionId}
              className="mt-5 overflow-x-auto rounded-2xl border border-[#e7e3da] focus:outline-2 focus:outline-[#ea580c]"
            >
              <table className="w-full min-w-[620px] border-collapse text-left text-xs sm:text-sm">
                <caption className="sr-only">
                  Breakdown of interview rounds, evaluation focus, and target competence signals for{" "}
                  {page.shortTitle}.
                </caption>
                <thead className="bg-[#f6f4ee] text-[11px] font-mono uppercase tracking-wider text-stone-600">
                  <tr>
                    <th scope="col" className="border-b border-[#e7e3da] px-4 py-3 font-bold">
                      Interview Round
                    </th>
                    <th scope="col" className="border-b border-[#e7e3da] px-4 py-3 font-bold">
                      Primary Technical &amp; Problem Focus
                    </th>
                    <th scope="col" className="border-b border-[#e7e3da] px-4 py-3 font-bold">
                      Hiring Signal Checked
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e3da]">
                  {page.roundsBreakdown.map((round, idx) => (
                    <tr key={round.roundId || idx} className="hover:bg-[#faf8f4]/70">
                      <th scope="row" className="px-4 py-3.5 font-semibold text-zinc-950 align-top">
                        {round.stage}
                      </th>
                      <td className="px-4 py-3.5 text-stone-700 align-top leading-relaxed">
                        {renderFormattedInline(round.focus)}
                      </td>
                      <td className="px-4 py-3.5 text-stone-600 align-top leading-relaxed">
                        {renderFormattedInline(round.targetSignal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Catalog Modules & Curated Child Guides (Categories & Companies) */}
        {!page.isModule && Array.isArray(page.modules) && page.modules.length > 0 && (
          <section
            id="modules"
            aria-labelledby="modules-heading"
            className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
                  Full Syllabus Outline
                </span>
                <h2 id="modules-heading" className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
                  Practice Modules in {page.shortTitle} ({page.modules.length} Modules)
                </h2>
              </div>
              <TrackedLink
                ctaId={`seo_modules_practice_all_${page.slug}`}
                ctaTopic={page.shortTitle}
                ctaRole={primaryRole}
                to={page.internalLinks?.startPracticeUrl || "/interview"}
                className="text-xs font-semibold text-[#ea580c] hover:underline"
              >
                Launch Comprehensive All-Module Mock →
              </TrackedLink>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {page.modules.map((mod) => (
                <article
                  key={mod.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4 hover:border-orange-300 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-zinc-950 leading-snug">{mod.title}</h3>
                      {mod.seoPath && (
                        <span className="shrink-0 rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#c2410c]">
                          Deep Guide
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{mod.description}</p>
                    {Array.isArray(mod.subtopics) && mod.subtopics.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {mod.subtopics.slice(0, 4).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-md border border-[#e7e3da] bg-white px-2 py-0.5 text-[11px] text-stone-600"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#e7e3da] pt-3 text-xs font-semibold">
                    <TrackedLink
                      ctaId={`seo_module_launch_${mod.id}`}
                      ctaTopic={mod.title}
                      ctaRole={primaryRole}
                      to={mod.practiceUrl}
                      className="text-[#ea580c] hover:text-[#9a3412]"
                    >
                      Practice Module →
                    </TrackedLink>
                    {mod.seoPath && (
                      <Link
                        to={mod.seoPath}
                        className="text-zinc-700 hover:text-zinc-950 underline-offset-2 hover:underline"
                      >
                        Read Study Guide
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Top Interview Questions & Sample Answers */}
        <section
          id="top-questions"
          aria-labelledby="questions-heading"
          className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
                Calibrated Questions &amp; Model Answers
              </span>
              <h2 id="questions-heading" className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
                Top {page.shortTitle} Interview Questions &amp; Explanations
              </h2>
            </div>

            <div role="group" aria-label="Filter sample questions by difficulty" className="flex flex-wrap gap-1.5">
              {availableDifficulties.map((diff) => {
                const active = selectedDifficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors border ${
                      active
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "bg-[#f6f4ee] text-stone-700 border-[#e7e3da] hover:border-zinc-400"
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-5">
            {visibleQuestions.map((q, idx) => {
              const badgeCls =
                DIFFICULTY_BADGE_CLASSES[q.difficulty] ||
                "bg-stone-100 text-stone-700 border-stone-200";
              const codeHeadingId = `${page.slug}-q-${idx}-code`;
              const basePracticeUrl = page.internalLinks?.startPracticeUrl || "/interview";
              const joinChar = basePracticeUrl.includes("?") ? "&" : "?";
              const questionPracticeUrl = `${basePracticeUrl}${joinChar}focus=${encodeURIComponent(
                q.question.slice(0, 140)
              )}`;

              return (
                <article
                  key={`${q.question.slice(0, 32)}-${idx}`}
                  className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-bold ${badgeCls}`}
                      >
                        {q.difficulty || "Core"}
                      </span>
                      <span className="text-xs font-mono text-stone-500">Question {idx + 1}</span>
                    </div>
                    <TrackedLink
                      ctaId={`seo_question_practice_${idx}`}
                      ctaTopic={page.shortTitle}
                      ctaRole={primaryRole}
                      to={questionPracticeUrl}
                      className="text-xs font-semibold text-[#ea580c] hover:underline"
                    >
                      Practice this live with AI →
                    </TrackedLink>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-zinc-950 leading-snug">
                    {renderFormattedInline(q.question)}
                  </h3>

                  <div className="rounded-xl border border-[#e7e3da] bg-white p-4">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                      Model Answer
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-800">
                      {renderFormattedInline(q.answer)}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 text-xs sm:text-sm leading-relaxed text-stone-700">
                    <div>
                      <div className="font-semibold text-zinc-900">Why Interviewers Ask This</div>
                      <p className="mt-1">{renderFormattedInline(q.explanation)}</p>
                    </div>
                    {q.practicalExample && (
                      <div>
                        <div className="font-semibold text-zinc-900">Practical Scenario / Trade-off</div>
                        <p className="mt-1">{renderFormattedInline(q.practicalExample)}</p>
                      </div>
                    )}
                  </div>

                  {(q.whatEvaluatorsTest || q.strongDemonstrates || (Array.isArray(q.commonMistakes) && q.commonMistakes.length > 0)) && (
                    <div className="grid gap-3 sm:grid-cols-2 text-xs leading-relaxed text-stone-700">
                      {q.whatEvaluatorsTest && (
                        <div className="rounded-xl border border-[#e7e3da] bg-white p-3.5">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-700">
                            What the Interviewer Tests
                          </div>
                          <p className="mt-1">{renderFormattedInline(q.whatEvaluatorsTest)}</p>
                        </div>
                      )}
                      {q.strongDemonstrates && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                            What a Strong Answer Demonstrates
                          </div>
                          <p className="mt-1">{renderFormattedInline(q.strongDemonstrates)}</p>
                        </div>
                      )}
                      {Array.isArray(q.commonMistakes) && q.commonMistakes.length > 0 && (
                        <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-3.5 sm:col-span-2">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-800">
                            Common Mistakes to Avoid
                          </div>
                          <ul className="mt-1.5 list-disc pl-4 space-y-1">
                            {q.commonMistakes.map((cm, cIdx) => (
                              <li key={cIdx}>{renderFormattedInline(cm)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {q.answerComparison && (q.answerComparison.weak || q.answerComparison.strong) && (
                    <div className="grid gap-3 sm:grid-cols-2 text-xs leading-relaxed">
                      {q.answerComparison.weak && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 text-stone-700">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-800">
                            Weak Answer (Illustrative ~1–2 / 4)
                          </div>
                          <p className="mt-1">{renderFormattedInline(q.answerComparison.weak)}</p>
                        </div>
                      )}
                      {q.answerComparison.strong && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-stone-700">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                            Strong Answer (Illustrative 4 / 4)
                          </div>
                          <p className="mt-1">{renderFormattedInline(q.answerComparison.strong)}</p>
                        </div>
                      )}
                      {q.answerComparison.whyStrongWins && (
                        <div className="sm:col-span-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-stone-700">
                          <strong className="font-semibold text-zinc-900">Why the Strong Answer Wins:</strong>{" "}
                          {renderFormattedInline(q.answerComparison.whyStrongWins)}
                        </div>
                      )}
                    </div>
                  )}

                  {q.codeExample?.code && (
                    <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 text-stone-100">
                      <div
                        id={codeHeadingId}
                        className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-2 text-[11px] font-mono text-stone-300"
                      >
                        <span>{q.codeExample.title || "Reference Example"}</span>
                        <span className="uppercase text-amber-300">
                          {q.codeExample.language || "code"}
                        </span>
                      </div>
                      <pre
                        tabIndex={0}
                        role="region"
                        aria-labelledby={codeHeadingId}
                        className="overflow-x-auto p-4 text-xs leading-relaxed font-mono focus:outline-2 focus:outline-[#f97316]"
                      >
                        <code>{q.codeExample.code}</code>
                      </pre>
                    </div>
                  )}

                  {Array.isArray(q.followUps) && q.followUps.length > 0 && (
                    <div className="border-t border-[#e7e3da] pt-3">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500">
                        Likely AI Follow-Up Probes
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-stone-700">
                        {q.followUps.map((fu, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <span aria-hidden="true" className="text-[#ea580c]">
                              ↳
                            </span>
                            <span>{renderFormattedInline(fu)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* How PrepSpaces AI Mock & Scoring Works */}
        <section
          id="mock-guide"
          aria-labelledby={rubricSectionId}
          className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs space-y-6"
        >
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
              PrepSpaces AI Evaluation Methodology
            </span>
            <h2 id={rubricSectionId} className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
              How {page.shortTitle} AI Mock Interviews Are Scored
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-xs sm:text-sm">
            <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4">
              <div className="font-mono text-[11px] font-bold uppercase text-stone-500">Session Structure</div>
              <p className="mt-1.5 font-medium text-zinc-900">{page.mockInterviewGuide?.sessionFormat}</p>
            </div>
            <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4">
              <div className="font-mono text-[11px] font-bold uppercase text-stone-500">Guest Access</div>
              <p className="mt-1.5 font-medium text-zinc-900">{page.mockInterviewGuide?.guestTrial}</p>
            </div>
            <div className="rounded-2xl border border-[#e7e3da] bg-[#faf8f4] p-4">
              <div className="font-mono text-[11px] font-bold uppercase text-stone-500">Voice &amp; Text Modes</div>
              <p className="mt-1.5 font-medium text-zinc-900">{page.mockInterviewGuide?.modalities}</p>
            </div>
          </div>

          <p className="rounded-2xl border border-orange-200/70 bg-orange-50/50 px-4 py-3 text-xs sm:text-sm text-zinc-800">
            <strong className="font-semibold text-[#9a3412]">Preparation Tip:</strong>{" "}
            {renderFormattedInline(page.mockInterviewGuide?.practiceTip)}
          </p>

          {Array.isArray(page.mockInterviewGuide?.rubricItems) && (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby={rubricSectionId}
              className="overflow-x-auto rounded-2xl border border-[#e7e3da] focus:outline-2 focus:outline-[#ea580c]"
            >
              <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                <caption className="sr-only">
                  PrepSpaces evaluation rubric axes and 0–100 (0–4) scoring criteria for {page.shortTitle}.
                </caption>
                <thead className="bg-[#f6f4ee] text-[11px] font-mono uppercase tracking-wider text-stone-600">
                  <tr>
                    <th scope="col" className="border-b border-[#e7e3da] px-4 py-3 font-bold">
                      Rubric Criterion
                    </th>
                    <th scope="col" className="border-b border-[#e7e3da] px-4 py-3 font-bold">
                      Scale
                    </th>
                    <th scope="col" className="border-b border-[#e7e3da] px-4 py-3 font-bold">
                      What Scores 3–4 (75–100%)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e7e3da]">
                  {page.mockInterviewGuide.rubricItems.map((item) => (
                    <tr key={item.key} className="hover:bg-[#faf8f4]/70">
                      <th scope="row" className="px-4 py-3 font-semibold text-zinc-950">
                        {item.label}
                      </th>
                      <td className="px-4 py-3 font-mono text-stone-600 whitespace-nowrap">
                        {item.scale}
                      </td>
                      <td className="px-4 py-3 text-stone-700 leading-relaxed">
                        {item.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {page.mockInterviewGuide?.nonAffiliationNote && (
            <p className="text-xs text-stone-500">
              {page.mockInterviewGuide.nonAffiliationNote}
            </p>
          )}
        </section>

        {/* Interactive Sample Evaluation Report Preview */}
        <section aria-label="Sample AI Evaluation Report">
          <SampleInterviewReport
            topic={page.shortTitle}
            role={primaryRole}
            ctaId={`seo_sample_report_${page.slug}`}
          />
        </section>

        {/* Frequently Asked Questions (Searchable via hidden="until-found") */}
        {Array.isArray(page.faqs) && page.faqs.length > 0 && (
          <section
            id="faq"
            aria-labelledby="seo-faq-heading"
            className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs"
          >
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
              Candidate FAQs
            </span>
            <h2 id="seo-faq-heading" className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
              Frequently Asked Questions About {page.shortTitle} Interviews
            </h2>

            <div className="mt-5 divide-y divide-[#e7e3da]">
              {page.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                const panelId = `${page.slug}-faq-panel-${idx}`;
                return (
                  <div key={idx} className="py-4 first:pt-1 last:pb-1">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        className="flex w-full items-start justify-between gap-4 text-left text-sm sm:text-base font-semibold text-zinc-950 hover:text-[#ea580c] transition-colors"
                      >
                        <span>{faq.question}</span>
                        <span
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 font-mono text-base text-stone-500"
                        >
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                    </h3>
                    <AccordionPanel
                      id={panelId}
                      isOpen={isOpen}
                      onMatch={() => setOpenFaqIndex(idx)}
                      className="mt-2.5 text-xs sm:text-sm leading-relaxed text-stone-600 pr-6"
                    >
                      <p>{renderFormattedInline(faq.answer)}</p>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Internal Linking Mesh + Authoritative Official References */}
        <section
          id="related"
          aria-labelledby="related-heading"
          className="rounded-3xl border border-[#e7e3da] bg-white p-6 sm:p-8 shadow-2xs space-y-6"
        >
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#ea580c]">
              Continue Preparation
            </span>
            <h2 id="related-heading" className="mt-1 text-xl sm:text-2xl font-bold text-zinc-950">
              Related Interview Tracks, Study Modules &amp; Official References
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Related Interviews */}
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                Related Interview Practice Tracks
              </h3>
              <ul className="mt-3 space-y-2">
                {page.internalLinks?.parentCategory && (
                  <li>
                    <Link
                      to={page.internalLinks.parentCategory.path}
                      className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-zinc-900 hover:bg-orange-100/70 transition-colors"
                    >
                      <span>Parent Track: {page.internalLinks.parentCategory.title}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                )}
                {(page.internalLinks?.relatedInterviews || []).map((rel) => (
                  <li key={rel.path}>
                    <Link
                      to={rel.path}
                      className="flex items-center justify-between rounded-xl border border-[#e7e3da] bg-[#faf8f4] px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-800 hover:border-orange-300 hover:text-[#ea580c] transition-colors"
                    >
                      <span>{rel.shortTitle}</span>
                      <span className="text-[11px] font-mono text-stone-500">{rel.groupLabel}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Study Concepts, Guides & Official Docs */}
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                  PrepSpaces Study Resources
                </h3>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                  {page.internalLinks?.courseRoute && (
                    <li>
                      <Link
                        to={page.internalLinks.courseRoute}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#ea580c] hover:underline"
                      >
                        <span>Open Structured PrepSpaces Course Track</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  )}
                  {page.internalLinks?.conceptRoute && (
                    <li>
                      <Link
                        to={page.internalLinks.conceptRoute}
                        className="inline-flex items-center gap-1.5 font-medium text-zinc-800 hover:text-[#ea580c] hover:underline"
                      >
                        <span>Review Concept Deep-Dive Article</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  )}
                  {page.internalLinks?.conceptHubRoute && (
                    <li>
                      <Link
                        to={page.internalLinks.conceptHubRoute}
                        className="inline-flex items-center gap-1.5 font-medium text-zinc-800 hover:text-[#ea580c] hover:underline"
                      >
                        <span>Browse Concept Study Notes Hub</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  )}
                  {(page.internalLinks?.guideRoutes || []).map((guidePath) => (
                    <li key={guidePath}>
                      <Link
                        to={guidePath}
                        className="inline-flex items-center gap-1.5 font-medium text-zinc-700 hover:text-[#ea580c] hover:underline"
                      >
                        <span>
                          Guide:{" "}
                          {guidePath
                            .replace("/guides/", "")
                            .replace(/-/g, " ")
                            .replace(/\b\w/g, (c) => c.toUpperCase())}
                        </span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {Array.isArray(page.authoritativeSources) && page.authoritativeSources.length > 0 && (
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                    Primary &amp; Official Documentation Sources
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {page.authoritativeSources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-stone-700 underline decoration-stone-300 underline-offset-2 hover:text-[#ea580c] hover:decoration-[#ea580c]"
                        >
                          {src.label} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t border-[#e7e3da] bg-zinc-950 py-10 text-stone-400">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="text-sm font-bold text-white">PrepSpaces AI Interview Platform</div>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-stone-400">
              Voice-enabled technical &amp; behavioral mock interviews across {INTERVIEW_CATEGORY_ROUTES.length}+ categories and
              company simulations with structured 0–100 (0–4) rubric feedback.
              {page.isCompany
                ? ` Company tracks are independent simulations not endorsed by ${page.shortTitle}.`
                : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-stone-300">
            <Link to="/ai-interview" className="hover:text-white">
              All Interview Categories
            </Link>
            <Link to="/guides" className="hover:text-white">
              Interview Guides
            </Link>
            <Link to="/about" className="hover:text-white">
              Methodology
            </Link>
            <Link to="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
