import React from "react";
import { Bookmark, BookmarkCheck, Briefcase, Clock, Cpu, History } from "lucide-react";
import { DifficultyBadge, ProblemTypeBadge, ProblemStatusIcon, VerdictBadge, ValidationStatusBadge } from "./DsaBadges";
import DsaHintsPanel from "./DsaHintsPanel";

function renderInlineCode(text = "") {
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[12.5px] font-medium text-[#111111] ps-code"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#111111]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function DsaProblemStatement({
  problem,
  activeTab = "description",
  onTabChange,
  onToggleBookmark,
  submissions = [],
  onSelectSubmission,
  isAuthenticated,
  language,
  code,
}) {
  if (!problem) return null;

  return (
    <div className="flex h-full min-h-[320px] flex-col rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5">
        <div className="flex items-center gap-1">
          {[
            { id: "description", label: "Description" },
            { id: "hints", label: `Hints (${problem.hintCount || 4})` },
            { id: "submissions", label: "Submissions" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange?.(t.id)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-semibold cursor-pointer transition-colors ${
                activeTab === t.id
                  ? "bg-white text-[#111111] border border-[#E5E5E5]"
                  : "text-[#555555] hover:text-[#111111]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleBookmark}
          title={problem.isBookmarked ? "Remove bookmark" : "Bookmark problem"}
          className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer transition-colors"
        >
          {problem.isBookmarked ? (
            <BookmarkCheck size={14} className="text-[#FF6B2C]" />
          ) : (
            <Bookmark size={14} />
          )}
          <span className="hidden sm:inline">{problem.isBookmarked ? "Saved" : "Save"}</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-auto p-4 sm:p-5 space-y-5">
        {activeTab === "description" && (
          <>
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[12px] font-semibold text-[#6B6B6B]">{problem.problemCode}</span>
                <DifficultyBadge difficulty={problem.difficulty} />
                <ProblemTypeBadge type={problem.problemType} />
                <ValidationStatusBadge
                  status={problem.validationStatus}
                  validatedLanguages={problem.validatedLanguages}
                />
                <ProblemStatusIcon status={problem.userStatus} showLabel />
              </div>
              <h1 className="text-[20px] sm:text-[22px] font-bold tracking-tight text-[#111111]">
                {problem.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[11.5px] font-medium text-[#111111]">
                  {problem.topicName}
                </span>
                {(problem.relatedTopicSlugs || []).map((slug) => (
                  <span key={slug} className="rounded-md border border-[#E5E5E5] px-2 py-0.5 text-[11.5px] text-[#555555]">
                    {slug}
                  </span>
                ))}
              </div>
            </div>

            {/* Real-World Scenario */}
            {problem.realWorldScenario && (
              <div className="rounded-lg border-l-4 border-[#FF6B2C] bg-[#FFF4EE] px-4 py-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-[#C2410C]">
                  <Briefcase size={13} />
                  <span>Real-World Scenario{problem.scenarioCategory ? ` · ${problem.scenarioCategory}` : ""}</span>
                </div>
                <p className="text-[13.5px] leading-relaxed text-[#111111]">
                  {renderInlineCode(problem.realWorldScenario)}
                </p>
              </div>
            )}

            {/* Statement */}
            <div className="space-y-3 text-[14px] leading-relaxed text-[#111111]">
              {String(problem.description || "").split(/\n\n+/).map((para, i) => (
                <p key={i}>{renderInlineCode(para)}</p>
              ))}
            </div>

            {/* Input / Output Spec */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <h2 className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide text-[#6B6B6B]">
                  Input Format
                </h2>
                <p className="text-[13px] leading-relaxed text-[#111111] whitespace-pre-line">
                  {renderInlineCode(problem.inputDescription)}
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <h2 className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide text-[#6B6B6B]">
                  Output Format
                </h2>
                <p className="text-[13px] leading-relaxed text-[#111111] whitespace-pre-line">
                  {renderInlineCode(problem.outputDescription)}
                </p>
              </div>
            </div>

            {/* Examples */}
            <div className="space-y-3">
              <h2 className="text-[13px] font-bold text-[#111111]">Examples</h2>
              {(problem.examples || []).map((ex, i) => (
                <div key={i} className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 space-y-2">
                  <div className="text-[12px] font-semibold text-[#111111]">Example {i + 1}</div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-[#6B6B6B]">Input:</span>
                    <pre className="mt-1 rounded border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-[12.5px] text-[#111111] overflow-x-auto">
                      {ex.input}
                    </pre>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-[#6B6B6B]">Output:</span>
                    <pre className="mt-1 rounded border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-[12.5px] text-[#111111] overflow-x-auto">
                      {ex.output}
                    </pre>
                  </div>
                  {ex.explanation && (
                    <p className="text-[12.5px] text-[#555555]">
                      <strong className="text-[#111111]">Explanation:</strong> {ex.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Constraints */}
            {Array.isArray(problem.constraints) && problem.constraints.length > 0 && (
              <div>
                <h2 className="mb-2 text-[13px] font-bold text-[#111111]">Constraints</h2>
                <ul className="space-y-1.5 pl-4 list-disc text-[13px] text-[#111111]">
                  {problem.constraints.map((c, i) => (
                    <li key={i}>
                      <code className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[12px] ps-code">{c}</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Complexity */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E5E5]">
              {problem.expectedTimeComplexity && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[12px] text-[#555555]">
                  <Clock size={12} className="text-[#FF6B2C]" />
                  Time: <strong className="text-[#111111]">{problem.expectedTimeComplexity}</strong>
                </span>
              )}
              {problem.expectedSpaceComplexity && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[12px] text-[#555555]">
                  <Cpu size={12} className="text-[#FF6B2C]" />
                  Space: <strong className="text-[#111111]">{problem.expectedSpaceComplexity}</strong>
                </span>
              )}
            </div>
          </>
        )}

        {activeTab === "hints" && (
          <DsaHintsPanel
            problemId={problem.id}
            language={language}
            code={code}
            isAuthenticated={isAuthenticated}
          />
        )}

        {activeTab === "submissions" && (
          <div className="space-y-2.5">
            {!isAuthenticated ? (
              <p className="text-[13px] text-[#555555]">Sign in to view your submission history.</p>
            ) : submissions.length === 0 ? (
              <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 text-center text-[13px] text-[#6B6B6B]">
                <History size={20} className="mx-auto mb-2 text-[#A1A1AA]" />
                No submissions for this problem yet.
              </div>
            ) : (
              submissions.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectSubmission?.(sub)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E5E5E5] bg-white p-3 text-left hover:bg-[#FAFAFA] cursor-pointer transition-colors"
                >
                  <div className="space-y-1">
                    <VerdictBadge verdict={sub.status} />
                    <div className="text-[11.5px] text-[#6B6B6B]">
                      {sub.language} · {sub.mode === "submit" ? "Submit" : "Run"} · {sub.passedCount}/{sub.totalCount} passed
                    </div>
                  </div>
                  <div className="text-right text-[11.5px] text-[#6B6B6B]">
                    <div>{sub.runtimeMs !== null && sub.runtimeMs !== undefined ? `${sub.runtimeMs} ms` : "—"}</div>
                    <div>{sub.createdAt ? new Date(sub.createdAt).toLocaleString() : ""}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
