import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  HelpCircle,
  Layers,
  ListChecks,
  Palette,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import FrontendCssEngineeringSections from "./FrontendCssEngineeringSections";
import { FrontendPhase5Supplement, FrontendPhase5QuickBar } from "./FrontendPhase5Widgets";

const PHASE5_FE_MOD_03_DATA = {
  "module": 3,
  "kicker": "Phase 5 Supplement · Module 03",
  "title": "Measure layout, not just memorise CSS properties",
  "liveDemo": {
    "href": "/frontend-content/demos/03-css.html",
    "label": "Live Playground: 03-css.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "The cascade resolves which declarations apply by origin, importance, layers, specificity and order, with additional details such as scoping where relevant. A selector with high specificity is not automatically the winner across all origins or layers. Inheritance transfers certain computed values to descendants, not every property. Layout operates on the resulting boxes and available space."
    },
    {
      "type": "figure",
      "src": "/frontend-content/assets/fe03-css.svg",
      "alt": "CSS box model and measured content-box versus border-box",
      "width": 1200,
      "height": 600,
      "badge": "Illustrative Teaching Diagram (Model)",
      "caption": "A declared width is not always outer width — Original educational vector diagram; illustrative model, not a production architecture or measured data."
    },
    {
      "type": "h3",
      "text": "Live Grid and Flexbox"
    },
    {
      "type": "p",
      "text": "[Open CSS layout playground](/frontend-content/demos/03-css.html). Switch Grid and Flexbox. Change the gap slider: it modifies actual CSS and the lab reports computed display, computed gap and measured card widths. Grid is useful when tracks in two dimensions need explicit relationships; Flexbox is useful for distributing items along a main axis, with wrapping if configured. Neither is inherently \"more responsive.\""
    },
    {
      "type": "figure",
      "src": "/frontend-content/assets/fe03-lab.webp",
      "alt": "Actual browser screenshot — CSS computed layout and box model",
      "width": 1100,
      "height": 964,
      "badge": "Actual Local Chromium Capture (Lossless WebP, Synthetic Lab)",
      "caption": "CSS computed layout and box model — Real local Chromium (Playwright) screenshot; lossless WebP conversion; synthetic lab data; not staging UI."
    },
    {
      "type": "p",
      "text": "The Grid example uses three tracks:"
    },
    {
      "type": "code",
      "lang": "css",
      "text": "grid-template-columns: repeat(3, minmax(0, 1fr));\ngap: 12px;"
    },
    {
      "type": "p",
      "text": "minmax(0, 1fr) permits tracks to shrink past the intrinsic min-content size; the children also need wrapping and min-width constraints where appropriate."
    },
    {
      "type": "p",
      "text": "The Flexbox example uses flex: 1 1 145px with wrapping. At narrow widths, cards reflow rather than requiring three cramped tracks. Inspect the layout and computed values in Elements. DevTools Grid and Flexbox overlays help visualize geometry but do not change the CSS source."
    },
    {
      "type": "h3",
      "text": "Worked box model"
    },
    {
      "type": "p",
      "text": "The lab declares a 180 px wide box, horizontal padding 16 px each side and border 4 px each side. With content-box the border-box width is 180 + 32 + 8 = 220 px. With border-box the outer width remains 180 px; content width becomes 140 px. Real dimensions can be constrained by max-width or available space, so inspect measured values."
    },
    {
      "type": "p",
      "text": "The actual CDP computed style and box model capture (qa/cdp-evidence.json) confirms 180 px for border-box and 220 px for content-box."
    },
    {
      "type": "h3",
      "text": "Debug this layout"
    },
    {
      "type": "p",
      "text": "A flex child containing a long word forces a horizontal scrollbar. Investigate the parent and child computed min-width. Try min-width: 0 on the flex item and overflow-wrap: anywhere on textual content, rather than hiding document overflow. For stacking problems inspect ancestor stacking contexts: a child with z-index: 9999 cannot necessarily escape its parent's stacking context."
    },
    {
      "type": "p",
      "text": "**Exercise:** Use Grid for an overall two-dimensional card layout and Flexbox for the filter buttons. Check the result at 390 px, 768 px and a wide desktop view. There should be no document overflow; a deliberately scrollable code block can have its own localized overflow."
    }
  ],
  "downloads": [
    {
      "href": "/frontend-content/fixtures/frontend-learner-lab.zip",
      "label": "frontend-learner-lab.zip"
    },
    {
      "href": "/frontend-content/lab/README.md",
      "label": "lab/README.md"
    },
    {
      "href": "/frontend-content/qa/browser-results.json",
      "label": "qa/browser-results.json"
    },
    {
      "href": "/frontend-content/qa/cdp-evidence.json",
      "label": "qa/cdp-evidence.json"
    }
  ],
  "downloadNote": "Interactive playground opens as a standalone same-origin page in a new tab (synthetic local data only, no external scripts or API calls). Extract frontend-learner-lab.zip locally to rebuild lab/react-playgrounds (React 19.2.0 + TanStack Query 5.90.12) and run lab/typescript (TypeScript 5.9.3) checks.",
  "qa": [],
  "references": [
    {
      "label": "MDN CSS box model",
      "href": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model"
    },
    {
      "label": "MDN Grid",
      "href": "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout"
    }
  ]
};

const LAYOUT_SYSTEMS = [
  {
    id: "box-model",
    title: "Box Model & Cascade Layers",
    summary: "Predictable sizing with border-box, cascade layers (@layer), and low-specificity selectors.",
    details: [
      "`html { box-sizing: border-box; }` inherited by `*, *::before, *::after` keeps widths predictable.",
      "`@layer reset, base, layout, components, utilities;` establishes explicit cascade precedence.",
      "Use `:where(...)` for zero-specificity base defaults and `min-width: 0` on flex/grid children.",
    ],
  },
  {
    id: "flexbox",
    title: "Flexbox (1D Alignment & Distribution)",
    summary: "One-dimensional layout along Main Axis (justify-content) and Cross Axis (align-items).",
    details: [
      "Use Flexbox for navbars, button groups, card rows, toolbars, and vertical centering.",
      "`flex: 1 1 250px` combines `flex-grow`, `flex-shrink`, and `flex-basis`.",
      "`gap` spaces items cleanly without fragile margin hacks.",
    ],
  },
  {
    id: "grid",
    title: "CSS Grid (2D Tracks & Named Areas)",
    summary: "Coordinated rows and columns with fr units, repeat(auto-fit, minmax(...)), and grid-template-areas.",
    details: [
      "Use Grid for dashboards, course catalogues, and application shells.",
      "`repeat(auto-fit, minmax(260px, 1fr))` creates responsive card grids without media-query boilerplate.",
      "`grid-template-areas` makes page regions self-documenting while preserving DOM order.",
    ],
  },
  {
    id: "architecture",
    title: "Tokens, Container Queries & CSS Modules",
    summary: "Scalable design systems combining custom properties, @container, BEM, and local CSS Modules.",
    details: [
      "Centralize colors, spacing, radii, and fluid `clamp()` typography in `:root` custom properties.",
      "Use `@container (min-width: 600px)` so reusable cards adapt to their parent container.",
      "Pair `.module.css` local class scoping with `@media (prefers-reduced-motion: reduce)`.",
    ],
  },
];

const RESPONSIVE_CHECKLIST = [
  { id: "r1", label: "Global border-box reset & @layer reset, base, layout, components, utilities" },
  { id: "r2", label: "Design tokens (:root custom properties) for colors, spacing, radii & fluid clamp() type" },
  { id: "r3", label: "Flexbox navbar & card internals + CSS Grid dashboard / course catalogue" },
  { id: "r4", label: "Sticky sidebar & modal stacking context verified without z-index traps" },
  { id: "r5", label: "Tested across 320px, 375px, 430px, 768px, 1024px, 1440px & 1920px (zero overflow)" },
  { id: "r6", label: "Focus-visible outlines, prefers-reduced-motion & CSS Modules isolation verified" },
];

const DESIGN_TOKENS_SNIPPET = `@layer reset, base, layout, components, utilities;

:root {
  --color-primary: #171717;
  --color-accent: #d97706;
  --surface: #ffffff;
  --text-display: clamp(2.25rem, 5vw, 4rem);
  --space-md: 16px;
  --space-lg: 24px;
  --radius-md: 12px;
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-lg);
}

@container (min-width: 600px) {
  .course-card {
    display: grid;
    grid-template-columns: 180px 1fr;
  }
}`;

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Under `box-sizing: content-box`, what is the border-box width of an element with `width: 300px; padding: 20px; border: 5px solid black;`?",
    options: ["300px", "325px", "350px", "380px"],
    correctIndex: 2,
    explanation: "With content-box, left+right padding (40px) and left+right border (10px) are added outside the 300px content width, totaling 350px.",
  },
  {
    id: 2,
    question: "Why can a child element with `z-index: 9999` still appear behind another element with `z-index: 2`?",
    options: [
      "CSS ignores z-index values above 1000",
      "The child is trapped inside a parent's stacking context (e.g., `position: relative; z-index: 1; transform: translateZ(0)`) which sits below the other element's stacking context",
      "z-index only works on inline elements",
      "border-box disables z-index",
    ],
    correctIndex: 1,
    explanation: "Stacking contexts are self-contained; a child cannot escape its parent's stacking context to compete against an outside stacking context.",
  },
  {
    id: 3,
    question: "In Flexbox, what is a common fix when a flex item with long text or wide children refuses to shrink below its content width?",
    options: [
      "Set `min-width: 0` on the flex item",
      "Set `flex-shrink: 999`",
      "Remove `display: flex` from the parent",
      "Set `position: sticky`",
    ],
    correctIndex: 0,
    explanation: "Flex items have `min-width: auto` by default; setting `min-width: 0` allows them to shrink below their intrinsic content size.",
  },
  {
    id: 4,
    question: "In CSS Grid, what is the difference between `auto-fit` and `auto-fill` inside `repeat(..., minmax(250px, 1fr))`?",
    options: [
      "auto-fit collapses empty tracks when possible so items can expand, whereas auto-fill retains the empty repeated tracks",
      "auto-fill is only for rows; auto-fit is only for columns",
      "auto-fit disables `gap`",
      "They are identical aliases",
    ],
    correctIndex: 0,
    explanation: "Both create repeating tracks, but auto-fit collapses empty tracks so existing items stretch to fill the row.",
  },
  {
    id: 5,
    question: "Why is `:where(h1, h2, h3)` useful for reusable base styles compared to `:is(h1, h2, h3)`?",
    options: [
      "`:where()` always has zero specificity, making it easy to override later",
      "`:where()` has higher specificity than IDs",
      "`:is()` does not support headings",
      "`:where()` disables inheritance",
    ],
    correctIndex: 0,
    explanation: "`:is()` takes the highest specificity of its selector list, whereas `:where()` always contributes 0 specificity.",
  },
  {
    id: 6,
    question: "How do container queries (`@container`) differ from viewport media queries (`@media`)?",
    options: [
      "Container queries adapt a component based on the size of its containing element rather than the full browser viewport",
      "Container queries only work in HTML tables",
      "Media queries cannot check `min-width`",
      "Container queries replace CSS Grid",
    ],
    correctIndex: 0,
    explanation: "Container queries let reusable components respond to the space allocated to their parent container.",
  },
  {
    id: 7,
    question: "Which CSS function cleanly expresses fluid typography with a minimum, preferred viewport-based size, and maximum?",
    options: ["calc()", "clamp(min, preferred, max)", "repeat()", "minmax()"],
    correctIndex: 1,
    explanation: "`clamp(2rem, 5vw, 4rem)` scales fluidly between a floor and ceiling.",
  },
  {
    id: 8,
    question: "What is the key difference between `rem` and `em` units?",
    options: [
      "`rem` is relative to the root (`html`) element's font size and does not compound in nested elements, while `em` is relative to the element/parent font size",
      "`em` is an absolute physical unit; `rem` is not",
      "`rem` only works for `margin`",
      "They are identical",
    ],
    correctIndex: 0,
    explanation: "`rem` provides a predictable global scale without compounding across nested containers.",
  },
  {
    id: 9,
    question: "Why are CSS Modules (`.module.css`) used in component-based applications like React?",
    options: [
      "They are a native browser CSS feature that replaces HTML",
      "Build tools generate locally scoped class names, preventing global class-name collisions across unrelated components",
      "They automatically generate backend REST APIs",
      "They disable CSS custom properties",
    ],
    correctIndex: 1,
    explanation: "CSS Modules scope class names at build time while still supporting global CSS custom properties for shared design tokens.",
  },
  {
    id: 10,
    question: "Which two CSS properties are generally preferred for performant animations because browsers can often composite them without triggering layout?",
    options: ["width and height", "top and left", "transform and opacity", "margin and padding"],
    correctIndex: 2,
    explanation: "Animating `transform` and `opacity` avoids expensive reflow/layout recalculations.",
  },
];

export default function FrontendCssEngineering() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("curriculum");
  const [activeWorkbenchTab, setActiveWorkbenchTab] = useState("layout");
  const [selectedSystem, setSelectedSystem] = useState("box-model");
  const [checkedItems, setCheckedItems] = useState({});
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleItem = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = RESPONSIVE_CHECKLIST.filter((c) => checkedItems[c.id]).length;

  const handleSelectAnswer = (qId, optionIdx) => {
    if (showResults) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setShowResults(false);
  };

  const scoreCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;
  const activeSystem = LAYOUT_SYSTEMS.find((s) => s.id === selectedSystem) || LAYOUT_SYSTEMS[0];

  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#111111] font-sans">
      <ModuleNav track="frontend-engineering" currentModuleId="css-engineering-layout" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-10 relative overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#555555]">
              Module 03 &middot; Core Module
            </span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono text-emerald-700 font-bold">
              CSS3 &middot; CASCADE &amp; BOX MODEL &middot; FLEXBOX &middot; GRID &middot; TOKENS &middot; CSS MODULES
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-[#111111] tracking-tight">
            Module 03 &mdash; CSS Engineering and Modern Layout Systems
          </h1>
          <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-[#555555] max-w-4xl">
            Engineer scalable, responsive UI systems: cascade layers &amp; specificity, box model, positioning &amp; stacking contexts, Flexbox, CSS Grid, fluid clamp() typography, container queries, animations, BEM/ITCSS architecture, and CSS Modules.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E5E5E5] pt-6">
            <button
              onClick={() => setActiveTab("curriculum")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "curriculum"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <BookOpen size={16} />
              <span>Full Curriculum Specification</span>
            </button>

            <button
              onClick={() => setActiveTab("workbench")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "workbench"
                  ? "bg-[#111111] text-white"
                  : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
              }`}
            >
              <Palette size={16} />
              <span>Interactive Workbenches &amp; Assessment</span>
            </button>
          </div>
        </div>

        <FrontendPhase5QuickBar
          data={PHASE5_FE_MOD_03_DATA}
          onJump={() => {
            setActiveTab("curriculum");
            setTimeout(() => document.getElementById("phase5-supplement")?.scrollIntoView({ behavior: "smooth" }), 60);
          }}
        />

        {activeTab === "curriculum" ? (
          <>
            <FrontendCssEngineeringSections />
            <FrontendPhase5Supplement data={PHASE5_FE_MOD_03_DATA} />
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-4">
              <button
                onClick={() => setActiveWorkbenchTab("layout")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "layout"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                1. Layout &amp; Architecture Explorer
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("checklist")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "checklist"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                2. Responsive CSS Checklist
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("tokens")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "tokens"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                3. Design Tokens &amp; Container Query
              </button>
              <button
                onClick={() => setActiveWorkbenchTab("quiz")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeWorkbenchTab === "quiz"
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                4. Knowledge Assessment (10 Questions)
              </button>
            </div>

            {activeWorkbenchTab === "layout" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-2">
                  <Layers className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Modern CSS Layout &amp; Styling Systems
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {LAYOUT_SYSTEMS.map((sys) => (
                    <button
                      key={sys.id}
                      onClick={() => setSelectedSystem(sys.id)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedSystem === sys.id
                          ? "border-[#111111] bg-[#F4F4F5]"
                          : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                      }`}
                    >
                      <div className="font-bold text-sm text-[#111111]">{sys.title}</div>
                      <div className="text-xs text-[#555555] mt-1">{sys.summary}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-3">
                  <div className="font-bold text-[#111111] text-sm sm:text-base">
                    {activeSystem.title} &mdash; Engineering Practices
                  </div>
                  <ul className="space-y-2">
                    {activeSystem.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-[#555555]">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "checklist" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <ListChecks className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      Responsive CSS &amp; Architecture Checklist
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-bold text-[#555555]">
                    {completedCount} / {RESPONSIVE_CHECKLIST.length} Completed
                  </span>
                </div>

                <div className="space-y-3">
                  {RESPONSIVE_CHECKLIST.map((item) => {
                    const checked = Boolean(checkedItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleItem(item.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                          checked
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <CheckCircle2
                          size={18}
                          className={checked ? "text-emerald-600 shrink-0" : "text-neutral-300 shrink-0"}
                        />
                        <span className={`text-xs sm:text-sm font-medium ${checked ? "text-emerald-950" : "text-[#555555]"}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkbenchTab === "tokens" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <Code2 className="text-[#FF6B2C]" size={20} />
                  <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Cascade Layers, Design Tokens &amp; Container Queries
                  </h2>
                </div>
                <div className="rounded-xl bg-[#111111] text-neutral-100 p-5 font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre leading-relaxed">{DESIGN_TOKENS_SNIPPET}</pre>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "quiz" && (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="text-[#FF6B2C]" size={20} />
                    <h2 className="text-lg sm:text-xl font-bold text-[#111111]">
                      Module 03 Knowledge Assessment
                    </h2>
                  </div>

                  {showResults ? (
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                        Score: {scoreCount} / {QUIZ_QUESTIONS.length} ({Math.round((scoreCount / QUIZ_QUESTIONS.length) * 100)}%)
                      </span>
                      <button
                        onClick={handleResetQuiz}
                        className="px-4 py-2 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-[#555555] text-xs font-bold cursor-pointer"
                      >
                        Retry Quiz
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                      className="px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Submit Assessment ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="rounded-xl border border-[#E5E5E5] p-5 space-y-3 bg-[#FAFAFA]/50">
                        <div className="font-bold text-sm sm:text-base text-[#111111]">
                          {idx + 1}. {q.question}
                        </div>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = userChoice === optIdx;
                            let btnStyle = "border-[#E5E5E5] bg-white text-[#555555] hover:bg-[#FAFAFA]";
                            if (showResults) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                              } else if (selected && optIdx !== q.correctIndex) {
                                btnStyle = "border-rose-300 bg-rose-50 text-rose-900";
                              }
                            } else if (selected) {
                              btnStyle = "border-[#FF6B2C] bg-[#F4F4F5] text-[#111111] font-semibold";
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectAnswer(q.id, optIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${btnStyle}`}
                              >
                                {showResults && optIdx === q.correctIndex && (
                                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                )}
                                {showResults && selected && optIdx !== q.correctIndex && (
                                  <XCircle size={16} className="text-rose-500 shrink-0" />
                                )}
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {showResults && (
                          <div
                            className={`p-3 rounded-xl text-xs ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                : "bg-[#F4F4F5] text-[#111111] border border-[#E5E5E5]"
                            }`}
                          >
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom Nav */}
        <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/frontend-engineering/semantic-html")}
            className="flex items-center gap-2 text-[#555555] hover:text-[#111111] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 2 &mdash; Semantic HTML &amp; Document Engineering</span>
          </button>

          <button
            onClick={() => navigate("/learning/frontend-engineering/responsive-accessibility-ui")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#C2410C] text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            <span>Next: Module 4 &mdash; Responsive Design, Accessibility &amp; UI Engineering</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
}
