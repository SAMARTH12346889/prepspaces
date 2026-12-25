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
    "bg-[#111111] text-white font-semibold shadow-[0_1px_2px_rgba(17,17,17,0.12)]";
  const inactiveClass =
    "font-medium text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111]";

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-50 w-64 flex flex-col justify-between border-r border-[#E5E5E5] bg-white p-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-transform duration-200 ease-out md:sticky md:top-0 md:h-screen md:max-h-screen md:translate-x-0 overflow-y-auto shrink-0 ${
        sidebarOpen ? "translate-x-0 shadow-[8px_0_32px_rgba(17,17,17,0.08)]" : "-translate-x-full"
      }`}
    >
      <div>
        {/* Brand Logo — always returns to Home/Overview (/) */}
        <div className="flex items-center justify-between mb-8 px-2.5">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center cursor-pointer py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
            title="PrepSpaces Home"
            aria-label="PrepSpaces Home"
          >
            <Logo size="md" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F4F4F5] md:hidden cursor-pointer touch-manipulation select-none transition-colors"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Label */}
        <div className="mb-2 px-3 text-[11px] font-semibold tracking-[0.08em] text-[#6B6B6B] uppercase">
          Workspace
        </div>

        {/* Unified Workspace Nav Items */}
        <nav className="space-y-1" aria-label="Workspace navigation">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              navigate("/");
            }}
            aria-current={activeItem === "overview" ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
              activeItem === "overview" ? activeClass : inactiveClass
            }`}
          >
            <Home
              size={17}
              className={activeItem === "overview" ? "text-[#FF6B2C]" : "text-[#6B6B6B]"}
            />
            <span>Overview</span>
          </button>

          {isAuthenticated && (
            <Link
              to="/dashboard"
              onClick={() => setSidebarOpen(false)}
              aria-current={activeItem === "dashboard" ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
                activeItem === "dashboard" ? activeClass : inactiveClass
              }`}
            >
              <Sliders
                size={17}
                className={activeItem === "dashboard" ? "text-[#FF6B2C]" : "text-[#6B6B6B]"}
              />
              <span>Dashboard</span>
            </Link>
          )}

          <Link
            to="/learning"
            onClick={() => setSidebarOpen(false)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${inactiveClass}`}
          >
            <BookOpen size={17} className="text-[#6B6B6B]" />
            <span>Study</span>
          </Link>

          <TrackedLink
            ctaId="home_sidebar_interview"
            to="/interview"
            onClick={() => setSidebarOpen(false)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors cursor-pointer group touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${inactiveClass}`}
          >
            <Mic size={17} className="text-[#6B6B6B] group-hover:text-[#111111] transition-colors" />
            <span>Interviews</span>
          </TrackedLink>

          {isAuthenticated && (
            <Link
              to="/dashboard?tab=settings"
              onClick={() => setSidebarOpen(false)}
              aria-current={activeItem === "settings" ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
                activeItem === "settings" ? activeClass : inactiveClass
              }`}
            >
              <Settings
                size={17}
                className={activeItem === "settings" ? "text-[#FF6B2C]" : "text-[#6B6B6B]"}
              />
              <span>Account Settings</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Optional compact user card when authenticated & handler passed */}
      {isAuthenticated && user && onLogout && (
        <div className="pt-4 border-t border-[#E5E5E5] shrink-0">
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
            <Link
              to="/dashboard?tab=settings"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5 min-w-0 flex-1"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={studentDisplayName}
                  className="w-8 h-8 rounded-full object-cover border border-[#FF6B2C]/60 shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#111111] text-white font-semibold flex items-center justify-center text-xs shrink-0">
                  {studentDisplayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#111111] truncate">
                  {studentDisplayName}
                </p>
                <p className="text-[11px] text-[#6B6B6B] truncate">{studentEmail}</p>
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
              className="p-1.5 text-[#6B6B6B] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
