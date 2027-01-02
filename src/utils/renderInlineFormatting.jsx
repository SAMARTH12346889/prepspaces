import React from "react";

/**
 * Safely renders inline backtick code spans (e.g. `javac`) as styled <code> elements
 * and handles accidental raw markdown links ([label](url)) cleanly without exposing
 * broken syntax, scraped non-English image links, or dead openai static URLs.
 */
const INLINE_TOKEN_RE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
const NON_LATIN_SCRIPT_RE = /[\u3040-\u30ff\u4e00-\u9faf\u0e00-\u0e7f]/;

export function renderInlineText(text) {
  if (typeof text !== "string" || (!text.includes("`") && !text.includes("](") && !text.includes("**"))) {
    return text;
  }

  const parts = text.split(INLINE_TOKEN_RE);
  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={idx} className="font-semibold text-[#111111]">
          {renderInlineText(inner)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      const code = part.slice(1, -1);
      return (
        <code
          key={idx}
          className="rounded bg-[#f0ece3] px-1.5 py-0.5 font-mono text-[0.9em] text-[#1c1917]"
        >
          {code}
        </code>
      );
    }

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (mdLinkMatch) {
      const [, rawLabel, rawUrl] = mdLinkMatch;
      // Drop scraped temporary image references or foreign-language raw citations
      if (rawUrl.includes("images.openai.com") || NON_LATIN_SCRIPT_RE.test(rawLabel)) {
        return null;
      }
      const cleanUrl = rawUrl.replace(/[?&]utm_source=chatgpt\.com/gi, "").replace(/\?$/, "");
      return (
        <a
          key={idx}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#c2410c] underline underline-offset-2 hover:text-[#9a3412]"
        >
          {rawLabel}
        </a>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

/**
 * Checks if a raw lesson text item is purely a scraped ChatGPT/OpenAI image citation line
 * so it can be hidden cleanly from rendered lesson content.
 */
export function isScrapedArtifactLine(text) {
  if (typeof text !== "string") return false;
  const trimmed = text.trim();
  if (/^\[[^\]]+\]\(https?:\/\/images\.openai\.com\//.test(trimmed)) return true;
  if (/^\[[^\]]+\]\(https?:\/\/[^)]*utm_source=chatgpt\.com/.test(trimmed) && trimmed.length < 140) {
    return true;
  }
  return false;
}
