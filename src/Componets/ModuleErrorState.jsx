import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import ModuleNav from "./ModuleNav";

/**
 * System A flat error state with retry mechanism for module loading failures.
 */
export default function ModuleErrorState({
  track = "os",
  currentModuleId = "intro",
  error = "Unable to load this lesson right now.",
  onRetry,
}) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased">
      <ModuleNav track={track} currentModuleId={currentModuleId} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="my-10 rounded-xl border border-[#E5E5E5] bg-white p-8 sm:p-10 text-center max-w-xl mx-auto"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-[#111111] mb-4">
            <AlertTriangle size={22} className="text-[#C2410C]" aria-hidden="true" />
          </div>

          <h2 className="text-xl font-bold tracking-tight text-[#111111] mb-2">
            Unable to load lesson content
          </h2>

          <p className="text-sm text-[#555555] leading-relaxed mb-6">
            {error || "We couldn't retrieve this lesson right now. Please check your connection and try again."}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#111111] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Retry loading lesson</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
