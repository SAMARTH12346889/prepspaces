import React from "react";
import { useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import { isGlobalLessonHeaderRoute } from "./GlobalLessonHeader";
import { DashboardSkeleton, LessonBodySkeleton, SkeletonBlock } from "./ui/LoadingStates";

/**
 * Route-aware System A loading skeleton matching final page geometry so there is
 * no layout shift, no old-theme flash, and NO double SiteHeader on lesson routes.
 */
export default function ModuleLoadingSkeleton() {
  const location = useLocation();
  const path = (location?.pathname || "").toLowerCase();
  const isInterviewRoute = path.startsWith("/interview") || path.startsWith("/ai-interview");
  const isDashboardRoute = path.startsWith("/dashboard");
  const isAuthRoute = path === "/login" || path === "/register" || path === "/signin" || path === "/signup";
  const hasGlobalHeader = isGlobalLessonHeaderRoute(path);

  if (isInterviewRoute) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading interview room"
        className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased flex flex-col items-center justify-center p-6"
      >
        <div className="flex items-center gap-3 rounded-xl border border-[#E5E5E5] bg-white px-5 py-3.5">
          <span
            aria-hidden="true"
            className="h-4 w-4 rounded-full border-2 border-[#E5E5E5] border-t-[#FF6B2C] animate-spin motion-reduce:animate-none"
          />
          <span className="text-[13px] font-medium text-[#555555]">Preparing interview workspace...</span>
        </div>
      </div>
    );
  }

  if (isDashboardRoute) {
    return <DashboardSkeleton />;
  }

  if (isAuthRoute) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased flex flex-col">
        <SiteHeader ctaId="skeleton_header_auth" />
        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-[420px] rounded-xl border border-[#E5E5E5] bg-white p-7 space-y-4">
            <SkeletonBlock className="h-7 w-40 mx-auto" />
            <SkeletonBlock className="h-4 w-64 mx-auto" />
            <SkeletonBlock className="h-11 w-full rounded-lg mt-2" />
            <SkeletonBlock className="h-10 w-full rounded-lg" />
            <SkeletonBlock className="h-10 w-full rounded-lg" />
            <SkeletonBlock className="h-11 w-full rounded-lg" />
          </div>
        </main>
      </div>
    );
  }

  if (hasGlobalHeader) {
    // GlobalLessonHeader already renders SiteHeader above <Suspense> — do NOT duplicate it!
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased">
        <LessonBodySkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased flex flex-col">
      <SiteHeader ctaId="skeleton_header_try_q1" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
          <SkeletonBlock className="h-3.5 w-40" />
          <SkeletonBlock className="h-9 w-2/3 max-w-xl" />
          <SkeletonBlock className="h-4 w-full max-w-2xl" />
          <SkeletonBlock className="h-4 w-5/6 max-w-xl" />
          <div className="flex flex-wrap gap-3 pt-2">
            <SkeletonBlock className="h-11 w-40 rounded-lg" />
            <SkeletonBlock className="h-11 w-32 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-3">
              <SkeletonBlock className="h-4 w-1/3" />
              <SkeletonBlock className="h-5 w-3/4" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-5/6" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
