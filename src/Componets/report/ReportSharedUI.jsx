import React from "react";

export function FormattedAnswer({ text, emptyFallback = "No answer provided." }) {
  const raw = String(text || "").trim();
  if (!raw || raw === "No answer provided.") {
    return <p className="text-[14px] italic text-[#6B6B6B]">{emptyFallback}</p>;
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
            <p key={`p_${i}`} className="text-[14px] leading-[1.6] text-[#111111] whitespace-pre-wrap break-words">
              {prose}
            </p>
          );
        }
      } else if (i % 3 === 1) {
        const lang = parts[i] || "code";
        const code = (parts[i + 1] || "").replace(/\n$/, "");
        nodes.push(
          <div key={`c_${i}`} className="my-2">
            <div className="flex items-center justify-between px-3 py-1.5 rounded-t-lg bg-[#262626] border border-[#3F3F46] text-[11px] font-mono text-neutral-300">
              <span>{lang || "code"}</span>
            </div>
            <pre
              role="region"
              aria-label={`${lang || "Code"} answer snippet`}
              tabIndex={0}
              className="overflow-x-auto rounded-b-lg bg-[#111111] border-x border-b border-[#262626] p-3.5 text-[13px] font-mono text-neutral-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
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
        className="overflow-x-auto rounded-lg bg-[#111111] border border-[#262626] p-3.5 text-[13px] font-mono text-neutral-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
      >
        <code>{raw}</code>
      </pre>
    );
  }

  return <p className="text-[14px] leading-[1.6] text-[#111111] whitespace-pre-wrap break-words">{raw}</p>;
}

export function SectionHeader({ sectionNumber, title, subtitle, rightSlot = null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-4 border-b border-[#E5E5E5]">
      <div>
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C2410C] mb-1">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FF6B2C]" aria-hidden="true" />
          <span>{sectionNumber} — {title}</span>
        </div>
        <h2 className="text-[20px] sm:text-[22px] font-bold text-[#111111] tracking-[-0.02em] leading-tight">
          {subtitle}
        </h2>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
