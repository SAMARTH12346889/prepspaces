import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Returns true when the user has requested reduced motion.
 * Defaults to false on SSR and updates live if the OS preference changes.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Lightweight IntersectionObserver hook for one-shot scroll reveals.
 * Immediately returns true when reduced-motion is enabled or IO is unavailable.
 */
export function useInView(options = {}) {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [inView, setInView] = useState(() => {
    if (typeof window === "undefined") return true;
    if (typeof IntersectionObserver === "undefined") return true;
    return false;
  });

  const threshold = options.threshold ?? 0.08;
  const rootMargin = options.rootMargin ?? "0px 0px -32px 0px";

  useEffect(() => {
    if (reduced) {
      setInView(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }

    // If element is already above or inside the initial viewport, reveal immediately
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, threshold, rootMargin]);

  return [ref, reduced ? true : inView];
}

/**
 * Subtle compositor-only scroll reveal container.
 * Uses transform + opacity and guarantees final visible state for reduced motion.
 */
export function RevealOnScroll({
  as = "div",
  delay = 0,
  className = "",
  children,
  ...rest
}) {
  const [ref, inView] = useInView();
  const Tag = as;

  return (
    <Tag
      ref={ref}
      className={`ps-reveal ${inView ? "is-visible" : ""} ${className}`}
      style={delay > 0 ? { "--ps-reveal-delay": `${delay}ms`, ...rest.style } : rest.style}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Animated numeric counter for KPIs and scope stats.
 * Runs once on viewport entry using ease-out cubic; renders final value immediately under reduced motion.
 */
export function AnimatedNumber({ value, duration = 680, className = "" }) {
  const raw = String(value ?? "");
  const match = raw.match(/^([^\d-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  const prefix = match ? match[1] : "";
  const numericTarget = match ? parseFloat(match[2]) : NaN;
  const suffix = match ? match[3] : "";
  const hasDecimals = match && match[2].includes(".");
  const decimalPlaces = hasDecimals ? (match[2].split(".")[1] || "").length : 0;

  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView({ threshold: 0.2, rootMargin: "0px" });
  const [display, setDisplay] = useState(() => (Number.isFinite(numericTarget) ? raw : raw));
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!Number.isFinite(numericTarget)) {
      setDisplay(raw);
      return undefined;
    }
    if (reduced || !inView || animatedRef.current) {
      if (reduced || animatedRef.current) setDisplay(raw);
      return undefined;
    }

    animatedRef.current = true;
    const start = performance.now();
    let rafId = null;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = numericTarget * eased;
      const formatted = hasDecimals
        ? current.toFixed(decimalPlaces)
        : Math.round(current).toString();
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(raw);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [raw, numericTarget, prefix, suffix, hasDecimals, decimalPlaces, duration, reduced, inView]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
}

/**
 * Animated sliding indicator (underline or pill) that glides to the active tab button
 * inside `containerRef`. Uses transform + width on the GPU compositor with zero dependencies.
 */
export function SlidingIndicator({
  containerRef,
  activeSelector = '[aria-selected="true"], [aria-pressed="true"], [data-active="true"]',
  activeKey,
  variant = "underline", // "underline" | "pill"
  className = "",
}) {
  const indicatorRef = useRef(null);
  const readyRef = useRef(false);

  useEffect(() => {
    const container = containerRef?.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) return undefined;

    const apply = (animate) => {
      const activeEl = container.querySelector(activeSelector);
      if (!activeEl) {
        indicator.style.opacity = "0";
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      const width = Math.max(0, Math.round(aRect.width));
      const left = Math.round(aRect.left - cRect.left + container.scrollLeft);
      if (width === 0) return;
      indicator.style.transition = animate ? "" : "none";
      indicator.style.width = `${width}px`;
      indicator.style.transform = `translateX(${left}px)`;
      indicator.style.opacity = "1";
    };

    apply(readyRef.current);
    const rafId = requestAnimationFrame(() => {
      apply(readyRef.current);
      readyRef.current = true;
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => apply(readyRef.current)).catch(() => {});
    }

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => apply(readyRef.current)) : null;
    if (ro) ro.observe(container);
    const onResize = () => apply(false);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [containerRef, activeSelector, activeKey]);

  const baseClass =
    variant === "pill"
      ? "pointer-events-none absolute top-1 bottom-1 left-0 rounded-md bg-white shadow-[0_1px_2px_rgba(17,17,17,0.08)] border border-[#E5E5E5]/80 ps-tab-pill-indicator"
      : "pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[#FF6B2C] ps-tab-underline-indicator";

  return (
    <span
      ref={indicatorRef}
      aria-hidden="true"
      className={`${baseClass} ${className}`}
      style={{ opacity: 0, width: "0px", transform: "translateX(0px)" }}
    />
  );
}

/**
 * Simple zero-delay entrance wrapper for page or view-state changes.
 */
export function PageEnter({ children, className = "", style }) {
  return (
    <div className={`ps-page-enter ${className}`} style={style}>
      {children}
    </div>
  );
}
