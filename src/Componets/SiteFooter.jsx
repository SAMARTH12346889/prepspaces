import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import { openConsentPreferences } from "../services/consentService";
import { useFeedback } from "../context/FeedbackContext";

function InstagramIcon({ size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

/**
 * Shared public footer aligned to the Practice / Learn / Company / Legal information architecture.
 * Clean neutral surface, crisp hairline border, zero clutter.
 */
export default function SiteFooter() {
  const { openFeedback } = useFeedback();

  return (
    <footer className="mt-auto w-full border-t border-[#E5E5E5] bg-white text-[#555555]">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 pt-14 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-3">
            <Link to="/" aria-label="PrepSpaces home" className="inline-flex">
              <Logo size="sm" />
            </Link>
            <p className="text-[14px] leading-[1.6] text-[#555555] max-w-xs">
              AI mock interview practice, structured engineering courses, and technical concept guides.
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h2 className="text-[13px] font-semibold text-[#111111] mb-3">Practice</h2>
              <ul className="space-y-1.5 text-[14px]">
                <li>
                  <Link to="/ai-interview" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    AI Interviews
                  </Link>
                </li>
                <li>
                  <Link to="/interviews" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Interview Categories
                  </Link>
                </li>
                <li>
                  <Link to="/interview" className="inline-flex min-h-[32px] items-center hover:text-[#C2410C] transition-colors">
                    Start Session
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[13px] font-semibold text-[#111111] mb-3">Learn</h2>
              <ul className="space-y-1.5 text-[14px]">
                <li>
                  <Link to="/learning" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Engineering Courses
                  </Link>
                </li>
                <li>
                  <Link to="/concepts" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Concepts
                  </Link>
                </li>
                <li>
                  <Link to="/guides" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Interview Guides
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[13px] font-semibold text-[#111111] mb-3">Company</h2>
              <ul className="space-y-1.5 text-[14px]">
                <li>
                  <Link to="/pricing" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <a href="mailto:support@prepspaces.com" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openFeedback({ category: "General feedback", entryPoint: "footer_link" })}
                    className="inline-flex min-h-[32px] items-center hover:text-[#111111] cursor-pointer text-left transition-colors"
                  >
                    Feedback
                  </button>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/prepspaces/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center gap-1.5 hover:text-[#111111] transition-colors"
                  >
                    <InstagramIcon size={14} />
                    <span>Instagram</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[13px] font-semibold text-[#111111] mb-3">Legal</h2>
              <ul className="space-y-1.5 text-[14px]">
                <li>
                  <Link to="/privacy-policy" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link to="/terms-of-service" className="inline-flex min-h-[32px] items-center hover:text-[#111111] transition-colors">
                    Terms
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openConsentPreferences}
                    className="inline-flex min-h-[32px] items-center hover:text-[#111111] cursor-pointer text-left transition-colors"
                  >
                    Cookies
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-[#6B6B6B]">
          <p>Independent interview practice platform. Not affiliated with any listed employer.</p>
          <p className="shrink-0">© {new Date().getFullYear()} PrepSpaces</p>
        </div>
      </div>
    </footer>
  );
}
