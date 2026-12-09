import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { observeElementCtaView, trackCtaClick } from "../services/analyticsService";

/**
 * Drop-in React Router <Link> wrapper that emits `cta_view` when scrolled into
 * view and `cta_click` when activated, preserving identical SSR/DOM markup.
 */
export default function TrackedLink({
  ctaId,
  ctaTopic,
  ctaRole,
  onClick,
  children,
  ...linkProps
}) {
  const linkRef = useRef(null);

  useEffect(() => {
    if (!ctaId || !linkRef.current) return undefined;
    return observeElementCtaView(linkRef.current, ctaId, {
      topic: ctaTopic,
      role: ctaRole,
    });
  }, [ctaId, ctaTopic, ctaRole]);

  const handleClick = (event) => {
    if (ctaId) {
      trackCtaClick(ctaId, {
        topic: ctaTopic,
        role: ctaRole,
      });
    }
    if (typeof onClick === "function") {
      onClick(event);
    }
  };

  return (
    <Link ref={linkRef} onClick={handleClick} {...linkProps}>
      {children}
    </Link>
  );
}
