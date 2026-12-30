import React, { useState } from "react";
import { Terminal, CheckCircle2, XCircle, Lock, Clock, Cpu, AlertCircle } from "lucide-react";
import { VerdictBadge } from "./DsaBadges";

export default function DsaTestPanel({
  publicTestCases = [],
  customStdin = "",
  onCustomStdinChange,
  useCustomInput = false,
  onUseCustomInputChange,
  activeSubmission = null,
  activeTab = "cases",
  onTabChange,
}) {
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const selectedSample = publicTestCases[selectedCaseIdx] || publicTestCases[0];

  return (
    <div className="flex h-full min-h-[190px] flex-col rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
      {/* Panel tabs */}
      <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onTabChange?.("cases")}
            className={`rounded-md px-2.5 py-1 text-[12px] font-semibold cursor-pointer transition-colors ${
              activeTab === "cases"
                ? "bg-white text-[#111111] border border-[#E5E5E5]"
                : "text-[#555555] hover:text-[#111111]"
            }`}
          >
            Test Cases
          </button>
          <button
            type="button"
            onClick={() => onTabChange?.("results")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-semibold cursor-pointer transition-colors ${
              activeTab === "results"
                ? "bg-white text-[#111111] border border-[#E5E5E5]"
                : "text-[#555555] hover:text-[#111111]"
            }`}
          >
            <Terminal size={12} />
            <span>Execution Results</span>
            {activeSubmission && (
              <span className="ml-0.5 text-[11px] font-medium text-[#6B6B6B]">
                ({activeSubmission.passedCount}/{activeSubmission.totalCount})
              </span>
            )}
          </button>
        </div>

        {activeSubmission?.mode && (
          <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6B6B6B]">
            {activeSubmission.mode === "submit" ? "Official Judge" : "Sample Run"}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-3 text-[13px]">
        {activeTab === "cases" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {publicTestCases.map((tc, i) => (
                <button
                  key={tc.id || i}
                  type="button"
                  onClick={() => {
                    onUseCustomInputChange?.(false);
                    setSelectedCaseIdx(i);
                  }}
                  className={`rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-colors ${
                    !useCustomInput && selectedCaseIdx === i
                      ? "border-[#FF6B2C] bg-[#FFF4EE] text-[#C2410C]"
                      : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:bg-[#F4F4F5]"
                  }`}
                >
                  Case {i + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onUseCustomInputChange?.(true)}
                className={`rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-colors ${
                  useCustomInput
                    ? "border-[#FF6B2C] bg-[#FFF4EE] text-[#C2410C]"
                    : "border-[#E5E5E5] bg-[#FAFAFA] text-[#555555] hover:bg-[#F4F4F5]"
                }`}
              >
                Custom Input
              </button>
            </div>

            {useCustomInput ? (
              <div className="space-y-1.5">
                <label htmlFor="dsa-custom-stdin" className="block text-[11px] font-semibold uppercase tracking-wide text-[#6B6B6B]">
                  Custom stdin (max 16 KB)
                </label>
                <textarea
                  id="dsa-custom-stdin"
                  value={customStdin}
                  onChange={(e) => onCustomStdinChange?.(e.target.value)}
                  rows={4}
                  placeholder="Enter custom input matching the problem's input format..."
                  className="w-full rounded-lg border border-[#D4D4D8] bg-[#FAFAFA] p-2.5 text-[12.5px] text-[#111111] ps-code focus:border-[#FF6B2C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]/20"
                />
              </div>
            ) : selectedSample ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B6B6B]">Input</div>
                  <pre className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-2.5 text-[12px] text-[#111111] overflow-x-auto whitespace-pre-wrap">
                    {selectedSample.input || "(empty)"}
                  </pre>
                </div>
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#6B6B6B]">Expected Output</div>
                  <pre className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-2.5 text-[12px] text-[#111111] overflow-x-auto whitespace-pre-wrap">
                    {selectedSample.expectedOutput || "(empty)"}
                  </pre>
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] text-[#6B6B6B]">No sample test cases available.</p>
            )}
          </div>
        ) : !activeSubmission ? (
          <div className="flex h-full min-h-[110px] items-center justify-center text-center text-[13px] text-[#6B6B6B]">
            Click <strong className="mx-1 text-[#111111]">Run</strong> to test sample/custom cases, or{" "}
            <strong className="mx-1 text-[#C2410C]">Submit</strong> to run all official hidden tests.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <VerdictBadge verdict={activeSubmission.status} />
                <span className="text-[12.5px] font-semibold text-[#111111]">
                  {activeSubmission.passedCount} / {activeSubmission.totalCount} test cases passed
                </span>
              </div>
              <div className="flex items-center gap-3 text-[12px] text-[#555555]">
                {activeSubmission.runtimeMs !== null && activeSubmission.runtimeMs !== undefined && (
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {activeSubmission.runtimeMs} ms
                  </span>
                )}
                {activeSubmission.memoryKb !== null && activeSubmission.memoryKb !== undefined && (
                  <span className="inline-flex items-center gap-1">
                    <Cpu size={12} /> {(activeSubmission.memoryKb / 1024).toFixed(1)} MB
                  </span>
                )}
              </div>
            </div>

            {activeSubmission.errorSummary && (
              <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-2.5 text-[12px] text-[#991B1B] whitespace-pre-wrap ps-code">
                <div className="mb-1 flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase">
                  <AlertCircle size={13} />
                  <span>{activeSubmission.status === "internal_execution_error" ? "Execution Infrastructure Notice" : "Error Details"}</span>
                </div>
                {activeSubmission.errorSummary}
              </div>
            )}

            <div className="space-y-2">
              {(activeSubmission.results || []).map((r, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-2.5 text-[12px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-[#111111]">
                      {r.verdict === "accepted" ? (
                        <CheckCircle2 size={14} className="text-[#047857]" />
                      ) : (
                        <XCircle size={14} className="text-[#B91C1C]" />
                      )}
                      <span>
                        {r.isHidden ? `Hidden Test #${r.order}` : `Test Case #${r.order}`}
                      </span>
                      {r.isHidden && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-medium text-[#6B6B6B]">
                          <Lock size={10} /> Protected
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#6B6B6B]">
                      {r.runtimeMs !== null && r.runtimeMs !== undefined ? `${r.runtimeMs} ms` : ""}
                    </span>
                  </div>

                  {!r.isHidden && (r.stdout !== null || r.expectedOutput !== null) && (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {r.stdout !== null && (
                        <div>
                          <div className="text-[10.5px] font-semibold uppercase text-[#6B6B6B]">Output</div>
                          <pre className="mt-0.5 rounded border border-[#E5E5E5] bg-white p-1.5 text-[11.5px] whitespace-pre-wrap overflow-x-auto">
                            {r.stdout || "(empty)"}
                          </pre>
                        </div>
                      )}
                      {r.expectedOutput !== null && (
                        <div>
                          <div className="text-[10.5px] font-semibold uppercase text-[#6B6B6B]">Expected</div>
                          <pre className="mt-0.5 rounded border border-[#E5E5E5] bg-white p-1.5 text-[11.5px] whitespace-pre-wrap overflow-x-auto">
                            {r.expectedOutput || "(empty)"}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
