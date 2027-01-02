import React from "react";
import { BookOpen, Download, Terminal, ChevronDown, ExternalLink, Play } from "lucide-react";

/**
 * Accessible inline text renderer for Phase 5 Frontend Engineering markdown copy.
 * Handles **bold**, `code`, and [text](url) for https:// and same-origin /frontend-content/ links
 * strictly as React nodes (never innerHTML).
 */
function renderInline(text) {
  if (!text) return null;
  const parts = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/|\/frontend-content\/)[^)]+\))/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold text-[#111111]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-[#F4F4F5] px-1 py-0.5 font-mono text-[12px] text-[#111111]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const m = token.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/frontend-content\/)[^)]+)\)$/);
      if (m) {
        parts.push(
          <a
            key={key++}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#C2410C] hover:underline"
          >
            {m[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function FrontendFigure({
  src,
  alt,
  width,
  height,
  caption,
  badge,
  loading = "lazy",
  className = "",
}) {
  return (
    <figure className={`my-5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 sm:p-4 ${className}`}>
      {badge && (
        <div className="mb-2 flex items-center gap-2">
          <span className="inline-flex items-center rounded bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#555555]">
            {badge}
          </span>
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-[#E5E5E5] bg-white p-2 sm:p-0">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding="async"
          style={width ? { maxWidth: `min(100%, ${width}px)` } : undefined}
          className="mx-auto block h-auto w-full"
        />
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs leading-relaxed text-[#555555]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function FrontendPracticeQA({ label, question, answer }) {
  return (
    <details className="group rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-xs sm:text-sm">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-medium text-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/30">
        <span>
          <span className="mr-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[#C2410C]">
            {label}:
          </span>
          {renderInline(question)}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#6B6B6B] transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="mt-2.5 border-t border-[#E5E5E5] pt-2.5 text-xs leading-relaxed text-[#555555] sm:text-sm">
        <strong className="text-[#111111]">Answer: </strong>
        {renderInline(answer)}
      </div>
    </details>
  );
}

export function FrontendLabFiles({
  title = "Live Interactive Lab, Learner Bundle & QA Evidence",
  liveDemo,
  files = [],
  note,
}) {
  if (!liveDemo && !files.length) return null;
  return (
    <div className="mt-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
          <Terminal size={14} className="text-[#C2410C]" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <span className="rounded bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] text-[#555555]">
          Same-origin static lab / synthetic data only
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {liveDemo && (
          <a
            href={liveDemo.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-1.5 font-mono text-[11px] font-semibold text-white hover:bg-[#C2410C] transition-colors"
          >
            <Play size={12} aria-hidden="true" />
            <span>{liveDemo.label}</span>
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        )}
        {files.map((file) => (
          <a
            key={file.href}
            href={file.href}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#111111] hover:bg-[#F4F4F5] transition-colors"
          >
            <Download size={12} className="text-[#C2410C]" aria-hidden="true" />
            <span>{file.label}</span>
          </a>
        ))}
      </div>
      {note && <p className="text-xs leading-relaxed text-[#555555]">{note}</p>}
    </div>
  );
}

export function FrontendReferences({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E5E5E5] pt-3 text-xs text-[#555555]">
      <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
        <BookOpen size={13} className="text-[#C2410C]" aria-hidden="true" />
        References:
      </span>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#C2410C] hover:underline"
        >
          <span>{item.label}</span>
          <ExternalLink size={11} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function FrontendPhase5QuickBar({ data, onJump }) {
  if (!data) return null;
  const zip = data.downloads?.find((f) => f.href.endsWith(".zip"));
  const imgCount = data.blocks?.filter((b) => b.type === "figure").length || 0;
  return (
    <div
      data-fe-phase5-quickbar={data.module}
      className="my-4 flex flex-col gap-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
          {data.kicker} · {imgCount} visuals &amp; live lab
        </div>
        <div className="truncate text-sm font-semibold text-[#111111]">
          {data.title}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onJump}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
        >
          <span>Jump to Visuals &amp; Notes ↓</span>
        </button>
        {data.liveDemo && (
          <a
            href={data.liveDemo.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#C2410C] transition-colors"
          >
            <Play size={12} aria-hidden="true" />
            <span>Live Demo</span>
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        )}
        {zip && (
          <a
            href={zip.href}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#111111] hover:bg-[#F4F4F5] transition-colors"
          >
            <Download size={12} className="text-[#C2410C]" aria-hidden="true" />
            <span>Lab .zip</span>
          </a>
        )}
      </div>
    </div>
  );
}

/**
 * Renders a verbatim Phase 5 Frontend Engineering module supplement inside the
 * existing flat card aesthetic with explicit image dimensions, lazy loading,
 * direct same-origin live playground link (new tab), downloadable offline assets,
 * fenced code blocks, and collapsible Q&A items.
 */
export function FrontendPhase5Supplement({ data }) {
  if (!data) return null;
  return (
    <section
      id="phase5-supplement"
      data-fe-phase5-supplement={data.module}
      className="col-span-full my-6 w-full scroll-mt-24 rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
            {data.kicker}
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#111111] sm:text-2xl">
            {data.title}
          </h2>
        </div>
        {data.liveDemo && (
          <a
            href={data.liveDemo.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C2410C] transition-colors"
          >
            <Play size={13} aria-hidden="true" />
            <span>Open Live Demo</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-[#555555]">
        {data.blocks.map((block, idx) => {
          if (block.type === "h3") {
            return (
              <h3 key={idx} className="pt-2 text-base font-bold text-[#111111]">
                {renderInline(block.text)}
              </h3>
            );
          }
          if (block.type === "p") {
            return <p key={idx}>{renderInline(block.text)}</p>;
          }
          if (block.type === "code") {
            return (
              <div key={idx} className="overflow-hidden rounded-lg border border-[#E5E5E5]">
                {block.lang && (
                  <div className="bg-[#1F1F23] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    {block.lang}
                  </div>
                )}
                <pre className="overflow-x-auto bg-[#111111] p-3 font-mono text-[11px] leading-relaxed text-neutral-100 sm:text-xs">
                  <code>{block.text}</code>
                </pre>
              </div>
            );
          }
          if (block.type === "ul") {
            return (
              <ul key={idx} className="list-disc space-y-1 pl-5 text-xs sm:text-sm">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          }
          if (block.type === "ol") {
            return (
              <ol key={idx} className="list-decimal space-y-1 pl-5 text-xs sm:text-sm">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          }
          if (block.type === "table") {
            return (
              <div key={idx} className="overflow-x-auto">
                <table className="min-w-full border border-[#E5E5E5] text-left text-xs">
                  <thead className="bg-[#F4F4F5] font-semibold text-[#555555]">
                    <tr>
                      {block.headers.map((h, j) => (
                        <th key={j} className="border-b px-3 py-2 whitespace-nowrap">
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-1.5 text-[#555555]">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (block.type === "figure") {
            return (
              <FrontendFigure
                key={idx}
                src={block.src}
                alt={block.alt}
                width={block.width}
                height={block.height}
                badge={block.badge}
                caption={block.caption}
              />
            );
          }
          return null;
        })}

        <FrontendLabFiles
          liveDemo={data.liveDemo}
          files={data.downloads}
          note={data.downloadNote}
        />

        {data.qa?.length > 0 && (
          <div className="space-y-2.5 pt-2">
            {data.qa.map((item, i) => (
              <FrontendPracticeQA
                key={i}
                label={item.label}
                question={item.question}
                answer={item.answer}
              />
            ))}
          </div>
        )}

        <FrontendReferences items={data.references} />
      </div>
    </section>
  );
}
