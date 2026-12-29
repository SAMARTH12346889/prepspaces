/**
 * Lightweight intent-based route chunk prefetcher (H6).
 * Only runs on pointer hover / keyboard focus / touchstart and respects Save-Data mode.
 */
const prefetched = new Set();

const ROUTE_PREFETCHERS = {
  "/learning": () => import("../Pages/Learning"),
  "/ai-interview": () => import("../Pages/AIInterviewLanding"),
  "/interview": () => import("../Pages/InterviewRoom"),
  "/concepts": () => import("../Pages/ConceptsHub"),
  "/guides": () => import("../Pages/GuidesHub"),
  "/about": () => import("../Pages/About"),
  "/login": () => import("../Pages/Login"),
  "/register": () => import("../Pages/Register"),
  "/dashboard": () => import("../Pages/Dashboard"),
};

function canPrefetch() {
  if (typeof navigator === "undefined") return false;
  const conn = navigator.connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") return false;
  return true;
}

export function prefetchRoute(rawHref) {
  if (!rawHref || !canPrefetch()) return;
  let pathname = rawHref;
  try {
    if (/^https?:\/\//i.test(rawHref)) {
      const u = new URL(rawHref);
      if (u.origin !== window.location.origin) return;
      pathname = u.pathname;
    } else {
      pathname = rawHref.split("?")[0].split("#")[0];
    }
  } catch {
    return;
  }
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (prefetched.has(clean)) return;

  let loader = ROUTE_PREFETCHERS[clean];
  if (!loader && clean.startsWith("/ai-interview/")) {
    loader = () => import("../Componets/InterviewSeoRouter");
  } else if (!loader && clean.startsWith("/concepts/")) {
    loader = () => import("../Pages/ConceptDetail");
  } else if (!loader && clean.startsWith("/guides/")) {
    loader = () => import("../Pages/GuideArticle");
  }
  if (!loader) return;

  prefetched.add(clean);
  loader().catch(() => {
    prefetched.delete(clean);
  });
}

export function installLinkPrefetchListener() {
  if (typeof document === "undefined") return () => {};
  const handleIntent = (e) => {
    const anchor = e.target?.closest?.("a[href]");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    prefetchRoute(href);
  };
  document.addEventListener("pointerover", handleIntent, { passive: true });
  document.addEventListener("focusin", handleIntent, { passive: true });
  document.addEventListener("touchstart", handleIntent, { passive: true });
  return () => {
    document.removeEventListener("pointerover", handleIntent);
    document.removeEventListener("focusin", handleIntent);
    document.removeEventListener("touchstart", handleIntent);
  };
}
