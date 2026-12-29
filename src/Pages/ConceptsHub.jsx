import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { CONCEPT_CATEGORIES, ALL_CONCEPTS } from "../data/conceptsListMeta";
import { ArrowRight, Search } from "lucide-react";
import { renderInlineText } from "../utils/renderInlineFormatting";

const PAGE_SIZE = 24;

export default function ConceptsHub() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredConcepts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CONCEPTS.filter((c) => {
      const catMatch = selectedCategory === "all" || c.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.directAnswer || "").toLowerCase().includes(q) ||
        c.subcategory.toLowerCase().includes(q) ||
        (c.keywords || "").toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  const displayedConcepts = useMemo(
    () => filteredConcepts.slice(0, visibleCount),
    [filteredConcepts, visibleCount]
  );

  // Group displayed guides by hub so hubs appear ONCE as clean anchor headings
  const groupedSections = useMemo(() => {
    const byCat = new Map();
    for (const c of displayedConcepts) {
      if (!byCat.has(c.category)) byCat.set(c.category, []);
      byCat.get(c.category).push(c);
    }
    return CONCEPT_CATEGORIES.filter((cat) => byCat.has(cat.id)).map((cat) => ({
      cat,
      items: byCat.get(cat.id),
    }));
  }, [displayedConcepts]);

  const remainingCount = Math.max(0, filteredConcepts.length - displayedConcepts.length);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setVisibleCount(PAGE_SIZE);
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader ctaId="concepts_hub_header_try_q1" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 ps-page-enter">
        {/* Heading */}
        <section className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111]">
            Concepts Library
          </h1>
          <p className="max-w-2xl text-base text-[#555555] leading-relaxed">
            {ALL_CONCEPTS.length} concise engineering reference guides across {CONCEPT_CATEGORIES.length} topic hubs. Free to read — no sign-in needed.
          </p>
          <p className="text-[13px] text-[#555555]">
            Note: Java &amp; JVM is currently a concepts-only hub (14 full tracks + 1 concepts-only hub).
          </p>
        </section>

        {/* Search + Hub filter pills ABOVE the grid (hubs presented ONCE) */}
        <section aria-label="Search and filter concepts" className="rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:p-5 space-y-4">
          <div className="relative max-w-lg">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555555] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search JVM, RAG, TCP, SQL injection, Raft..."
              aria-label="Search technical concepts"
              className="w-full min-h-[42px] rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] pl-10 pr-4 py-2 text-[15px] text-[#111111] placeholder:text-[#555555] focus:bg-white focus:border-[#C2410C] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter concepts by hub">
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className={`min-h-[36px] rounded-xl px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#111111] text-white"
                  : "border border-[#D4D4D8] bg-white text-[#111111] hover:border-[#C2410C]"
              }`}
            >
              All ({ALL_CONCEPTS.length})
            </button>
            {CONCEPT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#111111] text-white"
                    : "border border-[#D4D4D8] bg-white text-[#111111] hover:border-[#C2410C]"
                }`}
              >
                {cat.shortTitle}
              </button>
            ))}
          </div>
        </section>

        {/* Results Count */}
        <p className="text-[14px] text-[#555555]" aria-live="polite">
          Showing <strong className="text-[#111111]">{displayedConcepts.length}</strong> of{" "}
          <strong className="text-[#111111]">{filteredConcepts.length}</strong> concept guides
        </p>

        {/* Grouped Grid by Hub Anchor Headings */}
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#111111]">No concepts match your search.</p>
            <button
              type="button"
              onClick={() => {
                handleCategoryChange("all");
                handleQueryChange("");
              }}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#D4D4D8] px-4 py-2 text-[14px] font-semibold text-[#111111] hover:border-[#C2410C] cursor-pointer"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {groupedSections.map(({ cat, items }) => (
              <section key={cat.id} id={`hub-${cat.id}`} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E5E5] pb-2.5">
                  <h2 className="text-2xl font-extrabold text-[#111111]">{cat.title}</h2>
                  <Link
                    to={cat.route}
                    className="inline-flex items-center gap-1 text-[14px] font-bold text-[#C2410C] hover:underline"
                  >
                    <span>View {cat.shortTitle} hub</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {items.map((c) => (
                    <article
                      key={c.route}
                      className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-2xs ps-card-interactive hover:border-[#D4D4D8]"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[13px] text-[#555555]">
                          <span className="font-semibold">{c.difficulty}</span>
                          <span>{c.readTime}</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#111111] leading-snug">
                          <Link to={c.route} className="hover:text-[#C2410C] transition-colors">
                            {renderInlineText(c.title)}
                          </Link>
                        </h3>
                        <p className="text-[14px] text-[#555555] leading-relaxed">
                          {renderInlineText(c.description)}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#E5E5E5]">
                        <Link
                          to={c.route}
                          className="inline-flex items-center gap-1 text-[14px] font-bold text-[#C2410C] hover:underline"
                        >
                          <span>Read concept</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Pagination / Show more after 24 guides */}
        {remainingCount > 0 && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#111111] bg-white hover:bg-[#111111] hover:text-white px-6 py-2.5 text-[15px] font-bold text-[#111111] transition-colors cursor-pointer"
            >
              Show more ({remainingCount} remaining)
            </button>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
