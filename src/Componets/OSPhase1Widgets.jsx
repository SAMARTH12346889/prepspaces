import React from "react";
import { BookOpen, Download, Terminal, ChevronDown, ExternalLink } from "lucide-react";

/**
 * Accessible figure/caption renderer for Phase 1 OS educational visuals.
 * Always serves static files from /os-content/assets/ with explicit intrinsic
 * dimensions, responsive scaling, and lazy loading.
 */
export function OSFigure({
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
      <div className="overflow-hidden rounded-lg border border-[#E5E5E5] bg-white">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding="async"
          className="block h-auto w-full max-w-full"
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

/**
 * Collapsible accessible practice / interview Q&A item using native details/summary.
 * Starts collapsed so answers are never pre-revealed.
 */
export function OSPracticeQA({ label, question, answer }) {
  return (
    <details className="group rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-xs sm:text-sm">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-medium text-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/30">
        <span>
          <span className="mr-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[#C2410C]">
            {label}:
          </span>
          {question}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#6B6B6B] transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="mt-2.5 border-t border-[#E5E5E5] pt-2.5 text-xs leading-relaxed text-[#555555] sm:text-sm">
        <strong className="text-[#111111]">Answer: </strong>
        {answer}
      </div>
    </details>
  );
}

/**
 * Downloadable local-only lab files notice. Clearly distinguishes local Linux
 * execution and teaching models from in-browser runtime.
 */
export function OSLabFiles({ title = "Local Lab Source Files", commands, files = [], note }) {
  return (
    <div className="mt-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
          <Terminal size={14} className="text-[#C2410C]" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <span className="rounded bg-[#F4F4F5] px-2 py-0.5 font-mono text-[11px] text-[#555555]">
          Local execution / teaching model
        </span>
      </div>

      {commands && (
        <pre className="overflow-x-auto rounded-lg bg-[#111111] p-3 font-mono text-[11px] leading-relaxed text-neutral-100 sm:text-xs">
          <code>{commands}</code>
        </pre>
      )}

      {files.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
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
      )}

      {note && <p className="text-xs leading-relaxed text-[#555555]">{note}</p>}
    </div>
  );
}

/**
 * Compact reference link list using existing flat link styling.
 */
export function OSReferences({ items = [] }) {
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

/**
 * Flat card wrapper matching existing OS lesson section styling.
 */
export function OSLessonAddition({ kicker = "Deepening & Verification", title, children }) {
  return (
    <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
      <div className="border-b border-[#E5E5E5] pb-3">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#C2410C]">
          {kicker}
        </span>
        <h3 className="mt-1 text-xl font-bold tracking-tight text-[#111111] sm:text-2xl">
          {title}
        </h3>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-[#555555]">
        {children}
      </div>
    </section>
  );
}
