import React from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";

const VARIANT_CLASSES = {
  primary: "ps-btn ps-btn-primary",
  accent: "ps-btn ps-btn-accent",
  secondary: "ps-btn ps-btn-secondary",
  dark: "ps-btn ps-btn-dark",
  ghost: "ps-btn ps-btn-ghost",
};

const SIZE_CLASSES = {
  sm: "ps-btn-sm",
  md: "",
};

/**
 * Centered layout container aligned to --ps-max-width (1120px).
 */
export function PageContainer({ as = "div", className = "", children, ...rest }) {
  const Tag = as;
  return (
    <Tag className={`ps-container ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Vertical section rhythm wrapper with optional subtle top hairline separator.
 */
export function Section({
  id,
  ariaLabelledBy,
  ariaLabel,
  divider = false,
  className = "",
  children,
}) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      className={`${divider ? "border-t border-[#E5E5E5] pt-14 sm:pt-20" : ""} ${className}`}
    >
      {children}
    </section>
  );
}

/**
 * Consistent editorial section heading with optional eyebrow, description, and trailing action.
 */
export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  action = null,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${className}`}
    >
      <div className="space-y-2 max-w-[62ch]">
        {eyebrow && <p className="ps-eyebrow">{eyebrow}</p>}
        <h2 id={id} className="ps-h2">
          {title}
        </h2>
        {description && (
          <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#555555]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/**
 * Standardized button primitive using PrepSpaces neutral + brand accent tokens.
 */
export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || ""} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * Standardized router link styled as a button.
 */
export function ButtonLink({
  variant = "primary",
  size = "md",
  to,
  className = "",
  children,
  ...rest
}) {
  return (
    <Link
      to={to}
      className={`${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || ""} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

/**
 * Flat bordered surface — use sparingly only for meaningful grouped content or interactive previews.
 */
export function Card({ as = "div", className = "", children, ...rest }) {
  const Tag = as;
  return (
    <Tag className={`ps-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Minimal label tag with hairline border and neutral ink (no decorative pill clutter).
 */
export function Tag({ tone = "neutral", className = "", children }) {
  const toneClass =
    tone === "accent"
      ? "border-[#FFD4C0] bg-[#FFF4EE] text-[#C2410C]"
      : "border-[#E5E5E5] bg-[#F4F4F5] text-[#555555]";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[12px] font-medium leading-tight whitespace-nowrap ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Accessible native disclosure item (closed by default unless defaultOpen is true).
 */
export function Disclosure({
  title,
  defaultOpen = false,
  className = "",
  bodyClassName = "",
  children,
}) {
  return (
    <details
      open={defaultOpen || undefined}
      className={`group border-b border-[#E5E5E5] ${className}`}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 min-h-[48px] text-[15px] sm:text-[16px] font-semibold text-[#111111] hover:text-[#C2410C] transition-colors [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] rounded-md">
        <span>{title}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="shrink-0 text-[#555555] transition-transform duration-200 ease-out group-open:rotate-180 group-open:text-[#FF6B2C]"
        />
      </summary>
      <div
        className={`ps-disclosure-body pb-5 pr-8 text-[15px] leading-[1.65] text-[#555555] max-w-[68ch] ${bodyClassName}`}
      >
        {children}
      </div>
    </details>
  );
}
