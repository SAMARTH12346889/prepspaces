import React from "react";

export function FormattedAnswer({ text, emptyFallback = "No answer provided." }) {
  const raw = String(text || "").trim();
  if (!raw || raw === "No answer provided.") {
    return <p className="text-sm italic text-zinc-500">{emptyFallback}</p>;
  }

  // Split triple-backtick fenced blocks if present
  const parts = raw.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);
  if (parts.length > 1) {
    const nodes = [];
    for (let i = 0; i < parts.length; i++) {
      if (i % 3 === 0) {
        const prose = parts[i].trim();
        if (prose) {
          nodes.push(
            <p key={`p_${i}`} className="text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap break-words">
              {prose}
            </p>
          );
        }
      } else if (i % 3 === 1) {
        const lang = parts[i] || "code";
        const code = (parts[i + 1] || "").replace(/\n$/, "");
        nodes.push(
          <div key={`c_${i}`} className="my-2">
            <div className="flex items-center justify-between px-3 py-1.5 rounded-t-xl bg-zinc-800 border border-zinc-700 text-[11px] font-mono text-zinc-300">
              <span>{lang || "code"}</span>
            </div>
            <pre
              role="region"
              aria-label={`${lang || "Code"} answer snippet`}
              tabIndex={0}
              className="overflow-x-auto rounded-b-xl bg-zinc-900 border-x border-b border-zinc-800 p-3.5 text-xs sm:text-sm font-mono text-zinc-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#f97316]"
            >
              <code>{code}</code>
            </pre>
          </div>
        );
        i++;
      }
    }
    return <div className="space-y-2.5">{nodes}</div>;
  }

  const lines = raw.split("\n");
  const looksLikeCode =
    lines.length >= 3 &&
    /(function\s+|def\s+|class\s+|const\s+|let\s+|SELECT\s+|=>|\{\s*$|;\s*$)/m.test(raw);

  if (looksLikeCode) {
    return (
      <pre
        role="region"
        aria-label="Submitted code answer"
        tabIndex={0}
        className="overflow-x-auto rounded-xl bg-zinc-900 border border-zinc-800 p-3.5 text-xs sm:text-sm font-mono text-zinc-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#f97316]"
      >
        <code>{raw}</code>
      </pre>
    );
  }

  return <p className="text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap break-words">{raw}</p>;
}

export function SectionHeader({ sectionNumber, title, subtitle, rightSlot = null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-4 border-b border-[#e7e3da]">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#ea580c] mb-1">
          <span className="inline-block w-2 h-2 rounded-full bg-[#f97316]" aria-hidden="true" />
          <span>{sectionNumber} — {title}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">{subtitle}</h2>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
