import React, { useEffect, useRef } from "react";

/**
 * Keeps collapsible FAQ and Q&A answers present in the DOM when collapsed using
 * `hidden="until-found"`, so crawlers, AI engines, screen readers, and browser
 * Find-in-Page (`beforematch`) can read and auto-reveal answers without requiring a click.
 */
export default function AccordionPanel({ isOpen, onMatch, id, className = "", children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || typeof onMatch !== "function") return;
    const handleBeforeMatch = () => onMatch();
    el.addEventListener("beforematch", handleBeforeMatch);
    return () => el.removeEventListener("beforematch", handleBeforeMatch);
  }, [onMatch]);

  return (
    <div
      ref={panelRef}
      id={id}
      hidden={isOpen ? undefined : "until-found"}
      className={className}
    >
      {children}
    </div>
  );
}
