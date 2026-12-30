import React, { useState } from "react";
import { Lightbulb, Loader2, Sparkles, Lock } from "lucide-react";
import { requestProblemHint } from "../../services/dsaService";

const LEVELS = [
  { level: 1, title: "Conceptual Hint", desc: "High-level intuition without naming the solution." },
  { level: 2, title: "Algorithmic Direction", desc: "Suggested data structure or pattern." },
  { level: 3, title: "Specific Guidance", desc: "Step-by-step approach and edge cases." },
  { level: 4, title: "Detailed Explanation", desc: "Full walkthrough with complexity analysis." },
];

export default function DsaHintsPanel({ problemId, language, code, isAuthenticated }) {
  const [hintsByLevel, setHintsByLevel] = useState({});
  const [loadingLevel, setLoadingLevel] = useState(null);
  const [error, setError] = useState("");

  const handleLoadHint = async (level) => {
    setError("");
    setLoadingLevel(level);
    try {
      const res = await requestProblemHint({ problemId, level, language, code });
      if (res?.hint) {
        setHintsByLevel((prev) => ({ ...prev, [level]: res.hint }));
      }
    } catch (err) {
      setError(err?.message || "Could not load hint.");
    } finally {
      setLoadingLevel(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 text-center">
        <Lock size={20} className="mx-auto mb-2 text-[#6B6B6B]" />
        <p className="text-[13.5px] font-semibold text-[#111111]">Sign in to unlock progressive hints</p>
        <p className="mt-1 text-[12.5px] text-[#555555]">
          Get 4 gradual hint levels powered by PrepSpaces AI without spoiling the answer.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-[#FED7AA] bg-[#FFF4EE] px-3 py-2 text-[12px] text-[#9A3412]">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Sparkles size={13} /> Progressive AI Assistance
        </span>
        <p className="mt-0.5 text-[11.5px]">
          Hints reveal ideas gradually. Only the official execution judge can mark a submission Accepted.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
          {error}
        </div>
      )}

      {LEVELS.map(({ level, title, desc }) => {
        const revealed = hintsByLevel[level];
        const isLoading = loadingLevel === level;
        return (
          <div key={level} className="rounded-xl border border-[#E5E5E5] bg-white p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111111]">
                  <Lightbulb size={14} className={revealed ? "text-[#FF6B2C]" : "text-[#6B6B6B]"} />
                  <span>Level {level}: {title}</span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#6B6B6B]">{desc}</p>
              </div>
              {!revealed && (
                <button
                  type="button"
                  onClick={() => handleLoadHint(level)}
                  disabled={isLoading}
                  className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#D4D4D8] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#111111] hover:bg-[#F4F4F5] disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {isLoading ? <Loader2 size={12} className="animate-spin" /> : null}
                  <span>Reveal</span>
                </button>
              )}
            </div>

            {revealed && (
              <div className="mt-3 space-y-2 border-t border-[#E5E5E5] pt-3 text-[13px] leading-relaxed text-[#111111]">
                <p className="whitespace-pre-wrap">{revealed.message}</p>
                {revealed.complexityNote && (
                  <p className="rounded-md bg-[#FAFAFA] border border-[#E5E5E5] px-2.5 py-1.5 text-[12px] text-[#555555]">
                    {revealed.complexityNote}
                  </p>
                )}
                <div className="text-[11px] text-[#6B6B6B]">
                  Source: {revealed.source === "ai" ? (revealed.cached ? "AI tutor (cached)" : "AI tutor") : "Curated hint"}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
