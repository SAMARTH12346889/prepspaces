import React from "react";
import { useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";

/**
 * Route-aware loading skeleton matching the final SiteHeader + content geometry
 * so there is no layout jump while lazy chunks load.
 * Interview routes render a minimal neutral shell to avoid flashing non-interview chrome.
 */
export default function ModuleLoadingSkeleton() {
  const location = useLocation();
  const path = (location?.pathname || "").toLowerCase();
  const isInterviewRoute = path.startsWith("/interview") || path.startsWith("/ai-interview");

  if (isInterviewRoute) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-[#E5E5E5] border-t-[#C2410C] animate-spin" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased flex flex-col">
      <SiteHeader ctaId="skeleton_header_try_q1" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4 animate-pulse">
          <div className="h-8 w-2/3 max-w-lg rounded-xl bg-[#E5E5E5]/80" />
          <div className="h-4 w-full max-w-2xl rounded-md bg-[#F4F4F5]" />
          <div className="h-4 w-5/6 max-w-xl rounded-md bg-[#F4F4F5]" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-40 rounded-xl bg-[#E5E5E5]/80" />
            <div className="h-11 w-32 rounded-xl bg-[#F4F4F5]" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-48 rounded-2xl border border-[#E5E5E5] bg-white p-5 space-y-3">
              <div className="h-5 w-1/3 rounded bg-[#F4F4F5]" />
              <div className="h-6 w-3/4 rounded bg-[#F4F4F5]" />
              <div className="h-4 w-full rounded bg-[#F4F4F5]" />
              <div className="h-4 w-5/6 rounded bg-[#F4F4F5]" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
