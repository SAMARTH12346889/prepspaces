import React from "react";

/**
 * Unified PrepSpaces System A Loading Primitives
 * Flat #FAFAFA / #FFFFFF surfaces, 1px #E5E5E5 borders, #111111 ink,
 * #555555 secondary text, restrained #FF6B2C accent.
 * Respects prefers-reduced-motion automatically via motion-reduce utilities.
 */

export function InlineSpinner({ className = "h-4 w-4", tone = "dark" }) {
  const ring =
    tone === "light"
      ? "border-white/30 border-t-white"
      : "border-[#E5E5E5] border-t-[#111111]";
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full border-2 animate-spin motion-reduce:animate-none ${ring} ${className}`}
    />
  );
}

export function SkeletonBlock({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-[#EAEAEF] animate-pulse motion-reduce:animate-none ${className}`}
    />
  );
}

export function AuthSessionState({ label = "Checking your session..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col items-center justify-center p-6 antialiased font-sans"
    >
      <div className="flex items-center gap-3 rounded-xl border border-[#E5E5E5] bg-white px-5 py-3.5">
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 rounded-full border-2 border-[#E5E5E5] border-t-[#FF6B2C] animate-spin motion-reduce:animate-none"
        />
        <span className="text-[13px] font-medium text-[#555555]">{label}</span>
      </div>
    </div>
  );
}

export function AuthErrorState({ message, onRetry, onSignIn }) {
  return (
    <div
      role="alert"
      className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col items-center justify-center p-6 antialiased font-sans"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-7 text-center space-y-4">
        <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#555555]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C]" aria-hidden="true" />
          <span>Session verification</span>
        </div>
        <h1 className="text-[20px] font-bold tracking-tight text-[#111111]">
          We couldn&apos;t verify your session
        </h1>
        <p className="text-[14px] leading-relaxed text-[#555555]">
          {message || "The connection timed out before confirming your account. Your data is safe—please retry or sign in again."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#111111] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Retry verification
            </button>
          )}
          {onSignIn && (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#E5E5E5] bg-white px-4 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
            >
              Go to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function LessonBodySkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading lesson content"
      className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <SkeletonBlock className="h-4 w-56" />
        <div className="flex items-center gap-2">
          <SkeletonBlock className="h-9 w-28 rounded-lg" />
          <SkeletonBlock className="h-9 w-28 rounded-lg" />
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-4">
        <SkeletonBlock className="h-3.5 w-44" />
        <SkeletonBlock className="h-9 w-3/4 max-w-2xl" />
        <SkeletonBlock className="h-4 w-full max-w-3xl" />
        <SkeletonBlock className="h-4 w-5/6 max-w-2xl" />
        <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[#E5E5E5]">
          <SkeletonBlock className="h-10 w-44 rounded-lg" />
          <SkeletonBlock className="h-10 w-40 rounded-lg" />
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-3">
        <SkeletonBlock className="h-5 w-32" />
        <SkeletonBlock className="h-7 w-2/3 max-w-xl" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-11/12" />
        <SkeletonBlock className="h-4 w-4/5" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased flex flex-col md:flex-row"
    >
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col border-r border-[#E5E5E5] bg-white p-5 space-y-6">
        <SkeletonBlock className="h-7 w-32" />
        <div className="space-y-2">
          <SkeletonBlock className="h-10 w-full rounded-lg" />
          <SkeletonBlock className="h-10 w-full rounded-lg" />
          <SkeletonBlock className="h-10 w-full rounded-lg" />
        </div>
      </aside>
      <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <SkeletonBlock className="h-7 w-48" />
          <SkeletonBlock className="h-9 w-28 rounded-lg" />
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 space-y-3">
          <SkeletonBlock className="h-3.5 w-32" />
          <SkeletonBlock className="h-7 w-2/3 max-w-md" />
          <SkeletonBlock className="h-4 w-full max-w-xl" />
          <SkeletonBlock className="h-10 w-40 rounded-lg mt-2" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-3">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-5 w-3/4" />
              <SkeletonBlock className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
