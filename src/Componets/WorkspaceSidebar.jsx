import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, Sliders, BookOpen, Mic, Settings, X, LogOut } from "lucide-react";
import Logo from "./Logo";
import TrackedLink from "./TrackedLink";

/**
 * Shared left Workspace sidebar used across Home/Overview (/) and Dashboard (/dashboard)
 * so Logo, Overview, Dashboard, Study, Interviews, and Account Settings remain consistent.
 */
export default function WorkspaceSidebar({
  sidebarOpen,
  setSidebarOpen,
  isAuthenticated,
  activeItem = "overview", // "overview" | "dashboard" | "settings"
  user = null,
  onLogout = null,
}) {
  const navigate = useNavigate();

  const studentDisplayName = user?.name || "Student";
  const studentEmail = user?.email || "";
  const avatarUrl = user?.picture;

  const activeClass =
    "bg-[#f97316] text-white font-bold shadow-[0_4px_16px_rgba(249,115,22,0.3)] hover:bg-[#ea580c]";
  const inactiveClass =
    "font-semibold text-stone-600 hover:bg-stone-200/50 hover:text-stone-900";

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-50 w-64 flex flex-col justify-between border-r border-[#e7e3da] bg-white/95 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-transform duration-200 md:sticky md:top-0 md:h-screen md:max-h-screen md:translate-x-0 overflow-y-auto ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div>
        {/* Brand Logo — always returns to Home/Overview (/) */}
        <div className="flex items-center justify-between mb-8 px-3">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center cursor-pointer py-1"
            title="PrepSpaces Home"
            aria-label="PrepSpaces Home"
          >
            <Logo size="md" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-stone-400 hover:text-stone-900 md:hidden cursor-pointer touch-manipulation select-none"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Label */}
        <div className="mb-3 px-3 text-[11px] font-bold tracking-[0.16em] text-stone-400 uppercase">
          Workspace
        </div>

        {/* Unified Workspace Nav Items */}
        <nav className="space-y-1.5" aria-label="Workspace navigation">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              navigate("/");
            }}
            aria-current={activeItem === "overview" ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-all cursor-pointer touch-manipulation select-none ${
              activeItem === "overview" ? activeClass : inactiveClass
            }`}
          >
            <Home
              size={18}
              className={activeItem === "overview" ? "text-white" : "text-stone-400"}
            />
            <span>Overview</span>
          </button>

          {isAuthenticated && (
            <Link
              to="/dashboard"
              onClick={() => setSidebarOpen(false)}
              aria-current={activeItem === "dashboard" ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-all cursor-pointer touch-manipulation select-none ${
                activeItem === "dashboard" ? activeClass : inactiveClass
              }`}
            >
              <Sliders
                size={18}
                className={activeItem === "dashboard" ? "text-white" : "text-stone-400"}
              />
              <span>Dashboard</span>
            </Link>
          )}

          <Link
            to="/learning"
            onClick={() => setSidebarOpen(false)}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-all cursor-pointer touch-manipulation select-none ${inactiveClass}`}
          >
            <BookOpen size={18} className="text-stone-400" />
            <span>Study</span>
          </Link>

          <TrackedLink
            ctaId="home_sidebar_interview"
            to="/interview"
            onClick={() => setSidebarOpen(false)}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-all cursor-pointer group touch-manipulation select-none ${inactiveClass}`}
          >
            <Mic size={18} className="text-stone-400 group-hover:text-stone-600 transition-colors" />
            <span>Interviews</span>
          </TrackedLink>

          {isAuthenticated && (
            <Link
              to="/dashboard?tab=settings"
              onClick={() => setSidebarOpen(false)}
              aria-current={activeItem === "settings" ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-all cursor-pointer touch-manipulation select-none ${
                activeItem === "settings" ? activeClass : inactiveClass
              }`}
            >
              <Settings
                size={18}
                className={activeItem === "settings" ? "text-white" : "text-stone-400"}
              />
              <span>Account Settings</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Optional compact user card when authenticated & handler passed */}
      {isAuthenticated && user && onLogout && (
        <div className="pt-4 border-t border-stone-200/80 shrink-0">
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-stone-50 border border-stone-200/80 shadow-2xs">
            <Link
              to="/dashboard?tab=settings"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5 min-w-0 flex-1"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={studentDisplayName}
                  className="w-9 h-9 rounded-full object-cover border border-orange-400 shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#f97316] text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
                  {studentDisplayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-900 truncate">
                  {studentDisplayName}
                </p>
                <p className="text-[10px] text-stone-500 truncate">{studentEmail}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onLogout();
              }}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer shrink-0 active:scale-95"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
