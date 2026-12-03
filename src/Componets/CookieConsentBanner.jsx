import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShieldCheck, X } from "lucide-react";
import {
  getStoredConsent,
  initializeConsentAndClarity,
  saveConsentDecision,
} from "../services/consentService";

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

  if (!visible || location.pathname.startsWith("/interview")) {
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
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-5 sm:right-5 sm:max-w-md z-50 rounded-2xl border border-[#e7e3da] bg-white/95 backdrop-blur-xl p-4 sm:p-5 shadow-2xl text-[#18181b]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ea580c] font-mono">
          <ShieldCheck size={15} />
          <span>Privacy & Analytics</span>
        </div>
        <button
          type="button"
          onClick={() => handleDecision("denied")}
          aria-label="Dismiss and use essential cookies only"
          className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>

      <p className="mt-2 text-xs text-stone-600 leading-relaxed">
        We use essential storage for login and course progress, plus optional analytics and session insights to improve your mock interview experience. See our{" "}
        <Link to="/privacy-policy" className="font-semibold text-[#ea580c] underline underline-offset-2 hover:text-[#f97316]">
          Privacy Policy
        </Link>
        .
      </p>

      <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleDecision("denied")}
          className="rounded-xl border border-[#e7e3da] bg-[#faf8f4] px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleDecision("granted")}
          className="rounded-xl bg-[#f97316] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#ea580c] transition cursor-pointer"
        >
          Accept Analytics
        </button>
      </div>
    </aside>
  );
}
