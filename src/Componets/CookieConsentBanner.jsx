import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import {
  getStoredConsent,
  initializeConsentAndClarity,
  saveConsentDecision,
} from "../services/consentService";

/**
 * Compact privacy/analytics consent bar positioned unobtrusively at the bottom edge
 * so primary content and CTAs stay completely visible on desktop and mobile.
 */
export default function CookieConsentBanner() {
  const location = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    initializeConsentAndClarity();
    const timer = !getStoredConsent()
      ? window.setTimeout(() => setVisible(true), 0)
      : null;

    const handleOpen = () => setVisible(true);
    window.addEventListener("prepspaces:open-consent-banner", handleOpen);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("prepspaces:open-consent-banner", handleOpen);
    };
  }, []);

  const isShown = visible && !location.pathname.startsWith("/interview");

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.dataset.cookieBannerOpen = isShown ? "true" : "false";
    window.dispatchEvent(
      new CustomEvent("prepspaces:cookie-banner-visibility", { detail: { open: isShown } })
    );
    return () => {
      document.body.dataset.cookieBannerOpen = "false";
    };
  }, [isShown]);

  if (!isShown) {
    return null;
  }

  const handleDecision = (status) => {
    saveConsentDecision(status);
    setVisible(false);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie and analytics preferences"
      className="fixed bottom-0 inset-x-0 z-50 border-t border-[#E5E5E5] bg-white px-4 py-3 shadow-[0_-4px_20px_rgba(17,17,17,0.06)] text-[#111111] ps-banner-enter"
    >
      <div className="mx-auto max-w-[1120px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[14px] text-[#555555] leading-snug pr-8 sm:pr-0">
          Essential storage keeps sign-in and progress working. Allow optional analytics?{" "}
          <Link
            to="/privacy-policy"
            className="font-semibold text-[#111111] underline underline-offset-2 hover:text-[#C2410C] transition-colors"
          >
            Privacy
          </Link>
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleDecision("denied")}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-1.5 text-[14px] font-semibold text-[#111111] hover:bg-[#F4F4F5] hover:border-[#111111] cursor-pointer whitespace-nowrap transition-colors"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => handleDecision("granted")}
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#111111] px-3.5 py-1.5 text-[14px] font-semibold text-white hover:bg-[#262626] cursor-pointer whitespace-nowrap transition-colors"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => handleDecision("denied")}
            aria-label="Dismiss and use essential cookies only"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer shrink-0 transition-colors"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
