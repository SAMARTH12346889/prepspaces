import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, User, LogOut, ChevronDown } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

const NAV_GROUPS = [
  {
    id: "practice",
    label: "Practice",
    match: (p) =>
      p === "/ai-interview" ||
      p.startsWith("/ai-interview/") ||
      p === "/interviews" ||
      p === "/interview" ||
      p === "/practice/dsa" ||
      p.startsWith("/practice/dsa/"),
    items: [
      {
        label: "DSA Arena",
        description: "Practice coding problems in Java, Python, C++, and JavaScript",
        to: "/practice/dsa",
      },
      {
        label: "AI Interviews",
        description: "Voice or text mock interviews with rubric feedback",
        to: "/ai-interview",
      },
      {
        label: "Interview Categories",
        description: "Browse tracks, languages, roles, and companies",
        to: "/interviews",
      },
    ],
  },
  {
    id: "learn",
    label: "Learn",
    match: (p) =>
      p === "/learning" ||
      p.startsWith("/learning/") ||
      p.startsWith("/courses/") ||
      p === "/concepts" ||
      p.startsWith("/concepts/") ||
      p === "/guides" ||
      p.startsWith("/guides/"),
    items: [
      {
        label: "Engineering Courses",
        description: "14 free structured tracks across systems, AI, and web",
        to: "/learning",
      },
      {
        label: "Concepts",
        description: "Concise reference guides for core engineering topics",
        to: "/concepts",
      },
      {
        label: "Interview Guides",
        description: "Scoring rubrics, roadmaps, and preparation playbooks",
        to: "/guides",
      },
    ],
  },
];

/**
 * Shared 64px navigation header across all public PrepSpaces pages.
 * IA: Logo | Practice (AI Interviews, Interview Categories), Learn (Courses, Concepts, Guides), About | Sign in + Start Interview.
 * Solid white surface with subtle 1px hairline border; accessible keyboard & mobile menu.
 */
export default function SiteHeader() {
  const { pathname } = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  const mobileOpen = mobileOpenPath === cleanPath;
  const isAboutActive = cleanPath === "/about";

  // Subtle header elevation after scrolling past 8px
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenMenu(null);
  }, [cleanPath]);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    if (!openMenu) return undefined;

    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpenMenu(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpenPath(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const toggleMobile = () => {
    setMobileOpenPath((prev) => (prev === cleanPath ? null : cleanPath));
  };

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className="sticky top-0 z-40 w-full bg-white border-b border-[#E5E5E5] ps-header-surface"
    >
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link
          to="/"
          aria-label="PrepSpaces home"
          className="inline-flex min-h-[40px] items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
        >
          <Logo size="sm" />
        </Link>

        {/* Desktop Primary Navigation */}
        <nav
          ref={navRef}
          aria-label="Primary"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_GROUPS.map((group) => {
            const isOpen = openMenu === group.id;
            const isActive = group.match(cleanPath);
            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  aria-controls={`nav-menu-${group.id}`}
                  onClick={() => setOpenMenu(isOpen ? null : group.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
                    isActive || isOpen
                      ? "text-[#111111] bg-[#F4F4F5]"
                      : "text-[#555555] hover:text-[#111111] hover:bg-[#F4F4F5]/70"
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[#FF6B2C]" : "text-[#6B6B6B]"
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`nav-menu-${group.id}`}
                    className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-[#E5E5E5] bg-white p-2 shadow-[0_12px_32px_rgba(17,17,17,0.1)] ps-dropdown-panel"
                  >
                    <ul className="space-y-0.5">
                      {group.items.map((item) => {
                        const itemActive = cleanPath === item.to;
                        return (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              aria-current={itemActive ? "page" : undefined}
                              onClick={() => setOpenMenu(null)}
                              className={`block rounded-lg px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
                                itemActive
                                  ? "bg-[#FFF4EE] text-[#111111]"
                                  : "hover:bg-[#FAFAFA] text-[#111111]"
                              }`}
                            >
                              <span className="block text-[14px] font-semibold leading-snug">
                                {item.label}
                              </span>
                              <span className="block text-[12px] text-[#555555] leading-snug mt-0.5">
                                {item.description}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            to="/pricing"
            aria-current={cleanPath === "/pricing" ? "page" : undefined}
            className={`inline-flex min-h-[40px] items-center rounded-md px-3 py-2 text-[14px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
              cleanPath === "/pricing"
                ? "text-[#111111] bg-[#F4F4F5]"
                : "text-[#555555] hover:text-[#111111] hover:bg-[#F4F4F5]/70"
            }`}
          >
            Pricing
          </Link>

          <Link
            to="/about"
            aria-current={isAboutActive ? "page" : undefined}
            className={`inline-flex min-h-[40px] items-center rounded-md px-3 py-2 text-[14px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] ${
              isAboutActive
                ? "text-[#111111] bg-[#F4F4F5]"
                : "text-[#555555] hover:text-[#111111] hover:bg-[#F4F4F5]/70"
            }`}
          >
            About
          </Link>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <div className="flex items-center gap-1">
              <Link
                to="/dashboard"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2.5 py-2 text-[14px] font-medium text-[#111111] hover:bg-[#F4F4F5] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
              >
                <User size={15} className="text-[#555555]" aria-hidden="true" />
                <span>{user?.name?.split(" ")[0] || "Dashboard"}</span>
              </Link>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  logout();
                }}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#555555] hover:text-[#111111] hover:bg-[#F4F4F5] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
              >
                <LogOut size={15} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              state={{ from: cleanPath }}
              className="inline-flex min-h-[40px] items-center rounded-md px-3 py-2 text-[14px] font-medium text-[#555555] hover:text-[#111111] hover:bg-[#F4F4F5] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
            >
              Sign in
            </Link>
          )}

          <Link
            to="/interview"
            className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#111111] hover:bg-[#262626] px-4 text-[14px] font-semibold text-white whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C] focus-visible:ring-offset-2"
          >
            Start an Interview
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <Link
            to="/interview"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#111111] hover:bg-[#262626] px-3.5 text-[13px] font-semibold text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
          >
            Start
          </Link>
          <button
            type="button"
            onClick={toggleMobile}
            aria-expanded={mobileOpen}
            aria-controls="global-mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#111111] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2C]"
          >
            {mobileOpen ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="global-mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5E5E5] bg-white px-4 py-4 space-y-5 ps-drawer-panel shadow-[0_12px_28px_-12px_rgba(17,17,17,0.12)]"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1">
              <p className="px-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B]">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = cleanPath === item.to;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setMobileOpenPath(null)}
                        className={`flex min-h-[44px] items-center rounded-lg px-2 text-[15px] font-medium ${
                          active
                            ? "bg-[#FFF4EE] text-[#C2410C]"
                            : "text-[#111111] hover:bg-[#FAFAFA]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="space-y-1 pt-3 border-t border-[#E5E5E5]">
            <p className="px-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B]">
              Plans &amp; Company
            </p>
            <Link
              to="/pricing"
              aria-current={cleanPath === "/pricing" ? "page" : undefined}
              onClick={() => setMobileOpenPath(null)}
              className={`flex min-h-[44px] items-center rounded-lg px-2 text-[15px] font-medium ${
                cleanPath === "/pricing"
                  ? "bg-[#FFF4EE] text-[#C2410C]"
                  : "text-[#111111] hover:bg-[#FAFAFA]"
              }`}
            >
              Pricing
            </Link>
            <Link
              to="/about"
              aria-current={isAboutActive ? "page" : undefined}
              onClick={() => setMobileOpenPath(null)}
              className={`flex min-h-[44px] items-center rounded-lg px-2 text-[15px] font-medium ${
                isAboutActive
                  ? "bg-[#FFF4EE] text-[#C2410C]"
                  : "text-[#111111] hover:bg-[#FAFAFA]"
              }`}
            >
              About PrepSpaces
            </Link>
          </div>

          <div className="pt-3 border-t border-[#E5E5E5]">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpenPath(null)}
                  className="inline-flex min-h-[44px] items-center gap-2 px-2 text-[15px] font-medium text-[#111111]"
                >
                  <User size={16} className="text-[#555555]" aria-hidden="true" />
                  <span>{user?.name?.split(" ")[0] || "Dashboard"}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpenPath(null);
                    logout();
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 px-2 text-[14px] font-medium text-[#555555] hover:text-[#111111] cursor-pointer"
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                state={{ from: cleanPath }}
                onClick={() => setMobileOpenPath(null)}
                className="flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-[15px] font-medium text-[#111111] hover:bg-[#FAFAFA]"
              >
                <User size={16} className="text-[#555555]" aria-hidden="true" />
                <span>Sign in</span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
