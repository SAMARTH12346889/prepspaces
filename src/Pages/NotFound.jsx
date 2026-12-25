import React from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111]">
      <SiteHeader ctaId="notfound_header_try_q1" />

      <main className="flex-1 max-w-xl w-full mx-auto text-center px-4 py-16 sm:py-24 ps-page-enter">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-orange-50 border border-orange-200 text-[#C2410C] font-black text-2xl font-mono mb-6">
          404
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] mb-3">
          Page not found
        </h1>
        <p className="text-base text-[#555555] mb-8 leading-relaxed">
          The page or lesson you requested does not exist or may have been moved.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#262626] px-5 py-2.5 text-[15px] font-bold text-white transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/learning"
            className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4D4D8] bg-white hover:border-[#C2410C] px-5 py-2.5 text-[15px] font-semibold text-[#111111] transition-colors"
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>Browse tracks</span>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
