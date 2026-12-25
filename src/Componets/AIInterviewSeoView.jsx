import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import TrackedLink from "./TrackedLink";
import AccordionPanel from "./AccordionPanel";
import SampleInterviewReport from "./SampleInterviewReport";
import { cleanModuleDescription } from "../utils/platformStats";

const DIFFICULTY_BADGE_CLASSES = {
  Easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Hard: "bg-orange-50 text-[#C2410C] border-orange-200",
  Expert: "bg-[#111111] text-amber-300 border-[#111111]",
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
          className="rounded bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[0.88em] text-[#111111] border border-[#E5E5E5]"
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
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] selection:bg-orange-200 selection:text-[#111111] flex flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1100px] flex-1 space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        {/* Accessible Breadcrumb Hierarchy */}
        <nav aria-label="Breadcrumb" className="text-[14px] text-[#555555]">
          <ol className="flex flex-wrap items-center gap-y-1">
            {(page.breadcrumbs || []).map((crumb, idx) => {
              const isLast = idx === page.breadcrumbs.length - 1;
              return (
                <li key={crumb.path} className="inline-flex items-center">
                  {idx > 0 && (
                    <span aria-hidden="true" className="mx-1.5 text-[#6B6B6B]">
                      /
                    </span>
                  )}
                  {isLast ? (
                    <Link
                      to={crumb.path}
                      aria-current="page"
                      className="font-semibold text-[#111111] underline-offset-2 hover:underline"
                    >
                      {crumb.name}
                    </Link>
                  ) : (
                    <Link
                      to={crumb.path}
                      className="hover:text-[#C2410C] underline-offset-2 hover:underline transition-colors"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Hero + Direct Answer Block */}
        <section
          aria-labelledby="seo-page-hero-title"
          className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-9"
        >
          <div className="flex flex-wrap items-center gap-2 text-[14px] text-[#555555]">
            <span className="font-semibold text-[#C2410C]">
              {page.groupLabel}
            </span>
            {page.isModule && (
              <>
                <span aria-hidden="true">·</span>
                <span>Module guide</span>
              </>
            )}
            {page.isCompany && (
              <>
                <span aria-hidden="true">·</span>
                <span>Independent practice simulation</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>Updated {page.lastUpdated}</span>
          </div>

          <h1
            id="seo-page-hero-title"
            className="mt-4 ps-h1"
          >
            {page.h1}
          </h1>

          {/* Direct Answer Box */}
          <div className="mt-6 rounded-2xl border border-[#E5E5E5] border-l-4 border-l-[#C2410C] bg-[#FAFAFA] p-5 sm:p-6">
            <div className="text-[14px] font-semibold text-[#C2410C]">
              Quick answer
            </div>
            <p className="mt-2 text-[16px] leading-[1.6] text-[#111111]">
              {renderFormattedInline(page.directAnswer)}
            </p>
            {Array.isArray(page.keyTakeaways) && page.keyTakeaways.length > 0 && (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-[15px] text-[#555555]">
                {page.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C2410C]" />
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
              className="ps-btn ps-btn-primary px-5"
            >
              <span>Practice {page.shortTitle} interviews</span>
              <span aria-hidden="true">→</span>
            </TrackedLink>
            <a
              href="#top-questions"
              className="ps-btn ps-btn-ghost px-4"
            >
              <span>Read sample Q&amp;As ({page.questions?.length || 0})</span>
            </a>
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
          className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6"
        >
          <h2 id="overview-heading" className="ps-h2">
            What {page.shortTitle} interviews evaluate
          </h2>

          <div className="grid gap-6 md:grid-cols-3 text-[15px] leading-[1.6] text-[#555555]">
            <div className="border-t border-[#E5E5E5] pt-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">
                Core definition
              </h3>
              <p className="mt-1.5">{renderFormattedInline(page.overview?.definition)}</p>
            </div>
            <div className="border-t border-[#E5E5E5] pt-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">
                Why evaluators screen for it
              </h3>
              <p className="mt-1.5">{renderFormattedInline(page.overview?.whyImportant)}</p>
            </div>
            <div className="border-t border-[#E5E5E5] pt-4">
              <h3 className="text-[15px] font-semibold text-[#111111]">
                Who should practice this
              </h3>
              <p className="mt-1.5">{renderFormattedInline(page.overview?.targetAudience)}</p>
            </div>
          </div>

          {page.overview?.hiringFocus && (
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-[14px] text-[#111111]">
              <strong className="font-semibold">Observed interview signal focus:</strong>{" "}
              {page.overview.hiringFocus}
            </div>
          )}

          {/* Deep Module Architecture & Common Mistakes (for Module Pages) */}
          {page.isModule && page.conceptDeepDive && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E5E5E5] bg-[#111111] p-5 text-neutral-200">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                  Deep Technical Mechanics
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed">
                  {renderFormattedInline(page.conceptDeepDive.mechanics)}
                </p>
                {page.conceptDeepDive.complexityOrTradeoffs && (
                  <p className="mt-3 border-t border-[#111111] pt-3 text-xs leading-relaxed text-neutral-300">
                    <strong className="text-white">Trade-Offs &amp; Scaling:</strong>{" "}
                    {renderFormattedInline(page.conceptDeepDive.complexityOrTradeoffs)}
                  </p>
                )}
                {page.conceptDeepDive.whenToUse && (
                  <p className="mt-2 text-xs leading-relaxed text-neutral-300">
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
                  <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-[#555555]">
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
                <h3 className="text-[14px] font-semibold text-[#555555]">
                  Targeted roles
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {page.overview.supportedRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 text-[14px] font-medium text-[#111111]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(page.overview?.experienceLevels) && page.overview.experienceLevels.length > 0 && (
              <div>
                <h3 className="text-[14px] font-semibold text-[#555555]">
                  Experience levels
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {page.overview.experienceLevels.map((lvl) => (
                    <span
                      key={lvl}
                      className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 text-[14px] font-medium text-[#111111]"
                    >
                      {lvl}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Progressive Difficulty Roadmap */}
          {Array.isArray(page.prepLevels) && page.prepLevels.length > 0 && (
            <div className="pt-2">
              <h3 className="text-[16px] font-semibold text-[#111111]">
                Difficulty progression ({page.prepLevels.length} levels)
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {page.prepLevels.map((lvl, idx) => (
                  <div
                    key={lvl.level || idx}
                    className="border-t border-[#E5E5E5] pt-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-[14px]">
                      <span className="font-semibold text-[#C2410C]">
                        {lvl.level}
                      </span>
                      <span className="text-[#555555]">Stage {idx + 1}</span>
                    </div>
                    <p className="mt-1 text-[15px] font-semibold text-[#111111]">
                      {lvl.focus}
                    </p>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#555555]">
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
            className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8"
          >
            <h2 id={roundSectionId} className="ps-h2">
              {page.shortTitle} interview rounds
            </h2>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby={roundSectionId}
              className="mt-5 overflow-x-auto rounded-xl border border-[#E5E5E5] focus:outline-2 focus:outline-[#C2410C]"
            >
              <table className="w-full min-w-[620px] border-collapse text-left text-[15px]">
                <caption className="sr-only">
                  Breakdown of interview rounds, evaluation focus, and target competence signals for{" "}
                  {page.shortTitle}.
                </caption>
                <thead className="bg-[#FAFAFA] text-[14px] text-[#111111]">
                  <tr>
                    <th scope="col" className="border-b border-[#E5E5E5] px-4 py-3 font-semibold">
                      Interview round
                    </th>
                    <th scope="col" className="border-b border-[#E5E5E5] px-4 py-3 font-semibold">
                      Primary focus
                    </th>
                    <th scope="col" className="border-b border-[#E5E5E5] px-4 py-3 font-semibold">
                      Signal checked
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {page.roundsBreakdown.map((round, idx) => (
                    <tr key={round.roundId || idx}>
                      <th scope="row" className="px-4 py-3.5 font-semibold text-[#111111] align-top">
                        {round.stage}
                      </th>
                      <td className="px-4 py-3.5 text-[#555555] align-top leading-relaxed">
                        {renderFormattedInline(round.focus)}
                      </td>
                      <td className="px-4 py-3.5 text-[#555555] align-top leading-relaxed">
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
            className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="modules-heading" className="ps-h2">
                Practice modules in {page.shortTitle} ({page.modules.length})
              </h2>
              <TrackedLink
                ctaId={`seo_modules_practice_all_${page.slug}`}
                ctaTopic={page.shortTitle}
                ctaRole={primaryRole}
                to={page.internalLinks?.startPracticeUrl || "/interview"}
                className="text-[14px] font-semibold text-[#C2410C] hover:underline"
              >
                Practice all modules →
              </TrackedLink>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {page.modules.map((mod) => {
                const modDescription = cleanModuleDescription(mod.description);
                return (
                <article
                  key={mod.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 hover:border-[#C2410C] transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[16px] font-semibold text-[#111111] leading-snug">{mod.title}</h3>
                    </div>
                    {modDescription && (
                      <p className="mt-1.5 text-[14px] leading-relaxed text-[#555555]">{modDescription}</p>
                    )}
                    {Array.isArray(mod.subtopics) && mod.subtopics.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {mod.subtopics.slice(0, 4).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-md border border-[#E5E5E5] bg-white px-2 py-0.5 text-[14px] text-[#555555]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E5E5E5] pt-3 text-[14px] font-semibold">
                    <TrackedLink
                      ctaId={`seo_module_launch_${mod.id}`}
                      ctaTopic={mod.title}
                      ctaRole={primaryRole}
                      to={mod.practiceUrl}
                      className="text-[#C2410C] hover:text-[#9A3412]"
                    >
                      Practice module →
                    </TrackedLink>
                    {mod.seoPath && (
                      <Link
                        to={mod.seoPath}
                        className="text-[#111111] hover:text-[#C2410C] underline-offset-2 hover:underline"
                      >
                        Study guide
                      </Link>
                    )}
                  </div>
                </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Top Interview Questions & Sample Answers */}
        <section
          id="top-questions"
          aria-labelledby="questions-heading"
          className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="questions-heading" className="ps-h2">
              {page.shortTitle} interview questions and sample answers
            </h2>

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
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#FAFAFA] text-[#555555] border-[#E5E5E5] hover:border-[#6B6B6B]"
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
                "bg-[#F4F4F5] text-[#555555] border-[#E5E5E5]";
              const codeHeadingId = `${page.slug}-q-${idx}-code`;
              const basePracticeUrl = page.internalLinks?.startPracticeUrl || "/interview";
              const joinChar = basePracticeUrl.includes("?") ? "&" : "?";
              const questionPracticeUrl = `${basePracticeUrl}${joinChar}focus=${encodeURIComponent(
                q.question.slice(0, 140)
              )}`;

              return (
                <article
                  key={`${q.question.slice(0, 32)}-${idx}`}
                  className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-bold ${badgeCls}`}
                      >
                        {q.difficulty || "Core"}
                      </span>
                      <span className="text-xs font-mono text-[#6B6B6B]">Question {idx + 1}</span>
                    </div>
                    <TrackedLink
                      ctaId={`seo_question_practice_${idx}`}
                      ctaTopic={page.shortTitle}
                      ctaRole={primaryRole}
                      to={questionPracticeUrl}
                      className="text-[14px] font-semibold text-[#C2410C] hover:underline"
                    >
                      Practice this question →
                    </TrackedLink>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#111111] leading-snug">
                    {renderFormattedInline(q.question)}
                  </h3>

                  <div className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                      Model Answer
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#111111]">
                      {renderFormattedInline(q.answer)}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 text-xs sm:text-sm leading-relaxed text-[#555555]">
                    <div>
                      <div className="font-semibold text-[#111111]">Why Interviewers Ask This</div>
                      <p className="mt-1">{renderFormattedInline(q.explanation)}</p>
                    </div>
                    {q.practicalExample && (
                      <div>
                        <div className="font-semibold text-[#111111]">Practical Scenario / Trade-off</div>
                        <p className="mt-1">{renderFormattedInline(q.practicalExample)}</p>
                      </div>
                    )}
                  </div>

                  {(q.whatEvaluatorsTest || q.strongDemonstrates || (Array.isArray(q.commonMistakes) && q.commonMistakes.length > 0)) && (
                    <div className="grid gap-3 sm:grid-cols-2 text-xs leading-relaxed text-[#555555]">
                      {q.whatEvaluatorsTest && (
                        <div className="rounded-xl border border-[#E5E5E5] bg-white p-3.5">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#555555]">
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
                        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 text-[#555555]">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-800">
                            Weak Answer (Illustrative ~1–2 / 4)
                          </div>
                          <p className="mt-1">{renderFormattedInline(q.answerComparison.weak)}</p>
                        </div>
                      )}
                      {q.answerComparison.strong && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-[#555555]">
                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                            Strong Answer (Illustrative 4 / 4)
                          </div>
                          <p className="mt-1">{renderFormattedInline(q.answerComparison.strong)}</p>
                        </div>
                      )}
                      {q.answerComparison.whyStrongWins && (
                        <div className="sm:col-span-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-[#555555]">
                          <strong className="font-semibold text-[#111111]">Why the Strong Answer Wins:</strong>{" "}
                          {renderFormattedInline(q.answerComparison.whyStrongWins)}
                        </div>
                      )}
                    </div>
                  )}

                  {q.codeExample?.code && (
                    <div className="rounded-2xl overflow-hidden border border-[#111111] bg-[#111111] text-neutral-100">
                      <div
                        id={codeHeadingId}
                        className="flex items-center justify-between border-b border-[#111111] bg-[#111111] px-4 py-2 text-[11px] font-mono text-neutral-300"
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
                        className="overflow-x-auto p-4 text-xs leading-relaxed font-mono focus:outline-2 focus:outline-[#C2410C]"
                      >
                        <code>{q.codeExample.code}</code>
                      </pre>
                    </div>
                  )}

                  {Array.isArray(q.followUps) && q.followUps.length > 0 && (
                    <div className="border-t border-[#E5E5E5] pt-3">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#6B6B6B]">
                        Likely AI Follow-Up Probes
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#555555]">
                        {q.followUps.map((fu, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <span aria-hidden="true" className="text-[#C2410C]">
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

        {/* How PrepSpaces Scoring Works */}
        <section
          id="mock-guide"
          aria-labelledby={rubricSectionId}
          className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6"
        >
          <h2 id={rubricSectionId} className="ps-h2">
            How {page.shortTitle} answers are scored
          </h2>

          <div className="grid gap-5 sm:grid-cols-3 text-[15px]">
            <div className="border-t border-[#E5E5E5] pt-3">
              <div className="text-[14px] font-semibold text-[#111111]">Session structure</div>
              <p className="mt-1 text-[#555555]">{page.mockInterviewGuide?.sessionFormat}</p>
            </div>
            <div className="border-t border-[#E5E5E5] pt-3">
              <div className="text-[14px] font-semibold text-[#111111]">Guest access</div>
              <p className="mt-1 text-[#555555]">{page.mockInterviewGuide?.guestTrial}</p>
            </div>
            <div className="border-t border-[#E5E5E5] pt-3">
              <div className="text-[14px] font-semibold text-[#111111]">Voice and text modes</div>
              <p className="mt-1 text-[#555555]">{page.mockInterviewGuide?.modalities}</p>
            </div>
          </div>

          <p className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-[14px] text-[#111111]">
            <strong className="font-semibold">Tip:</strong>{" "}
            {renderFormattedInline(page.mockInterviewGuide?.practiceTip)}
          </p>

          {Array.isArray(page.mockInterviewGuide?.rubricItems) && (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby={rubricSectionId}
              className="overflow-x-auto rounded-xl border border-[#E5E5E5] focus:outline-2 focus:outline-[#C2410C]"
            >
              <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
                <caption className="sr-only">
                  PrepSpaces evaluation rubric dimensions and scoring criteria for {page.shortTitle}.
                </caption>
                <thead className="bg-[#FAFAFA] text-[14px] text-[#111111]">
                  <tr>
                    <th scope="col" className="border-b border-[#E5E5E5] px-4 py-3 font-semibold">
                      Criterion
                    </th>
                    <th scope="col" className="border-b border-[#E5E5E5] px-4 py-3 font-semibold">
                      Scale
                    </th>
                    <th scope="col" className="border-b border-[#E5E5E5] px-4 py-3 font-semibold">
                      What scores 3–4 (75–100%)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {page.mockInterviewGuide.rubricItems.map((item) => (
                    <tr key={item.key}>
                      <th scope="row" className="px-4 py-3 font-semibold text-[#111111]">
                        {item.label}
                      </th>
                      <td className="px-4 py-3 text-[#555555] whitespace-nowrap">
                        {item.scale}
                      </td>
                      <td className="px-4 py-3 text-[#555555] leading-relaxed">
                        {item.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {page.mockInterviewGuide?.nonAffiliationNote && (
            <p className="text-xs text-[#6B6B6B]">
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
            className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8"
          >
            <h2 id="seo-faq-heading" className="ps-h2">
              Frequently asked questions about {page.shortTitle} interviews
            </h2>

            <div className="mt-5 divide-y divide-[#E5E5E5]">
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
                        className="flex w-full items-start justify-between gap-4 text-left text-[16px] font-semibold text-[#111111] hover:text-[#C2410C] transition-colors cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <span
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 font-mono text-base text-[#6B6B6B]"
                        >
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                    </h3>
                    <AccordionPanel
                      id={panelId}
                      isOpen={isOpen}
                      onMatch={() => setOpenFaqIndex(idx)}
                      className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#555555] pr-6"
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
          className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6"
        >
          <h2 id="related-heading" className="ps-h2">
            Related topics and study resources
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Related Interviews */}
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#6B6B6B]">
                Related Interview Practice Tracks
              </h3>
              <ul className="mt-3 space-y-2">
                {page.internalLinks?.parentCategory && (
                  <li>
                    <Link
                      to={page.internalLinks.parentCategory.path}
                      className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#111111] hover:bg-orange-100/70 transition-colors"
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
                      className="flex items-center justify-between rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-2.5 text-[14px] font-medium text-[#111111] hover:border-[#C2410C] hover:text-[#C2410C] transition-colors"
                    >
                      <span>{rel.shortTitle}</span>
                      <span className="text-[11px] font-mono text-[#6B6B6B]">{rel.groupLabel}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Study Concepts, Guides & Official Docs */}
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#6B6B6B]">
                  PrepSpaces Study Resources
                </h3>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                  {page.internalLinks?.courseRoute && (
                    <li>
                      <Link
                        to={page.internalLinks.courseRoute}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#C2410C] hover:underline"
                      >
                        <span>Open course track</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  )}
                  {page.internalLinks?.conceptRoute && (
                    <li>
                      <Link
                        to={page.internalLinks.conceptRoute}
                        className="inline-flex items-center gap-1.5 font-medium text-[#111111] hover:text-[#C2410C] hover:underline"
                      >
                        <span>Concept guide</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  )}
                  {page.internalLinks?.conceptHubRoute && (
                    <li>
                      <Link
                        to={page.internalLinks.conceptHubRoute}
                        className="inline-flex items-center gap-1.5 font-medium text-[#111111] hover:text-[#C2410C] hover:underline"
                      >
                        <span>Concept notes hub</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  )}
                  {(page.internalLinks?.guideRoutes || []).map((guidePath) => (
                    <li key={guidePath}>
                      <Link
                        to={guidePath}
                        className="inline-flex items-center gap-1.5 font-medium text-[#555555] hover:text-[#C2410C] hover:underline"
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
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#6B6B6B]">
                    Primary &amp; Official Documentation Sources
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {page.authoritativeSources.map((src) => (
                      <li key={src.url}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#555555] underline decoration-stone-300 underline-offset-2 hover:text-[#C2410C] hover:decoration-[#C2410C]"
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

      <SiteFooter />
    </div>
  );
}
