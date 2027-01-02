import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { transformWithOxc, parseAst } from "vite";

const FRAGMENT = Symbol.for("react.fragment");
const jsxRuntime = {
  Fragment: FRAGMENT,
  jsx: (type, props) => ({ type, props: props || {} }),
  jsxs: (type, props) => ({ type, props: props || {} }),
};

const iconProxy = new Proxy(() => null, {
  get: (_, prop) => {
    if (prop === "__esModule") return true;
    return () => null;
  },
});

const ALLOWED_TAGS = new Set([
  "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "li",
  "table", "thead", "tbody", "tr", "th", "td", "caption",
  "pre", "code", "blockquote", "strong", "em", "b", "i", "a",
  "dl", "dt", "dd", "section", "article", "div", "span", "sup", "sub",
  "figure", "figcaption", "img", "details", "summary",
]);

function isSafeUrl(url, allowRelative = true) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(?:javascript|vbscript|data):/i.test(trimmed)) return false;
  if (trimmed.startsWith("//")) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (allowRelative && (trimmed.startsWith("/") || trimmed.startsWith("#"))) return true;
  return false;
}

const LAB_HTML_HREF_RE =
  /^\/(?:os|networks|system-design|cybersecurity|frontend|backend|cloud|devops|ml)-content\/(?:.*\/)?[^/]+\.html(?:[?#].*)?$/i;

function isUiNoiseHeading(text) {
  const t = String(text || "").trim();
  if (!t) return true;
  return (
    /^\d+\.\s*(?:Curriculum\s*&(?:amp;)?\s*Theory|.*Sandbox\s*&(?:amp;)?\s*Lab|.*Checklist\s*\(\d+\/\d+\))$/i.test(t) ||
    /^(?:Capstone\s+)?Checklist\s*\(\d+\/\d+\)$/i.test(t)
  );
}

const headingState = { lastLevel: 1 };

function clampHeadingTag(rawLevel, inner, style) {
  const safeLevel = Math.max(2, Math.min(rawLevel, headingState.lastLevel + 1, 6));
  headingState.lastLevel = safeLevel;
  return `<h${safeLevel} style="${style}">${inner}</h${safeLevel}>\n`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function vdomToHtml(node, depth = 0) {
  if (node == null || typeof node === "boolean" || depth > 45) return "";
  if (typeof node === "string" || typeof node === "number") return escapeHtml(String(node));
  if (Array.isArray(node)) return node.map((c) => vdomToHtml(c, depth)).join("");

  const { type, props } = node;
  if (!type) return "";

  if (typeof type === "function") {
    try {
      return vdomToHtml(type(props || {}), depth + 1);
    } catch {
      return "";
    }
  }

  if (type === FRAGMENT) {
    return vdomToHtml(props?.children, depth);
  }

  if (typeof type !== "string") return "";

  if (type === "button") {
    const btnText = vdomToHtml(props?.children, depth + 1)
      .replace(/<\/?(?:span|div|strong|b|em|p)[^>]*>/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    const cleaned = btnText.replace(/\b(?:Expand|Collapse)\s*$/i, "").trim();
    const looksLikeAccordionQuestion =
      props?.["aria-expanded"] !== undefined ||
      /<h[2-6]\b/i.test(vdomToHtml(props?.children, depth + 1)) ||
      (cleaned.length >= 24 && (cleaned.includes("?") || /^(?:Q\d+|\d+\.)\s+/i.test(cleaned)));
    if (!looksLikeAccordionQuestion || !cleaned) return "";
    if (/<h[2-6]\b/i.test(cleaned)) return cleaned + "\n";
    return `<h3 style="font-size:1.05rem; font-weight:700; color:#111111; margin:0.9rem 0 0.35rem;">${cleaned}</h3>\n`;
  }

  if (type === "img") {
    const src = props?.src;
    if (!isSafeUrl(src, true)) return "";
    // Only emit educational images (Phase content packs or verified site assets)
    if (!/^\/(?:os|networks|system-design|cybersecurity|frontend|backend|cloud|devops|ml)-content\//i.test(src) && !/^https:\/\/prepspaces\.com\//i.test(src)) {
      return "";
    }
    const alt = String(props?.alt || "").trim();
    const widthNum = Number(props?.width);
    const heightNum = Number(props?.height);
    const widthAttr = Number.isFinite(widthNum) && widthNum > 0 ? ` width="${Math.round(widthNum)}"` : "";
    const heightAttr = Number.isFinite(heightNum) && heightNum > 0 ? ` height="${Math.round(heightNum)}"` : "";
    const maxW = Number.isFinite(widthNum) && widthNum > 0 ? `min(100%, ${Math.round(widthNum)}px)` : "100%";
    return `<img src="${escapeHtml(src.trim())}" alt="${escapeHtml(alt)}"${widthAttr}${heightAttr} loading="lazy" decoding="async" style="display:block;max-width:${maxW};height:auto;margin:0.75rem auto;border-radius:0.5rem;" />`;
  }

  if (
    type === "svg" ||
    type === "input" ||
    type === "textarea" ||
    type === "select" ||
    type === "nav" ||
    type === "header" ||
    type === "footer" ||
    type === "script" ||
    type === "style" ||
    type === "iframe" ||
    type === "object" ||
    type === "embed"
  ) {
    return "";
  }

  const inner = vdomToHtml(props?.children, depth + 1).trim();
  if (!inner) return "";
  if (!ALLOWED_TAGS.has(type)) return inner;

  if (type === "div" || type === "span") {
    return inner.startsWith("<") ? inner : `<span>${inner}</span> `;
  }
  if (type === "figure") {
    return `<figure style="margin:1.25rem 0;padding:0.75rem;border:1px solid #E5E5E5;border-radius:0.75rem;background:#FAFAFA;">${inner}</figure>\n`;
  }
  if (type === "figcaption") {
    return `<figcaption style="font-size:0.85rem;line-height:1.5;color:#555555;margin-top:0.5rem;text-align:center;">${inner}</figcaption>`;
  }
  if (type === "a") {
    const href = props?.href || "";
    if (!isSafeUrl(href, true)) return inner;
    const isExt = /^https?:\/\//i.test(href) && !href.startsWith("https://prepspaces.com");
    const isLabHtml = LAB_HTML_HREF_RE.test(href);
    const relParts = [];
    if (isExt) relParts.push("noopener", "noreferrer");
    if (isLabHtml) relParts.push("nofollow");
    const relAttr = relParts.length ? ` rel="${relParts.join(" ")}"` : "";
    const dlAttr = props?.download ? " download" : "";
    return `<a href="${escapeHtml(href.trim())}"${relAttr}${dlAttr}>${inner}</a>`;
  }
  if (type === "th") return `<th scope="col">${inner}</th>`;
  if (type === "table") {
    return `<div style="overflow-x:auto; margin: 1rem 0;" tabindex="0"><table style="width:100%; border-collapse:collapse; font-size:0.9rem;">${inner}</table></div>\n`;
  }
  if (type === "pre") {
    return `<pre style="background:#111111; color:#FAFAFA; padding:0.9rem 1rem; border-radius:0.75rem; overflow-x:auto; font-size:0.85rem;">${inner}</pre>\n`;
  }
  if (type === "section" || type === "article") {
    return `<${type} style="margin-bottom:1.25rem;">${inner}</${type}>\n`;
  }
  if (type === "details") {
    return `<details style="margin:0.75rem 0;border:1px solid #E5E5E5;border-radius:0.5rem;padding:0.6rem 0.9rem;">${inner}</details>\n`;
  }
  if (type === "summary") {
    return `<summary style="font-weight:700;color:#111111;cursor:pointer;">${inner}</summary>`;
  }
  if (type === "h1") return isUiNoiseHeading(inner) ? "" : clampHeadingTag(2, inner, "font-size:1.3rem; font-weight:800; color:#111111; margin:1.25rem 0 0.5rem;");
  if (type === "h2") return isUiNoiseHeading(inner) ? "" : clampHeadingTag(2, inner, "font-size:1.3rem; font-weight:800; color:#111111; margin:1.25rem 0 0.5rem;");
  if (type === "h3") return isUiNoiseHeading(inner) ? "" : clampHeadingTag(3, inner, "font-size:1.05rem; font-weight:700; color:#111111; margin:0.9rem 0 0.35rem;");
  if (type === "h4") return isUiNoiseHeading(inner) ? "" : clampHeadingTag(4, inner, "font-size:0.98rem; font-weight:700; color:#111111; margin:0.75rem 0 0.25rem;");
  if (type === "p") return `<p style="font-size:0.95rem; line-height:1.65; color:#555555; margin:0 0 0.65rem;">${inner}</p>\n`;
  if (type === "ul" || type === "ol") {
    return `<${type} style="line-height:1.7; color:#555555; padding-left:1.35rem; margin:0 0 0.85rem;">${inner}</${type}>\n`;
  }
  return `<${type}>${inner}</${type}>`;
}

export function renderCurriculumJson(json) {
  const parts = [];
  if (json.overview) {
    if (typeof json.overview === "string") {
      parts.push(`<p style="font-size:1rem; line-height:1.65; color:#555555; margin-bottom:1rem;">${escapeHtml(json.overview)}</p>`);
    } else if (Array.isArray(json.overview.paragraphs)) {
      parts.push(
        json.overview.paragraphs
          .map((p) => `<p style="font-size:0.98rem; line-height:1.65; color:#555555; margin-bottom:0.75rem;">${escapeHtml(p)}</p>`)
          .join("")
      );
    }
  }
  for (const sec of json.sections || []) {
    const inner = [];
    if (sec.title) {
      inner.push(`<h2 style="font-size:1.3rem; font-weight:800; color:#111111; margin:1.25rem 0 0.5rem;">${escapeHtml(sec.title)}</h2>`);
    }
    for (const b of sec.blocks || []) {
      if (b.type === "h3" && b.text) {
        inner.push(`<h3 style="font-size:1.05rem; font-weight:700; color:#111111; margin:0.9rem 0 0.35rem;">${escapeHtml(b.text)}</h3>`);
      } else if (b.type === "h4" && b.text) {
        inner.push(`<h4 style="font-size:0.95rem; font-weight:700; color:#111111; margin:0.75rem 0 0.25rem;">${escapeHtml(b.text)}</h4>`);
      } else if (b.type === "p" && b.text) {
        inner.push(`<p style="font-size:0.95rem; line-height:1.65; color:#555555; margin:0 0 0.65rem;">${escapeHtml(b.text)}</p>`);
      } else if ((b.type === "ul" || b.type === "ol") && Array.isArray(b.items)) {
        const lis = b.items
          .map((it) => `<li>${escapeHtml(typeof it === "string" ? it : it?.text || JSON.stringify(it))}</li>`)
          .join("");
        inner.push(`<${b.type} style="line-height:1.7; color:#555555; padding-left:1.35rem; margin:0 0 0.85rem;">${lis}</${b.type}>`);
      } else if (b.type === "code" && (b.code || b.text)) {
        inner.push(`<pre style="background:#111111; color:#FAFAFA; padding:0.9rem 1rem; border-radius:0.75rem; overflow-x:auto; font-size:0.85rem;"><code>${escapeHtml(b.code || b.text)}</code></pre>`);
      } else if (b.type === "table" && Array.isArray(b.headers)) {
        const ths = b.headers.map((h) => `<th scope="col" style="padding:0.5rem; border:1px solid #E5E5E5; background:#F4F4F5; text-align:left;">${escapeHtml(h)}</th>`).join("");
        const trs = (b.rows || [])
          .map((r) => `<tr>${r.map((c) => `<td style="padding:0.5rem; border:1px solid #E5E5E5;">${escapeHtml(c)}</td>`).join("")}</tr>`)
          .join("");
        inner.push(`<div style="overflow-x:auto; margin:1rem 0;" tabindex="0"><table style="width:100%; border-collapse:collapse; font-size:0.9rem;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`);
      }
    }
    if (inner.length) parts.push(`<section style="margin-bottom:1.25rem;">${inner.join("\n")}</section>`);
  }
  return parts.join("\n");
}

function renderAiDataModuleHtml(aiMod) {
  const parts = [];
  if (aiMod.overview?.summary || aiMod.overview?.description) {
    parts.push(`<p style="font-size:1rem; line-height:1.65; color:#555555;">${escapeHtml(aiMod.overview.summary || aiMod.overview.description)}</p>`);
  }
  // Format 1: *_CURRICULUM_SECTIONS arrays
  const secArr = Object.values(aiMod).find(
    (v) => Array.isArray(v) && v.length > 0 && Array.isArray(v[0]?.subsections)
  );
  if (secArr) {
    for (const sec of secArr) {
      const inner = [`<h2 style="font-size:1.25rem; font-weight:800; color:#111111;">${escapeHtml(sec.title)}</h2>`];
      for (const sub of sec.subsections || []) {
        if (sub.title) inner.push(`<h3 style="font-size:1.05rem; font-weight:700; color:#111111;">${escapeHtml(sub.title)}</h3>`);
        for (const p of sub.paragraphs || []) {
          inner.push(`<p style="font-size:0.95rem; line-height:1.65; color:#555555;">${escapeHtml(p)}</p>`);
        }
        if (Array.isArray(sub.bullets) && sub.bullets.length) {
          inner.push(`<ul style="line-height:1.7; color:#555555; padding-left:1.35rem;">${sub.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`);
        }
        for (const cb of sub.codeBlocks || []) {
          if (cb?.code) inner.push(`<pre style="background:#111111; color:#FAFAFA; padding:0.85rem; border-radius:0.75rem; overflow-x:auto;"><code>${escapeHtml(cb.code)}</code></pre>`);
        }
      }
      parts.push(`<section style="margin-bottom:1.25rem;">${inner.join("\n")}</section>`);
    }
  }

  // Format 2: curriculumUnits or *_CURRICULUM_UNITS + theoryQuestions / vivaQuestions
  const unitArr =
    (Array.isArray(aiMod.curriculumUnits) && aiMod.curriculumUnits) ||
    Object.values(aiMod).find(
      (v) => Array.isArray(v) && v.length > 0 && (v[0]?.deepDiveText || v[0]?.coreConcepts || Array.isArray(v[0]?.topics))
    );
  if (unitArr && unitArr.length) {
    const unitHtml = unitArr
      .map((u) => {
        const topicsList = Array.isArray(u.topics)
          ? u.topics
              .map((t) => {
                const name = typeof t === "string" ? t : t.title || t.heading || "";
                const body = typeof t === "object" ? t.text || t.summary || t.theory || "" : "";
                return `<li>${name ? `<strong>${escapeHtml(name)}</strong>` : ""}${body ? ` — ${escapeHtml(body)}` : ""}</li>`;
              })
              .join("")
          : Array.isArray(u.coreConcepts)
          ? u.coreConcepts.map((k) => `<li>${escapeHtml(k)}</li>`).join("")
          : Array.isArray(u.keyConcepts)
          ? u.keyConcepts.map((k) => `<li>${escapeHtml(k)}</li>`).join("")
          : "";
        const deepHtml = u.deepDiveText
          ? u.deepDiveText
              .split(/\n{2,}/)
              .slice(0, 12)
              .map((blk) => {
                const t = blk.trim();
                if (!t) return "";
                if (t.startsWith("### ")) return `<h3 style="font-size:1.05rem; font-weight:700; color:#111111;">${escapeHtml(t.slice(4))}</h3>`;
                if (t.startsWith("#### ")) return `<h4 style="font-size:0.95rem; font-weight:700;">${escapeHtml(t.slice(5))}</h4>`;
                if (t.startsWith("```")) return `<pre style="background:#111111; color:#FAFAFA; padding:0.85rem; border-radius:0.75rem; overflow-x:auto;"><code>${escapeHtml(t.replace(/^```\w*\n?|\n?```$/g, ""))}</code></pre>`;
                return `<p style="font-size:0.95rem; line-height:1.65; color:#555555;">${escapeHtml(t)}</p>`;
              })
              .join("\n")
          : "";
        return `<section style="margin-bottom:1.15rem;"><h2 style="font-size:1.2rem; font-weight:800; color:#111111;">${escapeHtml(u.title)}</h2>${
          u.summary ? `<p style="font-size:0.95rem; color:#555555;">${escapeHtml(u.summary)}</p>` : ""
        }${u.theory ? `<p style="font-size:0.95rem; color:#555555;">${escapeHtml(u.theory)}</p>` : ""}${
          topicsList ? `<ul style="line-height:1.65; color:#555555; padding-left:1.35rem;">${topicsList}</ul>` : ""
        }${deepHtml}</section>`;
      })
      .join("\n");
    parts.push(unitHtml);
  }

  const qaList =
    aiMod.theoryQuestions ||
    aiMod.vivaQuestions ||
    aiMod.interviewQuestions ||
    Object.values(aiMod).find(
      (v) => Array.isArray(v) && v.length > 0 && v[0]?.question && (v[0]?.answer || v[0]?.modelAnswer)
    );
  if (Array.isArray(qaList) && qaList.length) {
    const qaHtml = qaList
      .slice(0, 15)
      .map(
        (q) =>
          `<div style="margin-bottom:0.85rem;"><h3 style="font-size:1rem; font-weight:700; color:#111111;">${escapeHtml(q.question)}</h3><p style="font-size:0.92rem; color:#555555;">${escapeHtml(q.answer || q.modelAnswer || "")}</p></div>`
      )
      .join("");
    parts.push(`<section style="margin-top:1.25rem;"><h2 style="font-size:1.25rem; font-weight:800; color:#111111;">Key Engineering Interview Q&amp;A</h2>${qaHtml}</section>`);
  }
  return parts.join("\n");
}

function renderBackendTopicsJson(json) {
  if (!json) return "";
  const parts = [];
  if (Array.isArray(json.topics) && json.topics.length) {
    for (const t of json.topics) {
      const inner = [`<h2 style="font-size:1.2rem; font-weight:800; color:#111111;">${escapeHtml(t.title)}</h2>`];
      if (t.focus) inner.push(`<p style="font-size:0.9rem; font-weight:600; color:#c2410c;">${escapeHtml(t.focus)}</p>`);
      if (Array.isArray(t.theory)) {
        inner.push(t.theory.map((p) => `<p style="font-size:0.95rem; line-height:1.65; color:#555555;">${escapeHtml(p)}</p>`).join(""));
      } else if (typeof t.theory === "string") {
        inner.push(`<p style="font-size:0.95rem; line-height:1.65; color:#555555;">${escapeHtml(t.theory)}</p>`);
      }
      if (Array.isArray(t.keyTakeaways) && t.keyTakeaways.length) {
        inner.push(`<ul style="line-height:1.65; color:#555555; padding-left:1.35rem;">${t.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join("")}</ul>`);
      }
      if (t.codeExample?.code) {
        inner.push(`<pre style="background:#111111; color:#FAFAFA; padding:0.85rem; border-radius:0.75rem; overflow-x:auto;"><code>${escapeHtml(t.codeExample.code)}</code></pre>`);
      }
      parts.push(`<section style="margin-bottom:1.25rem;">${inner.join("\n")}</section>`);
    }
  }
  if (Array.isArray(json.theorySections) && json.theorySections.length) {
    for (const ts of json.theorySections) {
      if (ts.title || ts.heading) {
        parts.push(`<section style="margin-bottom:1rem;"><h2 style="font-size:1.2rem; font-weight:800; color:#111111;">${escapeHtml(ts.title || ts.heading)}</h2>${ts.body || ts.summary ? `<p style="font-size:0.95rem; color:#555555;">${escapeHtml(ts.body || ts.summary)}</p>` : ""}</section>`);
      }
    }
  }
  return parts.join("\n");
}

function renderPhaseSupplementData(data) {
  if (!data || typeof data !== "object") return "";
  const parts = [];
  if (data.title) {
    parts.push(`<h2 style="font-size:1.25rem; font-weight:800; color:#111111; margin:1.5rem 0 0.5rem;">${escapeHtml(data.title)}</h2>`);
  }
  for (const b of data.blocks || []) {
    if (!b || typeof b !== "object") continue;
    if (b.type === "figure" && isSafeUrl(b.src, true)) {
      const widthNum = Number(b.width);
      const heightNum = Number(b.height);
      const wAttr = Number.isFinite(widthNum) && widthNum > 0 ? ` width="${Math.round(widthNum)}"` : "";
      const hAttr = Number.isFinite(heightNum) && heightNum > 0 ? ` height="${Math.round(heightNum)}"` : "";
      const maxW = Number.isFinite(widthNum) && widthNum > 0 ? `min(100%, ${Math.round(widthNum)}px)` : "100%";
      const figCap = b.caption ? `<figcaption style="font-size:0.85rem;line-height:1.5;color:#555555;margin-top:0.5rem;text-align:center;">${escapeHtml(b.caption)}</figcaption>` : "";
      parts.push(`<figure style="margin:1.25rem 0;padding:0.75rem;border:1px solid #E5E5E5;border-radius:0.75rem;background:#FAFAFA;"><img src="${escapeHtml(b.src.trim())}" alt="${escapeHtml(b.alt || b.caption || "")}"${wAttr}${hAttr} loading="lazy" decoding="async" style="display:block;max-width:${maxW};height:auto;margin:0 auto;border-radius:0.5rem;" />${figCap}</figure>`);
    } else if (b.type === "h3" && b.text) {
      parts.push(`<h3 style="font-size:1.05rem; font-weight:700; color:#111111; margin:0.9rem 0 0.35rem;">${escapeHtml(b.text)}</h3>`);
    } else if (b.type === "p" && b.text) {
      parts.push(`<p style="font-size:0.95rem; line-height:1.65; color:#555555; margin:0 0 0.65rem;">${escapeHtml(b.text)}</p>`);
    }
  }
  const dlLinks = [];
  if (Array.isArray(data.downloads)) {
    for (const d of data.downloads) {
      if (d?.href && isSafeUrl(d.href, true)) {
        dlLinks.push(`<li><a href="${escapeHtml(d.href)}"${LAB_HTML_HREF_RE.test(d.href) ? ' rel="nofollow"' : " download"}>${escapeHtml(d.label || d.href)}</a></li>`);
      }
    }
  }
  for (const field of ["notebook", "dataset", "zipFile"]) {
    const val = data[field];
    if (typeof val === "string" && isSafeUrl(val, true)) {
      dlLinks.push(`<li><a href="${escapeHtml(val)}" download>${escapeHtml(val.split("/").pop())}</a></li>`);
    } else if (val?.href && isSafeUrl(val.href, true)) {
      dlLinks.push(`<li><a href="${escapeHtml(val.href)}" download>${escapeHtml(val.label || val.href.split("/").pop())}</a></li>`);
    }
  }
  if (dlLinks.length) {
    parts.push(`<section style="margin-top:1rem;"><h3 style="font-size:1rem; font-weight:700; color:#111111;">Downloadable Lab Resources</h3><ul style="line-height:1.7; color:#555555; padding-left:1.35rem;">${dlLinks.join("")}</ul></section>`);
  }
  if (Array.isArray(data.references) && data.references.length) {
    const refItems = data.references
      .map((r) => {
        if (typeof r === "string") return `<li>${escapeHtml(r)}</li>`;
        if (r?.url && isSafeUrl(r.url, false)) return `<li><a href="${escapeHtml(r.url)}" rel="noopener noreferrer">${escapeHtml(r.title || r.label || r.url)}</a></li>`;
        if (r?.label || r?.title) return `<li>${escapeHtml(r.title || r.label)}</li>`;
        return "";
      })
      .filter(Boolean);
    if (refItems.length) {
      parts.push(`<section style="margin-top:1rem;"><h3 style="font-size:1rem; font-weight:700; color:#111111;">Additional Module References</h3><ul style="line-height:1.7; color:#555555; padding-left:1.35rem;">${refItems.join("")}</ul></section>`);
    }
  }
  return parts.length ? `<section style="margin-top:1.5rem; padding-top:1.25rem; border-top:1px solid #E5E5E5;">${parts.join("\n")}</section>` : "";
}

function extractPhaseSupplementHtml(jsxSrc) {
  const m = jsxSrc.match(/const\s+(PHASE\w+_DATA)\s*=\s*(\{[\s\S]*?\n\});/);
  if (!m) return "";
  try {
    return renderPhaseSupplementData(JSON.parse(m[2]));
  } catch {
    return "";
  }
}

export function createModuleContentRenderer(projectRoot) {
  const moduleEvalCache = new Map();

  // Per-render mutable hook overrides so we can force tab="theory" or inspect multiple topics safely
  const hookControl = {
    forceTab: null,
    topicIndex: null,
    usedTopicHook: false,
    foundTabs: new Set(),
  };

  function makeReactShim() {
    return {
      Fragment: FRAGMENT,
      createElement: (type, props, ...children) => ({
        type,
        props: { ...(props || {}), children: children.length === 1 ? children[0] : children },
      }),
      createContext: (def) => ({
        Provider: ({ children }) => children || null,
        Consumer: ({ children }) => (typeof children === "function" ? children(def) : null),
        _currentValue: def,
      }),
      useState: (init) => {
        const val = typeof init === "function" ? init() : init;
        if (hookControl.forceTab && typeof val === "string" && ["interactive", "curriculum", "theory", "qa", "labs", "simulators"].includes(val)) {
          return [hookControl.forceTab, () => {}];
        }
        return [val, () => {}];
      },
      useReducer: (r, init) => [init, () => {}],
      useMemo: (fn) => {
        try { return fn(); } catch { return []; }
      },
      useCallback: (fn) => fn,
      useEffect: () => {},
      useLayoutEffect: () => {},
      useRef: (v) => ({ current: v }),
      useContext: (ctx) => ctx?._currentValue ?? { user: null, isAuthenticated: false, token: null },
      useId: () => "ssr-id",
      memo: (c) => c,
      forwardRef: (fn) => fn,
    };
  }

  function readBackendModuleJson(courseId, moduleId) {
    const p = path.join(projectRoot, "backend/content", courseId, "modules", `${moduleId}.json`);
    if (!fs.existsSync(p)) return null;
    try {
      return JSON.parse(fs.readFileSync(p, "utf8"));
    } catch {
      return null;
    }
  }

  async function evalLocalModule(filePath, seen = new Set()) {
    if (moduleEvalCache.has(filePath)) return moduleEvalCache.get(filePath);
    if (seen.has(filePath)) return {};
    seen.add(filePath);

    const ext = path.extname(filePath).toLowerCase();
    if (ext && ![".js", ".jsx", ".mjs", ".json"].includes(ext)) {
      return { default: "" };
    }
    if (ext === ".json") {
      const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
      const mod = { default: json, ...json };
      moduleEvalCache.set(filePath, mod);
      return mod;
    }

    const code = fs.readFileSync(filePath, "utf8");
    const transformed = await transformWithOxc(code, filePath, {
      lang: ext === ".jsx" || ext === ".tsx" ? "jsx" : "js",
      jsx: { runtime: "automatic", development: false },
    });

    const rawJs = transformed.code;
    const ast = parseAst(rawJs);
    const edits = [];
    const imports = [];
    const postExports = [];

    for (const node of ast.body) {
      if (node.type === "ImportDeclaration") {
        const srcPath = node.source.value;
        const idx = imports.length;
        imports.push(srcPath);
        const specs = node.specifiers || [];
        let replacement = `const __imp_${idx} = __require(${JSON.stringify(srcPath)});`;
        const named = [];
        for (const s of specs) {
          if (s.type === "ImportDefaultSpecifier") {
            replacement += ` const ${s.local.name} = __imp_${idx}?.default ?? __imp_${idx};`;
          } else if (s.type === "ImportNamespaceSpecifier") {
            replacement += ` const ${s.local.name} = __imp_${idx};`;
          } else if (s.type === "ImportSpecifier") {
            named.push(`${s.imported.name}: ${s.local.name}`);
          }
        }
        if (named.length) replacement += ` const { ${named.join(", ")} } = __imp_${idx};`;
        edits.push({ start: node.start, end: node.end, text: replacement });
      } else if (node.type === "ExportDefaultDeclaration") {
        if (node.declaration.type === "FunctionDeclaration" || node.declaration.type === "ClassDeclaration") {
          edits.push({ start: node.start, end: node.declaration.start, text: "" });
          if (node.declaration.id?.name) postExports.push(`__exports.default = ${node.declaration.id.name};`);
        } else {
          edits.push({ start: node.start, end: node.declaration.start, text: "__exports.default = " });
        }
      } else if (node.type === "ExportNamedDeclaration") {
        if (node.declaration) {
          edits.push({ start: node.start, end: node.declaration.start, text: "" });
          if (node.declaration.type === "VariableDeclaration") {
            for (const d of node.declaration.declarations) {
              if (d.id?.name) postExports.push(`__exports[${JSON.stringify(d.id.name)}] = ${d.id.name};`);
            }
          } else if (node.declaration.id?.name) {
            postExports.push(`__exports[${JSON.stringify(node.declaration.id.name)}] = ${node.declaration.id.name};`);
          }
        } else if (node.specifiers) {
          edits.push({ start: node.start, end: node.end, text: "" });
          for (const sp of node.specifiers) {
            postExports.push(`__exports[${JSON.stringify(sp.exported.name)}] = typeof ${sp.local.name} !== "undefined" ? ${sp.local.name} : undefined;`);
          }
        }
      }
    }

    edits.sort((a, b) => b.start - a.start);
    let jsCode = rawJs;
    for (const e of edits) {
      jsCode = jsCode.slice(0, e.start) + e.text + jsCode.slice(e.end);
    }
    jsCode = jsCode
      .replace(/\bimport\.meta\.env\b/g, "({ DEV: false, PROD: true, VITE_API_BASE_URL: 'https://api.prepspaces.com' })")
      .replace(/\bimport\.meta\b/g, "({ url: '' })");

    const resolvedDeps = new Map();
    for (const srcPath of imports) {
      if (srcPath.startsWith(".")) {
        const baseDir = path.dirname(filePath);
        const candidates = [
          path.resolve(baseDir, srcPath),
          path.resolve(baseDir, srcPath + ".js"),
          path.resolve(baseDir, srcPath + ".jsx"),
          path.resolve(baseDir, srcPath + ".json"),
        ];
        const found = candidates.find((c) => fs.existsSync(c));
        if (
          found &&
          !/\.(png|jpg|jpeg|webp|svg|gif|css|woff2?)$/i.test(found) &&
          !srcPath.includes("Logo") &&
          !srcPath.includes("Diagram") &&
          !srcPath.includes("ModuleNav") &&
          !srcPath.includes("PracticeCTA") &&
          !srcPath.includes("ModuleLoadingSkeleton") &&
          !srcPath.includes("ModuleErrorState") &&
          !srcPath.includes("progressService") &&
          !srcPath.includes("unlockingService")
        ) {
          if (found.endsWith("useModuleContent.js") || found.endsWith("useModuleContent.jsx")) {
            resolvedDeps.set(srcPath, {
              default: (cid, mid) => ({ data: readBackendModuleJson(cid, mid), loading: false, error: null, reload: () => {} }),
              useModuleContent: (cid, mid) => ({ data: readBackendModuleJson(cid, mid), loading: false, error: null, reload: () => {} }),
            });
          } else if (srcPath.includes("AuthContext")) {
            resolvedDeps.set(srcPath, {
              useAuth: () => ({ user: null, isAuthenticated: false, token: null, login: () => {}, logout: () => {} }),
              AuthProvider: ({ children }) => children || null,
            });
          } else if (found.endsWith("navigation.js")) {
            resolvedDeps.set(srcPath, {
              useSyncedTopic: (v) => {
                hookControl.usedTopicHook = true;
                return [hookControl.topicIndex !== null ? hookControl.topicIndex : (typeof v === "number" ? 0 : 0), () => {}];
              },
              useSafeBack: () => ({ goBack: () => {} }),
            });
          } else {
            resolvedDeps.set(srcPath, await evalLocalModule(found, seen));
          }
        }
      }
    }

    const ReactShim = makeReactShim();
    const __require = (spec) => {
      if (spec === "react") return ReactShim;
      if (spec === "react/jsx-runtime") return jsxRuntime;
      if (spec === "lucide-react") return iconProxy;
      if (spec === "react-router-dom") {
        return {
          useNavigate: () => () => {},
          useLocation: () => ({ pathname: "/", search: "" }),
          useParams: () => ({}),
          useSearchParams: () => [{ get: () => null, toString: () => "" }, () => {}],
          Link: ({ children }) => children || null,
          NavLink: ({ children }) => children || null,
        };
      }
      if (resolvedDeps.has(spec)) return resolvedDeps.get(spec);
      return iconProxy;
    };

    const __exports = {};
    const wrapped = `(function(__require, __exports, window, document, navigator, sessionStorage, localStorage){\n${jsCode}\n${postExports.join("\n")}\n})`;
    const sandboxWindow = {
      location: { pathname: "/", search: "", hash: "" },
      scrollTo: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      innerWidth: 1280,
    };
    const sandboxDoc = { querySelector: () => null, createElement: () => ({}) };
    const fn = vm.runInThisContext(wrapped, { filename: filePath });
    fn(__require, __exports, sandboxWindow, sandboxDoc, { clipboard: { writeText: () => {} } }, { getItem: () => null, setItem: () => {} }, { getItem: () => null, setItem: () => {} });

    moduleEvalCache.set(filePath, __exports);
    return __exports;
  }

  async function renderComponentFile(relFilePath) {
    headingState.lastLevel = 1;
    const absPath = path.resolve(projectRoot, relFilePath);
    if (!fs.existsSync(absPath)) return "";

    const jsxSrc = fs.readFileSync(absPath, "utf8");

    const phaseSupplementHtml = extractPhaseSupplementHtml(jsxSrc);

    // 1. Direct Group B JSON curriculum import (backend, frontend, data-analytics, data-science)
    const jsonImp = jsxSrc.match(/import\s+\w+\s+from\s+["'](\.\.\/data\/[^"']*-curriculum\/module-\d+\.json)["']/);
    if (jsonImp) {
      const jsonPath = path.resolve(path.dirname(absPath), jsonImp[1]);
      if (fs.existsSync(jsonPath)) {
        return [renderCurriculumJson(JSON.parse(fs.readFileSync(jsonPath, "utf8"))), phaseSupplementHtml].filter(Boolean).join("\n");
      }
    }

    // 2. Check *Sections.jsx import (MachineLearning, DataEngineering, or Group B Section wrapper)
    const secImp = jsxSrc.match(/import\s+\w+\s+from\s+["'](\.[^"']*Sections)["']/);
    if (secImp) {
      const secFile = path.resolve(path.dirname(absPath), secImp[1] + ".jsx");
      if (fs.existsSync(secFile)) {
        const sSrc = fs.readFileSync(secFile, "utf8");
        const jImp2 = sSrc.match(/import\s+\w+\s+from\s+["'](\.\.\/data\/[^"']*-curriculum\/module-\d+\.json)["']/);
        if (jImp2) {
          const jsonPath = path.resolve(path.dirname(secFile), jImp2[1]);
          if (fs.existsSync(jsonPath)) {
            return [renderCurriculumJson(JSON.parse(fs.readFileSync(jsonPath, "utf8"))), phaseSupplementHtml].filter(Boolean).join("\n");
          }
        }
        hookControl.forceTab = null;
        hookControl.topicIndex = null;
        const evaluatedSec = await evalLocalModule(secFile);
        if (typeof evaluatedSec.default === "function") {
          const html = vdomToHtml(evaluatedSec.default({}));
          if (html.length > 200) return [html, phaseSupplementHtml].filter(Boolean).join("\n");
        }
      }
    }

    // 3. Check AI Engineering rich data modules (ai*Data.js) -> includes ALL units & Q&As
    const dataImp = jsxSrc.match(/import\s+(?:\w+|\{[^}]+\})\s+from\s+["'](\.\/ai\w*Data)["']/);
    let extraRichHtml = "";
    if (dataImp) {
      const dataFile = path.resolve(path.dirname(absPath), dataImp[1] + ".js");
      if (fs.existsSync(dataFile)) {
        const dataMod = await evalLocalModule(dataFile);
        extraRichHtml += renderAiDataModuleHtml(dataMod);
      }
    }

    // 4. Check backend/content JSON for cloud / devops multi-topic enrichment
    const um = jsxSrc.match(/useModuleContent\(["']([^"']+)["'],\s*["']([^"']+)["']\)/);
    if (um) {
      const backendJson = readBackendModuleJson(um[1], um[2]);
      if (Array.isArray(backendJson?.topics) && backendJson.topics.length > 1) {
        extraRichHtml += renderBackendTopicsJson(backendJson);
      }
    }

    // 5. Evaluate component JSX directly (forcing "theory" when default is "interactive", plus "qa" if present!)
    hookControl.forceTab = jsxSrc.includes('=== "theory"') ? "theory" : null;
    hookControl.topicIndex = 0;
    hookControl.usedTopicHook = false;

    const evaluatedComp = await evalLocalModule(absPath);
    let compHtml = "";
    if (typeof evaluatedComp.default === "function") {
      compHtml = vdomToHtml(evaluatedComp.default({}));

      // If SystemDesign / Cloud / etc uses topic index without backend topics array, iterate up to 8 topics to capture full lessons!
      if (!um && hookControl.usedTopicHook && compHtml.length < 3500) {
        const seenChunks = new Set([compHtml]);
        for (let idx = 1; idx < 8; idx++) {
          hookControl.topicIndex = idx;
          const nextHtml = vdomToHtml(evaluatedComp.default({}));
          if (!nextHtml || seenChunks.has(nextHtml)) break;
          seenChunks.add(nextHtml);
          compHtml += "\n" + nextHtml;
        }
      }

      // If component ALSO has an interview Q&A tab ("qa"), include Q&As
      if (jsxSrc.includes('=== "qa"')) {
        hookControl.forceTab = "qa";
        hookControl.topicIndex = 0;
        const qaHtml = vdomToHtml(evaluatedComp.default({}));
        if (qaHtml && qaHtml !== compHtml && qaHtml.length > 100) {
          compHtml += `\n<section><h2>Technical Interview Q&amp;A</h2>${qaHtml}</section>`;
        }
      }
    }
    hookControl.forceTab = null;
    hookControl.topicIndex = null;

    return [compHtml, extraRichHtml].filter(Boolean).join("\n");
  }

  return { renderComponentFile };
}
