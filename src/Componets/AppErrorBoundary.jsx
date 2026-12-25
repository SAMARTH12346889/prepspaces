import React from "react";
import Logo from "./Logo";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("PrepSpaces UI caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      const rawError = this.state.error;
      const errorMessage =
        rawError &&
        (typeof rawError === "string"
          ? rawError
          : rawError.message || rawError.name || String(rawError));

      const isChunkError =
        Boolean(errorMessage) &&
        (errorMessage.includes("Failed to fetch dynamically imported module") ||
          errorMessage.includes("Loading chunk") ||
          errorMessage.includes("dynamically imported module") ||
          errorMessage.includes("reading 'default'"));

      return (
        <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex items-center justify-center p-6 antialiased font-sans">
          <div className="max-w-md w-full rounded-xl border border-[#E5E5E5] bg-white p-8 text-center">
            <div className="mb-6 flex justify-center">
              <Logo size="md" />
            </div>

            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-[#C2410C]">
              <AlertCircle size={22} aria-hidden="true" />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-[#111111]">
              {isChunkError ? "New version available" : "Something unexpected occurred"}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#555555]">
              {isChunkError
                ? "PrepSpaces was updated while this tab was open. Refresh to load the latest version safely."
                : "The page encountered a temporary display issue. You can refresh or return home."}
            </p>

            {!isChunkError && errorMessage && (
              <div className="mt-4 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-left">
                <span className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#6B6B6B] mb-1">
                  Details
                </span>
                <p className="text-[12px] font-mono text-[#555555] break-words leading-relaxed">
                  {errorMessage}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#111111] py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#27272A] cursor-pointer"
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Refresh page</span>
              </button>

              <button
                type="button"
                onClick={this.handleReset}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] bg-white py-2.5 text-[13px] font-semibold text-[#111111] transition-colors hover:bg-[#F4F4F5] cursor-pointer"
              >
                <Home size={14} aria-hidden="true" />
                <span>Return home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
